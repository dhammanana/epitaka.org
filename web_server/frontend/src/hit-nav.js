/**
 * hit-nav.js
 * Carries the hits of a search into the reader: the search page stores the
 * list it is showing, and the reader renders a small bar (previous / next hit,
 * back to results) while the open passage is one of them.
 */
import { esc, readJSON, writeJSON } from './libs/util.js';
import { icon } from './libs/icons.js';
import { addShortcuts } from './shortcuts.js';

const KEY = 'epitaka_hits';

/** { query, back, hits: [{ url, label }] } — sessionStorage, so per tab. */
export function saveHits(ctx) { writeJSON(sessionStorage, KEY, ctx); }

const norm = url => {
  const u = new URL(url, window.location.href);
  try { return decodeURIComponent(u.pathname + u.hash); } catch { return u.pathname + u.hash; }
};

function current() {
  const ctx = readJSON(sessionStorage, KEY, null);
  if (!ctx?.hits?.length) return null;
  const here = norm(window.location.href);
  const index = ctx.hits.findIndex(h => norm(h.url) === here);
  return index === -1 ? null : { ...ctx, index };
}

/** Search text to highlight in the open passage, '' when not from a search. */
export const hitQuery = () => current()?.query || '';

export function initHitNav() {
  let bar = null;

  function render() {
    const ctx = current();
    document.body.classList.toggle('has-hitbar', !!ctx);
    if (!ctx) { bar?.remove(); bar = null; return; }
    if (!bar) {
      bar = document.createElement('nav');
      bar.className = 'hitbar';
      bar.setAttribute('aria-label', 'Search hits');
      document.body.appendChild(bar);
      bar.addEventListener('click', e => {
        if (!e.target.closest('.hitbar-close')) return;
        try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
        render();
      });
    }
    const link = (hit, dir, name) => (hit
      ? `<a class="hitbar-btn" data-dir="${dir}" href="${esc(hit.url)}" title="${esc(`${name}: ${hit.label}`)}" aria-label="${name}">${icon(dir)}</a>`
      : `<span class="hitbar-btn off" aria-hidden="true">${icon(dir)}</span>`);
    bar.innerHTML = `
      <a class="hitbar-back" href="${esc(ctx.back)}">${icon('list')}<span>Results for “${esc(ctx.query)}”</span></a>
      ${link(ctx.hits[ctx.index - 1], 'left', 'Previous hit')}
      <span class="hitbar-count">${ctx.index + 1} / ${ctx.hits.length}</span>
      ${link(ctx.hits[ctx.index + 1], 'right', 'Next hit')}
      <button type="button" class="hitbar-close" aria-label="Close search hits">${icon('close', 16)}</button>`;
  }

  const go = dir => bar?.querySelector(`a[data-dir="${dir}"]`)?.click();
  addShortcuts('Search hits', [
    { keys: ['n'], label: 'Next hit', when: () => !!bar, run: () => go('right') },
    { keys: ['p'], label: 'Previous hit', when: () => !!bar, run: () => go('left') },
    { keys: ['r'], label: 'Back to results', when: () => !!bar, run: () => bar.querySelector('.hitbar-back').click() },
  ]);
  render();
  // A hit in the section that is already open only changes the hash.
  window.addEventListener('epitaka:jump', render);
  window.addEventListener('popstate', render);
}
