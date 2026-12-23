#!/usr/bin/env node
/**
 * build_script_cache.mjs — build data/epitaka_scripts.db
 *
 * Pre-converts the Roman Pāli corpus from epitaka.db into compressed,
 * per-section blobs for each target script, using the exact same
 * pali-script.js converter the browser uses (full output parity, no
 * Python port to maintain).
 *
 * Usage:
 *   node scripts/build_script_cache.mjs
 *   node scripts/build_script_cache.mjs --scripts si,my,th,lo,km,ta --level 6
 *   node scripts/build_script_cache.mjs --db data/epitaka.db --out data/epitaka_scripts.db
 *
 * Options:
 *   --db <path>       source SQLite DB (default: data/epitaka.db)
 *   --out <path>      output DB (default: data/epitaka_scripts.db)
 *   --scripts <list>  comma-separated script codes (default: si,my,th,lo,km,ta)
 *                     Roman ("ro") is the source and is never stored.
 *   --level <1-9>     zlib deflate level (default: 6)
 *
 * The output is written atomically (temp file + rename), so a running server
 * never reads a half-written sidecar.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { TextProcessor, Script } from '../frontend/src/pali-script.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '..');

const DEFAULT_SCRIPTS = ['si', 'my', 'th', 'lo', 'km', 'ta'];
const SEP = '\u0001';

function parseArgs(argv) {
  const args = {
    db: path.join(WEB_ROOT, 'data', 'epitaka.db'),
    out: path.join(WEB_ROOT, 'data', 'epitaka_scripts.db'),
    scripts: DEFAULT_SCRIPTS,
    level: 6,
  };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    const val = argv[i + 1];
    if (key === '--db' && val) { args.db = path.resolve(val); i++; }
    else if (key === '--out' && val) { args.out = path.resolve(val); i++; }
    else if (key === '--scripts' && val) {
      args.scripts = val.split(',').map(s => s.trim()).filter(Boolean);
      i++;
    }
    else if (key === '--level' && val) {
      args.level = Math.min(9, Math.max(1, parseInt(val, 10) || 6));
      i++;
    }
    else if (key === '--help' || key === '-h') {
      console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0]);
      process.exit(0);
    }
  }
  return args;
}

const validScripts = new Set(Object.values(Script));

function convert(text, script) {
  if (!text) return text;
  return TextProcessor.convert(TextProcessor.convertFromMixed(text), script);
}

/** Convert a list of strings in chunks (joined by a separator).
 *
 * Chunking keeps each convertFromMixed() call to ~32K chars: the JS
 * converter is linear per call but very large single runs are slow in V8.
 */
const CHUNK_CHARS = 32000;
function convertBatch(items, script) {
  if (items.length === 0) return [];
  const out = [];
  let chunk = [];
  let chars = 0;
  const flushChunk = () => {
    if (!chunk.length) return;
    const joined = chunk.join(SEP);
    const parts = convert(joined, script).split(SEP);
    if (parts.length === chunk.length) {
      out.push(...parts);
    } else {
      // Separator was altered/misplaced (unexpected) — per-item fallback.
      for (const v of chunk) out.push(convert(v, script));
    }
    chunk = [];
    chars = 0;
  };
  for (const item of items) {
    const value = item ?? '';
    chunk.push(value);
    chars += value.length + 1;
    if (chars >= CHUNK_CHARS) flushChunk();
  }
  flushChunk();
  return out;
}

function deflate(value, level) {
  return zlib.deflateSync(Buffer.from(JSON.stringify(value), 'utf8'), { level });
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const scripts = args.scripts.filter(s => s !== Script.RO);
  const bad = scripts.filter(s => !validScripts.has(s));
  if (bad.length) {
    console.error(`Unknown script code(s): ${bad.join(', ')}`);
    console.error(`Valid codes: ${[...validScripts].join(', ')}`);
    process.exit(1);
  }
  if (!scripts.length) {
    console.error('No scripts to build (Roman is the source; pass --scripts).');
    process.exit(1);
  }
  if (!fs.existsSync(args.db)) {
    console.error(`Source DB not found: ${args.db}`);
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  const tmpOut = `${args.out}.tmp-${process.pid}`;
  try { fs.rmSync(tmpOut, { force: true }); } catch {}

  const src = new DatabaseSync(args.db, { readOnly: true });
  const out = new DatabaseSync(tmpOut);
  out.exec('PRAGMA journal_mode = OFF');
  out.exec('PRAGMA synchronous = OFF');
  out.exec('PRAGMA temp_store = MEMORY');
  out.exec(`
    CREATE TABLE section_text (
      script   TEXT NOT NULL,
      book_id  TEXT NOT NULL,
      para_id  INTEGER NOT NULL,
      data     BLOB NOT NULL,
      PRIMARY KEY (script, book_id, para_id)
    ) WITHOUT ROWID;
    CREATE TABLE book_headings (
      script   TEXT NOT NULL,
      book_id  TEXT NOT NULL,
      data     BLOB NOT NULL,
      PRIMARY KEY (script, book_id)
    ) WITHOUT ROWID;
    CREATE TABLE book_names (
      script   TEXT NOT NULL,
      book_id  TEXT NOT NULL,
      name     TEXT NOT NULL,
      PRIMARY KEY (script, book_id)
    ) WITHOUT ROWID;
  `);

  const books = src.prepare('SELECT book_id, book_name FROM books ORDER BY id').all();
  const headingsStmt = src.prepare(
    'SELECT para_id, level, title FROM headings WHERE book_id = ? ORDER BY para_id'
  );
  const sentencesStmt = src.prepare(
    'SELECT para_id, line_id, pali FROM sentences WHERE book_id = ? ORDER BY para_id, line_id'
  );

  const insertSection = out.prepare(
    'INSERT OR REPLACE INTO section_text (script, book_id, para_id, data) VALUES (?, ?, ?, ?)'
  );
  const insertHeadings = out.prepare(
    'INSERT OR REPLACE INTO book_headings (script, book_id, data) VALUES (?, ?, ?)'
  );
  const insertName = out.prepare(
    'INSERT OR REPLACE INTO book_names (script, book_id, name) VALUES (?, ?, ?)'
  );

  const log = (...a) => console.log(...a);
  const startedAll = Date.now();

  for (const script of scripts) {
    const t0 = Date.now();
    let sectionRows = 0;
    let bytesIn = 0;
    let bytesOut = 0;
    let blobCount = 0;

    // Convert all book names once in a batch, then map back.
    const names = convertBatch(
      books.map(b => b.book_name || b.book_id),
      script
    );

    out.exec('BEGIN');
    for (let bi = 0; bi < books.length; bi++) {
      const book = books[bi];
      const bookId = book.book_id;
      insertName.run(script, bookId, names[bi] || bookId);

      const headings = headingsStmt.all(bookId);
      if (headings.length) {
        const convertedTitles = convertBatch(
          headings.map(h => h.title || ''),
          script
        );
        const titleMap = {};
        for (let i = 0; i < headings.length; i++) {
          titleMap[headings[i].para_id] = convertedTitles[i];
        }
        const blob = deflate(titleMap, args.level);
        insertHeadings.run(script, bookId, blob);
        bytesOut += blob.length;
        blobCount++;
      }

      // Section boundaries follow get_section_sentences(): headings level <= 6.
      const starts = headings.filter(h => h.level <= 6).map(h => h.para_id);
      if (!starts.length) continue;

      const rows = sentencesStmt.all(bookId);
      if (!rows.length) continue;

      // Convert the whole book in one batch (much faster than one call per
      // sentence/section), then split back into sections.
      const paliParts = convertBatch(rows.map(r => r.pali || ''), script);

      let si = 0;
      let current = [];
      const flush = () => {
        if (!current.length) return;
        const payload = current;
        const blob = deflate(payload, args.level);
        insertSection.run(script, bookId, starts[si], blob);
        sectionRows += payload.length;
        bytesOut += blob.length;
        blobCount++;
        current = [];
      };

      for (let ri = 0; ri < rows.length; ri++) {
        const row = rows[ri];
        while (si + 1 < starts.length && row.para_id >= starts[si + 1]) {
          flush();
          si++;
        }
        if (row.para_id >= starts[si]) {
          bytesIn += row.pali ? row.pali.length : 0;
          current.push([row.para_id, row.line_id, paliParts[ri]]);
        }
      }
      flush();
    }
    out.exec('COMMIT');

    const secs = (Date.now() - t0) / 1000;
    log(
      `[${script}] ${blobCount} blobs, ${sectionRows} sentences, ` +
      `${(bytesIn / 1048576).toFixed(1)} MB in -> ${(bytesOut / 1048576).toFixed(1)} MB out ` +
      `(${secs.toFixed(1)} s)`
    );
  }

  out.close();
  src.close();
  fs.rmSync(args.out, { force: true });
  fs.renameSync(tmpOut, args.out);

  const stat = fs.statSync(args.out);
  const totalSecs = ((Date.now() - startedAll) / 1000).toFixed(1);
  log(`Wrote ${args.out} (${(stat.size / 1048576).toFixed(1)} MB) in ${totalSecs} s`);
}

main();
