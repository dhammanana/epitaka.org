/**
 * parallel-panel.js
 * The root text, commentary and sub-commentary beside the open book. The
 * M / A / Ṭ buttons (keys m, a, t) each open and close a column; two fit
 * beside the text on a wide screen, one on a small one. On phones it is a
 * sheet over the lower half of the page.
 *
 * The columns scroll together: the one the reader scrolls leads, and the
 * others go to the lines that are linked to it word by word. The lock (key x)
 * lets each one scroll on its own.
 *
 * Without an open section, or with ⌘/Ctrl held, the buttons stay plain links.
 */
import { icon } from './libs/icons.js';
import { addShortcuts } from './shortcuts.js';
import { createColumn } from './parallel-column.js';
import { createMainText, keyOf, matchingLine } from './parallel-sync.js';
import { currentParagraph, currentSection, itemAt, onParagraphChange, pageUrl, sectionContext, sectionOf, setCurrentParagraph } from './section-context.js';

const LAYERS = {
  mula:  { id: 'mula', name: 'Mūla', hint: 'root text' },
  attha: { id: 'attha', name: 'Aṭṭhakathā', hint: 'commentary' },
  tika:  { id: 'tika', name: 'Ṭīkā', hint: 'sub-commentary' },
};
const KEY = 'epitaka_parallel';           // { layers, books: {layer: id} }, per tab
const LOCK_KEY = 'epitaka_parallel_lock'; // 'off' when the columns scroll separately
const PHONE = 768;
const TWO_COLUMNS = 928;                  // room for the text and two columns, see ui.css
const READING_LINE = 150;                 // on phones, where no column stands beside the text

const remembered = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
const remember = state => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };

/* ── Width: drag the line between the text and the panel ── */

// Share of the window in %, for every book; one for each number of columns.
const widthKey = () => `epitaka_parallel_width${document.body.classList.contains('par-two') ? '_2' : ''}`;

// The limits that keep both sides readable are in ui.css (--par-w).
function setWidth(share) {
  if (Number.isFinite(share)) document.body.style.setProperty('--par-share', `${Math.min(100, Math.max(0, share))}vw`);
  else document.body.style.removeProperty('--par-share'); // back to the usual width
}

function restoreWidth() {
  let share = NaN;
  try { share = parseFloat(localStorage.getItem(widthKey())); } catch { /* private mode */ }
  setWidth(share);
}

/** Change the layout; the paragraph being read stays where it is. */
function keepPlace(change, anchor = currentParagraph()) {
  const before = anchor?.getBoundingClientRect().top;
  change();
  if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
}

function bindResize(panel) {
  const handle = panel.querySelector('.par-resize');
  const share = px => (px / window.innerWidth) * 100;

  function resize(value, anchor) {
    keepPlace(() => setWidth(value), anchor);
    handle.setAttribute('aria-valuenow', String(Math.round(share(panel.offsetWidth))));
  }
  function save() {
    try { localStorage.setItem(widthKey(), share(panel.offsetWidth).toFixed(2)); } catch { /* private mode */ }
  }

  handle.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    const grip = e.clientX - panel.getBoundingClientRect().left;
    const anchor = currentParagraph();
    let moved = false;
    document.body.classList.add('par-resizing');
    const move = ev => { moved = true; resize(share(window.innerWidth - ev.clientX + grip), anchor); };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('lostpointercapture', () => {
      handle.removeEventListener('pointermove', move);
      document.body.classList.remove('par-resizing');
      if (moved) save();
    }, { once: true });
  });
  handle.addEventListener('dblclick', () => {
    resize(null);
    try { localStorage.removeItem(widthKey()); } catch { /* private mode */ }
  });
  handle.addEventListener('keydown', e => {
    const step = { ArrowLeft: 24, ArrowRight: -24 }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation(); // the arrows also turn sections
    resize(share(panel.offsetWidth + step));
    save();
  });
}

/** @param {(dir: 'next'|'prev') => Promise<boolean>} loadMore  adds sections to the main text */
export function initParallelPanel(loadMore) {
  const buttons = Object.keys(LAYERS).flatMap(layer =>
    [...document.querySelectorAll(`.ref-btn--${layer}, .topbar-more__ref-btn--${layer}`)].map(el => [layer, el]));
  if (!buttons.length) return;

  let context = null;          // of the section being read
  let panel = null;
  let columns = [];            // open, in the order of LAYERS
  let picked = remembered().books || {};
  let locked = true;
  try { locked = localStorage.getItem(LOCK_KEY) !== 'off'; } catch { /* private mode */ }

  const main = createMainText(loadMore);
  let lead = main;             // the text the reader scrolls; the others follow
  let active = null;           // the column used last, for the , . g keys

  const isOpen = () => columns.length > 0;
  const columnOf = layer => columns.find(c => c.layer === layer);
  const readingPara = () => Number(currentParagraph()?.dataset.paraId) || currentSection();
  const save = () => remember({ layers: columns.map(c => c.layer), books: picked });

  function columnLimit() {
    const pinned = document.body.matches('.sb-pinned.sb-drawer-open');
    const sidebar = pinned ? parseFloat(getComputedStyle(document.body).getPropertyValue('--sb-width')) || 0 : 0;
    return window.innerWidth - sidebar >= TWO_COLUMNS ? 2 : 1;
  }

  /* ── Scrolling together ── */

  /** The height on screen at which the texts are compared. */
  const readingLine = text => (text !== main ? text.top()
    : window.innerWidth < PHONE ? READING_LINE : columns[0].top());

  function placeOf(text) {
    const y = readingLine(text);
    const line = text.lineAt(y + 6);
    return line && { key: line.key, y };
  }

  let last = null;             // "book:key" the others were last sent to
  let held = null;             // scroll position at which a chosen line counts

  /**
   * Bring the other texts to the lines that go with a line of the leading one.
   * With the lock off only a column that was just opened is brought there.
   */
  function sync({ place = placeOf(lead), force = false } = {}) {
    if (!isOpen() || !place) return;
    const others = [main, ...columns].filter(t => t !== lead && t.book && (locked || t.unplaced));
    const id = `${lead.book}:${place.key}`;
    if (!others.length || (!force && id === last && !others.some(t => t.unplaced))) return;
    last = id;

    const again = () => sync({ place: held === null ? undefined : place, force: true });
    const keys = new Map([[lead, place.key]]);
    const waiting = new Set();
    // Straight from the leading text, else by way of a text already placed.
    for (const direct of [true, false]) {
      for (const text of others) {
        if (keys.has(text) || waiting.has(text)) continue;
        for (const [from, key] of direct ? [[lead, place.key]] : [...keys]) {
          const match = matchingLine(from.book, text.book, key, again);
          if (match === undefined) waiting.add(text);
          else if (match !== null) keys.set(text, match);
          if (match !== null) break;
        }
      }
    }
    if (locked) lead.mark(place.key);
    for (const text of others) {
      if (keys.has(text)) {
        text.reveal(keys.get(text), text === main ? mainHeight(place.y) : place.y);
        text.unplaced = false;
      } else if (text.unplaced && !waiting.has(text)) {
        openUnlinked(text);
      }
    }
  }

  /** Keep the line in sight: below the top bar, above the sheet on a phone. */
  const mainHeight = y => (window.innerWidth < PHONE ? READING_LINE
    : Math.max(columns[0].top(), Math.min(y, window.innerHeight - 160)));

  /** Nothing links the two books: the same paragraph number, or the start. */
  function openUnlinked(column) {
    const target = itemAt(context, readingPara())?.targets[column.book];
    column.reveal(keyOf(target?.para || 0, 0), column.top());
    column.unplaced = false;
  }

  let queued = false;
  function queueSync() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; sync(); });
  }

  window.addEventListener('scroll', () => {
    if (!isOpen() || lead !== main) return;
    if (held !== null && Math.abs(window.scrollY - held) < 2) return;
    held = null;
    queueSync();
  }, { passive: true });

  function setLead(text) {
    text.stop(); // the reader takes over from a movement still going on
    held = null;
    if (text !== main) active = text;
    lead = text;
  }

  // Whatever the reader scrolls or touches leads. The buttons around the
  // columns do not count.
  const SCROLL_KEYS = /^(Arrow(Up|Down)|Page(Up|Down)|Home|End| |Enter)$/;
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    document.addEventListener(type, e => {
      if (!isOpen() || (type === 'keydown' && !SCROLL_KEYS.test(e.key))) return;
      const inside = e.target.closest?.('.par');
      if (!inside) setLead(main);
      else if (e.target.closest('.par-body')) setLead(columnOf(e.target.closest('.par-col').dataset.column));
    }, { capture: true, passive: true });
  }

  /** A line the reader clicked: the others come to it, at its height. */
  function syncToLine(text, line) {
    if (!locked || !line) return;
    setLead(text);
    if (text === main) held = window.scrollY;
    sync({ place: { key: line.key, y: line.el.getBoundingClientRect().top }, force: true });
  }
  const plainClick = e => !e.target.closest('a, button, input, select') && window.getSelection().isCollapsed;

  function setLocked(on) {
    locked = on;
    try { localStorage.setItem(LOCK_KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
    markButtons();
    if (on) { chooseBooks(); sync({ force: true }); return; }
    for (const text of [main, ...columns]) { text.stop(); text.mark(null); }
    columns.forEach(c => c.note(''));
  }

  /* ── Which book each column shows ── */

  /** The volume that explains the paragraph being read, unless one was picked. */
  function chooseBooks() {
    const item = itemAt(context, readingPara());
    const targets = item?.targets || {};
    for (const column of columns) {
      const books = context.books.filter(b => b.layer === column.layer);
      const book = books.find(b => b.book_id === picked[column.layer])
        || books.find(b => targets[b.book_id]?.exact)
        || books.find(b => targets[b.book_id])
        || books.find(b => b.book_id === column.book) || books[0];
      if (book.book_id !== column.book) column.setBook(book, books);
      const target = targets[book.book_id];
      column.note(!item || target?.exact ? ''
        : target ? `No separate passage for § ${item.number}. Showing the nearest one before it, § ${target.number}.`
          : `No passage for § ${item.number} was found in this book.`);
    }
  }

  /* ── Panel ── */

  function build() {
    panel = document.createElement('aside');
    panel.className = 'par';
    panel.id = 'parallel-panel';
    panel.tabIndex = -1;
    panel.setAttribute('aria-label', 'Related books beside the text');
    panel.innerHTML = `
      <div class="par-resize" role="separator" aria-orientation="vertical" tabindex="0"
           aria-label="Width of the panel" title="Drag to change the width, double-click to reset"></div>
      <div class="par-head">
        <div class="par-layers">${Object.values(LAYERS)
          .filter(({ id }) => buttons.some(([l]) => l === id))
          .map(({ id, name, hint }) => `<button type="button" class="layer-${id}" data-layer="${id}" title="${name}, ${hint}">${name}</button>`).join('')}</div>
        <button type="button" class="par-lock"></button>
        <button type="button" class="par-close" aria-label="Close" title="Close (Esc)">${icon('close', 18)}</button>
      </div>
      <div class="par-cols"></div>`;
    document.body.appendChild(panel);
    bindResize(panel);
    panel.addEventListener('click', e => {
      const tab = e.target.closest('[data-layer]');
      const column = columnOf(e.target.closest('.par-col')?.dataset.column);
      if (tab) toggle(tab.dataset.layer);
      else if (e.target.closest('.par-lock')) setLocked(!locked);
      else if (e.target.closest('.par-close')) closeAll();
      else if (!column) return;
      else if (e.target.closest('.par-retry')) column.retry();
      else if (e.target.closest('[data-go]')) turn(column, e.target.closest('[data-go]').dataset.go);
      else if (plainClick(e)) syncToLine(column, column.lineOf(e.target));
    });
  }

  function markButtons() {
    document.body.classList.toggle('par-locked', locked && isOpen());
    for (const [l, el] of buttons) el.classList.toggle('is-open', !!columnOf(l));
    panel.querySelectorAll('[data-layer]').forEach(b => b.setAttribute('aria-pressed', String(!!columnOf(b.dataset.layer))));
    const lock = panel.querySelector('.par-lock');
    lock.setAttribute('aria-pressed', String(locked));
    lock.setAttribute('aria-label', 'Scroll together');
    lock.title = locked ? 'The texts scroll together. Click to scroll each one separately (x)'
      : 'Each text scrolls separately. Click to scroll them together (x)';
    lock.innerHTML = icon(locked ? 'lock' : 'unlock', 18);
  }

  function turn(column, dir) {
    if (!column) return;
    setLead(column);
    column.turn(dir);
  }

  /** Put the open columns in the panel and make room for them. */
  function layout() {
    keepPlace(() => {
      document.body.classList.toggle('par-open', isOpen());
      document.body.classList.toggle('par-two', columns.length > 1);
      restoreWidth();
      const box = panel.querySelector('.par-cols');
      // Moving a column would lose its scroll position: only add and remove.
      [...box.children].forEach(el => { if (!columns.some(c => c.root === el)) el.remove(); });
      columns.forEach((c, i) => { if (box.children[i] !== c.root) box.insertBefore(c.root, box.children[i] || null); });
    });
    markButtons();
    save();
  }

  async function open(...layers) {
    if (!panel) build();
    for (const layer of layers) {
      if (columnOf(layer)) continue;
      columns = columns.slice(0, columnLimit() - 1);
      const column = createColumn(LAYERS[layer], {
        onScroll: () => { if (lead === column) queueSync(); },
        onPick: book => {
          picked = { ...picked, [layer]: book };
          save();
          if (context) { chooseBooks(); sync(); }
        },
      });
      const order = Object.keys(LAYERS);
      columns = [...columns, column].sort((a, b) => order.indexOf(a.layer) - order.indexOf(b.layer));
      active = column;
    }
    if (!columns.includes(lead)) lead = main;
    layout();
    if (!context) {
      try { context = await sectionContext(sectionOf(currentParagraph())); } catch { /* told below */ }
      if (!context) {
        columns.forEach(c => c.fail('The text could not be loaded. Close this panel and open it again.'));
        return;
      }
    }
    chooseBooks();
    sync({ force: true });
  }

  function closeColumns(gone) {
    columns = columns.filter(c => !gone.includes(c));
    if (lead !== main && !columns.includes(lead)) lead = main;
    if (!columns.includes(active)) active = columns[0] || null;
    if (!isOpen()) { main.stop(); main.mark(null); }
    layout();
  }
  const closeAll = () => closeColumns(columns);
  const toggle = l => (columnOf(l) ? closeColumns([columnOf(l)]) : open(l));

  // Two columns no longer fit: the text keeps its room.
  window.addEventListener('resize', () => {
    if (columns.length > columnLimit()) closeColumns(columns.slice(1));
  });

  /* ── The M / A / Ṭ buttons ── */

  // Point the links at the matching passage, so opening one in a new tab
  // (or without this panel) lands there too.
  function updateLinks(para) {
    const targets = itemAt(context, para)?.targets || {};
    const counters = {};
    for (const b of context.books) {
      const n = counters[b.layer] = (counters[b.layer] || 0) + 1;
      const t = targets[b.book_id];
      if (!t) continue;
      const url = pageUrl(b.book_id, t.slug, t.para);
      document.getElementById(`ref-${b.layer}-${n}`)?.setAttribute('href', url);
      if (n === 1) document.getElementById(`ref-${b.layer}-mobile`)?.setAttribute('href', url);
    }
  }

  if (currentSection()) {
    document.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const hit = buttons.find(([, el]) => el.contains(e.target));
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('topbar-more-menu')?.classList.remove('open');
      toggle(hit[0]);
    }, true);

    // The line the reader clicks is the one to follow.
    document.getElementById('main-content').addEventListener('click', e => {
      const group = e.target.closest('.section-content.open .para-group');
      if (!group || !isOpen()) return;
      setCurrentParagraph(group);
      if (plainClick(e)) syncToLine(main, main.lineOf(e.target));
    });
    // So is the line that j / k step to.
    window.addEventListener('epitaka:paragraph', e => {
      if (isOpen()) syncToLine(main, main.lineOf(e.detail.line || currentParagraph()));
    });

    onParagraphChange(async para => {
      let next;
      try { next = await sectionContext(sectionOf(currentParagraph())); } catch { return; }
      if (!next || readingPara() !== para) return; // read on in the meantime
      context = next;
      updateLinks(para);
      if (!isOpen() || !locked || lead !== main) return;
      chooseBooks();
      sync();
    });

    const before = (remembered().layers || []).filter(l => buttons.some(([b]) => b === l));
    if (before.length) open(...before.slice(0, columnLimit()));
  }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !isOpen() || e.defaultPrevented) return;
    if (document.querySelector('.pal-overlay.show, .kb-overlay.show, .qs.open, .modal.show, #settings-modal.show, '
      + '#credits-modal.show, #sb-drawer.open, .cite.open, .book-link-popup.show, .topbar-more__menu.open, .lang-dropdown__menu.open')) return;
    closeAll();
  }, true);

  /** Without an open section the key does what a click on the button does. */
  function press(l) {
    if (currentSection()) { toggle(l); return; }
    buttons.find(([b]) => b === l)[1].click();
  }
  const has = l => () => buttons.some(([b]) => b === l);
  addShortcuts('Compare', [
    { keys: ['m'], label: 'Mūla (root text) beside the text', when: has('mula'), run: () => press('mula') },
    { keys: ['a'], label: 'Aṭṭhakathā (commentary) beside the text', when: has('attha'), run: () => press('attha') },
    { keys: ['t'], label: 'Ṭīkā (sub-commentary) beside the text', when: has('tika'), run: () => press('tika') },
    { keys: ['x'], label: 'Scroll the texts together, or each one separately', when: isOpen, run: () => setLocked(!locked) },
    { keys: ['.'], label: 'Next passage in the panel', when: isOpen, run: () => turn(active, 'next') },
    { keys: [','], label: 'Previous passage in the panel', when: isOpen, run: () => turn(active, 'prev') },
    { keys: ['g'], label: 'Open the panel’s book', when: isOpen, run: () => active?.root.querySelector('a.par-btn[href]')?.click() },
  ]);
}
