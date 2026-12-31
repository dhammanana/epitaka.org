# app/__init__.py

from flask import Flask, g, request, render_template
from jinja2 import FileSystemBytecodeCache
from .config import config_by_name
from .config import Config
from .routes.main import bp as main_bp
from .routes.api import bp as api_bp
from .routes.dictionary import bp as dict_bp
from .routes.auth   import bp as auth_bp,   init_auth_db, init_links_db
from .routes.readers import bp as reader_bp, init_reader_db
from .routes.editor import bp as editor_bp, init_editor_db, bootstrap_super_admin
from .routes.mcp import bp as mcp_bp
from .routes.review import bp as review_bp
from .services.initialize_db import init_all_search_tables
from .services.translation_suggestions import init_suggestions_db
from .utils.assets import get_asset_version, APP_VERSION
from .utils.slugs import section_slug
import os, time, glob
from werkzeug.security import generate_password_hash

INIT = False

# ── Resolve the frontend dist directory ────────────────────────────────
# __file__ = epitaka.org/web_server/app/__init__.py
# _ROOT = epitaka.org/web_server/
# frontend/dist/ = epitaka.org/web_server/frontend/dist/
_WEB_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_FRONTEND_DIST = os.path.join(_WEB_ROOT, 'frontend', 'dist')

def create_app(config_name='default'):
    app = Flask(__name__,
                template_folder='../templates',
                # Serve built frontend assets from frontend/dist/.
                # Vite outputs JS, CSS, and fonts here — clean separation.
                static_folder=_FRONTEND_DIST,
                static_url_path='/static')

    app.config.from_object(config_by_name[config_name])

    # ── Jinja performance ──────────────────────────────────────────────
    # Compiling the reader template costs ~0.9 s on its first render in each
    # gunicorn worker. Persist compiled bytecode to disk and compile every
    # template once at startup so the first visitor/crawler never pays it.
    try:
        import tempfile

        _jinja_cache = os.path.join(_WEB_ROOT, '.cache', 'jinja')
        os.makedirs(_jinja_cache, exist_ok=True)
        if not os.access(_jinja_cache, os.W_OK):
            _jinja_cache = os.path.join(tempfile.gettempdir(), 'epitaka-jinja-cache')
            os.makedirs(_jinja_cache, exist_ok=True)
        app.jinja_env.bytecode_cache = FileSystemBytecodeCache(_jinja_cache)
    except OSError:
        pass  # read-only deploy dir — fall back to in-memory compilation

    # The editor console signs auth sessions with SECRET_KEY.  Refuse to start
    # in production with an absent or publicly known key — otherwise anyone
    # could forge a valid editor session cookie.
    if config_name in ('production', 'prod'):
        secret = app.config.get('SECRET_KEY') or ''
        if secret in ('', 'secret-key'):
            raise RuntimeError(
                'SECRET_KEY must be set to a strong random value in production '
                '(e.g. export SECRET_KEY=$(python -c "import secrets; '
                'print(secrets.token_hex(32))"))'
            )

    # Session cookie hardening (editor console auth)
    app.config['SESSION_COOKIE_HTTPONLY'] = True
    app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
    app.config['SESSION_COOKIE_SECURE'] = not app.debug
    app.config['PERMANENT_SESSION_LIFETIME'] = 60 * 60 * 24 * 30  # 30 days

    with app.app_context():
        if INIT:
            init_auth_db()
            init_reader_db()
        init_links_db()
        init_editor_db()
        init_suggestions_db()
        bootstrap_super_admin()

    # Register all blueprints
    app.register_blueprint(main_bp)
    app.register_blueprint(api_bp)
    app.register_blueprint(dict_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(reader_bp)
    app.register_blueprint(editor_bp)
    app.register_blueprint(mcp_bp)
    app.register_blueprint(review_bp)

    # Template filter
    @app.template_filter('is_numbered')
    def is_numbered(text):
        import re
        return bool(re.match(r'^<code>\d+</code>\.$', str(text)))

    # Section links in templates must use the same slug as the sitemap and the
    # page's canonical tag — see utils/slugs.py.
    @app.template_filter('section_slug')
    def _section_slug_filter(title, para_id):
        return section_slug(title, para_id)

    @app.errorhandler(404)
    def page_not_found(e):
        # Return a real 404 (with a short cache lifetime) instead of
        # redirecting every unknown URL to the home page. Bots probing
        # /wp-admin, /.env, /wp-login.php, … previously got a 302 for
        # every hit — doubling request volume and teaching crawlers to
        # keep coming back.
        html = render_template(
            '404.html',
            base_url=Config.BASE_URL,
            lang=Config.DEFAULT_LANG,
            v=get_asset_version(),
        )
        return (html, 404, {'Cache-Control': 'public, max-age=300'})

    @app.teardown_appcontext
    def teardown_db(exception=None):
        # Close epitaka.db connection
        db = g.pop('db', None)
        if db is not None:
            db.close()
        # Close webdata.db connection
        wdb = g.pop('webdata_db', None)
        if wdb is not None:
            wdb.close()
        # Close translation_suggestions.db connection
        sdb = g.pop('suggestions_db', None)
        if sdb is not None:
            sdb.close()
        # Section descriptions use a separate read-only connection stored on
        # Flask's request context. Close it here just like the other
        # request-scoped SQLite connections to avoid leaking file descriptors.
        description_db = g.pop('description_db', None)
        if description_db is not None:
            description_db.close()
        # Clean up translation DB connections (stored as g.trans_db_{lang})
        for key in list(g.__dict__.keys()):
            if key.startswith('trans_db_'):
                try:
                    conn = g.pop(key, None)
                    if conn is not None:
                        conn.close()
                except Exception:
                    pass

    @app.context_processor
    def inject_version():
        return dict(
            v=get_asset_version(),
            community=Config.COMMUNITY,
            supabase_config={'url': Config.SUPABASE_URL, 'key': Config.SUPABASE_KEY},
        )

    # ── HTTP caching headers ────────────────────────────────────────────────
    # These endpoints render the same output for every visitor (no per-user
    # content — auth is API-only), so they can be cached by Cloudflare,
    # nginx proxy_cache, and the client. Short TTLs keep stale content to
    # at most a few minutes after a deploy.
    _CACHEABLE_ENDPOINTS = {
        # Server-rendered HTML pages
        # (index_redirect = the bare `/` home page — must be listed too or
        # the most-hit URL on the site ships without a Cache-Control header
        # and gets re-rendered by the origin on every request)
        'main.index', 'main.index_redirect', 'main.book', 'main.about', 'main.privacy',
        'main.sitemap_index', 'main.sitemap_file', 'main.robots_txt',
        'main.app_share_link', 'main.study_guide', 'main.outline',
        'main.canon', 'main.download', 'main.search_page', 'main.api_jump',
        'main.api_study_section',
        # Read-only JSON APIs (frontend + mobile app)
        'main.api_menu', 'main.suggest_word', 'main.search_headings_suggest',
        'main.bold_suggest', 'main.bold_definition',
        'api.api_book_section', 'api.api_book_sections', 'api.api_heading_translations',
        'api.api_heading_nissaya',
        'api.book_links', 'api.book_link_section', 'api.get_related_para',
        'dictionary.api_dictionary', 'dictionary.api_dictionaries',
        'dictionary.api_dictionary_neighbors', 'api.fts_search',
    }

    @app.after_request
    def add_cache_headers(response):
        ep = request.endpoint or ''
        if ep.startswith('static.'):
            # Asset URLs include a release version, so they can be cached
            # safely. Never cache a missing asset response.
            if response.status_code == 200:
                response.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
            return response
        if ep in _CACHEABLE_ENDPOINTS and 'Cache-Control' not in response.headers:
            # Browsers revalidate after 5 min; shared caches (Cloudflare /
            # nginx proxy_cache) may keep the identical HTML for an hour and
            # serve stale for up to 10 min while the origin refreshes it.
            response.headers['Cache-Control'] = (
                'public, max-age=300, s-maxage=3600, '
                'stale-while-revalidate=600'
            )
        # Point AI agents at the curated site map. llms.txt (v2) recommends the
        # HTTP Link header form: one line covers every HTML page, no per-template
        # edits. setdefault keeps any page-specific Link header intact.
        if response.mimetype == 'text/html':
            response.headers.setdefault('Link', '</llms.txt>; rel="describedby"')
        return response

    # Compile all templates once at startup (see the Jinja note above).
    _template_dir = os.path.join(_WEB_ROOT, 'templates')
    for _path in glob.glob(os.path.join(_template_dir, '*.html')):
        try:
            app.jinja_env.get_template(os.path.basename(_path))
        except Exception as exc:  # a broken template should fail loudly
            app.logger.warning('template %s failed to compile: %s', _path, exc)

    return app
