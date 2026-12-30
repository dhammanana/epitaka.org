/**
 * study-popup.js
 * The book icon beside a passage opens its AI study guide in a dialog. Links
 * inside the guide lead back into the reader, in a new tab.
 */
import { esc } from './libs/util.js';

const { baseUrl, bookId, lang } = window.BOOK_CONFIG;
let modal = null;

function close() {
  modal?.remove();
  modal = null;
}

async function open(sectionId) {
  close();
  const el = document.createElement('div');
  el.className = 'study-modal';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Study guide');
  el.innerHTML = `
    <div class="study-modal-box">
      <div class="study-modal-header">
        <span class="study-modal-kicker">Study guide</span>
        <button type="button" class="modal-close-x" aria-label="Close">✕</button>
      </div>
      <div class="study-modal-body"><div class="study-loading">Loading study guide…</div></div>
      <div class="study-modal-footer"></div>
    </div>`;
  el.addEventListener('click', e => {
    if (e.target === el || e.target.closest('.modal-close-x')) close();
  });
  document.body.appendChild(el);
  modal = el;

  const body = el.querySelector('.study-modal-body');
  try {
    const res = await fetch(`${baseUrl}/api/study/${encodeURIComponent(bookId)}/${sectionId}?lang=${encodeURIComponent(lang)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    body.innerHTML = `${data.title ? `<h2 class="study-modal-title">${esc(data.title)}</h2>` : ''}
      <div class="study-content">${data.content_html}</div>`;
    if (data.url) {
      el.querySelector('.study-modal-footer').innerHTML =
        `<a class="study-full-link" href="${esc(data.url)}" target="_blank" rel="noopener">Open full study guide ↗</a>`;
    }
  } catch {
    body.innerHTML = '<p class="study-loading error">Study guide not available.</p>';
  }
}

export function initStudyPopup() {
  document.addEventListener('click', e => {
    const icon = e.target.closest('.study-icon');
    if (icon) open(icon.dataset.sectionId);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
