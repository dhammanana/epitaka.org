/**
 * parallel-panel.js
 * The root text, commentary or sub-commentary beside the open passage. The
 * M / A / Ṭ buttons (keys m, a, t) open it; it follows the paragraph being
 * read. On phones it is a sheet over the lower half of the page.
 *
 * Without an open section, or with ⌘/Ctrl held, the buttons stay plain links.
 */
import { esc } from './libs/util.js';
import { icon } from './libs/icons.js';
import { addShortcuts } from './shortcuts.js';
import { loadSettings } from './settings.js';
import { attachPaliClickListeners } from './dictionary.js';
import { currentParagraph, itemAt, onParagraphChange, pageUrl, sectionContext, setCurrentParagraph } from './section-context.js';

const { baseUrl, lang, paraId } = window.BOOK_CONFIG;
const LAYERS = {
  mula:  { letter: 'M', name: 'Mūla', hint: 'root text' },
  attha: { letter: 'A', name: 'Aṭṭhakathā', hint: 'commentary' },
  tika:  { letter: 'Ṭ', name: 'Ṭīkā', hint: 'sub-commentary' },
};
const KEY = 'epitaka_parallel'; // { layer, books: {layer: id} }, per tab

const remembered = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
const remember = state => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };

export function initParallelPanel() {
  const buttons = Object.keys(LAYERS).flatMap(layer =>
    [...document.querySelectorAll(`.ref-btn--${layer}, .topbar-more__ref-btn--${layer}`)].map(el => [layer, el]));
  if (!buttons.length) return;

  let context = null;
  let panel = null;
  let layer = null;            // the open layer, null = closed
  let picked = remembered().books || {};
  let shown = null;            // key of the passage asked for last
  let passage = null;
  let aborter = null;

  const isOpen = () => layer !== null;
  const readingPara = () => Number(currentParagraph()?.dataset.paraId) || paraId;
  const layerBooks = () => context.books.filter(b => b.layer === layer);

  /** Where the reader is, in the open layer: { book, target }. */
  function destination() {
    const targets = itemAt(context, readingPara())?.targets || {};
    const books = layerBooks();
    const book = books.find(b => b.book_id === picked[layer])
      || books.find(b => targets[b.book_id]?.exact)
      || books.find(b => targets[b.book_id]) || books[0];
    return { book, target: targets[book.book_id] };
  }

  /* ── Panel ── */

  function build() {
    panel = document.createElement('aside');
    panel.className = 'par';
    panel.id = 'parallel-panel';
    panel.tabIndex = -1;
    panel.innerHTML = `
      <div class="par-head">
        <div class="par-layers">${Object.entries(LAYERS)
          .filter(([id]) => buttons.some(([l]) => l === id))
          .map(([id, l]) => `<button type="button" class="layer-${id}" data-layer="${id}" title="${l.name}, ${l.hint}">${l.name}</button>`).join('')}</div>
        <button type="button" class="par-close" aria-label="Close" title="Close (Esc)">${icon('close', 18)}</button>
      </div>
      <div class="par-where"></div>
      <div class="par-body" tabindex="0"></div>`;
    document.body.appendChild(panel);
    panel.addEventListener('click', e => {
      const tab = e.target.closest('[data-layer]');
      const go = e.target.closest('[data-go]');
      if (tab) open(tab.dataset.layer);
      else if (go) turn(go.dataset.go);
      else if (e.target.closest('.par-close')) close();
      else if (e.target.closest('.par-retry')) follow(true);
    });
    panel.addEventListener('change', e => {
      if (!e.target.matches('.par-book')) return;
      picked = { ...picked, [layer]: e.target.value };
      remember({ layer, books: picked });
      follow(true);
    });
  }

  function markButtons() {
    for (const [l, el] of buttons) el.classList.toggle('is-open', l === layer);
    panel?.querySelectorAll('[data-layer]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layer === layer)));
  }

  function renderHead(book, target) {
    const books = layerBooks();
    const reading = itemAt(context, readingPara());
    const name = b => esc(b.name);
    const url = target ? pageUrl(book.book_id, target.slug, target.para) : pageUrl(book.book_id);
    panel.setAttribute('aria-label', `${LAYERS[layer].name} beside the text`);
    panel.querySelector('.par-where').innerHTML = `
      <div class="par-row">
        ${books.length > 1
          ? `<select class="par-book" aria-label="Book">${books.map(b =>
              `<option value="${esc(b.book_id)}" ${b === book ? 'selected' : ''}>${name(b)}</option>`).join('')}</select>`
          : `<span class="par-name pali-text">${name(book)}</span>`}
        ${target ? `<span class="par-num">§ ${esc(target.number)}</span>` : ''}
        <button type="button" class="par-btn" data-go="prev" aria-label="Previous passage" title="Previous passage (,)">${icon('left', 18)}</button>
        <button type="button" class="par-btn" data-go="next" aria-label="Next passage" title="Next passage (.)">${icon('right', 18)}</button>
        <a class="par-btn" href="${esc(url)}" aria-label="Open this book" title="Open this book here">${icon('external', 17)}</a>
      </div>
      ${target && !target.exact ? `<p class="par-note">No separate passage for § ${esc(reading.number)}. Showing the nearest one before it, § ${esc(target.number)}.</p>` : ''}`;
  }

  const body = () => panel.querySelector('.par-body');

  function renderPassage(data) {
    const s = loadSettings(lang);
    const hidden = on => (on ? '' : ' style="display:none"');
    body().innerHTML = data.lines.map((l, i) => {
      const first = i === 0 || data.lines[i - 1].para !== l.para;
      return `<div class="par-line${l.title ? ' par-title' : ''}${first ? ' par-first' : ''}">
        ${l.pali ? `<div class="pali-text" lang="pi"${hidden(s.pali || l.title || !l.translation)}>${l.pali}</div>` : ''}
        ${l.translation ? `<div class="translation-text"${hidden(s.translation || l.title)}>${l.translation}</div>` : ''}
      </div>`;
    }).join('') + (data.next ? '<button type="button" class="par-more" data-go="next">Continue</button>' : '');
    body().scrollTop = 0;
    attachPaliClickListeners(body());
    const number = panel.querySelector('.par-num');
    if (number && data.number) number.textContent = `§ ${data.number}`;
    panel.querySelector('[data-go="prev"]').disabled = !data.prev;
    panel.querySelector('[data-go="next"]').disabled = !data.next;
    const link = panel.querySelector('a.par-btn');
    link.href = pageUrl(data.book_id, data.slug, data.start);
  }

  async function load(book, para) {
    aborter?.abort();
    aborter = new AbortController();
    const { signal } = aborter;
    shown = `${book}:${para}`;
    passage = null;
    body().setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(`${baseUrl}/api/book/${encodeURIComponent(book)}/passage/${para}?lang=${encodeURIComponent(lang)}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (signal.aborted) return;
      passage = data;
      renderPassage(data);
    } catch {
      if (signal.aborted) return;
      shown = null;
      body().innerHTML = '<p class="par-empty">The passage could not be loaded. <button type="button" class="par-retry">Try again</button></p>';
    }
    body().removeAttribute('aria-busy');
  }

  /** Show the passage for the paragraph being read. */
  function follow(force = false) {
    if (!isOpen() || !context) return;
    const { book, target } = destination();
    const key = target ? `${book.book_id}:${target.para}` : `${book.book_id}:none`;
    // Several numbers can lead to one passage: the note changes, the text stays.
    const reading = `${key}:${target?.exact ? '' : itemAt(context, readingPara())?.number}`;
    if (!force && reading === panel.dataset.reading) return;
    const sameText = !force && target && panel.dataset.key === key;
    panel.dataset.reading = reading;
    panel.dataset.key = key;
    renderHead(book, target);
    if (sameText) { if (passage) renderPassage(passage); return; }
    if (target) { load(book.book_id, target.para); return; }
    aborter?.abort();
    passage = null;
    body().removeAttribute('aria-busy');
    body().innerHTML = `<p class="par-empty">No matching passage was found in this book.
      <a href="${esc(pageUrl(book.book_id))}">Open the book</a></p>`;
    panel.querySelectorAll('[data-go]').forEach(b => { b.disabled = true; });
  }

  function turn(dir) {
    if (!passage?.[dir]) return;
    delete panel.dataset.key; // reading on: the next paragraph brings the panel back
    load(passage.book_id, passage[dir]);
  }

  async function open(next) {
    layer = next;
    remember({ layer, books: picked });
    if (!panel) build();
    // Keep the paragraph being read in place while the text gets narrower.
    const anchor = currentParagraph();
    const before = anchor?.getBoundingClientRect().top;
    document.body.classList.add('par-open');
    if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
    markButtons();
    if (!context) {
      body().setAttribute('aria-busy', 'true');
      try { context = await sectionContext(); } catch {
        body().removeAttribute('aria-busy');
        body().innerHTML = '<p class="par-empty">The passage could not be loaded. Close this panel and open it again.</p>';
        return;
      }
    }
    if (isOpen()) follow(true);
  }

  function close() {
    layer = null;
    remember({ books: picked });
    aborter?.abort();
    const anchor = currentParagraph();
    const before = anchor?.getBoundingClientRect().top;
    document.body.classList.remove('par-open');
    if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
    markButtons();
  }

  const toggle = l => (layer === l ? close() : open(l));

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

  if (paraId && document.querySelector('.section-content.open .para-group')) {
    document.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const hit = buttons.find(([, el]) => el.contains(e.target));
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('topbar-more-menu')?.classList.remove('open');
      toggle(hit[0]);
    }, true);

    // The paragraph the reader clicks is the one to follow.
    document.getElementById('main-content').addEventListener('click', e => {
      const group = e.target.closest('.section-content.open .para-group');
      if (group && isOpen()) setCurrentParagraph(group);
    });

    sectionContext().then(c => {
      context ||= c;
      onParagraphChange(para => { updateLinks(para); follow(); });
    }).catch(() => { /* the links keep pointing at the books */ });

    const last = remembered().layer;
    if (last && buttons.some(([l]) => l === last)) open(last);
  }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !isOpen() || e.defaultPrevented) return;
    if (document.querySelector('.pal-overlay.show, .kb-overlay.show, .qs.open, .modal.show, #settings-modal.show, '
      + '#credits-modal.show, #sb-drawer.open, .cite.open, .book-link-popup.show, .topbar-more__menu.open, .lang-dropdown__menu.open')) return;
    close();
  }, true);

  /** Without an open section the key does what a click on the button does. */
  function press(l) {
    if (paraId) { toggle(l); return; }
    buttons.find(([b]) => b === l)[1].click();
  }
  const has = l => () => buttons.some(([b]) => b === l);
  addShortcuts('Compare', [
    { keys: ['m'], label: 'Mūla (root text) beside the text', when: has('mula'), run: () => press('mula') },
    { keys: ['a'], label: 'Aṭṭhakathā (commentary) beside the text', when: has('attha'), run: () => press('attha') },
    { keys: ['t'], label: 'Ṭīkā (sub-commentary) beside the text', when: has('tika'), run: () => press('tika') },
    { keys: ['.'], label: 'Next passage in the panel', when: isOpen, run: () => turn('next') },
    { keys: [','], label: 'Previous passage in the panel', when: isOpen, run: () => turn('prev') },
    { keys: ['g'], label: 'Open the panel’s book', when: isOpen, run: () => panel.querySelector('a.par-btn')?.click() },
  ]);
}
