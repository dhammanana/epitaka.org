"""Suggest → review → undo, against small databases in a temporary folder.

    env/bin/python -m unittest discover tests
"""
import os
import sqlite3
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import create_app  # noqa: E402
from app import config as config_module  # noqa: E402
from app.config import Config  # noqa: E402
from app.routes import auth  # noqa: E402
from app.services import telegram  # noqa: E402

SENTENCES = ("CREATE TABLE sentences (book_id TEXT, para_id INT, line_id INT, {} , "
             "PRIMARY KEY (book_id, para_id, line_id))")


def _build(folder):
    db = sqlite3.connect(os.path.join(folder, "epitaka.db"))
    db.execute(SENTENCES.format("pali TEXT, vripage TEXT, ptspage TEXT, mypage TEXT, thaipage TEXT"))
    db.execute("CREATE TABLE headings (book_id TEXT, para_id INT, level INT, title TEXT, parent INT)")
    db.execute("INSERT INTO headings VALUES ('B', 1, 1, 'Title', NULL)")
    db.executemany("INSERT INTO sentences (book_id, para_id, line_id, pali) VALUES ('B', ?, ?, ?)",
                   [(1, 1, "Title"), (2, 1, "evaṃ me sutaṃ"), (2, 2, "ekaṃ samayaṃ")])
    db.commit()
    db = sqlite3.connect(os.path.join(folder, "epitaka_en.db"))
    db.execute(SENTENCES.format("translation TEXT"))
    db.executemany("INSERT INTO sentences VALUES ('B', ?, ?, ?)",
                   [(1, 1, "Title"), (2, 1, "Thus I heard"), (2, 2, "Once &amp; <i>only</i>")])
    # The way the English database really is: id without a key.
    db.execute("CREATE TABLE translation_remarks (id INT, book_id TEXT, para_id INT, line_id INT, "
               "pali TEXT, translation TEXT, conflict TEXT, note TEXT, source_id TEXT, created_at TEXT)")
    db.execute("INSERT INTO translation_remarks (id, book_id, para_id, line_id, translation) "
               "VALUES (7, 'B', 2, 1, 'heard')")
    db.execute("INSERT INTO translation_remarks (book_id, para_id, line_id, translation) "
               "VALUES ('B', 2, 2, 'Without an id')")
    db.commit()
    web = sqlite3.connect(os.path.join(folder, "webdata.db"))
    web.execute("CREATE TABLE users (uid TEXT PRIMARY KEY, display_name TEXT NOT NULL DEFAULT '', "
                "email TEXT NOT NULL DEFAULT '', photo_url TEXT NOT NULL DEFAULT '', "
                "created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)")
    web.execute("INSERT INTO users VALUES ('fire1', 'Old Reader', 'old@example.org', '', 1, 1)")
    web.commit()


class Corrections(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        folder = cls.tmp.name
        _build(folder)
        Config.DATA_DIR = folder
        Config.DATABASE = os.path.join(folder, "epitaka.db")
        Config.WEBDATA_DB = os.path.join(folder, "webdata.db")
        Config.TRANSLATION_SUGGESTIONS_DB = os.path.join(folder, "translation_suggestions.db")
        config_module._TRANSLATIONS_CACHE.clear()
        os.environ.update(EDITOR_ADMIN_EMAIL="admin@example.org", EDITOR_ADMIN_PASSWORD="password1")
        with mock.patch("app.services.corrections.load_hierarchy", return_value={}):
            cls.app = create_app("development")
        cls.app.config["SESSION_COOKIE_SECURE"] = False
        cls.names = mock.patch("app.services.corrections.load_hierarchy",
                               return_value={"B": {"book_name": "Book"}})
        cls.names.start()
        cls.admin = cls.app.test_client()  # signs in once: the password hash is slow
        r = cls.admin.post("/editor/api/login",
                           json={"email": "admin@example.org", "password": "password1"})
        assert r.status_code == 200, r.text

    @classmethod
    def tearDownClass(cls):
        cls.names.stop()
        cls.tmp.cleanup()

    def setUp(self):
        from app.utils import ratelimit
        ratelimit._limits.clear()
        self.reader = self.app.test_client()

    def suggest(self, text, line=1, uid="u1", **more):
        with mock.patch("app.routes.api.verify_token",
                        return_value={"uid": uid, "name": "Reader", "email": ""}):
            return self.reader.post("/api/translation-suggestions", json={
                "lang": "en", "book_id": "B", "para_id": 2, "line_id": line, "source": "web",
                "suggested_translation": text, **more})

    def live(self, line=1):
        db = sqlite3.connect(os.path.join(Config.DATA_DIR, "epitaka_en.db"))
        return db.execute("SELECT translation FROM sentences WHERE para_id=2 AND line_id=?",
                          (line,)).fetchone()[0]

    def items(self, tab="readers", status="pending"):
        return self.admin.get(f"/review/api/items?tab={tab}&status={status}").json["items"]

    def test_login_needed(self):
        r = self.reader.post("/api/translation-suggestions", json={
            "lang": "en", "book_id": "B", "para_id": 2, "line_id": 1, "suggested_translation": "x"})
        self.assertEqual(r.status_code, 401)
        for path in ("me", "items?tab=readers", "history", "telegram", "blocked"):
            self.assertEqual(self.reader.get(f"/review/api/{path}").status_code, 401, path)

    def test_accept_edit_undo(self):
        r = self.suggest("Thus have I heard", reason="meaning", note="usual form")
        self.assertEqual(r.status_code, 201, r.text)
        item = next(i for i in self.items() if i["text"] == "Thus have I heard")
        self.assertEqual((item["current"], item["sender"], item["pali"]),
                         ("Thus I heard", "Reader", "evaṃ me sutaṃ"))
        # Somebody else changed the line meanwhile: nothing is overwritten.
        r = self.admin.post("/review/api/accept", json={"key": item["key"], "expected": "other"})
        self.assertEqual(r.status_code, 409)
        r = self.admin.post("/review/api/accept", json={
            "key": item["key"], "expected": item["current"], "text": "Thus have I heard."})
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(self.live(), "Thus have I heard.")
        self.assertEqual(self.admin.post("/review/api/undo", json=r.json).status_code, 200)
        self.assertEqual(self.live(), "Thus I heard")
        self.assertIn(item["key"], [i["key"] for i in self.items()])
        self.assertEqual(self.admin.post("/review/api/undo", json=r.json).status_code, 400)
        self.admin.post("/review/api/reject", json={"key": item["key"], "note": "no"})
        self.assertNotIn(item["key"], [i["key"] for i in self.items()])
        self.admin.post("/review/api/undo", json={"key": item["key"]})
        self.assertIn(item["key"], [i["key"] for i in self.items()])
        self.admin.post("/review/api/reject", json={"key": item["key"]})

    def test_markup_is_safe_and_not_escaped_twice(self):
        lines = self.reader.get("/api/translation-lines?lang=en&book_id=B&para_id=2").json
        self.assertEqual(lines["lines"][1]["text"], "Once & <i>only</i>")
        self.assertFalse(lines["can_edit"])
        self.assertEqual(self.suggest("Once & <i>only</i>", line=2).status_code, 400)
        r = self.suggest('Once & <script> [a" onmouseover="x]', line=2)
        self.assertEqual(r.json["suggested_translation"],
                         "Once &amp; &lt;script&gt; [a” onmouseover=”x]")

    def test_remark_without_id_can_be_reviewed(self):
        items = self.items("findings")
        self.assertTrue(all(i["key"].split(":")[2].isdigit() for i in items))
        self.assertTrue(next(i for i in items if i["text"] == "heard")["fragment"])
        item = next(i for i in items if i["text"] == "Without an id")
        r = self.admin.post("/review/api/accept",
                            json={"key": item["key"], "expected": item["current"]})
        self.assertEqual(self.live(2), "Without an id")
        self.admin.post("/review/api/undo", json=r.json)
        self.assertEqual(self.live(2), "Once &amp; <i>only</i>")

    def test_block_and_older_text(self):
        self.suggest("Heard thus", uid="spam", seen_translation="An older text")
        item = next(i for i in self.items() if i["uid"] == "spam")
        self.assertTrue(item["changed"])
        self.admin.post("/review/api/block", json={"uid": "spam"})
        self.assertNotIn(item["key"], [i["key"] for i in self.items()])
        self.assertEqual(self.suggest("Again", uid="spam").status_code, 400)

    def test_editor_sees_only_own_language_findings(self):
        self.admin.post("/editor/api/editors", json={
            "email": "ed@example.org", "password": "password2", "display_name": "Ed", "langs": ["en"]})
        ed = self.app.test_client()
        ed.post("/editor/api/login", json={"email": "ed@example.org", "password": "password2"})
        self.assertEqual(ed.get("/review/api/me").json["tabs"], ["findings"])
        self.assertEqual(ed.get("/review/api/items?tab=readers").status_code, 403)
        self.assertEqual(ed.post("/review/api/edit", json={}).status_code, 403)
        r = ed.post("/api/translation-suggestions", json={
            "lang": "en", "book_id": "B", "para_id": 2, "line_id": 1, "source": "web",
            "suggested_translation": "From the editor"})
        self.assertEqual(r.json["source"], "editor")
        self.assertEqual([i["sender"] for i in self.items("editors")], ["Ed"])

    def test_telegram(self):
        sent = []
        with mock.patch.dict(os.environ, TELEGRAM_BOT_TOKEN="t"), \
                mock.patch.object(telegram, "_start"), \
                mock.patch.object(telegram, "send", lambda chat, text: sent.append((chat, text))):
            self.admin.put("/review/api/telegram", json={
                "enabled": True, "chat_id": "5", "events": {"readers": True}, "langs": ["en"]})
            self.suggest("I heard <b>this</b> & that", uid="tg")
            self.assertEqual(telegram.send_waiting(), 1)
            self.assertEqual(sent[0][0], "5")
            self.assertIn("I heard &lt;b&gt;this&lt;/b&gt; &amp; that", sent[0][1])
            self.assertEqual(telegram.send_waiting(), 0)
            self.admin.put("/review/api/telegram", json={"enabled": False})

    def test_chat_hook(self):
        body = {"event": "report", "group": "G", "slug": "g", "sender": "S", "text": "bad"}
        self.assertEqual(self.reader.post("/api/hooks/chat", json=body).status_code, 403)
        with mock.patch.dict(os.environ, CHAT_HOOK_SECRET="s"), \
                mock.patch.object(telegram, "_queue") as queue:
            r = self.reader.post("/api/hooks/chat", json=body, headers={"X-Hook-Secret": "s"})
            self.assertEqual(r.status_code, 200)
            self.assertEqual(queue.call_args.args[0], "reports")

    def test_pull_into_master(self):
        from scripts.pull_corrections import final_texts
        def h(old, new, undone=None):
            return {"lang": "en", "book_id": "B", "para_id": 1, "line_id": 1,
                    "old_text": old, "new_text": new, "undone_at": undone}
        text = lambda *rows: next(iter(final_texts(rows).values()))[0]
        self.assertEqual(text(h("a", "b"), h("b", "c")), "c")
        self.assertEqual(text(h("a", "b"), h("b", "c", "now")), "b")
        self.assertEqual(text(h("a", "b", "now")), "a")

    def test_supabase_login_keeps_the_old_account(self):
        claims = {"sub": "sb1", "email": "Old@example.org", "user_metadata": {"email": "x"},
                  "app_metadata": {"providers": ["google"]}}
        key = mock.Mock(key="k")
        with self.app.test_request_context(), \
                mock.patch.object(auth._supabase_keys, "get_signing_key_from_jwt", return_value=key), \
                mock.patch.object(auth.jwt, "decode", return_value=claims):
            self.assertEqual(auth._verify_supabase("t")["uid"], "fire1")
            self.assertEqual(auth._verify_supabase("t")["uid"], "fire1")
            claims.update(sub="sb2")  # a second account never takes a linked one
            self.assertEqual(auth._verify_supabase("t")["uid"], "sb2")
            claims["app_metadata"] = {"providers": ["email"]}
            self.assertIsNone(auth._verify_supabase("t"))


if __name__ == "__main__":
    unittest.main()
