# app/services/jump.py
"""Quick-jump resolver behind the search palette (/api/jump).

One query, three kinds of answer, best first:

  refs      "mn 10", "SN 56.11", "dhp 183"  → the exact sutta / verse
            "d i 47", "pts dhp 12", "vri mn 1.56"  → a printed page
  books     "mulapannasa", "dhammapada-a"   → books by Pāli, English or
                                              localized name, or book id
  headings  "satipatthana"                  → suttas / chapters by title

References come from headings.sc_id (SuttaCentral ids, stored on the mūla
headings). The column is optional: an older database simply yields no refs.
"""
import bisect
import re
import sqlite3
import threading
import time

from ..utils import seo
from ..utils.db import get_db
from ..utils.slugs import section_slug
from ..utils.text import normalize_pali
from . import book_names as book_names_svc
from .books import load_hierarchy

_TTL = 3600  # headings change only when the database is rebuilt
_cache = {"at": 0.0, "headings": None, "refs": None, "verses": None}
_lock = threading.Lock()

# What people type → the prefix used in headings.sc_id.
_PREFIXES = {
    "d": "dn", "dn": "dn", "digha": "dn",
    "m": "mn", "mn": "mn", "majjhima": "mn",
    "s": "sn", "sn": "sn", "samyutta": "sn",
    "a": "an", "an": "an", "anguttara": "an",
    "kp": "kp", "khp": "kp", "khuddakapatha": "kp",
    "dhp": "dhp", "dhammapada": "dhp",
    "ud": "ud", "udana": "ud",
    "it": "iti", "iti": "iti", "itivuttaka": "iti",
    "snp": "snp", "suttanipata": "snp",
    "vv": "vv", "pv": "pv",
    "th": "thag", "thag": "thag", "theragatha": "thag",
    "thi": "thig", "thig": "thig", "therigatha": "thig",
    "ja": "ja", "jataka": "ja", "cp": "cp",
    "mil": "mil", "milindapanha": "mil",
}
# A bare nikāya abbreviation lists that nikāya's books.
_NIKAYA_BOOKS = {"dn": "digha", "mn": "majjhima", "sn": "samyutta",
                 "an": "anguttara", "kn": "khuddaka"}
_REF_RE = re.compile(r"^([a-z]+)[\s.]*(\d+(?:[.:]\d+)*)(?:-\d+)?$")
_RANGE_RE = re.compile(r"^(.*?)(\d+)-(\d+)$")
_LAYER_ORDER = {"Mūla": 0, "Aṭṭhakathā": 1, "Ṭīkā": 2}


def _norm(text) -> str:
    return normalize_pali(str(text or "")).lower().strip()


def _load():
    """(headings, refs, verses), cached in-process.

    headings — [(book_id, para_id, level, title, normalized title, sc_id)]
    refs     — {sc_id: index of its first (outermost) heading}
    verses   — {number: para_id} of the Dhammapada verses
    """
    with _lock:
        if _cache["headings"] is not None and time.monotonic() - _cache["at"] < _TTL:
            return _cache["headings"], _cache["refs"], _cache["verses"]

    order = {bid: h["id"] for bid, h in load_hierarchy().items()}
    with get_db() as conn:
        try:
            rows = conn.execute(
                "SELECT book_id, para_id, level, title, sc_id FROM headings WHERE level < 10"
            ).fetchall()
            has_ref = True
        except sqlite3.OperationalError:  # database without sc_id
            rows = conn.execute(
                "SELECT book_id, para_id, level, title FROM headings WHERE level < 10"
            ).fetchall()
            has_ref = False
        verses = {
            r["title"]: r["para_id"]
            for r in conn.execute(
                "SELECT title, para_id FROM headings WHERE book_id = 'Dhp' AND level = 10"
            )
        }

    headings = [
        (r["book_id"], r["para_id"], r["level"] or 0, r["title"],
         _norm(r["title"]), (r["sc_id"] if has_ref else "") or "")
        for r in rows if r["title"]
    ]
    headings.sort(key=lambda h: (order.get(h[0], 99999), h[1]))
    refs = {}
    for i, h in enumerate(headings):
        if h[5]:
            refs.setdefault(h[5], i)

    with _lock:
        _cache.update(at=time.monotonic(), headings=headings, refs=refs, verses=verses)
    return headings, refs, verses


def ref_label(sc_id: str) -> str:
    """'mn10' → 'MN 10', 'snp1.8' → 'Snp 1.8'; '' for non-sutta ids."""
    m = re.match(r"^([a-z]+)(\d[\d.\-]*)$", sc_id or "")
    if not m or m.group(1) not in _PREFIXES.values():
        return ""
    prefix = m.group(1)
    prefix = prefix.upper() if prefix in ("dn", "mn", "sn", "an") else prefix.capitalize()
    return f"{prefix} {m.group(2)}"


def _resolve_ref(query, headings, refs, verses):
    """(heading index, exact para_id | None, label) or None."""
    m = _REF_RE.match(query)
    if not m or m.group(1) not in _PREFIXES:
        return None
    prefix, number = _PREFIXES[m.group(1)], m.group(2).replace(":", ".")
    label = ref_label(prefix + number)
    idx = refs.get(prefix + number)
    if idx is None:
        # Ranges: dhp1-20, an1.1-10, sn56.96-101. A three-part number such as
        # "mn 10.3" also falls back to its sutta.
        head, _, last = number.rpartition(".")
        stem = prefix + (head + "." if head else "")
        for sc_id, i in refs.items():
            r = _RANGE_RE.match(sc_id)
            if r and r.group(1) == stem and int(r.group(2)) <= int(last) <= int(r.group(3)):
                idx = i
                break
        if idx is None and head:
            idx = refs.get(prefix + head)
            label = ref_label(prefix + head)
    if idx is None:
        return None
    return idx, (verses.get(number) if prefix == "dhp" else None), label


# ── Printed pages ──────────────────────────────────────────────────────────
# sentences.<edition>page holds "volume.page" on the line where a page begins
# (volume 0 = the work has a single volume).

_EDITIONS = {"pts": ("PTS", "ptspage"), "vri": ("VRI", "vripage"),
             "myanmar": ("Myanmar", "mypage"), "thai": ("Thai", "thaipage")}
_EDITION_WORDS = {"pts": "pts", "vri": "vri", "thai": "thai", "myanmar": "myanmar",
                  "burmese": "myanmar", "bur": "myanmar", "mya": "myanmar", "my": "myanmar"}
_ROMAN = ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"]
_SEP = r"[\s.,-]+"
_PAGE_RE = re.compile(
    rf"^(?:(?P<ed>{'|'.join(_EDITION_WORDS)}){_SEP})?(?P<abbr>[a-z]+(?:-[a-z]+)*)"
    rf"(?:{_SEP}(?P<roman>[ivx]+){_SEP}(?P<p1>\d+)"
    rf"|{_SEP}(?P<vol>\d+)[.:](?P<p2>\d+)"
    rf"|{_SEP}(?P<pp>pp?[\s.]+)?(?P<p3>\d+))"
    r"(?:\s*[-–]\s*\d+|\s*ff?\.?)?$")
# What people type → the abbreviation in the book ids.
_ABBR = {"dn": "d", "digha": "d", "mn": "m", "majjhima": "m", "sn": "s", "samyutta": "s",
         "an": "a", "anguttara": "a", "vinaya": "vin", "snp": "sn", "suttanipata": "sn",
         "iti": "it", "kp": "khp", "thag": "th", "thig": "thi", "dhammapada": "dhp",
         "j": "jaa", "ja": "jaa", "jataka": "jaa", "miln": "mil",
         "da": "sv", "dna": "sv", "ma": "ps", "mna": "ps", "sa": "spk", "sna": "spk",
         "aa": "mp", "ana": "mp", "vina": "sp"}


def abbreviation(book_id: str) -> str:
    """'D-i' → 'D', 'Vin-ii-b' → 'Vin', 'Dhp-a' → 'Dhp-a'."""
    return re.sub(r"-[ivx]+(?:-[a-z])?$", "", book_id)


def page_label(edition: str, book_id: str, page: str) -> str:
    """('pts', 'D-i', '1.47') → 'PTS D i 47'; a single volume has no numeral."""
    volume, _, number = str(page).partition(".")
    numeral = _ROMAN[int(volume)] if volume.isdigit() and int(volume) < len(_ROMAN) else volume
    return " ".join(x for x in (_EDITIONS[edition][0], abbreviation(book_id), numeral,
                                number.lstrip("0")) if x)


def _resolve_page(query, hierarchy):
    """[(book_id, para_id, line_id, label)] for a page reference.

    Only a Roman volume, an edition name or "p." makes a number a page: "mn 10"
    and "sn 56.11" are suttas.
    """
    m = _PAGE_RE.match(query)
    if not m or not (m["ed"] or m["roman"] or m["pp"]):
        return []
    abbr = m["abbr"].replace("-", "")
    abbr = _ABBR.get(abbr, abbr)
    volume = None
    if m["roman"]:
        if m["roman"] not in _ROMAN:
            return []
        volume = _ROMAN.index(m["roman"])
    elif m["vol"]:
        volume = int(m["vol"])
    page = int(m["p1"] or m["p2"] or m["p3"])
    books = [b for b in hierarchy if _norm(abbreviation(b)).replace("-", "") == abbr]
    editions = [_EDITION_WORDS[m["ed"]]] if m["ed"] else list(_EDITIONS)

    out = []
    with get_db() as conn:
        for edition in editions:
            hits = []
            column = _EDITIONS[edition][1]
            for bid in books:
                best = None
                for r in conn.execute(
                    f"SELECT para_id, line_id, {column} AS page FROM sentences "
                    f"WHERE book_id = ? AND {column} <> ''", (bid,)):
                    v, _, n = r["page"].partition(".")
                    if not (v.isdigit() and n.isdigit()):
                        continue
                    # A page break can be missing: then the page before it.
                    if (volume is None or int(v) == volume) and page - 2 <= int(n) <= page \
                            and (best is None or int(n) > best[0]):
                        best = (int(n), r["para_id"], r["line_id"], r["page"])
                if best:
                    hits.append((page - best[0], bid, *best[1:3],
                                page_label(edition, bid, best[3])))
            out += [h for h in hits if h[0] == 0] or hits
    return [o[1:] for o in out][:8]


def resolve(query: str, lang: str = "en", limit: int = 12) -> dict:
    q = " ".join(_norm(query).split())
    out = {"refs": [], "books": [], "headings": []}
    if not q:
        return out
    headings, refs, verses = _load()
    hierarchy = load_hierarchy()
    names = book_names_svc.localized_book_names(lang) if lang else {}

    def book_label(bid):
        return book_names_svc.library_name(bid, hierarchy.get(bid, {}), names)

    def heading_row(h, para=None, label=None):
        info = hierarchy.get(h[0], {})
        return {
            "book_id": h[0],
            "book_name": book_label(h[0]),
            "category": info.get("category") or "",
            "nikaya": info.get("sub_nikaya") or info.get("nikaya") or "",
            "para_id": para or h[1],
            "title": h[3],
            "slug": section_slug(h[3], h[1]),
            "ref": label or ref_label(h[5]),
        }

    hit = _resolve_ref(q, headings, refs, verses)
    if hit:
        idx, para, label = hit
        out["refs"].append(heading_row(headings[idx], para, label))
    pages = _resolve_page(q, hierarchy)
    if pages:
        starts = {}
        for i, h in enumerate(headings):
            starts.setdefault(h[0], []).append((h[1], i))
        for bid, para, line, label in pages:
            i = bisect.bisect_right(starts[bid], (para, len(headings))) - 1
            row = heading_row(headings[starts[bid][max(i, 0)][1]], para, label)
            out["refs"].append({**row, "line_id": line})
        return out

    nikaya_only = q in _NIKAYA_BOOKS
    q = _NIKAYA_BOOKS.get(q, q)
    words = q.split()

    # ── Books: the id counts too, so "dn" / "vin" / "dhp-a" work ────────
    scored = []
    for bid, info in hierarchy.items():
        name = _norm(info["book_name"])
        label = _norm(names.get(bid))
        english = _norm(seo.english_book_name(bid))
        bid_n = _norm(bid)
        hay = " ".join((name, label, english, bid_n, _norm(info.get("sub_nikaya"))))
        if not all(w in hay for w in words):
            continue
        if q in (bid_n, name, label, english):
            rank = 0
        elif any(s.startswith(q) for s in (name, label, english, bid_n) if s):
            rank = 1
        else:
            rank = 2
        scored.append((rank, _LAYER_ORDER.get(info["category"], 3), info["id"], bid))
    scored.sort()
    for *_, bid in scored[:limit]:
        info = hierarchy[bid]
        out["books"].append({
            "book_id": bid,
            "book_name": book_label(bid),
            "category": info["category"] or "",
            "nikaya": info.get("sub_nikaya") or info.get("nikaya") or "",
        })

    if nikaya_only:
        return out

    # ── Headings: whole-title, then word-start, then anywhere; mūla first ─
    found = []
    for i, h in enumerate(headings):
        title = h[4]
        if h[2] == 1 or not all(w in title for w in words):
            continue  # level 1 is the book itself, listed above
        bare = re.sub(r"^[\d\s().-]+", "", title)
        rank = 0 if bare.startswith(q) else 1 if f" {words[0]}" in f" {bare}" else 2
        layer = _LAYER_ORDER.get(hierarchy.get(h[0], {}).get("category"), 3)
        found.append((rank, layer, h[2], i))
    found.sort()
    out["headings"] = [heading_row(headings[i]) for *_, i in found[:limit]]
    return out


def section_info(pairs) -> dict:
    """{(book_id, para_id): {'title', 'ref'}} of the enclosing section."""
    headings, _, _ = _load()
    wanted = {bid for bid, _ in pairs}
    by_book = {}
    for h in headings:
        if h[0] in wanted:
            by_book.setdefault(h[0], []).append(h)
    out = {}
    for bid, pid in pairs:
        rows = by_book.get(bid) or []
        i = bisect.bisect_right([h[1] for h in rows], pid) - 1
        if i >= 0:
            out[(bid, pid)] = {"title": rows[i][3], "ref": ref_label(rows[i][5])}
    return out
