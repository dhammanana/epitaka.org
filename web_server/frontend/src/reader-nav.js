/**
 * reader-nav.js
 * Moving around inside a book: previous / next section links under the open
 * section, paragraph stepping, and the reading shortcuts.
 */
import { esc } from './libs/util.js';
import { icon } from './libs/icons.js';
import { addRecent } from './libs/recent.js';
import { addShortcuts } from './shortcuts.js';
import { loadSettings, saveSettings, applySettings } from './settings.js';
import { setCurrentParagraph } from './section-context.js';

export function initReaderNav({ bookId, lang, sidebar, toggleSettings }) {
  const open = document.querySelector('.section-content.open')?.closest('.section-block');
  const blocks = [...document.querySelectorAll('.section-block')]
    .filter(b => b.querySelector('a.section-heading-link'));
  const at = blocks.indexOf(open);
  const prev = at > 0 ? blocks[at - 1] : null;
  const next = open ? blocks[at + 1] : blocks[0];

  const href = b => b?.querySelector('a.section-heading-link').href;
  const title = b => b.querySelector('.section-heading-text')?.textContent.trim() || '';

  if (open) {
    const link = (b, dir, label) => (b ? `
      <a class="secnav-link secnav-${dir}" href="${esc(href(b))}">
        ${icon(dir, 20)}<span><small>${label}</small><span class="pali-text">${esc(title(b))}</span></span>
      </a>` : '<span></span>');
    const nav = document.createElement('nav');
    nav.className = 'secnav';
    nav.setAttribute('aria-label', 'Sections');
    nav.innerHTML = link(prev, 'left', 'Previous') + link(next, 'right', 'Next');
    open.after(nav);
  }

  const bookTitle = document.querySelector('.book-title')?.textContent.trim() || bookId;
  addRecent({
    bookId,
    book: bookTitle,
    section: open ? title(open) : '',
    url: window.location.pathname + window.location.hash,
    at: Date.now(),
  });

  /* ── Paragraph stepping ── */
  const bar = document.getElementById('topbar');
  function step(dir) {
    const rows = [...document.querySelectorAll('.section-content.open .para-group')];
    if (!rows.length) return;
    const line = bar.offsetHeight + 24;
    const tops = rows.map(r => r.getBoundingClientRect().top - line);
    // From the paragraph this last stopped at, if it is still there: the page
    // may have shifted a little since. Otherwise from the scroll position.
    const at = rows.findIndex(r => r.classList.contains('para-current'));
    const i = at !== -1 && Math.abs(tops[at]) < 80 ? at + dir : dir > 0 ? tops.findIndex(t => t > 4) : tops.findLastIndex(t => t < -4);
    const target = rows[i];
    if (!target) return;
    window.scrollBy({ top: tops[i], behavior: 'instant' });
    setCurrentParagraph(target);
  }

  function fontSize(delta) {
    const s = loadSettings(lang);
    s.fontSize = delta ? Math.min(32, Math.max(10, (parseInt(s.fontSize, 10) || 22) + delta)) : 22;
    saveSettings(s);
    applySettings(s);
  }

  const goTo = b => { if (b) window.location.href = href(b); };

  addShortcuts('Reading', [
    { keys: ['j'], label: 'Next paragraph', run: () => step(1) },
    { keys: ['k'], label: 'Previous paragraph', run: () => step(-1) },
    { keys: [']', 'ArrowRight'], label: 'Next section', run: () => goTo(next) },
    { keys: ['[', 'ArrowLeft'], label: 'Previous section', run: () => goTo(prev) },
    { keys: ['+', '='], show: ['+'], label: 'Larger text', run: () => fontSize(1) },
    { keys: ['-'], label: 'Smaller text', run: () => fontSize(-1) },
    { keys: ['0'], label: 'Default text size', run: () => fontSize(0) },
  ]);
  addShortcuts('Panels', [
    { keys: ['c'], label: 'Table of contents', run: () => sidebar.toggle('toc') },
    { keys: ['o'], label: 'Outline with study guides', run: () => sidebar.toggle('outline') },
    { keys: ['s'], label: 'Settings', run: toggleSettings },
  ]);
}
