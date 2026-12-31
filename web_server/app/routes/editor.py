# app/routes/editor.py
"""
Editor accounts, permissions and the glossary behind the /review page.

Accounts are created ONLY by the super admin (no public registration). An
editor has languages; the super admin has all of them. What they review is in
routes/review.py and services/corrections.py.

Auth: Flask session cookie (email + password), kept in webdata.db. The routes
stay under /editor/api/*, where existing sessions and bookmarks expect them.
"""
import os
import re
import sqlite3
import threading
import time
from functools import wraps
from html import unescape as _html_unescape

from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash

# Explicit, widely-supported hash method (scrypt hashing can fail to verify on
# some OpenSSL builds, which would lock everyone out of the editor console).
_HASH_METHOD = 'pbkdf2:sha256'

from ..utils.db import get_webdata_db
from ..utils.ratelimit import client_ip
from ..config import Config

bp = Blueprint('editor', __name__, url_prefix='/editor/api')

EMAIL_RE = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')


# ══════════════════════════════════════════════════════════════════════════
# DB SCHEMA (webdata.db)
# ══════════════════════════════════════════════════════════════════════════

def init_editor_db():
    """Create editor tables in webdata.db (idempotent)."""
    with get_webdata_db() as conn:
        conn.executescript('''
            CREATE TABLE IF NOT EXISTS editors (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                email         TEXT    NOT NULL UNIQUE,
                password_hash TEXT    NOT NULL,
                display_name  TEXT    NOT NULL DEFAULT '',
                is_super      INTEGER NOT NULL DEFAULT 0,
                created_at    INTEGER NOT NULL,
                updated_at    INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS editor_langs (
                editor_id INTEGER NOT NULL,
                lang_code TEXT    NOT NULL,
                PRIMARY KEY (editor_id, lang_code),
                FOREIGN KEY (editor_id) REFERENCES editors(id) ON DELETE CASCADE
            );
        ''')


def bootstrap_super_admin():
    """
    Create the initial super admin from environment variables
    EDITOR_ADMIN_EMAIL / EDITOR_ADMIN_PASSWORD.  Existing accounts are left
    untouched so a restart cannot reset a rotated password or a revoked role.
    """
    email = os.environ.get('EDITOR_ADMIN_EMAIL', '').strip().lower()
    password = os.environ.get('EDITOR_ADMIN_PASSWORD', '').strip()
    if not email or not password:
        return
    now = int(time.time())
    with get_webdata_db() as conn:
        row = conn.execute('SELECT id FROM editors WHERE email = ?', (email,)).fetchone()
        if row:
            return
        conn.execute(
            'INSERT INTO editors (email, password_hash, display_name, is_super, created_at, updated_at) '
            'VALUES (?, ?, ?, 1, ?, ?)',
            (email, generate_password_hash(password, method=_HASH_METHOD), email.split('@')[0], now, now)
        )
        conn.commit()


# ══════════════════════════════════════════════════════════════════════════
# TRANSLATION DB SCHEMA (translation_remarks extensions)
# ══════════════════════════════════════════════════════════════════════════

_REMARK_COLUMNS = [
    # kind: 'ai' (existing AI finding) or 'human' (editor suggestion)
    ("kind", "TEXT NOT NULL DEFAULT 'ai'"),
    # status: 'pending' | 'applied' | 'rejected'
    ("status", "TEXT NOT NULL DEFAULT 'pending'"),
    # proposed new full-line translation (human) / alternative wording (AI)
    ("proposed", "TEXT"),
    ("editor_id", "INTEGER"),
    ("editor_name", "TEXT"),
    ("applied_at", "TEXT"),
    ("applied_by", "TEXT"),
    ("rejected_at", "TEXT"),
    ("rejected_by", "TEXT"),
]

_migrated_dbs = set()
_migrate_lock = threading.Lock()


def ensure_remark_schema(trans_db, db_path):
    """Add missing columns to translation_remarks (idempotent, per process)."""
    if db_path in _migrated_dbs:
        return
    # Guarded so concurrent threads (gunicorn --threads 8) never both try to
    # ALTER TABLE ADD COLUMN the same missing column.
    with _migrate_lock:
        if db_path in _migrated_dbs:
            return
        cols = {r['name'] for r in trans_db.execute('PRAGMA table_info(translation_remarks)')}
        for name, ddl in _REMARK_COLUMNS:
            if name not in cols:
                trans_db.execute(f'ALTER TABLE translation_remarks ADD COLUMN {name} {ddl}')
        # Cheap index for the per-book / per-section review & editor queries.
        trans_db.execute(
            'CREATE INDEX IF NOT EXISTS idx_remarks_book_para ON '
            'translation_remarks (book_id, para_id, line_id)'
        )
        # Some databases were rebuilt with a plain "id INT" column, so new rows
        # got no id and could never be reviewed.
        trans_db.execute(
            'UPDATE translation_remarks SET id = rowid + '
            '(SELECT COALESCE(MAX(id), 0) FROM translation_remarks) WHERE id IS NULL'
        )
        trans_db.commit()
        _migrated_dbs.add(db_path)


# ══════════════════════════════════════════════════════════════════════════
# AUTH DECORATORS
# ══════════════════════════════════════════════════════════════════════════

def _current_editor():
    """Return the current editor loaded from webdata.db, or None.

    Role and language grants are read from the database on every request so
    that a session captured before a demotion, grant removal, or account
    deletion cannot keep its old privileges.
    """
    eid = session.get('editor_id')
    if not eid:
        return None
    with get_webdata_db() as conn:
        row = conn.execute(
            'SELECT id, email, display_name, is_super FROM editors WHERE id = ?',
            (eid,),
        ).fetchone()
        if not row:
            session.clear()
            return None
        langs = [r['lang_code'] for r in conn.execute(
            'SELECT lang_code FROM editor_langs WHERE editor_id = ? ORDER BY lang_code',
            (eid,),
        ).fetchall()]
    return {
        'id': row['id'],
        'email': row['email'],
        'display_name': row['display_name'],
        'is_super': bool(row['is_super']),
        'langs': langs,
    }


def require_editor(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        editor = _current_editor()
        if not editor:
            return jsonify({'error': 'Unauthorized'}), 401
        return f(editor, *args, **kwargs)
    return wrapper


def require_super(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        editor = _current_editor()
        if not editor:
            return jsonify({'error': 'Unauthorized'}), 401
        if not editor['is_super']:
            return jsonify({'error': 'Forbidden'}), 403
        return f(editor, *args, **kwargs)
    return wrapper


def _same_origin():
    """
    CSRF defense-in-depth for state-changing endpoints.  The session cookie is
    SameSite=Lax, which already blocks cross-site POSTs from sending it; this
    additionally rejects requests whose Origin/Referer doesn't match the host.
    """
    origin = request.headers.get('Origin') or request.headers.get('Referer') or ''
    if not origin:
        # Non-browser clients (curl, CLI) don't send Origin — allow them;
        # the session cookie requirement still protects the endpoint.
        return True
    from urllib.parse import urlparse
    host = request.host.lower()
    try:
        return urlparse(origin).netloc.lower() == host
    except Exception:
        return False


def require_same_origin(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        if not _same_origin():
            return jsonify({'error': 'Invalid request origin'}), 403
        return f(*args, **kwargs)
    return wrapper


def _check_lang_permission(editor, lang):
    if editor['is_super']:
        return True
    return lang in editor['langs']


def _lang_meta():
    """Human-readable names for all detected translations."""
    return Config.detect_translations()


# ══════════════════════════════════════════════════════════════════════════
# GLOSSARY
# ══════════════════════════════════════════════════════════════════════════

_TAG_RE = re.compile(r'<[^>]*>')


def _strip_html(text):
    """Strip HTML tags (Pāli/translations carry <b>/<i> markup) and decode entities."""
    return _html_unescape(_TAG_RE.sub('', str(text or '')))


def _open_glossary_db(lang):
    """Read-only connection to glossary_{lang}.db, falling back to English."""
    path = os.path.join(Config.DATA_DIR, f'glossary_{lang}.db')
    if not os.path.isfile(path):
        path = os.path.join(Config.DATA_DIR, 'glossary_en.db')
    if not os.path.isfile(path):
        return None
    conn = sqlite3.connect(f'file:{path}?mode=ro', uri=True)
    conn.row_factory = sqlite3.Row
    return conn


# Per-(lang, book) cache of glossary terms so the heavy full-table scan for a
# book happens once per process.  glossary_*.db files are read-only for us.
_glossary_cache = {}
_glossary_lock = threading.Lock()


def _book_glossary_terms(lang, book_id):
    """All glossary rows for a book (source_id = book_id), cached per process."""
    key = (lang, book_id)
    with _glossary_lock:
        if key in _glossary_cache:
            return _glossary_cache[key]
    db = _open_glossary_db(lang)
    if db is None:
        return []
    terms = []
    try:
        rows = db.execute(
            'SELECT pali, translation, context, note, para_id_start, para_id_end '
            'FROM glossary WHERE source_id = ?',
            (book_id,)
        ).fetchall()
        for r in rows:
            terms.append({
                'pali': r['pali'] or '',
                'translation': r['translation'] or '',
                'context': r['context'] or '',
                'note': r['note'] or '',
                'start': r['para_id_start'],
                'end': r['para_id_end'],
            })
    finally:
        db.close()
    with _glossary_lock:
        _glossary_cache[key] = terms
    return terms


def _section_glossary(lang, book_id, para_id, section_pali):
    """
    Context-aware glossary terms for one section:
      - contextual:  the term's stored book+paragraph range covers this section
      - in_text:     the term (whole word) actually appears in the section text
    Contextual terms come first; results are capped so the payload stays small.
    """
    terms = _book_glossary_terms(lang, book_id)
    if not terms:
        return []
    plain = _strip_html(section_pali).lower()
    words = set(re.findall(r'[\w]+', plain))
    contextual = []
    in_text = []
    seen = set()
    for t in terms:
        term = (t['pali'] or '').strip().lower()
        if not term or term in seen:
            continue
        is_contextual = (t['start'] is not None and t['end'] is not None
                         and t['start'] <= para_id <= t['end'])
        found_in_text = term in plain if ' ' in term else term in words
        if not (is_contextual or found_in_text):
            continue
        seen.add(term)
        entry = {
            'pali': t['pali'],
            'translation': t['translation'],
            'note': t['note'],
            'context': t['context'],
            'reason': 'context' if is_contextual else 'in_text',
        }
        (contextual if is_contextual else in_text).append(entry)
    # Contextual terms first; in-text terms are always kept (never starved out
    # by a large contextual set) so inline highlighting stays complete.
    return (contextual + in_text)[:150]


# ══════════════════════════════════════════════════════════════════════════
# SESSION AUTH
# ══════════════════════════════════════════════════════════════════════════

# Simple in-memory brute-force throttle for the login endpoint (the one public
# attack surface of the editor).  Limits failed attempts per (IP + email) to
# a sliding 15-minute window.  In-memory is fine for the single-process
# gunicorn workers used here; the goal is to slow down credential stuffing,
# not to be a hard rate limiter across many processes.
_LOGIN_MAX_ATTEMPTS = 10
_LOGIN_WINDOW = 15 * 60  # seconds
_LOGIN_MAX_KEYS = 5000
_LOGIN_ATTEMPTS = {}     # key -> [timestamps]
_LOGIN_LOCK = threading.Lock()


def _login_key(ip, email):
    return f'{ip}|{email}'


def _prune_login_attempts_locked(now):
    """Drop expired keys and cap the table so random emails cannot grow it."""
    cutoff = now - _LOGIN_WINDOW
    for key in [k for k, stamps in _LOGIN_ATTEMPTS.items() if not stamps or stamps[-1] < cutoff]:
        del _LOGIN_ATTEMPTS[key]
    if len(_LOGIN_ATTEMPTS) > _LOGIN_MAX_KEYS:
        for key in list(_LOGIN_ATTEMPTS.keys())[: len(_LOGIN_ATTEMPTS) - _LOGIN_MAX_KEYS]:
            del _LOGIN_ATTEMPTS[key]


def _login_blocked(key):
    now = time.time()
    with _LOGIN_LOCK:
        stamps = [t for t in _LOGIN_ATTEMPTS.get(key, []) if now - t < _LOGIN_WINDOW]
        if stamps:
            _LOGIN_ATTEMPTS[key] = stamps
        else:
            _LOGIN_ATTEMPTS.pop(key, None)
        _prune_login_attempts_locked(now)
        return len(stamps) >= _LOGIN_MAX_ATTEMPTS


def _record_login_failure(key):
    now = time.time()
    with _LOGIN_LOCK:
        stamps = [t for t in _LOGIN_ATTEMPTS.get(key, []) if now - t < _LOGIN_WINDOW]
        stamps.append(now)
        _LOGIN_ATTEMPTS[key] = stamps
        _prune_login_attempts_locked(now)


def _reset_login_failures(key):
    with _LOGIN_LOCK:
        _LOGIN_ATTEMPTS.pop(key, None)


@bp.route('/login', methods=['POST'])
@require_same_origin
def api_login():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400

    # Reject before even checking credentials once the limit is hit (also
    # avoids the hashing cost on a throttled account).
    ip = client_ip()
    key = _login_key(ip, email)
    if _login_blocked(key):
        return jsonify({'error': 'Too many login attempts. Try again later.'}), 429

    with get_webdata_db() as conn:
        row = conn.execute(
            'SELECT id, email, password_hash, display_name, is_super FROM editors WHERE email = ?',
            (email,)
        ).fetchone()

    if not row or not check_password_hash(row['password_hash'], password):
        _record_login_failure(key)
        return jsonify({'error': 'Invalid email or password'}), 401

    # Session hardening: the cookie only identifies the account. Role and
    # language grants are re-read from the database on every request.
    session.clear()
    session.permanent = True
    session['editor_id'] = row['id']

    _reset_login_failures(key)
    return jsonify(_current_editor())


@bp.route('/logout', methods=['POST'])
@require_same_origin
def api_logout():
    session.clear()
    return jsonify({'ok': True})


@bp.route('/me')
@require_editor
def api_me(editor):
    return jsonify(editor)


@bp.route('/account', methods=['PATCH'])
@require_same_origin
@require_editor
def api_update_account(editor):
    """Self-service: update the signed-in editor's own display name."""
    data = request.get_json(silent=True) or {}
    name = (data.get('display_name') or '').strip()
    if not name or len(name) > 120:
        return jsonify({'error': 'A display name between 1 and 120 characters is required'}), 400
    with get_webdata_db() as conn:
        conn.execute(
            'UPDATE editors SET display_name = ?, updated_at = ? WHERE id = ?',
            (name, int(time.time()), editor['id'])
        )
        conn.commit()
    return jsonify({'ok': True, 'display_name': name})


@bp.route('/account/password', methods=['POST'])
@require_same_origin
@require_editor
def api_change_password(editor):
    """
    Self-service password change.  The current password must be verified first
    (so a hijacked session can't silently set a new password), and the new one
    must meet the same minimum-length policy as account creation.
    """
    data = request.get_json(silent=True) or {}
    current = data.get('current_password') or ''
    new_password = data.get('new_password') or ''
    if not current or not new_password:
        return jsonify({'error': 'Current and new password are required'}), 400
    if len(new_password) < 8:
        return jsonify({'error': 'New password must be at least 8 characters'}), 400
    if new_password == current:
        return jsonify({'error': 'New password must be different from the current password'}), 400

    # Guard the current-password check with the same brute-force throttle as
    # login, so a hijacked session can't guess the current password freely.
    key = _login_key(client_ip(), editor['email'])
    if _login_blocked(key):
        return jsonify({'error': 'Too many attempts. Try again later.'}), 429

    with get_webdata_db() as conn:
        row = conn.execute(
            'SELECT password_hash FROM editors WHERE id = ?', (editor['id'],)
        ).fetchone()
        if not row or not check_password_hash(row['password_hash'], current):
            _record_login_failure(key)
            return jsonify({'error': 'Current password is incorrect'}), 401
        conn.execute(
            'UPDATE editors SET password_hash = ?, updated_at = ? WHERE id = ?',
            (generate_password_hash(new_password, method=_HASH_METHOD), int(time.time()), editor['id'])
        )
        conn.commit()
    return jsonify({'ok': True})


# ══════════════════════════════════════════════════════════════════════════
# SUPER ADMIN — EDITOR ACCOUNTS (only super can create)
# ══════════════════════════════════════════════════════════════════════════

def _editor_row(conn, eid):
    row = conn.execute(
        'SELECT id, email, display_name, is_super, created_at FROM editors WHERE id = ?',
        (eid,)
    ).fetchone()
    if not row:
        return None
    langs = [r['lang_code'] for r in conn.execute(
        'SELECT lang_code FROM editor_langs WHERE editor_id = ? ORDER BY lang_code', (eid,)
    ).fetchall()]
    return dict(row) | {'langs': langs}


@bp.route('/editors')
@require_super
def api_list_editors(editor):
    with get_webdata_db() as conn:
        rows = conn.execute('SELECT id FROM editors ORDER BY id').fetchall()
        result = [_editor_row(conn, r['id']) for r in rows]
    return jsonify({'editors': result})


@bp.route('/editors', methods=['POST'])
@require_same_origin
@require_super
def api_create_editor(editor):
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    display_name = (data.get('display_name') or '').strip()
    is_super = bool(data.get('is_super'))
    langs = data.get('langs') or []

    if not EMAIL_RE.match(email):
        return jsonify({'error': 'Valid email required'}), 400
    if len(password) < 8:
        return jsonify({'error': 'Password must be at least 8 characters'}), 400
    valid_langs = set(_lang_meta().keys())
    langs = sorted({l for l in langs if l in valid_langs})

    now = int(time.time())
    with get_webdata_db() as conn:
        exists = conn.execute('SELECT id FROM editors WHERE email = ?', (email,)).fetchone()
        if exists:
            return jsonify({'error': 'An editor with this email already exists'}), 409
        cur = conn.execute(
            'INSERT INTO editors (email, password_hash, display_name, is_super, created_at, updated_at) '
            'VALUES (?, ?, ?, ?, ?, ?)',
            (email, generate_password_hash(password, method=_HASH_METHOD), display_name, int(is_super), now, now)
        )
        eid = cur.lastrowid
        conn.executemany(
            'INSERT INTO editor_langs (editor_id, lang_code) VALUES (?, ?)',
            [(eid, l) for l in langs]
        )
        conn.commit()
        result = _editor_row(conn, eid)
    return jsonify(result), 201


@bp.route('/editors/<int:eid>', methods=['PATCH'])
@require_same_origin
@require_super
def api_update_editor(editor, eid):
    data = request.get_json(silent=True) or {}
    with get_webdata_db() as conn:
        current = _editor_row(conn, eid)
        if not current:
            return jsonify({'error': 'Editor not found'}), 404

        sets = []
        vals = []
        if 'display_name' in data and isinstance(data.get('display_name'), str):
            sets.append('display_name = ?')
            vals.append(data['display_name'].strip()[:120])
        if 'is_super' in data:
            sets.append('is_super = ?')
            vals.append(int(bool(data['is_super'])))
        if 'password' in data and data.get('password'):
            if len(data['password']) < 8:
                return jsonify({'error': 'Password must be at least 8 characters'}), 400
            sets.append('password_hash = ?')
            vals.append(generate_password_hash(data['password'], method=_HASH_METHOD))
        if 'langs' in data and isinstance(data.get('langs'), list):
            valid_langs = set(_lang_meta().keys())
            new_langs = sorted({l for l in data['langs'] if l in valid_langs})
            conn.execute('DELETE FROM editor_langs WHERE editor_id = ?', (eid,))
            conn.executemany(
                'INSERT INTO editor_langs (editor_id, lang_code) VALUES (?, ?)',
                [(eid, l) for l in new_langs]
            )
            current['langs'] = new_langs

        if sets:
            sets.append('updated_at = ?')
            vals.append(int(time.time()))
            vals.append(eid)
            conn.execute(f'UPDATE editors SET {", ".join(sets)} WHERE id = ?', vals)
        conn.commit()
        result = _editor_row(conn, eid)
    return jsonify(result)


@bp.route('/editors/<int:eid>', methods=['DELETE'])
@require_same_origin
@require_super
def api_delete_editor(editor, eid):
    if eid == editor['id']:
        return jsonify({'error': 'You cannot delete your own account'}), 400
    with get_webdata_db() as conn:
        row = conn.execute('SELECT id FROM editors WHERE id = ?', (eid,)).fetchone()
        if not row:
            return jsonify({'error': 'Editor not found'}), 404
        # SQLite doesn't enforce ON DELETE CASCADE without PRAGMA foreign_keys,
        # so clean up the language grants explicitly.
        conn.execute('DELETE FROM editor_langs WHERE editor_id = ?', (eid,))
        conn.execute('DELETE FROM editors WHERE id = ?', (eid,))
        conn.commit()
    return jsonify({'deleted': eid})
