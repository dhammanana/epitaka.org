# app/routes/api.py
"""
REST API routes for book content, cross-references, and related-paragraph lookup.
Updated for new schema: pali column, level column, separate translation DBs.
"""
import hmac
import os

from flask import Blueprint, g, jsonify, request

from ..config import Config
from ..services import corrections, telegram, translation_suggestions
from ..utils.db   import get_db, get_translation_db
from ..utils.ratelimit import rate_limit
from ..utils.text import markdown_to_html
from ..services.books import load_hierarchy
from ..services.toc   import get_section_sentences
from ..services.links import link_preview, load_section_book_links
from ..services import parallel
from ..services.nissaya import get_heading_nissaya_map
from .auth import display_name, require_auth, verify_token
from .editor import _check_lang_permission, _current_editor, _same_origin
from .fts_search import register_search_route

bp = Blueprint('api', __name__, url_prefix='/api')

register_search_route(bp)

MAX_BATCH_SECTIONS = 100


# ── Section content ────────────────────────────────────────────────────────────

@bp.route('/book/<book_id>/section/<int:para_id>')
def api_book_section(book_id, para_id):
    book_id = book_id.replace('_chunks', '')
    lang = request.args.get('lang', '')
    script = request.args.get('script', '').strip() or None
    with get_db() as conn:
        section_data = get_section_sentences(book_id, para_id, conn, lang_code=lang or None, script=script)
    return jsonify({
        'para_id': para_id,
        'sentences': section_data['sentences'],
        'heading_translation': section_data['heading_translation'],
        'heading_nissaya': section_data['heading_nissaya'],
        'has_content': section_data['has_content'],
    })


@bp.route('/book/<book_id>/sections')
def api_book_sections(book_id):
    book_id = book_id.replace('_chunks', '')
    raw = request.args.get('para_ids', '')
    lang = request.args.get('lang', '')
    script = request.args.get('script', '').strip() or None
    para_ids = []
    seen = set()
    for part in raw.split(','):
        part = part.strip()
        if not part:
            continue
        try:
            pid = int(part)
        except ValueError:
            return jsonify({'error': 'Invalid para_ids'}), 400
        if pid in seen:
            continue
        seen.add(pid)
        para_ids.append(pid)
    if len(para_ids) > MAX_BATCH_SECTIONS:
        return jsonify({'error': f'Too many para_ids (max {MAX_BATCH_SECTIONS})'}), 400

    result = {}
    with get_db() as conn:
        for pid in para_ids:
            section_data = get_section_sentences(book_id, pid, conn, lang_code=lang or None, script=script)
            result[pid] = section_data
    return jsonify(result)


# ── Heading translations (batch) ─────────────────────────────────────────────

@bp.route('/book/<book_id>/heading_translations')
def api_heading_translations(book_id):
    """Return translations for all heading sentences in a book.

    Returns {para_id: translation_html} for every heading whose first
    sentence has a translation in the requested language.
    """
    book_id = book_id.replace('_chunks', '')
    lang = request.args.get('lang', '')
    if not lang:
        return jsonify({})

    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            'SELECT para_id FROM headings WHERE book_id = ? AND level <= 6 ORDER BY para_id',
            (book_id,))
        headings = [r['para_id'] for r in cursor.fetchall()]

    if not headings:
        return jsonify({})

    result = {}
    trans_db = get_translation_db(lang)
    if trans_db:
        trans_cursor = trans_db.cursor()
        # Batch the lookups in chunks that stay below SQLite's variable limit;
        # the old code ran one query per heading (hundreds per book).
        for start in range(0, len(headings), 500):
            chunk = headings[start:start + 500]
            placeholders = ','.join('?' * len(chunk))
            trans_cursor.execute(
                'SELECT para_id, translation FROM sentences '
                f'WHERE book_id = ? AND line_id = 1 AND para_id IN ({placeholders})',
                [book_id, *chunk],
            )
            for row in trans_cursor.fetchall():
                if row['translation']:
                    result[row['para_id']] = markdown_to_html(row['translation'])

    return jsonify(result)


@bp.route('/book/<book_id>/heading_nissaya')
def api_heading_nissaya(book_id):
    """Return nissaya HTML for all heading sentences in a book."""
    book_id = book_id.replace('_chunks', '')
    lang = request.args.get('lang', '')
    if not lang:
        return jsonify({})

    with get_db() as conn:
        rows = conn.execute(
            'SELECT para_id FROM headings WHERE book_id = ? AND level <= 6 ORDER BY para_id',
            (book_id,)).fetchall()
    headings = [r['para_id'] for r in rows]
    if not headings:
        return jsonify({})
    return jsonify(get_heading_nissaya_map(book_id, headings, lang))


# ── Related-paragraph lookup ───────────────────────────────────────────────────

@bp.route('/get_related_para/<book_id>/<para_id>')
def get_related_para(book_id, para_id):
    book_id = book_id.replace('_chunks', '')
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('''
            SELECT title FROM headings
            WHERE book_id = ? AND para_id <= ? AND level = 10
            ORDER BY para_id DESC LIMIT 1
        ''', (book_id, para_id))
        result = cursor.fetchone()
        if not result:
            return jsonify({'att_para_id': None, 'tik_para_id': None, 'mul_para_id': None})

        heading_title = result[0]
        book_type = (
            'mul' if book_id.endswith('.mul') else
            'att' if book_id.endswith('.att') else
            'tik' if book_id.endswith('.tik') else None
        )
        if not book_type:
            return jsonify({'att_para_id': None, 'tik_para_id': None, 'mul_para_id': None})

        base_id = book_id[:-5]
        targets = {
            'mul': [(f'{base_id}a.att', 'att_para_id'), (f'{base_id}t.tik', 'tik_para_id')],
            'att': [(f'{base_id}m.mul', 'mul_para_id'), (f'{base_id}t.tik', 'tik_para_id')],
            'tik': [(f'{base_id}m.mul', 'mul_para_id'), (f'{base_id}a.att', 'att_para_id')],
        }.get(book_type, {})

        response = {'att_para_id': None, 'tik_para_id': None, 'mul_para_id': None}
        for target_book, key in targets.items():
            cursor.execute('''
                SELECT para_id FROM headings
                WHERE book_id = ? AND title = ? AND level = 10
                ORDER BY ABS(para_id - ?) LIMIT 1
            ''', (target_book, heading_title, para_id))
            found = cursor.fetchone()
            if found:
                response[key] = found[0]

    return jsonify(response)


# ── Side panel: the same passage in the related books ─────────────────────────

@bp.route('/book/<book_id>/context')
def api_section_context(book_id):
    """Related passages, sutta reference and page numbers of one section."""
    para_id = request.args.get('para_id', type=int)
    if not para_id:
        return jsonify({'error': 'para_id required'}), 400
    with get_db() as conn:
        data = parallel.section_context(conn, book_id, para_id)
    if data is None:
        return jsonify({'error': 'Unknown book'}), 404
    return _cacheable(data)


@bp.route('/book/<book_id>/text/<int:index>')
def api_text_chunk(book_id, index):
    """A run of paragraphs of a book; the panel loads them as it is scrolled."""
    with get_db() as conn:
        data = parallel.text_chunk(conn, book_id, index, request.args.get('lang', ''))
    if data is None:
        return jsonify({'error': 'Unknown book'}), 404
    return _cacheable(data)


@bp.route('/book/<book_id>/sync/<other_id>')
def api_sync_map(book_id, other_id):
    """Matching lines of two related books, to scroll them together."""
    hierarchy = load_hierarchy()
    if book_id not in hierarchy or other_id not in hierarchy:
        return jsonify({'error': 'Unknown book'}), 404
    with get_db() as conn:
        return _cacheable(parallel.sync_map(conn, book_id, other_id))


def _cacheable(data):
    response = jsonify(data)
    response.headers['Cache-Control'] = 'public, max-age=3600'
    return response


# ── Book links ─────────────────────────────────────────────────────────────────

@bp.route('/book/<book_id>/links')
def book_links(book_id):
    hierarchy = load_hierarchy()
    try:
        para_id = int(request.args.get('para_id', ''))
    except (ValueError, TypeError):
        return jsonify({'error': 'para_id required'}), 400

    lang = request.args.get('lang', '')

    with get_db() as conn:
        links = load_section_book_links(conn, book_id, para_id, lang_code=lang or None)

    result = []
    for lnk in links:
        preview = []
        for p in lnk['preview']:
            item = {
                'para_id':   p['para_id'],
                'line_id':   p['line_id'],
                'pali':      p['pali'],
                'is_target': p['is_target'],
            }
            if p.get('translation'):
                item['translation'] = p['translation']
            preview.append(item)
        result.append({
            'src_para':      lnk['src_para'],
            'src_line':      lnk['src_line'],
            'word':          lnk['word'],
            'dst_book':      lnk['dst_book'],
            'dst_book_name': hierarchy.get(lnk['dst_book'], {}).get('book_name', lnk['dst_book']),
            'dst_para':      lnk['dst_para'],
            'dst_line':      lnk['dst_line'],
            'preview':       preview,
        })

    return jsonify(result)


@bp.route('/book/<book_id>/link_preview/<int:para_id>/<int:line_id>')
def api_link_preview(book_id, para_id, line_id):
    """The few lines shown when a cross-book link is opened."""
    with get_db() as conn:
        rows = link_preview(conn, book_id, para_id, line_id, request.args.get('lang', ''))
    return _cacheable(rows)


@bp.route('/book_link_section')
def book_link_section():
    dst_book = request.args.get('dst_book', '').strip()
    lang = request.args.get('lang', '')
    try:
        dst_para = int(request.args.get('dst_para', ''))
        dst_line = int(request.args.get('dst_line', ''))
    except (ValueError, TypeError):
        return jsonify({'error': 'Invalid parameters'}), 400
    if not dst_book:
        return jsonify({'error': 'dst_book required'}), 400

    with get_db() as conn:
        cursor = conn.cursor()

        cursor.execute('''
            SELECT para_id, title FROM headings
            WHERE book_id = ? AND level = 10 AND para_id <= ?
            ORDER BY para_id DESC LIMIT 1
        ''', (dst_book, dst_para))
        section_start = cursor.fetchone()
        if not section_start:
            return jsonify({'error': 'Section not found'}), 404

        section_para_id = section_start['para_id']
        section_title   = section_start['title']

        cursor.execute('''
            SELECT para_id FROM headings
            WHERE book_id = ? AND level = 10 AND para_id > ?
            ORDER BY para_id ASC LIMIT 1
        ''', (dst_book, section_para_id))
        next_section = cursor.fetchone()
        end_para = next_section['para_id'] if next_section else 999999999

        cursor.execute('''
            SELECT para_id, line_id, pali
            FROM sentences
            WHERE book_id = ? AND para_id >= ? AND para_id < ?
            ORDER BY para_id, line_id
        ''', (dst_book, section_para_id, end_para))
        rows = cursor.fetchall()

    sentences = [{
        'para_id': r['para_id'],
        'line_id': r['line_id'],
        'pali':    markdown_to_html(r['pali']) if r['pali'] else '',
    } for r in rows]

    # Optionally fetch translation
    if lang:
        trans_db = get_translation_db(lang)
        if trans_db:
            trans_cursor = trans_db.cursor()
            trans_cursor.execute('''
                SELECT para_id, line_id, translation
                FROM sentences
                WHERE book_id = ? AND para_id >= ? AND para_id < ?
                ORDER BY para_id, line_id
            ''', (dst_book, section_para_id, end_para))
            trans_map = {}
            for tr in trans_cursor.fetchall():
                trans_map[(tr['para_id'], tr['line_id'])] = tr['translation']
            for s in sentences:
                tr = trans_map.get((s['para_id'], s['line_id']), '')
                if tr:
                    s['translation'] = markdown_to_html(tr)

    return jsonify({
        'section_title': section_title,
        'dst_para':      dst_para,
        'dst_line':      dst_line,
        'sentences':     sentences,
    })


# ── Translation correction suggestions ───────────────────────────────────────

def _signed_in_editor(lang):
    """The editor of the /review session when they work on this language."""
    editor = _current_editor()
    return editor if editor and _check_lang_permission(editor, lang) else None


@bp.route('/translation-suggestions', methods=['POST'])
@rate_limit(20, 60)
def api_submit_translation_suggestion():
    """Submit a translation correction for review (website and app).

    The live translation is never changed here. Needs a signed-in reader
    (``Authorization: Bearer <Firebase or Supabase token>``) or an editor's
    session.

    Body (JSON):
      lang                   any deployed language code
      book_id, para_id, line_id   the exact line, e.g. "D-i", 5, 2
      suggested_translation  full replacement text for that line
      reason                 "", meaning, term, typo, missing or other
      note                   optional explanation (max 1000 chars)
      seen_translation       the text the reader saw (the app may hold an older one)
      source                 "app" (default) or "web"
    """
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({'error': 'JSON object required'}), 400
    source = str(data.get('source') or 'app').strip().lower()
    if source not in ('app', 'web'):
        return jsonify({'error': 'source must be "app" or "web"'}), 400
    lang = data.get('lang') or 'en'
    editor = _signed_in_editor(lang) if source == 'web' and _same_origin() else None
    if editor:
        who = {'uid': f"editor:{editor['id']}", 'sender_name': editor['display_name']}
        source = 'editor'
    else:
        claims = verify_token()
        if not claims:
            return jsonify({'error': 'Please sign in to send a suggestion'}), 401
        g.uid, g.decoded_token = claims['uid'], claims
        who = {'uid': g.uid, 'sender_name': display_name()}
    try:
        result = translation_suggestions.submit_suggestion(
            lang=lang,
            book_id=data.get('book_id'),
            para_id=data.get('para_id'),
            line_id=data.get('line_id'),
            suggested_translation=data.get('suggested_translation'),
            note=data.get('note') or '',
            reason=data.get('reason') or '',
            seen=data.get('seen_translation'),
            source=source,
            **who,
        )
    except translation_suggestions.SuggestionError as exc:
        return jsonify({'error': str(exc)}), 400
    return jsonify(result), 200 if result.get('duplicate') else 201


@bp.route('/translation-suggestions/mine')
@require_auth
def api_my_translation_suggestions():
    """What the signed-in reader sent, and what became of it."""
    return _private({'items': translation_suggestions.suggestions_by(g.uid)})


@bp.route('/translation-lines')
@rate_limit(120, 60)
def api_translation_lines():
    """The lines of one paragraph as editable text (?lang=&book_id=&para_id=).

    For the super admin it also lists the waiting suggestions, so that they can
    be settled while reading.
    """
    lang = request.args.get('lang', '')
    book_id = request.args.get('book_id', '').replace('_chunks', '')
    para_id = request.args.get('para_id', type=int)
    tdb = get_translation_db(lang) if lang in Config.detect_translations() else None
    if tdb is None or not para_id:
        return jsonify({'error': 'Not found'}), 404
    with get_db() as conn:
        pali = conn.execute(
            'SELECT line_id, pali FROM sentences WHERE book_id = ? AND para_id = ? '
            'ORDER BY line_id', (book_id, para_id)).fetchall()
    texts = {r['line_id']: r['translation'] for r in tdb.execute(
        'SELECT line_id, translation FROM sentences WHERE book_id = ? AND para_id = ?',
        (book_id, para_id))}
    editor = _signed_in_editor(lang)
    return _private({
        'lines': [{
            'line_id': r['line_id'],
            'pali': markdown_to_html(r['pali'] or ''),
            'text': translation_suggestions.plain_translation(texts[r['line_id']]),
        } for r in pali if r['line_id'] in texts],
        'editor': bool(editor),
        'can_edit': bool(editor and editor['is_super']),
        'waiting': corrections.waiting_for(lang, book_id, para_id)
                   if editor and editor['is_super'] else [],
    })


@bp.route('/hooks/chat', methods=['POST'])
def api_chat_hook():
    """Called by the chat database (chat_notify in the app repository's
    0002_chat.sql) so that messages and reports can reach Telegram."""
    secret = os.environ.get('CHAT_HOOK_SECRET', '')
    if not secret or not hmac.compare_digest(
            request.headers.get('X-Hook-Secret', '').encode(), secret.encode()):
        return jsonify({'error': 'Forbidden'}), 403
    data = request.get_json(silent=True) or {}
    text = {k: str(data.get(k) or '')[:2000] for k in ('group', 'slug', 'sender', 'text', 'reason')}
    telegram.notify_chat(reported=data.get('event') == 'report', **text)
    return jsonify({'ok': True})


def _private(data):
    response = jsonify(data)
    response.headers['Cache-Control'] = 'no-store'
    return response
