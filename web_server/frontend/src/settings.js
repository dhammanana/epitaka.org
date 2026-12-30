/**
 * settings.js
 * Manages all user preferences for the E-Piṭaka reader.
 * Exported functions are called by book.js and the settings modal.
 */

import { Script, paliScriptInfo } from './pali-script.js';

export { Script, paliScriptInfo };

// ── Storage key ──────────────────────────────────────
const STORAGE_KEY = 'epitaka_settings_v3';
const THEME_KEY = 'epitaka_theme';

// ── Map translation language codes → matching Pāli script ──────
// Keys are translation language codes (ISO 639, see app/languages.py which
// follows the translator's LANG_NAMES). Falls back to Roman in
// getScriptForLang() for languages without a native Pāli script
// (en, de, es, pt, fr, id, vi, ja, zh, …).
const LANG_SCRIPT_MAP = {
  si: Script.SI,    // Sinhala → Sinhala script
  hi: Script.HI,    // Hindi → Devanagari
  mr: Script.HI,    // Marathi → Devanagari (shared)
  ne: Script.HI,    // Nepali → Devanagari (shared)
  np: Script.HI,    // legacy alias of ne
  bn: Script.BENG,  // Bengali → Bengali
  be: Script.BENG,  // legacy script-code alias of bn
  gu: Script.GUJA,  // Gujarati → Gujarati
  pa: Script.GURM,  // Punjabi → Gurmukhi
  gm: Script.GURM,  // legacy script-code alias of pa
  te: Script.TELU,  // Telugu → Telugu
  kn: Script.KANN,  // Kannada → Kannada
  ka: Script.KANN,  // legacy script-code alias of kn
  ml: Script.MALA,  // Malayalam → Malayalam
  mm: Script.MALA,  // legacy script-code alias of ml
  ta: Script.TAMI,  // Tamil → Tamil
  my: Script.MY,    // Myanmar → Myanmar
  th: Script.THAI,  // Thai → Thai
  lo: Script.LAOS,  // Lao → Lao
  km: Script.KM,    // Khmer → Khmer
  ru: Script.CYRL,  // Russian → Cyrillic
  uk: Script.CYRL,  // Ukrainian → Cyrillic
  cy: Script.CYRL,  // legacy script-code alias
  tb: Script.TIBT,  // Tibetan → Tibetan
  bo: Script.TIBT,  // legacy script-code alias
  as: Script.ASSE,  // Assamese → Assamese
  ko: Script.KO,    // Korean → Hangul transliteration
  // All others (en, de, es, pt, fr, it, nl, id, ms, vi, ja, zh, …) → Roman
};

/**
 * Return the native Pāli script for a translation language code.
 * Falls back to Roman if the language has no specific script mapping.
 */
export function getScriptForLang(lang) {
  return LANG_SCRIPT_MAP[lang] || Script.RO;
}

// Fonts for the text being read; the families are in css/themes.css.
export const READER_FONTS = {
  default: 'Default', noto: 'Noto Serif', crimson: 'Crimson', sans: 'DM Sans', system: 'System',
};
const THEMES = ['light', 'sepia', 'dark', 'system'];

// ── Defaults ─────────────────────────────────────────
export function defaultSettings() {
  return {
    pali:             true,
    translation:      true,
    layout:           'stacked',   // 'stacked' | 'sidebyside'
    grouping:         'sentence',  // 'sentence' | 'paragraph'
    paliScript:       Script.RO,   // default Roman
    paliColor:        '#000000',
    transColor:       '#1e3a5f',
    actionButtons:    'line',      // 'line' | 'para' | 'none'
    fontSize:         22,          // px – applied to #main-content
    readerFont:       'default',   // key of READER_FONTS
    actionCollapse:   false,       // true = collapse row buttons into a single ⋯ menu
    load_attha:       true,
    pageSystem:       'vri',       // 'none' | 'vri' | 'pts' | 'myanmar' | 'thai'
    theme:            'system',    // 'light' | 'sepia' | 'dark' | 'system'
    scriptManuallySet: false,      // true = user explicitly chose a script in Settings
    dictionaryOpen:   'all',       // 'all' | 'one' | 'none', see dict-settings.js
    dictionaryLangs:  [],
    dictionaryOrder:  [],
    dictionaryEnabled: {},
  };
}

/**
 * Load settings from localStorage, optionally considering the current
 * translation language. When `scriptManuallySet` is false, the Pāli
 * script is derived from the translation language so it always matches.
 * @param {string} [lang] - Current translation language code (e.g. 'si').
 */
export function loadSettings(lang) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const merged = { ...defaultSettings(), ...saved };
    // Migrate the old brown default to the new black default. Anything the
    // user picked explicitly (i.e. not the old default) stays untouched.
    if (typeof saved.paliColor !== 'string' || saved.paliColor.toLowerCase() === '#7c2d12') {
      merged.paliColor = defaultSettings().paliColor;
    }
    // When the user hasn't explicitly chosen a script, derive it from
    // the translation language so Pāli text matches the reader's language.
    if (!merged.scriptManuallySet && lang) {
      merged.paliScript = getScriptForLang(lang);
    }
    return merged;
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(settings) {
  const next = { ...settings };
  delete next.bgColor;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event('epitaka:settings'));
}

/**
 * Called when the user clicks a translation language link.
 * Sets the Pāli script to match the target language and clears
 * the manual flag so the script follows the language going forward.
 * @param {string} lang - Target translation language code (e.g. 'si').
 */
export function onLanguageSelect(lang) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : {};
    saved.paliScript = getScriptForLang(lang);
    saved.scriptManuallySet = false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch { /* storage unavailable */ }
}

export function getThemePreference() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return THEMES.includes(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

export function setThemePreference(theme) {
  const value = THEMES.includes(theme) ? theme : 'system';
  try { localStorage.setItem(THEME_KEY, value); } catch {}
  applyTheme(value);
  window.dispatchEvent(new Event('epitaka:settings'));
}

export function applyTheme(theme = getThemePreference()) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = { system: 'light dark', sepia: 'light' }[theme] || theme;
}

// Colours the reader has not changed: the light defaults, lightened, would be
// too dim on a dark page (same values as css/themes.css).
const DARK_DEFAULTS = { paliColor: '#f0c79d', transColor: '#a9c7e6' };

/** The colour actually shown for a chosen text colour in the current theme. */
export function displayColor(key, color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return color;
  const theme = document.documentElement.dataset.theme;
  const isDark = theme === 'dark' ||
    (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  if (isDark && color.toLowerCase() === defaultSettings()[key]) return DARK_DEFAULTS[key];
  const target = isDark ? 255 : 0;
  const amount = isDark ? 0.45 : 0.25;
  return '#' + color.slice(1).match(/../g).map(value => {
    const channel = parseInt(value, 16);
    return Math.round(channel + (target - channel) * amount).toString(16).padStart(2, '0');
  }).join('');
}

// ── Apply settings to the DOM ─────────────────────────
export function applySettings(s) {
  const root = document.documentElement;
  applyTheme(getThemePreference());
  root.dataset.font = READER_FONTS[s.readerFont] ? s.readerFont : 'default';
  root.style.setProperty('--pali-color',  displayColor('paliColor', s.paliColor));
  root.style.setProperty('--trans-color', displayColor('transColor', s.transColor));

  const fs = Math.min(Math.max(parseInt(s.fontSize) || 22, 10), 32);
  // Text only. The root font-size stays fixed so menus, buttons and panels
  // keep their size whatever the reader picks for the text.
  root.style.setProperty('--reader-font-size', `${fs}px`);

  document.querySelector('body').setAttribute('script', s.paliScript);
  document.body.setAttribute('data-ra-mode',     s.actionButtons  || 'line');
  document.body.setAttribute('data-ra-collapse', s.actionCollapse ? 'true' : 'false');

  const visibleCount = [s.pali, s.translation].filter(Boolean).length;
  const isParagraph = s.grouping === 'paragraph';
  document.body.setAttribute('data-flow', (visibleCount <= 1 && !isParagraph) ? 'true' : 'false');
  document.body.setAttribute('data-grouping', isParagraph ? 'paragraph' : 'sentence');

  applyToContent(s);
}

/** The settings that act on the text itself, for the page or a new part of it. */
export function applyToContent(s, root = document) {
  // Language visibility: the text being read. Titles, menus and headings use
  // the same classes but stay, or there would be nothing left to navigate by.
  _readingText(root, '.pali-text').forEach(el => el.style.display = s.pali ? '' : 'none');
  _readingText(root, '.translation-text').forEach(el => el.style.display = s.translation ? '' : 'none');

  // Page number system visibility
  const pageSystem = s.pageSystem || 'vri';
  root.querySelectorAll('.page-num-badge').forEach(el => {
    const system = el.dataset.pageSystem;
    el.style.display = (pageSystem !== 'none' && system === pageSystem) ? '' : 'none';
  });

  applyLayout(s, root);
}

const _readingText = (root, selector) => root.querySelectorAll(
  ['.sentence-row', '.para-group', '.s-line', '.s-prev-line', '.par-line:not(.par-title)'].map(p => `${p} ${selector}`).join(','));

// ── Layout: sentence vs. paragraph grouping, stacked vs. side by side ──
// Paragraph mode is built entirely in the browser from the existing
// sentence rows, so the server keeps rendering one representation.
function applyLayout(s, root) {
  const bothLanguages = s.pali && s.translation;
  const isParagraph   = s.grouping === 'paragraph';
  const sideBySide    = s.layout === 'sidebyside' && bothLanguages;
  document.body.classList.toggle('reader-wide', sideBySide);

  // Always rewind the previous per-row wrappers first: paragraph mode needs
  // the original direct children of each .sentence-row.
  _unwrapSentenceColumns(root);

  if (isParagraph) {
    _applyParagraphLayout(sideBySide, root);
  } else {
    _restoreParagraphLayout(root);
    _wrapSentenceColumns(sideBySide, root);
  }
}

// ── Sentence view: side-by-side row ──────────────────────────
// Wraps the Pāli line + its book-link chips in a left column and the
// translation in a right column, so chips always sit under the Pāli text
// instead of flowing into the translation grid cell.
function _wrapSentenceColumns(enabled, root) {
  root.querySelectorAll('.sentence-row').forEach(row => {
    row.classList.toggle('side-by-side', enabled);
    if (!enabled || row.classList.contains('srow-columns')) return;

    const paliCol = document.createElement('div');
    paliCol.className = 'srow-col srow-col--pali';
    const transCol = document.createElement('div');
    transCol.className = 'srow-col srow-col--trans';

    const pali = row.querySelector(':scope > .pali-text');
    if (pali) paliCol.appendChild(pali);
    row.querySelectorAll(':scope > .page-num-badge').forEach(badge => paliCol.appendChild(badge));
    row.querySelectorAll(':scope > .book-link-badge, :scope > .book-link-more')
      .forEach(badge => paliCol.appendChild(badge));

    const trans = row.querySelector(':scope > .translation-text');
    if (trans) transCol.appendChild(trans);

    row.insertBefore(paliCol, row.firstChild);
    if (trans) row.appendChild(transCol);
    row.classList.add('srow-columns');
  });
}

function _unwrapSentenceColumns(root) {
  root.querySelectorAll('.sentence-row.srow-columns').forEach(row => {
    const cols = [...row.querySelectorAll(':scope > .srow-col')];
    if (!cols.length) {
      row.classList.remove('srow-columns');
      return;
    }
    // Put the original children back before any action/comment UI that was
    // injected after page load, keeping the reader's row markup intact.
    const anchor = row.querySelector('.row-actions-bar, .cmt-thread, .ra-note-panel');
    const nodes = [];
    cols.forEach(col => nodes.push(...col.children));
    nodes.forEach(node => {
      if (anchor) row.insertBefore(node, anchor);
      else row.appendChild(node);
    });
    cols.forEach(col => col.remove());
    row.classList.remove('srow-columns');
  });
}

// ── Paragraph view: aggregate the sentences of each .para-group ──
function _applyParagraphLayout(sideBySide, root) {
  root.querySelectorAll('.para-group').forEach(pg => {
    if (!pg.classList.contains('para-group--formatted')) {
      const rows = [...pg.querySelectorAll(':scope > .sentence-row')];
      if (!rows.length) return;

      const paliBlock = document.createElement('div');
      paliBlock.className = 'para-block para-block--pali';
      const linksBlock = document.createElement('div');
      linksBlock.className = 'para-book-links';
      const transBlock = document.createElement('div');
      transBlock.className = 'para-block para-block--trans';
      const actionsBlock = document.createElement('div');
      actionsBlock.className = 'para-actions';

      rows.forEach(row => {
        row._paraOrigNodes = [...row.childNodes];
        row.classList.remove('side-by-side', 'srow-columns');

        const pali = row.querySelector(':scope > .pali-text');
        if (pali) paliBlock.appendChild(pali);
        row.querySelectorAll(':scope > .page-num-badge')
          .forEach(badge => paliBlock.appendChild(badge));

        const trans = row.querySelector(':scope > .translation-text');
        if (trans) transBlock.appendChild(trans);

        const linkNodes = [...row.querySelectorAll(':scope > .book-link-badge, :scope > .book-link-more')];
        if (linkNodes.length) {
          const group = document.createElement('span');
          group.className = 'para-link-group';
          linkNodes.forEach(node => group.appendChild(node));
          linksBlock.appendChild(group);
        }

        actionsBlock.appendChild(row);
      });

      _joinInlineChildren(paliBlock);
      _joinInlineChildren(transBlock);

      pg.appendChild(paliBlock);
      if (linksBlock.childNodes.length) pg.appendChild(linksBlock);
      if (transBlock.childNodes.length) pg.appendChild(transBlock);
      pg.appendChild(actionsBlock);

      pg.classList.add('para-group--formatted');
      pg._paraRows = rows;
    }
    pg.classList.toggle('para-group--side', sideBySide);
  });
}

function _restoreParagraphLayout(root) {
  root.querySelectorAll('.para-group.para-group--formatted').forEach(pg => {
    const rows = pg._paraRows || [];

    rows.forEach(row => {
      const anchor = row.firstChild;
      (row._paraOrigNodes || []).forEach(node => row.insertBefore(node, anchor));
      delete row._paraOrigNodes;
    });

    pg.querySelectorAll(':scope > .para-block, :scope > .para-book-links, :scope > .para-actions')
      .forEach(el => el.remove());
    rows.forEach(row => pg.appendChild(row));

    pg.classList.remove('para-group--formatted', 'para-group--side');
    delete pg._paraRows;
  });
}

// The joined sentences are block <div>s; make them read as one inline run and
// keep a space between adjacent sentences.
function _joinInlineChildren(block) {
  const children = [...block.children];
  children.forEach((el, i) => {
    if (i < children.length - 1) block.insertBefore(document.createTextNode(' '), el.nextSibling);
  });
}

// ── Helpers for null-safe DOM access ──────────────────
function _setChecked(id, value) {
  const el = document.getElementById(id);
  if (el) el.checked = !!value;
}

function _getChecked(id, fallback) {
  const el = document.getElementById(id);
  return el ? el.checked : (fallback ?? false);
}

function _setValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value;
}

function _getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}

// ── Populate settings form ────────────────────────────
export function populateSettingsForm(s) {
  _setChecked('cb-pali',        s.pali);
  _setChecked('cb-translation', s.translation);

  const layoutRadio = document.querySelector(`input[name="layout"][value="${s.layout}"]`);
  if (layoutRadio) layoutRadio.checked = true;
  const groupingRadio = document.querySelector(`input[name="grouping"][value="${s.grouping || 'sentence'}"]`);
  if (groupingRadio) groupingRadio.checked = true;
  const modeRadio = document.querySelector(`input[name="action-mode"][value="${s.actionButtons || 'line'}"]`);
  if (modeRadio) modeRadio.checked = true;

  _setValue('color-pali',  s.paliColor);
  _setValue('color-trans', s.transColor);

  _setValue('reader-font-select', s.readerFont || 'default');

  const sel = document.getElementById('pali-script-select');
  if (sel) sel.value = s.paliScript;

  const fsEl = document.getElementById('range-font-size');
  if (fsEl) { fsEl.value = s.fontSize || 22; _updateFontSizeLabel(fsEl.value); }

  _setChecked('cb-action-collapse', !!s.actionCollapse);
  _setChecked('cb-load-attha', s.load_attha ?? true);
  _setValue('page-system-select', s.pageSystem || 'vri');
  _setValue('theme-select', getThemePreference());
}

// ── Read settings from form ───────────────────────────
export function readSettingsForm() {
  const { dictionaryOpen, dictionaryLangs, dictionaryOrder, dictionaryEnabled } = loadSettings();
  return {
    pali:           _getChecked('cb-pali'),
    translation:    _getChecked('cb-translation'),
    layout:         document.querySelector('input[name="layout"]:checked')?.value || 'stacked',
    grouping:       document.querySelector('input[name="grouping"]:checked')?.value || 'sentence',
    actionButtons:  document.querySelector('input[name="action-mode"]:checked')?.value || 'line',
    paliScript:     document.getElementById('pali-script-select')?.value || Script.RO,
    paliColor:      _getValue('color-pali'),
    transColor:     _getValue('color-trans'),
    fontSize:       parseInt(document.getElementById('range-font-size')?.value) || 22,
    readerFont:     _getValue('reader-font-select') || 'default',
    actionCollapse: _getChecked('cb-action-collapse'),
    load_attha:     _getChecked('cb-load-attha', true),
    pageSystem:     _getValue('page-system-select') || 'vri',
    theme:          _getValue('theme-select') || 'system',
    // Set in the dictionary panel, not in this form.
    dictionaryOpen, dictionaryLangs, dictionaryOrder, dictionaryEnabled,
  };
}

// ── Internal helper: sync font-size label ─────────────
export function _updateFontSizeLabel(val) {
  const lbl = document.getElementById('font-size-label');
  if (lbl) lbl.textContent = `${val}px`;
}

// ── Build the script <select> options ─────────────────
export function buildScriptOptions(selectEl, currentScript) {
  selectEl.innerHTML = '';
  for (const [key, info] of paliScriptInfo) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = `${info[0]} — ${info[1]}`;
    if (key === currentScript) opt.selected = true;
    selectEl.appendChild(opt);
  }
}
