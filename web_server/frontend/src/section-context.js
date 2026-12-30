/**
 * section-context.js
 * What the reader knows about the open section: the same passage in the
 * related books, the sutta reference and the printed pages. One request,
 * shared by the side panel, the M / A / Ṭ buttons and the citations.
 */
const { bookId, baseUrl, lang, paraId } = window.BOOK_CONFIG;

let request = null;

/** Resolves to the context, or null when no section is open. */
export function sectionContext() {
  if (!paraId) return Promise.resolve(null);
  request ||= fetch(`${baseUrl}/api/book/${encodeURIComponent(bookId)}/context?para_id=${paraId}`)
    .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .catch(err => { request = null; throw err; });
  return request;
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

export function setCurrentParagraph(group) {
  document.querySelector('.para-current')?.classList.remove('para-current');
  group?.classList.add('para-current');
  window.dispatchEvent(new Event('epitaka:paragraph'));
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
