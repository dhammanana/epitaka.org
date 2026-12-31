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
    source                "mcp" | "app" | "web" | "editor"
    status                "pending" | "applied" | "rejected"
    created_at            UTC datetime (SQLite datetime('now'))
    reviewed_at           set by the reviewer when applied/rejected
    reviewed_by           reviewer label (editor name / AI reviewer)
    review_note           optional reviewer explanation

The public surfaces are:
  * MCP tool ``submit_translation_suggestion`` (source="mcp")
  * HTTP ``POST /api/translation-suggestions`` (source="app", or explicit);
    signed-in readers only

Accepting, rejecting and undoing live in ``corrections.py``.
"""
from __future__ import annotations

import re
import sqlite3
from html import unescape

from ..config import Config
from ..utils.db import get_db, get_suggestions_db, get_translation_db
from ..utils.text import sanitize_text_html
from . import telegram

MAX_SUGGESTION_CHARS = 20000
MAX_NOTE_CHARS = 1000
SOURCES = frozenset({"mcp", "app", "web", "editor"})
REASONS = frozenset({"", "meaning", "term", "typo", "missing", "other"})
MAX_PER_USER_PER_DAY = 100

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

-- Every accepted change to a translation line, whatever it came from. This is
-- what makes undo possible and what scripts/pull_corrections.py replays into
-- the master databases before they are published.
CREATE TABLE IF NOT EXISTS correction_history (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    lang       TEXT    NOT NULL,
    book_id    TEXT    NOT NULL,
    para_id    INTEGER NOT NULL,
    line_id    INTEGER NOT NULL,
    old_text   TEXT    NOT NULL,
    new_text   TEXT    NOT NULL,
    origin     TEXT    NOT NULL,           -- 'suggestion' | 'remark' | 'direct'
    origin_id  INTEGER,
    changed_by TEXT    NOT NULL DEFAULT '',
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    undone_at  TEXT
);
CREATE INDEX IF NOT EXISTS idx_correction_history_line
    ON correction_history (lang, book_id, para_id, line_id);

CREATE TABLE IF NOT EXISTS blocked_senders (
    uid        TEXT PRIMARY KEY,
    name       TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- Telegram messages waiting to be sent (services/telegram.py).
CREATE TABLE IF NOT EXISTS notifications (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    text       TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
"""

# Added after the first release of the table.
_NEW_COLUMNS = {
    "uid": "TEXT NOT NULL DEFAULT ''",          # Firebase uid; '' for MCP
    "sender_name": "TEXT NOT NULL DEFAULT ''",
    "reason": "TEXT NOT NULL DEFAULT ''",       # see REASONS
}


class SuggestionError(ValueError):
    """User-facing validation failure for a submitted suggestion."""


def init_suggestions_db() -> None:
    """Create the separate suggestions database/schema (idempotent)."""
    with get_suggestions_db() as conn:
        conn.executescript(SCHEMA_SQL)
        have = {r["name"] for r in conn.execute(
            "PRAGMA table_info(translation_suggestions)")}
        for name, ddl in _NEW_COLUMNS.items():
            if name not in have:
                conn.execute(
                    f"ALTER TABLE translation_suggestions ADD COLUMN {name} {ddl}")
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_translation_suggestions_uid "
            "ON translation_suggestions (uid, created_at)")
        conn.commit()


_BRACKETED = re.compile(r"\[[^\]]*\]")


def clean_translation(text) -> str:
    """The stored form of a translation line: only <b>/<i> markup, the rest
    escaped. Applying it to stored text again changes nothing.

    ``[notes]`` are rendered into an HTML attribute (utils/text.py), so a
    straight double quote may not appear inside the brackets.
    """
    out = sanitize_text_html(unescape(str(text or "")).strip())
    return _BRACKETED.sub(lambda m: m.group(0).replace('"', "”"), out)


def plain_translation(text) -> str:
    """Stored text as a person edits it: ``&amp;`` is shown as ``&``."""
    return unescape(str(text or ""))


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
    uid="",
    sender_name="",
    reason="",
    seen=None,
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
    proposed = clean_translation(raw_suggestion)
    if not proposed.strip():
        raise SuggestionError("suggested_translation is required")

    if not isinstance(note, str):
        raise SuggestionError("note must be a string")
    note = note.strip()
    if len(note) > MAX_NOTE_CHARS:
        raise SuggestionError(f"note too long (max {MAX_NOTE_CHARS})")

    reason = str(reason or "").strip().lower()
    if reason not in REASONS:
        raise SuggestionError("Unknown reason")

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
    if proposed == clean_translation(current):
        raise SuggestionError(
            "Suggestion is identical to the current translation"
        )

    # The reader may have looked at an older text (the app's download, a cached
    # page). Keeping what they saw lets the review page point that out.
    original = current
    if isinstance(seen, str) and seen.strip() and len(seen) <= MAX_SUGGESTION_CHARS:
        original = clean_translation(seen)

    params = (lang, book_id, para_id, line_id)
    with get_suggestions_db() as sdb:
        if uid:
            _check_sender(sdb, uid)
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
                " suggested_translation, note, source, uid, sender_name, reason) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (*params, original, proposed, note, source,
                 uid, str(sender_name or "")[:80], reason),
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
    telegram.notify_suggestion(
        event={"mcp": "assistants", "editor": "editors"}.get(source, "readers"),
        lang=lang, book_id=book_id, para_id=para_id, line_id=line_id,
        old=current, new=proposed, note=note, sender=sender_name,
    )
    return result


def _check_sender(sdb, uid: str) -> None:
    if sdb.execute(
        "SELECT 1 FROM blocked_senders WHERE uid = ?", (uid,)
    ).fetchone():
        raise SuggestionError("This account can no longer send suggestions")
    today = sdb.execute(
        "SELECT COUNT(*) FROM translation_suggestions "
        "WHERE uid = ? AND created_at > datetime('now', '-1 day')", (uid,)
    ).fetchone()[0]
    if today >= MAX_PER_USER_PER_DAY:
        raise SuggestionError(
            "You have reached today's limit. Please continue tomorrow.")


def suggestions_by(uid: str, limit: int = 100) -> list[dict]:
    """A reader's own suggestions, newest first."""
    with get_suggestions_db() as sdb:
        rows = sdb.execute(
            "SELECT * FROM translation_suggestions WHERE uid = ? "
            "ORDER BY id DESC LIMIT ?", (uid, limit)).fetchall()
    return [{
        **_row_to_dict(r),
        "original_translation": plain_translation(r["original_translation"]),
        "suggested_translation": plain_translation(r["suggested_translation"]),
        "review_note": r["review_note"],
    } for r in rows]
