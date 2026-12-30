/**
 * index.js
 * Entry point for the home page: library grid, search box, recently read
 * passages, and the disclaimer. The top bar and settings are in topbar.js.
 */

import './css/index.css';
import './css/common.css';
import { initSidebar } from './sidebar.js';
import { applyTheme, loadSettings, applySettings } from './settings.js';
import { applyPaliScript } from './pali-text.js';
import { bindTopbar, bindSettingsModal } from './topbar.js';
import { addShortcuts } from './shortcuts.js';
import { canonEntries, esc, layerClass } from './libs/util.js';
import { getRecent } from './libs/recent.js';
import './palette.js';

// ── Config injected from index.html via Flask ──────────────────
const { baseUrl, lang } = window.INDEX_CONFIG;

const SKIP_KEY = 'epika_disclaimer_skip';

function hasSkippedDisclaimer() {
  try {
    return localStorage.getItem(SKIP_KEY) === '1';
  } catch {
    return false;
  }
}

const overlay  = document.getElementById('disclaimer-overlay');
const okBtn    = document.getElementById('disclaimer-ok');
const checkbox = document.getElementById('disclaimer-no-show');

// Hide the server-rendered disclaimer before the module executes, avoiding
// a flash for visitors who already saved the preference.
if (hasSkippedDisclaimer()) overlay?.classList.add('hidden');

/* ── Continue reading ────────────────────────────────────── */
function renderRecent() {
  const box = document.getElementById('home-recent');
  const recent = getRecent().slice(0, 4);
  if (!box || !recent.length) return;
  box.querySelector('ul').innerHTML = recent.map(r => `
    <li><a href="${esc(r.url)}">
      <span class="pali-text">${esc(r.section || r.book)}</span>
      ${r.section ? `<small class="pali-text">${esc(r.book)}</small>` : ''}
    </a></li>`).join('');
  box.hidden = false;
}

/* ── Library tabs ────────────────────────────────────────────
   The mūla books are in the HTML; the commentary layers come from
   /api/menu the first time their tab is opened. */
let menuPromise = null;
const loadMenu = () => (menuPromise ||= fetch(`${baseUrl}/api/menu?lang=${encodeURIComponent(lang)}`)
  .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
  .catch(err => { menuPromise = null; throw err; }));

function shelfHTML(pitaka, groups) {
  return `<section class="shelf"><div class="shelf-title pali-text">${esc(pitaka)}</div>
    ${canonEntries(groups).map(([name, books]) => `
      <div class="shelf-group">
        ${name ? `<div class="shelf-name pali-text">${esc(name)}</div>` : ''}
        <ul>${books.map(([id, title]) =>
          `<li><a class="pali-text" href="${baseUrl}/${lang}/book/${encodeURIComponent(id)}">${esc(title)}</a></li>`).join('')}</ul>
      </div>`).join('')}</section>`;
}

function bindLibrary() {
  const tabs = [...document.querySelectorAll('.lib-layer')];
  const panel = document.getElementById('library-shelves');
  if (!tabs.length || !panel) return;
  const views = { 'Mūla': panel.innerHTML };

  async function select(tab) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    const layer = tab.dataset.layer;
    if (!views[layer]) {
      panel.setAttribute('aria-busy', 'true');
      try {
        const { menu } = await loadMenu();
        views[layer] = canonEntries(menu[layer]).map(([p, g]) => shelfHTML(p, g)).join('');
      } catch {
        if (tab.getAttribute('aria-selected') === 'true') {
          panel.innerHTML = '<p class="shelf-error">The book list could not be loaded. Select the tab to try again.</p>';
        }
        return;
      } finally {
        panel.removeAttribute('aria-busy');
      }
    }
    if (tab.getAttribute('aria-selected') !== 'true') return; // another tab was picked meanwhile
    panel.className = `shelves layer-${layerClass(layer)}`;
    panel.innerHTML = views[layer];
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      const next = tabs[(i + dir + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
}

function init() {
  applyTheme();

  // Same settings bootstrap as the book page: derive the Pāli script from
  // the URL language (e.g. /km/ → Khmer), mirror it to body[script] for
  // script fonts, and transliterate existing .pali-text nodes. Content
  // rendered later (sidebar library, search results, dialogs) is picked
  // up automatically by the pali-text.js observer.
  const s = loadSettings(lang);
  applySettings(s);
  applyPaliScript(s.paliScript);

  // ── Reader-style shell: same sidebar + topbar as the book page ──
  // No book is open (BOOK_CONFIG.bookId is ''), so the sidebar runs in
  // no-book mode and the top bar has no M/A/Ṭ ref buttons.
  initSidebar({ bookId: '' });
  const quick = bindTopbar();

  bindSettingsModal();
  addShortcuts('Search and go', [{
    keys: ['p'], label: 'Read today’s passage',
    when: () => !!document.getElementById('daily-link'),
    run: () => document.getElementById('daily-link').click(),
  }]);
  addShortcuts('Panels', [{ keys: ['s'], label: 'Settings', run: quick.toggle }]);
  renderRecent();
  bindLibrary();

  // ── Disclaimer logic ───────────────────────────────────────────

  function dismissDisclaimer(savePref) {
    if (savePref && checkbox.checked) {
      try {
        localStorage.setItem(SKIP_KEY, '1');
        document.cookie = `${SKIP_KEY}=1; Max-Age=31536000; Path=/; SameSite=Lax`;
      } catch {}
    }
    overlay.classList.add('hidden');
  }

  // Skip disclaimer if the user previously ticked "don't show again"
  if (hasSkippedDisclaimer()) {
    overlay.classList.add('hidden');
  }

  // OK button — saves preference if checkbox is ticked
  okBtn.addEventListener('click', () => dismissDisclaimer(true));

  // Click on dark backdrop — dismiss without saving preference
  overlay.addEventListener('click', e => {
    if (e.target === overlay) dismissDisclaimer(false);
  });

  // Escape key — same as backdrop click
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
      dismissDisclaimer(false);
    }
  });
}

init();
