# app/services/parallel.py
"""Mūla ↔ Aṭṭhakathā ↔ Ṭīkā: where the same passage is in the related books.

The editions share paragraph numbers: level-10 headings, titled "5" or "1.12".
A commentary passage carries the number of the text it explains, so the number
is the key. Three things need care:

  - a commentary passage can cover several numbers but only carries the first;
    its text then opens with the range ("32-33.");
  - a commentary skips numbers it says nothing about → the nearest earlier
    passage is returned, marked ``exact: False`` so the reader can be told;
  - in a few books the numbers restart per chapter → the word links
    (book_links) decide between the candidates, then the position in the book;
  - a book may be explained by several volumes → one target per volume, and
    none where the volume does not cover the number.
"""
import bisect
import re
import sqlite3
from collections import Counter, defaultdict

from ..config import Config
from ..utils.db import get_translation_db
from ..utils.slugs import section_slug
from ..utils.text import markdown_to_html
from . import jump
from .books import load_hierarchy

LAYERS = (("mula", "mula_ref"), ("attha", "attha_ref"), ("tika", "tika_ref"))
PAGE_COLUMNS = (("pts", "ptspage"), ("vri", "vripage"),
                ("myanmar", "mypage"), ("thai", "thaipage"))
CHUNK = 20            # paragraphs the panel loads at a time
LINES = 1000          # a place in a book as one number: para_id * LINES + line_id
_END = 999999999


def _key(number):
    """'5' → (5,), '1.12' → (1, 12); None when it is not a number."""
    parts = str(number or "").split(".")
    return tuple(int(p) for p in parts) if all(p.isdigit() for p in parts) else None


def _headings(conn, book_id):
    """(numbered, titled): [(para_id, title)] of level 10 / of the real headings."""
    numbered, titled = [], []
    for r in conn.execute(
        "SELECT para_id, level, title FROM headings WHERE book_id = ? ORDER BY para_id, level",
        (book_id,),
    ):
        if r["title"]:
            (numbered if r["level"] == 10 else titled).append((r["para_id"], r["title"]))
    return numbered, titled


def section_end(conn, book_id, para_id):
    """First paragraph after the section that a book page opens at para_id."""
    return conn.execute(
        "SELECT MIN(para_id) FROM headings WHERE book_id = ? AND para_id > ? AND level <= 6",
        (book_id, para_id),
    ).fetchone()[0] or _END


def _slug_at(titled, para_id):
    i = bisect.bisect_right([p for p, _ in titled], para_id) - 1
    return section_slug(titled[i][1], titled[i][0]) if i >= 0 else ""


def _span(conn, book_id, para_id, number):
    """'32' → '32-33' when the passage says that it covers a range."""
    row = conn.execute("SELECT pali FROM sentences WHERE book_id = ? AND para_id = ? "
                       "ORDER BY line_id LIMIT 1", (book_id, para_id)).fetchone()
    m = re.match(r"\W*(\d+)\s*[-–]\s*(\d+)\s*\.", (row and row["pali"]) or "")
    return f"{m[1]}-{m[2]}" if m and m[1] == number and int(m[2]) > int(m[1]) else number


class _Target:
    """The numbered paragraphs of one related book."""

    def __init__(self, conn, src_book, src_numbers, book_id, only_book):
        self.conn, self.src_book, self.book_id = conn, src_book, book_id
        self.only_book = only_book
        self.numbered, self.titled = _headings(conn, book_id)
        self.paras = [p for p, _ in self.numbered]
        self.by_number = defaultdict(list)
        for p, t in self.numbered:
            self.by_number[t].append(p)
        self.src_numbers = src_numbers
        self.keys = sorted({k for k in map(_key, self.by_number) if k})
        # Numbers that restart cannot be ordered, so "nearest" means nothing.
        self.ordered = (len(self.numbered) < 1.05 * max(1, len(self.by_number))
                        and len(src_numbers) < 1.05 * max(1, len({t for _, t in src_numbers})))

    def find(self, src_index):
        """(para_id, number, exact) or None."""
        para, number = self.src_numbers[src_index]
        found = self.by_number.get(number)
        if found:
            return (found[0] if len(found) == 1
                    else self._choose(src_index, para, number, found)), number, True
        key = _key(number)
        if not (key and self.ordered and self.keys):
            return None
        if key > self.keys[-1] and not self.only_book:
            return None  # another volume explains it
        i = bisect.bisect_left(self.keys, key) - 1
        if i < 0 or len(self.keys[i]) != len(key) or self.keys[i][:-1] != key[:-1]:
            return None
        near = ".".join(map(str, self.keys[i]))
        if near not in self.by_number:
            return None
        near_para = self.by_number[near][0]
        span = _span(self.conn, self.book_id, near_para, near)
        covered = len(key) == 1 and span != near and key[0] <= int(span.split("-")[1])
        return near_para, span, covered

    def _choose(self, src_index, para, number, found):
        end = (self.src_numbers[src_index + 1][0]
               if src_index + 1 < len(self.src_numbers) else _END)
        votes = Counter()
        # book_links run from the text to its commentaries, never back.
        for sql in (
            "SELECT dst_para FROM book_links WHERE src_book = ? AND src_para >= ? "
            "AND src_para < ? AND dst_book = ?",
            "SELECT src_para FROM book_links WHERE dst_book = ? AND dst_para >= ? "
            "AND dst_para < ? AND src_book = ?",
        ):
            for (dst,) in self.conn.execute(sql, (self.src_book, para, end, self.book_id)):
                i = bisect.bisect_right(self.paras, dst) - 1
                if i >= 0 and self.paras[i] in found:
                    votes[self.paras[i]] += 1
        if votes:
            return votes.most_common(1)[0][0]
        same = [p for p, t in self.src_numbers if t == number]
        if len(same) == len(found):
            return found[same.index(para)]
        at = para / max(1, self.src_numbers[-1][0])
        return min(found, key=lambda p: abs(p / max(1, self.paras[-1]) - at))


def _sutta(conn, book_id, para_id):
    """(reference, title) of the sutta para_id stands in; ('', '') outside one."""
    open_headings = {}
    for r in conn.execute(
        "SELECT level, title, sc_id FROM headings WHERE book_id = ? AND para_id <= ? "
        "AND level < 10 ORDER BY para_id, level", (book_id, para_id)):
        open_headings = {lv: h for lv, h in open_headings.items() if lv < r["level"]}
        open_headings[r["level"]] = r
    for level in sorted(open_headings, reverse=True):
        ref = jump.ref_label(open_headings[level]["sc_id"])
        if ref:
            # Its parts carry the same reference: the name is on the outermost.
            top = min(lv for lv, h in open_headings.items()
                      if h["sc_id"] == open_headings[level]["sc_id"])
            return ref, open_headings[top]["title"]
    return "", ""


def _pages_at(conn, book_id, para_id):
    """The page of every edition that is open when para_id ends."""
    pages = {}
    for name, column in PAGE_COLUMNS:
        row = conn.execute(
            f"SELECT {column} FROM sentences WHERE book_id = ? AND para_id <= ? "
            f"AND {column} <> '' ORDER BY para_id DESC, line_id DESC LIMIT 1",
            (book_id, para_id)).fetchone()
        if row:
            pages[name] = row[0]
    return pages


def section_context(conn, book_id, para_id):
    """What the reader needs to know about the open section, or None.

    {sutta: {ref, title}, abbr, pages, books: [{book_id, layer}],
     items: [{para, number, targets: {book_id: {para, number, exact, slug}}}]}
    """
    info = load_hierarchy().get(book_id)
    if not info:
        return None
    end = section_end(conn, book_id, para_id)
    numbers, _ = _headings(conn, book_id)
    numbers = [n for n in numbers if n[1]]
    starts = [p for p, _ in numbers]
    first = bisect.bisect_left(starts, para_id)
    last = bisect.bisect_left(starts, end)
    # A section can open in the middle of a numbered paragraph.
    if first and (first == last or starts[first] > para_id + 1):
        first -= 1

    books, targets = [], {}
    for layer, field in LAYERS:
        refs = [b for b in info.get(field) or [] if b in load_hierarchy()]
        for bid in refs:
            books.append({"book_id": bid, "layer": layer,
                          "name": load_hierarchy()[bid]["book_name"]})
            targets[bid] = _Target(conn, book_id, numbers, bid, len(refs) == 1)

    items = []
    for i in range(first, last):
        para, number = numbers[i]
        found = {}
        for bid, target in targets.items():
            hit = target.find(i)
            if hit:
                found[bid] = {"para": hit[0], "number": hit[1], "exact": hit[2],
                              "slug": _slug_at(target.titled, hit[0])}
        items.append({"para": max(para, para_id), "number": number, "targets": found})

    ref, title = _sutta(conn, book_id, para_id)
    return {
        "sutta": {"ref": ref, "title": title},
        "abbr": jump.abbreviation(book_id),
        "pages": _pages_at(conn, book_id, para_id),
        "books": books,
        "items": items,
    }


def translations(lang, book_id, start, end):
    """{(para_id, line_id): text} for start <= para_id < end; {} without one."""
    db = get_translation_db(lang) if lang in Config.detect_translations() else None
    if db is None:
        return {}
    try:
        return {(r["para_id"], r["line_id"]): r["translation"] for r in db.execute(
            "SELECT para_id, line_id, translation FROM sentences WHERE book_id = ? "
            "AND para_id >= ? AND para_id < ?", (book_id, start, end)) if r["translation"]}
    except sqlite3.OperationalError:  # a language whose database is still empty
        return {}


def text_chunk(conn, book_id, index, lang=None):
    """Paragraphs index*CHUNK … (index+1)*CHUNK-1 of a book, for the side panel.

    ``marks`` say which passage a paragraph belongs to: one for every heading
    and numbered paragraph here, and first the one still open at the start.
    ``prev`` / ``next`` are the neighbouring chunks that have text, or None.
    """
    if book_id not in load_hierarchy():
        return None
    start, end = index * CHUNK, (index + 1) * CHUNK
    numbered, titled = _headings(conn, book_id)
    number_paras = [p for p, _ in numbered]
    numbers, titles = dict(numbered), dict(titled)
    rows = conn.execute(
        "SELECT para_id, line_id, pali FROM sentences WHERE book_id = ? "
        "AND para_id >= ? AND para_id < ? ORDER BY para_id, line_id",
        (book_id, start, end)).fetchall()
    translated = translations(lang, book_id, start, end)

    breaks = sorted({*titles, *numbers})
    lo, hi = bisect.bisect_right(breaks, start), bisect.bisect_left(breaks, end)
    marks = []
    for para in breaks[max(0, lo - 1):hi]:
        i = bisect.bisect_right(number_paras, para) - 1
        marks.append({"para": para, "numbered": para in numbers,
                      "number": _span(conn, book_id, *numbered[i]) if i >= 0 else "",
                      "slug": _slug_at(titled, para)})

    before = conn.execute("SELECT MAX(para_id) FROM sentences WHERE book_id = ? AND para_id < ?",
                          (book_id, start)).fetchone()[0]
    after = conn.execute("SELECT MIN(para_id) FROM sentences WHERE book_id = ? AND para_id >= ?",
                         (book_id, end)).fetchone()[0]
    return {
        "index": index,
        "prev": None if before is None else before // CHUNK,
        "next": None if after is None else after // CHUNK,
        "marks": marks,
        "lines": [{
            "para": r["para_id"],
            "line": r["line_id"],
            "title": r["para_id"] in titles and r["para_id"] not in numbers,
            "pali": markdown_to_html(r["pali"]) if r["pali"] else "",
            "translation": markdown_to_html(translated.get((r["para_id"], r["line_id"]), "")),
        } for r in rows],
    }


def sync_map(conn, book_a, book_b):
    """Which line of book_b goes with which line of book_a, for scrolling both.

    A flat list a1, b1, a2, b2, … of places (para_id * LINES + line_id) that
    never runs backwards in either book. It is the heaviest such chain through
    the word links (book_links): a commentary explains its text in order, while
    the stray links of common words ("me", "evaṃ") point everywhere. A link
    weighs more the longer its word is and the fewer lines it could mean.
    Paragraph numbers that occur once in both books are added as firm points,
    which also covers books without word links.
    """
    links = [(r[0], r[1], r[2]) for r in conn.execute(
        # The links run from a text to its commentary: look in both directions.
        f"SELECT src_para * {LINES} + src_line, dst_para * {LINES} + dst_line, word "
        "FROM book_links WHERE src_book = ? AND dst_book = ? UNION ALL "
        f"SELECT dst_para * {LINES} + dst_line, src_para * {LINES} + src_line, word "
        "FROM book_links WHERE dst_book = ? AND src_book = ?",
        (book_a, book_b, book_a, book_b))]
    from_a = Counter((a, word) for a, _, word in links)
    from_b = Counter((b, word) for _, b, word in links)
    weight = Counter()
    for a, b, word in links:
        weight[a, b] += min(len(word), 20) / (from_a[a, word] * from_b[b, word])

    places = []
    for book in (book_a, book_b):
        by_number = defaultdict(list)
        for para, number in _headings(conn, book)[0]:
            by_number[number].append(para)
        places.append({n: p[0] for n, p in by_number.items() if len(p) == 1})
    for number, para in places[0].items():
        if number in places[1]:
            weight[para * LINES + 1, places[1][number] * LINES + 1] += 10

    # Heaviest non-decreasing chain; a Fenwick tree keeps the best one that
    # ends at or before each place of book_b.
    points = sorted(weight)
    rank = {b: i for i, b in enumerate(sorted({b for _, b in points}), 1)}
    best = [(0, -1)] * (len(rank) + 1)
    previous = []
    for n, point in enumerate(points):
        i, top = rank[point[1]], (0, -1)
        while i:
            top = max(top, best[i])
            i &= i - 1
        previous.append(top[1])
        chain, i = (top[0] + weight[point], n), rank[point[1]]
        while i < len(best):
            best[i] = max(best[i], chain)
            i += i & -i
    n, chain = max(best)[1], []
    while n >= 0:
        chain.append(points[n])
        n = previous[n]
    return [place for point in reversed(chain) for place in point]
