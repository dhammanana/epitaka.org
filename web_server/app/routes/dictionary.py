# app/routes/dictionary.py
from flask import Blueprint, request, jsonify

from ..services.dictionary import search_auto, list_dictionaries
from ..utils.ratelimit import rate_limit

bp = Blueprint('dictionary', __name__)


@bp.route('/api/dictionaries')
@rate_limit(60, 60)
def api_dictionaries():
    """List the dictionary sources available to the reader."""
    return jsonify(list_dictionaries())


@bp.route('/api/dictionary')
@rate_limit(30, 60)
def api_dictionary():
    word = request.args.get('word', '').strip()
    # ``sources`` is an optional, ordered, comma-separated list of source ids
    # (e.g. "dpd,book-8,book-6"). Omitting it searches every source.
    sources = request.args.get('sources')
    lang = request.args.get('lang', '').strip()
    results = search_auto(word, sources, lang=lang or None)
    return jsonify(results)
