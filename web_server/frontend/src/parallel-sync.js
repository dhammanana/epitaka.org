/**
 * parallel-sync.js
 * What scrolling related books together is built on: which line goes with
 * which (from the word links, see sync_map in services/parallel.py), moving a
 * text gently to a line, and the main text seen as one of the columns.
 *
 * A place in a book is one number, its key: paragraph * LINES + line.
 */
import { paragraphs } from './section-context.js';

const { bookId, baseUrl } = window.BOOK_CONFIG;
const LINES = 1000; // as in services/parallel.py
const RETRY = 10000;

export const keyOf = (para, line) => para * LINES + line;
export const paraOf = key => Math.floor(key / LINES);

/** The last index whose value is not above the limit, or -1. */
export function lastAtOrBefore(length, valueAt, limit) {
  let lo = -1, hi = length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (valueAt(mid) <= limit) lo = mid; else hi = mid - 1;
  }
  return lo;
}

/** The first element that ends below a height on screen (else the last one). */
export function elementAt(elements, y) {
  let lo = 0, hi = elements.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (elements[mid].getBoundingClientRect().bottom > y) hi = mid; else lo = mid + 1;
  }
  return elements[lo] || null;
}

/* ── Which line goes with which ── */

const maps = new Map(); // "a|b" → [a1, b1, a2, b2, …], null while it is loading

/** The map between two books, or null; onLoad is called when it has arrived. */
function mapBetween(a, b, onLoad) {
  const id = `${a}|${b}`;
  if (!maps.has(id)) {
    maps.set(id, null);
    fetch(`${baseUrl}/api/book/${encodeURIComponent(a)}/sync/${encodeURIComponent(b)}`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .catch(() => { setTimeout(() => maps.delete(id), RETRY); return []; })
      .then(map => { maps.set(id, map); onLoad(); });
  }
  return maps.get(id);
}

/**
 * The line of book `to` that goes with a line of book `from`: the one linked
 * to it, or to the nearest linked line before it. undefined while the map is
 * loading, null when nothing links the books.
 */
export function matchingLine(from, to, key, onLoad) {
  const flip = from > to; // one map serves both directions
  const map = flip ? mapBetween(to, from, onLoad) : mapBetween(from, to, onLoad);
  if (!map) return undefined;
  if (!map.length) return null;
  const here = i => map[2 * i + (flip ? 1 : 0)];
  const there = i => map[2 * i + (flip ? 0 : 1)];
  const count = map.length / 2;
  const at = Math.max(0, lastAtOrBefore(count, here, key));
  return there(lastAtOrBefore(count, here, here(at) - 1) + 1); // where its explanation begins
}

/* ── Moving a text to a line ── */

const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

/**
 * Brings elements to a height on screen, a part of the way per frame, so that
 * a new goal simply bends the movement.
 * @param {(dy: number) => boolean} scrollBy  returns false at the end of what is loaded
 */
export function createGlide(scrollBy) {
  let goal = null, running = false;
  function frame() {
    running = false;
    if (!goal?.el.isConnected) { goal = null; return; }
    const far = goal.el.getBoundingClientRect().top - goal.y;
    if (Math.abs(far) < 1) { goal = null; return; }
    const jump = calm.matches || Math.abs(far) > 2 * window.innerHeight;
    const step = jump ? far : Math.sign(far) * Math.max(1, Math.abs(far) * 0.2);
    if (scrollBy(step)) run(); // else it waits for resume()
  }
  function run() { if (!running) { running = true; requestAnimationFrame(frame); } }
  return {
    to(el, y) { goal = { el, y }; run(); },
    /** More text was loaded: go on if the end had been in the way. */
    resume() { if (goal) run(); },
    stop() { goal = null; },
  };
}

/** Marks one line of a text as the one the other columns are at. */
export function createMarker() {
  let marked = null;
  return el => {
    if (marked === el) return;
    marked?.classList.remove('par-at');
    marked = el;
    marked?.classList.add('par-at');
  };
}

/* ── The main text ── */

/** @param {(dir: 'next'|'prev') => Promise<boolean>} loadMore */
export function createMainText(loadMore) {
  const mark = createMarker();
  let goal = null, loading = false;
  const glide = createGlide(dy => {
    const before = window.scrollY;
    window.scrollBy({ top: dy, behavior: 'instant' });
    return window.scrollY !== before;
  });

  const flow = document.querySelector('.reading-flow');
  if (flow) new ResizeObserver(() => glide.resume()).observe(flow);

  /** The lines of a paragraph: [{ key, el }]. In paragraph view the rows are
      empty and the sentences stand in one block (see settings.js). */
  function linesOf(group) {
    const rows = group._paraRows || [...group.querySelectorAll(':scope > .sentence-row')];
    return rows.map(row => {
      const [, para, line] = /^p-(\d+)-l-(\d+)$/.exec(row.id).map(Number);
      const texts = (row._paraOrigNodes || []).filter(n => n.matches?.('.pali-text, .translation-text'));
      return { key: keyOf(para, line), el: texts.find(n => n.style.display !== 'none') || row };
    });
  }

  const groupPara = group => Number(group.dataset.paraId);

  function find(key) {
    const groups = paragraphs();
    const group = groups[Math.max(0, lastAtOrBefore(groups.length, i => groupPara(groups[i]), paraOf(key)))];
    if (!group) return null;
    const lines = linesOf(group);
    return lines[Math.max(0, lastAtOrBefore(lines.length, i => lines[i].key, key))]?.el || group;
  }

  /** What has to be loaded before a paragraph can be shown, if anything. */
  function missing(para) {
    const groups = paragraphs();
    if (!groups.length) return null;
    if (para < groupPara(groups[0])) return 'prev';
    return para > groupPara(groups.at(-1)) ? 'next' : null;
  }

  async function reveal(key, y) {
    goal = { key, y };
    if (loading) return; // it goes on to the newest goal
    loading = true;
    for (let tries = 0; goal && tries < 8; tries++) {
      const dir = missing(paraOf(goal.key));
      if (!dir || !await loadMore(dir)) break;
    }
    loading = false;
    const el = goal && find(goal.key);
    if (!el) return;
    mark(el);
    glide.to(el, goal.y);
  }

  return {
    book: bookId,
    reveal,
    mark: key => mark(key === null ? null : find(key)),
    stop() { goal = null; glide.stop(); },
    /** The line at a height on screen. */
    lineAt(y) {
      const group = elementAt(paragraphs(), y);
      const lines = group ? linesOf(group) : [];
      const el = elementAt(lines.map(l => l.el), y);
      return lines.find(l => l.el === el) || null;
    },
    /** The line that was clicked, or the first of its paragraph. */
    lineOf(target) {
      const group = target.closest('.para-group');
      const lines = group ? linesOf(group) : [];
      return lines.find(l => l.el.contains(target)) || lines[0] || null;
    },
  };
}
