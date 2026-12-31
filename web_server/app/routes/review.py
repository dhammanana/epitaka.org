"""The review page (/review) and its API.

Signs in with the same accounts as the former /editor console (see
routes/editor.py). The super admin reviews everything; an editor reviews the
AI findings of their languages.
"""
from flask import Blueprint, jsonify, render_template, request

from ..config import Config
from ..services import corrections, telegram
from ..services.translation_suggestions import SuggestionError
from ..utils.db import get_suggestions_db
from ..utils.text import markdown_to_html
from .editor import (_check_lang_permission, _lang_meta, _section_glossary,
                     require_editor, require_same_origin, require_super)

bp = Blueprint("review", __name__)
API = "/review/api"


@bp.errorhandler(corrections.CorrectionError)
def _correction_error(exc):
    return jsonify({"error": str(exc)}), exc.status


@bp.errorhandler(telegram.TelegramError)
def _telegram_error(exc):
    return jsonify({"error": str(exc)}), 502


@bp.errorhandler(SuggestionError)
def _suggestion_error(exc):
    return jsonify({"error": str(exc)}), 400


@bp.after_request
def _private(response):
    response.headers["Cache-Control"] = "no-store"
    return response


@bp.route("/review")
@bp.route("/review/")
def review_page():
    return render_template("review.html", base_url=Config.BASE_URL, lang=Config.DEFAULT_LANG)


def _langs(editor):
    return sorted(_lang_meta()) if editor["is_super"] else sorted(
        set(editor["langs"]) & set(_lang_meta()))


def _tabs(editor):
    return corrections.TABS if editor["is_super"] else ("findings",)


def _body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def _item(editor, key):
    item = corrections.get_item(key)
    if item["tab"] not in _tabs(editor) or not _check_lang_permission(editor, item["lang"]):
        raise corrections.CorrectionError("You cannot review this suggestion")
    return item


@bp.route(f"{API}/me")
@require_editor
def me(editor):
    langs, meta = _langs(editor), _lang_meta()
    return jsonify({
        "name": editor["display_name"] or editor["email"],
        "is_super": editor["is_super"],
        "tabs": _tabs(editor),
        "langs": [{"code": c, "name": meta[c].get("english_name") or c} for c in langs],
        "counts": corrections.count_pending(langs, _tabs(editor)) if langs else {},
    })


@bp.route(f"{API}/items")
@require_editor
def items(editor):
    tab = request.args.get("tab", "")
    status = request.args.get("status", "pending")
    lang = request.args.get("lang", "")
    langs = _langs(editor)
    if tab not in _tabs(editor) or status not in corrections.STATUSES or (lang and lang not in langs):
        return jsonify({"error": "Not available"}), 403
    if not langs:
        return jsonify({"items": [], "total": 0})
    return jsonify(corrections.list_items(
        tab=tab, status=status, langs=[lang] if lang else langs,
        book_id=request.args.get("book", ""),
        offset=max(0, request.args.get("offset", 0, type=int))))


def _changed(history_id):
    """The new line as the reader page shows it, and the handle to undo it."""
    with get_suggestions_db() as sdb:
        text = sdb.execute("SELECT new_text FROM correction_history WHERE id=?",
                           (history_id,)).fetchone()[0]
    return jsonify({"history_id": history_id, "html": markdown_to_html(text)})


@bp.route(f"{API}/glossary")
@require_editor
def glossary(editor):
    """Agreed translations of the Pāli terms in one line."""
    item = _item(editor, request.args.get("key"))
    corrections.add_context(item)
    return jsonify({"items": _section_glossary(
        item["lang"], item["book_id"], item["para_id"], item["pali"])[:40]})


@bp.route(f"{API}/accept", methods=["POST"])
@require_same_origin
@require_editor
def accept(editor):
    data = _body()
    item = _item(editor, data.get("key"))
    text = data.get("text")
    if text is not None and not isinstance(text, str):
        raise corrections.CorrectionError("text must be a string")
    hid = corrections.accept(item, text=text, expected=data.get("expected"),
                             by=editor["display_name"])
    return _changed(hid)


@bp.route(f"{API}/reject", methods=["POST"])
@require_same_origin
@require_editor
def reject(editor):
    data = _body()
    corrections.reject(_item(editor, data.get("key")), by=editor["display_name"],
                       note=data.get("note"))
    return jsonify({"ok": True})


@bp.route(f"{API}/undo", methods=["POST"])
@require_same_origin
@require_editor
def undo(editor):
    """Undo a change ({history_id}) or a rejection ({key})."""
    data = _body()
    if data.get("key"):
        corrections.reopen(_item(editor, data["key"]))
        return jsonify({"ok": True})
    hid = data.get("history_id")
    with get_suggestions_db() as sdb:
        row = sdb.execute("SELECT lang, origin, changed_by FROM correction_history WHERE id=?",
                          (hid if isinstance(hid, int) else -1,)).fetchone()
    if row is None:
        raise corrections.CorrectionError("Nothing to undo")
    if not editor["is_super"] and not (
            row["origin"] == "remark" and _check_lang_permission(editor, row["lang"])):
        raise corrections.CorrectionError("You cannot undo this change")
    corrections.undo(hid)
    return jsonify({"ok": True})


@bp.route(f"{API}/edit", methods=["POST"])
@require_same_origin
@require_super
def edit(editor):
    """Correct a line directly, without a suggestion."""
    d = _body()
    if not (isinstance(d.get("para_id"), int) and isinstance(d.get("line_id"), int)):
        raise corrections.CorrectionError("para_id and line_id required")
    if d.get("lang") not in _lang_meta():
        raise corrections.CorrectionError("Unknown translation language")
    hid = corrections.change_line(
        lang=d["lang"], book_id=str(d.get("book_id") or ""), para_id=d["para_id"],
        line_id=d["line_id"], text=d.get("text"), expected=d.get("expected"),
        by=editor["display_name"])
    return _changed(hid)


@bp.route(f"{API}/history")
@require_editor
def history(editor):
    langs = _langs(editor)
    return jsonify({"items": corrections.history(
        langs, offset=max(0, request.args.get("offset", 0, type=int))) if langs else []})


# ── Senders ───────────────────────────────────────────────────────────────

@bp.route(f"{API}/blocked")
@require_super
def blocked(editor):
    with get_suggestions_db() as sdb:
        rows = sdb.execute("SELECT * FROM blocked_senders ORDER BY created_at DESC").fetchall()
    return jsonify({"items": [dict(r) for r in rows]})


@bp.route(f"{API}/block", methods=["POST"])
@require_same_origin
@require_super
def block(editor):
    """Block a sender and reject what they still have waiting."""
    data = _body()
    uid = str(data.get("uid") or "")
    if not uid:
        raise corrections.CorrectionError("This suggestion has no sender account")
    with get_suggestions_db() as sdb:
        if data.get("blocked", True):
            sdb.execute("INSERT OR IGNORE INTO blocked_senders (uid, name) VALUES (?, ?)",
                        (uid, str(data.get("name") or "")[:80]))
            sdb.execute(
                "UPDATE translation_suggestions SET status='rejected', reviewed_by=?, "
                "reviewed_at=datetime('now') WHERE uid=? AND status='pending'",
                (editor["display_name"], uid))
        else:
            sdb.execute("DELETE FROM blocked_senders WHERE uid=?", (uid,))
        sdb.commit()
    return jsonify({"ok": True})


# ── Telegram ──────────────────────────────────────────────────────────────

@bp.route(f"{API}/telegram", methods=["GET", "PUT"])
@require_same_origin
@require_super
def telegram_settings(editor):
    conf = telegram.save_settings(_body()) if request.method == "PUT" else telegram.get_settings()
    return jsonify({**conf, "has_token": telegram.has_token()})


@bp.route(f"{API}/telegram/chats")
@require_super
def telegram_chats(editor):
    return jsonify({"items": telegram.recent_chats()})


@bp.route(f"{API}/telegram/test", methods=["POST"])
@require_same_origin
@require_super
def telegram_test(editor):
    chat = str(_body().get("chat_id") or "").strip()
    if not chat:
        raise corrections.CorrectionError("Choose a chat first")
    telegram.send(chat, "E-Piṭaka: alerts for new suggestions will arrive here.")
    return jsonify({"ok": True})
