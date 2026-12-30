/**
 * palette.js
 * The search palette ( / or ⌘K ): one box that jumps to a sutta reference
 * ("mn 10", "dhp 183"), a book, or a section title, and starts a full-text
 * search or dictionary lookup.
 *
 * Available on every page. Any element with [data-open-palette] opens it;
 * data-open-palette="books" starts in book-jump mode.
 */
import { esc, fold, isMac, layerClass, markTerms, pageConfig, openBookFirst, openBookId, queryTerms, toRoman } from './libs/util.js';
import { icon } from './libs/icons.js';
import { getRecent } from './libs/recent.js';
import { installPaliInput } from './libs/pali_typing.js';
import { getThemePreference, setThemePreference, loadSettings, applySettings } from './settings.js';
import { addShortcuts, openShortcutHelp } from './shortcuts.js';
import './pali-text.js'; // transliterates .pali-text rows into the reader's script

const { baseUrl, lang } = pageConfig();
const EXAMPLES = ['mn 10', 'sn 56.11', 'dhp 183', 'd i 47', 'satipaṭṭhāna'];

let overlay, input, list, returnFocus;
let booksOnly = false;
let items = [];
let active = 0;
let timer, aborter;

/** Pages with a sidebar hand over its dictionary and library. */
const hooks = {};
export function setPaletteHooks(next) { Object.assign(hooks, next); }

/** The search page lists the results of the book it is opened from first. */
export const searchUrl = (q, from = openBookId()) =>
  `${baseUrl}/${lang}/search?q=${encodeURIComponent(q)}${from ? `&from=${encodeURIComponent(from)}` : ''}`;
export const passageUrl = (r, line = r.line_id || '') =>
  `${baseUrl}/${lang}/book/${encodeURIComponent(r.book_id)}${r.slug ? `/${encodeURIComponent(r.slug)}` : ''}#${r.para_id}${line ? `-${line}` : ''}`;

export function toggleTheme() {
  const dark = document.documentElement.dataset.theme === 'dark'
    || (getThemePreference() === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  setThemePreference(dark ? 'light' : 'dark');
  if (window.BOOK_CONFIG) applySettings(loadSettings(lang)); // text colours follow the theme
}

/* ── Rows ────────────────────────────────────────────────── */

const row = (ico, title, meta, extra = {}) => ({ ico, title, meta, ...extra });
const crumbs = r => [r.nikaya, r.book_name].filter((v, i, a) => v && a.indexOf(v) === i)
  .map(v => `<span class="pali-text">${esc(v)}</span>`).join(' › ');

function emptyGroups() {
  const recent = getRecent().slice(0, 5).map(r =>
    row('clock', `<span class="pali-text">${esc(r.section || r.book)}</span>`,
      r.section ? `<span class="pali-text">${esc(r.book)}</span>` : '', { url: r.url }));
  const commands = [
    hooks.openPanel && row('library', 'Browse the library', '', { run: () => hooks.openPanel('library'), kbd: 'l' }),
    hooks.openPanel && row('dict', 'Open the dictionary', '', { run: () => hooks.openPanel('dict'), kbd: 'd' }),
    row('book', 'All books on one page', '', { url: `${baseUrl}/${lang}/canon` }),
    hooks.openSettings && row('gear', 'Text size, font and colours', '', { run: hooks.openSettings, kbd: 's' }),
    row('theme', 'Switch light / dark', '', { run: toggleTheme, kbd: '⇧D' }),
    row('keyboard', 'Keyboard shortcuts', '', { run: openShortcutHelp, kbd: '?' }),
  ].filter(Boolean);
  return [['Continue reading', recent], ['Commands', commands]];
}

const plain = html => new DOMParser().parseFromString(html || '', 'text/html').body.textContent;

/** The part of a line around the first match, or '' without one. */
function snippet(html, terms) {
  const text = plain(html);
  const folded = fold(text);
  const at = Math.min(...terms.map(t => folded.indexOf(fold(t))).filter(i => i !== -1));
  if (!Number.isFinite(at)) return '';
  const start = at > 40 ? text.indexOf(' ', at - 34) + 1 : 0;
  return (start ? '… ' : '') + markTerms(text.slice(Math.min(start, at)), terms);
}

/** Text matches in the open book: the first few, and a link to all of them. */
function inBookGroup(q, found, terms) {
  if (!found?.total) return ['In this book', []];
  const rows = found.items.map(item => {
    const line = item.lines.find(l => snippet(l.pali, terms) || snippet(l.translation, terms)) || item.lines[0];
    const pali = snippet(line.pali, terms);
    const title = pali ? `<span class="pali-text">${pali}</span>` : snippet(line.translation, terms) || esc(plain(line.pali));
    return row('book', title, `<span class="pali-text">${esc(item.section)}</span>`,
      { url: passageUrl(item, line.line_id).replace('#', `?q=${encodeURIComponent(q)}#`), badge: item.ref });
  });
  if (found.total > rows.length) {
    rows.push(row('search', `All ${found.total.toLocaleString()} passages in this book`, '',
      { url: `${searchUrl(q)}&book=${encodeURIComponent(openBookId())}` }));
  }
  return ['In this book', rows];
}

function resultGroups(q, data, words, found = null) {
  const terms = queryTerms(q);
  const passage = (r, ico) => row(ico, `<span class="pali-text">${markTerms(r.title, terms)}</span>`, crumbs(r),
    { url: passageUrl(r), badge: r.ref, layer: layerClass(r.category) });
  const books = data.books.map(b => row('book', `<span class="pali-text">${markTerms(b.book_name, terms)}</span>`,
    `<span class="pali-text">${esc([b.category, b.nikaya].filter(Boolean).join(' · '))}</span>`,
    { url: `${baseUrl}/${lang}/book/${encodeURIComponent(b.book_id)}`, layer: layerClass(b.category) }));
  const refs = data.refs.map(r => passage(r, 'arrow'));
  if (booksOnly) return [['Go to', refs], ['Books', books]];

  const search = [row('search', `Search all texts for “${esc(q)}”`, '', { url: searchUrl(q) })];
  if (hooks.lookup && terms.length === 1) {
    search.push(row('dict', `Look up “${esc(q)}” in the dictionary`, '', { run: () => hooks.lookup(q) }));
  }
  const completions = words.filter(w => fold(w) !== fold(q)).slice(0, 4)
    .map(w => row('search', markTerms(w, terms), 'word', { url: searchUrl(w) }));
  return [
    ['Go to', refs],
    ['Full text', search],
    inBookGroup(q, found, terms),
    ['Books', books.slice(0, 5)],
    ['Suttas and sections', openBookFirst(data.headings).slice(0, 8).map(h => passage(h, 'heading'))],
    ['Words', completions],
  ];
}

function render(groups, note = '') {
  items = groups.flatMap(([, rows]) => rows);
  active = 0;
  let i = 0;
  list.innerHTML = groups.filter(([, rows]) => rows.length).map(([name, rows]) => `
    <div class="pal-group" role="presentation">${name}</div>
    ${rows.map(r => `
      <a class="pal-row" id="pal-${i}" data-i="${i++}" role="option" tabindex="-1"
         ${r.url ? `href="${esc(r.url)}"` : ''}>
        <span class="pal-ico${r.layer ? ` layer-${r.layer}` : ''}">${icon(r.ico)}</span>
        <span class="pal-text"><span class="pal-title">${r.title}</span>${r.meta ? `<span class="pal-meta">${r.meta}</span>` : ''}</span>
        ${r.badge ? `<span class="pal-badge">${esc(r.badge)}</span>` : ''}
        ${r.kbd ? `<kbd>${r.kbd}</kbd>` : ''}
      </a>`).join('')}`).join('') + note;
  setActive(0);
}

function setActive(i) {
  if (!items.length) { input.removeAttribute('aria-activedescendant'); return; }
  active = (i + items.length) % items.length;
  list.querySelectorAll('.pal-row').forEach((el, n) => {
    el.classList.toggle('active', n === active);
    el.setAttribute('aria-selected', String(n === active));
    if (n === active) el.scrollIntoView({ block: 'nearest' });
  });
  input.setAttribute('aria-activedescendant', `pal-${active}`);
}

function choose(i, newTab = false) {
  const item = items[i];
  if (!item) return;
  if (item.url && newTab) { window.open(item.url, '_blank', 'noopener'); return; }
  closePalette();
  // After this click has finished bubbling: a click outside the sidebar
  // closes it, and the command may be the one opening it.
  if (item.run) { setTimeout(item.run); return; }
  // Same page, different paragraph: let the reader's own link handler jump.
  const a = document.createElement('a');
  a.href = item.url;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* ── Query ───────────────────────────────────────────────── */

const getJSON = (url, signal) => fetch(url, { signal }).then(r => (r.ok ? r.json() : Promise.reject(r)));

function update() {
  clearTimeout(timer);
  aborter?.abort();
  const q = input.value.trim();
  if (!q) {
    render(emptyGroups(), `<div class="pal-try">Try ${EXAMPLES.map(x =>
      `<button type="button" data-try="${x}">${x}</button>`).join('')}</div>`);
    return;
  }
  // The full-text row works before the server answers, so typing a word and
  // pressing Enter never has to wait.
  if (!booksOnly) render(resultGroups(q, { refs: [], books: [], headings: [] }, []));
  timer = setTimeout(async () => {
    aborter = new AbortController();
    const { signal } = aborter;
    const roman = toRoman(q);
    try {
      const last = roman.split(/\s+/).pop();
      // The open book's own text is searched as well. It is shown when it
      // arrives, without moving the row the reader has gone to.
      let data = { refs: [], books: [], headings: [] }, words = [], found = null;
      const draw = () => {
        const url = active ? items[active]?.url : null;
        render(resultGroups(q, data, words, found));
        const at = url ? items.findIndex(i => i.url === url) : 0;
        if (at > 0) setActive(at);
      };
      const book = openBookId();
      if (book && !booksOnly && roman.length > 1) {
        getJSON(`${baseUrl}/api/book/${encodeURIComponent(book)}/find?q=${encodeURIComponent(roman)}&lang=${lang}`, signal)
          .then(result => { if (!signal.aborted) { found = result; draw(); } })
          .catch(() => { /* the other suggestions still help */ });
      }
      [data, words] = await Promise.all([
        getJSON(`${baseUrl}/api/jump?q=${encodeURIComponent(roman)}&lang=${lang}${booksOnly ? '&limit=40' : ''}`, signal),
        booksOnly || roman.includes(' ') || last.length < 3 || /\d/.test(last) ? []
          : getJSON(`${baseUrl}/api/suggest_word?q=${encodeURIComponent(last)}`, signal).catch(() => []),
      ]);
      if (signal.aborted) return;
      draw();
      if (!items.length) list.innerHTML = '<div class="pal-empty">No book matches. Try a Pāli or English name, a reference such as “dn 16”, or a printed page such as “d i 47”.</div>';
    } catch (err) {
      if (signal.aborted) return;
      list.insertAdjacentHTML('beforeend', `<div class="pal-empty">${err?.status === 429
        ? 'Too many requests. Wait a moment and type again.' : 'Suggestions could not be loaded.'}</div>`);
    }
  }, 160);
}

/* ── Open / close ────────────────────────────────────────── */

function build() {
  overlay = document.createElement('div');
  overlay.className = 'pal-overlay';
  overlay.innerHTML = `
    <div class="pal" role="dialog" aria-modal="true" aria-label="Search">
      <div class="pal-top">
        ${icon('search', 20)}
        <input type="text" class="pal-input" role="combobox" aria-expanded="true" aria-controls="pal-list"
               aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
        <button type="button" class="pal-esc" aria-label="Close search"><kbd>Esc</kbd></button>
      </div>
      <div class="pal-list" id="pal-list" role="listbox" aria-label="Results"></div>
      <div class="pal-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span>
        <span><kbd>${isMac ? '⌘' : 'Ctrl'}</kbd><kbd>↵</kbd> new tab</span>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  input = overlay.querySelector('.pal-input');
  list = overlay.querySelector('.pal-list');

  installPaliInput(input, { mode: 'both', onConvert: update });
  input.addEventListener('input', update);
  overlay.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown') setActive(active + 1);
    else if (e.key === 'ArrowUp') setActive(active - 1);
    else if (e.key === 'Enter' && e.target === input) choose(active, e.metaKey || e.ctrlKey);
    else if (e.key === 'Escape') { e.stopPropagation(); closePalette(); }
    else if (e.key === 'Tab') input.focus(); // the list is driven from the input
    else return;
    e.preventDefault();
  });
  list.addEventListener('mousemove', e => {
    const el = e.target.closest('.pal-row');
    if (el && +el.dataset.i !== active) setActive(+el.dataset.i);
  });
  overlay.addEventListener('click', e => {
    const example = e.target.closest('[data-try]');
    if (example) { input.value = example.dataset.try; input.focus(); update(); return; }
    const el = e.target.closest('.pal-row');
    if (el) {
      if (el.href && (e.metaKey || e.ctrlKey || e.shiftKey)) return; // the browser's own new-tab click
      e.preventDefault();
      choose(+el.dataset.i);
    } else if (e.target === overlay || e.target.closest('.pal-esc')) closePalette();
  });
}

export function openPalette({ books = false, query = '' } = {}) {
  if (!overlay) build();
  if (!overlay.classList.contains('show')) returnFocus = document.activeElement;
  booksOnly = books;
  input.value = query;
  input.placeholder = books ? 'Go to a book, e.g. dhammapada, majjhima, dn 16' : 'Search a word, a book, or a reference like mn 10';
  overlay.classList.add('show');
  document.documentElement.classList.add('pal-open');
  input.focus();
  input.select();
  update();
}

export function closePalette() {
  overlay?.classList.remove('show');
  document.documentElement.classList.remove('pal-open');
  aborter?.abort();
  clearTimeout(timer);
  input?.blur(); // <body> cannot take the focus back, and the box must let go of it
  returnFocus?.focus?.({ preventScroll: true });
}

document.addEventListener('click', e => {
  const opener = e.target.closest('[data-open-palette]');
  if (!opener) return;
  e.preventDefault();
  openPalette({ books: opener.dataset.openPalette === 'books' });
});

// The home page's search box is the palette: suggestions and references work
// there too. (Without this script it is a plain form for the search page.)
document.querySelectorAll('[data-home-search]').forEach(box => {
  box.addEventListener('pointerdown', e => { e.preventDefault(); openPalette({ query: box.value }); });
  box.addEventListener('input', () => {
    const query = box.value;
    box.value = '';
    openPalette({ query });
    input.setSelectionRange(query.length, query.length); // keep typing where the reader was
  });
});

// ⌘K / Ctrl K works everywhere, also from inside a text field.
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && (e.key.toLowerCase() === 'k' || e.code === 'KeyK')) {
    e.preventDefault();
    if (overlay?.classList.contains('show')) closePalette(); else openPalette();
  }
});

document.querySelectorAll('[data-mod-key]').forEach(el => { el.textContent = isMac ? '⌘K' : 'Ctrl K'; });

addShortcuts('Search and go', [
  { keys: ['/'], show: ['/', 'Mod+K'], label: 'Search texts, books and references', run: () => (hooks.focusSearch || openPalette)() },
  { keys: ['b'], label: 'Go to a book', run: () => openPalette({ books: true }) },
  { keys: ['h'], label: 'Home page', run: () => { window.location.href = `${baseUrl}/${lang}/`; } },
]);
addShortcuts('General', [
  { keys: ['D'], label: 'Light / dark', run: toggleTheme },
  { keys: ['?'], label: 'This list', run: openShortcutHelp },
]);
