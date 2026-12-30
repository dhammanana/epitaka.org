import { TextProcessor, Script } from './pali-script.js';
import { loadSettings } from './settings.js';
import { selectedDictionaries } from './dict-settings.js';
import { esc, readJSON, writeJSON } from './libs/util.js';
import { icon } from './libs/icons.js';
import { loadedTarget } from './section-context.js';
import { installPaliInput } from './libs/pali_typing.js';

const { baseUrl } = window.BOOK_CONFIG;
const pageLang = window.BOOK_CONFIG?.lang || window.INDEX_CONFIG?.lang || '';

// ── DOM refs — resolved lazily after sidebar builds the DOM ──────
let dictWordInput, dictSuggestions, dictResults, dictNeighbors;
let initialized = false;

let suggestAbortController = null;
let activeSuggestionIndex  = -1;

/**
 * Convert non-Roman script input to Roman Pāli.
 * Uses TextProcessor: detect script → Sinhala → Roman.
 * Returns the original text unchanged if already Roman.
 */
function toRoman(text) {
  if (!text) return text;
  try {
    const sinhala = TextProcessor.convertFromMixed(text);
    return TextProcessor.convert(sinhala, Script.RO).trim() || text;
  } catch {
    return text;
  }
}

/**
 * Initialize the dictionary module. Must be called AFTER sidebar.buildDom()
 * so that #dict-word-input, #dict-suggestions, and #dict-results exist.
 */
export function initDictionary() {
  if (initialized) return;
  initialized = true;

  dictWordInput   = document.getElementById('dict-word-input');
  dictSuggestions = document.getElementById('dict-suggestions');
  dictResults     = document.getElementById('dict-results');
  dictNeighbors   = document.getElementById('dict-neighbors');

  if (!dictWordInput) {
    console.warn('[dict] #dict-word-input not found — sidebar may not have rendered yet');
    return;
  }

  installPaliInput(dictWordInput, { mode: 'both' });

  dictWordInput.addEventListener('input', () => {
    const q = dictWordInput.value.trim();
    activeSuggestionIndex = -1;
    if (!q) { hideSuggestions(); return; }
    fetchSuggestions(toRoman(q));
  });

  dictWordInput.addEventListener('keydown', e => {
    const items = dictSuggestions.querySelectorAll('.dict-suggestion-item');

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeSuggestionIndex = Math.min(activeSuggestionIndex + 1, items.length - 1);
      updateActiveSuggestion(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeSuggestionIndex = Math.max(activeSuggestionIndex - 1, -1);
      updateActiveSuggestion(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeSuggestionIndex >= 0 && items[activeSuggestionIndex]) {
        selectSuggestion(toRoman(items[activeSuggestionIndex].dataset.word));
      } else {
        selectSuggestion(toRoman(dictWordInput.value.trim()));
      }
    } else if (e.key === 'Escape') {
      hideSuggestions();
    }
  });

  document.getElementById('dict-back').addEventListener('click', () => travel(-1));
  document.getElementById('dict-forward').addEventListener('click', () => travel(1));
  document.getElementById('dict-history-btn').addEventListener('click', () => {
    if (historyShown && currentWord) showWord(currentWord);
    else showHistory();
  });
  dictNeighbors.addEventListener('click', onWordButton);
  dictResults.addEventListener('click', onWordButton);
  showHistory();
  syncTravelButtons();

  // Close suggestions when clicking outside
  document.addEventListener('click', e => {
    if (!e.target.closest('.sb-dict-header') && e.target !== dictWordInput) {
      hideSuggestions();
    }
  });
}

export function attachPaliClickListeners(root) {
  // Any reader Pāli text counts, not only text still inside a .sentence-row:
  // paragraph mode moves the same elements into .para-block--pali.
  root.querySelectorAll('.pali-text').forEach(el => {
    if (el.closest('.section-heading-link, .section-heading-empty, .book-link-popup, .dict-suggestion-item')) return;
    if (el.dataset.dictBound === 'true') return;
    el.dataset.dictBound = 'true';
    if (!el.hasAttribute('title')) {
      el.setAttribute('title', 'Click a word to look it up in the dictionary');
    }
    el.addEventListener('click', onPaliClick);
  });
}

function onPaliClick(e) {
  const selection = window.getSelection();
  if (selection && selection.toString().trim()) return;

  const word = getWordAtPoint(e);
  if (!word) return;

  const s = loadSettings();
  let romanWord = word;
  if (s.paliScript !== Script.RO) {
    const sinhWord = TextProcessor.convertFrom(word, s.paliScript);
    romanWord = TextProcessor.convert(sinhWord, Script.RO);
  }
  romanWord = cleanWord(romanWord);
  if (!romanWord) return;

  openDictionary(romanWord);
}

function openDictionary(word) {
  if (!dictWordInput) return;
  dictWordInput.value = word;
  hideSuggestions();
  // Click the sidebar's dict activity button to open the panel
  const dictBtn = document.querySelector('#sb-activity .sb-activity-btn[data-panel="dict"]');
  if (dictBtn) dictBtn.click();
  lookupDictionary(word);
}

/** Look a typed word up (the panel is already open). Any script. */
export function lookupWord(word) {
  if (!dictWordInput) return;
  dictWordInput.value = word;
  hideSuggestions();
  lookupDictionary(toRoman(word));
}

// ── Lookup, back / forward and history ────────────────────────────
// `trail` is the back/forward list of this tab; the history is every word
// looked up in this browser, newest first.

const HISTORY_KEY = 'epitaka_dict_history';
const HISTORY_MAX = 60;
const TRAIL_KEY   = 'epitaka_dict_trail';
const TRAIL_MAX   = 50;

let trail = readJSON(sessionStorage, TRAIL_KEY, { words: [], at: -1 });
let currentWord  = '';
let historyShown = false;
let lookupToken  = 0;           // only the newest lookup may draw
const lookupCache = new Map();  // word → Promise of its entries

/** The bare word, as the server reads it: lower case, letters only. */
function cleanWord(word) {
  return String(word || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

function lookupDictionary(rawWord) {
  const word = cleanWord(rawWord);
  if (!word || !dictResults) return;
  if (trail.words[trail.at] !== word) {
    trail.words = [...trail.words.slice(0, trail.at + 1), word].slice(-TRAIL_MAX);
    trail.at = trail.words.length - 1;
  }
  showWord(word);
}

function travel(step) {
  // From the history list of a fresh page, "back" returns to the last word.
  const at = currentWord ? trail.at + step : trail.at;
  const word = trail.words[at];
  if (!word) return;
  trail.at = at;
  hideSuggestions();
  showWord(word);
}

function syncTravelButtons() {
  writeJSON(sessionStorage, TRAIL_KEY, trail);
  document.getElementById('dict-back').disabled = !trail.words[currentWord ? trail.at - 1 : trail.at];
  document.getElementById('dict-forward').disabled = !currentWord || !trail.words[trail.at + 1];
}

async function showWord(word) {
  const token = ++lookupToken;
  currentWord = word;
  dictWordInput.value = word;
  setHistoryShown(false);
  syncTravelButtons();
  dictNeighbors.hidden = true;
  dictResults.innerHTML = '<div class="dx-note">Looking up…</div>';

  try {
    const [data, sources] = await Promise.all([fetchEntries(word), selectedDictionaries()]);
    if (token !== lookupToken) return;
    if (sources?.length === 0) {
      dictResults.innerHTML = '<div class="dx-note">Every dictionary is switched off. Choose some with the <b>AA</b> button above.</div>';
      return;
    }
    dictResults.innerHTML = '';
    dictResults.scrollTop = 0;
    renderEntries(dictResults, word, data);
    if (data.length) addHistory(word);
    const headword = data.find(e => !e.type && /^\p{L}+$/u.test(e.word))?.word || word;
    showNeighbors(headword, token);
  } catch {
    if (token === lookupToken) dictResults.innerHTML = LOOKUP_FAILED;
  }
}

const LOOKUP_FAILED = '<div class="dx-note dx-note--error">The lookup failed. Please try again.</div>';

function fetchEntries(word) {
  if (!lookupCache.has(word)) {
    if (lookupCache.size > 100) lookupCache.clear();
    const request = requestEntries(word);
    lookupCache.set(word, request);
    request.catch(() => {
      if (lookupCache.get(word) === request) lookupCache.delete(word);
    });
  }
  return lookupCache.get(word);
}

async function requestEntries(word) {
  const params = new URLSearchParams({ word });
  const sources = await selectedDictionaries();
  if (sources !== null) params.set('sources', sources.join(','));
  if (pageLang) params.set('lang', pageLang);
  const res = await fetch(`${baseUrl}/api/dictionary?${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** The words before and after this one in the dictionary. */
async function showNeighbors(word, token) {
  try {
    const res = await fetch(`${baseUrl}/api/dictionary/neighbors?${new URLSearchParams({ word })}`);
    if (!res.ok) return;
    const { prev, next } = await res.json();
    if (token !== lookupToken || historyShown || !(prev || next)) return;
    const button = (w, dir, label) => (w ? `
      <button type="button" class="dx-neighbor dx-neighbor--${dir}" data-lookup="${esc(w)}" title="${label}: ${esc(w)}">
        ${icon(dir, 16)}<span class="pali-text">${esc(w)}</span>
      </button>` : '<span></span>');
    dictNeighbors.innerHTML = button(prev, 'left', 'Previous word') + button(next, 'right', 'Next word');
    dictNeighbors.hidden = false;
  } catch { /* the entry itself is already on screen */ }
}

/** Any button that carries a word opens it as a new lookup. */
function onWordButton(e) {
  const button = e.target.closest('[data-lookup]');
  if (button) selectSuggestion(button.dataset.lookup);
}

const getHistory = () => readJSON(localStorage, HISTORY_KEY, []);

function addHistory(word) {
  writeJSON(localStorage, HISTORY_KEY,
    [word, ...getHistory().filter(w => w !== word)].slice(0, HISTORY_MAX));
}

function setHistoryShown(shown) {
  historyShown = shown;
  document.getElementById('dict-history-btn').setAttribute('aria-pressed', String(shown));
}

function showHistory() {
  lookupToken++;
  setHistoryShown(true);
  dictNeighbors.hidden = true;
  const words = getHistory();
  if (!words.length) {
    dictResults.innerHTML = `<div class="dx-note">
      Click any Pāli word in the text, or type one above. Words you look up are listed here.</div>`;
    return;
  }
  dictResults.innerHTML = `
    <div class="dx-history-head"><span>Recent words</span>
      <button type="button" class="dx-link">Clear</button></div>
    <ul class="dx-history">${words.map(w => `
      <li><button type="button" data-lookup="${esc(w)}"><span class="pali-text">${esc(w)}</span></button></li>`).join('')}
    </ul>`;
  dictResults.querySelector('.dx-link').addEventListener('click', () => {
    writeJSON(localStorage, HISTORY_KEY, []);
    showHistory();
  });
}

/** Re-run the current lookup after another choice of dictionaries. */
export function refreshDictionaryLookup() {
  lookupCache.clear();
  if (currentWord && !historyShown) showWord(currentWord);
}

// ── Autocomplete suggestions ──────────────────────────────────────

async function fetchSuggestions(query) {
  if (suggestAbortController) suggestAbortController.abort();
  suggestAbortController = new AbortController();

  try {
    const res  = await fetch(
      `${baseUrl}/api/suggest_word?q=${encodeURIComponent(query)}`,
      { signal: suggestAbortController.signal }
    );
    const data = await res.json();
    renderSuggestions(data);
  } catch (err) {
    if (err.name !== 'AbortError') hideSuggestions();
  }
}

function renderSuggestions(items) {
  if (!items?.length || !dictSuggestions) { hideSuggestions(); return; }

  dictSuggestions.innerHTML = items.map(item => `
    <li class="dict-suggestion-item"
        role="option"
        data-word="${item}"
        tabindex="-1">
      <span class="suggest-word pali-text">${item}</span>
    </li>
  `).join('');

  dictSuggestions.querySelectorAll('.dict-suggestion-item').forEach(li => {
    li.addEventListener('mousedown', e => {
      e.preventDefault();
      selectSuggestion(li.dataset.word);
    });
  });

  dictSuggestions.classList.add('open');
}

function updateActiveSuggestion(items) {
  items.forEach((li, i) => li.classList.toggle('active', i === activeSuggestionIndex));
  if (activeSuggestionIndex >= 0) {
    items[activeSuggestionIndex]?.scrollIntoView({ block: 'nearest' });
  }
}

function selectSuggestion(word) {
  if (!word || !dictWordInput) return;
  dictWordInput.value = word;
  hideSuggestions();
  lookupDictionary(word);
}

function hideSuggestions() {
  suggestAbortController?.abort(); // a late answer must not cover the result
  if (dictSuggestions) {
    dictSuggestions.innerHTML = '';
    dictSuggestions.classList.remove('open');
  }
  activeSuggestionIndex = -1;
}

// ── Render dictionary results ─────────────────────────────────────

const MAX_AUTO_DEPTH = 2;  // a part may itself be a compound

/** Draw every entry of `word` into `container`. */
function renderEntries(container, word, data, depth = 0) {
  const splits  = data.filter(e => e.type === 'deconstruction' && e.components?.length)
    .map(e => e.components);
  const entries = data.filter(e => e.type !== 'deconstruction');

  if (!data.length) {
    container.innerHTML = `<div class="dx-note">Nothing found for
      <span class="pali-text">${esc(word)}</span>.</div>`;
    return;
  }
  if (splits.length) {
    container.append(buildBreakdown(word, splits, entries, depth));
    return;
  }
  container.insertAdjacentHTML('beforeend', groupsHtml(entries));
  hoistSplits(container, word, depth);
}

/**
 * Word breakdown: every part is a tab, and its meaning opens in the pane
 * below. Only the tabs of one breakdown stay in view while the meaning
 * scrolls; the other ways to split the word wait in a closed list, or a long
 * compound would leave no room for the meaning. Entries found for the whole
 * word get a tab of their own.
 */
function buildBreakdown(word, splits, wholeEntries, depth) {
  const box = document.createElement('div');
  box.className = `dx-breakdown${depth ? ' dx-breakdown--nested' : ''}`;

  const tab = (part, whole = false) => `
    <button type="button" class="dx-tab" aria-pressed="false"
            data-part="${esc(whole ? '' : part)}"><span class="pali-text">${esc(part)}</span></button>`;
  const others = splits.length - 1;
  box.innerHTML = `
    <div class="dx-parts-head">
      ${wholeEntries.length ? tab(word, true) : `<span class="dx-whole pali-text">${esc(word)}</span>`}
    </div>
    <div class="dx-parts"></div>
    ${others ? `<details class="dx-others">
      <summary>${others} other ${others === 1 ? 'way' : 'ways'} to split it</summary>
      <div class="dx-others-list"></div>
    </details>` : ''}
    <div class="dx-pane" aria-live="polite"></div>`;

  const parts = box.querySelector('.dx-parts');
  const more  = box.querySelector('.dx-others');
  const pane  = box.querySelector('.dx-pane');
  let selected = null;

  function showSplit(index) {
    parts.innerHTML = splits[index].map(p => tab(p)).join('<span class="dx-plus" aria-hidden="true">+</span>');
    if (!more) return;
    more.open = false;
    more.querySelector('.dx-others-list').innerHTML = splits.map((split, i) => (i === index ? '' : `
      <button type="button" class="dx-other pali-text" data-split="${i}">${esc(split.join(' + '))}</button>`)).join('');
  }

  const markSelected = () => box.querySelectorAll(':scope > .dx-parts-head .dx-tab, :scope > .dx-parts .dx-tab')
    .forEach(t => t.setAttribute('aria-pressed', String(t.dataset.part === selected)));

  /** A new meaning is read from its start, also after scrolling down. */
  function toStart() {
    const scroller = box.closest('.sb-dict-results');
    if (!scroller || depth) return;
    const hidden = scroller.getBoundingClientRect().top + parts.offsetHeight - pane.getBoundingClientRect().top;
    if (hidden > 0) scroller.scrollTop -= hidden;
  }

  async function select(part) {
    if (part === selected) return;
    selected = part;
    markSelected();
    toStart();
    if (!part) {
      pane.innerHTML = groupsHtml(wholeEntries);
      return;
    }
    pane.innerHTML = '<div class="dx-note">Looking up…</div>';
    try {
      const data = await fetchEntries(cleanWord(part));
      if (selected !== part) return;
      pane.innerHTML = '';
      renderEntries(pane, part, data, depth + 1);
    } catch {
      if (selected !== part) return;
      pane.innerHTML = LOOKUP_FAILED;
      selected = null;  // the same tab can be tried again
    }
  }

  box.addEventListener('click', e => {
    if (e.target.closest('.dx-breakdown') !== box) return; // a breakdown inside the pane
    const hit = e.target.closest('.dx-tab');
    const other = e.target.closest('.dx-other');
    if (hit) select(hit.dataset.part);
    if (other) {
      const split = splits[other.dataset.split];
      showSplit(Number(other.dataset.split));
      if (split.includes(selected)) markSelected(); else select(split[0]);
    }
  });
  showSplit(0);
  if (depth <= MAX_AUTO_DEPTH) select(splits[0][0]);
  return box;
}

/**
 * Words with their own entry may also have a possible breakdown; the server
 * repeats it inside each definition. Show it once, closed, under the meanings.
 */
function hoistSplits(container, word, depth) {
  const found = [...container.querySelectorAll('.dpd-deconstructor')];
  if (!found.length) return;
  const group = found[0].closest('.dx-group');
  const splits = [...found[0].querySelectorAll('.dpd-decon-part')]
    .map(el => el.textContent.split('+').map(p => p.trim()).filter(Boolean))
    .filter(parts => parts.length > 1);
  found.forEach(el => el.remove());
  if (!splits.length) return;

  const details = document.createElement('details');
  details.className = 'dx-group';
  details.innerHTML = '<summary>Possible word breakdown</summary>';
  details.addEventListener('toggle', () => {
    details.append(buildBreakdown(word, splits, [], depth + 1));
  }, { once: true });
  group.after(details);
}

let resultCount = 0;

const isOpenAt = (mode, i) => mode === 'all' || (mode === 'one' && i === 0);

/**
 * One collapsible group per dictionary; senses of a headword stay together.
 * With "one at a time" they share a name, and the browser closes the others.
 */
function groupsHtml(entries) {
  const groups = new Map();
  for (const entry of entries) {
    const id = entry.source_id || entry.book_name || '';
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(entry);
  }

  const mode = loadSettings().dictionaryOpen;
  const result = `dx-${++resultCount}`;
  return [...groups.values()].map((list, i) => {
    const usages = list.flatMap(e => (e.type === 'usages' ? e.usages || [] : []));
    const name = list[0].source_name || list[0].book_name || 'Dictionary';
    return `<details class="dx-group" data-result="${result}"${mode === 'one' ? ` name="${result}"` : ''}${isOpenAt(mode, i) ? ' open' : ''}>
      <summary>${esc(name)}</summary>
      ${usages.length ? usages.map(usageHtml).join('') : headwordsHtml(list)}
    </details>`;
  }).join('');
}

/** Open and close what is on screen after the setting has changed. */
export function applyOpenMode() {
  const mode = loadSettings().dictionaryOpen;
  const seen = new Map(); // result → dictionaries so far
  const groups = [...dictResults.querySelectorAll('.dx-group[data-result]')];
  groups.forEach(el => el.removeAttribute('name'));
  for (const el of groups) {
    const i = seen.get(el.dataset.result) || 0;
    seen.set(el.dataset.result, i + 1);
    el.open = isOpenAt(mode, i);
    if (mode === 'one') el.setAttribute('name', el.dataset.result);
  }
}

function headwordsHtml(list) {
  const heads = new Map();
  for (const e of list) {
    if (!heads.has(e.word)) heads.set(e.word, []);
    heads.get(e.word).push(e.definition);
  }
  return [...heads].map(([word, defs]) => `
    <section class="dx-entry">
      <h3 class="dx-headword"><span class="pali-text">${esc(word)}</span></h3>
      ${defs.length === 1
        ? `<div class="dx-def">${defs[0]}</div>`
        : `<ol class="dx-senses">${defs.map(d => `<li class="dx-def">${d}</li>`).join('')}</ol>`}
    </section>`).join('');
}

function usageHtml(u) {
  const url  = baseUrl + u.reader_url;
  // A passage on this page is scrolled to; any other opens beside it.
  const here = !!loadedTarget(url);
  return `<div class="dx-usage">
    <div class="dx-usage-pali pali-text">${highlightInflected(u.pali || '', [u.word + (u.ending || ''), u.word])}</div>
    ${u.translation ? `<div class="dx-usage-trans">${u.translation}</div>` : ''}
    <a class="dx-usage-link" href="${esc(url)}"${here ? '' : ' target="_blank" rel="noopener"'}>
      <span class="pali-text">${esc(u.book_name)}</span>${icon(here ? 'arrow' : 'external', 14)}
    </a>
  </div>`;
}

/** Mark the first of `surfaces` that occurs in the sentence. */
function highlightInflected(sentence, surfaces) {
  for (const surface of surfaces) {
    if (!surface) continue;
    let marked = false;
    const html = String(sentence).replace(/(<[^>]+>)|([^<]+)/g, (match, tag, text) => {
      if (tag || marked) return match;
      const idx = text.toLowerCase().indexOf(surface.toLowerCase());
      if (idx === -1) return match;
      marked = true;
      const end = idx + surface.length;
      return `${text.slice(0, idx)}<mark>${text.slice(idx, end)}</mark>${text.slice(end)}`;
    });
    if (marked) return html;
  }
  return sentence;
}

// ── Get word at cursor ────────────────────────────────────────────

export function getWordAtPoint(e) {
  if (!document.caretRangeFromPoint) return null;
  const range = document.caretRangeFromPoint(e.clientX, e.clientY);
  if (!range) return null;

  const node = range.startContainer;
  const offset = range.startOffset;

  if (node.nodeType !== Node.TEXT_NODE) return null;

  const fullText = node.textContent;
  const lang = node.parentElement?.closest('[lang]')?.getAttribute('lang') || 'en';
  const script = node.parentElement?.closest('[data-script]')?.getAttribute('data-script') || null;

  return extractWordAt(fullText, offset, lang, script);
}

function extractWordAt(text, offset, lang, script) {
  const spaceDelimitedScripts = ['ro', 'si', 'hi', 'be', 'as', 'gm', 'gj', 'te', 'ka', 'mm', 'tb', 'cy', 'br'];
  const spaceDelimitedLangs   = ['en', 'in', 'es', 'pt', 'hi', 'si', 'ch'];

  const isSpaceDelimited = spaceDelimitedLangs.includes(lang) || spaceDelimitedScripts.includes(script);

  if (isSpaceDelimited) {
    return extractByWhitespace(text, offset);
  }

  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return extractBySegmenter(text, offset, lang);
  }

  return extractByScriptRange(text, offset);
}

function extractByWhitespace(text, offset) {
  const wordBoundary = /[\s\u200b\u00a0।॥၊။,\.\!\?;:\"\'()\[\]{}<>\/\\]/;
  const ch = text[offset];
  if (ch === undefined || wordBoundary.test(ch)) return null;

  let start = offset;
  let end = offset;

  while (start > 0 && !wordBoundary.test(text[start - 1])) start--;
  while (end < text.length && !wordBoundary.test(text[end])) end++;

  return text.slice(start, end).trim() || null;
}

function extractBySegmenter(text, offset, lang) {
  const langMap = {
    th: 'th', my: 'my', lo: 'lo', km: 'km',
    tt: 'th', en: 'en', hi: 'hi', si: 'si', be: 'bn',
    as: 'as', gm: 'pa', gj: 'gu', te: 'te',
    ka: 'kn', mm: 'ml', tb: 'bo', cy: 'ru',
  };
  const locale = langMap[lang] || lang;

  try {
    const segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
    const segments = [...segmenter.segment(text)];

    for (const seg of segments) {
      const segStart = seg.index;
      const segEnd   = seg.index + seg.segment.length;
      if (offset >= segStart && offset <= segEnd) {
        if (seg.isWordLike === false) return null;
        return seg.segment.trim() || null;
      }
    }
  } catch { /* fall through */ }

  return extractByScriptRange(text, offset);
}

function extractByScriptRange(text, offset) {
  const scriptRanges = [
    [0x0E00, 0x0E7F], [0x0E80, 0x0EFF], [0x1000, 0x109F],
    [0x1780, 0x17FF], [0x1A20, 0x1AAF],
  ];

  function isScriptChar(ch) {
    const cp = ch.codePointAt(0);
    return scriptRanges.some(([lo, hi]) => cp >= lo && cp <= hi);
  }

  const ch = text[offset];
  if (ch === undefined || !isScriptChar(ch)) return null;

  let start = offset;
  let end   = offset;

  while (start > 0 && isScriptChar(text[start - 1])) start--;
  while (end < text.length && isScriptChar(text[end]))  end++;

  return text.slice(start, end).trim() || null;
}
