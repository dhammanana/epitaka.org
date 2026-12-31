/**
 * libs/word-diff.js
 * What changed between two versions of a line, word by word, as safe HTML with
 * <del> and <ins>. Words come from Intl.Segmenter, so it also works for Thai,
 * Lao, Khmer, Myanmar, Chinese and Japanese, which have no spaces.
 */
import { esc } from './util.js';

const TAGS = /&lt;(\/?)(b|i)&gt;/gi;
/** Escaped text in which only <b> and <i> are real. */
export const richText = text => esc(text).replace(TAGS, (_, end, tag) => `<${end}${tag.toLowerCase()}>`);

function words(text, lang) {
  const out = [];
  for (const part of text.split(/(<\/?[bi]>)/i)) {
    if (/^<\/?[bi]>$/i.test(part)) out.push(part);
    else if (window.Intl?.Segmenter) {
      for (const s of new Intl.Segmenter(lang, { granularity: 'word' }).segment(part)) out.push(s.segment);
    } else out.push(...(part.match(/\s+|[\p{L}\p{M}\p{N}]+|[^\s\p{L}\p{M}\p{N}]/gu) || []));
  }
  return out;
}

/** [[kind, text]] with kind '=', '-' or '+'. */
export function diffWords(before, after, lang = 'en') {
  const a = words(before, lang), b = words(after, lang);
  let start = 0, end = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  while (end < a.length - start && end < b.length - start && a.at(-1 - end) === b.at(-1 - end)) end++;
  const x = a.slice(start, a.length - end), y = b.slice(start, b.length - end);
  const parts = [['=', a.slice(0, start).join('')]];
  const add = (kind, text) => {
    if (parts.at(-1)[0] === kind) parts.at(-1)[1] += text; else parts.push([kind, text]);
  };
  if (x.length * y.length > 1e6) { // two very long, very different texts
    add('-', x.join('')); add('+', y.join(''));
  } else {
    // Longest common subsequence.
    const w = y.length + 1;
    const len = new Uint16Array((x.length + 1) * w);
    for (let i = x.length - 1; i >= 0; i--) {
      for (let j = y.length - 1; j >= 0; j--) {
        len[i * w + j] = x[i] === y[j] ? len[(i + 1) * w + j + 1] + 1
          : Math.max(len[(i + 1) * w + j], len[i * w + j + 1]);
      }
    }
    let i = 0, j = 0;
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i] === y[j]) { add('=', x[i++]); j++; }
      else if (j >= y.length || (i < x.length && len[(i + 1) * w + j] >= len[i * w + j + 1])) add('-', x[i++]);
      else add('+', y[j++]);
    }
  }
  add('=', a.slice(a.length - end).join(''));
  return join(parts);
}

/** A lone space between two changes reads better as part of the change. */
function join(parts) {
  const out = [];
  let removed = '', added = '';
  const flush = () => {
    if (removed) out.push(['-', removed]);
    if (added) out.push(['+', added]);
    removed = added = '';
  };
  parts.forEach(([kind, text], i) => {
    if (kind === '-') removed += text;
    else if (kind === '+') added += text;
    else if (/^\s+$/.test(text) && (removed || added) && i < parts.length - 1) { removed += text; added += text; }
    else if (text) { flush(); out.push(['=', text]); }
  });
  flush();
  return out;
}

export const diffHTML = (before, after, lang) => diffWords(before, after, lang)
  .map(([kind, text]) => {
    // Tags may open in one part and close in another: shown as text there.
    if (kind === '=') return richText(text);
    return kind === '-' ? `<del>${esc(text)}</del>` : `<ins>${esc(text)}</ins>`;
  }).join('');
