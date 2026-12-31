# app/routes/auth.py
import os
import time
from functools import wraps

import firebase_admin
import jwt
from firebase_admin import credentials, auth as firebase_auth
from flask import Blueprint, jsonify, request, g
from jwt import PyJWKClient

from ..utils.db import get_suggestions_db, get_webdata_db
from ..config import Config

bp = Blueprint('auth', __name__)


# Firebase init (should be done once – better in extensions.py later)
_SA_PATH = os.environ.get('FIREBASE_SERVICE_ACCOUNT_JSON', Config.FIREBASE_SERVICE_ACCOUNT_JSON)
if not firebase_admin._apps:
    cred = credentials.Certificate(_SA_PATH)
    firebase_admin.initialize_app(cred)

_supabase_keys = PyJWKClient(
    f'{Config.SUPABASE_URL}/auth/v1/.well-known/jwks.json', cache_keys=True, timeout=5)
_ISSUER = f'{Config.SUPABASE_URL}/auth/v1'


def _verify_supabase(token):
    """Claims of a Supabase session, shaped like Firebase's, or None.

    ``app_metadata`` is written by Supabase only. Accounts that did not come
    from Google (an e-mail sign-up made straight against the public API) are
    refused: Google sign-in is what keeps bots out.
    """
    claims = jwt.decode(
        token, _supabase_keys.get_signing_key_from_jwt(token).key,
        algorithms=['ES256'], audience='authenticated', issuer=_ISSUER)
    if 'google' not in (claims.get('app_metadata') or {}).get('providers', []):
        return None
    profile = claims.get('user_metadata') or {}
    email = (claims.get('email') or '').lower()
    return {
        'uid': _site_uid(claims['sub'], email),
        'name': profile.get('full_name') or profile.get('name') or '',
        'email': email,
        'picture': profile.get('avatar_url') or '',
    }


def _site_uid(supabase_id, email):
    """The site account of a Supabase user.

    People who signed in on the website before it shared the app's accounts keep
    theirs (notes, bookmarks, history): it is found once by e-mail address,
    then remembered.
    """
    with get_webdata_db() as conn:
        row = conn.execute(
            'SELECT uid FROM user_links WHERE supabase_id = ?', (supabase_id,)).fetchone()
        if row:
            return row['uid']
        old = email and conn.execute(
            'SELECT uid FROM users WHERE LOWER(email) = ? '
            'AND uid NOT IN (SELECT uid FROM user_links) ORDER BY created_at LIMIT 1',
            (email,)).fetchone()
        uid = old['uid'] if old else supabase_id
        conn.execute('INSERT OR IGNORE INTO user_links (supabase_id, uid) VALUES (?, ?)',
                     (supabase_id, uid))
        conn.commit()
        return uid


def verify_token():
    """Claims of the signed-in reader (Firebase or Supabase), or None."""
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return None
    token = auth_header[7:].strip()
    try:
        issuer = jwt.decode(token, options={'verify_signature': False}).get('iss')
        if issuer == _ISSUER:
            return _verify_supabase(token)
        return firebase_auth.verify_id_token(token)
    except Exception:
        return None


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        decoded = verify_token()
        if not decoded:
            return jsonify({'error': 'Unauthorized'}), 401
        g.uid = decoded['uid']
        g.decoded_token = decoded
        return f(*args, **kwargs)
    return decorated


def init_links_db():
    with get_webdata_db() as conn:
        conn.execute('''
            CREATE TABLE IF NOT EXISTS user_links (
                supabase_id TEXT PRIMARY KEY,
                uid         TEXT NOT NULL UNIQUE
            )''')
        conn.commit()


def display_name():
    """The name the signed-in reader chose, else the one of their account."""
    with get_webdata_db() as conn:
        row = conn.execute('SELECT display_name FROM users WHERE uid = ?', (g.uid,)).fetchone()
    return (row and row['display_name']) or g.decoded_token.get('name') or 'Reader'


def _upsert_user(conn, decoded_token):
    uid = decoded_token['uid']
    name = decoded_token.get('name', '')
    email = decoded_token.get('email', '')
    photo = decoded_token.get('picture', '')
    now = int(time.time())
    conn.execute('''
        INSERT INTO users (uid, display_name, email, photo_url, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(uid) DO UPDATE SET
            email = excluded.email,
            photo_url = CASE WHEN users.photo_url != '' THEN users.photo_url ELSE excluded.photo_url END,
            updated_at = excluded.updated_at
    ''', (uid, name, email, photo, now, now))
    conn.commit()


# ── Schema migration (call at app startup) ────────────────────

def init_auth_db():
    with get_webdata_db() as conn:
        conn.executescript('''
            CREATE TABLE IF NOT EXISTS users (
                uid          TEXT    PRIMARY KEY,
                display_name TEXT    NOT NULL DEFAULT '',
                email        TEXT    NOT NULL DEFAULT '',
                photo_url    TEXT    NOT NULL DEFAULT '',
                created_at   INTEGER NOT NULL,
                updated_at   INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS comments (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                book_id    TEXT    NOT NULL,
                para_id    INTEGER NOT NULL,
                line_id    INTEGER NOT NULL,
                uid        TEXT    NOT NULL,
                text       TEXT    NOT NULL,
                created_at INTEGER NOT NULL,
                updated_at INTEGER NOT NULL,
                FOREIGN KEY (uid) REFERENCES users(uid)
            );
            CREATE INDEX IF NOT EXISTS idx_comments_book_para
                ON comments (book_id, para_id);
        ''')


# ── Routes ────────────────────────────────────────────────────

@bp.route('/api/auth/sync', methods=['POST'])
@require_auth
def api_auth_sync():
    """Sync Firebase user into SQLite; returns profile row."""
    with get_webdata_db() as conn:
        _upsert_user(conn, g.decoded_token)
        cursor = conn.cursor()
        cursor.execute(
            'SELECT uid, display_name, email, photo_url FROM users WHERE uid = ?',
            (g.uid,)
        )
        row = cursor.fetchone()
    return jsonify(dict(row))


@bp.route('/api/auth/profile', methods=['PATCH'])
@require_auth
def api_auth_profile():
    """Update display_name and/or photo_url for the logged-in user."""
    data    = request.get_json(silent=True) or {}
    updates = {}
    if isinstance(data.get('display_name'), str):
        updates['display_name'] = data['display_name'].strip()[:80]
    if isinstance(data.get('photo_url'), str):
        updates['photo_url'] = data['photo_url'].strip()[:512]
    if not updates:
        return jsonify({'error': 'Nothing to update'}), 400

    sets = ', '.join(f'{k} = ?' for k in updates)
    vals = list(updates.values()) + [int(time.time()), g.uid]

    with get_webdata_db() as conn:
        cursor = conn.cursor()
        cursor.execute(f'UPDATE users SET {sets}, updated_at = ? WHERE uid = ?', vals)
        conn.commit()
        cursor.execute(
            'SELECT uid, display_name, email, photo_url FROM users WHERE uid = ?',
            (g.uid,)
        )
        row = cursor.fetchone()
    return jsonify(dict(row))


@bp.route('/api/auth/account', methods=['DELETE'])
@require_auth
def api_delete_account():
    """Delete what the site stores about the signed-in reader. Suggestions stay
    (accepted ones are part of the translation) but lose their sender."""
    with get_webdata_db() as conn:
        for table in ('comments', 'notes', 'bookmarks', 'reading_history', 'user_links', 'users'):
            if conn.execute("SELECT 1 FROM sqlite_master WHERE name = ?", (table,)).fetchone():
                conn.execute(f'DELETE FROM {table} WHERE uid = ?', (g.uid,))
        conn.commit()
    with get_suggestions_db() as conn:
        conn.execute("UPDATE translation_suggestions SET uid = '', sender_name = '' "
                     "WHERE uid = ?", (g.uid,))
        conn.commit()
    return jsonify({'deleted': True})
