"""Telegram alerts for the reviewer (new suggestions, later chat reports).

The bot token is a secret and comes from the environment
(``TELEGRAM_BOT_TOKEN``). Everything else (which chat, which events, which
languages) is set on the /review page and stored in ``settings``.

Messages are written to the ``notifications`` table and sent by one background
thread, so a slow Telegram never delays a reader, a restart loses nothing and
a burst of suggestions arrives as one message.
"""
from __future__ import annotations

import json
import logging
import os
import sqlite3
import threading
import time
import urllib.error
import urllib.request
from html import escape, unescape
from urllib.parse import quote

from ..config import Config
from ..utils.db import get_suggestions_db

log = logging.getLogger(__name__)

EVENTS = ("readers", "assistants", "editors", "chat", "reports")
DEFAULTS = {
    "enabled": False,
    "chat_id": "",
    "events": {"readers": True, "assistants": False, "editors": True,
               "chat": False, "reports": True},
    "langs": [],  # empty = every language
}
SITE_URL = os.environ.get("SITE_URL", "https://epitaka.org").rstrip("/")
GATHER_SECONDS = 20   # wait for more suggestions before sending
MAX_PER_MESSAGE = 8
RETRIES = 4

_EVENT_TITLES = {
    "readers": "Reader suggestion",
    "assistants": "AI assistant suggestion",
    "editors": "Editor proposal",
}
_wake = threading.Event()
_thread = None
_thread_lock = threading.Lock()


class TelegramError(RuntimeError):
    """Telegram refused a call; the message is safe to show (no token)."""


def has_token() -> bool:
    return bool(os.environ.get("TELEGRAM_BOT_TOKEN", "").strip())


# ── Settings ──────────────────────────────────────────────────────────────

def get_settings() -> dict:
    with get_suggestions_db() as db:
        row = db.execute(
            "SELECT value FROM settings WHERE key = 'telegram'").fetchone()
    saved = json.loads(row["value"]) if row else {}
    return {**DEFAULTS, **saved,
            "events": {**DEFAULTS["events"], **saved.get("events", {})}}


def save_settings(data: dict) -> dict:
    events = data.get("events") if isinstance(data.get("events"), dict) else {}
    langs = data.get("langs") if isinstance(data.get("langs"), list) else []
    known = Config.detect_translations()
    value = {
        "enabled": bool(data.get("enabled")),
        "chat_id": str(data.get("chat_id") or "").strip()[:64],
        "events": {e: bool(events.get(e)) for e in EVENTS},
        "langs": sorted({l for l in langs if isinstance(l, str) and l in known}),
    }
    with get_suggestions_db() as db:
        db.execute(
            "INSERT INTO settings (key, value) VALUES ('telegram', ?) "
            "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            (json.dumps(value),))
        db.commit()
    return value


# ── Bot API ───────────────────────────────────────────────────────────────

def _call(method: str, payload: dict) -> dict:
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not token:
        raise TelegramError("TELEGRAM_BOT_TOKEN is not set on the server")
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/{method}",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"})
    # The URL holds the token: never let an exception carry it outside.
    try:
        with urllib.request.urlopen(req, timeout=10) as res:
            return json.load(res)
    except urllib.error.HTTPError as exc:
        try:
            reason = json.load(exc).get("description") or f"HTTP {exc.code}"
        except ValueError:
            reason = f"HTTP {exc.code}"
        raise TelegramError(f"Telegram: {reason}") from None
    except (OSError, ValueError):
        raise TelegramError("Telegram could not be reached") from None


def send(chat_id: str, text: str) -> None:
    _call("sendMessage", {
        "chat_id": chat_id, "text": text, "parse_mode": "HTML",
        "link_preview_options": {"is_disabled": True}})


def recent_chats() -> list[dict]:
    """Chats that wrote to the bot lately, so the chat id need not be typed."""
    chats = {}
    for update in _call("getUpdates", {"limit": 100}).get("result", []):
        for part in ("message", "channel_post", "my_chat_member"):
            chat = (update.get(part) or {}).get("chat")
            if chat:
                name = chat.get("title") or " ".join(
                    filter(None, (chat.get("first_name"), chat.get("last_name"))))
                chats[chat["id"]] = {"id": str(chat["id"]), "name": name or str(chat["id"])}
    return list(chats.values())


# ── Outbox ────────────────────────────────────────────────────────────────

def _short(text, size=300) -> str:
    text = unescape(str(text or "")).strip()
    return escape(text if len(text) <= size else text[:size - 1] + "…", quote=False)


def _queue(event, lines, lang=None) -> None:
    """Queue an alert if the settings ask for it. Never raises: what it reports
    is already saved when this runs."""
    try:
        conf = get_settings()
        if not (conf["enabled"] and conf["chat_id"] and has_token()
                and conf["events"].get(event)):
            return
        if lang and conf["langs"] and lang not in conf["langs"]:
            return
        with get_suggestions_db() as db:
            db.execute("INSERT INTO notifications (text) VALUES (?)",
                       ("\n".join(filter(None, lines)),))
            db.commit()
        _start()
    except Exception:
        log.exception("could not queue a Telegram alert")


def notify_suggestion(*, event, lang, book_id, para_id, line_id, old, new,
                      note="", sender="") -> None:
    _queue(event, [
        f"<b>{_EVENT_TITLES[event]}</b> · {escape(lang)} · "
        f"{escape(str(book_id))} {para_id}.{line_id}",
        f"<b>Now:</b> {_short(old)}",
        f"<b>New:</b> {_short(new)}",
        note and f"<b>Note:</b> {_short(note, 200)}",
        sender and f"From {_short(sender, 80)}",
        f'<a href="{SITE_URL}/review">Open the review page</a>',
    ], lang)


def notify_chat(*, reported, group, slug, sender, text, reason="") -> None:
    title = "Reported message" if reported else "Chat"
    _queue("reports" if reported else "chat", [
        f"<b>{title}</b> · {_short(group, 80)}",
        f"{_short(sender, 80)}: {_short(text)}",
        reason and f"<b>Reason:</b> {_short(reason, 200)}",
        f'<a href="{SITE_URL}/chat?group={escape(quote(slug))}">Open the group</a>',
    ])


def _start() -> None:
    global _thread
    with _thread_lock:
        if _thread is None or not _thread.is_alive():
            _thread = threading.Thread(target=_run, name="telegram", daemon=True)
            _thread.start()
    _wake.set()


def _run() -> None:
    while True:
        _wake.wait()
        _wake.clear()
        time.sleep(GATHER_SECONDS)
        for attempt in range(RETRIES):
            try:
                send_waiting()
                break
            except (TelegramError, sqlite3.Error) as exc:
                # What is left stays queued and goes out with the next alert.
                log.warning("Telegram alert not sent: %s", exc)
                time.sleep(30 * 2 ** attempt)


def send_waiting() -> int:
    """Send everything queued; returns the number of alerts sent."""
    sent = 0
    conn = sqlite3.connect(Config.TRANSLATION_SUGGESTIONS_DB, timeout=10)
    try:
        conn.execute("DELETE FROM notifications WHERE created_at < datetime('now', '-2 days')")
        conn.commit()
        row = conn.execute("SELECT value FROM settings WHERE key = 'telegram'").fetchone()
        conf = json.loads(row[0]) if row else {}
        while True:
            rows = conn.execute(
                "SELECT id, text FROM notifications ORDER BY id LIMIT ?",
                (MAX_PER_MESSAGE,)).fetchall()
            if not rows:
                return sent
            if conf.get("enabled") and conf.get("chat_id"):
                # Telegram allows 4096 characters; whole alerts only.
                body, used = [], 0
                for _, text in rows:
                    if body and used + len(text) > 3700:
                        break
                    body.append(text)
                    used += len(text) + 2
                rows = rows[:len(body)]
                send(conf["chat_id"], "\n\n".join(body))
                sent += len(rows)
            conn.execute("DELETE FROM notifications WHERE id <= ?", (rows[-1][0],))
            conn.commit()
    finally:
        conn.close()
