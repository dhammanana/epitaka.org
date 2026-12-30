/**
 * parallel-column.js
 * One related book in the panel beside the text: a column that scrolls through
 * the whole book, loading it in chunks above and below what is on screen.
 */
import { esc } from './libs/util.js';
import { icon } from './libs/icons.js';
import { loadSettings } from './settings.js';
import { attachPaliClickListeners } from './dictionary.js';
import { pageUrl } from './section-context.js';
import { createGlide, createMarker, elementAt, keyOf, lastAtOrBefore, paraOf } from './parallel-sync.js';

const { baseUrl, lang } = window.BOOK_CONFIG;
const CHUNK = 20;   // paragraphs per chunk, as in services/parallel.py
const NEAR = 900;   // px from the edge at which the next chunk is loaded
const INSET = 16;   // px between the top of the column and the line being read

function chunkElement(data) {
  const s = loadSettings(lang);
  const hidden = on => (on ? '' : ' style="display:none"');
  const el = document.createElement('div');
  el.className = 'par-chunk';
  el.innerHTML = data.lines.map((l, i) => {
    const first = l.para !== data.lines[i - 1]?.para;
    return `<div class="par-line${l.title ? ' par-title' : ''}${first ? ' par-first' : ''}" data-key="${keyOf(l.para, l.line)}">
      ${l.pali ? `<div class="pali-text" lang="pi"${hidden(s.pali || l.title || !l.translation)}>${l.pali}</div>` : ''}
      ${l.translation ? `<div class="translation-text"${hidden(s.translation || l.title)}>${l.translation}</div>` : ''}
    </div>`;
  }).join('');
  attachPaliClickListeners(el);
  return el;
}

/**
 * @param {{ id: string, name: string }} layer
 * @param {{ onScroll: Function, onPick: (book: string) => void }} on
 */
export function createColumn(layer, on) {
  const root = document.createElement('section');
  root.className = `par-col layer-${layer.id}`;
  root.dataset.column = layer.id;
  root.setAttribute('aria-label', `${layer.name} beside the text`);
  root.innerHTML = `
    <div class="par-row">
      <span class="par-title-slot"></span>
      <span class="par-num"></span>
      <button type="button" class="par-btn" data-go="prev" aria-label="Previous passage" title="Previous passage (,)">${icon('left', 18)}</button>
      <button type="button" class="par-btn" data-go="next" aria-label="Next passage" title="Next passage (.)">${icon('right', 18)}</button>
      <a class="par-btn" aria-label="Open this book" title="Open this book here (g)">${icon('external', 17)}</a>
    </div>
    <div class="par-body" tabindex="0"></div>
    <p class="par-note" hidden></p>`;
  const $ = selector => root.querySelector(selector);
  const body = $('.par-body');
  const mark = createMarker();

  let book = null;
  let chunks = [];      // loaded, in order: { index, prev, next, marks, el }
  let lines = [];       // their .par-line elements
  let keys = [];        // and the key of each
  let goal = null;      // { key, y } to show as soon as it is loaded
  let run = 0;          // changes with the book: late answers are dropped
  let start = 0;        // changes when the loaded text is replaced
  const busy = { next: false, prev: false, goal: false };

  // The line at the top stays there when the width or the text size changes.
  let held = null;      // { el, offset } from the top of the column
  let sizes = '';       // of the chunks, as the observer saw them last
  const measure = () => chunks.map(c => `${c.el.offsetWidth}x${c.el.offsetHeight}`).join();
  function hold(el) {
    if (measure() !== sizes) return; // the text has just moved: put right below
    held = el && { el, offset: el.getBoundingClientRect().top - body.getBoundingClientRect().top };
  }
  const reflow = new ResizeObserver(() => {
    sizes = measure();
    if (!held?.el.isConnected || !root.isConnected) return;
    body.scrollTop += held.el.getBoundingClientRect().top - body.getBoundingClientRect().top - held.offset;
  });

  const glide = createGlide(dy => {
    held = null; // until update() has seen where it is
    const before = body.scrollTop;
    body.scrollTop += dy;
    return body.scrollTop !== before;
  });

  /* ── Loading ── */

  async function fetchChunk(index) {
    const at = run;
    const res = await fetch(`${baseUrl}/api/book/${encodeURIComponent(book)}/text/${index}?lang=${encodeURIComponent(lang)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return at === run ? { ...data, el: chunkElement(data) } : null;
  }

  function changed() {
    reflow.disconnect();
    chunks.forEach(c => reflow.observe(c.el));
    sizes = measure();
    lines = [...body.querySelectorAll('.par-line')];
    keys = lines.map(l => Number(l.dataset.key));
  }

  /** Add the chunk after or before the loaded ones; false when there is none. */
  async function extend(dir) {
    const edge = dir === 'next' ? chunks.at(-1) : chunks[0];
    if (!edge || edge[dir] === null || busy[dir]) return false;
    busy[dir] = true;
    const from = start;
    try {
      const chunk = await fetchChunk(edge[dir]);
      if (!chunk || from !== start) return false;
      if (dir === 'next') {
        chunks.push(chunk);
        body.append(chunk.el);
      } else {
        chunks.unshift(chunk);
        const before = edge.el.getBoundingClientRect().top;
        body.prepend(chunk.el);
        body.scrollTop += edge.el.getBoundingClientRect().top - before;
      }
      changed();
      glide.resume();
      return true;
    } catch {
      return false; // asked for again with the next scroll
    } finally {
      if (from === start) busy[dir] = false;
    }
  }

  function fill() {
    if (!chunks.length || busy.goal) return;
    if (body.scrollHeight - body.scrollTop - body.clientHeight < NEAR) extend('next').then(ok => ok && fill());
    if (body.scrollTop < NEAR) extend('prev').then(ok => ok && fill());
  }

  const isLoaded = index => chunks.length && index >= chunks[0].index && index <= chunks.at(-1).index;

  /** Start again at another part of the book. */
  async function startAt(index) {
    const chunk = await fetchChunk(index);
    if (!chunk) return;
    start++;
    busy.next = busy.prev = false;
    chunks = [chunk];
    body.replaceChildren(chunk.el);
    body.scrollTop = 0;
    changed();
  }

  /** Scroll to a line, at a height on screen, loading it when needed. */
  async function reveal(key, y) {
    goal = { key, y };
    if (busy.goal) return; // it goes on to the newest goal
    busy.goal = true;
    const at = run;
    try {
      for (let index; goal && !isLoaded(index = Math.floor(paraOf(goal.key) / CHUNK));) {
        body.setAttribute('aria-busy', 'true');
        const dir = ['next', 'prev'].find(d => (d === 'next' ? chunks.at(-1) : chunks[0])?.[d] === index);
        if (!dir || !await extend(dir)) await startAt(index);
        if (at !== run) return;
      }
      const el = goal && lines[Math.max(0, lastAtOrBefore(keys.length, i => keys[i], goal.key))];
      if (el) {
        mark(el);
        const { top, bottom } = body.getBoundingClientRect();
        glide.to(el, Math.max(top + INSET, Math.min(goal.y, bottom - 120)));
      }
    } catch {
      if (at !== run) return;
      chunks = [];
      body.innerHTML = '<p class="par-empty">The text could not be loaded. <button type="button" class="par-retry">Try again</button></p>';
      changed();
    } finally {
      if (at === run) {
        busy.goal = false;
        body.removeAttribute('aria-busy');
        update();
        fill();
      }
    }
  }

  /* ── The passage on screen ── */

  const top = () => body.getBoundingClientRect().top + INSET;
  const marks = () => chunks.flatMap((c, i) => (i ? c.marks.filter(m => m.para >= c.index * CHUNK) : c.marks));

  function lineAt(y) {
    const el = elementAt(lines, y);
    return el && { key: Number(el.dataset.key), el };
  }

  function markAt(para) {
    const all = marks();
    return all[lastAtOrBefore(all.length, i => all[i].para, para)] || null;
  }

  /** Number, link and arrows for the line at the top. */
  function update() {
    const line = lineAt(top() + 6);
    hold(line?.el);
    if (!line) return;
    const para = paraOf(line.key);
    const here = markAt(para);
    $('.par-num').textContent = here?.number ? `§ ${here.number}` : '';
    $('a.par-btn').href = pageUrl(book, here?.slug, para);
    $('[data-go="prev"]').disabled = chunks[0].prev === null && body.scrollTop < 2;
    $('[data-go="next"]').disabled = chunks.at(-1).next === null
      && body.scrollTop + body.clientHeight > body.scrollHeight - 2;
  }

  /** On to the next or back to the previous numbered passage. */
  async function turn(dir) {
    const line = lineAt(top() + 6);
    if (!line) return;
    const para = paraOf(line.key);
    const find = () => {
      const numbered = marks().filter(m => m.numbered);
      return dir === 'next' ? numbered.find(m => m.para > para) : numbered.findLast(m => m.para < para);
    };
    let target = find();
    for (let tries = 0; !target && tries < 6 && await extend(dir); tries++) target = find();
    if (target) await reveal(keyOf(target.para, 0), top());
    else body.scrollBy({ top: (dir === 'next' ? 0.8 : -0.8) * body.clientHeight });
  }

  let queued = false;
  body.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (!root.isConnected) return;
      update();
      fill();
      on.onScroll();
    });
  }, { passive: true });

  root.addEventListener('change', e => { if (e.target.matches('.par-book')) on.onPick(e.target.value); });

  return {
    layer: layer.id,
    root,
    unplaced: true, // has not been brought to the reader's passage yet
    get book() { return book; },
    /** Show another book; it stays empty until reveal(). */
    setBook(next, books) {
      if (next.book_id !== book) {
        book = next.book_id;
        run++;
        start++;
        chunks = [];
        goal = null;
        busy.next = busy.prev = busy.goal = false;
        glide.stop();
        mark(null);
        body.replaceChildren();
        body.setAttribute('aria-busy', 'true');
        changed();
        this.unplaced = true;
      }
      $('.par-title-slot').innerHTML = books.length > 1
        ? `<select class="par-book" aria-label="Book">${books.map(b =>
            `<option value="${esc(b.book_id)}" ${b.book_id === book ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>`
        : `<span class="par-name pali-text">${esc(next.name)}</span>`;
    },
    note(text) {
      $('.par-note').textContent = text;
      $('.par-note').hidden = !text;
    },
    fail(text) {
      body.removeAttribute('aria-busy');
      body.innerHTML = `<p class="par-empty">${esc(text)}</p>`;
    },
    reveal,
    retry() { if (goal) reveal(goal.key, goal.y); },
    turn,
    top,
    mark: key => mark(key === null ? null : lines[lastAtOrBefore(keys.length, i => keys[i], key)] || null),
    stop: () => glide.stop(),
    lineAt,
    lineOf(target) {
      const el = target.closest('.par-line');
      return el && { key: Number(el.dataset.key), el };
    },
  };
}
