/**
 * book.js
 * Main reader logic for E-Piṭaka book page.
 *
 * The server prints one section at its own SEO-friendly URL; the sections
 * around it are loaded while reading (reading-flow.js).  JS handles: TOC
 * sidebar, Pali script conversion, dictionary, settings dialog, Firebase
 * auth, reading history, cross-ref links.
 */

import './css/book.css';
import './css/book-links.css';
import './css/refbutton.css';
// Note: common.css is loaded via @import in book.css, NOT via JS import.
// This avoids Vite CSS code-splitting (index.js also imports common.css).
import { applyPaliScript } from './pali-text.js';
import './settings-dialog.js';
import {
  loadSettings, saveSettings, applySettings,
  populateSettingsForm, readSettingsForm, setThemePreference, applyTheme,
  buildScriptOptions, getScriptForLang, onLanguageSelect,
} from './settings.js';
import { attachPaliClickListeners, refreshDictionaryLookup } from './dictionary.js';
import { initAuthUI, showLoginDialog, showProfileDialog } from './auth/auth-ui.js';
import { initLibraryUI }            from './row_actions/library-ui.js';
import { initAppBanner }            from './app-banner.js';
import { initSidebar }              from './sidebar.js';
import { initReaderNav }            from './reader-nav.js';
import { initHitNav, hitQuery }     from './hit-nav.js';
import { fold, queryTerms }         from './libs/util.js';
import { initQuickSettings }        from './quick-settings.js';
import { initParallelPanel }        from './parallel-panel.js';
import { addCiteButtons, initCite } from './cite.js';
import { addSuggestButtons, initSuggest } from './suggest.js';
import { initReadingFlow, scrollToBlock } from './reading-flow.js';
import { initBookLinks }            from './book-links.js';
import { initStudyPopup }           from './study-popup.js';
import { bindLangMenu, bindRefMenus } from './libs/menus.js';
import { currentSection, loadedTarget, sectionBlock, setCurrentParagraph } from './section-context.js';
import './palette.js';

import { auth, getIdToken }         from './auth/auth.js';

// ── Config injected from book.html ────────────────────────────
const { bookId, baseUrl, lang } = window.BOOK_CONFIG;

// ── DOM refs ──────────────────────────────────────────────────
const settingsBtn    = document.getElementById('settings-btn');
const settingsModal  = document.getElementById('settings-modal');
const settingsForm   = document.getElementById('settings-form');

applyTheme();

// ════════════════════════════════════════════
// Sidebar — VSCode-style activity rail + drawer.
// Owns: library tree, search panel, table of contents, dictionary toggle.
// ════════════════════════════════════════════
const sidebar = initSidebar({ bookId });

// ════════════════════════════════════════════
// Book-link badges: move to end of paragraph in flow mode
// ════════════════════════════════════════════

function _moveBookLinksToEndOfPara(root = document) {
  const isFlow = document.body.getAttribute('data-flow') === 'true';
  root.querySelectorAll('.para-group').forEach(pg => {
    let endContainer = pg.querySelector('.book-links-end');

    if (isFlow) {
      // Collect all book-link badges from sentence rows
      const badges = pg.querySelectorAll('.sentence-row .book-link-badge, .sentence-row .book-link-more');
      if (!badges.length) return;

      if (!endContainer) {
        endContainer = document.createElement('div');
        endContainer.className = 'book-links-end';
        pg.appendChild(endContainer);
      }
      endContainer.innerHTML = '';
      badges.forEach(b => endContainer.appendChild(b.cloneNode(true)));
    } else {
      // Flow mode off — remove the end container (badges stay inline)
      if (endContainer) endContainer.remove();
    }
  });
}

// ════════════════════════════════════════════
// Settings modal
// ════════════════════════════════════════════

function openSettings() {
  const s = loadSettings();
  populateSettingsForm(s);
  buildScriptOptions(document.getElementById('pali-script-select'), s.paliScript);
  settingsModal.classList.add('show');
}

// Small panel for the everyday choices; its "More settings" opens the dialog.
const quickSettings = initQuickSettings({
  openFull: openSettings,
  onApply: () => {
    attachPaliClickListeners(document.getElementById('main-content'));
    _moveBookLinksToEndOfPara();
  },
});

settingsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isMobile = window.innerWidth < 768;
  if (isMobile) {
    // Toggle the "more" dropdown on mobile
    const menu = document.getElementById('topbar-more-menu');
    const isOpen = menu?.classList.contains('open');
    menu?.classList.toggle('open');
    settingsBtn.setAttribute('aria-expanded', !isOpen);
  } else {
    quickSettings.toggle();
  }
});
settingsForm.addEventListener('submit', e => {
  e.preventDefault();
  const s = readSettingsForm();
  s.scriptManuallySet = true;  // user explicitly chose a script
  saveSettings(s); setThemePreference(s.theme); applySettings(s); applyPaliScript(s.paliScript);
  attachPaliClickListeners(document.getElementById('main-content'));
  _moveBookLinksToEndOfPara();
  refreshDictionaryLookup();
  settingsModal.classList.remove('show');
});

// ════════════════════════════════════════════
// Topbar "more" dropdown (mobile settings menu)
// ════════════════════════════════════════════

function _initTopbarMore() {
  const menu = document.getElementById('topbar-more-menu');
  if (!menu) return;

  function closeMenu() {
    menu.classList.remove('open');
    settingsBtn.setAttribute('aria-expanded', 'false');
  }

  // Settings item → the reading settings panel
  menu.querySelector('.topbar-more__settings')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMenu();
    quickSettings.open();
  });

  // Auth / login item
  menu.querySelector('.topbar-more__auth')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMenu();
    if (auth.loggedIn) {
      showProfileDialog();
    } else {
      showLoginDialog();
    }
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#topbar-more')) closeMenu();
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu();
  });

  // Close when a menu item link is clicked
  menu.querySelectorAll('.topbar-more__link').forEach(item => {
    item.addEventListener('click', closeMenu);
  });

  // Tika sub-dropdown toggle (only when multiple tika refs)
  const tikaGroup = document.getElementById('topbar-more-tika-group');
  const tikaMenu  = tikaGroup?.querySelector('.topbar-more__tika-menu');
  const tikaBtn   = tikaGroup?.querySelector('.topbar-more__ref-btn');
  if (tikaBtn && tikaMenu) {
    tikaBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = tikaMenu.classList.contains('open');
      // Close any other open tika menus
      tikaMenu.classList.toggle('open');
      tikaBtn.setAttribute('aria-expanded', !isOpen);
    });
    // Close tika menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#topbar-more-tika-group')) {
        tikaMenu.classList.remove('open');
        tikaBtn?.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Update mobile auth button text based on login state
  function _updateMobileAuth(profile) {
    const btn = menu.querySelector('.topbar-more__auth');
    if (!btn) return;
    if (auth.loggedIn && profile) {
      btn.textContent = profile.display_name || 'Profile';
    } else {
      btn.textContent = 'Sign in';
    }
  }
  auth.onChange(_updateMobileAuth);
}

// ════════════════════════════════════════════
// Reading history tracking
// ════════════════════════════════════════════

function _initHistoryTracking() {
  if (!window.BOOK_CONFIG) return;
  const { baseUrl, bookId } = window.BOOK_CONFIG;

  let _lastReportedParaId   = null;
  let _currentVisibleParaId = null;
  let _reportTimer          = null;

  function _reportHistory(paraId) {
    _currentVisibleParaId = paraId;
    if (!auth.loggedIn) return;
    if (paraId === _lastReportedParaId) return;
    _lastReportedParaId = paraId;

    clearTimeout(_reportTimer);
    _reportTimer = setTimeout(async () => {
      const section      = document.querySelector(`.section-block[data-para-id="${paraId}"]`);
      const titleEl      = section?.querySelector('.section-heading-text');
      const sectionTitle = titleEl?.textContent?.trim() || '';
      const bookTitleEl  = document.querySelector('.book-title');
      const bookTitle    = bookTitleEl?.textContent?.trim() || '';

      try {
        const token = await getIdToken();
        if (!token) return;
        fetch(`${baseUrl}/api/book/${bookId}/history`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ para_id: paraId, section_title: sectionTitle, book_title: bookTitle }),
        });
      } catch {}
    }, 5000);
  }

  const report = () => { if (currentSection()) _reportHistory(currentSection()); };
  report();
  window.addEventListener('epitaka:section', report);

  auth.onChange((user) => {
    if (user && _currentVisibleParaId !== null) {
      _reportHistory(_currentVisibleParaId);
    }
  });
}

// ════════════════════════════════════════════
// Heading translations for the contents page of a book
// ════════════════════════════════════════════

async function _fetchHeadingTranslations() {
  if (currentSection()) return; // sections come with theirs
  try {
    const res = await fetch(`${baseUrl}/api/book/${bookId}/heading_translations?lang=${encodeURIComponent(lang)}`);
    if (!res.ok) return;
    const data = await res.json();
    // data = { para_id: translation_html, ... }
    for (const [paraId, translation] of Object.entries(data)) {
      const section = document.querySelector(`.section-block[data-para-id="${paraId}"]`);
      if (!section) continue;
      // Find or create the heading translation element
      let transEl = section.querySelector('.section-heading-translation');
      if (!transEl) {
        // Insert after the heading text
        const headingLink = section.querySelector('.section-heading-link, .section-heading-empty');
        if (!headingLink) continue;
        transEl = document.createElement('span');
        transEl.className = 'section-heading-translation';
        headingLink.appendChild(transEl);
      }
      transEl.innerHTML = translation;
    }
  } catch (err) {
    console.debug('[book] failed to fetch heading translations', err);
  }
}

// ════════════════════════════════════════════
// Section overview: a long summary is folded by CSS, never left out
// ════════════════════════════════════════════

function _bindOverviewToggle() {
  document.querySelector('.section-overview-toggle')?.addEventListener('click', e => {
    const button = e.currentTarget;
    const folded = document.getElementById(button.getAttribute('aria-controls')).classList.toggle('is-collapsed');
    button.setAttribute('aria-expanded', String(!folded));
    button.textContent = folded ? 'Show the full summary' : 'Show less';
  });
}

// ════════════════════════════════════════════
// Init
// ════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', async () => {
  // Attach click-to-lookup on server-rendered Pali text
  attachPaliClickListeners(document.getElementById('main-content'));

  const s = loadSettings(lang);
  applySettings(s);
  applyPaliScript(s.paliScript);
  buildScriptOptions(document.getElementById('pali-script-select'), s.paliScript);
  attachPaliClickListeners(document.getElementById('main-content'));
  _moveBookLinksToEndOfPara();

  // ── Language selector: set matching Pāli script on click ────
  document.querySelectorAll('.lang-dropdown__menu a').forEach(link => {
    link.addEventListener('click', (e) => {
      // Extract the language code from the link URL: /{lang}/book/...
      const m = link.getAttribute('href')?.match(/\/([a-z]{2})\b/);
      if (m) onLanguageSelect(m[1]);
    });
  });

  initAuthUI();
  initLibraryUI();
  initAppBanner();
  _initTopbarMore();
  bindLangMenu();
  bindRefMenus();
  initBookLinks();
  initStudyPopup();
  _bindOverviewToggle();

  const flow = initReadingFlow({
    onAdded: root => { addCiteButtons(root); addSuggestButtons(root); _moveBookLinksToEndOfPara(root); },
  });
  initReaderNav({ bookId, lang, flow, sidebar, toggleSettings: quickSettings.toggle });
  initParallelPanel(dir => flow?.load(dir) ?? Promise.resolve(false));
  initCite();
  if (currentSection()) initSuggest();
  initHitNav();
  _initHistoryTracking();
  _fetchHeadingTranslations();

  // ── Helper: find the enclosing section block for a given para_id ──
  function _findEnclosingSection(paraId) {
    // Section blocks are in DOM order (ascending para_id).
    // Find the last section-block whose data-para-id <= paraId.
    const blocks = document.querySelectorAll('.section-block');
    let best = null;
    for (const b of blocks) {
      const pid = parseInt(b.dataset.paraId);
      if (!isNaN(pid) && pid <= paraId) {
        best = b;
      }
    }
    return best;
  }

  // ── Helper: find the first sentence row for a paragraph ──
  function _findFirstSentenceRow(paraId) {
    const rows = [...document.querySelectorAll('.sentence-row')];
    return rows.find(el => {
      const match = el.id.match(/^p-(\d+)-l-(\d+)$/);
      return match && parseInt(match[1], 10) === paraId;
    }) || null;
  }

  function _findLineRow(paraId, lineId) {
    const el = document.getElementById(`p-${paraId}-l-${lineId}`);
    return el?.id === `p-${paraId}-l-${lineId}` ? el : null;
  }

  // ── Helper: scroll an element into view and show the jump marker ──
  function _clearJumpHighlight() {
    document.querySelectorAll('.jump-target-highlight').forEach(el => {
      el.classList.remove('jump-target-highlight');
    });
  }

  // Marks every search term in the paragraph. Diacritics are ignored, as in
  // the search itself: "nibbana" marks nibbānaṃ.
  function _highlightSearchTerm(paragraph, query) {
    const needles = queryTerms(query || '').map(fold).filter(Boolean);
    if (!paragraph || !needles.length) return;
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (!node.parentElement?.closest('script, style, mark')) nodes.push(node);
    }
    nodes.forEach(textNode => {
      const text = textNode.nodeValue;
      const folded = fold(text);
      const frag = document.createDocumentFragment();
      let from = 0;
      for (;;) {
        // The next occurrence of any term (the longest one on a tie).
        let index = -1, len = 0;
        for (const n of needles) {
          const i = folded.indexOf(n, from);
          if (i !== -1 && (index === -1 || i < index || (i === index && n.length > len))) {
            index = i; len = n.length;
          }
        }
        if (index === -1) break;
        const mark = document.createElement('mark');
        mark.className = 'jump-search-term';
        mark.textContent = text.slice(index, index + len);
        frag.append(text.slice(from, index), mark);
        from = index + len;
      }
      if (!from) return;
      frag.append(text.slice(from));
      textNode.replaceWith(frag);
    });
  }

  function _scrollToEl(el, searchTerm = '') {
    requestAnimationFrame(() => {
      _clearJumpHighlight();
      const paragraph = el.closest('.para-group') || el;
      paragraph.classList.remove('jump-target-highlight');
      void paragraph.offsetWidth;
      paragraph.classList.add('jump-target-highlight');
      if (paragraph.matches('.para-group')) setCurrentParagraph(paragraph);
      _highlightSearchTerm(paragraph, searchTerm);
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => paragraph.classList.remove('jump-target-highlight'), 5000);
    });
  }

  // ── Align a target row/section, opening its section if needed ──
  function _alignTarget(el, searchTerm, behavior) {
    _clearJumpHighlight();
    const paragraph = el.closest('.para-group') || el;
    void paragraph.offsetWidth;
    paragraph.classList.add('jump-target-highlight');
    if (paragraph.matches('.para-group')) setCurrentParagraph(paragraph);
    _highlightSearchTerm(paragraph, searchTerm);
    el.scrollIntoView({ behavior, block: 'center' });
    setTimeout(() => paragraph.classList.remove('jump-target-highlight'), 5000);
  }

  // ── Robust deep-link jump on page load ──
  // The bug this fixes: on a full page load the hash is handled at
  // DOMContentLoaded, before web fonts (Crimson Pro / DM Sans) and images have
  // loaded. When they arrive the page reflows, so a smooth scroll started here
  // is left parked at a stale offset — the deep link "doesn't jump", and only
  // works on a second click once layout is stable. (The browser's own fragment
  // scroll can't help: the hash is "997-5" but rows are id="p-997-l-5".)
  //
  // Fix: first pass is INSTANT ('auto' would follow the page's smooth
  // scroll-behavior and animate over an unstable layout), the
  // target is retried on animation frames in case it isn't rendered yet, and
  // we re-align instantly once fonts, the full window load, and a short safety
  // timeout have all settled — so the reader lands on the exact row.
  // Re-run an alignment once the page layout has settled. Web fonts and the
  // full window load arrive after DOMContentLoaded; each reflow moves every
  // section below the fold, so a single early scroll lands short. The timer
  // covers late layout changes (ads, lazily-sized images, cached fonts).
  // Not once the reader has started to move, though.
  let userMoved = false;
  for (const type of ['wheel', 'touchmove', 'keydown', 'mousedown']) {
    window.addEventListener(type, () => { userMoved = true; }, { once: true, passive: true });
  }
  function _settleAlignment(alignNow) {
    const align = () => { if (!userMoved) alignNow(); };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(align).catch(() => {});
    }
    if (document.readyState === 'complete') {
      requestAnimationFrame(align);
    } else {
      window.addEventListener('load', align, { once: true });
    }
    setTimeout(align, 800);
  }

  function _jumpToHash(paraId, lineId, searchTerm) {
    let attempts = 0;
    const find = () => {
      const row = !isNaN(lineId)
        ? _findLineRow(paraId, lineId)
        : _findFirstSentenceRow(paraId);
      if (!row) {
        // Line targets can arrive late; retry briefly. A bare paragraph hash
        // (TOC/cross-book link) has no sentence row of its own — align the
        // section heading instead of centering the whole (possibly very tall)
        // section block, which used to land in the middle of the text.
        if (!isNaN(lineId) && attempts++ < 20) {
          requestAnimationFrame(find);
          return;
        }
        _jumpToSection(paraId);
        return;
      }
      _alignTarget(row, searchTerm, 'instant');
      _settleAlignment(() => {
        const finalRow = !isNaN(lineId)
          ? _findLineRow(paraId, lineId)
          : _findFirstSentenceRow(paraId);
        if (finalRow) {
          _alignTarget(finalRow, searchTerm, 'instant');
        } else {
          const finalSection = _findEnclosingSection(paraId);
          if (finalSection) {
            finalSection.scrollIntoView({ behavior: 'instant', block: 'start' });
          }
        }
      });
    };
    requestAnimationFrame(find);
  }

  // Align the heading of the section a paragraph is in, and keep it there as
  // the page settles.
  function _jumpToSection(paraId) {
    let attempts = 0;
    const find = () => {
      const section = _findEnclosingSection(paraId);
      if (!section) {
        if (attempts++ < 20) requestAnimationFrame(find);
        return;
      }
      const align = () => {
        const el = _findEnclosingSection(paraId);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      };
      align();
      _settleAlignment(align);
    };
    requestAnimationFrame(find);
  }

  /** Scroll to a passage that is already on the page (see loadedTarget). */
  function _showLoaded({ block, para, line }, searchTerm = '') {
    window.dispatchEvent(new Event('epitaka:jump'));
    const row = para && (line ? _findLineRow(para, line) : _findFirstSentenceRow(para));
    if (row) _scrollToEl(row, searchTerm);
    else scrollToBlock(block);
  }

  // Links into a section that is on the page scroll to it instead of loading
  // it again: search hits, dictionary examples, headings.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target === '_blank') return;
    const target = loadedTarget(link.href);
    if (!target) return;
    event.preventDefault();
    const url = new URL(link.href);
    history.pushState(null, '', url.pathname + url.hash);
    _showLoaded(target, url.searchParams.get('q') || hitQuery());
  });

  // Back / forward between such jumps.
  window.addEventListener('popstate', () => {
    const target = loadedTarget(window.location.href);
    if (!target) { if (currentSection()) window.location.reload(); return; }
    const { place } = history.state || {};
    if (place) _returnTo(place); else _showLoaded(target);
  });

  /** Back to where the reader was: the paragraph and its height on screen. */
  function _returnTo({ para, top }) {
    const el = document.querySelector(`.para-group[data-para-id="${Number(para)}"]`) || sectionBlock(para);
    if (el) window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: 'instant' });
    return !!el;
  }

  // ── Where to start: the place left by a reload or the back button, the
  //    #para-line of the link, or simply the top: the section comes first ──
  const { place } = history.state || {};
  const hash = window.location.hash.replace(/^#/, '');
  const jumpSearchTerm = new URLSearchParams(window.location.search).get('q') || hitQuery();
  if (place && currentSection() && _returnTo(place)) {
    _settleAlignment(() => _returnTo(place));
  } else if (hash) {
    const parts = hash.split('-');
    const paraId = parseInt(parts[0]);
    const lineId = parts.length >= 2 ? parseInt(parts[1], 10) : NaN;
    if (!isNaN(paraId)) _jumpToHash(paraId, lineId, jumpSearchTerm);
  }
});
