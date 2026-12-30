/**
 * reader-nav.js
 * Moving around inside a book: section and paragraph stepping, the reading
 * shortcuts, and the list of recently read books.
 */
import { addRecent } from './libs/recent.js';
import { addShortcuts } from './shortcuts.js';
import { loadSettings, saveSettings, applySettings } from './settings.js';
import { currentSection, elementAt, linesOf, paragraphs, sectionBlock, setCurrentParagraph } from './section-context.js';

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

  /* ── Line stepping ── */
  const bar = document.getElementById('topbar');
  let stop = null; // where this last stopped: { el, scrollY }
  function step(dir) {
    const lines = paragraphs().flatMap(group => linesOf(group).map(({ el }) => ({ el, group })));
    if (!lines.length) return;
    const line = bar.offsetHeight + 24;
    const topOf = i => lines[i].el.getBoundingClientRect().top - line;
    // From the line this last stopped at, if the reader has not scrolled away:
    // it can be lower on the screen at the end of the text, and the page may
    // have shifted a little since. Otherwise from the scroll position.
    let i = stop ? lines.findIndex(l => l.el === stop.el) : -1;
    if (i !== -1 && (Math.abs(window.scrollY - stop.scrollY) < 2 || Math.abs(topOf(i)) < 80)) {
      i += dir;
    } else {
      const at = elementAt(lines.map(l => l.el), line);
      i = lines.findIndex(l => l.el === at);
      if (dir > 0 ? topOf(i) <= 4 : topOf(i) >= -4) i += dir;
    }
    const target = lines[i];
    if (!target) return;
    window.scrollBy({ top: topOf(i), behavior: 'instant' });
    stop = { el: target.el, scrollY: window.scrollY };
    setCurrentParagraph(target.group, target.el);
  }

  function fontSize(delta) {
    const s = loadSettings(lang);
    s.fontSize = delta ? Math.min(32, Math.max(10, (parseInt(s.fontSize, 10) || 22) + delta)) : 22;
    saveSettings(s);
    applySettings(s);
  }

  addShortcuts('Reading', [
    { keys: ['j'], label: 'Next line', run: () => step(1) },
    { keys: ['k'], label: 'Previous line', run: () => step(-1) },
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
