#!/usr/bin/env python3
"""
Standalone script to rebuild FTS5 search indexes in webdata.db.

Usage:
    python3 scripts/rebuild_fts.py [--langs vi,en] [--skip-translations]

This script:
  1. Creates/opens webdata.db in the data/ directory
  2. Drops and recreates paragraphs_fts (Pāli, newline-separated paragraph
     index) and words (autocomplete frequency index)
  3. Reads Pāli text from epitaka.db (read-only, does not modify it)
  4. Reads each translation from epitaka_<lang>.db (read-only) and builds
     one FTS table per language: fts_<lang>_trans (e.g. fts_vi_trans)
  5. Populates the FTS tables for fast full-text search

All FTS tables live in webdata.db so they do NOT bloat epitaka.db
(which is shared with the mobile app) or the epitaka_<lang>.db files.
Search picks the translation table matching the user's selected language.
"""

import argparse
import sqlite3
import os
import re
import unicodedata
from collections import defaultdict
from typing import Dict, List, Optional, Tuple

# ── Paths ──────────────────────────────────────────────────────────────────
SCRIPT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(SCRIPT_DIR, "data")
EPITAKA_DB = os.path.join(DATA_DIR, "epitaka.db")
WEBDATA_DB = os.path.join(DATA_DIR, "webdata.db")


# ── Text helpers ───────────────────────────────────────────────────────────


def strip_diacritics(text: str) -> str:
    if not text:
        return ""
    return "".join(
        c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn"
    )


def clean_pali_for_indexing(text: str) -> str:
    """Clean Pali text: lowercase, remove HTML/markdown markers, normalize spaces."""
    text = text.lower()
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"[\*\[\]\(\)]", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def clean_trans_for_indexing(text: str) -> str:
    """Clean translation text: lowercase, remove HTML/markdown, normalize spaces."""
    if not text:
        return ""
    text = text.lower()
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"[\*\[\]\(\)]", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


_LANG_RE = re.compile(r"^[a-z]{2}$")


def fts_trans_table(lang: str) -> str:
    """FTS table name for a translation language, e.g. fts_vi_trans."""
    if not _LANG_RE.match(lang):
        raise ValueError(f"invalid language code: {lang!r}")
    return f"fts_{lang}_trans"


def discover_translation_dbs() -> Dict[str, str]:
    """Find default translation DBs: epitaka_<lang>.db (fallback _epitaka_<lang>.db).

    Suffixed variants (e.g. epitaka_my_nissaya.db) are alternate versions,
    not the default — skipped, mirroring get_translation_db().
    """
    found: Dict[str, str] = {}
    if not os.path.isdir(DATA_DIR):
        return found
    for fname in sorted(os.listdir(DATA_DIR)):
        m = re.match(r"^epitaka_([a-z]{2})\.db$", fname)
        if not m:
            continue
        found[m.group(1)] = os.path.join(DATA_DIR, fname)
    for fname in sorted(os.listdir(DATA_DIR)):
        m = re.match(r"^_epitaka_([a-z]{2})\.db$", fname)
        if m and m.group(1) not in found:
            found[m.group(1)] = os.path.join(DATA_DIR, fname)
    return found


# ── Database helpers ───────────────────────────────────────────────────────


def open_epitaka_db():
    """Open epitaka.db (read-only)."""
    if not os.path.isfile(EPITAKA_DB):
        print(f"ERROR: epitaka.db not found at {EPITAKA_DB}")
        exit(1)
    conn = sqlite3.connect(EPITAKA_DB)
    conn.row_factory = sqlite3.Row
    return conn


def open_webdata_db():
    """Open webdata.db (creates if not exists)."""
    conn = sqlite3.connect(WEBDATA_DB)
    conn.row_factory = sqlite3.Row
    return conn


# ── FTS table management ───────────────────────────────────────────────────


def drop_fts_tables(
    conn,
    trans_tables: Optional[List[str]] = None,
    skip_pali: bool = False,
):
    """Drop FTS tables from webdata.db (Pāli + given translation tables).

    trans_tables=None drops every fts_*_trans table found; otherwise only
    the listed ones (so --langs vi doesn't wipe the other languages).
    skip_pali=True leaves paragraphs_fts / words untouched.
    """
    tables = []
    if not skip_pali:
        tables += [
            "passages_fts",
            "sentences_fts_v2",
            "sentences_fts",
            "paragraphs_fts",
            "words",
        ]
    if trans_tables is None:
        rows = conn.execute(
            "SELECT name FROM sqlite_master "
            "WHERE type = 'table' AND name LIKE 'fts\\_%\\_trans' ESCAPE '\\'"
        ).fetchall()
        tables += [r[0] for r in rows]
    else:
        tables += list(trans_tables)
    for table in tables:
        print(f"  → Dropping {table}...")
        try:
            conn.execute(f'DROP TABLE IF EXISTS "{table}"')
        except Exception as e:
            print(f"    Warning: {e}")
    conn.commit()


def create_fts_tables(conn):
    """Create FTS tables in webdata.db."""
    print("  → Creating paragraphs_fts (paragraph level, newline-separated lines)...")
    conn.execute("""
        CREATE VIRTUAL TABLE IF NOT EXISTS paragraphs_fts USING fts5(
            book_id              UNINDEXED,
            para_id              UNINDEXED,
            paragraph_text,
            tokenize = 'unicode61 remove_diacritics 2'
        )
    """)

    print("  → Creating words table...")
    conn.execute("""
        CREATE TABLE IF NOT EXISTS words (
            word        TEXT COLLATE NOCASE NOT NULL,
            plain       TEXT COLLATE NOCASE,
            frequency   INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (word)
        )
    """)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_words_plain ON words (plain)")
    conn.commit()


def create_trans_fts_table(conn, lang: str) -> str:
    """Create the per-language translation FTS table. Returns its name."""
    table = fts_trans_table(lang)
    print(f"  → Creating {table} (paragraph level, newline-separated lines)...")
    conn.execute(f"""
        CREATE VIRTUAL TABLE IF NOT EXISTS "{table}" USING fts5(
            book_id              UNINDEXED,
            para_id              UNINDEXED,
            trans_text,
            tokenize = 'unicode61 remove_diacritics 2'
        )
    """)
    conn.commit()
    return table


# ── Main rebuild ───────────────────────────────────────────────────────────


def _iter_paragraphs(conn, lang: str = "pali"):
    """Yield (book_id, para_id, [lines...]) from sentences, in key order.

    Streams rows from SQLite instead of ``fetchall()`` / building a full
    paragraph map in memory. The previous implementation loaded all 1.2M+
    translation lines into Python and was OOM-killed on the 1 GiB VPS,
    leaving an empty FTS table behind.
    """
    col = "pali" if lang == "pali" else "translation"
    old_factory = conn.row_factory
    conn.row_factory = None
    try:
        cur = conn.execute(
            f"SELECT book_id, para_id, line_id, {col} FROM sentences "
            "ORDER BY book_id, para_id, line_id"
        )
        key = None
        lines: List[str] = []
        for book_id, para_id, _line_id, text in cur:
            new_key = (book_id, para_id)
            if key is not None and new_key != key:
                yield key[0], key[1], lines
                lines = []
            key = new_key
            lines.append((text or "").strip())
        if key is not None:
            yield key[0], key[1], lines
    finally:
        conn.row_factory = old_factory


def index_translation(web_conn, lang: str, db_path: str) -> int:
    """Index one translation DB into fts_<lang>_trans. Returns paragraph count."""
    table = create_trans_fts_table(web_conn, lang)
    print(f"    Reading {os.path.basename(db_path)}...")
    tconn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
    BATCH_SIZE = 5000
    inserted = 0
    try:
        for book_id, para_id, lines in _iter_paragraphs(tconn, lang):
            trans_text = "\n".join(
                clean_trans_for_indexing(line) for line in lines
            )
            web_conn.execute(
                f'INSERT INTO "{table}" (book_id, para_id, trans_text) '
                "VALUES (?, ?, ?)",
                (book_id, para_id, trans_text),
            )
            inserted += 1
            if inserted % BATCH_SIZE == 0:
                web_conn.commit()
                print(
                    f"    {inserted:,} paragraphs committed ({lang}).",
                    flush=True,
                )
        web_conn.commit()
    finally:
        tconn.close()
    print(f"    ✓ {inserted:,} rows inserted into {table}.")
    return inserted


def rebuild_fts(
    langs: Optional[List[str]] = None,
    skip_translations: bool = False,
    skip_pali: bool = False,
    vacuum: bool = True,
):
    if skip_translations and skip_pali:
        print("Nothing to do: both --skip-pali and --skip-translations given.")
        return
    print("=" * 60)
    print("Rebuilding FTS indexes in webdata.db")
    print("Source: epitaka.db + epitaka_<lang>.db (read-only)")
    print("Target: webdata.db")
    print("=" * 60)

    # ── Open databases ──────────────────────────────────────────────────
    print("\n[1] Opening databases...")
    epi_conn = None if skip_pali else open_epitaka_db()
    web_conn = open_webdata_db()
    if epi_conn is not None:
        print(f"    epitaka.db: {os.path.getsize(EPITAKA_DB):,} bytes")
    print(
        f"    webdata.db: {'exists' if os.path.isfile(WEBDATA_DB) else 'will be created'}"
    )

    # ── Resolve translation targets first (so --langs only drops those) ──
    targets: List[Tuple[str, str]] = []
    if not skip_translations:
        available = discover_translation_dbs()
        if langs:
            wanted = [l.strip().lower() for l in langs if l.strip()]
            targets = [(l, available[l]) for l in wanted if l in available]
            for l in [l for l in wanted if l not in available]:
                print(f"    WARNING: no epitaka_{l}.db found — skipping.")
        else:
            targets = sorted(available.items())

    # ── Drop & create tables ────────────────────────────────────────────
    print("\n[2] Resetting tables in webdata.db...")
    if skip_pali:
        if skip_translations:
            pass
        elif langs is None:
            drop_fts_tables(web_conn, trans_tables=None, skip_pali=True)
        else:
            drop_fts_tables(
                web_conn,
                trans_tables=[fts_trans_table(l) for l, _ in targets],
                skip_pali=True,
            )
    else:
        if skip_translations:
            drop_fts_tables(web_conn, trans_tables=[], skip_pali=False)
        elif langs is None:
            drop_fts_tables(web_conn, trans_tables=None, skip_pali=False)
        else:
            drop_fts_tables(
                web_conn,
                trans_tables=[fts_trans_table(l) for l, _ in targets],
                skip_pali=False,
            )
        create_fts_tables(web_conn)

    paragraph_count = 0
    word_count = 0
    if not skip_pali:
        # ── Insert into paragraphs_fts + extract words (streaming) ──────
        print("\n[3] Indexing Pali paragraphs (streaming)...")
        word_data = defaultdict(lambda: {"plain": "", "freq": 0})
        BATCH_SIZE = 5000
        for book_id, para_id, lines in _iter_paragraphs(epi_conn, "pali"):
            cleaned_lines = []
            for pali in lines:
                cleaned = clean_pali_for_indexing(pali.replace("*", ""))
                cleaned_lines.append(cleaned)
                for w in cleaned.split():
                    w = w.strip('.,!?;:"()[]{}#*').lower()
                    if w:
                        if not word_data[w]["plain"]:
                            word_data[w]["plain"] = strip_diacritics(w)
                        word_data[w]["freq"] += 1
            web_conn.execute(
                "INSERT INTO paragraphs_fts (book_id, para_id, paragraph_text) "
                "VALUES (?, ?, ?)",
                (book_id, para_id, "\n".join(cleaned_lines)),
            )
            paragraph_count += 1
            if paragraph_count % BATCH_SIZE == 0:
                web_conn.commit()
                print(
                    f"    {paragraph_count:,} paragraphs indexed.",
                    flush=True,
                )
        web_conn.commit()
        print(f"    ✓ {paragraph_count:,} rows inserted into paragraphs_fts.")

        # ── Insert into words ──────────────────────────────────────────
        print("\n[4] Inserting into words table...")
        cursor = web_conn.cursor()
        buffer = []
        for word, data in word_data.items():
            buffer.append((word, data["plain"], data["freq"]))
            if len(buffer) >= BATCH_SIZE:
                cursor.executemany(
                    "INSERT OR REPLACE INTO words (word, plain, frequency) "
                    "VALUES (?, ?, ?)",
                    buffer,
                )
                web_conn.commit()
                buffer.clear()
        if buffer:
            cursor.executemany(
                "INSERT OR REPLACE INTO words (word, plain, frequency) "
                "VALUES (?, ?, ?)",
                buffer,
            )
            web_conn.commit()
        word_count = len(word_data)
        del word_data
        print(f"    ✓ {word_count:,} entries inserted into words.")
    else:
        print("\n[3] Skipping Pāli paragraphs (--skip-pali).")

    # ── Translation FTS tables (one per language) ───────────────────────
    trans_stats: List[Tuple[str, int]] = []
    if not skip_translations:
        print("\n[5] Indexing translations (one FTS table per language)...")
        if not targets:
            print("    No translation DBs found — skipping.")
        for lang, db_path in targets:
            try:
                n = index_translation(web_conn, lang, db_path)
                trans_stats.append((lang, n))
            except Exception as e:
                print(f"    ERROR indexing {lang}: {e}")
    else:
        print("\n[5] Skipping translations (--skip-translations).")

    # ── Finalize ──────────────────────────────────────────────────────────
    if vacuum:
        print("\n[6] Vacuuming webdata.db...")
        web_conn.execute("VACUUM")
    else:
        print("\n[6] Skipping VACUUM (--no-vacuum).")
    print(f"    Final size: {os.path.getsize(WEBDATA_DB):,} bytes")

    if epi_conn is not None:
        epi_conn.close()
    web_conn.close()

    print("\n" + "=" * 60)
    print("FTS rebuild complete!")
    if not skip_pali:
        print(f"  {paragraph_count:,} Pāli paragraphs indexed")
        print(f"  {word_count:,} unique words")
    for lang, n in trans_stats:
        print(f"  {n:,} paragraphs indexed in fts_{lang}_trans")
    print("=" * 60)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Rebuild FTS indexes in webdata.db")
    parser.add_argument(
        "--langs",
        default="",
        help="Comma-separated language codes to index (default: all epitaka_<lang>.db found)",
    )
    parser.add_argument(
        "--skip-translations",
        action="store_true",
        help="Only rebuild the Pāli paragraphs_fts + words tables",
    )
    parser.add_argument(
        "--skip-pali",
        action="store_true",
        help="Only rebuild translation FTS tables (leave paragraphs_fts/words untouched)",
    )
    parser.add_argument(
        "--no-vacuum",
        action="store_true",
        help="Skip the final VACUUM (faster, needs less temporary disk space)",
    )
    args = parser.parse_args()
    rebuild_fts(
        langs=[l for l in args.langs.split(",") if l.strip()] or None,
        skip_translations=args.skip_translations,
        skip_pali=args.skip_pali,
        vacuum=not args.no_vacuum,
    )
