# app/routes/dictionary.py
from flask import Blueprint, request, jsonify

from ..services.dictionary import search_auto, list_dictionaries, neighbor_words
from ..utils.ratelimit import rate_limit

bp = Blueprint('dictionary', __name__)


@bp.route('/api/dictionaries')
@rate_limit(60, 60)
def api_dictionaries():
    """List the dictionary sources, those in the reader's language first."""
    return jsonify(list_dictionaries(request.args.get('lang', '').strip() or None))


@bp.route('/api/dictionary')
@rate_limit(60, 60)  # a compound costs one lookup per part opened
def api_dictionary():
    word = request.args.get('word', '').strip()
    # ``sources`` is an optional, ordered, comma-separated list of source ids
    # (e.g. "dpd,en_dppn,texts"). Omitting it searches the defaults for ``lang``.
    sources = request.args.get('sources')
    lang = request.args.get('lang', '').strip()
    results = search_auto(word, sources, lang=lang or None)
    return jsonify(results)


@bp.route('/api/dictionary/neighbors')
@rate_limit(60, 60)
def api_dictionary_neighbors():
    """Previous and next headword in Pāli alphabetical order."""
    return jsonify(neighbor_words(request.args.get('word', '').strip()))
