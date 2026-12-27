"""Tools for the public ePitaka MCP server (``/mcp``).

These are the Python equivalents of the tools in ``epitaka_app``
(``lib/features/ai_qa/services/ai_qa_tool_service.dart`` and
``lib/features/mcp/epitaka_tool_registry.dart``).  The tool names, input
schemas and result shapes mirror the app so an AI client sees the same
interface whether it talks to the desktop app or to epitaka.org.

Data sources (all existing web-server databases):

  * ``epitaka.db``      — books, headings, sentences, pali_definition, book_links
  * ``webdata.db``      — paragraphs_fts (Pāli full-text), fts_en_trans (English)
  * ``epitaka_en.db``   — English translations, study-guide summaries, descriptions
  * ``dpd-dictionary.db`` — Digital Pāli Dictionary
  * ``translation_suggestions.db`` — pending translation-correction submissions

Read tools are safe to expose over the public endpoint. The one write tool,
``submit_translation_suggestion``, only appends a pending suggestion to the
separate suggestions DB and never modifies the translation databases.
"""
from __future__ import annotations

import copy
import html as _html
import json
import re

from ..utils import seo
from ..utils.cache import TTLCache
from ..utils.db import (
    get_db,
    get_dpd_db,
    get_translation_db,
    get_webdata_db,
)
from ..utils.ratelimit import allow as _rate_allow, client_ip
from ..utils.text import (
    HIGHLIGHT_STOPWORDS,
    like_escape,
    normalize_pali,
)
from .books import load_hierarchy
from .descriptions import get_description_conn
from .dictionary import _definition_prefix
from .summaries import get_summary_conn
from . import translation_suggestions

# ── Limits (mirror the app's MCP tool service) ────────────────────────────
MAX_LIMIT = 50
DEFAULT_LIMIT = 50
MAX_SPAN = 100
MAX_OCCURRENCES = 50
DEFAULT_OCCURRENCES = 15
DEFAULT_BATCH_OCCURRENCES = 5
MAX_SECTION_CHARS = 1200
MAX_TOOL_CHARS = 120000  # structural budget applied by serialize_result()
_MIN_STRING_KEEP = 32
_TRUNCATION_NOTE_RESERVE = 260
MAX_BATCH_QUERIES = 8
MAX_BATCH_TERMS = 10
MAX_BATCH_RANGES = 20

# ── Small caches ──────────────────────────────────────────────────────────
_HEADINGS_CACHE = TTLCache(max_size=12, ttl=900)
_MAX_PARA_CACHE = TTLCache(max_size=512, ttl=3600)
_SECTIONS_SEARCH_CACHE = TTLCache(max_size=64, ttl=120)
_GET_SECTION_CACHE = TTLCache(max_size=256, ttl=300)
_DICT_CACHE = TTLCache(max_size=256, ttl=300)
_SEARCH_CACHE = TTLCache(max_size=128, ttl=300)
_FTS_READY_CACHE = TTLCache(max_size=16, ttl=60)
_TRANS_FALLBACK_CACHE = TTLCache(max_size=128, ttl=300)


class ToolError(Exception):
    """A user-facing tool failure (returned as an MCP ``isError`` result)."""


# ══════════════════════════════════════════════════════════════════════════
# Tool registry (names, descriptions, JSON schemas)
# ══════════════════════════════════════════════════════════════════════════

def _obj(props: dict, required: list[str]) -> dict:
    return {"type": "object", "properties": props, "required": required}


def _str(desc: str) -> dict:
    return {"type": "string", "description": desc}


def _int(desc: str) -> dict:
    return {"type": "integer", "description": desc}


def _arr(desc: str, items: dict) -> dict:
    return {"type": "array", "description": desc, "items": items}


TOOLS: list[dict] = [
    {
        "name": "search_tipitaka",
        "description": (
            "Search the Tipitaka database for relevant passages using full-text "
            "search (Pāli text AND English translation). Use this when you need "
            "to find passages related to a specific topic, term, or concept in "
            "the Pāli Canon."
        ),
        "inputSchema": _obj(
            {
                "query": _str(
                    "Search query — a phrase or keywords to search for in the "
                    "Pāli text or its English translation."
                ),
                "limit": _int(
                    "Max results (1–50, default 50). Pass a small limit like 10 "
                    "for fast responses."
                ),
                "offset": _int(
                    "Skip this many results (pagination, default 0). When set, "
                    "returns {results, limit, offset, has_more, next_offset}."
                ),
            },
            ["query"],
        ),
    },
    {
        "name": "search_tipitaka_batch",
        "description": (
            "Search the Tipitaka using MULTIPLE different search terms in one "
            "call. Use this to search for a concept using several synonyms or "
            "related terms simultaneously."
        ),
        "inputSchema": _obj(
            {
                "queries": _arr(
                    "Array of search queries. Include different phrasings, "
                    "synonyms, and related terms to maximize coverage.",
                    {"type": "string"},
                ),
                "limit": _int(
                    "Max merged results (1–50, default 50). Small limits answer "
                    "faster."
                ),
                "offset": _int(
                    "Skip this many merged results (pagination, default 0). "
                    "When set, returns {results, limit, offset, has_more, "
                    "next_offset}."
                ),
            },
            ["queries"],
        ),
    },
    {
        "name": "search_by_category",
        "description": (
            "Search the Tipitaka within specific book categories or nikayas. "
            'Categories: "vinaya", "sutta", "abhidhamma" (also accepts '
            '"mula", "attha", "tika", "anna"). Nikāya aliases: "dn", "mn", '
            '"sn", "an", "khp", "dhp", "ud", "it", "snp", "vv", "pv", "thag", '
            '"thig", "ja", "patis", "nidd", "nett", "pet". Combine with '
            "queries to find specific passages within those books."
        ),
        "inputSchema": _obj(
            {
                "queries": _arr(
                    "Array of search queries. Include 2-3 specific terms "
                    "(Pāli keywords, English phrases).",
                    {"type": "string"},
                ),
                "categories": _arr(
                    "Book categories to search within. Choose from: \"vinaya\", "
                    '"sutta", "abhidhamma" (or "mula", "attha", "tika", '
                    '"anna"). Leave empty to use only nikayas.',
                    {"type": "string"},
                ),
                "nikayas": _arr(
                    "Nikāya book prefixes to narrow the search further. E.g. "
                    '["dn"] for Dīgha Nikāya, ["an"] for Aṅguttara Nikāya, '
                    '["dhp"] for Dhammapada.',
                    {"type": "string"},
                ),
                "limit": _int(
                    "Max merged results (1–50, default 50). Small limits answer "
                    "faster."
                ),
                "offset": _int(
                    "Skip this many merged results (pagination, default 0). "
                    "When set, returns {results, limit, offset, has_more, "
                    "next_offset}."
                ),
            },
            ["queries", "categories"],
        ),
    },
    {
        "name": "search_sections",
        "description": (
            "Search section/sutta TITLES and short summaries across the whole "
            "canon. Use this FIRST for concept questions to discover WHICH "
            "suttas discuss a topic, then open them with "
            "get_paragraph_content or drill in with get_section."
        ),
        "inputSchema": _obj(
            {
                "query": _str(
                    "Term or phrase to match against section/sutta titles or "
                    "summaries (Pāli or English)."
                ),
                "limit": _int("Max sections (1–50, default 20)."),
                "offset": _int(
                    "Skip this many sections (pagination, default 0). When set, "
                    "returns {results, limit, offset, has_more, next_offset}."
                ),
            },
            ["query"],
        ),
    },
    {
        "name": "get_section",
        "description": (
            "Get ONE section (vagga/sutta/chapter) with its summary, its direct "
            "child sections, and its parent section. Use this to BROWSE down "
            "the canon hierarchy (vagga → sutta) after search_sections, "
            "instead of dumping a whole book's headings."
        ),
        "inputSchema": _obj(
            {
                "book_id": _str('Book ID (e.g. "D-i", "S-iii", "M-i", "Dhp").'),
                "para_start": _int(
                    "The section's starting paragraph (para_start from a "
                    "search_sections result)."
                ),
            },
            ["book_id", "para_start"],
        ),
    },
    {
        "name": "get_dictionary",
        "description": (
            "Get the definition, inflections and canon occurrences for a single "
            "Pāli term. Canon occurrences show the actual sentences where the "
            "term appears in the Tipitaka (with translation and context). Use "
            "this BEFORE searching the canon when the question is about the "
            "meaning of a Pāli term. When you need SEVERAL terms, use "
            "get_dictionary_batch instead."
        ),
        "inputSchema": _obj(
            {
                "term": _str('Pāli term to look up (e.g. "saṅkhāra").'),
                "occurrence_limit": _int(
                    "Max canon occurrences to return (0–50, default 15; "
                    "0 omits occurrences)."
                ),
                "occurrence_offset": _int(
                    "Skip this many canon occurrences (pagination, default 0)."
                ),
                "include_occurrences": {
                    "type": "boolean",
                    "description": "Set false to omit canon occurrences (default true).",
                },
            },
            ["term"],
        ),
    },
    {
        "name": "get_dictionary_batch",
        "description": (
            "Look up definitions and canon occurrences for MULTIPLE Pāli terms "
            "in ONE call. Use this instead of calling get_dictionary repeatedly "
            "when you need to explain several terms. Occurrences default to a "
            "small number per term to keep responses compact."
        ),
        "inputSchema": _obj(
            {
                "terms": _arr(
                    'Array of Pāli terms to look up, e.g. ["sīla", "samādhi", '
                    '"paññā", "vimutti"].',
                    {"type": "string"},
                ),
                "occurrence_limit": _int(
                    "Max canon occurrences per term (0–50, default 5; "
                    "0 omits occurrences)."
                ),
                "occurrence_offset": _int(
                    "Skip this many canon occurrences per term (default 0)."
                ),
                "include_occurrences": {
                    "type": "boolean",
                    "description": "Set false to omit canon occurrences (default true).",
                },
            },
            ["terms"],
        ),
    },
    {
        "name": "get_headings",
        "description": (
            "Get the table of contents / section headings for a specific book. "
            "Use this to understand the structure of a book, find specific "
            "sections, or navigate to a particular topic within a book. "
            "Pass limit/offset to paginate very large books."
        ),
        "inputSchema": _obj(
            {
                "book_id": _str(
                    'Book ID (e.g. "D-i", "M-i", "S-i", "Dhp").'
                ),
                "limit": _int("Max headings per page (1–5000). Omit for all."),
                "offset": _int("Skip this many headings (for paging)."),
            },
            ["book_id"],
        ),
    },
    {
        "name": "get_books",
        "description": (
            "Get a list of all available books in the Tipitaka database. Use "
            "this when you need to know which books are available, their "
            "categories, or to find the correct book_id for a specific text. "
            "Pass limit/offset to paginate; paginated calls return "
            "{books, total, limit, offset, has_more}."
        ),
        "inputSchema": _obj(
            {
                "limit": _int("Max books per page (1–200). Omit for the full list."),
                "offset": _int("Skip this many books (for paging with limit)."),
                "category": _str(
                    'Filter by category: "vinaya", "sutta", "abhidhamma" '
                    '(or "mula", "attha", "tika", "anna").'
                ),
                "nikaya": _str(
                    'Filter by nikāya alias or book prefix, e.g. "dn", "mn", '
                    '"sn", "an", "dhp".'
                ),
            },
            [],
        ),
    },
    {
        "name": "get_paragraph_content",
        "description": (
            "Get the full Pāli content (and English translation when available) "
            "of a range of paragraphs from a specific book. Use this to read the "
            "actual text of a passage after you have identified the relevant "
            "book and paragraph range."
        ),
        "inputSchema": _obj(
            {
                "book_id": _str('Book ID (e.g. "D-i", "M-i").'),
                "para_start": _int("Starting paragraph number (inclusive)."),
                "para_end": _int(
                    "Ending paragraph number (inclusive). Can be the same as "
                    "para_start for a single paragraph."
                ),
            },
            ["book_id", "para_start", "para_end"],
        ),
    },
    {
        "name": "get_paragraph_content_batch",
        "description": (
            "Get Pāli content from MULTIPLE book/paragraph ranges in ONE call. "
            "Use this to read several passages at once after you have "
            "identified the relevant locations."
        ),
        "inputSchema": _obj(
            {
                "ranges": _arr(
                    "Array of paragraph ranges to fetch. Each range is an object "
                    "with book_id, para_start, para_end.",
                    {
                        "type": "object",
                        "properties": {
                            "book_id": _str('Book ID (e.g. "D-i", "M-i").'),
                            "para_start": _int("Starting paragraph number."),
                            "para_end": _int("Ending paragraph number."),
                        },
                        "required": ["book_id", "para_start", "para_end"],
                    },
                ),
            },
            ["ranges"],
        ),
    },
    {
        "name": "get_commentaries",
        "description": (
            "Get related commentary (Aṭṭhakathā) and sub-commentary (Ṭīkā) "
            "passages for a given Mūla (root text) paragraph. Use this when a "
            "user asks about commentarial explanations of a specific passage in "
            "the Tipitaka."
        ),
        "inputSchema": _obj(
            {
                "mula_book_id": _str(
                    'Book ID of the Mūla (root) text (e.g. "D-i", "M-i").'
                ),
                "mula_para_id": _int(
                    "Paragraph number in the Mūla text to find commentaries for."
                ),
            },
            ["mula_book_id", "mula_para_id"],
        ),
    },
    {
        "name": "submit_translation_suggestion",
        "description": (
            "Submit a proposed correction to a translation line you noticed "
            "while reading — for example, a mistranslation, omitted meaning, "
            "wrong term or outdated wording. The suggestion is saved as "
            "'pending' in a separate review queue and does NOT change the live "
            "translation. Always provide the COMPLETE replacement text for the "
            "exact line (not a fragment), using the lang/book_id/para_id/line_id "
            "from the read result. Include a short note explaining the error "
            "when useful. Only submit when you have a concrete correction, not "
            "for style preferences."
        ),
        "inputSchema": _obj(
            {
                "lang": _str(
                    'Translation language code to correct (e.g. "en", "si", '
                    '"ta", "th", "my", "vi"). Defaults to "en".'
                ),
                "book_id": _str('Book ID (e.g. "D-i", "M-i", "Dhp").'),
                "para_id": _int("Paragraph number of the translation line."),
                "line_id": _int("Line number of the translation line."),
                "suggested_translation": _str(
                    "Full replacement translation for this line (same language "
                    "as lang)."
                ),
                "note": _str(
                    "Optional short explanation of the error (max 1000 chars)."
                ),
            },
            ["book_id", "para_id", "line_id", "suggested_translation"],
        ),
    },
]

# Human-readable titles and safety hints. The Claude and ChatGPT directories
# require both on every tool: clients use readOnlyHint to decide whether a call
# can run without asking the user first.
_TOOL_TITLES = {
    "search_tipitaka": "Search the Tipiṭaka",
    "search_tipitaka_batch": "Search several terms at once",
    "search_by_category": "Search within a Piṭaka or Nikāya",
    "search_sections": "Find suttas by topic",
    "get_section": "Browse a section",
    "get_dictionary": "Look up a Pāli word",
    "get_dictionary_batch": "Look up several Pāli words",
    "get_headings": "Show a book's contents",
    "get_books": "List the books",
    "get_paragraph_content": "Read a passage",
    "get_paragraph_content_batch": "Read several passages",
    "get_commentaries": "Open the commentaries",
    "submit_translation_suggestion": "Suggest a translation correction",
}
_WRITE_TOOLS = frozenset({"submit_translation_suggestion"})

for _tool in TOOLS:
    _is_write = _tool["name"] in _WRITE_TOOLS
    _tool["title"] = _TOOL_TITLES[_tool["name"]]
    _tool["annotations"] = {
        "title": _tool["title"],
        "readOnlyHint": not _is_write,
        # The one write tool only adds a row to a review queue; it never
        # changes or deletes anything, and duplicates are collapsed.
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    }


# ══════════════════════════════════════════════════════════════════════════
# Helpers
# ══════════════════════════════════════════════════════════════════════════

def _parse_limit(raw, default: int = DEFAULT_LIMIT) -> int:
    try:
        value = int(raw)
    except (TypeError, ValueError):
        value = default
    if value <= 0:
        return default
    return min(value, MAX_LIMIT)


def _parse_int(raw, default: int = 0) -> int:
    try:
        return int(raw)
    except (TypeError, ValueError):
        return default


def _parse_offset(raw) -> int:
    return max(0, _parse_int(raw, 0))


def _clean_text(text) -> str:
    """Strip markdown emphasis / HTML tags and collapse whitespace."""
    if not text:
        return ""
    t = str(text)
    if "<" in t:
        t = re.sub(r"<[^>]+>", " ", t)
        t = _html.unescape(t)
    t = t.replace("**", "").replace("*", "")
    t = re.sub(r"\s+", " ", t).strip()
    return t


def _truncate(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    return text[: limit - 1].rstrip() + "…"


def _html_to_plain(text: str, limit: int = 300) -> str:
    if not text:
        return ""
    t = re.sub(r"<[^>]+>", " ", str(text))
    t = _html.unescape(t).replace("\xa0", " ")
    t = re.sub(r"\s+", " ", t).strip()
    return _truncate(t, limit)


def _reader_url(book_id: str, para_id: int) -> str:
    return f"{seo.site_base()}/en/book/{book_id}?para={int(para_id)}"


def _ensure_norm(conn) -> None:
    """Register the diacritic-stripping SQL helper on a connection."""
    try:
        conn.create_function(
            "norm_pali",
            1,
            lambda value: normalize_pali(value or "").lower(),
        )
    except Exception:
        pass


def _split_query_tokens(query: str, max_terms: int = 8) -> tuple[list[str], list[str]]:
    """Return (raw_tokens, normalized_tokens) with stopwords removed.

    ``raw_tokens`` keep Pāli diacritics (for LIKE on English/summary text);
    ``normalized_tokens`` are diacritic-stripped (for FTS and Pāli headings).
    """
    text = (query or "").strip().lower()[:200]
    cleaned = "".join(
        ch if (ch.isalnum() or ch in "'’-") else " " for ch in text
    )
    tokens = [t for t in cleaned.split() if len(t) >= 2]
    content = [t for t in tokens if t not in HIGHLIGHT_STOPWORDS]
    if content:
        tokens = content

    raw_out: list[str] = []
    norm_out: list[str] = []
    for tok in tokens[:max_terms]:
        if tok not in raw_out:
            raw_out.append(tok)
        n = normalize_pali(tok).lower()
        if n and n not in norm_out:
            norm_out.append(n)
    return raw_out, norm_out


def _fts_match(norm_terms: list[str], operator: str = "AND") -> str:
    parts = ['"' + t.replace('"', '""') + '"*' for t in norm_terms if t]
    return f" {operator} ".join(parts)


def _get_headings(conn, book_id: str) -> dict:
    """Cached heading list + id map for one book."""
    cached = _HEADINGS_CACHE.get(book_id)
    if cached is not None:
        return cached
    rows = conn.execute(
        "SELECT para_id, title, level, parent, sc_id FROM headings "
        "WHERE book_id = ? ORDER BY para_id ASC",
        (book_id,),
    ).fetchall()
    items = [
        (
            int(r["para_id"]),
            (r["title"] or "").strip(),
            int(r["level"] or 0),
            int(r["parent"] or 0),
            (r["sc_id"] or "").strip(),
        )
        for r in rows
    ]
    data = {"list": items, "by_id": {h[0]: h for h in items}}
    _HEADINGS_CACHE.set(book_id, data)
    return data


def _max_para(conn, book_id: str) -> int:
    cached = _MAX_PARA_CACHE.get(book_id)
    if cached is not None:
        return cached
    row = conn.execute(
        "SELECT MAX(para_id) AS m FROM sentences WHERE book_id = ?",
        (book_id,),
    ).fetchone()
    value = int(row["m"] or 0) if row else 0
    _MAX_PARA_CACHE.set(book_id, value)
    return value


def _chain_for(headings: dict, para_id: int) -> tuple[list[str], list[int]]:
    """Nearest heading at/before para_id, then up the parent chain."""
    items = headings["list"]
    lo, hi = 0, len(items)
    while lo < hi:
        mid = (lo + hi) // 2
        if items[mid][0] <= para_id:
            lo = mid + 1
        else:
            hi = mid
    if lo == 0:
        return [], []
    by_id = headings["by_id"]
    cur = items[lo - 1]
    chain: list[str] = []
    ids: list[int] = []
    seen: set[int] = set()
    while cur is not None:
        pid = cur[0]
        if pid in seen:
            break
        seen.add(pid)
        title = cur[1].strip()
        if title:
            chain.insert(0, title)
            ids.insert(0, pid)
        parent = cur[3]
        cur = by_id.get(parent) if parent > 0 else None
    return chain, ids


def _heading_span(headings: dict, para_id: int, max_para: int) -> tuple[int, int]:
    """Return (level, para_end) for the heading at para_id, or (0, para_id)."""
    items = headings["list"]
    by_id = headings["by_id"]
    cur = by_id.get(para_id)
    if cur is None:
        return 0, para_id
    level = cur[2]
    # Find this heading's position, then the next same-or-shallower heading.
    idx = next((i for i, h in enumerate(items) if h[0] == para_id), None)
    pe = max_para
    if idx is not None:
        for nxt in items[idx + 1:]:
            if nxt[2] <= level:
                pe = nxt[0] - 1
                break
    if pe < para_id:
        pe = para_id
    return level, pe


def _batch_en_titles(book_id: str, para_ids: list[int]) -> dict[int, str]:
    """English translation of heading paragraphs, keyed by para_id."""
    result: dict[int, str] = {}
    if not para_ids:
        return result
    tdb = get_translation_db("en")
    if tdb is None:
        return result
    unique = sorted({int(p) for p in para_ids})
    for start in range(0, len(unique), 400):
        chunk = unique[start:start + 400]
        placeholders = ",".join("?" * len(chunk))
        try:
            rows = tdb.execute(
                "SELECT para_id, translation FROM sentences "
                f"WHERE book_id = ? AND para_id IN ({placeholders}) "
                "ORDER BY para_id ASC, line_id ASC",
                [book_id, *chunk],
            ).fetchall()
        except Exception:
            continue
        for row in rows:
            pid = int(row["para_id"])
            if pid in result:
                continue
            text = _clean_text(row["translation"])
            if text:
                result[pid] = text
    return result


def _plain_excerpt(text: str, limit: int = 400) -> str:
    """Strip markdown/citation markup and return a bounded plain excerpt."""
    if not text:
        return ""
    t = str(text)
    t = re.sub(r"\[[^\]]*\]\([^)]*\)", " ", t)
    t = re.sub(r"\[[^\]]*\]", " ", t)
    t = re.sub(r"https?://\S+", " ", t)
    t = re.sub(r"[#*_`>]+", " ", t)
    t = _clean_text(t)
    return _truncate(t, limit)


def _batch_section_excerpts(
    items: list[tuple[str, int, int]],
    max_chars: int = 320,
    max_lines: int = 25,
) -> dict[tuple[str, int], tuple[str, str]]:
    """Return {(book_id, para_start): (pali_excerpt, english_excerpt)}."""
    out: dict[tuple[str, int], tuple[str, str]] = {}
    if not items:
        return out
    tdb = get_translation_db("en")
    with get_db() as conn:
        for bid, ps, pe in items:
            pali_ex = en_ex = ""
            try:
                rows = conn.execute(
                    "SELECT pali FROM sentences WHERE book_id = ? "
                    "AND para_id >= ? AND para_id <= ? "
                    "ORDER BY para_id ASC, line_id ASC LIMIT ?",
                    (bid, ps, pe, max_lines),
                ).fetchall()
                parts: list[str] = []
                total = 0
                for r in rows:
                    text = _clean_text(r["pali"])
                    if not text:
                        continue
                    parts.append(text)
                    total += len(text)
                    if total >= max_chars:
                        break
                pali_ex = _truncate(" ".join(parts), max_chars)
            except Exception:
                pass
            if tdb is not None:
                try:
                    rows = tdb.execute(
                        "SELECT translation FROM sentences WHERE book_id = ? "
                        "AND para_id >= ? AND para_id <= ? "
                        "ORDER BY para_id ASC, line_id ASC LIMIT ?",
                        (bid, ps, pe, max_lines),
                    ).fetchall()
                    parts = []
                    total = 0
                    for r in rows:
                        text = _clean_text(r["translation"])
                        if not text:
                            continue
                        parts.append(text)
                        total += len(text)
                        if total >= max_chars:
                            break
                    en_ex = _truncate(" ".join(parts), max_chars)
                except Exception:
                    pass
            out[(bid, ps)] = (pali_ex, en_ex)
    return out


def _batch_section_meta(book_id: str, para_ids: list[int]) -> tuple[dict, dict]:
    """Return (summaries_meta, descriptions_meta) for the given paragraphs."""
    summaries: dict[int, dict] = {}
    descriptions: dict[int, dict] = {}
    if not para_ids:
        return summaries, descriptions
    unique = sorted({int(p) for p in para_ids})

    sconn = get_summary_conn()
    if sconn is not None:
        for start in range(0, len(unique), 400):
            chunk = unique[start:start + 400]
            placeholders = ",".join("?" * len(chunk))
            try:
                rows = sconn.execute(
                    "SELECT para_start, title, sutta_title, vagga_title, "
                    "substr(content, 1, 3000) AS content "
                    "FROM summaries WHERE book_id = ? "
                    f"AND para_start IN ({placeholders})",
                    [book_id, *chunk],
                ).fetchall()
            except Exception:
                continue
            for row in rows:
                summaries[int(row["para_start"])] = {
                    "title": (row["title"] or "").strip(),
                    "sutta_title": (row["sutta_title"] or "").strip(),
                    "vagga_title": (row["vagga_title"] or "").strip(),
                    "content": (row["content"] or "").strip(),
                }

    dconn = get_description_conn()
    if dconn is not None:
        for start in range(0, len(unique), 400):
            chunk = unique[start:start + 400]
            placeholders = ",".join("?" * len(chunk))
            try:
                rows = dconn.execute(
                    "SELECT para_id, heading_title, description, summary "
                    "FROM descriptions WHERE book_id = ? AND lang = 'en' "
                    f"AND para_id IN ({placeholders})",
                    [book_id, *chunk],
                ).fetchall()
            except Exception:
                continue
            for row in rows:
                descriptions[int(row["para_id"])] = {
                    "heading_title": (row["heading_title"] or "").strip(),
                    "description": (row["description"] or "").strip(),
                    "summary": (row["summary"] or "").strip(),
                }
    return summaries, descriptions


def _build_section_rows(
    keys: list[tuple[str, int]],
    hierarchy: dict,
) -> list[dict]:
    """Build app-shaped section results for (book_id, para_id) keys."""
    if not keys:
        return []
    results: list[dict] = []
    by_book: dict[str, list[int]] = {}
    for bid, pid in keys:
        by_book.setdefault(bid, []).append(pid)

    with get_db() as conn:
        for bid, pids in by_book.items():
            headings = _get_headings(conn, bid)
            max_para = _max_para(conn, bid)
            summaries, descriptions = _batch_section_meta(bid, pids)
            need_en = [
                pid for pid in pids
                if not (summaries.get(pid, {}).get("title") or "")
            ]
            en_titles = _batch_en_titles(bid, need_en) if need_en else {}
            book_name = hierarchy.get(bid, {}).get("book_name", bid)

            for pid in pids:
                h = headings["by_id"].get(pid)
                meta_s = summaries.get(pid, {})
                meta_d = descriptions.get(pid, {})
                if h is not None:
                    title = h[1]
                    level, pe = _heading_span(headings, pid, max_para)
                    parent = h[3]
                    chain, _ids = _chain_for(headings, pid)
                    path = f"{bid}/" + "/".join(chain) if chain else f"{bid}/{title}"
                else:
                    title = (
                        meta_s.get("title")
                        or meta_d.get("heading_title")
                        or ""
                    )
                    level, pe, parent = 0, pid, 0
                    path = f"{bid}/{title}" if title else bid

                title_en = meta_s.get("title") or en_titles.get(pid, "")
                summary = meta_d.get("description", "")
                summary_en = meta_d.get("summary", "")
                if not summary_en and meta_s.get("content"):
                    summary_en = _plain_excerpt(meta_s["content"], 400)
                results.append({
                    "book_id": bid,
                    "para_id": pid,
                    "para_start": pid,
                    "para_end": pe,
                    "level": level,
                    "parent_para": parent,
                    "title": title,
                    "title_en": title_en,
                    "sutta_title": meta_s.get("sutta_title", ""),
                    "vagga_title": meta_s.get("vagga_title", ""),
                    "path": path,
                    "book_name": book_name,
                    "summary": summary,
                    "summary_en": summary_en,
                    "url": _reader_url(bid, pid),
                })
    missing = [
        (r["book_id"], r["para_start"], r["para_end"])
        for r in results
        if not r["summary"] or not r["summary_en"]
    ]
    if missing:
        excerpts = _batch_section_excerpts(missing)
        for r in results:
            pali_ex, en_ex = excerpts.get(
                (r["book_id"], r["para_start"]), ("", "")
            )
            if not r["summary"]:
                r["summary"] = pali_ex
            if not r["summary_en"]:
                r["summary_en"] = en_ex
    return results


def _enrich_search_results(rows: list[dict], hierarchy: dict) -> list[dict]:
    """Attach Pāli text, English translation and heading context to hits."""
    if not rows:
        return []
    pairs = [(r["book_id"], r["para_id"]) for r in rows]
    conds = " OR ".join(["(book_id = ? AND para_id = ?)"] * len(pairs))
    params = [v for pair in pairs for v in pair]

    pali_map: dict[tuple[str, int], dict] = {}
    trans_map: dict[tuple[str, int], str] = {}
    with get_db() as conn:
        rows_p = conn.execute(
            "SELECT book_id, para_id, line_id, pali FROM sentences "
            f"WHERE {conds} ORDER BY book_id, para_id, line_id",
            params,
        ).fetchall()
        for r in rows_p:
            key = (r["book_id"], int(r["para_id"]))
            entry = pali_map.setdefault(
                key, {"first_line": int(r["line_id"]), "parts": []}
            )
            entry["first_line"] = min(entry["first_line"], int(r["line_id"]))
            text = _clean_text(r["pali"])
            if text:
                entry["parts"].append(text)

    tdb = get_translation_db("en")
    if tdb is not None:
        try:
            rows_t = tdb.execute(
                "SELECT book_id, para_id, line_id, translation FROM sentences "
                f"WHERE {conds} ORDER BY book_id, para_id, line_id",
                params,
            ).fetchall()
            tmp: dict[tuple[str, int], list[str]] = {}
            for r in rows_t:
                key = (r["book_id"], int(r["para_id"]))
                text = _clean_text(r["translation"])
                if text:
                    tmp.setdefault(key, []).append(text)
            for key, parts in tmp.items():
                trans_map[key] = " ".join(parts)
        except Exception:
            pass

    # Heading chains per distinct book, plus batched English heading titles.
    chains: dict[tuple[str, int], tuple[list[str], list[int]]] = {}
    en_heading_needed: dict[str, set[int]] = {}
    with get_db() as conn:
        for row in rows:
            bid, pid = row["book_id"], row["para_id"]
            headings = _get_headings(conn, bid)
            if not headings["list"]:
                continue
            chain, ids = _chain_for(headings, pid)
            if chain:
                chains[(bid, pid)] = (chain, ids)
                if ids:
                    en_heading_needed.setdefault(bid, set()).update(ids)

    en_heading_titles: dict[tuple[str, int], str] = {}
    for bid, ids in en_heading_needed.items():
        mapping = _batch_en_titles(bid, list(ids))
        for pid, title in mapping.items():
            en_heading_titles[(bid, pid)] = title

    out: list[dict] = []
    for row in rows:
        bid, pid = row["book_id"], row["para_id"]
        key = (bid, pid)
        detail = pali_map.get(key)
        if detail is None:
            continue
        pali_text = " ".join(detail["parts"])
        trans_text = trans_map.get(key, "")
        meta = hierarchy.get(bid, {})
        item = {
            "book_id": bid,
            "book_name": meta.get("book_name", bid),
            "category": meta.get("category", ""),
            "para_id": pid,
            "line_id": detail["first_line"],
            "text": _truncate(pali_text, 350),
            "text_en": _truncate(trans_text, 450),
            "relevance": 1.0,
            "coverage": 1.0,
            "search_method": row.get("search_method", "fts"),
            "url": _reader_url(bid, pid),
        }
        chain_ids = chains.get(key)
        if chain_ids:
            chain, ids = chain_ids
            item["heading_chain"] = chain
            en_chain = [
                en_heading_titles[(bid, hid)]
                for hid in ids
                if en_heading_titles.get((bid, hid))
            ]
            if en_chain:
                item["heading_chain_en"] = en_chain
        out.append(item)
    return out


# ══════════════════════════════════════════════════════════════════════════
# Full-text search tools
# ══════════════════════════════════════════════════════════════════════════

def _fts_table_ready(conn, table: str) -> bool:
    """True when an FTS table exists and has at least one row."""
    cached = _FTS_READY_CACHE.get(table)
    if cached is not None:
        return cached
    ready = False
    try:
        row = conn.execute(
            "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?",
            (table,),
        ).fetchone()
        if row is not None:
            ready = (
                conn.execute(f'SELECT 1 FROM "{table}" LIMIT 1').fetchone()
                is not None
            )
    except Exception:
        ready = False
    _FTS_READY_CACHE.set(table, ready)
    return ready


def _english_like_search(
    norm_terms: list[str],
    limit: int,
    book_ids: set[str] | None = None,
) -> list[dict]:
    """Bounded LIKE fallback when the English FTS table is missing/empty."""
    if not norm_terms:
        return []
    cache_key = (
        "en-like",
        tuple(norm_terms),
        frozenset(book_ids) if book_ids else None,
        limit,
    )
    cached = _TRANS_FALLBACK_CACHE.get(cache_key)
    if cached is not None:
        return cached

    tdb = get_translation_db("en")
    if tdb is None:
        return []
    try:
        tdb.create_function(
            "norm_trans",
            1,
            lambda text: normalize_pali(_clean_text(text or "")).lower(),
        )
    except Exception:
        pass

    bf_sql = ""
    bf_params: list = []
    if book_ids is not None:
        ids = sorted(book_ids)
        if not ids:
            return []
        placeholders = ",".join("?" * len(ids))
        bf_sql = f" AND book_id IN ({placeholders})"
        bf_params = ids

    def scan(term: str, normalized: bool):
        if normalized:
            sql = (
                "SELECT DISTINCT book_id, para_id FROM sentences "
                "WHERE instr(norm_trans(translation), ?) > 0"
                f"{bf_sql} LIMIT 5000"
            )
            params = [term, *bf_params]
        else:
            sql = (
                "SELECT DISTINCT book_id, para_id FROM sentences "
                "WHERE lower(translation) LIKE ? ESCAPE '\\'"
                f"{bf_sql} LIMIT 5000"
            )
            pat = "%" + (
                term.replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_")
            ) + "%"
            params = [pat, *bf_params]
        rows = tdb.execute(sql, params).fetchall()
        return {(r["book_id"], int(r["para_id"])) for r in rows}

    common = None
    for term in norm_terms:
        try:
            pairs = scan(term, normalized=False)
            if not pairs:
                pairs = scan(term, normalized=True)
        except Exception:
            _TRANS_FALLBACK_CACHE.set(cache_key, [])
            return []
        if not pairs:
            _TRANS_FALLBACK_CACHE.set(cache_key, [])
            return []
        common = pairs if common is None else (common & pairs)
        if not common:
            _TRANS_FALLBACK_CACHE.set(cache_key, [])
            return []

    ordered = sorted(common or set())[:limit]
    out = [
        {"book_id": bid, "para_id": pid, "score": 0.0}
        for bid, pid in ordered
    ]
    _TRANS_FALLBACK_CACHE.set(cache_key, out)
    return out


def _run_fts(
    conn,
    table: str,
    norm_terms: list[str],
    limit: int,
    book_ids: set[str] | None = None,
) -> tuple[list[dict], bool]:
    """Run one FTS5 query (AND, then OR when AND finds nothing)."""
    def execute(operator: str):
        match = _fts_match(norm_terms, operator)
        sql = (
            f"SELECT book_id, para_id, bm25({table}) AS score "
            f"FROM {table} WHERE {table} MATCH ?"
        )
        params: list = [match]
        if book_ids is not None:
            ids = sorted(book_ids)
            if not ids:
                return []
            placeholders = ",".join("?" * len(ids))
            sql += f" AND book_id IN ({placeholders})"
            params.extend(ids)
        sql += " ORDER BY score ASC LIMIT ?"
        params.append(limit)
        return conn.execute(sql, params).fetchall()

    rows = execute("AND")
    relaxed = False
    if not rows and len(norm_terms) > 1:
        rows = execute("OR")
        relaxed = bool(rows)
    return (
        [
            {
                "book_id": r["book_id"],
                "para_id": int(r["para_id"]),
                "score": float(r["score"]),
            }
            for r in rows
            if r["book_id"]
        ],
        relaxed,
    )


def _search_tipitaka_page(
    query: str,
    limit: int,
    book_ids: set[str] | None = None,
    offset: int = 0,
) -> tuple[list[dict], bool]:
    raw_terms, norm_terms = _split_query_tokens(query)
    if not norm_terms:
        raise ToolError("Empty query")
    offset = max(0, offset)
    cache_key = (
        query.strip().lower(),
        limit,
        offset,
        frozenset(book_ids) if book_ids else None,
    )
    cached = _SEARCH_CACHE.get(cache_key)
    if cached is not None:
        return cached
    hierarchy = load_hierarchy()
    fetch_limit = offset + limit + 1
    with get_webdata_db() as wconn:
        if _fts_table_ready(wconn, "paragraphs_fts"):
            pali_rows, pali_relaxed = _run_fts(
                wconn, "paragraphs_fts", norm_terms, fetch_limit, book_ids
            )
        else:
            pali_rows, pali_relaxed = [], False
        en_ready = _fts_table_ready(wconn, "fts_en_trans")
        if en_ready:
            en_rows, en_relaxed = _run_fts(
                wconn, "fts_en_trans", norm_terms, fetch_limit, book_ids
            )
        else:
            en_rows, en_relaxed = [], False

    en_like_fallback = False
    if not en_ready:
        # Index is missing/empty (e.g. an interrupted rebuild): fall back to
        # a bounded LIKE scan of epitaka_en.db so search still returns hits.
        en_rows = _english_like_search(norm_terms, fetch_limit, book_ids)
        en_like_fallback = bool(en_rows)
        en_relaxed = False

    merged: dict[tuple[str, int], dict] = {}
    method_parts = {"pali": False, "en": False}

    def add(rows: list[dict], source: str):
        for r in rows:
            key = (r["book_id"], r["para_id"])
            existing = merged.get(key)
            if existing is None or r["score"] < existing["score"]:
                merged[key] = {
                    "book_id": r["book_id"],
                    "para_id": r["para_id"],
                    "score": r["score"],
                }
            method_parts[source] = True

    add(pali_rows, "pali")
    add(en_rows, "en")

    if not merged:
        return [], False

    method = "fts"
    if en_like_fallback:
        method = "fts+translation-like" if method_parts["pali"] else "translation-like"
    elif method_parts["pali"] and method_parts["en"]:
        method = "fts+translation"
    elif method_parts["en"] and not method_parts["pali"]:
        method = "translation"
    if pali_relaxed or en_relaxed:
        method += "-or"

    ordered = sorted(
        merged.values(),
        key=lambda r: (r["score"], r["book_id"], r["para_id"]),
    )[: offset + limit + 1]
    has_more = len(ordered) > offset + limit
    page = ordered[offset:offset + limit]
    for r in page:
        r["search_method"] = method
    results = _enrich_search_results(page, hierarchy)
    out = (results, has_more)
    _SEARCH_CACHE.set(cache_key, out)
    return out


def _search_tipitaka_impl(
    query: str,
    limit: int,
    book_ids: set[str] | None = None,
) -> list[dict]:
    results, _has_more = _search_tipitaka_page(query, limit, book_ids, 0)
    return results


def _paginated_payload(
    results: list[dict],
    limit: int,
    offset: int,
    has_more: bool,
) -> dict:
    return {
        "results": results,
        "limit": limit,
        "offset": offset,
        "has_more": has_more,
        "next_offset": offset + len(results) if has_more else None,
    }


def tool_search_tipitaka(args: dict):
    query = (args.get("query") or "").strip()
    if not query:
        raise ToolError("Empty query")
    limit = _parse_limit(args.get("limit", args.get("top_k")))
    offset = _parse_offset(args.get("offset"))
    results, has_more = _search_tipitaka_page(query, limit, offset=offset)
    if args.get("offset") is not None:
        return _paginated_payload(results, limit, offset, has_more)
    return results


def tool_search_tipitaka_batch(args: dict):
    queries = [
        str(q).strip()
        for q in (args.get("queries") or [])
        if str(q).strip()
    ][:MAX_BATCH_QUERIES]
    if not queries:
        raise ToolError("No queries provided")
    limit = _parse_limit(args.get("limit", args.get("top_k")))
    offset = _parse_offset(args.get("offset"))
    paginated = args.get("offset") is not None
    per_query = min(offset + limit + 1, 200)
    seen = set()
    merged: list[dict] = []
    errors: list[str] = []
    any_ok = False
    for q in queries:
        try:
            results = _search_tipitaka_impl(q, per_query)
            any_ok = True
        except ToolError as exc:
            errors.append(str(exc))
            continue
        for item in results:
            key = (item["book_id"], item["para_id"])
            if key not in seen:
                seen.add(key)
                merged.append(item)
    if not any_ok and errors:
        raise ToolError(errors[0])
    if paginated:
        has_more = len(merged) > offset + limit
        page = merged[offset:offset + limit]
        return _paginated_payload(page, limit, offset, has_more)
    return merged[:limit]


# ── Category / nikaya resolution ──────────────────────────────────────────

_NIKAYA_ALIASES = {
    "dn": "d-", "digha": "d-", "digha nikaya": "d-",
    "mn": "m-", "majjhima": "m-", "majjhima nikaya": "m-",
    "sn": "s-", "samyutta": "s-", "samyutta nikaya": "s-",
    "an": "a-", "anguttara": "a-", "anguttara nikaya": "a-",
    "khp": "khp", "khuddakapatha": "khp",
    "dhp": "dhp", "dhammapada": "dhp",
    "ud": "ud", "udana": "ud",
    "it": "it", "itivuttaka": "it",
    "snp": "sn", "suttanipata": "sn",
    "vv": "vv", "vimānavatthu": "vv", "vimanavatthu": "vv",
    "pv": "pv", "petavatthu": "pv",
    "thag": "th", "theragatha": "th",
    "thig": "thī", "therigatha": "thī",
    "ja": "ja-", "jataka": "ja-",
    "patis": "paṭis", "patisambhidamagga": "paṭis",
    "nm": "nidd", "nidd": "nidd", "niddesa": "nidd",
    "ne": "nett", "nett": "nett", "nettippakarana": "nett",
    "pk": "pet", "pet": "pet", "petakopadesa": "pet",
    "mil": "mil", "milindapanha": "mil",
}

_CATEGORY_ALIASES = {
    # Piṭaka targets are stored in the `nikaya` column.
    "vinaya": ("nikaya", "vinaya"),
    "sutta": ("nikaya", "sutta"),
    "suttanta": ("nikaya", "sutta"),
    "abhidhamma": ("nikaya", "abhidhamma"),
    # Layer/category values stored in the `category` column.
    "mula": ("category", "mula"),
    "mūla": ("category", "mula"),
    "attha": ("category", "atthakatha"),
    "atthakatha": ("category", "atthakatha"),
    "aṭṭhakathā": ("category", "atthakatha"),
    "tika": ("category", "tika"),
    "ṭīkā": ("category", "tika"),
    "anna": ("category", "anna"),
    "añña": ("category", "anna"),
}


def _resolve_books(args: dict, hierarchy: dict) -> set[str]:
    categories = [
        str(c).strip().lower()
        for c in (args.get("categories") or [])
        if str(c).strip()
    ]
    nikayas = [
        str(n).strip().lower()
        for n in (args.get("nikayas") or [])
        if str(n).strip()
    ]
    if not categories and not nikayas:
        return set()
    allowed: set[str] = set()
    for bid, meta in hierarchy.items():
        ok = True
        if categories:
            cat_match = False
            for raw in categories:
                target = _CATEGORY_ALIASES.get(raw)
                if target is None:
                    target = ("category", normalize_pali(raw).lower())
                kind, wanted = target
                if kind == "nikaya":
                    hay = normalize_pali(meta.get("nikaya") or "").lower()
                    if wanted in hay:
                        cat_match = True
                        break
                else:
                    hay = normalize_pali(meta.get("category") or "").lower()
                    if hay == wanted:
                        cat_match = True
                        break
            if not cat_match:
                ok = False
        if ok and nikayas:
            nik_match = False
            bid_l = bid.lower()
            for raw in nikayas:
                norm = normalize_pali(raw).lower()
                prefix = _NIKAYA_ALIASES.get(norm)
                if prefix is None:
                    prefix = norm
                if bid_l.startswith(prefix):
                    nik_match = True
                    break
                hay = normalize_pali(
                    f"{meta.get('nikaya') or ''} {meta.get('sub_nikaya') or ''}"
                ).lower()
                if norm and norm in hay:
                    nik_match = True
                    break
            if not nik_match:
                ok = False
        if ok:
            allowed.add(bid)
    return allowed


def tool_search_by_category(args: dict):
    queries = [
        str(q).strip()
        for q in (args.get("queries") or [])
        if str(q).strip()
    ][:MAX_BATCH_QUERIES]
    if not queries:
        raise ToolError("No queries provided")
    hierarchy = load_hierarchy()
    allowed = _resolve_books(args, hierarchy)
    limit = _parse_limit(args.get("limit", args.get("top_k")))
    offset = _parse_offset(args.get("offset"))
    paginated = args.get("offset") is not None
    if not allowed:
        return _paginated_payload([], limit, offset, False) if paginated else []
    per_query = min(offset + limit + 1, 200)
    seen = set()
    merged: list[dict] = []
    errors: list[str] = []
    any_ok = False
    for q in queries:
        try:
            results = _search_tipitaka_impl(q, per_query, book_ids=allowed)
            any_ok = True
        except ToolError as exc:
            errors.append(str(exc))
            continue
        for item in results:
            key = (item["book_id"], item["para_id"])
            if key not in seen:
                seen.add(key)
                merged.append(item)
    if not any_ok and errors:
        raise ToolError(errors[0])
    if paginated:
        has_more = len(merged) > offset + limit
        page = merged[offset:offset + limit]
        return _paginated_payload(page, limit, offset, has_more)
    return merged[:limit]


# ══════════════════════════════════════════════════════════════════════════
# Section discovery tools
# ══════════════════════════════════════════════════════════════════════════

def tool_search_sections(args: dict):
    query = (args.get("query") or "").strip()
    if not query:
        raise ToolError("Empty query")
    limit = min(_parse_limit(args.get("limit", args.get("top_k")), 20), 50)
    offset = _parse_offset(args.get("offset"))
    paginated = args.get("offset") is not None
    cache_key = (query.lower(), limit, offset)
    cached = _SECTIONS_SEARCH_CACHE.get(cache_key)
    if cached is not None:
        return cached

    raw_terms, norm_terms = _split_query_tokens(query)
    if not raw_terms:
        raise ToolError("No valid terms")

    fetch = offset + limit + 1
    candidates: list[tuple[str, int]] = []
    seen: set[tuple[str, int]] = set()

    def add(bid, pid):
        key = (bid, int(pid))
        if key not in seen:
            seen.add(key)
            candidates.append(key)

    # 1. Study-guide summaries (rich English titles + sutta/vagga titles).
    try:
        sconn = get_summary_conn()
        if sconn is not None:
            clauses = []
            params: list = []
            for term in raw_terms:
                pat = f"%{like_escape(term)}%"
                # No lower(): LIKE is already ASCII case-insensitive, and
                # wrapping the columns in lower() makes the scan ~6x slower.
                clauses.append(
                    "(COALESCE(title,'') LIKE ? ESCAPE '\\' OR "
                    "COALESCE(heading_title,'') LIKE ? ESCAPE '\\' OR "
                    "COALESCE(sutta_title,'') LIKE ? ESCAPE '\\' OR "
                    "COALESCE(vagga_title,'') LIKE ? ESCAPE '\\')"
                )
                params.extend([pat, pat, pat, pat])
            where = " AND ".join(clauses)
            rows = sconn.execute(
                "SELECT book_id, para_start FROM summaries "
                f"WHERE {where} LIMIT ?",
                [*params, fetch],
            ).fetchall()
            for r in rows:
                add(r["book_id"], r["para_start"])
    except Exception:
        pass

    # 2. Section descriptions (short overview + long readable summary).
    try:
        dconn = get_description_conn()
        if dconn is not None:
            clauses = []
            params = []
            for term in raw_terms:
                pat = f"%{like_escape(term)}%"
                clauses.append(
                    "(COALESCE(heading_title,'') LIKE ? ESCAPE '\\' OR "
                    "COALESCE(description,'') LIKE ? ESCAPE '\\' OR "
                    "COALESCE(summary,'') LIKE ? ESCAPE '\\')"
                )
                params.extend([pat, pat, pat])
            where = " AND ".join(clauses)
            rows = dconn.execute(
                "SELECT book_id, para_id FROM descriptions "
                f"WHERE lang = 'en' AND {where} LIMIT ?",
                [*params, fetch],
            ).fetchall()
            for r in rows:
                add(r["book_id"], r["para_id"])
    except Exception:
        pass

    # 3. Pāli heading titles. Plain LIKE first (fast, no Python callback).
    with get_db() as conn:
        clauses = []
        params = []
        for term in raw_terms:
            clauses.append("title LIKE ? ESCAPE '\\'")
            params.append(f"%{like_escape(term)}%")
        where = " AND ".join(clauses)
        try:
            rows = conn.execute(
                "SELECT book_id, para_id FROM headings "
                f"WHERE title IS NOT NULL AND title != '' AND {where} "
                "ORDER BY para_id ASC LIMIT ?",
                [*params, fetch],
            ).fetchall()
            for r in rows:
                add(r["book_id"], r["para_id"])
        except Exception:
            pass

        # 4. Diacritic-insensitive fallback for Pāli titles typed without
        # diacritics (e.g. "paticcasamuppada"). Only run it when the cheaper
        # sources did not fill the page, and do ONE pass over headings (the
        # Python callback holds the GIL, so one pass is much cheaper than
        # one pass per term).
        if len(candidates) < fetch and norm_terms:
            joined = "\x1f".join(norm_terms)
            try:
                conn.create_function(
                    "norm_match_all",
                    2,
                    lambda text, terms: 1
                    if all(
                        t in normalize_pali(text or "").lower()
                        for t in terms.split("\x1f")
                        if t
                    )
                    else 0,
                )
                rows = conn.execute(
                    "SELECT book_id, para_id FROM headings "
                    "WHERE title IS NOT NULL AND title != '' "
                    "AND norm_match_all(title, ?) = 1 "
                    "ORDER BY para_id ASC LIMIT ?",
                    [joined, fetch],
                ).fetchall()
                for r in rows:
                    add(r["book_id"], r["para_id"])
            except Exception:
                pass

    hierarchy = load_hierarchy()
    results = _build_section_rows(candidates[:fetch], hierarchy)
    has_more = len(results) > offset + limit
    page = results[offset:offset + limit]
    out = _paginated_payload(page, limit, offset, has_more) if paginated else page
    _SECTIONS_SEARCH_CACHE.set(cache_key, out)
    return out


def _unknown_book(book_id: str) -> ToolError:
    return ToolError(
        f"Unknown book_id: {book_id}. Use get_books to find the correct book_id."
    )


def tool_get_section(args: dict):
    book_id = str(args.get("book_id") or "").strip()
    para_start = _parse_int(args.get("para_start"), 0)
    if not book_id or para_start <= 0:
        raise ToolError("Missing book_id/para_start")
    cache_key = (book_id, para_start)
    cached = _GET_SECTION_CACHE.get(cache_key)
    if cached is not None:
        return cached

    hierarchy = load_hierarchy()
    with get_db() as conn:
        headings = _get_headings(conn, book_id)
        heading = headings["by_id"].get(para_start)
        if heading is None:
            if not headings["list"] and book_id not in hierarchy:
                raise _unknown_book(book_id)
            raise ToolError(
                f"No section starts at paragraph {para_start} of {book_id}. "
                "Use search_sections or get_headings to find a para_start."
            )
        max_para = _max_para(conn, book_id)
        level, para_end = _heading_span(headings, para_start, max_para)
        chain, _ids = _chain_for(headings, para_start)
        path = f"{book_id}/" + "/".join(chain) if chain else f"{book_id}/{heading[1]}"
        title = heading[1]
        parent_para = heading[3]

        children_headings = [
            h for h in headings["list"] if h[3] == para_start
        ]

    summaries, descriptions = _batch_section_meta(
        book_id, [para_start] + [h[0] for h in children_headings]
    )
    meta_s = summaries.get(para_start, {})
    meta_d = descriptions.get(para_start, {})
    en_titles = _batch_en_titles(
        book_id,
        [para_start] + [h[0] for h in children_headings],
    )

    # Extractive Pāli / English body summary (app parity). Prefer the
    # curated descriptions.summary for the English side when present.
    summary_pali = ""
    summary_en = meta_d.get("summary", "")
    try:
        with get_db() as conn:
            rows = conn.execute(
                "SELECT pali FROM sentences WHERE book_id = ? "
                "AND para_id >= ? AND para_id <= ? "
                "ORDER BY para_id ASC, line_id ASC LIMIT 150",
                (book_id, para_start, para_end),
            ).fetchall()
            parts = []
            total = 0
            for r in rows:
                text = _clean_text(r["pali"])
                if not text:
                    continue
                parts.append(text)
                total += len(text)
                if total >= MAX_SECTION_CHARS:
                    break
            summary_pali = _truncate(" ".join(parts), MAX_SECTION_CHARS)
    except Exception:
        pass
    if not summary_en:
        try:
            tdb = get_translation_db("en")
            if tdb is not None:
                rows = tdb.execute(
                    "SELECT translation FROM sentences WHERE book_id = ? "
                    "AND para_id >= ? AND para_id <= ? "
                    "ORDER BY para_id ASC, line_id ASC LIMIT 150",
                    (book_id, para_start, para_end),
                ).fetchall()
                parts = []
                total = 0
                for r in rows:
                    text = _clean_text(r["translation"])
                    if not text:
                        continue
                    parts.append(text)
                    total += len(text)
                    if total >= MAX_SECTION_CHARS:
                        break
                summary_en = _truncate(" ".join(parts), MAX_SECTION_CHARS)
        except Exception:
            pass

    section = {
        "book_id": book_id,
        "para_start": para_start,
        "para_end": para_end,
        "level": level,
        "parent_para": parent_para,
        "title": title,
        "title_en": meta_s.get("title") or en_titles.get(para_start, ""),
        "sutta_title": meta_s.get("sutta_title", ""),
        "vagga_title": meta_s.get("vagga_title", ""),
        "path": path,
        "summary": summary_pali,
        "summary_en": summary_en,
        "description": meta_d.get("description", ""),
        "word_count": len(summary_pali.split()) if summary_pali else 0,
        "url": _reader_url(book_id, para_start),
    }

    children = []
    for h in children_headings:
        cpid = h[0]
        _lvl, cpe = _heading_span(headings, cpid, max_para)
        child_s = summaries.get(cpid, {})
        child_d = descriptions.get(cpid, {})
        children.append({
            "book_id": book_id,
            "para_start": cpid,
            "para_end": cpe,
            "level": h[2],
            "title": h[1],
            "title_en": child_s.get("title")
            or en_titles.get(cpid)
            or child_d.get("heading_title")
            or "",
        })

    parent = None
    if parent_para > 0:
        ph = headings["by_id"].get(parent_para)
        if ph is not None:
            parent = {"para_start": parent_para, "title": ph[1]}

    data = {"section": section, "children": children, "parent": parent}
    _GET_SECTION_CACHE.set(cache_key, data)
    return data


# ══════════════════════════════════════════════════════════════════════════
# Dictionary tools
# ══════════════════════════════════════════════════════════════════════════

def _search_dpd(term: str) -> list[dict]:
    """DPD headword lookup (exact, else prefix candidates)."""
    db = get_dpd_db()
    if db is None:
        return []
    cleanup = "".join(
        ch for ch in term.strip().lower() if ch.isalnum() or ch in "āīūṃṁñṅṇḍṭḷ"
    )
    lookup = cleanup or term.strip().lower()
    keys: list[str] = []
    row = db.execute(
        "SELECT lookup_key, headwords FROM dpd_lookup WHERE lookup_key = ?",
        (lookup,),
    ).fetchone()
    if row is not None:
        keys = [row["lookup_key"]]
    else:
        rows = db.execute(
            "SELECT lookup_key FROM dpd_lookup WHERE lookup_key LIKE ? "
            "ORDER BY length(lookup_key), lookup_key LIMIT 5",
            (like_escape(lookup) + "%",),
        ).fetchall()
        keys = [r["lookup_key"] for r in rows]

    lookups: list[dict] = []
    for key in keys:
        row = db.execute(
            "SELECT lookup_key, headwords, deconstructor FROM dpd_lookup "
            "WHERE lookup_key = ?",
            (key,),
        ).fetchone()
        if row is None:
            continue
        try:
            ids = json.loads(row["headwords"] or "[]")
        except (TypeError, ValueError):
            ids = []
        ids = [i for i in ids if isinstance(i, int)]
        headwords: list[dict] = []
        if ids:
            placeholders = ",".join("?" * len(ids))
            hw_rows = db.execute(
                "SELECT id, lemma_1, meaning_html, stem FROM dpd_headwords "
                f"WHERE id IN ({placeholders})",
                ids,
            ).fetchall()
            for hw in hw_rows:
                lemma = re.sub(r"\s+[\d.]+$", "", (hw["lemma_1"] or "")).strip()
                meaning = _html_to_plain(hw["meaning_html"], 300)
                headwords.append({
                    "id": hw["id"],
                    "lemma": lemma or key,
                    "meaning": meaning,
                    "stem": (hw["stem"] or lemma or key),
                })
        entry = {"lookup_key": key, "headwords": headwords}
        if row["deconstructor"]:
            try:
                entry["deconstructor"] = json.loads(row["deconstructor"])
            except (TypeError, ValueError):
                pass
        lookups.append(entry)
    return lookups


def _parse_occurrence_opts(args: dict, default_limit: int):
    include_raw = args.get("include_occurrences", True)
    if isinstance(include_raw, str):
        include = include_raw.strip().lower() not in ("0", "false", "no", "off", "")
    else:
        include = bool(include_raw)
    try:
        limit = int(args.get("occurrence_limit", default_limit))
    except (TypeError, ValueError):
        limit = default_limit
    if limit < 0:
        limit = default_limit
    limit = min(limit, MAX_OCCURRENCES)
    try:
        offset = int(args.get("occurrence_offset", 0))
    except (TypeError, ValueError):
        offset = 0
    offset = max(0, offset)
    if limit == 0:
        include = False
    return include, limit, offset


def _dictionary_core(
    term: str,
    occurrence_limit: int = DEFAULT_OCCURRENCES,
    occurrence_offset: int = 0,
    include_occurrences: bool = True,
) -> dict:
    result: dict = {
        "term": term,
        "lookups": [],
        "canon_occurrences": [],
        "occurrence_limit": occurrence_limit if include_occurrences else 0,
        "occurrence_offset": occurrence_offset if include_occurrences else 0,
        "occurrence_has_more": False,
    }
    try:
        result["lookups"] = _search_dpd(term)
    except Exception as exc:
        result["dpd_error"] = f"DPD lookup failed ({type(exc).__name__})"

    # Canon occurrences from pali_definition (same prefix rule as the web
    # dictionary's "In the texts" source).
    if not include_occurrences or occurrence_limit <= 0:
        return result
    try:
        prefixes: list[str] = []
        for candidate in (term, normalize_pali(term)):
            prefix = _definition_prefix(candidate)
            if prefix and prefix not in prefixes:
                prefixes.append(prefix)
        if prefixes:
            glob_clauses = " OR ".join(["pd.word GLOB ?"] * len(prefixes))
            glob_params = [p + "*" for p in prefixes]
            exact_terms = list(
                dict.fromkeys([term.strip().lower(), normalize_pali(term).strip().lower()])
            )
            exact_placeholders = ",".join("?" * len(exact_terms))
            with get_db() as conn:
                raw_rows = conn.execute(
                    f"""
                    SELECT pd.book_id, pd.para_id, pd.line_id, pd.word,
                           pd.plain, pd.ending, s.pali
                    FROM pali_definition pd
                    JOIN sentences s
                      ON s.book_id = pd.book_id
                     AND s.para_id = pd.para_id
                     AND s.line_id = pd.line_id
                    WHERE ({glob_clauses})
                    ORDER BY
                      CASE WHEN LOWER(pd.word) IN ({exact_placeholders})
                           THEN 0 ELSE 1 END,
                      length(pd.word), pd.word,
                      pd.book_id, pd.para_id, pd.line_id
                    LIMIT ? OFFSET ?
                    """,
                    [
                        *glob_params,
                        *exact_terms,
                        occurrence_limit + 1,
                        occurrence_offset,
                    ],
                ).fetchall()
                hierarchy = load_hierarchy()
                tdb = get_translation_db("en")

            result["occurrence_has_more"] = len(raw_rows) > occurrence_limit
            rows = raw_rows[:occurrence_limit]

            # Batch-fetch translations and line context in two queries
            # instead of 2 queries per occurrence (was 30 queries per term).
            keys = [
                (r["book_id"], int(r["para_id"]), int(r["line_id"]))
                for r in rows
            ]
            trans_map: dict[tuple[str, int, int], str] = {}
            if tdb is not None and keys:
                try:
                    occ_conds = " OR ".join(
                        ["(book_id = ? AND para_id = ? AND line_id = ?)"]
                        * len(keys)
                    )
                    occ_params = [v for k in keys for v in k]
                    trs = tdb.execute(
                        "SELECT book_id, para_id, line_id, translation "
                        f"FROM sentences WHERE {occ_conds}",
                        occ_params,
                    ).fetchall()
                    for tr in trs:
                        trans_map[(
                            tr["book_id"], int(tr["para_id"]), int(tr["line_id"])
                        )] = _clean_text(tr["translation"])
                except Exception:
                    pass
            ctx_map: dict[tuple[str, int, int], dict[int, str]] = {}
            if keys:
                try:
                    ctx_conds = " OR ".join(
                        ["(book_id = ? AND para_id = ? "
                          "AND line_id BETWEEN ? AND ?)"] * len(keys)
                    )
                    ctx_params: list = []
                    for bid, pid, lid in keys:
                        ctx_params.extend([bid, pid, lid - 1, lid + 1])
                    with get_db() as conn:
                        ctx_rows = conn.execute(
                            "SELECT book_id, para_id, line_id, pali "
                            f"FROM sentences WHERE {ctx_conds} "
                            "ORDER BY book_id, para_id, line_id",
                            ctx_params,
                        ).fetchall()
                        for cr in ctx_rows:
                            text = _clean_text(cr["pali"])
                            if text:
                                ctx_map.setdefault(
                                    (cr["book_id"], int(cr["para_id"]),
                                     int(cr["line_id"])),
                                    {},
                                )[int(cr["line_id"])] = text
                except Exception:
                    ctx_map = {}

            occurrences: list[dict] = []
            for r in rows:
                bid = r["book_id"]
                pid = int(r["para_id"])
                lid = int(r["line_id"])
                translation = trans_map.get((bid, pid, lid), "")
                context: list[str] = []
                for offset in (-1, 0, 1):
                    line = ctx_map.get((bid, pid, lid + offset), {}).get(lid + offset)
                    if line:
                        context.append(line)
                if not context:
                    context = [_clean_text(r["pali"])]

                occurrences.append({
                    "word": r["word"],
                    "plain": r["plain"],
                    "ending": r["ending"],
                    "book_id": bid,
                    "book_name": hierarchy.get(bid, {}).get("book_name", bid),
                    "para_id": pid,
                    "line_id": lid,
                    "pali": _clean_text(r["pali"]),
                    "translation": translation,
                    "context": context,
                    "url": _reader_url(bid, pid),
                })
            result["canon_occurrences"] = occurrences
    except Exception:
        pass
    return result


def _get_dictionary_entry(
    term: str,
    include_occurrences: bool,
    occurrence_limit: int,
    occurrence_offset: int,
) -> dict:
    cache_key = (
        term.lower(),
        include_occurrences,
        occurrence_limit,
        occurrence_offset,
    )
    cached = _DICT_CACHE.get(cache_key)
    if cached is not None:
        return cached
    data = _dictionary_core(
        term,
        occurrence_limit=occurrence_limit,
        occurrence_offset=occurrence_offset,
        include_occurrences=include_occurrences,
    )
    _DICT_CACHE.set(cache_key, data)
    return data


def tool_get_dictionary(args: dict):
    term = str(args.get("term") or "").strip()
    if not term:
        raise ToolError("Empty term")
    include, limit, offset = _parse_occurrence_opts(args, DEFAULT_OCCURRENCES)
    return _get_dictionary_entry(term, include, limit, offset)


def tool_get_dictionary_batch(args: dict):
    terms = [
        str(t).strip()
        for t in (args.get("terms") or [])
        if str(t).strip()
    ][:MAX_BATCH_TERMS]
    if not terms:
        raise ToolError("No terms provided")
    include, limit, offset = _parse_occurrence_opts(
        args, DEFAULT_BATCH_OCCURRENCES
    )
    entries: list[dict] = []
    for term in terms:
        data = _get_dictionary_entry(term, include, limit, offset)
        item = dict(data)
        item["term"] = term
        entries.append(item)
    return entries


# ══════════════════════════════════════════════════════════════════════════
# Book / heading / paragraph tools
# ══════════════════════════════════════════════════════════════════════════

def tool_get_headings(args: dict):
    book_id = str(args.get("book_id") or "").strip()
    if not book_id:
        raise ToolError("Missing book_id")
    book_id = book_id.replace("_chunks", "")
    hierarchy = load_hierarchy()
    paginated = args.get("limit") is not None or args.get("offset") is not None
    try:
        limit = int(args.get("limit")) if args.get("limit") is not None else 200
    except (TypeError, ValueError):
        limit = 200
    limit = max(1, min(5000, limit))
    try:
        offset = int(args.get("offset")) if args.get("offset") is not None else 0
    except (TypeError, ValueError):
        offset = 0
    offset = max(0, offset)

    with get_db() as conn:
        headings = _get_headings(conn, book_id)
    total = len(headings["list"])
    if not total and book_id not in hierarchy:
        raise _unknown_book(book_id)
    items = headings["list"][offset:offset + limit] if paginated else headings["list"]
    rows = []
    for h in items:
        pid, title, level, parent, sc_id = h
        item = {
            "para_id": pid,
            "title": title,
            "level": level,
            "parent": parent,
        }
        if sc_id:
            item["sutta_code"] = sc_id
        rows.append(item)
    result = {
        "book": {
            "book_id": book_id,
            "book_name": hierarchy.get(book_id, {}).get("book_name", book_id),
        },
        "headings": rows,
    }
    if paginated:
        result.update({
            "total": total,
            "limit": limit,
            "offset": offset,
            "has_more": offset + len(rows) < total,
        })
    return result


def _match_category_filter(meta: dict, raw: str) -> bool:
    raw = raw.strip().lower()
    if not raw:
        return True
    target = _CATEGORY_ALIASES.get(raw)
    if target is None:
        target = ("category", normalize_pali(raw).lower())
    kind, wanted = target
    if kind == "nikaya":
        hay = normalize_pali(meta.get("nikaya") or "").lower()
        return wanted in hay
    hay = normalize_pali(meta.get("category") or "").lower()
    return hay == wanted


def _match_nikaya_filter(bid: str, meta: dict, raw: str) -> bool:
    norm = normalize_pali(raw.strip()).lower()
    if not norm:
        return True
    prefix = _NIKAYA_ALIASES.get(norm, norm)
    if bid.lower().startswith(prefix):
        return True
    hay = normalize_pali(
        f"{meta.get('nikaya') or ''} {meta.get('sub_nikaya') or ''}"
    ).lower()
    return bool(norm and norm in hay)


def tool_get_books(args: dict):
    paginated = any(
        args.get(k) is not None
        for k in ("limit", "offset", "category", "nikaya")
    )
    try:
        limit = int(args.get("limit")) if args.get("limit") is not None else 200
    except (TypeError, ValueError):
        limit = 200
    limit = max(1, min(200, limit))
    try:
        offset = int(args.get("offset")) if args.get("offset") is not None else 0
    except (TypeError, ValueError):
        offset = 0
    offset = max(0, offset)
    category = (args.get("category") or "").strip().lower()
    nikaya = (args.get("nikaya") or "").strip().lower()

    hierarchy = load_hierarchy()
    filtered: list[dict] = []
    for bid, meta in hierarchy.items():
        if category and not _match_category_filter(meta, category):
            continue
        if nikaya and not _match_nikaya_filter(bid, meta, nikaya):
            continue
        filtered.append({
            "book_id": bid,
            "book_name": meta.get("book_name") or "",
            "category": meta.get("category") or "",
            "nikaya": meta.get("nikaya") or "",
            "sub_nikaya": meta.get("sub_nikaya") or "",
            "has_mula": bool(meta.get("mula_ref")),
            "has_attha": bool(meta.get("attha_ref")),
            "has_tika": bool(meta.get("tika_ref")),
            "url": f"{seo.site_base()}/en/book/{bid}",
        })
    total = len(filtered)
    if not paginated:
        return filtered
    page = filtered[offset:offset + limit]
    return {
        "books": page,
        "total": total,
        "limit": limit,
        "offset": offset,
        "has_more": offset + len(page) < total,
    }


def tool_get_paragraph_content(args: dict):
    book_id = str(args.get("book_id") or "").strip()
    para_start = _parse_int(args.get("para_start"), 0)
    para_end = _parse_int(args.get("para_end"), para_start)
    if not book_id:
        raise ToolError("Missing book_id")
    if para_start <= 0:
        raise ToolError("Missing para_start")
    if para_end < para_start:
        para_end = para_start
    requested_end = para_end
    if para_end - para_start >= MAX_SPAN:
        para_end = para_start + MAX_SPAN - 1

    hierarchy = load_hierarchy()
    book_name = hierarchy.get(book_id, {}).get("book_name", book_id)

    with get_db() as conn:
        rows = conn.execute(
            "SELECT para_id, line_id, pali FROM sentences "
            "WHERE book_id = ? AND para_id >= ? AND para_id <= ? "
            "ORDER BY para_id ASC, line_id ASC",
            (book_id, para_start, para_end),
        ).fetchall()
    if not rows and book_id not in hierarchy:
        raise _unknown_book(book_id)

    trans: dict[tuple[int, int], str] = {}
    tdb = get_translation_db("en")
    if tdb is not None:
        try:
            trows = tdb.execute(
                "SELECT para_id, line_id, translation FROM sentences "
                "WHERE book_id = ? AND para_id >= ? AND para_id <= ? "
                "ORDER BY para_id ASC, line_id ASC",
                (book_id, para_start, para_end),
            ).fetchall()
            for tr in trows:
                text = _clean_text(tr["translation"])
                if text:
                    trans[(int(tr["para_id"]), int(tr["line_id"]))] = text
        except Exception:
            pass

    grouped: dict[int, list[dict]] = {}
    for r in rows:
        pid = int(r["para_id"])
        lid = int(r["line_id"])
        grouped.setdefault(pid, []).append({
            "line_id": lid,
            "pali": _clean_text(r["pali"]),
            "translation": trans.get((pid, lid), ""),
        })

    paragraphs = []
    for pid in sorted(grouped):
        lines = grouped[pid]
        pali_join = " ".join(l["pali"] for l in lines if l["pali"])
        trans_join = " ".join(
            l["translation"] for l in lines if l["translation"]
        )
        paragraphs.append({
            "para_id": pid,
            "lines": lines,
            "full_text": pali_join,
            "full_text_en": trans_join,
        })

    result = {
        "book_id": book_id,
        "book_name": book_name,
        "para_start": para_start,
        "para_end": para_end,
        "paragraphs": paragraphs,
        "url": _reader_url(book_id, para_start),
    }
    if para_end < requested_end:
        result["has_more"] = True
        result["next_para_start"] = para_end + 1
        result["note"] = (
            f"Returned paragraphs {para_start}–{para_end} (max {MAX_SPAN} per "
            f"call). Call again with para_start={para_end + 1} for more."
        )
    return result


def tool_get_paragraph_content_batch(args: dict):
    ranges = args.get("ranges") or []
    if not isinstance(ranges, list) or not ranges:
        raise ToolError("No ranges provided")
    ranges = ranges[:MAX_BATCH_RANGES]
    contents = []
    for rng in ranges:
        if not isinstance(rng, dict):
            continue
        try:
            content = tool_get_paragraph_content({
                "book_id": rng.get("book_id"),
                "para_start": rng.get("para_start"),
                "para_end": rng.get("para_end"),
            })
        except ToolError as exc:
            # Report the bad range; the other ranges are still returned.
            content = {"error": str(exc)}
        contents.append({
            "book_id": rng.get("book_id"),
            "para_start": rng.get("para_start"),
            "para_end": rng.get("para_end"),
            "content": content,
        })
    return contents


# ══════════════════════════════════════════════════════════════════════════
# Commentary tool
# ══════════════════════════════════════════════════════════════════════════

_TYPE_LABELS = {
    "mula": "Mūla",
    "attha": "Aṭṭhakathā",
    "tika": "Ṭīkā",
}


def _find_commentary_heading(conn, book_id: str, section_number: int):
    """Find level-10 heading for a section number (exact, then nearest <=)."""
    row = conn.execute(
        "SELECT h.para_id, h.title, b.book_name FROM headings h "
        "JOIN books b ON b.book_id = h.book_id "
        "WHERE h.book_id = ? AND h.title = ? AND h.level = 10 "
        "ORDER BY h.para_id ASC LIMIT 1",
        (book_id, str(section_number)),
    ).fetchone()
    if row is not None:
        return {
            "para_id": int(row["para_id"]),
            "title": row["title"] or "",
            "book_name": row["book_name"] or book_id,
        }
    rows = conn.execute(
        "SELECT h.para_id, h.title, b.book_name FROM headings h "
        "JOIN books b ON b.book_id = h.book_id "
        "WHERE h.book_id = ? AND h.level = 10 "
        "ORDER BY h.para_id ASC",
        (book_id,),
    ).fetchall()
    best = None
    for r in rows:
        try:
            value = int((r["title"] or "").strip())
        except (TypeError, ValueError):
            continue
        if value <= section_number:
            best = {
                "para_id": int(r["para_id"]),
                "title": r["title"] or "",
                "book_name": r["book_name"] or book_id,
            }
        elif best is not None:
            # Titles are normally ordered ascending; keep scanning a little
            # only if needed, but a larger title means we are past the target.
            continue
    return best


def tool_get_commentaries(args: dict):
    mula_book_id = str(args.get("mula_book_id") or "").strip()
    mula_para_id = _parse_int(args.get("mula_para_id"), 0)
    if not mula_book_id or mula_para_id <= 0:
        raise ToolError("Missing or invalid mula_book_id or mula_para_id")

    hierarchy = load_hierarchy()
    meta = hierarchy.get(mula_book_id)
    if meta is None:
        raise _unknown_book(mula_book_id)

    linked: list[tuple[str, str]] = []
    for key, type_name in (
        ("mula_ref", "mula"),
        ("attha_ref", "attha"),
        ("tika_ref", "tika"),
    ):
        for ref in meta.get(key) or []:
            if ref:
                linked.append((type_name, ref))

    with get_db() as conn:
        vripara = None
        row = conn.execute(
            "SELECT vripara FROM sentences WHERE book_id = ? AND para_id = ? "
            "AND vripara IS NOT NULL AND vripara != '' LIMIT 1",
            (mula_book_id, mula_para_id),
        ).fetchone()
        if row is not None:
            vripara = row["vripara"]

        if not linked:
            related = []
            if vripara:
                rel_rows = conn.execute(
                    "SELECT DISTINCT b.book_id, b.book_name FROM books b "
                    "WHERE b.book_id != ? AND b.book_id IN ("
                    "  SELECT DISTINCT s.book_id FROM sentences s "
                    "  WHERE s.vripara = ?"
                    ") LIMIT 20",
                    (mula_book_id, vripara.strip()),
                ).fetchall()
                for r in rel_rows:
                    related.append({
                        "type": "vripara_match",
                        "type_label": "Related",
                        "book_id": r["book_id"],
                        "book_name": r["book_name"] or r["book_id"],
                        "vripara_match": vripara,
                    })
            return {
                "mula_book_id": mula_book_id,
                "mula_para_id": mula_para_id,
                "vripara": vripara,
                "linked_books": [],
                "commentaries": related,
                "note": (
                    f"Found {len(related)} related book(s) via vripara match: "
                    f"{vripara}"
                    if related
                    else "No linked books or vripara matches found."
                ),
            }

        # Section number = nearest level-10 numeric heading at/before para.
        sec_row = conn.execute(
            "SELECT title FROM headings WHERE book_id = ? AND para_id <= ? "
            "AND level = 10 ORDER BY para_id DESC LIMIT 1",
            (mula_book_id, mula_para_id),
        ).fetchone()
        section_number = None
        if sec_row is not None:
            try:
                section_number = int((sec_row["title"] or "").strip())
            except (TypeError, ValueError):
                section_number = None

        linked_books_out = [
            {"type": type_name, "book_id": ref} for type_name, ref in linked
        ]

        if section_number is None:
            return {
                "mula_book_id": mula_book_id,
                "mula_para_id": mula_para_id,
                "vripara": vripara,
                "linked_books": linked_books_out,
                "commentaries": [],
                "note": (
                    f"Could not determine section number for para {mula_para_id}"
                ),
            }

        commentaries = []
        for type_name, ref_book in linked:
            with get_db() as conn:
                match = _find_commentary_heading(conn, ref_book, section_number)
                if match is not None:
                    ref_headings = _get_headings(conn, ref_book)
                    ref_max_para = _max_para(conn, ref_book)
            if match is None:
                continue
            start_para = match["para_id"]
            _level, section_end = _heading_span(
                ref_headings, start_para, ref_max_para
            )
            # Keep the payload inside AI-client limits: return the opening
            # part of the commentary section. The model can read more with
            # get_paragraph_content using the same book_id.
            end_para = min(section_end, start_para + 7)
            try:
                content = tool_get_paragraph_content({
                    "book_id": ref_book,
                    "para_start": start_para,
                    "para_end": end_para,
                })
            except ToolError:
                content = {}
            entry = {
                "type": type_name,
                "type_label": _TYPE_LABELS.get(type_name, type_name),
                "book_id": ref_book,
                "book_name": match["book_name"],
                "section_title": match["title"],
                "para_id": start_para,
                "section_para_end": section_end,
                "content": content,
            }
            if end_para < section_end:
                entry["note"] = (
                    f"Returned paragraphs {start_para}–{end_para} of this "
                    f"commentary section ({start_para}–{section_end}). Call "
                    f"get_paragraph_content with book_id=\"{ref_book}\" and "
                    "para_start/para_end for more."
                )
            commentaries.append(entry)

    return {
        "mula_book_id": mula_book_id,
        "mula_para_id": mula_para_id,
        "section_number": section_number,
        "vripara": vripara,
        "linked_books": linked_books_out,
        "commentaries": commentaries,
    }


# ══════════════════════════════════════════════════════════════════════════
# Translation correction submission
# ══════════════════════════════════════════════════════════════════════════

def tool_submit_translation_suggestion(args: dict):
    try:
        ip = client_ip()
    except Exception:
        ip = "unknown"
    if not _rate_allow(f"mcp:submit_translation_suggestion:{ip}", 30, 60):
        raise ToolError(
            "Too many translation suggestions from this client; try again later."
        )
    try:
        return translation_suggestions.submit_suggestion(
            lang=args.get("lang") or "en",
            book_id=args.get("book_id"),
            para_id=args.get("para_id"),
            line_id=args.get("line_id"),
            suggested_translation=args.get("suggested_translation"),
            note=args.get("note") or "",
            source="mcp",
        )
    except translation_suggestions.SuggestionError as exc:
        raise ToolError(str(exc)) from None


# ══════════════════════════════════════════════════════════════════════════
# Dispatch
# ══════════════════════════════════════════════════════════════════════════

_HANDLERS = {
    "search_tipitaka": tool_search_tipitaka,
    "search_tipitaka_batch": tool_search_tipitaka_batch,
    "search_by_category": tool_search_by_category,
    "search_sections": tool_search_sections,
    "get_section": tool_get_section,
    "get_dictionary": tool_get_dictionary,
    "get_dictionary_batch": tool_get_dictionary_batch,
    "get_headings": tool_get_headings,
    "get_books": tool_get_books,
    "get_paragraph_content": tool_get_paragraph_content,
    "get_paragraph_content_batch": tool_get_paragraph_content_batch,
    "get_commentaries": tool_get_commentaries,
    "submit_translation_suggestion": tool_submit_translation_suggestion,
}


def run_tool(name: str, args: dict | None):
    """Execute one tool; raises ToolError for invalid input / failures."""
    handler = _HANDLERS.get(name)
    if handler is None:
        raise ToolError(f"Unknown tool: {name}")
    if args is None:
        args = {}
    if not isinstance(args, dict):
        raise ToolError("Tool arguments must be an object")
    return handler(args)


def _json_dumps(payload) -> str:
    return json.dumps(payload, ensure_ascii=False, separators=(",", ":"))


def _find_largest_shrinkable(root) -> dict:
    """Locate the largest list or long string inside a JSON structure."""
    best: dict = {"size": -1, "kind": None, "container": None, "key": None}

    def consider_str(value: str, container, key) -> None:
        if len(value) > best["size"]:
            best.update(
                size=len(value), kind="str", container=container, key=key
            )

    def consider_list(value: list) -> None:
        if value:
            size = len(_json_dumps(value))
            if size > best["size"]:
                best.update(
                    size=size, kind="list", container=value, key=None
                )

    def visit(node) -> None:
        if isinstance(node, dict):
            for key, value in node.items():
                if key == "_truncated":
                    continue
                if isinstance(value, str):
                    consider_str(value, node, key)
                elif isinstance(value, list):
                    consider_list(value)
                    visit(value)
                elif isinstance(value, dict):
                    visit(value)
        elif isinstance(node, list):
            for index, value in enumerate(node):
                if isinstance(value, str):
                    consider_str(value, node, index)
                elif isinstance(value, list):
                    consider_list(value)
                    visit(value)
                elif isinstance(value, dict):
                    visit(value)

    visit(root)
    return best


def _shrink_largest(root) -> int | None:
    """Shrink one list/string in place. Returns dropped item count or None."""
    best = _find_largest_shrinkable(root)
    kind = best["kind"]
    if kind == "list":
        items = best["container"]
        remove = max(1, len(items) // 2)
        start = max(0, len(items) - remove)
        removed = len(items) - start
        del items[start:]
        return removed
    if kind == "str":
        text = best["container"][best["key"]]
        if len(text) <= _MIN_STRING_KEEP:
            return None
        keep = max(_MIN_STRING_KEEP, len(text) // 2)
        best["container"][best["key"]] = text[:keep] + "…"
        return 0
    return None


def serialize_result(payload) -> str:
    """Serialize a tool result, keeping JSON valid under the size budget.

    Instead of slicing the JSON string mid-document (which produced invalid
    JSON and silently lost data), oversized results are trimmed structurally:
    whole array items are dropped and long strings shortened, then a
    ``_truncated`` note tells the model to paginate for more.
    """
    text = _json_dumps(payload)
    if len(text) <= MAX_TOOL_CHARS:
        return text

    original_chars = len(text)
    payload = copy.deepcopy(payload)
    root_is_dict = isinstance(payload, dict)
    soft_limit = (
        max(1, MAX_TOOL_CHARS - _TRUNCATION_NOTE_RESERVE)
        if root_is_dict
        else MAX_TOOL_CHARS
    )
    dropped = 0
    guard = 0
    while len(_json_dumps(payload)) > soft_limit and guard < 512:
        guard += 1
        removed = _shrink_largest(payload)
        if removed is None:
            break
        dropped += removed

    if root_is_dict:
        payload["_truncated"] = {
            "dropped_items": dropped,
            "original_chars": original_chars,
            "note": (
                "Result was trimmed to fit the MCP size budget; JSON is still "
                "valid. Re-call with a smaller limit or use offset/para_start "
                "pagination for more."
            ),
        }

    guard = 0
    while len(_json_dumps(payload)) > MAX_TOOL_CHARS and guard < 512:
        guard += 1
        removed = _shrink_largest(payload)
        if removed is None:
            break
        dropped += removed

    text = _json_dumps(payload)
    if len(text) <= MAX_TOOL_CHARS:
        return text
    return _json_dumps({
        "_truncated": True,
        "original_chars": original_chars,
        "note": (
            "Result exceeded the MCP size budget and could not be trimmed; "
            "re-call with a smaller limit or paginate with offset."
        ),
    })
