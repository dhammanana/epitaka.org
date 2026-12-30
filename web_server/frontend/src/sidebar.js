/**
 * sidebar.js
 * VSCode-style sidebar for the book page.
 *
 * An activity rail (Library / Search / Table of Contents / Dictionary) plus
 * a sliding drawer panel. Responsive behaviour:
 *   - Phone (<768px): no rail — the topbar hamburger opens the drawer as a
 *     near-full-width overlay with a tab row for switching panels.
 *   - Tablet & desktop (≥768px): the rail is always visible; clicking an icon
 *     opens the panel next to it.
 *
 * Design notes / best practices applied:
 *   - The library tree is fetched from /api/menu at runtime instead of being
 *     embedded in the page HTML, so book pages stay small and cacheable.
 *   - The table of contents is fetched when its panel is first opened.
 *   - Search reuses the HomeDialogSearch module bound to the same element ids
 *     (book pages never mount the home dialog, so there is no id clash, and
 *     the shared id-based CSS from home-dialog.css applies for free).
 *   - Search state (query, type, filters) is persisted to sessionStorage.
 *     Clicking a search result is a full page load to a new URL; on arrival
 *     the sidebar reopens the Search panel and re-runs the search, so users
 *     can click through results one after another.
 */

import {
  HomeDialogSearch,
  buildSearchHeaderHTML,
  SEARCH_TYPES,
} from './home-dialog/home-dialog-search.js';
import { installPaliInput, removeDiacritics } from './libs/pali_typing.js';
import { createDictionarySettings } from './dict-settings.js';
import { applyOpenMode, initDictionary, lookupWord, refreshDictionaryLookup } from './dictionary.js';
import { icon } from './libs/icons.js';
import { canonEntries, esc, readJSON, writeJSON } from './libs/util.js';
import { addShortcuts } from './shortcuts.js';
import { setPaletteHooks } from './palette.js';
import { currentSection, sectionBlock } from './section-context.js';
import {
  saveSidebarSearchState,
  loadSidebarSearchState,
  clearSidebarSearchState,
  saveSidebarPin,
  loadSidebarPin,
  clearSidebarPin,
} from './libs/sidebar-state.js';

const { baseUrl = '', lang = 'en' } = window.BOOK_CONFIG || {};

const TAB_ORDER    = ['Mūla', 'Aṭṭhakathā', 'Ṭīkā', 'Añña'];
const PITAKA_ORDER = ['Vinaya', 'Suttanta', 'Sutta', 'Abhidhamma'];

const PANELS = ['library', 'search', 'toc', 'outline', 'dict'];
const PANEL_TITLES = {
  library: 'Library', search: 'Search', toc: 'Table of Contents',
  outline: 'Outline', dict: 'Dictionary',
};
const PANEL_ICONS = {
  library: icon('library', 20), search: icon('search', 20), toc: icon('list', 20),
  outline: icon('outline', 20), dict: icon('dict', 20),
};
const ACTIVITY_ICONS = [
  { panel: 'library', label: 'Library', key: 'l' },
  { panel: 'search',  label: 'Search' },
  { panel: 'toc',     label: 'Table of contents', key: 'c' },
  { panel: 'outline', label: 'Outline', key: 'o' },
  { panel: 'dict',    label: 'Dictionary', key: 'd' },
];
// Without an open book (home, search page) there are no contents to show.
const BOOK_PANELS = ['toc', 'outline'];

// Search type restored from a persisted search. Kept in module scope so both
// buildDom (header markup) and initAsync (search module instance) use it.
const initialTypeId = loadSidebarSearchState()?.search?.typeId || SEARCH_TYPES[0].id;

// Element ids for the sidebar's search instance. These MUST differ from
// HOME_SEARCH_IDS: the home dialog and the sidebar coexist on the index
// page, and shared ids made getElementById bind both instances to the same
// nodes (the type menu could never stay open, input went nowhere, …).
const SB_SEARCH_IDS = {
  searchRow:       'sb-search-row',
  searchInputWrap: 'sb-search-input-wrap',
  typeBtn:         'sb-search-type-btn',
  typeMenu:        'sb-search-type-menu',
  searchInput:     'sb-search-input',
  suggestions:     'sb-search-suggestions',
  goBtn:           'sb-search-go',
  resultsPanel:    'sb-results-panel',
  filterWrap:      'sb-filter-wrap',
};

// ── DOM refs (filled in initSidebar) ──────────────────────────
let rootEl, drawerEl, backdropEl, railEl, panelTitleEl, hamburgerBtn;
let search = null;
let currentBookId = '';
let activePanel = 'library';

/* ════════════════════════════════════════════
   Public API
   ════════════════════════════════════════════ */

export function initSidebar({ bookId = '' } = {}) {
  if (rootEl) return api;
  currentBookId = bookId;

  buildDom();
  initDictionary();  // must run after buildDom() creates #dict-word-input
  applyPinState();
  bindHamburger();
  bindActivity();
  bindBackdrop();
  bindKeyboard();
  bindToc();
  initResize();
  initTextSize();
  setPaletteHooks({
    openPanel,
    lookup: word => { openPanel('dict'); lookupWord(word); },
  });
  addShortcuts('Panels', [
    { keys: ['l'], label: 'Library', run: () => toggle('library') },
    { keys: ['d'], label: 'Dictionary', run: () => toggle('dict') },
  ]);

  // Load the library menu + search in the background, then restore any
  // persisted search state (e.g. after clicking a search result).
  initAsync();

  return api;
}

/** Open a panel, or close the drawer when that panel is already showing. */
function toggle(name) {
  if (activePanel === name && drawerEl.classList.contains('open')) close();
  else openPanel(name);
}

const api = {
  openPanel,
  toggle,
  close,
  isOpen: () => drawerEl.classList.contains('open'),
};

/* ════════════════════════════════════════════
   DOM construction
   ════════════════════════════════════════════ */

function buildDom() {
  rootEl = document.createElement('div');
  rootEl.id = 'sb-root';

  rootEl.innerHTML = `
    <nav id="sb-activity" aria-label="Sidebar">
      ${ACTIVITY_ICONS.filter(b => currentBookId || !BOOK_PANELS.includes(b.panel)).map(b => `
        <button type="button" class="sb-activity-btn" data-panel="${b.panel}"
                aria-label="${b.label}" title="${b.label}${b.key && (currentBookId || !BOOK_PANELS.includes(b.panel)) ? ` (${b.key})` : ''}">${PANEL_ICONS[b.panel]}</button>
      `).join('')}
    </nav>

    <div id="sb-drawer" role="complementary" aria-labelledby="sb-panel-title">
      <div id="sb-drawer-header">
        <span id="sb-panel-title">Library</span>
        <div class="sb-header-actions">
          <button type="button" id="sb-size-btn" aria-expanded="false" aria-controls="sb-size"
                  aria-label="Text size and dictionaries" title="Text size and dictionaries"><span>A</span>A</button>
          <button type="button" id="sb-pin" aria-label="Pin sidebar open"
                  title="Keep sidebar open" aria-pressed="false">${icon('pin', 16)}</button>
          <button type="button" id="sb-close" aria-label="Close sidebar">${icon('close', 16)}</button>
        </div>
      </div>

      <div id="sb-size" role="dialog" aria-label="Sidebar settings" hidden>
        <div class="sb-size-head"><span>Text size</span><output></output></div>
        <div class="sb-size-row">
          <button type="button" data-step="-10" aria-label="Smaller text">A</button>
          <input type="range" min="80" max="180" step="10" aria-label="Text size in percent">
          <button type="button" data-step="10" aria-label="Larger text">A</button>
        </div>
        <button type="button" class="sb-size-reset" data-size-reset>Reset</button>
        <div id="sb-dict-settings" hidden></div>
      </div>

      <div id="sb-tabs" role="tablist" aria-label="Sidebar panels">
        ${PANELS.filter(p => currentBookId || !BOOK_PANELS.includes(p)).map(p => `
          <button type="button" class="sb-tab" data-panel="${p}"
                  role="tab" aria-selected="false"
                  title="${PANEL_TITLES[p]}">${PANEL_ICONS[p]}</button>
        `).join('')}
      </div>

      <div id="sb-panel-library" class="sb-panel" role="tabpanel">
        <div id="sb-lib-header">
          <input id="sb-library-filter" type="search" placeholder="Filter books…"
                 autocomplete="off" aria-label="Filter books">
          <div id="sb-lib-tabs" role="tablist" aria-label="Library categories"></div>
        </div>
        <div id="sb-lib-panels"></div>
      </div>

      <div id="sb-panel-search" class="sb-panel" role="tabpanel">
        <div class="sb-search-wrap">
          ${buildSearchHeaderHTML(SB_SEARCH_IDS, initialTypeId)}
          <div id="sb-filter-wrap"></div>
        </div>
        <div id="sb-results-panel"></div>
      </div>

      <div id="sb-panel-toc" class="sb-panel" role="tabpanel">
        <div class="sb-toc-head">
          <a id="sb-toc-outline" class="sb-outline-link"
             href="${baseUrl}/en/book/${currentBookId}/outline">${icon('outline', 16)} Outline of this book</a>
          <input id="toc-search" type="search" placeholder="Filter headings…"
                 autocomplete="off" aria-label="Filter table of contents">
        </div>
        <ul id="toc-list" role="list"></ul>
      </div>

      <div id="sb-panel-outline" class="sb-panel" role="tabpanel">
        <div class="sb-outline-wrap">
          <a id="sb-outline-full" class="sb-outline-full" style="display:none">Full outline →</a>
          <div id="sb-outline-loading" class="sb-outline-loading">Loading outline…</div>
          <div id="sb-outline-tree" class="sb-outline-tree"></div>
        </div>
      </div>

      <div id="sb-panel-dict" class="sb-panel" role="tabpanel">
        <div class="sb-dict-wrap">
          <div class="sb-dict-header">
            <div class="dx-bar">
              <button type="button" id="dict-back" class="dx-btn dx-flip" disabled
                      aria-label="Back to the last word" title="Back to the last word">${icon('arrow', 18)}</button>
              <button type="button" id="dict-forward" class="dx-btn" disabled
                      aria-label="Forward" title="Forward">${icon('arrow', 18)}</button>
              <div class="dx-field">
                ${icon('search', 16)}
                <input id="dict-word-input" type="text" autocomplete="off" spellcheck="false"
                       aria-label="Dictionary search word" placeholder="Look up a Pāli word">
              </div>
              <button type="button" id="dict-history-btn" class="dx-btn" aria-pressed="false"
                      aria-label="Word history" title="Word history">${icon('clock', 18)}</button>
            </div>
            <ul id="dict-suggestions" role="listbox" aria-label="Suggestions"></ul>
          </div>
          <div id="dict-results" class="sb-dict-results"></div>
          <nav id="dict-neighbors" class="dx-neighbors" aria-label="Neighbouring words" hidden></nav>
        </div>
      </div>

      <div id="sb-resize-handle" aria-label="Resize sidebar" title="Drag to resize"></div>
    </div>
  `;

  document.body.appendChild(rootEl);

  backdropEl = document.createElement('div');
  backdropEl.id = 'sb-backdrop';
  document.body.appendChild(backdropEl);

  drawerEl    = document.getElementById('sb-drawer');
  railEl      = document.getElementById('sb-activity');
  panelTitleEl = document.getElementById('sb-panel-title');
  hamburgerBtn = document.getElementById('toc-toggle-btn');
}

async function initAsync() {
  const data = await loadMenu();
  const hierarchy = data?.hierarchy || {};

  search = new HomeDialogSearch({
    baseUrl,
    lang,
    hierarchy,
    ids: SB_SEARCH_IDS,
    initialState: { searchTypeId: initialTypeId },
    onResultSelect: url => {
      saveSidebarSearchState({ panel: 'search', search: search.getState() });
      window.location.href = url;
    },
    onShowResults: () => _showResults(),
    onShowBooks:   () => _hideResults(),
  });
  search.bind();

  renderLibraryTree(data?.menu || {});

  // No pali-script hook needed here: pali-text.js observes the DOM and
  // transliterates new .pali-text nodes (library, search results, …)
  // automatically.

  // Restore a persisted search (user clicked a search result → new page).
  // Always restore when a search was saved, even if the sidebar is not
  // pinned — otherwise the results vanish after every navigation.
  const saved = loadSidebarSearchState();
  if (saved?.search?.query) {
    openPanel('search');
    search.restore(saved.search);
  } else if (isPinned()) {
    openPanel(loadSidebarPin()?.panel || 'library');
  }
  clearSidebarSearchState();
}

/* ════════════════════════════════════════════
   Open / close / panel switching
   ════════════════════════════════════════════ */

function openPanel(name) {
  if (!PANELS.includes(name)) name = 'library';

  activePanel = name;
  // Keep the pinned panel in sync so the next page load restores the panel
  // the user last viewed (not the one active at pin time).
  if (isPinned()) saveSidebarPin({ pinned: true, panel: name });
  document.querySelectorAll('#sb-root .sb-panel').forEach(p =>
    p.classList.toggle('active', p.id === `sb-panel-${name}`));
  document.querySelectorAll('#sb-root .sb-activity-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.panel === name));
  document.querySelectorAll('#sb-root .sb-tab').forEach(t => {
    const isActive = t.dataset.panel === name;
    t.classList.toggle('active', isActive);
    t.setAttribute('aria-selected', String(isActive));
  });

  panelTitleEl.textContent = PANEL_TITLES[name];
  if (name === 'outline') ensureOutlineLoaded();
  if (name === 'toc') ensureTocLoaded();
  drawerEl.classList.add('open');
  backdropEl.classList.add('show');
  document.body.classList.add('sb-drawer-open');
  hamburgerBtn?.setAttribute('aria-expanded', 'true');

  // Focus the panel's primary control (best practice for drawers/dialogs).
  // Skip on mobile to prevent the virtual keyboard from opening automatically.
  requestAnimationFrame(() => {
    if (window.innerWidth < 768) return;
    const focusTarget =
      name === 'search'  ? document.getElementById(SB_SEARCH_IDS.searchInput)
      : name === 'toc'   ? document.getElementById('toc-search')
      : name === 'dict'  ? document.getElementById('dict-word-input')
      : document.getElementById('sb-library-filter');
    focusTarget?.focus({ preventScroll: true });
  });
}

function close() {
  drawerEl.classList.remove('open');
  backdropEl.classList.remove('show');
  document.body.classList.remove('sb-drawer-open');
  hamburgerBtn?.setAttribute('aria-expanded', 'false');
  // Return focus to the trigger (a11y best practice).
  if (document.activeElement?.closest('#sb-root')) hamburgerBtn?.focus();
}

function _showResults() {
  document.getElementById(SB_SEARCH_IDS.resultsPanel)?.classList.add('active');
  document.getElementById(SB_SEARCH_IDS.filterWrap)?.classList.add('show');
}

function _hideResults() {
  document.getElementById(SB_SEARCH_IDS.resultsPanel)?.classList.remove('active');
  document.getElementById(SB_SEARCH_IDS.filterWrap)?.classList.remove('show');
}

/* ════════════════════════════════════════════
   Event bindings
   ════════════════════════════════════════════ */

function bindHamburger() {
  hamburgerBtn?.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    if (drawerEl.classList.contains('open')) {
      close();
      return;
    }
    // Default panel: search if there is a persisted search, else library.
    const saved = loadSidebarSearchState();
    openPanel(saved?.search?.query ? 'search' : 'library');
  });
}

function bindActivity() {
  railEl.addEventListener('click', e => {
    const btn = e.target.closest('.sb-activity-btn');
    if (!btn) return;
    const panel = btn.dataset.panel;
    if (panel === activePanel && drawerEl.classList.contains('open') && panel !== 'dict' && !isPinned()) {
      close();
    } else {
      openPanel(panel);
    }
  });

  // Phone-only tab row inside the drawer
  document.getElementById('sb-tabs').addEventListener('click', e => {
    const tab = e.target.closest('.sb-tab');
    if (tab) openPanel(tab.dataset.panel);
  });

  // Pin: keep the drawer (library/search/toc) open across page loads.
  document.getElementById('sb-pin').addEventListener('click', e => {
    e.stopPropagation();
    if (isPinned()) {
      clearSidebarPin();
      applyPinState();   // drop body.sb-pinned so reopening overlays again
      close();
    } else {
      saveSidebarPin({ pinned: true, panel: activePanel });
      applyPinState();
    }
  });

  document.getElementById('sb-close').addEventListener('click', close);

  // On a phone the drawer covers the passage a link has just jumped to.
  window.addEventListener('epitaka:jump', () => {
    if (window.innerWidth < 768) close();
  });
}

function isPinned() {
  return !!loadSidebarPin()?.pinned;
}

function applyPinState() {
  const pinBtn = document.getElementById('sb-pin');
  const pinned = isPinned();
  pinBtn?.classList.toggle('active', pinned);
  pinBtn?.setAttribute('aria-pressed', String(pinned));
  pinBtn?.setAttribute('aria-label', pinned ? 'Unpin sidebar' : 'Pin sidebar open');
  pinBtn?.setAttribute('title', pinned ? 'Unpin sidebar' : 'Keep sidebar open');
  // Docked (pushes the reading column) only when pinned — unpinned the
  // drawer overlays the page so the reader never loses their place.
  document.body.classList.toggle('sb-pinned', pinned);
}

function bindBackdrop() {
  backdropEl.addEventListener('click', close);

  // Desktop: close sidebar when clicking outside it (only when not pinned).
  // Skip closing when the click triggers a dictionary lookup (clicking a
  // Pali word in the reading area) or when the click target is the
  // hamburger toggle button.
  document.addEventListener('click', e => {
    if (!isPinned() && drawerEl.classList.contains('open')) {
      const target = e.target;
      // composedPath: a click may already have replaced the button it hit.
      if (!e.composedPath().includes(rootEl)
          && !target.closest('#toc-toggle-btn')
          && !target.closest(':is(.para-group, .par-line) .pali-text')) {
        close();
      }
    }
  });
}

function bindKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawerEl.classList.contains('open')) {
      close();
    }
  });
}

/* ════════════════════════════════════════════
   Sidebar resize (drag the right edge)
   ════════════════════════════════════════════ */

const RESIZE_KEY = 'epitaka_sidebar_width';
const MIN_WIDTH = 240;
const MAX_WIDTH = 600;

function initResize() {
  const handle = document.getElementById('sb-resize-handle');
  if (!handle) return;

  // Restore saved width
  try {
    const saved = parseInt(localStorage.getItem(RESIZE_KEY));
    if (saved >= MIN_WIDTH && saved <= MAX_WIDTH) {
      document.documentElement.style.setProperty('--sb-width', saved + 'px');
    }
  } catch { /* ignore */ }

  let startX, startW;

  handle.addEventListener('mousedown', e => {
    e.preventDefault();
    startX = e.clientX;
    startW = drawerEl.offsetWidth;
    document.body.classList.add('sb-resizing');
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  function onMove(e) {
    const dx = e.clientX - startX;
    const w = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startW + dx));
    document.documentElement.style.setProperty('--sb-width', w + 'px');
  }

  function onUp() {
    document.body.classList.remove('sb-resizing');
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    // Persist
    try {
      const w = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sb-width'));
      if (w) localStorage.setItem(RESIZE_KEY, String(w));
    } catch { /* ignore */ }
  }
}

/* ════════════════════════════════════════════
   Text size of every panel, apart from that of the page. With the
   dictionary open the same dialog holds the choice of dictionaries.
   ════════════════════════════════════════════ */

const SIZE_KEY = 'epitaka_sidebar_text'; // percent

function initTextSize() {
  const button = document.getElementById('sb-size-btn');
  const dialog = document.getElementById('sb-size');
  const range  = dialog.querySelector('input');
  const dictBox = document.getElementById('sb-dict-settings');
  const dictSettings = createDictionarySettings(dictBox, { onSources: refreshDictionaryLookup, onOpenMode: applyOpenMode });
  let size = 100;

  function set(value) {
    size = Math.min(+range.max, Math.max(+range.min, Number(value) || 100));
    range.value = size;
    dialog.querySelector('output').textContent = `${size}%`;
    dialog.querySelector('[data-step="-10"]').disabled = size <= +range.min;
    dialog.querySelector('[data-step="10"]').disabled = size >= +range.max;
    drawerEl.style.setProperty('--sb-scale', size / 100);
  }
  function change(value) { set(value); writeJSON(localStorage, SIZE_KEY, size); }
  function show(open) {
    if (open) {
      dictBox.hidden = activePanel !== 'dict';
      if (!dictBox.hidden) dictSettings.render();
    }
    dialog.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) range.focus({ preventScroll: true });
  }

  set(readJSON(localStorage, SIZE_KEY, 100));
  button.addEventListener('click', () => show(dialog.hidden));
  range.addEventListener('input', () => change(range.value));
  dialog.addEventListener('click', e => {
    const step = e.target.closest('[data-step]');
    if (step) change(size + Number(step.dataset.step));
    else if (e.target.closest('[data-size-reset]')) change(100);
  });
  // Escape closes only this, not the drawer: capture runs before its own Escape.
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || dialog.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    show(false);
    button.focus();
  }, true);
  document.addEventListener('pointerdown', e => {
    if (!dialog.hidden && !dialog.contains(e.target) && !button.contains(e.target)) show(false);
  });
  // The settings dialog of the page leads here.
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-open-dictionary-settings]')) return;
    document.getElementById('settings-modal').classList.remove('show');
    setTimeout(() => { openPanel('dict'); show(true); }); // after "a click outside closes the drawer"
  });
}

/* ════════════════════════════════════════════
   Library panel (fetched from /api/menu)
   ════════════════════════════════════════════ */

async function loadMenu() {
  try {
    const res = await fetch(`${baseUrl}/api/menu?lang=${encodeURIComponent(lang)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[sidebar] failed to load menu', err);
    return { menu: {}, hierarchy: {} };
  }
}

function renderLibraryTree(menu) {
  const tabsEl    = document.getElementById('sb-lib-tabs');
  const panelsEl  = document.getElementById('sb-lib-panels');
  if (!tabsEl || !panelsEl) return;
  tabsEl.innerHTML = '';
  panelsEl.innerHTML = '';

  const categories = _resolvedCategories(menu);

  // Build tab buttons + panel containers
  categories.forEach((cat, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lib-tab' + (i === 0 ? ' active' : '');
    btn.dataset.tab = String(i);
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    btn.textContent = cat.label;
    tabsEl.appendChild(btn);

    const panel = document.createElement('div');
    panel.className = 'lib-tab-panel' + (i === 0 ? ' active' : '');
    panel.dataset.panel = String(i);
    panel.setAttribute('role', 'tabpanel');
    _renderCategoryPanel(panel, cat.data);
    panelsEl.appendChild(panel);
  });

  // Tab switching
  tabsEl.addEventListener('click', e => {
    const btn = e.target.closest('.lib-tab');
    if (!btn) return;
    const idx = btn.dataset.tab;
    tabsEl.querySelectorAll('.lib-tab').forEach(t => {
      t.classList.toggle('active', t === btn);
      t.setAttribute('aria-selected', t === btn ? 'true' : 'false');
    });
    panelsEl.querySelectorAll('.lib-tab-panel').forEach(p =>
      p.classList.toggle('active', p.dataset.panel === idx));
  });

  // Bind collapsible nikaya titles
  panelsEl.querySelectorAll('.book-nikaya-title').forEach(title => {
    title.addEventListener('click', () => {
      title.classList.toggle('open');
      title.nextElementSibling?.classList.toggle('open');
    });
  });

  bindLibraryFilter();
}

/** Resolve category ordering: TAB_ORDER first, then any extras as Añña. */
function _resolvedCategories(menu) {
  const keys = Object.keys(menu);
  const result = [];

  // Mūla, Aṭṭhakathā, Ṭīkā — direct from menu
  for (const label of ['Mūla', 'Aṭṭhakathā', 'Ṭīkā']) {
    if (keys.includes(label)) {
      result.push({ label, data: menu[label] });
    }
  }

  // Añña — everything else merged under this label
  const otherKeys = keys.filter(k => !['Mūla', 'Aṭṭhakathā', 'Ṭīkā'].includes(k));
  if (otherKeys.length) {
    const merged = {};
    for (const k of otherKeys) {
      Object.assign(merged, menu[k] || {});
    }
    result.push({ label: 'Añña', data: merged });
  }

  return result;
}

/** Render a category (Mūla / Aṭṭhakathā / Ṭīkā / Añña) into a panel. */
function _renderCategoryPanel(panel, catData) {
  if (!catData || typeof catData !== 'object') return;

  const pitakaNames = Object.keys(catData).sort((a, b) => {
    const idx = name => {
      const i = PITAKA_ORDER.findIndex(p => name.includes(p));
      return i === -1 ? 99 : i;
    };
    return idx(a) - idx(b);
  });

  for (const pitakaName of pitakaNames) {
    const group = document.createElement('div');
    group.className = 'lib-pitaka-group';

    const title = document.createElement('div');
    title.className = 'lib-pitaka-title pali-text';
    title.textContent = pitakaName;
    group.appendChild(title);

    const content = document.createElement('div');
    content.className = 'lib-pitaka-content';
    _renderNikayaDict(content, catData[pitakaName]);
    group.appendChild(content);

    panel.appendChild(group);
  }
}

/** Render a nikaya dictionary: { sub_nikaya: [[book_id, title], …] } */
function _renderNikayaDict(container, nikayaDict) {
  if (!nikayaDict || typeof nikayaDict !== 'object') return;

  // Flat books (no sub_nikaya) — render first, no collapsible wrapper
  if (nikayaDict['']) {
    const flatGroup = document.createElement('div');
    flatGroup.className = 'book-nikaya flat-group';
    const list = document.createElement('ol');
    list.className = 'book-nikaya-list open';
    _appendBookItems(list, nikayaDict['']);
    flatGroup.appendChild(list);
    container.appendChild(flatGroup);
  }

  // Sub-nikaya groups
  for (const [subNikaya, books] of canonEntries(nikayaDict)) {
    if (subNikaya === '') continue;
    const wrap = document.createElement('div');
    wrap.className = 'book-nikaya';

    const title = document.createElement('div');
    title.className = 'book-nikaya-title pali-text';
    title.innerHTML = `${escapeHtml(subNikaya)} <span class="nikaya-chevron" aria-hidden="true">▶</span>`;

    const list = document.createElement('ol');
    list.className = 'book-nikaya-list';
    _appendBookItems(list, books);

    wrap.append(title, list);
    container.appendChild(wrap);
  }
}

/** Append <li> book entries to a list element. */
function _appendBookItems(list, books) {
  if (!Array.isArray(books)) return;
  books.forEach(([bookId, title]) => {
    const li = document.createElement('li');
    li.appendChild(bookLink([bookId, title]));
    list.appendChild(li);
  });
}

function bookLink([id, title]) {
  const a = document.createElement('a');
  a.className = 'book-entry pali-text' + (id === currentBookId ? ' current' : '');
  a.href = `${baseUrl}/${lang}/book/${id}`;
  a.dataset.bookId = id;
  a.innerHTML = `<span class="book-name pali-text">${escapeHtml(title)}</span>`;
  // Browsing the library = leaving the search flow → clear persisted search.
  a.addEventListener('click', () => clearSidebarSearchState());
  return a;
}

function bindLibraryFilter() {
  const input = document.getElementById('sb-library-filter');
  const panelsEl = document.getElementById('sb-lib-panels');
  if (!input || !panelsEl) return;

  // Collect all book entries across all tab panels
  const entries = [...panelsEl.querySelectorAll('.book-entry')];
  const names   = entries.map(e => removeDiacritics(e.textContent || '').toLowerCase());
  const rows    = entries.map(e => e.closest('li'));

  input.addEventListener('input', () => {
    const q = removeDiacritics(input.value).toLowerCase();

    // Show/hide individual book rows
    entries.forEach((e, i) => {
      const show = !q || names[i].includes(q);
      e.style.display = show ? '' : 'none';
      if (rows[i]) rows[i].style.display = show ? '' : 'none';
    });

    // Expand groups that contain matches, and hide groups with none.
    panelsEl.querySelectorAll('.book-nikaya').forEach(group => {
      const hasVisible = [...group.querySelectorAll('.book-entry')].some(x => x.style.display !== 'none');
      group.style.display = !q || hasVisible ? '' : 'none';
      if (!q || !hasVisible) return;
      const list = group.querySelector('.book-nikaya-list');
      if (list) {
        list.classList.add('open');
        list.previousElementSibling?.classList.add('open');
      }
    });

    // Also show/hide pitaka groups if all their entries are hidden
    panelsEl.querySelectorAll('.lib-pitaka-group').forEach(group => {
      const hasVisible = [...group.querySelectorAll('.book-entry')].some(x => x.style.display !== 'none');
      group.style.display = !q || hasVisible ? '' : 'none';
    });

    // Show/hide tab panels and highlight tabs with matches
    const tabsEl = document.getElementById('sb-lib-tabs');
    panelsEl.querySelectorAll('.lib-tab-panel').forEach((panel, i) => {
      const hasVisible = [...panel.querySelectorAll('.book-entry')].some(x => x.style.display !== 'none');
      panel.style.display = !q || hasVisible ? '' : 'none';
      // Highlight tabs that have matches
      const tab = tabsEl?.querySelector(`.lib-tab[data-tab="${i}"]`);
      if (tab) tab.classList.toggle('has-match', !!q && hasVisible);
    });

    // Final sweep: hide empty <li> wrappers
    panelsEl.querySelectorAll('li').forEach(li => {
      const hasVisible = [...li.querySelectorAll('.book-entry')].some(x => x.style.display !== 'none');
      li.style.display = hasVisible ? '' : 'none';
    });
  });
}

/* ════════════════════════════════════════════
   Table of contents — built from the DOM
   ════════════════════════════════════════════ */

function bindToc() {
  const list = document.getElementById('toc-list');
  const searchInput = document.getElementById('toc-search');

  // Index / landing page: no book is open, so there is nothing to list and
  // the per-book outline link would point nowhere — hide it and explain.
  if (!currentBookId) {
    document.getElementById('sb-toc-outline')?.remove();
    const hint = document.createElement('li');
    hint.className = 'sb-outline-empty';
    hint.innerHTML = 'Open a book from the Library to browse its contents. '
      + '<button type="button" id="sb-toc-open-lib" class="sb-outline-full" style="margin:0.4rem 0 0">Open Library</button>';
    list.appendChild(hint);
    hint.querySelector('#sb-toc-open-lib')?.addEventListener('click', () => openPanel('library'));
    return;
  }

  installPaliInput(searchInput, {
    mode: 'both',
    onConvert: normalizedText => {
      searchInput.value = normalizedText;
      searchInput.dispatchEvent(new Event('input'));
    },
  });
  searchInput.addEventListener('input', filterToc);

  list.addEventListener('click', e => {
    const item = e.target.closest('.toc-item');
    if (item) goToTocItem(item);
  });
  list.addEventListener('keydown', e => {
    const item = e.target.closest('.toc-item');
    if (item && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goToTocItem(item); }
  });
  window.addEventListener('epitaka:section', highlightTocItem);
}

let _tocItems = null; // [{ el, text }]
let _tocLoading = false;

async function ensureTocLoaded() {
  const list = document.getElementById('toc-list');
  if (_tocItems || _tocLoading || !currentBookId) return;
  _tocLoading = true;
  list.innerHTML = '<li class="sb-outline-loading">Loading contents…</li>';
  try {
    const res = await fetch(`${baseUrl}/api/book/${encodeURIComponent(currentBookId)}/toc?lang=${encodeURIComponent(lang)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    // A parent heading without text of its own opens the first section under it.
    let withText = '';
    for (const row of [...rows].reverse()) {
      if (row[4]) withText = row[3];
      row.push(withText || row[3]);
    }
    // The titles are already in the page's script, as the server prints them.
    const script = document.body.dataset.serverScript || 'ro';
    list.innerHTML = rows.map(([para, level, title, , , slug]) => `
      <li><div class="toc-item" role="button" tabindex="0" data-para-id="${para}" data-level="${level}" data-slug="${esc(slug)}"><span class="toc-item-text pali-text" data-pali-script="${script}">${esc(title)}</span></div></li>`).join('');
    _tocItems = [...list.querySelectorAll('.toc-item')]
      .map((el, i) => ({ el, text: removeDiacritics(rows[i][2] || '').toLowerCase() }));
    filterToc();
    highlightTocItem();
  } catch {
    list.innerHTML = '<li class="sb-outline-empty">The contents could not be loaded. Open the panel again to retry.</li>';
  }
  _tocLoading = false;
}

function filterToc() {
  const q = removeDiacritics(document.getElementById('toc-search').value).toLowerCase();
  _tocItems?.forEach(({ el, text }) => {
    el.closest('li').style.display = !q || text.includes(q) ? '' : 'none';
  });
}

function goToTocItem(item) {
  if (window.innerWidth < 768) close();
  // Browsing the contents = leaving the search flow → clear persisted search.
  clearSidebarSearchState();
  const block = sectionBlock(item.dataset.paraId);
  if (block) block.scrollIntoView({ behavior: 'instant', block: 'start' });
  else window.location.href = `${baseUrl}/${lang}/book/${encodeURIComponent(currentBookId)}/${encodeURIComponent(item.dataset.slug)}`;
}

/** Mark the section being read. */
function highlightTocItem() {
  _tocItems?.forEach(({ el }) => {
    const active = Number(el.dataset.paraId) === currentSection();
    el.classList.toggle('active', active);
    if (active && drawerEl.classList.contains('open')) el.scrollIntoView({ block: 'nearest' });
  });
}

/* ════════════════════════════════════════════
   Outline panel — every section with its study guide
   ════════════════════════════════════════════ */

let _outlineLoaded = false;
let _outlineLoading = false;

function ensureOutlineLoaded() {
  if (_outlineLoaded || _outlineLoading) return;
  const tree = document.getElementById('sb-outline-tree');
  const loading = document.getElementById('sb-outline-loading');
  const fullLink = document.getElementById('sb-outline-full');
  if (!tree || !loading) return;

  // Index / landing page: no book is open — the outline is per-book.
  if (!currentBookId) {
    loading.style.display = 'none';
    if (fullLink) fullLink.style.display = 'none';
    tree.innerHTML = '';
    const empty = document.createElement('div');
    empty.className = 'sb-outline-empty';
    empty.innerHTML = 'The outline shows every section of the open book with its study guide. '
      + '<button type="button" id="sb-outline-open-lib" class="sb-outline-full" style="margin:0.5rem 0.7rem 0">Open Library</button>';
    tree.appendChild(empty);
    empty.querySelector('#sb-outline-open-lib')?.addEventListener('click', () => openPanel('library'));
    _outlineLoaded = true;
    return;
  }

  _outlineLoading = true;
  fetch(`${baseUrl}/api/outline/${encodeURIComponent(currentBookId)}`)
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then(data => {
      loading.style.display = 'none';
      if (data.outline_url && fullLink) {
        fullLink.href = data.outline_url;
        fullLink.style.display = '';
      }
      renderOutlineTree(tree, data.groups || []);
      _outlineLoaded = true;
    })
    .catch(err => {
      console.warn('[sidebar] outline failed', err);
      loading.textContent = 'Outline unavailable.';
    })
    .finally(() => { _outlineLoading = false; });
}

function renderOutlineTree(tree, groups) {
  tree.innerHTML = '';
  if (!groups.length) {
    const empty = document.createElement('div');
    empty.className = 'sb-outline-empty';
    empty.textContent = 'No sections found for this book.';
    tree.appendChild(empty);
    return;
  }
  groups.forEach((g, gi) => {
    const vagga = document.createElement('div');
    vagga.className = 'sb-outline-vagga';
    const sectionCount = (g.suttas || []).reduce(
      (n, st) => n + (st.sections || []).length, 0);

    const title = document.createElement('div');
    title.className = 'sb-outline-vagga-title open';
    title.setAttribute('role', 'button');
    title.setAttribute('tabindex', '0');
    title.innerHTML = `<span></span><span class="sb-caret">▾</span>`;
    title.querySelector('span').textContent = `${g.title || ''} (${sectionCount})`;

    const body = document.createElement('div');
    body.className = 'sb-outline-vagga-body open';
    (g.suttas || []).forEach(st => {
      if (st.title) {
        const sutta = document.createElement('div');
        sutta.className = 'sb-outline-sutta-title';
        sutta.textContent = st.title;
        body.appendChild(sutta);
      }
      const list = document.createElement('ul');
      list.className = 'sb-outline-list';
      (st.sections || []).forEach(item => {
        const li = document.createElement('li');
        li.className = 'sb-outline-item';
        const a = document.createElement('a');
        a.className = 'sb-outline-item-link';
        a.textContent = item.title || 'Section';
        a.href = item.book_url || '#';
        if (item.book_url) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        li.appendChild(a);
        if (item.study_url) {
          const s = document.createElement('a');
          s.className = 'sb-outline-study';
          s.href = item.study_url;
          s.target = '_blank';
          s.rel = 'noopener noreferrer';
          s.title = item.study_title || 'Study guide';
          s.setAttribute('aria-label', 'Study guide');
          s.innerHTML = icon('book', 16);
          li.appendChild(s);
        }
        list.appendChild(li);
      });
      body.appendChild(list);
    });

    const toggle = () => {
      title.classList.toggle('open');
      body.classList.toggle('open');
    };
    title.addEventListener('click', toggle);
    title.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });

    vagga.append(title, body);
    tree.appendChild(vagga);
  });
}

/* ════════════════════════════════════════════
   Helpers
   ════════════════════════════════════════════ */

function toggleCollapse(btn, body) {
  const open = body.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
}

function orderNikayas(keys) {
  // The database row id is the canonical order for books. This ordering is
  // only a fallback for the collection labels themselves; individual books
  // arrive from the API already ordered by books.id.
  const order = ['Vinaya', 'Suttanta', 'Sutta', 'Abhidhamma'];
  return [...order.filter(k => keys.includes(k)), ...keys.filter(k => !order.includes(k))];
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
