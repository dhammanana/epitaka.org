/**
 * section-context.js
 * Where the reader is: the section and paragraph being read, and what is known
 * about a section (the same passage in the related books, the sutta reference
 * and the printed pages). Shared by the reading flow, the side panel, the
 * M / A / Ṭ buttons, the contents list and the citations.
 */
const { bookId, baseUrl, lang, paraId } = window.BOOK_CONFIG;

/* ── The section being read (null on a book's contents page) ── */
let section = paraId || null;

export const currentSection = () => section;

/** Returns false when it already was the current one. */
export function setCurrentSection(para) {
  if (para === section) return false;
  section = para;
  window.dispatchEvent(new Event('epitaka:section'));
  return true;
}

export const sectionBlock = para =>
  document.querySelector(`.reading-flow .section-block[data-para-id="${Number(para)}"]`);

export const sectionOf = group => Number(group?.closest('.section-block')?.dataset.paraId) || section;

/**
 * What a link to this book points at, when that section is already on the
 * page: { block, para, line }. Otherwise null, and the link is followed.
 */
export function loadedTarget(href) {
  const url = new URL(href, window.location.href);
  const m = /\/([a-z]{2,3})\/book\/([^/]+)\/([^/]+)$/.exec(url.pathname);
  if (url.origin !== window.location.origin || !m || m[1] !== lang || decodeURIComponent(m[2]) !== bookId) return null;
  const block = sectionBlock(m[3].split('-').pop());
  if (!block) return null;
  const [para, line] = url.hash.slice(1).split('-').map(Number);
  return { block, para: para || null, line: line || null };
}

const requests = new Map();

/** Resolves to the context of a section, or null when there is none. */
export function sectionContext(para = section) {
  if (!para) return Promise.resolve(null);
  if (!requests.has(para)) {
    requests.set(para, fetch(`${baseUrl}/api/book/${encodeURIComponent(bookId)}/context?para_id=${para}`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .catch(err => { requests.delete(para); throw err; }));
  }
  return requests.get(para);
}

/** The numbered passage a paragraph belongs to. */
export const itemAt = (context, para) =>
  context.items.findLast(i => i.para <= para) || context.items[0] || null;

export const pageUrl = (book, slug, para) =>
  `${baseUrl}/${lang}/book/${encodeURIComponent(book)}${slug ? `/${encodeURIComponent(slug)}` : ''}${para ? `#${para}` : ''}`;

/* ── The paragraph being read ────────────────────────────────
   The one the reader picked (a click, j / k, a jump) while it is on screen,
   otherwise the one at the reading line below the top bar. */
const READING_LINE = 150;

export const paragraphs = () => [...document.querySelectorAll('.section-content.open .para-group')];

/** The lines of a paragraph: [{ para, line, el }]. In paragraph view the rows
    are empty and the sentences stand in one block (see settings.js). */
export function linesOf(group) {
  const rows = group._paraRows || [...group.querySelectorAll(':scope > .sentence-row')];
  return rows.map(row => {
    const [, para, line] = /^p-(\d+)-l-(\d+)$/.exec(row.id).map(Number);
    const texts = (row._paraOrigNodes || []).filter(n => n.matches?.('.pali-text, .translation-text'));
    return { para, line, el: texts.find(n => n.style.display !== 'none') || row };
  });
}

/** The first element that ends below a height on screen (else the last one). */
export function elementAt(elements, y) {
  let lo = 0, hi = elements.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (elements[mid].getBoundingClientRect().bottom > y) hi = mid; else lo = mid + 1;
  }
  return elements[lo] || null;
}

/** @param {Element} [line]  the line of it that was picked, marked as well */
export function setCurrentParagraph(group, line = null) {
  document.querySelector('.para-current')?.classList.remove('para-current');
  document.querySelector('.line-current')?.classList.remove('line-current');
  group?.classList.add('para-current');
  line?.classList.add('line-current');
  window.dispatchEvent(new CustomEvent('epitaka:paragraph', { detail: { line } }));
}

export function currentParagraph() {
  const chosen = document.querySelector('.para-group.para-current');
  if (chosen) {
    const { top, bottom } = chosen.getBoundingClientRect();
    if (bottom > READING_LINE - 80 && top < window.innerHeight - 40) return chosen;
  }
  const groups = paragraphs();
  let lo = 0, hi = groups.length - 1; // the first one that ends below the line
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (groups[mid].getBoundingClientRect().bottom > READING_LINE) hi = mid; else lo = mid + 1;
  }
  return groups[lo] || null;
}

/** Calls back with the paragraph id whenever another paragraph is being read. */
export function onParagraphChange(callback) {
  let last = null, queued = false;
  const check = () => {
    queued = false;
    const id = Number(currentParagraph()?.dataset.paraId) || null;
    if (id && id !== last) { last = id; callback(id); }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('epitaka:paragraph', queue);
  queue();
}
