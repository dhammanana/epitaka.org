/** libs/util.js — small helpers shared by the palette, search page and reader. */
import { TextProcessor, Script } from '../pali-script.js';

export function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Any Pāli script → Roman, which is what the search APIs index. */
export function toRoman(text) {
  if (!text || /^[\x00-\u024f\u1e00-\u1eff\u2000-\u206f]*$/.test(text)) return text;
  try {
    return TextProcessor.convert(TextProcessor.convertFromMixed(text), Script.RO).trim() || text;
  } catch {
    return text;
  }
}

/** Lower-case and drop diacritics, keeping one output char per input char. */
export function fold(text) {
  return [...String(text)].map(c => {
    const base = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return base.length === c.length ? base : c;
  }).join('');
}

/** Split a query into its search terms; "quoted text" stays one term. */
export function queryTerms(query) {
  return [...String(query).matchAll(/"([^"]+)"|(\S+)/g)]
    .map(m => (m[1] || m[2]).replace(/"/g, '').trim()).filter(Boolean);
}

/** Wrap every occurrence of the terms in <mark>, ignoring diacritics. */
export function markTerms(text, terms) {
  const folded = fold(text);
  const spans = [];
  for (const term of terms.map(fold).filter(Boolean)) {
    for (let i = folded.indexOf(term); i !== -1; i = folded.indexOf(term, i + term.length)) {
      spans.push([i, i + term.length]);
    }
  }
  if (!spans.length) return esc(text);
  spans.sort((a, b) => a[0] - b[0]);
  let out = '', at = 0;
  for (const [from, to] of spans) {
    if (to <= at) continue;
    const start = Math.max(from, at);
    out += `${esc(text.slice(at, start))}<mark>${esc(text.slice(start, to))}</mark>`;
    at = to;
  }
  return out + esc(text.slice(at));
}

export const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');

export function readJSON(storage, key, fallback) {
  try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function writeJSON(storage, key, value) {
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

/** Page config, whichever template rendered it. */
export function pageConfig() {
  const cfg = window.BOOK_CONFIG || window.INDEX_CONFIG || {};
  return { baseUrl: cfg.baseUrl || '', lang: cfg.lang || document.documentElement.lang || 'en' };
}

/* /api/menu is JSON with sorted keys; put the collections back in canon order. */
const CANON_ORDER = ['vinaya', 'sutta', 'abhidhamma', 'digha', 'majjhima', 'samyutta', 'anguttara', 'khuddaka'];
const rank = name => {
  const i = CANON_ORDER.findIndex(k => fold(name).startsWith(k));
  return i === -1 ? CANON_ORDER.length : i;
};
export const canonEntries = dict => Object.entries(dict || {}).sort(([a], [b]) => rank(a) - rank(b));

export const layerClass = category => (
  { 'Mūla': 'mula', 'Aṭṭhakathā': 'attha', 'Ṭīkā': 'tika' }[category] || 'anna');

/** The book open in the reader, or the one a search page was opened from. */
export const openBookId = () => window.BOOK_CONFIG?.bookId
  || new URLSearchParams(window.location.search).get('from') || '';

/** Rows with a book_id: those of the open book first, otherwise in order. */
export const openBookFirst = (rows, bookId = openBookId()) => (bookId
  ? [...rows.filter(r => r.book_id === bookId), ...rows.filter(r => r.book_id !== bookId)] : rows);
