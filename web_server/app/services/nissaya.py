# app/services/nissaya.py
"""Myanmar Nissaya variant support.

``epitaka_<lang>_nissaya.db`` stores interlinear nissaya content as a JSON
array of ``{pali, meaning, note?}`` objects (or plain text). A book can have
several nissaya editions (``nissaya_id``); we show the most complete one for
each book.
"""
import json
import sqlite3

from ..config import Config
from ..utils.cache import TTLCache
from ..utils.db import get_nissaya_db
from ..utils.text import markdown_to_html

_BEST_NISSAYA_CACHE = TTLCache(max_size=512, ttl=3600)


def has_nissaya(lang_code):
    return bool(lang_code and Config.get_variant_path(lang_code, "nissaya"))


def _render_text(text):
    return markdown_to_html(text).replace("\n", "<br>")


def render_nissaya_html(content):
    """Convert a nissaya ``content`` cell to HTML."""
    if not content:
        return ""
    text = content.strip()
    if not text:
        return ""

    if text.startswith("["):
        try:
            items = json.loads(text)
        except (ValueError, TypeError):
            items = None
        if isinstance(items, list):
            parts = []
            has_pair = False
            for item in items:
                if not isinstance(item, dict):
                    continue
                pali = (item.get("pali") or "").strip()
                meaning = (item.get("meaning") or "").strip()
                note = (item.get("note") or "").strip()
                if pali or meaning:
                    if has_pair:
                        parts.append('<span class="nissaya-sep">|</span>')
                    bits = ['<span class="nissaya-pair">']
                    if pali:
                        colon = ":" if meaning else ""
                        bits.append(
                            f'<strong class="nissaya-pali">{_render_text(pali)}{colon}</strong>'
                        )
                    if meaning:
                        if pali:
                            bits.append(" ")
                        bits.append(
                            f'<span class="nissaya-meaning">{_render_text(meaning)}</span>'
                        )
                    bits.append("</span>")
                    parts.append("".join(bits))
                    has_pair = True
                if note:
                    parts.append(
                        f'<span class="nissaya-note">{_render_text(note)}</span>'
                    )
            return "".join(parts)

    return f'<span class="nissaya-plain">{_render_text(text)}</span>'


def _best_nissaya_id(conn, lang_code, book_id):
    path = Config.get_variant_path(lang_code, "nissaya") or ""
    key = (path, book_id)
    cached = _BEST_NISSAYA_CACHE.get(key)
    if cached is not None:
        return None if cached == -1 else cached

    result = -1
    try:
        row = conn.execute(
            "SELECT nissaya_id FROM sentences WHERE book_id = ? "
            "GROUP BY nissaya_id ORDER BY COUNT(*) DESC, nissaya_id ASC LIMIT 1",
            (book_id,),
        ).fetchone()
        if row is not None:
            result = row[0]
    except sqlite3.Error:
        pass

    _BEST_NISSAYA_CACHE.set(key, result)
    return None if result == -1 else result


def get_section_nissaya(book_id, para_id, end_para, lang_code):
    """Return ``{(para_id, line_id): html}`` for one section range."""
    if not lang_code:
        return {}
    conn = get_nissaya_db(lang_code)
    if conn is None:
        return {}
    nissaya_id = _best_nissaya_id(conn, lang_code, book_id)
    if nissaya_id is None:
        return {}

    try:
        rows = conn.execute(
            "SELECT para_id, line_id, content FROM sentences "
            "WHERE book_id = ? AND nissaya_id = ? "
            "AND para_id >= ? AND para_id < ? "
            "ORDER BY para_id, line_id",
            (book_id, nissaya_id, para_id, end_para),
        ).fetchall()
    except sqlite3.Error:
        return {}

    result = {}
    for row in rows:
        html = render_nissaya_html(row["content"])
        if html:
            result[(row["para_id"], row["line_id"])] = html
    return result


def get_heading_nissaya_map(book_id, para_ids, lang_code):
    """Return ``{para_id: html}`` for heading sentences (line_id = 1)."""
    if not lang_code or not para_ids:
        return {}
    conn = get_nissaya_db(lang_code)
    if conn is None:
        return {}
    nissaya_id = _best_nissaya_id(conn, lang_code, book_id)
    if nissaya_id is None:
        return {}

    result = {}
    ids = list(para_ids)
    for start in range(0, len(ids), 500):
        chunk = ids[start : start + 500]
        placeholders = ",".join("?" * len(chunk))
        try:
            rows = conn.execute(
                "SELECT para_id, content FROM sentences "
                f"WHERE book_id = ? AND nissaya_id = ? AND line_id = 1 "
                f"AND para_id IN ({placeholders})",
                [book_id, nissaya_id, *chunk],
            ).fetchall()
        except sqlite3.Error:
            continue
        for row in rows:
            html = render_nissaya_html(row["content"])
            if html:
                result[row["para_id"]] = html
    return result
