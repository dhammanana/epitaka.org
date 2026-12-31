#!/usr/bin/env python3
"""
pull_corrections.py — bring the corrections accepted on the website into the
master translation databases, before they are uploaded for the app.

The website changes its own copy of epitaka_<lang>.db. Without this step the
next upload of the master files would undo that work.

  # 1. fetch the record of changes from the server
  scp deploy@SERVER:apps/epitaka/web_server/data/translation_suggestions.db /tmp/ts.db
  # 2. look, then write
  python3 scripts/pull_corrections.py /tmp/ts.db
  python3 scripts/pull_corrections.py /tmp/ts.db --write

Running it again is harmless. A line whose master text is none of the texts the
website knows was edited here meanwhile; it is listed and left alone.
"""
import argparse
import os
import sqlite3
import sys
from collections import defaultdict

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")


def final_texts(history):
    """{(lang, book, para, line): (text on the website, every text it had)}"""
    lines = defaultdict(list)
    for h in history:
        lines[h["lang"], h["book_id"], h["para_id"], h["line_id"]].append(h)
    out = {}
    for key, changes in lines.items():
        kept = [h for h in changes if not h["undone_at"]]
        text = kept[-1]["new_text"] if kept else changes[0]["old_text"]
        out[key] = text, {t for h in changes for t in (h["old_text"], h["new_text"])}
    return out


def pull(source, data_dir, write):
    db = sqlite3.connect(f"file:{os.path.abspath(source)}?mode=ro", uri=True)
    db.row_factory = sqlite3.Row
    wanted = defaultdict(dict)
    for (lang, *line), value in final_texts(
            db.execute("SELECT * FROM correction_history ORDER BY id")).items():
        wanted[lang][tuple(line)] = value
    db.close()

    conflicts = 0
    for lang, lines in sorted(wanted.items()):
        path = os.path.join(data_dir, f"epitaka_{lang}.db")
        if not os.path.isfile(path):
            print(f"{lang}: {path} not found, {len(lines)} lines skipped")
            conflicts += len(lines)
            continue
        master = sqlite3.connect(path if write else f"file:{path}?mode=ro", uri=not write)
        changed = same = 0
        for line, (text, known) in lines.items():
            row = master.execute(
                "SELECT translation FROM sentences WHERE book_id=? AND para_id=? AND line_id=?",
                line).fetchone()
            current = row[0] or "" if row else None
            if current == text:
                same += 1
            elif current in known:
                changed += 1
                if write:
                    master.execute(
                        "UPDATE sentences SET translation=? "
                        "WHERE book_id=? AND para_id=? AND line_id=?", (text, *line))
            else:
                conflicts += 1
                print(f"  {lang} {line[0]} {line[1]}.{line[2]}: edited in both places\n"
                      f"    master:  {current}\n    website: {text}")
        master.commit()
        master.close()
        print(f"{lang}: {changed} {'updated' if write else 'to update'}, {same} already there")
    if not write:
        print("Nothing written. Add --write to apply.")
    return conflicts


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source", help="translation_suggestions.db copied from the server")
    ap.add_argument("--data", default=DATA_DIR, help="folder of the master databases")
    ap.add_argument("--write", action="store_true", help="apply the changes")
    a = ap.parse_args()
    sys.exit(1 if pull(a.source, a.data, a.write) else 0)
