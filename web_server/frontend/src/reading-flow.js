/**
 * reading-flow.js
 * Reading straight through a book. The server prints one section; this loads
 * the following ones as the reader nears the end, and the earlier ones from
 * the "Previous" link above the text. The address, title and language links
 * keep up with the section on screen, so reloading, sharing and bookmarking
 * give the section being read. Without script both links are ordinary links.
 */
import { applyPaliScript, currentPaliScript } from './pali-text.js';
import { applyToContent, loadSettings } from './settings.js';
import { attachPaliClickListeners } from './dictionary.js';
import { currentParagraph, sectionOf, setCurrentSection } from './section-context.js';

const { bookId, baseUrl, lang } = window.BOOK_CONFIG;
const AHEAD = 1600;      // px below the screen at which the next text is fetched
const SETTLE = 300;      // ms without scrolling before the address changes

const flow = document.querySelector('.reading-flow');
const links = { next: document.querySelector('.flow-next'), prev: document.querySelector('.flow-prev') };
const blocks = () => [...flow.querySelectorAll('.section-block')];
const hasText = block => !!block?.querySelector('.section-content');

const pending = { next: null, prev: null };

/** Load the sections after ('next') or before ('prev') those on the page. */
export function loadMore(dir, onAdded) {
  if (!links[dir]) return Promise.resolve(false);
  pending[dir] ||= fetchSections(dir, onAdded).finally(() => { pending[dir] = null; });
  return pending[dir];
}

async function fetchSections(dir, onAdded) {
  const link = links[dir];
  const edge = dir === 'next' ? blocks().at(-1) : blocks()[0];
  const query = new URLSearchParams({ [dir === 'next' ? 'after' : 'before']: edge.dataset.paraId, lang });
  link.classList.remove('is-failed');
  link.setAttribute('aria-busy', 'true');
  let data;
  try {
    const res = await fetch(`${baseUrl}/api/book/${encodeURIComponent(bookId)}/flow?${query}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch {
    link.classList.add('is-failed'); // it stays a link to the section's page
    return false;
  } finally {
    link.removeAttribute('aria-busy');
  }

  const box = document.createElement('div');
  box.innerHTML = data.html;
  const added = [...box.children];
  // Everything is put in the reader's settings before it is shown.
  applyPaliScript(currentPaliScript(), box);
  applyToContent(loadSettings(lang), box);
  attachPaliClickListeners(box);
  onAdded(box);

  if (dir === 'next') {
    flow.append(...added);
  } else {
    // Keep the text being read where it is while the page grows above it.
    const root = document.documentElement;
    root.style.overflowAnchor = 'none';
    const before = edge.getBoundingClientRect().top;
    edge.before(...added);
    updateLink(dir, data.link);
    window.scrollBy({ top: edge.getBoundingClientRect().top - before, behavior: 'instant' });
    requestAnimationFrame(() => { root.style.overflowAnchor = ''; });
    return true;
  }
  updateLink(dir, data.link);
  return true;
}

function updateLink(dir, target) {
  const link = links[dir];
  if (target) {
    link.href = target.url;
    const title = document.createElement('span');
    title.className = 'pali-text';
    title.lang = 'pi';
    title.dataset.paliScript = document.body.dataset.serverScript || 'ro';
    title.textContent = target.title;
    link.querySelector('.pali-text').replaceWith(title);
    return;
  }
  link.remove();
  links[dir] = null;
  if (dir === 'next') document.querySelector('.flow-end').hidden = false;
}

/** The section under the top bar. */
function sectionOnScreen() {
  const line = document.getElementById('topbar').offsetHeight + 24;
  const all = blocks();
  let lo = 0, hi = all.length - 1; // the last one that starts above the line
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (all[mid].getBoundingClientRect().top <= line) lo = mid; else hi = mid - 1;
  }
  return all[lo];
}

const titleOf = block => block.querySelector('.section-heading-text').textContent.trim();

/** Put the section on screen in the address bar, and the place in it. */
function track() {
  const block = sectionOnScreen();
  const para = Number(block.dataset.paraId);
  const group = currentParagraph();
  const place = group && sectionOf(group) === para
    ? { para: Number(group.dataset.paraId), top: Math.round(group.getBoundingClientRect().top) }
    : { para, top: Math.round(block.getBoundingClientRect().top) };
  const target = new URL(block.dataset.url, window.location.href);
  const moved = target.pathname !== window.location.pathname;
  history.replaceState({ ...history.state, place }, '', moved ? target.pathname : window.location.href);

  if (!setCurrentSection(para)) return;
  const book = document.querySelector('.book-title')?.textContent.trim() || '';
  document.title = `${titleOf(block)} | ${book} | E-Piṭaka`;
  const slug = target.pathname.split('/').pop();
  document.querySelectorAll('.lang-dropdown__item').forEach(a => {
    a.href = a.href.replace(/(\/[a-z]{2,3}\/book\/[^/]+).*$/, `$1/${slug}`);
  });
}

export function scrollToBlock(block) {
  block.scrollIntoView({ behavior: 'instant', block: 'start' });
}

/** Go one section on (1) or back (-1), loading it when it is not here yet. */
async function turn(step, onAdded) {
  const dir = step > 0 ? 'next' : 'prev';
  const here = sectionOnScreen();
  const find = () => {
    const all = blocks();
    const rest = step > 0 ? all.slice(all.indexOf(here) + 1) : all.slice(0, all.indexOf(here)).reverse();
    return rest.find(hasText);
  };
  let block = find();
  if (!block && await loadMore(dir, onAdded)) block = find();
  if (block) scrollToBlock(block);
}

/**
 * @param {(root: Element) => void} onAdded  prepares sections before they show
 * @returns {{ turn: (step: number) => void, load: (dir: 'next'|'prev') => Promise<boolean> } | null} null when no section is open
 */
export function initReadingFlow({ onAdded }) {
  if (!flow) return null;
  // The browser would restore a scroll offset measured with other sections
  // loaded; book.js returns to the paragraph in history.state instead.
  history.scrollRestoration = 'manual';

  const near = new IntersectionObserver(async entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    const link = links.next;
    near.unobserve(link);
    // Watch again: with short sections the end can still be near.
    if (await loadMore('next', onAdded) && links.next) near.observe(links.next);
  }, { rootMargin: `0px 0px ${AHEAD}px 0px` });
  if (links.next) near.observe(links.next);

  for (const dir of ['next', 'prev']) {
    links[dir]?.addEventListener('click', async e => {
      const link = e.currentTarget;
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.classList.contains('is-failed')) return;
      e.preventDefault();
      if (await loadMore(dir, onAdded)) {
        if (dir === 'next' && links.next) near.observe(links.next);
        // Show the end of what was added above: the text just before.
        if (dir === 'prev') window.scrollBy({ top: -0.6 * window.innerHeight });
      } else if (links[dir]) window.location.href = link.href;
    });
  }

  let timer;
  window.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(track, SETTLE);
  }, { passive: true });

  return { turn: step => turn(step, onAdded), load: dir => loadMore(dir, onAdded) };
}
