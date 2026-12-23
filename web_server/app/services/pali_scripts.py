# app/services/pali_scripts.py
"""Server-side Pāli script lookup.

Pre-converted Pāli text lives in the read-only sidecar database
``data/epitaka_scripts.db`` (built by ``scripts/build_script_cache.mjs``).
At request time this module only decompresses one section / book blob per
(script, book) and caches the result in process — no transliteration runs
on the request path.

Every lookup falls back to ``None`` when the sidecar or an entry is missing,
so a stale or absent sidecar never breaks a page (Roman text stays in place).
"""
import json
import os
import sqlite3
import threading
import zlib

from ..config import Config
from ..languages import script_for_lang
from ..utils.cache import TTLCache

_HEADINGS_CACHE = TTLCache(max_size=16, ttl=3600)
_BOOK_NAMES_CACHE = TTLCache(max_size=16, ttl=3600)
_available_scripts = {}

_local = threading.local()
_warned = set()
_warn_lock = threading.Lock()


def _warn_once(key, message):
    with _warn_lock:
        if key in _warned:
            return
        _warned.add(key)
    print(f"WARNING [pali_scripts]: {message}")


def scripting_enabled() -> bool:
    """Env kill switch: PALI_SCRIPT_RENDER=0 forces Roman rendering."""
    return (os.environ.get("PALI_SCRIPT_RENDER", "1") or "1").strip().lower() not in (
        "0",
        "false",
        "off",
        "no",
    )


def script_available(script: str) -> bool:
    """True when the sidecar has data for this script (cached per process)."""
    if not script or script == "ro":
        return True
    cached = _available_scripts.get(script)
    if cached is not None:
        return cached
    conn = _connect()
    ok = False
    if conn is not None:
        try:
            row = conn.execute(
                "SELECT 1 FROM book_names WHERE script = ? LIMIT 1", (script,)
            ).fetchone()
            ok = row is not None
        except sqlite3.Error as exc:
            _warn_once(("available", script), f"availability check failed: {exc}")
    _available_scripts[script] = ok
    return ok


def render_script(lang: str) -> str:
    """Script to render server-side for a language page.

    Falls back to Roman ('ro') when rendering is disabled or the sidecar has
    no data for the language's script, so the client converter still handles
    it exactly as before.
    """
    if not scripting_enabled():
        return "ro"
    script = script_for_lang(lang)
    if script == "ro" or not script_available(script):
        return "ro"
    return script


def _connect():
    """Thread-local read-only connection to the script sidecar, or None."""
    path = Config.SCRIPTS_DB
    if not os.path.isfile(path):
        return None
    conn = getattr(_local, "conn", None)
    if conn is not None and getattr(_local, "path", None) == path:
        return conn
    try:
        conn = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA cache_size = -2048")
        conn.execute("PRAGMA mmap_size = 33554432")
    except sqlite3.Error as exc:
        _warn_once(("connect", path), f"cannot open {path}: {exc}")
        return None
    _local.conn = conn
    _local.path = path
    return conn


def _decompress(blob):
    try:
        return json.loads(zlib.decompress(blob).decode("utf-8"))
    except (zlib.error, ValueError, TypeError) as exc:
        _warn_once("decompress", f"bad blob: {exc}")
        return None


def get_section_pali(book_id: str, para_id: int, script: str):
    """{ (para_id, line_id): converted_pali } for one section, or None."""
    if not script or script == "ro":
        return None
    conn = _connect()
    if conn is None:
        return None
    try:
        row = conn.execute(
            "SELECT data FROM section_text "
            "WHERE script = ? AND book_id = ? AND para_id = ?",
            (script, book_id, para_id),
        ).fetchone()
    except sqlite3.Error as exc:
        _warn_once(("section", script), f"section_text lookup failed: {exc}")
        return None
    if row is None:
        return None
    rows = _decompress(row["data"])
    if rows is None:
        return None
    return {(r[0], r[1]): r[2] for r in rows}


def get_book_headings(book_id: str, script: str):
    """{ para_id: converted_title } for every heading in a book, or None."""
    if not script or script == "ro":
        return None
    key = (script, book_id)
    cached = _HEADINGS_CACHE.get(key)
    if cached is not None:
        return cached
    conn = _connect()
    if conn is None:
        return None
    try:
        row = conn.execute(
            "SELECT data FROM book_headings WHERE script = ? AND book_id = ?",
            (script, book_id),
        ).fetchone()
    except sqlite3.Error as exc:
        _warn_once(("headings", script), f"book_headings lookup failed: {exc}")
        return None
    if row is None:
        return None
    data = _decompress(row["data"])
    if data is None:
        return None
    titles = {int(pid): title for pid, title in data.items()}
    _HEADINGS_CACHE.set(key, titles)
    return titles


def get_book_names(script: str):
    """{ book_id: converted Pāli title } for all books, or {}."""
    if not script or script == "ro":
        return {}
    cached = _BOOK_NAMES_CACHE.get(script)
    if cached is not None:
        return cached
    conn = _connect()
    if conn is None:
        return {}
    try:
        rows = conn.execute(
            "SELECT book_id, name FROM book_names WHERE script = ?",
            (script,),
        ).fetchall()
    except sqlite3.Error as exc:
        _warn_once(("book_names", script), f"book_names lookup failed: {exc}")
        return {}
    names = {r["book_id"]: r["name"] for r in rows}
    _BOOK_NAMES_CACHE.set(script, names)
    return names


def get_book_name(book_id: str, script: str):
    """Converted Pāli title for one book, or None."""
    if not script or script == "ro":
        return None
    return get_book_names(script).get(book_id)
