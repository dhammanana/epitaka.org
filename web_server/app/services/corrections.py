"""Reviewing translation corrections: accept, reject, undo, direct edits.

Two queues are read through one interface:

  * ``translation_suggestions`` (readers, AI assistants, editors), and
  * ``translation_remarks`` inside each translation database (the findings of
    the AI check, and proposals made in the former /editor console).

An item is addressed by a key: ``s:12`` or ``r:en:345``. Every change to a
translation line goes through :func:`change_line`, which refuses to overwrite
text the reviewer has not seen and writes ``correction_history``.
"""
from __future__ import annotations

import time

from ..utils.db import get_db, get_suggestions_db, get_translation_db, get_translation_db_path
from .books import load_hierarchy
from .translation_suggestions import clean_translation, plain_translation

TABS = ("readers", "editors", "assistants", "findings")
_SOURCES = {"readers": ("web", "app"), "editors": ("editor",), "assistants": ("mcp",)}
STATUSES = ("pending", "applied", "rejected")


class CorrectionError(ValueError):
    status = 400


class Conflict(CorrectionError):
    """The live line is not what the reviewer saw."""
    status = 409


# ── translation_remarks ───────────────────────────────────────────────────

def remarks_db(lang):
    """The translation database, or None when it has no remarks table."""
    from ..routes.editor import ensure_remark_schema
    path = get_translation_db_path(lang)
    db = get_translation_db(lang) if path else None
    if db is None or not db.execute(
        "SELECT 1 FROM sqlite_master WHERE type='table' AND name='translation_remarks'"
    ).fetchone():
        return None
    ensure_remark_schema(db, path)
    return db


# ── Live text ─────────────────────────────────────────────────────────────

def _live(db, book_id, para_id, line_id):
    row = db.execute(
        "SELECT translation FROM sentences WHERE book_id=? AND para_id=? AND line_id=?",
        (book_id, para_id, line_id)).fetchone()
    return None if row is None else row["translation"] or ""


def _clear_caches():
    from ..routes.main import _BOOK_PAGE_CACHE
    from .toc import _SECTION_CACHE
    _SECTION_CACHE.clear()
    _BOOK_PAGE_CACHE.clear()


def change_line(*, lang, book_id, para_id, line_id, text, expected, by,
                origin="direct", origin_id=None) -> int:
    """Put ``text`` in the live translation. Returns the history id."""
    db = get_translation_db(lang)
    if db is None:
        raise CorrectionError("Unknown translation language")
    new = clean_translation(text)
    if not new:
        raise CorrectionError("The translation cannot be empty")
    try:
        db.execute("BEGIN IMMEDIATE")
        live = _live(db, book_id, para_id, line_id)
        if live is None:
            raise CorrectionError("This line is not in the translation")
        if clean_translation(live) != clean_translation(expected):
            raise Conflict("This line has changed since you opened it. Check the new text.")
        if new == clean_translation(live):
            raise CorrectionError("The text is the same as the current translation")
        db.execute(
            "UPDATE sentences SET translation=? WHERE book_id=? AND para_id=? AND line_id=?",
            (new, book_id, para_id, line_id))
        with get_suggestions_db() as sdb:
            hid = sdb.execute(
                "INSERT INTO correction_history (lang, book_id, para_id, line_id, "
                "old_text, new_text, origin, origin_id, changed_by) VALUES (?,?,?,?,?,?,?,?,?)",
                (lang, book_id, para_id, line_id, live, new, origin, origin_id, by)).lastrowid
            db.commit()
            sdb.commit()
    except Exception:
        db.rollback()
        with get_suggestions_db() as sdb:
            sdb.rollback()
        raise
    _clear_caches()
    return hid


# ── One item ──────────────────────────────────────────────────────────────

def get_item(key: str) -> dict:
    parts = str(key or "").split(":")
    try:
        if parts[0] == "s" and len(parts) == 2:
            with get_suggestions_db() as sdb:
                row = sdb.execute(
                    "SELECT * FROM translation_suggestions WHERE id=?", (int(parts[1]),)).fetchone()
            if row:
                return _from_suggestion(row)
        elif parts[0] == "r" and len(parts) == 3:
            db = remarks_db(parts[1])
            row = db and db.execute(
                "SELECT * FROM translation_remarks WHERE id=?", (int(parts[2]),)).fetchone()
            if row:
                return _from_remark(parts[1], row)
    except ValueError:
        pass
    raise CorrectionError("Suggestion not found")


def _from_suggestion(r) -> dict:
    return {
        "key": f"s:{r['id']}", "id": r["id"], "lang": r["lang"], "book_id": r["book_id"],
        "para_id": r["para_id"], "line_id": r["line_id"], "status": r["status"],
        "tab": next((t for t, src in _SOURCES.items() if r["source"] in src), "readers"),
        "seen": plain_translation(r["original_translation"]),
        "text": plain_translation(r["suggested_translation"]),
        "note": r["note"], "problem": "", "reason": r["reason"], "source": r["source"],
        "sender": r["sender_name"], "uid": r["uid"], "created_at": r["created_at"],
        "reviewed_by": r["reviewed_by"], "review_note": r["review_note"],
    }


def _from_remark(lang, r) -> dict:
    human = r["kind"] == "human"
    return {
        "key": f"r:{lang}:{r['id']}", "id": r["id"], "lang": lang, "book_id": r["book_id"],
        "para_id": r["para_id"], "line_id": r["line_id"], "status": r["status"] or "pending",
        "tab": "editors" if human else "findings", "seen": None,
        "text": plain_translation(r["proposed"] or r["translation"]),
        "note": r["note"] or "", "problem": r["conflict"] or "", "reason": "",
        "source": "editor" if human else "check", "sender": r["editor_name"] or "", "uid": "",
        "created_at": r["created_at"] or "",
        "reviewed_by": r["applied_by"] or r["rejected_by"] or "", "review_note": "",
    }


def _set_status(item, status, by="", note=""):
    if item["key"].startswith("s:"):
        with get_suggestions_db() as sdb:
            sdb.execute(
                "UPDATE translation_suggestions SET status=?, reviewed_by=?, review_note=?, "
                "reviewed_at=CASE WHEN ?='pending' THEN NULL ELSE datetime('now') END WHERE id=?",
                (status, by, note, status, item["id"]))
            sdb.commit()
        return
    db = remarks_db(item["lang"])
    now = time.strftime("%Y-%m-%d %H:%M:%S")
    done = (now, by)
    applied = done if status == "applied" else (None, None)
    rejected = done if status == "rejected" else (None, None)
    db.execute(
        "UPDATE translation_remarks SET status=?, applied_at=?, applied_by=?, "
        "rejected_at=?, rejected_by=? WHERE id=?", (status, *applied, *rejected, item["id"]))
    db.commit()


def accept(item, *, text, expected, by) -> int:
    if item["status"] != "pending":
        raise Conflict("This suggestion has already been reviewed")
    hid = change_line(
        lang=item["lang"], book_id=item["book_id"], para_id=item["para_id"],
        line_id=item["line_id"], text=item["text"] if text is None else text,
        expected=expected, by=by,
        origin="suggestion" if item["key"].startswith("s:") else "remark",
        origin_id=item["id"])
    _set_status(item, "applied", by)
    return hid


def reject(item, *, by, note="") -> None:
    if item["status"] != "pending":
        raise Conflict("This suggestion has already been reviewed")
    _set_status(item, "rejected", by, str(note or "")[:1000])


def reopen(item) -> None:
    """Undo a rejection."""
    if item["status"] != "rejected":
        raise CorrectionError("Only a rejected suggestion can be reopened")
    if item["key"].startswith("s:"):
        with get_suggestions_db() as sdb:
            if sdb.execute(
                "SELECT 1 FROM translation_suggestions a JOIN translation_suggestions b "
                "USING (lang, book_id, para_id, line_id, suggested_translation) "
                "WHERE a.id=? AND b.status='pending'", (item["id"],)).fetchone():
                raise CorrectionError("The same suggestion is already waiting for review")
    _set_status(item, "pending")


def undo(history_id: int) -> dict:
    """Put back the text a change replaced."""
    with get_suggestions_db() as sdb:
        h = sdb.execute("SELECT * FROM correction_history WHERE id=?", (history_id,)).fetchone()
    if h is None or h["undone_at"]:
        raise CorrectionError("Nothing to undo")
    db = get_translation_db(h["lang"])
    line = (h["book_id"], h["para_id"], h["line_id"])
    try:
        db.execute("BEGIN IMMEDIATE")
        if _live(db, *line) != h["new_text"]:
            raise Conflict("This line was changed again later, so it was not put back")
        db.execute("UPDATE sentences SET translation=? WHERE book_id=? AND para_id=? AND line_id=?",
                   (h["old_text"], *line))
        with get_suggestions_db() as sdb:
            sdb.execute("UPDATE correction_history SET undone_at=datetime('now') WHERE id=?", (h["id"],))
            db.commit()
            sdb.commit()
    except Exception:
        db.rollback()
        with get_suggestions_db() as sdb:
            sdb.rollback()
        raise
    _clear_caches()
    if h["origin"] in ("suggestion", "remark"):
        key = f"s:{h['origin_id']}" if h["origin"] == "suggestion" else f"r:{h['lang']}:{h['origin_id']}"
        _set_status(get_item(key), "pending")
    return dict(h)


# ── Lists ─────────────────────────────────────────────────────────────────

def _where(pairs):
    sql, vals = [], []
    for clause, value in pairs:
        if value:
            sql.append(clause)
            vals += value if isinstance(value, (list, tuple)) else [value]
    return " AND ".join(sql) or "1", vals


def list_items(*, tab, langs, status="pending", book_id="", offset=0, limit=20) -> dict:
    """One page of the queue; suggestions for the same line stand together."""
    items, total = [], 0
    need = offset + limit
    if tab in _SOURCES:
        src = _SOURCES[tab]
        where, vals = _where([
            (f"source IN ({','.join('?' * len(src))})", list(src)),
            (f"lang IN ({','.join('?' * len(langs))})", list(langs)),
            ("status=?", status), ("book_id=?", book_id)])
        with get_suggestions_db() as sdb:
            total += sdb.execute(
                f"SELECT COUNT(*) FROM translation_suggestions WHERE {where}", vals).fetchone()[0]
            rows = sdb.execute(
                "SELECT *, MAX(id) OVER (PARTITION BY lang, book_id, para_id, line_id) AS grp "
                f"FROM translation_suggestions WHERE {where} "
                "ORDER BY grp DESC, id DESC LIMIT ?", [*vals, need]).fetchall()
        items += [_from_suggestion(r) for r in rows]
    if tab in ("findings", "editors"):
        where, vals = _where([
            ("kind=?", "ai" if tab == "findings" else "human"),
            ("status=?", status), ("book_id=?", book_id)])
        for lang in langs:
            db = remarks_db(lang)
            if db is None:
                continue
            total += db.execute(
                f"SELECT COUNT(*) FROM translation_remarks WHERE {where}", vals).fetchone()[0]
            if len(items) < need:
                items += [_from_remark(lang, r) for r in db.execute(
                    f"SELECT * FROM translation_remarks WHERE {where} "
                    "ORDER BY book_id, para_id, line_id, id LIMIT ?",
                    [*vals, need - len(items)])]
    items = items[offset:need]
    for item in items:
        add_context(item)
    return {"items": items, "total": total}


def waiting_for(lang, book_id, para_id) -> list[dict]:
    """Pending suggestions of people and assistants for one paragraph."""
    with get_suggestions_db() as sdb:
        rows = sdb.execute(
            "SELECT * FROM translation_suggestions WHERE status='pending' "
            "AND lang=? AND book_id=? AND para_id=? ORDER BY line_id, id",
            (lang, book_id, para_id)).fetchall()
    return [_from_suggestion(r) for r in rows]


def count_pending(langs, tabs=TABS) -> dict:
    counts = dict.fromkeys(tabs, 0)
    marks = ",".join("?" * len(langs))
    with get_suggestions_db() as sdb:
        for r in sdb.execute(
            "SELECT source, COUNT(*) AS n FROM translation_suggestions "
            f"WHERE status='pending' AND lang IN ({marks}) GROUP BY source", list(langs)):
            for tab, src in _SOURCES.items():
                if r["source"] in src and tab in counts:
                    counts[tab] += r["n"]
    for lang in langs:
        db = remarks_db(lang)
        for r in db.execute(
            "SELECT kind, COUNT(*) AS n FROM translation_remarks "
            "WHERE status='pending' GROUP BY kind") if db else ():
            tab = "editors" if r["kind"] == "human" else "findings"
            if tab in counts:
                counts[tab] += r["n"]
    return counts


def section_of(book_id, para_id) -> int:
    with get_db() as conn:
        row = conn.execute(
            "SELECT MAX(para_id) FROM headings WHERE book_id=? AND para_id<=? AND level<=6",
            (book_id, para_id)).fetchone()
    return row[0] or para_id


def add_context(item) -> None:
    """The Pāli, the live translation and where it stands in the book."""
    where = (item["book_id"], item["para_id"], item["line_id"])
    with get_db() as conn:
        row = conn.execute(
            "SELECT pali FROM sentences WHERE book_id=? AND para_id=? AND line_id=?", where).fetchone()
    live = _live(get_translation_db(item["lang"]), *where)
    book = load_hierarchy().get(item["book_id"]) or {}
    item["pali"] = row["pali"] if row else ""
    item["book_name"] = book.get("book_name") or item["book_id"]
    item["section"] = section_of(item["book_id"], item["para_id"])
    item["current"] = plain_translation(live)
    item["missing"] = live is None
    # The line was edited after the reader saw it.
    item["changed"] = bool(
        item["status"] == "pending" and item["seen"] is not None
        and clean_translation(item["seen"]) != clean_translation(live))
    # Many findings only quote the faulty words, so accepting one as it is would
    # cut the line down to those words.
    cur, new = item["current"], item["text"]
    item["fragment"] = item["tab"] == "findings" and bool(new) and new != cur and (
        new in cur or len(new) < len(cur) * 0.5)


def history(langs, *, offset=0, limit=30) -> list[dict]:
    with get_suggestions_db() as sdb:
        rows = sdb.execute(
            f"SELECT * FROM correction_history WHERE lang IN ({','.join('?' * len(langs))}) "
            "ORDER BY id DESC LIMIT ? OFFSET ?", [*langs, limit, offset]).fetchall()
    names = load_hierarchy()
    return [{
        **dict(r), "old_text": plain_translation(r["old_text"]),
        "new_text": plain_translation(r["new_text"]),
        "section": section_of(r["book_id"], r["para_id"]),
        "book_name": (names.get(r["book_id"]) or {}).get("book_name") or r["book_id"],
    } for r in rows]
