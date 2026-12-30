# app/services/daily.py
"""Today's passage on the home page.

A hand-picked list of verses that stand on their own; edit VERSES to change
the selection. Everyone sees the same verse on the same (UTC) day, and each
comes round once before any repeats.
"""
import re
from datetime import datetime, timezone
from math import gcd

from ..config import Config
from ..utils.db import get_db
from ..utils.text import markdown_to_html
from .parallel import _headings, _slug_at, translations

# {book_id: verse numbers as printed in the text}
VERSES = {
    "Dhp": [
        1, 2, 5, 19, 20, 21, 23, 24, 25, 27, 28, 33, 35, 36, 40, 42, 43, 47, 49, 50,
        51, 52, 54, 60, 61, 62, 63, 64, 65, 67, 68, 76, 78, 80, 81, 82, 85, 90, 94, 96,
        100, 103, 110, 111, 112, 113, 114, 115, 116, 117, 118, 121, 122, 127, 129, 130,
        133, 145, 146, 151, 152, 157, 158, 159, 160, 163, 165, 166, 168, 172, 173, 174,
        182, 183, 184, 185, 186, 194, 197, 200, 201, 202, 203, 204, 205, 206, 213,
        214, 216, 221, 222, 223, 224, 227, 228, 231, 232, 233, 234, 239, 240, 251,
        252, 258, 260, 261, 270, 273, 276, 277, 278, 279, 280, 282, 290, 304, 313, 314,
        315, 320, 327, 333, 334, 338, 348, 354, 360, 362, 364, 368, 369, 372, 373, 376,
        379, 380, 387, 391, 393, 394, 406],
    "Sn": [145, 147, 148, 149, 150, 151, 262, 263, 264, 265, 266, 267, 268, 269],
}
BOOK_NAMES = {"Dhp": "Dhammapada", "Sn": "Sutta Nipāta"}
_ALL = [(book, n) for book, numbers in VERSES.items() for n in numbers]
_STRIDE = next(s for s in range(61, 200) if gcd(s, len(_ALL)) == 1)


def today() -> int:
    return datetime.now(timezone.utc).toordinal()


def _clean(lines):
    """Without the verse number, [variant readings], translator's notes, and a
    quotation mark that only closes in a later verse."""
    out = []
    for text in lines:
        text = re.sub(r"\s*\[(?:[^\[\]]|\[[^\]]*\])*\]", "", text or "")
        text = re.sub(r"<sup.*?</sup>", "", markdown_to_html(text))
        out.append(re.sub(r"^\s*\d+\s*[.။]\s*", "", text).strip())
    out = [t for t in out if t]
    whole = " ".join(out)
    for opening, closing in (("“", "”"), ("‘‘", "’’")):
        if out and out[0].startswith(opening) and closing not in whole:
            out[0] = out[0][len(opening):]
    return out


def verse(book_id, number, lang):
    """{ref, book_id, para_id, slug, pali: [...], translation: [...], lang} or None."""
    with get_db() as conn:
        numbered, titled = _headings(conn, book_id)
        start = next((p for p, t in numbered if t == str(number)), None)
        if start is None:
            return None
        end = min((p for p, _ in numbered + titled if p > start), default=start + 8)
        rows = [r for r in conn.execute(
            "SELECT para_id, line_id, pali FROM sentences WHERE book_id = ? "
            "AND para_id >= ? AND para_id < ? ORDER BY para_id, line_id",
            (book_id, start, end)) if "niṭṭhit" not in (r["pali"] or "")]
    keys = [(r["para_id"], r["line_id"]) for r in rows]

    for code in dict.fromkeys((lang, Config.DEFAULT_LANG)):
        found = translations(code, book_id, start, end)
        lines = [found[k] for k in keys if (found.get(k) or "").strip()]
        if lines:
            break
    return {
        "ref": f"{BOOK_NAMES[book_id]} {number}",
        "book_id": book_id,
        "para_id": start,
        "slug": _slug_at(titled, start),
        "pali": _clean(r["pali"] for r in rows),
        "translation": _clean(lines),
        "lang": code,
    }


def passage_of_the_day(lang, day=None):
    book_id, number = _ALL[(day or today()) * _STRIDE % len(_ALL)]
    return verse(book_id, number, lang)
