/**
 * search.js
 * The search page (/<lang>/search). State lives in the URL, so a search can be
 * shared, bookmarked, and returned to with the Back button:
 *
 *   ?q=nibbana &type=text|titles|definitions &book=M-i &page=2
 *   &pitakas=sutta,vinaya &layers=mula
 *
 * Wide screens show three columns: books with hit counts, the hits of the
 * chosen book, and the selected hit in its context.
 */
import './css/search.css';
import { initSidebar } from './sidebar.js';
import { bindTopbar, bindSettingsModal } from './topbar.js';
import { applyTheme, loadSettings, applySettings } from './settings.js';
import { applyPaliScript } from './pali-text.js';
import { installPaliInput } from './libs/pali_typing.js';
import { PITAKA_GROUPS, LAYER_GROUPS } from './home-dialog/home-dialog-search-filter.js';
import { esc, layerClass, markTerms, openBookFirst, queryTerms, toRoman } from './libs/util.js';
import { icon } from './libs/icons.js';
import { passageUrl, searchUrl, setPaletteHooks } from './palette.js';
import { addShortcuts } from './shortcuts.js';
import { saveHits } from './hit-nav.js';

const { baseUrl, lang } = window.INDEX_CONFIG;
const PER_PAGE = 30;
const READING = 'The book you were reading';
const TYPES = { text: 'Full text', titles: 'Titles', definitions: 'Definitions' };

const $ = id => document.getElementById(id);
const form = $('search-form');
const input = $('search-q');
const booksEl = $('search-books');
const hitsEl = $('search-hits');
const previewEl = $('search-preview');
const statusEl = $('search-status');

let state = readUrl();
let books = [];        // [{ book_id, book_name, count }] of the current search
let hits = [];         // rows on screen: { url, label, book_id, para_id, slug }
let selected = -1;
let hierarchy = {};
let request = null;

/* ── URL state ───────────────────────────────────────────── */

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  const list = name => (p.get(name) || '').split(',').filter(Boolean);
  return {
    q: (p.get('q') || '').trim(),
    type: TYPES[p.get('type')] ? p.get('type') : 'text',
    book: p.get('book') || '',
    from: p.get('from') || '',
    page: Math.max(1, parseInt(p.get('page'), 10) || 1),
    pitakas: list('pitakas'),
    layers: list('layers'),
  };
}

function urlFor(s) {
  const p = new URLSearchParams();
  if (s.q) p.set('q', s.q);
  if (s.type !== 'text') p.set('type', s.type);
  if (s.book) p.set('book', s.book);
  if (s.from) p.set('from', s.from);
  if (s.page > 1) p.set('page', s.page);
  if (s.pitakas.length) p.set('pitakas', s.pitakas.join(','));
  if (s.layers.length) p.set('layers', s.layers.join(','));
  return `${window.location.pathname}${p.size ? `?${p}` : ''}`;
}

function go(change, { replace = false } = {}) {
  const prev = state;
  state = { ...state, ...change };
  window.history[replace ? 'replaceState' : 'pushState'](null, '', urlFor(state));
  run(sameSearch(prev, state));
}

/* "mn 10" typed here is a place, not a phrase: offer the passage itself. */
// "mn 10", "sn 56.11", and printed pages: "d i 47", "pts dhp 12", "vri mn 1.56".
const REFERENCE = /^((pts|vri|thai|my|mya|myanmar|burmese)\s+)?[a-z]{1,12}(-[a-z]+)*\.?[\s.]*([ivx]+[\s.,]+|pp?[.\s]+)?\d+([.:\s–-]*\d+)*$/i;
async function referenceCards() {
  const q = toRoman(state.q);
  if (!REFERENCE.test(q)) return '';
  try {
    const res = await fetch(`${baseUrl}/api/jump?q=${encodeURIComponent(q)}&lang=${lang}`);
    const { refs = [] } = res.ok ? await res.json() : {};
    return refs.length ? `<div class="s-group">Go to</div>${refs.map(r => `
      <a class="s-goto" href="${esc(passageUrl(r))}"><span class="s-ref">${esc(r.ref)}</span>
        <span class="pali-text">${esc(r.title)}</span><small class="pali-text">${esc(r.book_name)}</small>${icon('arrow')}</a>`).join('')}` : '';
  } catch { return ''; }
}

const sameSearch = (a, b) => a.q === b.q && a.type === b.type
  && `${a.pitakas}|${a.layers}` === `${b.pitakas}|${b.layers}`;

/* ── Requests ────────────────────────────────────────────── */

async function api(path, params) {
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  const res = await fetch(`${baseUrl}/api/${path}?${new URLSearchParams(params)}`, { signal });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  const data = await res.json();
  if (signal.aborted) throw new DOMException('superseded', 'AbortError');
  return data;
}

function showError(err) {
  if (err.name === 'AbortError') return;
  statusEl.textContent = '';
  hitsEl.innerHTML = `<div class="s-empty"><strong>${err.status === 429
    ? 'Too many searches in a short time.' : 'The search did not go through.'}</strong>
    <p>${err.status === 429 ? 'Wait about a minute, then try again.' : 'Check your connection and try again.'}</p>
    <button type="button" class="s-btn" data-retry>Try again</button></div>`;
}

/* ── Run ─────────────────────────────────────────────────── */

async function run(keepBooks = false) {
  syncControls();
  hits = [];
  selected = -1;
  previewEl.innerHTML = '';
  document.body.classList.toggle('s-idle', !state.q);
  document.body.dataset.search = state.type;
  document.title = state.q ? `${state.q} — E-Piṭaka search` : 'Search — E-Piṭaka';
  if (!state.q) {
    books = [];
    booksEl.innerHTML = hitsEl.innerHTML = '';
    statusEl.textContent = '';
    return;
  }
  hitsEl.innerHTML = '<div class="s-loading" role="status">Searching…</div>';
  if (!keepBooks) { booksEl.innerHTML = ''; books = []; }
  try {
    await { text: runText, titles: runTitles, definitions: runDefinitions }[state.type](keepBooks);
  } catch (err) {
    showError(err);
  }
}

async function runText(keepBooks) {
  const params = { q: toRoman(state.q), lang, limit: PER_PAGE, page: state.page };
  if (state.pitakas.length) params.pitakas = state.pitakas.join(',');
  if (state.layers.length) params.layers = state.layers.join(',');

  let data = null;
  const goTo = state.book ? Promise.resolve('') : referenceCards();
  if (!keepBooks || !books.length) {
    data = await api('fts_search', state.book ? { ...params, book_id: state.book } : params);
    books = openBookFirst(data.books || []);
  }
  const total = books.reduce((n, b) => n + b.count, 0);
  if (!total) {
    const q = state.q;
    const cards = await goTo;
    if (state.q !== q) return;
    if (cards) { hitsEl.innerHTML = cards; statusEl.textContent = ''; } else renderNothing();
    return;
  }

  // Small result sets arrive complete. Larger ones are read book by book, so
  // open the first book instead of showing a list of names and no text.
  if (!state.book && total > PER_PAGE) {
    state.book = books[0].book_id;
    window.history.replaceState(null, '', urlFor(state));
    data = null;
  }
  renderBooks(total);
  data ||= await api('fts_search', state.book ? { ...params, book_id: state.book } : params);
  renderHits(data, total);
  const cards = await goTo;
  if (cards && hitsEl.querySelector('.s-hit')) hitsEl.insertAdjacentHTML('afterbegin', cards);
}

function renderNothing() {
  statusEl.textContent = '';
  booksEl.innerHTML = '';
  const filtered = state.pitakas.length || state.layers.length;
  const quoted = state.q.includes('"');
  hitsEl.innerHTML = `<div class="s-empty"><strong>Nothing found for “${esc(state.q)}”.</strong>
    <ul>
      ${filtered ? '<li><button type="button" class="s-link" data-clear>Remove the filters</button></li>' : ''}
      ${quoted ? `<li><a class="s-link" href="${esc(searchUrl(state.q.replace(/"/g, '')))}">Search the words without the exact phrase</a></li>` : ''}
      ${state.type !== 'titles' ? '<li><button type="button" class="s-link" data-type="titles">Look in sutta and section titles</button></li>' : ''}
      ${state.type !== 'text' ? '<li><button type="button" class="s-link" data-type="text">Search the full text</button></li>' : ''}
      <li>Try a shorter word: Pāli endings change, so “nibbān” finds more than “nibbānassa”. Diacritics are optional.</li>
    </ul></div>`;
}

/* ── Books column ────────────────────────────────────────── */

function renderBooks(total) {
  const groups = new Map();
  for (const b of books) {
    const info = hierarchy[b.book_id] || {};
    const key = b.book_id === state.from ? READING
      : [info.category, info.nikaya].filter(Boolean).join(' · ') || 'Books';
    if (!groups.has(key)) groups.set(key, { cls: layerClass(info.category), list: [] });
    groups.get(key).list.push(b);
  }
  const count = `${total.toLocaleString()} passages in ${books.length} book${books.length === 1 ? '' : 's'}`;
  booksEl.innerHTML = `
    <details class="s-books" ${window.innerWidth >= 900 ? 'open' : ''}>
      <summary>${count}</summary>
      ${total <= PER_PAGE ? `<button type="button" class="s-book${state.book ? '' : ' on'}" data-book=""><span>All books</span><b>${total}</b></button>` : ''}
      ${[...groups].map(([name, g]) => `
        <div class="s-books-group layer-${g.cls}"><span${name === READING ? '' : ' class="pali-text"'}>${esc(name)}</span></div>
        ${g.list.map(b => `
          <button type="button" class="s-book${b.book_id === state.book ? ' on' : ''}" data-book="${esc(b.book_id)}"
                  ${b.book_id === state.book ? 'aria-current="true"' : ''}>
            <span class="pali-text">${esc(b.book_name)}</span><b>${b.count.toLocaleString()}</b>
          </button>`).join('')}`).join('')}
    </details>`;
  booksEl.querySelector('.s-book.on')?.scrollIntoView({ block: 'nearest' });
}

/* ── Hits column ─────────────────────────────────────────── */

const MAX_LINES = 3;

function hitCard(r, body) {
  const i = hits.length;
  hits.push(r);
  return `
    <article class="s-hit" data-i="${i}">
      <a class="s-hit-title" href="${esc(r.url)}">
        ${r.ref ? `<span class="s-ref">${esc(r.ref)}</span>` : ''}<span class="pali-text">${r.title}</span>
      </a>
      ${r.meta ? `<div class="s-hit-meta">${r.meta}</div>` : ''}
      ${body}
    </article>`;
}

function renderHits(data, total) {
  const groups = openBookFirst(data.results || []);
  if (!groups.length) { renderNothing(); return; }
  const pages = state.book ? data.pages || 1 : 1;
  hitsEl.innerHTML = groups.map(g => `
    <div class="s-group"><span class="pali-text">${esc(g.book_name)}</span>
      <small>${(state.book ? data.total : g.items.length).toLocaleString()}</small></div>
    ${g.items.map(item => {
      const lines = (item.lines || []).filter(l => l.matched);
      const more = lines.length - MAX_LINES;
      return hitCard({
        url: passageUrl(item, lines[0]?.line_id), book_id: item.book_id, para_id: item.para_id, slug: item.slug,
        title: esc(item.section || g.book_name), ref: item.ref,
        label: [item.ref, item.section || g.book_name].filter(Boolean).join(' '),
        meta: `Paragraph ${item.para_id}`,
      }, lines.slice(0, MAX_LINES).map(l => `
        <div class="s-line"><div class="pali-text">${l.pali || ''}</div>
          ${l.translation ? `<div class="translation-text">${l.translation}</div>` : ''}</div>`).join('')
        + (more > 0 ? `<div class="s-more">+${more} more line${more === 1 ? '' : 's'} in this paragraph</div>` : ''));
    }).join('')}`).join('') + pager(pages);
  finish(state.book ? `${data.total.toLocaleString()} in this book · ${total.toLocaleString()} in all` : `${total} passages`);
}

function pager(pages) {
  const i = books.findIndex(b => b.book_id === state.book);
  const next = i >= 0 ? books[i + 1] : null;
  const btn = (page, label) => (page >= 1 && page <= pages
    ? `<button type="button" class="s-btn" data-page="${page}">${label}</button>` : '');
  return `<nav class="s-pager" aria-label="Result pages">
    ${pages > 1 ? `${btn(state.page - 1, 'Previous page')}<span>Page ${state.page} of ${pages}</span>${btn(state.page + 1, 'Next page')}` : ''}
    ${next && state.page >= pages ? `<button type="button" class="s-btn s-btn-next" data-book="${esc(next.book_id)}">
      Next book: <span class="pali-text">${esc(next.book_name)}</span> (${next.count.toLocaleString()})</button>` : ''}
  </nav>`;
}

async function runTitles() {
  const data = await api('jump', { q: toRoman(state.q), lang, limit: 60 });
  const terms = queryTerms(toRoman(state.q));
  const ok = allowed();
  const seen = new Set();
  const rows = [...data.refs, ...openBookFirst(data.headings)].filter(r => {
    const key = `${r.book_id}#${r.para_id}`;
    return ok(r.book_id) && !seen.has(key) && seen.add(key);
  });
  const bookRows = data.books.filter(b => ok(b.book_id));
  if (!rows.length && !bookRows.length) { renderNothing(); return; }
  hitsEl.innerHTML = `
    ${bookRows.length ? `<div class="s-group">Books</div><div class="s-booklinks">${bookRows.map(b =>
      `<a class="pali-text layer-${layerClass(b.category)}" href="${baseUrl}/${lang}/book/${encodeURIComponent(b.book_id)}">${esc(b.book_name)}</a>`).join('')}</div>` : ''}
    ${rows.length ? '<div class="s-group">Suttas and sections</div>' : ''}
    ${rows.map(r => hitCard({
      ...r, url: passageUrl(r), title: markTerms(r.title, terms), label: `${r.ref} ${r.title}`.trim(),
      meta: `<span class="pali-text">${esc([r.category, r.nikaya, r.book_name].filter((v, i, a) => v && a.indexOf(v) === i).join(' › '))}</span>`,
    }, '')).join('')}`;
  finish(`${rows.length}${data.headings.length >= 60 ? '+' : ''} titles`);
}

async function runDefinitions() {
  const q = toRoman(state.q);
  const ok = allowed();
  const rows = openBookFirst(await api('bold_definition', { q, lang, limit: 80 })).filter(r => ok(r.book_id));
  if (!rows.length) { renderNothing(); return; }
  hitsEl.innerHTML = rows.map(r => hitCard({
    book_id: r.book_id, para_id: r.para_id, slug: r.slug, url: passageUrl(r, r.line_id),
    title: markTerms(r.title || q, queryTerms(q)), label: r.title || q,
    meta: `<span class="pali-text">${esc(r.book_name || r.book_id)}</span> · Paragraph ${r.para_id}`,
  }, `<div class="s-line">${r.definition_pali ? `<div class="pali-text">${r.definition_pali}</div>` : ''}
      ${r.definition_en ? `<div class="translation-text">${r.definition_en}</div>` : ''}</div>`)).join('');
  finish(`${rows.length} definitions in the commentaries`);
}

/** Called once the hits are on screen. */
function finish(status) {
  statusEl.textContent = status;
  saveHits({
    query: state.q,
    back: urlFor(state),
    hits: hits.map(h => ({ url: h.url, label: h.label })),
  });
  applyVisibility();
  if (hasPreview()) select(0, false);
}

// Pāli / translation visibility from Settings also applies to results.
const applyVisibility = () => applySettings(loadSettings(lang));

/* ── Selection + preview ─────────────────────────────────── */

const hasPreview = () => getComputedStyle(previewEl).display !== 'none';
let previewTimer, previewAbort;

function select(i, scroll = true) {
  if (!hits.length) return;
  selected = Math.min(Math.max(i, 0), hits.length - 1);
  hitsEl.querySelectorAll('.s-hit').forEach((el, n) => {
    const on = n === selected;
    el.classList.toggle('on', on);
    if (on && scroll) el.scrollIntoView({ block: 'nearest' });
  });
  if (!hasPreview()) return;
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => preview(hits[selected]), 120);
}

const sectionCache = new Map();
async function section(hit) {
  const start = Number(/(\d+)$/.exec(hit.slug || '')?.[1]) || hit.para_id;
  const key = `${hit.book_id}/${start}`;
  if (!sectionCache.has(key)) {
    previewAbort?.abort();
    previewAbort = new AbortController();
    const res = await fetch(`${baseUrl}/api/book/${encodeURIComponent(hit.book_id)}/section/${start}?lang=${lang}`,
      { signal: previewAbort.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    sectionCache.set(key, (await res.json()).sentences || []);
  }
  return sectionCache.get(key);
}

const CONTEXT = 40; // paragraphs shown either side of the hit

async function preview(hit) {
  const head = `<div class="s-prev-head">
      <div>${hit.ref ? `<span class="s-ref">${esc(hit.ref)}</span>` : ''}<span class="pali-text">${hit.title}</span></div>
      <a class="s-btn s-btn-main" href="${esc(hit.url)}">Open ${icon('arrow', 16)}</a>
    </div>`;
  try {
    const all = await section(hit);
    if (hits[selected] !== hit) return;
    const near = all.filter(s => Math.abs(s.para_id - hit.para_id) <= CONTEXT);
    const terms = queryTerms(toRoman(state.q));
    const mark = html => String(html || '').split(/(<[^>]+>)/)
      .map(part => (part.startsWith('<') ? part : markEntities(part, terms))).join('');
    let para = null;
    previewEl.innerHTML = `${head}<div class="s-prev-body">${near.map(s => {
      const start = s.para_id !== para;
      para = s.para_id;
      const on = s.para_id === hit.para_id;
      return `<div class="s-prev-line${start ? ' first' : ''}${on ? ' on' : ''}">
        <div class="pali-text">${on ? mark(s.pali) : s.pali || ''}</div>
        ${s.translation ? `<div class="translation-text">${on ? mark(s.translation) : s.translation}</div>` : ''}
      </div>`;
    }).join('') || '<p class="s-empty">This entry is a heading. Open it to read the section.</p>'}</div>`;
    applyVisibility();
    const body = previewEl.querySelector('.s-prev-body');
    const target = body.querySelector('.on');
    if (target) body.scrollTop = target.offsetTop - body.offsetTop - 24;
  } catch (err) {
    if (err.name === 'AbortError' || hits[selected] !== hit) return;
    previewEl.innerHTML = `${head}<p class="s-empty">The preview could not be loaded.</p>`;
  }
}

/** markTerms for text that is already HTML: keep its entities intact. */
function markEntities(html, terms) {
  const el = document.createElement('textarea');
  el.innerHTML = html;
  return markTerms(el.value, terms);
}

/* ── Filters and controls ────────────────────────────────── */

function allowed() {
  const pick = (ids, defs) => defs.filter(d => ids.includes(d.id));
  const p = pick(state.pitakas, PITAKA_GROUPS), l = pick(state.layers, LAYER_GROUPS);
  return id => {
    const info = hierarchy[id] || {};
    return (!p.length || p.some(d => d.match(info))) && (!l.length || l.some(d => d.match(info)));
  };
}

function renderFilters() {
  const chips = (group, defs) => defs.map(d =>
    `<button type="button" class="s-chip" data-group="${group}" data-id="${d.id}" aria-pressed="false">${d.label}</button>`).join('');
  $('search-filters').innerHTML = `${chips('layers', LAYER_GROUPS)}<span class="s-sep"></span>${chips('pitakas', PITAKA_GROUPS)}`;
}

function syncControls() {
  if (document.activeElement !== input || !input.value) input.value = state.q;
  document.querySelectorAll('.s-type').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.type === state.type));
  });
  document.querySelectorAll('.s-chip').forEach(c => {
    c.setAttribute('aria-pressed', String(state[c.dataset.group].includes(c.dataset.id)));
  });
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const q = input.value.trim();
  input.blur(); // hand the keyboard to j / k / Enter
  go({ q, book: '', page: 1 });
});

document.addEventListener('click', e => {
  const type = e.target.closest('[data-type]');
  if (type && !type.closest('#sb-root')) {
    go({ q: input.value.trim(), type: type.dataset.type, book: '', page: 1 });
    return;
  }
  const chip = e.target.closest('.s-chip');
  if (chip) {
    const { group, id } = chip.dataset;
    const on = state[group].includes(id);
    go({ [group]: on ? state[group].filter(x => x !== id) : [...state[group], id], book: '', page: 1 });
    return;
  }
  if (e.target.closest('[data-clear]')) { go({ pitakas: [], layers: [], book: '', page: 1 }); return; }
  if (e.target.closest('[data-retry]')) { run(); return; }
  const book = e.target.closest('main [data-book]');
  if (book) { go({ book: book.dataset.book, page: 1 }); window.scrollTo({ top: 0 }); return; }
  const page = e.target.closest('main [data-page]');
  if (page) { go({ page: +page.dataset.page }); window.scrollTo({ top: 0 }); return; }

  // The title is a real link. The rest of the card selects it for preview,
  // or opens it where there is no preview column.
  const card = e.target.closest('.s-hit');
  if (card && !e.target.closest('a') && !window.getSelection().toString()) {
    if (hasPreview()) select(+card.dataset.i, false);
    else window.location.href = hits[+card.dataset.i].url;
  }
});

window.addEventListener('popstate', () => {
  const prev = state;
  state = readUrl();
  input.value = state.q;
  run(sameSearch(prev, state));
});

const stepBook = dir => {
  const i = books.findIndex(b => b.book_id === state.book);
  const b = books[i + dir];
  if (b) { go({ book: b.book_id, page: 1 }); window.scrollTo({ top: 0 }); }
};

/* ── Start ───────────────────────────────────────────────── */

async function init() {
  applyTheme();
  const s = loadSettings(lang);
  applySettings(s);
  applyPaliScript(s.paliScript);
  initSidebar({ bookId: '' });
  const quick = bindTopbar();
  bindSettingsModal();
  installPaliInput(input, { mode: 'both' });
  setPaletteHooks({ focusSearch: () => { input.focus(); input.select(); } });
  addShortcuts('Results', [
    { keys: ['j', 'ArrowDown'], label: 'Next result', run: () => select(selected + 1) },
    { keys: ['k', 'ArrowUp'], label: 'Previous result', run: () => select(selected - 1) },
    { keys: ['Enter'], label: 'Open the result', when: () => selected >= 0 && !document.activeElement?.closest('a, button, summary'), run: () => { window.location.href = hits[selected].url; } },
    { keys: [']', 'ArrowRight'], label: 'Next book', run: () => stepBook(1) },
    { keys: ['[', 'ArrowLeft'], label: 'Previous book', run: () => stepBook(-1) },
  ]);
  addShortcuts('Panels', [{ keys: ['s'], label: 'Settings', run: quick.toggle }]);

  renderFilters();
  input.value = state.q;
  syncControls();
  try {
    hierarchy = (await (await fetch(`${baseUrl}/api/menu?lang=${lang}`)).json()).hierarchy || {};
  } catch { /* grouping by collection is lost, the search still works */ }
  run();
}

init();
