/**
 * book-links.js
 * The small word badges that link a line to the same phrase in another book.
 * They are ordinary links; a plain click shows the linked lines first. One
 * listener serves the whole page, so sections loaded later need no set-up.
 */
import { esc } from './libs/util.js';

const { baseUrl, lang } = window.BOOK_CONFIG;
let popup = null;

function close() {
  popup?.remove();
  popup = null;
}

async function open(badge) {
  close();
  const [book, para, line] = badge.dataset.to.split('|');
  const el = document.createElement('div');
  el.className = 'book-link-popup';
  el.innerHTML = `
    <div class="blp-header">${esc(badge.title)}</div>
    <div class="blp-preview"><div class="blp-row">Loading…</div></div>
    <a class="blp-more-btn" href="${esc(badge.href)}" target="_blank" rel="noopener">Open ${esc(badge.title)} ↗</a>`;
  document.body.appendChild(el);
  popup = el;

  const rect = badge.getBoundingClientRect();
  const left = Math.min(rect.left, document.documentElement.clientWidth - el.offsetWidth - 8);
  el.style.top = `${rect.bottom + window.scrollY + 6}px`;
  el.style.left = `${Math.max(8, left) + window.scrollX}px`;

  let html;
  try {
    const res = await fetch(`${baseUrl}/api/book/${encodeURIComponent(book)}/link_preview/${para}/${line}?lang=${encodeURIComponent(lang)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = (await res.json()).map(row => `
      <div class="blp-row${row.is_target ? ' blp-target' : ''}">
        ${row.pali ? `<span class="pali-text blp-pali">${row.pali}</span>` : ''}
        ${row.translation ? `<span class="translation-text blp-trans">${row.translation}</span>` : ''}
      </div>`).join('');
  } catch {
    html = '<div class="blp-row">The preview could not be loaded.</div>';
  }
  el.querySelector('.blp-preview').innerHTML = html;
}

/** Show or hide the badges after the third one of a line. */
function toggleMore(button) {
  // In paragraph mode the badges are grouped outside their sentence row.
  const scope = button.closest('.para-link-group, .sentence-row, .book-links-end');
  const expand = button.getAttribute('aria-expanded') !== 'true';
  const rest = [...scope.querySelectorAll('.book-link-badge')].filter(b => b.dataset.rest || b.classList.contains('book-link-badge--hidden'));
  rest.forEach(b => { b.dataset.rest = '1'; b.classList.toggle('book-link-badge--hidden', !expand); });
  button.setAttribute('aria-expanded', String(expand));
  button.textContent = `${expand ? '−' : '+'}${rest.length}`;
}

export function initBookLinks() {
  document.addEventListener('click', e => {
    const badge = e.target.closest('.book-link-badge');
    if (badge) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(badge);
      return;
    }
    const more = e.target.closest('.book-link-more');
    if (more) toggleMore(more);
    else if (popup && !popup.contains(e.target)) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
