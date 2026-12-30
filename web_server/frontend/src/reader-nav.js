/**
 * reader-nav.js
 * Moving around inside a book: section and paragraph stepping, the reading
 * shortcuts, and the list of recently read books.
 */
import { addRecent } from './libs/recent.js';
import { addShortcuts } from './shortcuts.js';
import { loadSettings, saveSettings, applySettings } from './settings.js';
import { currentSection, sectionBlock, setCurrentParagraph } from './section-context.js';

export function initReaderNav({ bookId, lang, flow, sidebar, toggleSettings }) {
  const bookTitle = document.querySelector('.book-title')?.textContent.trim() || bookId;
  const remember = () => {
    const block = sectionBlock(currentSection());
    addRecent({
      bookId,
      book: bookTitle,
      section: block?.querySelector('.section-heading-text')?.textContent.trim() || '',
      url: window.location.pathname + window.location.hash,
      at: Date.now(),
    });
  };
  remember();
  window.addEventListener('epitaka:section', remember);

  /** Next (1) or previous (-1) section; from the contents, the first one. */
  function go(step) {
    if (flow) flow.turn(step);
    else if (step > 0) document.querySelector('.book-contents a.section-heading-link')?.click();
  }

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

  addShortcuts('Reading', [
    { keys: ['j'], label: 'Next paragraph', run: () => step(1) },
    { keys: ['k'], label: 'Previous paragraph', run: () => step(-1) },
    { keys: [']', 'ArrowRight'], label: 'Next section', run: () => go(1) },
    { keys: ['[', 'ArrowLeft'], label: 'Previous section', run: () => go(-1) },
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
