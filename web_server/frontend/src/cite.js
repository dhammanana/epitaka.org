/**
 * cite.js
 * "Copy as citation": every paragraph has a quote button, and y / Y copy the
 * paragraph being read. Selected text, when there is some, is quoted instead.
 *
 *   “…text…”
 *   DN 1, Paribbājakakathā, § 5. PTS D i 2; VRI D i 2. E-Piṭaka, https://…
 */
import { esc } from './libs/util.js';
import { icon } from './libs/icons.js';
import { copyToClipboard } from './libs/clipboard.js';
import { loadSettings } from './settings.js';
import { addShortcuts } from './shortcuts.js';
import { currentParagraph, currentSection, itemAt, sectionContext, sectionOf } from './section-context.js';

const EDITIONS = { pts: 'PTS', vri: 'VRI', myanmar: 'Myanmar', thai: 'Thai' };
const ROMAN = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
const { baseUrl, bookId, lang } = window.BOOK_CONFIG;

// section → context, loaded ahead of time: Safari only copies directly in a key
// press or click.
const contexts = new Map();
let popup = null;

const clean = text => text.replace(/\s+/g, ' ').trim();
const withoutNumber = title => clean(title || '').replace(/^\d+\.\s*/, '');

/** 'PTS D i 47–48' for the pages a paragraph stands on. */
function pages(group, edition, context) {
  let from = context?.pages?.[edition];
  let to = from;
  for (const g of group.closest('.section-content').querySelectorAll('.para-group')) {
    const marks = [...g.querySelectorAll(`.page-num-badge[data-page-system="${edition}"]`)]
      .map(el => el.textContent.trim().split(/\s+/).pop());
    if (g === group) {
      // A page that begins on the first line is where the paragraph starts.
      const firstRow = g.querySelector('.sentence-row');
      if (marks.length && (!from || firstRow?.querySelector(`.page-num-badge[data-page-system="${edition}"]`))) from = marks[0];
      to = marks.at(-1) || from;
      break;
    }
    if (marks.length) from = marks.at(-1);
  }
  if (!from) return '';
  const [volume, page] = from.split('.');
  const [lastVolume, last] = to.split('.');
  const number = n => String(n).replace(/^0+/, '');
  const range = volume === lastVolume && last !== page ? `–${number(last)}` : '';
  return [EDITIONS[edition], context.abbr, ROMAN[volume] ?? volume, number(page) + range].filter(Boolean).join(' ');
}

/** The short address: the server sends it on to the section's full one. */
function link(group) {
  const site = new URL(document.querySelector('link[rel="canonical"]')?.href || window.location.href).origin;
  return `${site}${baseUrl}/${lang}/book/${encodeURIComponent(bookId)}/${sectionOf(group)}#${group.dataset.paraId}`;
}

export function citation(group) {
  const para = Number(group.dataset.paraId);
  const context = contexts.get(sectionOf(group));
  const heading = group.closest('.section-block').querySelector('.section-heading-text');
  const book = document.querySelector('.book-title')?.textContent;
  const sutta = context?.sutta;
  const section = withoutNumber(heading?.textContent);
  const item = context && itemAt(context, para);
  const chosen = loadSettings(lang).pageSystem;
  const editions = [...new Set(['pts', EDITIONS[chosen] ? chosen : 'vri'])];
  const numbered = item && item.para <= para ? item.number : '';
  // Verse collections: "Dhp 183", not the range "Dhp 179-196" of its chapter.
  const range = /^(.*?)(\d+)-(\d+)$/.exec(sutta?.ref || '');
  const isVerse = range && +numbered >= +range[2] && +numbered <= +range[3];
  const where = [
    isVerse ? range[1] + numbered : sutta?.ref,
    sutta?.ref && !section.includes(withoutNumber(sutta.title)) ? withoutNumber(sutta.title) : '',
    section,
    sutta?.ref ? '' : clean(book || ''),
    numbered && !isVerse ? `§ ${numbered}` : '',
  ].filter((v, i, all) => v && all.indexOf(v) === i).join(', ');
  const printed = context ? editions.map(e => pages(group, e, context)).filter(Boolean).join('; ') : '';
  return `${where}. ${printed ? `${printed}. ` : ''}E-Piṭaka, ${link(group)}`;
}

/** The selection when it lies in the text, otherwise the visible lines. */
function quote(group) {
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed && group.contains(selection.anchorNode)) {
    const text = clean(selection.toString());
    if (text) return `“${text}”`;
  }
  const words = el => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('sup').forEach(note => note.remove()); // footnote marks
    return copy.textContent;
  };
  const read = selector => clean([...group.querySelectorAll(selector)]
    .filter(el => el.style.display !== 'none').map(words).join(' '));
  return [read('.pali-text'), read('.translation-text')].filter(Boolean).join('\n\n');
}

let toastTimer;
function toast(message) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

const COPY = {
  passage: { text: g => `${quote(g)}\n\n${citation(g)}`, done: 'Text and citation copied' },
  cite:    { text: citation, done: 'Citation copied' },
  link:    { text: link, done: 'Link copied' },
};

function copy(kind, group) {
  if (!group) return;
  copyToClipboard(COPY[kind].text(group), {
    successMessage: COPY[kind].done, errorMessage: 'Copying was blocked by the browser', toast });
}

/* ── Popup ── */

function closePopup(refocus = false) {
  if (!popup) return;
  const { button } = popup;
  popup.el.remove();
  popup = null;
  button.setAttribute('aria-expanded', 'false');
  if (refocus) button.focus();
}

function openPopup(button) {
  const group = button.closest('.para-group');
  const again = popup?.button === button;
  closePopup();
  if (again) return;
  const el = document.createElement('div');
  el.className = 'cite open';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Cite this passage');
  el.innerHTML = `
    <p class="cite-text">${esc(citation(group))}</p>
    <div class="cite-actions">
      <button type="button" data-copy="passage">Copy text and citation <kbd>y</kbd></button>
      <button type="button" data-copy="cite">Citation only <kbd>⇧ Y</kbd></button>
      <button type="button" data-copy="link">Link only</button>
    </div>`;
  el.addEventListener('click', e => {
    const kind = e.target.closest('[data-copy]')?.dataset.copy;
    if (kind) { copy(kind, group); closePopup(true); }
  });
  button.after(el);
  button.setAttribute('aria-expanded', 'true');
  popup = { el, button };
  // The page numbers of a section just scrolled to may still be on their way.
  if (!contexts.has(sectionOf(group))) {
    loadContext(sectionOf(group)).then(() => { el.querySelector('.cite-text').textContent = citation(group); });
  }
}

async function loadContext(section) {
  if (!section || contexts.has(section)) return;
  try { contexts.set(section, await sectionContext(section)); } catch { /* cited without pages */ }
}

/** Give every paragraph in `root` its quote button. */
export function addCiteButtons(root) {
  for (const group of root.querySelectorAll('.para-group')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cite-btn';
    button.title = 'Cite this passage (y)';
    button.setAttribute('aria-label', 'Cite this passage');
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = icon('quote', 17);
    // Keep a selection alive: it is what gets quoted.
    button.addEventListener('mousedown', e => e.preventDefault());
    group.prepend(button);
  }
}

export function initCite() {
  if (!currentSection()) return;
  addCiteButtons(document);
  loadContext(currentSection());
  window.addEventListener('epitaka:section', () => loadContext(currentSection()));
  document.addEventListener('click', e => {
    const button = e.target.closest('.cite-btn');
    if (button) openPopup(button);
    else if (popup && !popup.el.contains(e.target)) closePopup();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && popup) { e.stopPropagation(); closePopup(true); }
  }, true);

  // A selection says which paragraph is meant better than the scroll position.
  const target = () => {
    const node = window.getSelection()?.isCollapsed === false ? window.getSelection().anchorNode : null;
    return (node?.nodeType === 3 ? node.parentElement : node)?.closest?.('.para-group') || currentParagraph();
  };
  addShortcuts('Reading', [
    { keys: ['y'], label: 'Copy the paragraph with its citation', run: () => copy('passage', target()) },
    { keys: ['Y'], label: 'Copy the citation only', run: () => copy('cite', target()) },
  ]);
}
