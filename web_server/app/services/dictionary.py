# app/services/dictionary.py
"""
Dictionary lookup service.

Sources:
  * dpd-dictionary.db (dpd_lookup → dpd_headwords) — the Digital Pāli Dictionary
  * epitaka.db (dictionary + dictionary_books) — every dictionary book that
    actually contains entries

Every lookup searches all requested sources in the order the caller asks for
(the web reader sends the user's saved order/visibility from Settings). When no
source list is supplied we fall back to every available source, DPD first.
"""
import bisect
import json
import time
from urllib.parse import quote

from ..utils.db import get_dpd_db, get_db, get_translation_db
from ..services.books import get_book_name
from ..services.toc import build_slug_map
from ..utils.text import normalize_pali, markdown_to_html
from ..config import Config
import re


# ─────────────────────────────────────────────────────────────────────────────
# Source registry
# ─────────────────────────────────────────────────────────────────────────────

DPD_SOURCE_ID = 'dpd'
DPD_SOURCE_NAME = 'Digital Pāli Dictionary (DPD)'
TEXTS_SOURCE_ID = 'texts'
TEXTS_SOURCE_NAME = 'In the texts'

_PALI_VOWELS = 'aāiīuūeo'
_PALI_STEM_ENDINGS = [
    r'ena$',
    r'e(h|bh)i$',
    r'ssa$',
    r'(?<=[āīū])naṃ$',
    r'smāc$',
    r'mhā$',
    r'smiṃ$',
    r'mhi$',
    r'esu$',
    r'āni$',
    r'(?<=ā)yo$',
    r'(?<=i)yā$',
    r'(?<=ā)yaṃ?$',
    r'(?<=[āiīuū])su$',
    r'o$',
    r'e$',
]

_DICT_LIST_CACHE = {'ts': 0.0, 'data': None}
_DICT_LIST_TTL = 300  # seconds

# Some imported dictionaries have entries but no row in dictionary_books.
_FALLBACK_BOOK_NAMES = {
    61: 'Pali–German Dictionary',
}


def _book_source_id(book_id: int) -> str:
    return f'book-{int(book_id)}'


def _parse_book_id(source_id: str):
    if not isinstance(source_id, str) or not source_id.startswith('book-'):
        return None
    try:
        return int(source_id[5:])
    except (TypeError, ValueError):
        return None


def list_dictionaries(force: bool = False) -> list:
    """
    Return every available dictionary source, DPD first then the books
    ordered by ``dictionary_books.user_order``.

    Each item::

        {"id": "dpd", "name": "Digital Pāli Dictionary (DPD)",
         "order": 0, "enabled": True}
    """
    now = time.monotonic()
    cached = _DICT_LIST_CACHE.get('data')
    if (
        not force
        and cached is not None
        and now - _DICT_LIST_CACHE.get('ts', 0) < _DICT_LIST_TTL
    ):
        return [dict(item) for item in cached]

    items = []

    if get_dpd_db() is not None:
        items.append({
            'id': DPD_SOURCE_ID,
            'name': DPD_SOURCE_NAME,
            'order': 0,
            'enabled': True,
        })

    items.append({
        'id': TEXTS_SOURCE_ID,
        'name': TEXTS_SOURCE_NAME,
        'order': 0.5,
        'enabled': True,
    })

    try:
        with get_db() as conn:
            rows = conn.execute(
                '''
                SELECT d.book_id                              AS id,
                       TRIM(COALESCE(b.name, ''))             AS name,
                       COALESCE(b.user_order, 1000)           AS user_order
                FROM (SELECT DISTINCT book_id FROM dictionary
                      WHERE typeof(book_id) = 'integer') d
                LEFT JOIN dictionary_books b ON b.id = d.book_id
                ORDER BY user_order, name
                '''
            ).fetchall()
    except Exception:
        rows = []

    for row in rows:
        book_id = row['id']
        if book_id is None:
            continue
        name = (
            (row['name'] or '').strip()
            or _FALLBACK_BOOK_NAMES.get(book_id)
            or f'Dictionary {book_id}'
        )
        items.append({
            'id': _book_source_id(book_id),
            'name': name,
            'order': int(row['user_order'] or 1000),
            'enabled': True,
        })

    items.sort(key=lambda item: (item['order'], item['name'].lower()))

    # Keep one entry per id (defensive against duplicate book rows).
    seen = set()
    unique = []
    for item in items:
        if item['id'] in seen:
            continue
        seen.add(item['id'])
        unique.append(item)

    _DICT_LIST_CACHE['data'] = unique
    _DICT_LIST_CACHE['ts'] = time.monotonic()
    return [dict(item) for item in unique]


def _resolve_sources(sources) -> list:
    """Normalise the caller's source list while preserving its order."""
    if sources is None:
        return [item['id'] for item in list_dictionaries() if item.get('enabled')]

    if isinstance(sources, str):
        sources = [part.strip() for part in sources.split(',') if part.strip()]

    seen = set()
    ordered = []
    for source_id in sources:
        if source_id and source_id not in seen:
            seen.add(source_id)
            ordered.append(source_id)
    return ordered


# ─────────────────────────────────────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────────────────────────────────────

def search_auto(word: str, sources=None, lang=None) -> list:
    """
    Full dictionary lookup pipeline across the requested dictionary sources.

    ``sources`` may be a comma-separated string or a list of source ids
    (``dpd``, ``book-8`` …). ``None`` means every available source.
    ``lang`` selects the translation database used for the sentence usages.

    Returns dictionary entries shaped like:
    {
        "word":        str,            # headword / lemma
        "definition":  str,            # HTML definition body
        "book_name":   str,            # dictionary source name (legacy)
        "source_id":   str,            # stable source identifier
        "source_name": str,            # display name for grouping
    }

    The ``texts`` source adds one extra entry with ``type: "usages"``:
    {
        "word":        str,
        "definition":  "",
        "book_name":   "In the texts",
        "source_id":   "texts",
        "source_name": "In the texts",
        "type":        "usages",
        "usages":      [
            {
                "book_name":    str,
                "para_id":      int,
                "line_id":      int,
                "word":         str,
                "ending":       str | None,
                "pali":         str,
                "translation":  str | None,
                "reader_url":   str,
            },
            ...
        ]
    }
    """
    word = word.strip().lower()
    word = "".join(c for c in word if c.isalnum())
    if not word:
        return []

    source_ids = _resolve_sources(sources)
    dpd_results = _search_dpd(word)
    terms = _resolve_search_terms(word, dpd_results)

    results = []

    for source_id in source_ids:
        if source_id == DPD_SOURCE_ID:
            results.extend(dpd_results)
            continue

        if source_id == TEXTS_SOURCE_ID:
            usages = _get_usages_for_terms(terms, lang=lang)
            if usages:
                results.append({
                    'word': terms[0] if terms else word,
                    'definition': '',
                    'book_name': TEXTS_SOURCE_NAME,
                    'source_id': TEXTS_SOURCE_ID,
                    'source_name': TEXTS_SOURCE_NAME,
                    'type': 'usages',
                    'stem': terms[0] if terms else word,
                    'usages': usages,
                })
            continue

        book_id = _parse_book_id(source_id)
        if book_id is not None:
            results.extend(_search_epitaka_dict(terms, book_id))

    return results


def _resolve_search_terms(word: str, dpd_results: list) -> list:
    terms = []
    seen = set()

    def add(term):
        term = (term or '').strip().lower()
        if not term:
            return
        if term not in seen:
            seen.add(term)
            terms.append(term)
        normalized = normalize_pali(term)
        if normalized and normalized not in seen:
            seen.add(normalized)
            terms.append(normalized)

    for entry in dpd_results:
        if entry.get('type') == 'deconstruction':
            continue
        add(entry.get('word'))
    for entry in dpd_results:
        if entry.get('type') == 'deconstruction':
            continue
        add(entry.get('stem'))
    add(word)
    return terms


# ─────────────────────────────────────────────────────────────────────────────
# DPD Dictionary (dpd-dictionary.db)
# ─────────────────────────────────────────────────────────────────────────────

def _strip_dpd_secondary_meaning(html: str) -> str:
    if not html:
        return html

    def _summary(match):
        summary = match.group(1)
        summary = re.sub(
            r'(</b>)\s*(?:(?!\(lit\.|\[|</summary>).)*',
            r'\1 ',
            summary,
            count=1,
            flags=re.S,
        )
        return '<summary>' + summary + '</summary>'

    return re.sub(r'<summary>(.*?)</summary>', _summary, html, count=1, flags=re.S)


def _search_dpd(word: str) -> list:
    """Search dpd-dictionary.db using the new schema (dpd_lookup → dpd_headwords)."""
    dpd_db = get_dpd_db()
    if dpd_db is None:
        return []

    results = []

    # Step 1: Look up the word in dpd_lookup table
    cursor = dpd_db.cursor()

    # Try exact match first
    cursor.execute(
        'SELECT lookup_key, headwords, deconstructor FROM dpd_lookup WHERE lookup_key = ?',
        (word,),
    )
    row = cursor.fetchone()

    # Try prefix match if exact match fails
    if not row:
        cursor.execute(
            'SELECT lookup_key, headwords, deconstructor FROM dpd_lookup WHERE lookup_key LIKE ? LIMIT 1',
            (word + '%',),
        )
        row = cursor.fetchone()

    if not row:
        return []

    # Parse headwords JSON (list of int IDs referencing dpd_headwords)
    headwords_json = row['headwords']
    deconstructor_json = row['deconstructor']

    try:
        headword_ids = json.loads(headwords_json) if headwords_json else []
    except (json.JSONDecodeError, TypeError):
        headword_ids = []

    # Parse deconstructor for compound analysis
    deconstructor_parts = []
    if deconstructor_json:
        try:
            deconstructor_parts = json.loads(deconstructor_json)
        except (json.JSONDecodeError, TypeError):
            pass

    # If no headwords but deconstructor exists, return decomposition entries
    if not headword_ids and deconstructor_parts:
        for decon_str in deconstructor_parts:
            # Parse each decomposition: "canda + gutto" → ["canda", "gutto"]
            component_words = [w.strip() for w in decon_str.replace(' + ', '+').split('+') if w.strip()]
            if component_words:
                results.append({
                    'word': word,
                    'type': 'deconstruction',
                    'deconstruction': decon_str,
                    'components': component_words,
                    'book_name': DPD_SOURCE_NAME,
                    'source_id': DPD_SOURCE_ID,
                    'source_name': DPD_SOURCE_NAME,
                    'definition': '',
                    'stem': word,
                })
        return results

    if not headword_ids:
        return []

    # Step 2: Fetch headword entries from dpd_headwords
    placeholders = ','.join('?' * len(headword_ids))
    cursor.execute(
        f'SELECT id, lemma_1, meaning_html, antonym, synonym, stem, pattern '
        f'FROM dpd_headwords WHERE id IN ({placeholders})',
        headword_ids,
    )
    headword_rows = cursor.fetchall()

    for hw in headword_rows:
        lemma = hw['lemma_1'] or ''
        meaning_html = hw['meaning_html'] or ''
        stem = hw['stem'] or lemma

        # Clean lemma: remove trailing id suffix like " 1.1", " 2.1"
        clean_lemma = re.sub(r'\s+[\d\.]+$', '', lemma).strip()

        # Build definition HTML
        definition = _strip_dpd_secondary_meaning(meaning_html)

        # Add deconstructor info if available
        if deconstructor_parts:
            decon_html = '<div class="dpd-deconstructor">'
            for part in deconstructor_parts:
                decon_html += f'<span class="dpd-decon-part">{part}</span>'
            decon_html += '</div>'
            definition = decon_html + definition

        results.append({
            'word': clean_lemma or word,
            'definition': definition,
            'book_name': DPD_SOURCE_NAME,
            'source_id': DPD_SOURCE_ID,
            'source_name': DPD_SOURCE_NAME,
            'stem': stem or clean_lemma or word,
        })

    return results


# ─────────────────────────────────────────────────────────────────────────────
# Epitaka Dictionary (fallback from epitaka.db)
# ─────────────────────────────────────────────────────────────────────────────

def _search_epitaka_dict(terms, book_id: int) -> list:
    """Search one dictionary book from the epitaka.db ``dictionary`` table."""
    if isinstance(terms, str):
        terms = [terms]
    terms = [t for t in terms if t]
    if not terms:
        return []

    with get_db() as conn:
        cursor = conn.cursor()
        placeholders = ','.join('?' * len(terms))
        rows = cursor.execute(
            f'''
            SELECT d.word, d.definition,
                   TRIM(COALESCE(b.name, '')) AS book_name
            FROM dictionary d
            LEFT JOIN dictionary_books b ON b.id = d.book_id
            WHERE d.word IN ({placeholders}) AND d.book_id = ?
            ''',
            (*terms, book_id),
        ).fetchall()

    if not rows:
        return []

    term_index = {term: index for index, term in enumerate(terms)}
    rows = sorted(
        rows,
        key=lambda row: (term_index.get(row['word'], len(terms)), row['word']),
    )

    fallback_name = _FALLBACK_BOOK_NAMES.get(book_id) or f'Dictionary {book_id}'
    source_id = _book_source_id(book_id)
    book_name = (rows[0]['book_name'] or '').strip() or fallback_name

    return [
        {
            'word': row['word'],
            'definition': row['definition'],
            'book_name': book_name,
            'source_id': source_id,
            'source_name': book_name,
            'stem': row['word'],
        }
        for row in rows
    ]


# ─────────────────────────────────────────────────────────────────────────────
# Sentence usage lookup (from epitaka.db pali_definition table)
# ─────────────────────────────────────────────────────────────────────────────

def _pali_stem(word: str) -> str:
    stem = (word or '').strip()
    stem = re.sub(r'[\u104a\u104b\u2018\u2019",.?]', '', stem)
    for ending in _PALI_STEM_ENDINGS:
        if re.search(ending, stem):
            stem = re.sub(ending, 'a', stem)
            break
    if stem.endswith('ṃ'):
        stem = stem[:-1]
    return stem


def _definition_prefix(word: str) -> str:
    prefix = _pali_stem((word or '').lower())
    if len(prefix) > 5 and prefix[-1] in _PALI_VOWELS:
        prefix = prefix[:-1]
    return prefix


def _get_usages_for_terms(terms, limit: int = 5, lang=None) -> list:
    """
    Find sentences in pali_definition whose word matches one of the resolved
    dictionary terms (or a closely-related inflected form), then join with the
    sentences table to get the full Pali text.

    When ``lang`` names an available translation database, each usage also
    carries the translation of its sentence.

    Returns up to ``limit`` usage dicts.
    """
    terms = [term for term in terms if term]
    if not terms:
        return []

    prefixes = []
    for term in terms:
        prefix = _definition_prefix(term)
        if prefix and prefix not in prefixes:
            prefixes.append(prefix)
    if not prefixes:
        return []

    glob_clauses = ' OR '.join(['pd.word GLOB ?'] * len(prefixes))
    placeholders = ','.join('?' * len(terms))
    params = [prefix + '*' for prefix in prefixes]
    params.extend(terms)
    params.append(limit)

    try:
        with get_db() as conn:
            rows = conn.execute(
                f'''
                SELECT
                    pd.book_id,
                    pd.para_id,
                    pd.line_id,
                    pd.word,
                    pd.ending,
                    s.pali
                FROM pali_definition pd
                JOIN sentences s
                  ON  s.book_id = pd.book_id
                  AND s.para_id = pd.para_id
                  AND s.line_id = pd.line_id
                WHERE ({glob_clauses})
                ORDER BY
                    CASE WHEN pd.word IN ({placeholders}) THEN 0 ELSE 1 END,
                    length(pd.word), pd.word,
                    pd.book_id, pd.para_id, pd.line_id
                LIMIT ?
                ''',
                params,
            ).fetchall()
    except Exception:
        return []

    # Links go straight to the section page in the reader's language; the
    # fragment (#para-line) makes the reader scroll to the sentence.
    slug_map = {}
    if rows:
        with get_db() as conn:
            slug_map = build_slug_map(
                conn, [(row['book_id'], row['para_id']) for row in rows])
    link_lang = lang if lang in Config.detect_translations() else Config.DEFAULT_LANG

    translation_map = {}
    if lang and rows:
        try:
            trans_db = get_translation_db(lang)
            if trans_db is not None:
                key_clauses = ' OR '.join(
                    ['(book_id = ? AND para_id = ? AND line_id = ?)'] * len(rows)
                )
                key_params = []
                for row in rows:
                    key_params.extend([
                        row['book_id'], row['para_id'], row['line_id'],
                    ])
                trans_rows = trans_db.execute(
                    'SELECT book_id, para_id, line_id, translation '
                    f'FROM sentences WHERE {key_clauses}',
                    key_params,
                ).fetchall()
                for trans_row in trans_rows:
                    translation = trans_row['translation'] or ''
                    if translation:
                        translation_map[(
                            trans_row['book_id'],
                            trans_row['para_id'],
                            trans_row['line_id'],
                        )] = translation
        except Exception:
            translation_map = {}

    usages = []
    for row in rows:
        book_id = row['book_id']
        para_id = row['para_id']
        line_id = row['line_id']
        word = row['word']
        ending = row['ending']
        pali = row['pali'] or ''
        translation = translation_map.get((book_id, para_id, line_id))
        slug = slug_map.get((book_id, para_id)) or ''
        path = f"/{link_lang}/book/{book_id}" + (f"/{slug}" if slug else '')

        usages.append({
            "book_name": get_book_name(book_id),
            "para_id": para_id,
            "line_id": line_id,
            "word": word,
            "ending": ending,
            "pali": markdown_to_html(pali),
            "translation": markdown_to_html(translation) if translation else None,
            "reader_url": f"{path}?q={quote(word)}#{para_id}-{line_id}",
        })

    return usages


# ─────────────────────────────────────────────────────────────────────────────
# Neighbouring headwords (previous / next word in the dictionary)
# ─────────────────────────────────────────────────────────────────────────────

_PALI_ALPHABET = (
    'a ā i ī u ū e o ṃ k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ '
    't th d dh n p ph b bh m y r l v s h ḷ'
).split()
_PALI_RANK = {letter: chr(i + 1) for i, letter in enumerate(_PALI_ALPHABET)}
_PALI_LETTER_RE = re.compile(r'[kgcjṭḍtdpb]h|.', re.S)

_HEADWORDS_CACHE = None  # (sort keys, words); the DPD file is read-only


def _pali_sort_key(word: str) -> str:
    """Sort key for Pāli alphabetical order (aspirates are single letters)."""
    return ''.join(
        _PALI_RANK.get(letter, letter) for letter in _PALI_LETTER_RE.findall(word))


def _sorted_headwords():
    global _HEADWORDS_CACHE
    if _HEADWORDS_CACHE is None:
        dpd_db = get_dpd_db()
        if dpd_db is None:
            return [], []
        words = set()
        for row in dpd_db.execute('SELECT lemma_1 FROM dpd_headwords'):
            lemma = re.sub(r'\s+[\d\.]+$', '', row['lemma_1'] or '').strip().lower()
            if lemma.isalpha():
                words.add(lemma)
        pairs = sorted((_pali_sort_key(word), word) for word in words)
        _HEADWORDS_CACHE = ([key for key, _ in pairs], [word for _, word in pairs])
    return _HEADWORDS_CACHE


def neighbor_words(word: str) -> dict:
    """The DPD headwords just before and after ``word`` ({"prev", "next"})."""
    word = ''.join(c for c in (word or '').lower() if c.isalnum())
    keys, words = _sorted_headwords()
    if not word or not words:
        return {'prev': None, 'next': None}
    key = _pali_sort_key(word)
    before = bisect.bisect_left(keys, key) - 1
    after = bisect.bisect_right(keys, key)
    return {
        'prev': words[before] if before >= 0 else None,
        'next': words[after] if after < len(words) else None,
    }


# ─────────────────────────────────────────────────────────────────────────────
# Word suggestions (for autocomplete)
# ─────────────────────────────────────────────────────────────────────────────

def suggest_words(query: str) -> list:
    """Get word suggestions from DPD and the epitaka.db dictionary books."""
    query = (query or '').strip().lower()
    if not query:
        return []

    limit = Config.MAX_SUGGESTIONS
    suggestions = []
    seen = set()

    def _add(term):
        if term and term not in seen:
            seen.add(term)
            suggestions.append(term)

    dpd_db = get_dpd_db()
    if dpd_db is not None:
        try:
            cursor = dpd_db.cursor()
            cursor.execute(
                'SELECT lookup_key FROM dpd_lookup WHERE lookup_key LIKE ? '
                'ORDER BY lookup_key LIMIT ?',
                (query + '%', limit),
            )
            for row in cursor.fetchall():
                _add(row['lookup_key'])
        except Exception:
            pass

    # Include headwords from the other dictionary books so words unique to
    # those dictionaries are still offered by autocomplete.
    if len(suggestions) < limit:
        try:
            with get_db() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    'SELECT DISTINCT word FROM dictionary WHERE word LIKE ? '
                    'ORDER BY word LIMIT ?',
                    (query + '%', limit),
                )
                for row in cursor.fetchall():
                    _add(row['word'])
        except Exception:
            pass

    if len(suggestions) < limit:
        for term in _fallback_suggest(query, limit):
            _add(term)

    return suggestions[:limit]


def _fallback_suggest(query: str, limit: int = None) -> list:
    """Fallback: try from epitaka.db words table if it exists."""
    limit = limit or Config.MAX_SUGGESTIONS
    try:
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute(
                'SELECT word FROM words WHERE plain LIKE ? ORDER BY frequency DESC LIMIT ?',
                (normalize_pali(query) + '%', limit),
            )
            return [r['word'] for r in cursor.fetchall()]
    except Exception:
        return []
