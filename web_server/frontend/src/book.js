/**
 * book.js
 * Main reader logic for E-Piṭaka book page.
 *
 * Sections are server-rendered — clicking a heading or TOC item
 * navigates to the section's SEO-friendly URL, causing a full page
 * load.  JS handles: TOC sidebar, Pali script conversion, dictionary,
 * settings modal, Firebase auth, reading history, cross-ref links.
 */

import './css/book.css';
import './css/book-links.css';
import './css/refbutton.css';
// Note: common.css is loaded via @import in book.css, NOT via JS import.
// This avoids Vite CSS code-splitting (index.js also imports common.css).
import { applyPaliScript } from './pali-text.js';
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
import './palette.js';

import { auth, getIdToken }         from './auth/auth.js';

// ── Config injected from book.html ────────────────────────────
const { bookId, baseUrl, lang, bookref } = window.BOOK_CONFIG;

// ── DOM refs ──────────────────────────────────────────────────
const settingsBtn    = document.getElementById('settings-btn');
const settingsModal  = document.getElementById('settings-modal');
const settingsForm   = document.getElementById('settings-form');
const settingsCancel = document.getElementById('settings-cancel');

applyTheme();

// ════════════════════════════════════════════
// Sidebar — VSCode-style activity rail + drawer.
// Owns: library tree, search panel, table of contents, dictionary toggle.
// ════════════════════════════════════════════
const sidebar = initSidebar({ bookId });

// ── Sentence-row observer for granular ref-link tracking ───────────
// When a sentence row enters the viewport, find the nearest numbered
// item para_id in REF_LINKS that is <= the sentence's para_id, and
// update the M/A/Ṭ buttons accordingly.
const refLinks = window.REF_LINKS || {};
const sortedRefPids = Object.keys(refLinks).map(Number).sort((a, b) => a - b);

function findNearestRefParaId(sentenceParaId) {
  // Find the largest ref_links key that is <= sentenceParaId
  let lo = 0, hi = sortedRefPids.length - 1, best = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (sortedRefPids[mid] <= sentenceParaId) {
      best = sortedRefPids[mid];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

const sentinelObserver = new IntersectionObserver(entries => {
  let bestParaId = Infinity;
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    // Extract paraId from the element ID: p-{paraId}-l-{lineId}
    // Pick the smallest (topmost) visible para_id = user's reading position
    const id = entry.target.id;
    const m = id && id.match(/^p-(\d+)-l-\d+$/);
    if (m) {
      const pid = parseInt(m[1]);
      if (pid < bestParaId) bestParaId = pid;
    }
  }
  if (bestParaId < Infinity) {
    const nearest = findNearestRefParaId(bestParaId);
    if (nearest > 0) {
      updateCrossRefLinks(nearest);
    }
  }
}, { rootMargin: '0px 0px -10% 0px' });

// Observe sentence rows inside the open section
function observeSentenceRows() {
  document.querySelectorAll('.section-content.open .sentence-row')
    .forEach(el => sentinelObserver.observe(el));
}
observeSentenceRows();



// ════════════════════════════════════════════
// Cross-reference links
// (Pāli transliteration lives in pali-text.js — a shared module plus a
// MutationObserver, so async content needs no per-call-site re-application.)
// ════════════════════════════════════════════

function updateCrossRefLinks(paraId) {
  const types = ['mula_ref', 'attha_ref', 'tika_ref'];
  const prefixes = { mula_ref: 'ref-mula', attha_ref: 'ref-attha', tika_ref: 'ref-tika' };
  const refLinks = window.REF_LINKS || {};

  // Look up pre-computed links for this para_id
  const paraRefs = refLinks[paraId];

  if (paraRefs) {
    // Use direct links from pre-computed data
    for (const key of types) {
      const entries = paraRefs[key] || [];
      for (let i = 0; i < entries.length; i++) {
        const el = document.getElementById(`${prefixes[key]}-${i + 1}`);
        if (el) {
          const e = entries[i];
          const dstPath = [lang, 'book', e.book_id, e.slug].filter(Boolean).join('/');
          el.href = baseUrl + '/' + dstPath + '#' + e.para_id;
        }
      }
    }
  } else {
    // Fallback: no pre-computed links — use book_ref route
    // This happens when no section heading is visible (e.g. intro paragraphs)
    for (const key of types) {
      const refs = bookref[key] || [];
      for (let i = 0; i < refs.length; i++) {
        const el = document.getElementById(`${prefixes[key]}-${i + 1}`);
        if (el) {
          el.href = `${baseUrl}/${lang}/book_ref/${refs[i].book_id}?ref=${bookId}&para_id=${paraId}`;
        }
      }
    }
  }

  // Sync mobile dropdown ref links
  _syncMobileRefLinks();
}

// ════════════════════════════════════════════
// Book-link badges: move to end of paragraph in flow mode
// ════════════════════════════════════════════

function _moveBookLinksToEndOfPara() {
  const isFlow = document.body.getAttribute('data-flow') === 'true';
  document.querySelectorAll('.para-group').forEach(pg => {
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
settingsCancel.addEventListener('click', () => settingsModal.classList.remove('show'));
settingsModal.addEventListener('click', e => {
  if (e.target === settingsModal) settingsModal.classList.remove('show');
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

function _syncMobileRefLinks() {
  const mula1   = document.getElementById('ref-mula-1');
  const attha1  = document.getElementById('ref-attha-1');
  const tika1   = document.getElementById('ref-tika-1');
  const mM      = document.getElementById('ref-mula-mobile');
  const mA      = document.getElementById('ref-attha-mobile');
  // For tika with only one ref, sync the direct link button
  const mTGroup = document.getElementById('topbar-more-tika-group');
  if (mula1 && mM) mM.href = mula1.href;
  if (attha1 && mA) mA.href = attha1.href;
  // If tika has only 1 ref, sync the group button itself as a link
  if (tika1 && mTGroup && !mTGroup.querySelector('.topbar-more__tika-menu')) {
    mTGroup.querySelector('.topbar-more__ref-btn')?.setAttribute('href', tika1.href);
  }
}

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

  const histObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const paraId = parseInt(entry.target.dataset.paraId);
      if (!isNaN(paraId)) _reportHistory(paraId);
    }
  }, { rootMargin: '-10% 0px -50% 0px' });

  document.querySelectorAll('.section-block').forEach(el => histObserver.observe(el));

  auth.onChange((user) => {
    if (user && _currentVisibleParaId !== null) {
      _reportHistory(_currentVisibleParaId);
    }
  });
}

// ════════════════════════════════════════════
// Fetch heading translations for ALL sections
// ════════════════════════════════════════════

async function _fetchHeadingTranslations() {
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

  // ── Language menu live search (progressive enhancement; the inline
  // script in book.html already handles the toggle for no-JS-bundle cases)
  {
    const menu = document.querySelector('.lang-dropdown__menu');
    const filter = menu?.querySelector('.lang-dropdown__filter');
    if (menu && filter) {
      const rows = [...menu.querySelectorAll('.lang-dropdown__list > li')];
      const empty = menu.querySelector('.lang-dropdown__empty');
      filter.addEventListener('input', () => {
        const q = filter.value.trim().toLowerCase();
        let visible = 0;
        for (const li of rows) {
          const hit = !q || (li.dataset.search || li.textContent).toLowerCase().includes(q);
          li.hidden = !hit;
          if (hit) visible++;
        }
        if (empty) empty.hidden = visible !== 0;
      });
    }
  }

  initAuthUI();
  initLibraryUI();
  initAppBanner();
  _initTopbarMore();

  initReaderNav({ bookId, lang, sidebar, toggleSettings: quickSettings.toggle });
  initHitNav();
  _initHistoryTracking();
  _fetchHeadingTranslations();
  _syncMobileRefLinks();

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

  // ── Helper: ensure section-content is open ──
  function _openSection(section) {
    if (!section) return;
    const content = section.querySelector('.section-content');
    if (content && !content.classList.contains('open')) {
      content.classList.add('open');
      content.setAttribute('aria-hidden', 'false');
      // Observe newly-revealed sentence rows for ref-link tracking
      content.querySelectorAll('.sentence-row').forEach(el => sentinelObserver.observe(el));
    }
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
  // Fix: first pass is INSTANT (no animation over an unstable layout), the
  // target is retried on animation frames in case it isn't rendered yet, and
  // we re-align instantly once fonts, the full window load, and a short safety
  // timeout have all settled — so the reader lands on the exact row.
  // Re-run an alignment once the page layout has settled. Web fonts and the
  // full window load arrive after DOMContentLoaded; each reflow moves every
  // section below the fold, so a single early scroll lands short. The timer
  // covers late layout changes (ads, lazily-sized images, cached fonts).
  function _settleAlignment(align) {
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
      // Always open the enclosing section first: a sentence row can be found
      // in the DOM while still inside a collapsed (display:none) section,
      // where scrollIntoView does nothing.
      const section = _findEnclosingSection(paraId);
      _openSection(section);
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
      _alignTarget(row, searchTerm, 'auto');
      _settleAlignment(() => {
        const finalRow = !isNaN(lineId)
          ? _findLineRow(paraId, lineId)
          : _findFirstSentenceRow(paraId);
        if (finalRow) {
          _alignTarget(finalRow, searchTerm, 'auto');
        } else {
          const finalSection = _findEnclosingSection(paraId);
          if (finalSection) {
            finalSection.scrollIntoView({ behavior: 'auto', block: 'start' });
          }
        }
      });
    };
    requestAnimationFrame(find);
  }

  // Section URLs (no hash) open one server-rendered section. Align its heading
  // to the top of the viewport and keep re-aligning as the page settles — the
  // old single 200 ms smooth scroll left late sections parked below the fold.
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
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      };
      align();
      _settleAlignment(align);
    };
    requestAnimationFrame(find);
  }

  // Shared handler for links that jump to a paragraph/line in this book.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.target === '_blank') return;

    let url;
    try { url = new URL(link.href, window.location.href); } catch { return; }
    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;

    const hash = url.hash.replace(/^#/, '');
    if (!hash) return;
    const hashParts = hash.split('-');
    const paraId = parseInt(hashParts[0], 10);
    if (isNaN(paraId)) return;

    const lineId = parseInt(hashParts[1], 10);
    let target = !isNaN(lineId)
      ? _findLineRow(paraId, lineId)
      : _findFirstSentenceRow(paraId);
    if (!target) {
      const section = _findEnclosingSection(paraId);
      _openSection(section);
      target = !isNaN(lineId)
        ? _findLineRow(paraId, lineId)
        : _findFirstSentenceRow(paraId) || section;
    }
    if (target) {
      event.preventDefault();
      history.pushState(null, '', url.hash);
      window.dispatchEvent(new Event('epitaka:jump'));
      _scrollToEl(target, url.searchParams.get('q') || hitQuery());
    }
  });

  // ── Deep-link: read hash fragment #para_id-line_id and scroll ──
  const hash = window.location.hash.replace(/^#/, '');
  const jumpSearchTerm = new URLSearchParams(window.location.search).get('q') || hitQuery();
  if (hash) {
    const parts = hash.split('-');
    const paraId = parseInt(parts[0]);
    const lineId = parts.length >= 2 ? parseInt(parts[1], 10) : NaN;
    if (!isNaN(paraId)) _jumpToHash(paraId, lineId, jumpSearchTerm);
  } else if (window.BOOK_CONFIG.paraId) {
    // ── No hash: scroll to the active section opened by the server ──
    _jumpToSection(window.BOOK_CONFIG.paraId);
  }
});
