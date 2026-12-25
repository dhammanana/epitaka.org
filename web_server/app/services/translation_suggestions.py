"""Translation correction suggestions (MCP, mobile app and web).

Suggestions live in their own SQLite file (``translation_suggestions.db``)
so a public submission can never interfere with the live translation
databases or with webdata.db.  A row is a proposal for one sentence; it is
never applied automatically.

Table layout (kept deliberately small — no pali/conflict/source_id fields):

    id                    INTEGER PRIMARY KEY AUTOINCREMENT
    lang                  target translation language code, e.g. "en"
    book_id, para_id, line_id   exact sentence that is being corrected
    original_translation  snapshot of the live translation at submit time
    suggested_translation full replacement text for that line
    note                  optional short reason from the submitter
    source                "mcp" | "app" | "web"
    status                "pending" | "applied" | "rejected"
    created_at            UTC datetime (SQLite datetime('now'))
    reviewed_at           set by the reviewer when applied/rejected
    reviewed_by           reviewer label (editor name / AI reviewer)
    review_note           optional reviewer explanation

The public surfaces are:
  * MCP tool ``submit_translation_suggestion`` (source="mcp")
  * HTTP ``POST /api/translation-suggestions`` (source="app", or explicit)
"""
from __future__ import annotations

import sqlite3

from ..config import Config
from ..utils.db import get_db, get_suggestions_db, get_translation_db
from ..utils.text import sanitize_text_html

MAX_SUGGESTION_CHARS = 20000
MAX_NOTE_CHARS = 1000
SOURCES = frozenset({"mcp", "app", "web"})

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS translation_suggestions (
    id                    INTEGER PRIMARY KEY AUTOINCREMENT,
    lang                  TEXT    NOT NULL,
    book_id               TEXT    NOT NULL,
    para_id               INTEGER NOT NULL,
    line_id               INTEGER NOT NULL,
    original_translation  TEXT    NOT NULL DEFAULT '',
    suggested_translation TEXT    NOT NULL,
    note                  TEXT    NOT NULL DEFAULT '',
    source                TEXT    NOT NULL DEFAULT 'mcp',
    status                TEXT    NOT NULL DEFAULT 'pending'
                          CHECK (status IN ('pending', 'applied', 'rejected')),
    created_at            TEXT    NOT NULL DEFAULT (datetime('now')),
    reviewed_at           TEXT,
    reviewed_by           TEXT    NOT NULL DEFAULT '',
    review_note           TEXT    NOT NULL DEFAULT '',
    CHECK (length(trim(suggested_translation)) > 0)
);
CREATE INDEX IF NOT EXISTS idx_translation_suggestions_pending
    ON translation_suggestions (status, lang, book_id, para_id, line_id);
CREATE INDEX IF NOT EXISTS idx_translation_suggestions_created
    ON translation_suggestions (created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_translation_suggestions_unique_pending
    ON translation_suggestions
       (lang, book_id, para_id, line_id, suggested_translation)
    WHERE status = 'pending';
"""


class SuggestionError(ValueError):
    """User-facing validation failure for a submitted suggestion."""


def init_suggestions_db() -> None:
    """Create the separate suggestions database/schema (idempotent)."""
    with get_suggestions_db() as conn:
        conn.executescript(SCHEMA_SQL)
        conn.commit()


def _row_to_dict(row) -> dict:
    return {
        "id": row["id"],
        "lang": row["lang"],
        "book_id": row["book_id"],
        "para_id": row["para_id"],
        "line_id": row["line_id"],
        "original_translation": row["original_translation"],
        "suggested_translation": row["suggested_translation"],
        "note": row["note"],
        "source": row["source"],
        "status": row["status"],
        "created_at": row["created_at"],
    }


def _positive_int(value, field: str) -> int:
    if isinstance(value, bool):
        raise SuggestionError(f"{field} must be a positive integer")
    try:
        number = int(value)
    except (TypeError, ValueError):
        raise SuggestionError(f"{field} must be a positive integer") from None
    if number <= 0:
        raise SuggestionError(f"{field} must be a positive integer")
    return number


def _validate_lang(raw) -> str:
    lang = str(raw or "en").strip().lower()
    if not lang or lang not in Config.detect_translations():
        raise SuggestionError(f"Unknown translation language: {raw}")
    return lang


def _validate_source(raw) -> str:
    source = str(raw or "mcp").strip().lower()
    if source not in SOURCES:
        raise SuggestionError(
            f"source must be one of: {', '.join(sorted(SOURCES))}"
        )
    return source


def submit_suggestion(
    *,
    lang="en",
    book_id,
    para_id,
    line_id,
    suggested_translation,
    note="",
    source="mcp",
) -> dict:
    """Validate and store one pending translation suggestion.

    Returns the stored row (plus ``"duplicate": True`` when an identical
    pending suggestion already existed).  Never modifies the translation
    database itself.
    """
    lang = _validate_lang(lang)
    source = _validate_source(source)

    book_id = str(book_id or "").strip().replace("_chunks", "")
    if not book_id or len(book_id) > 64:
        raise SuggestionError("book_id is required")
    para_id = _positive_int(para_id, "para_id")
    line_id = _positive_int(line_id, "line_id")

    if not isinstance(suggested_translation, str):
        raise SuggestionError("suggested_translation must be a string")
    raw_suggestion = suggested_translation.strip()
    if not raw_suggestion:
        raise SuggestionError("suggested_translation is required")
    if len(raw_suggestion) > MAX_SUGGESTION_CHARS:
        raise SuggestionError(
            f"suggested_translation too long (max {MAX_SUGGESTION_CHARS})"
        )
    proposed = sanitize_text_html(raw_suggestion)
    if not proposed.strip():
        raise SuggestionError("suggested_translation is required")

    if not isinstance(note, str):
        raise SuggestionError("note must be a string")
    note = note.strip()
    if len(note) > MAX_NOTE_CHARS:
        raise SuggestionError(f"note too long (max {MAX_NOTE_CHARS})")

    # The target sentence must exist in the Pāli text.
    with get_db() as conn:
        exists = conn.execute(
            "SELECT 1 FROM sentences "
            "WHERE book_id = ? AND para_id = ? AND line_id = ? LIMIT 1",
            (book_id, para_id, line_id),
        ).fetchone()
    if exists is None:
        raise SuggestionError("Sentence not found")

    # The translation line must exist in the requested language DB.
    tdb = get_translation_db(lang)
    if tdb is None:
        raise SuggestionError(f"Translation database not found for '{lang}'")
    trow = tdb.execute(
        "SELECT translation FROM sentences "
        "WHERE book_id = ? AND para_id = ? AND line_id = ? LIMIT 1",
        (book_id, para_id, line_id),
    ).fetchone()
    if trow is None:
        raise SuggestionError("Translation line not found")
    current = trow["translation"] or ""
    if proposed.strip() == current.strip():
        raise SuggestionError(
            "Suggestion is identical to the current translation"
        )

    params = (lang, book_id, para_id, line_id)
    with get_suggestions_db() as sdb:
        existing = sdb.execute(
            "SELECT * FROM translation_suggestions "
            "WHERE status = 'pending' AND lang = ? AND book_id = ? "
            "AND para_id = ? AND line_id = ? "
            "AND suggested_translation = ? LIMIT 1",
            (*params, proposed),
        ).fetchone()
        if existing is not None:
            result = _row_to_dict(existing)
            result["duplicate"] = True
            return result

        try:
            cur = sdb.execute(
                "INSERT INTO translation_suggestions "
                "(lang, book_id, para_id, line_id, original_translation, "
                " suggested_translation, note, source) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (*params, current, proposed, note, source),
            )
            sdb.commit()
        except sqlite3.IntegrityError:
            # Concurrent duplicate submission hit the partial unique index.
            sdb.rollback()
            existing = sdb.execute(
                "SELECT * FROM translation_suggestions "
                "WHERE status = 'pending' AND lang = ? AND book_id = ? "
                "AND para_id = ? AND line_id = ? "
                "AND suggested_translation = ? LIMIT 1",
                (*params, proposed),
            ).fetchone()
            if existing is None:
                raise SuggestionError("Could not save suggestion") from None
            result = _row_to_dict(existing)
            result["duplicate"] = True
            return result

        row = sdb.execute(
            "SELECT * FROM translation_suggestions WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()
        result = _row_to_dict(row)
        result["duplicate"] = False
        return result


def list_suggestions(
    *,
    status: str = "pending",
    lang: str | None = None,
    book_id: str | None = None,
    limit: int = 100,
    offset: int = 0,
) -> dict:
    """List suggestions for review/administration (newest first)."""
    limit = max(1, min(int(limit), 500))
    offset = max(0, int(offset))
    where = []
    vals: list = []
    if status:
        if status not in {"pending", "applied", "rejected"}:
            raise SuggestionError("Invalid status")
        where.append("status = ?")
        vals.append(status)
    if lang:
        lang = _validate_lang(lang)
        where.append("lang = ?")
        vals.append(lang)
    if book_id:
        where.append("book_id = ?")
        vals.append(str(book_id).strip().replace("_chunks", ""))
    where_sql = (" WHERE " + " AND ".join(where)) if where else ""
    with get_suggestions_db() as sdb:
        total = sdb.execute(
            f"SELECT COUNT(*) AS c FROM translation_suggestions{where_sql}",
            vals,
        ).fetchone()["c"]
        rows = sdb.execute(
            "SELECT * FROM translation_suggestions"
            f"{where_sql} ORDER BY id DESC LIMIT ? OFFSET ?",
            [*vals, limit, offset],
        ).fetchall()
    return {
        "items": [_row_to_dict(r) for r in rows],
        "total": total,
        "limit": limit,
        "offset": offset,
    }
