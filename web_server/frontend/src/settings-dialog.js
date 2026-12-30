/**
 * settings-dialog.js
 * The settings and credits dialogs of the home, search and book pages. They
 * are built here rather than in the HTML of every page: only a few visits
 * open them, and crawlers should see the text of the page alone.
 *
 * Importing this module adds them, so it must come before any code that
 * looks the elements up.
 */
import { esc } from './libs/util.js';

const { baseUrl = '', nissayaLabel = '' } = window.BOOK_CONFIG || window.INDEX_CONFIG || {};

if (!document.getElementById('settings-modal')) {
  document.body.insertAdjacentHTML('beforeend', `<div id="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
  <div class="modal-box">
    <div class="modal-header">
      <div id="settings-title" class="modal-header-title">Settings</div>
      <button type="button" class="modal-close-x" id="settings-cancel" aria-label="Close">✕</button>
    </div>

    <form id="settings-form" novalidate>
      <div class="modal-scroll">
        <div class="modal-section">
          <div class="modal-section-title">Display</div>

          <div class="modal-field">
            <label class="field-label" for="theme-select">Theme</label>
            <select id="theme-select" class="script-select">
              <option value="system">System default</option>
              <option value="light">Light</option>
              <option value="sepia">Sepia</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          <div class="modal-field">
            <label class="field-label">Languages</label>
            <div class="lang-check-group">
              <label class="lang-chip-toggle"><input type="checkbox" id="cb-pali"        name="pali">        Pāli</label>
              <label class="lang-chip-toggle"><input type="checkbox" id="cb-translation" name="translation"> Translation</label>
            ${nissayaLabel ? `<label class="lang-chip-toggle" title="Show ${esc(nissayaLabel)} translation">
              <input type="checkbox" id="cb-nissaya" name="nissaya"> ${esc(nissayaLabel)}
            </label>` : ''}
            </div>
          </div>

          <div class="modal-field">
            <label class="field-label">Layout</label>
            <div class="radio-group">
              <label class="radio-label"><input type="radio" name="layout" value="stacked">    Stacked</label>
              <label class="radio-label"><input type="radio" name="layout" value="sidebyside"> Side by side</label>
            </div>
          </div>

          <div class="modal-field">
            <label class="field-label">Grouping</label>
            <div class="radio-group">
              <label class="radio-label"><input type="radio" name="grouping" value="sentence">  By sentence</label>
              <label class="radio-label"><input type="radio" name="grouping" value="paragraph"> By paragraph</label>
            </div>
          </div>

          <div class="modal-field">
            <label class="check-label">
              <input type="checkbox" id="cb-load-attha" name="load_attha">
              Show cross-book links
            </label>
          </div>

          <div class="modal-field">
            <label class="field-label" for="page-system-select">Page numbers</label>
            <select id="page-system-select" class="script-select">
              <option value="vri">VRI edition</option>
              <option value="pts">PTS edition</option>
              <option value="myanmar">Myanmar edition</option>
              <option value="thai">Thai edition</option>
              <option value="none">Hide</option>
            </select>
          </div>

          <div class="modal-field">
            <label class="field-label">
              Font size &nbsp;<span id="font-size-label" style="color:var(--accent);font-weight:600;">16px</span>
            </label>
            <div class="font-size-row">
              <span style="font-size:0.78rem;color:var(--muted);">A</span>
              <input type="range" id="range-font-size" min="10" max="32" step="1" value="16">
              <span style="font-size:1.18rem;color:var(--muted);">A</span>
            </div>
          </div>
        </div>
        <div class="modal-section">
          <div class="modal-section-title">Font</div>
          <div class="modal-field">
            <select id="reader-font-select" class="script-select" aria-label="Font">
              <option value="default">Default</option>
              <option value="noto">Noto Serif</option>
              <option value="crimson">Crimson</option>
              <option value="sans">DM Sans</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>
        <div class="modal-section">
          <div class="modal-section-title">Pāli Script</div>
          <div class="modal-field">
            <select id="pali-script-select" class="script-select"></select>
          </div>
        </div>
        <div class="modal-section">
          <div class="modal-section-title">Dictionaries</div>
          <p class="dict-settings-help">
            Choose which dictionaries appear in word lookups. Drag a row or
            use the arrows to reorder them.
          </p>
          <ul id="dictionary-settings-list" class="dict-settings-list"
              aria-label="Dictionary order and visibility"></ul>
        </div>
        <div class="modal-section">
          <div class="modal-section-title">Colors</div>
          <div class="color-row"><span>Pāli text</span>    <input type="color" id="color-pali" value="#7c2d12"></div>
          <div class="color-row"><span>Translation</span>  <input type="color" id="color-trans"  value="#1e3a5f"></div>
        </div>

      </div>

      <div class="modal-footer">
        <button type="button" class="btn-credits" id="open-credits-btn">Credits</button>
        <button type="button" class="btn-credits" data-open-shortcuts>Shortcuts</button>
        <div class="modal-actions">
          <button type="button" class="btn" id="settings-cancel-2">Cancel</button>
          <button type="submit" class="btn btn-primary">Save</button>
        </div>
      </div>
    </form>
  </div>
</div>
<div id="credits-modal" role="dialog" aria-modal="true" aria-label="Credits">
  <div class="credits-box">
    <div class="credits-box-title">Credits &amp; Acknowledgements</div>

    <div class="credit-item">
      <span>Translation supported by Myanmar Nissaya texts, digitalized by
        <a href="https://www.wikipali.cc/library/tipitaka/" target="_blank" rel="noopener">wikipali.cc</a>
      </span>
    </div>

    <div class="credit-item">
      <span>Font &amp; Pāli converter script from
        <a href="https://github.com/pathnirvana/" target="_blank" rel="noopener">github.com/pathnirvana</a>
      </span>
    </div>

    <div class="credit-item">
      <span>Digital Pāli Dictionary —
        <a href="https://github.com/digitalpalidictionary/dpd-db" target="_blank" rel="noopener">github.com/digitalpalidictionary/dpd-db</a>
      </span>
    </div>

    <div class="credit-item">
      <span>Dictionary tables from TPR —
        <a href="https://github.com/bksubhuti/tipitaka-pali-reader" target="_blank" rel="noopener">github.com/bksubhuti/tipitaka-pali-reader</a>
      </span>
    </div>

    <div class="credit-item">
      <span>Teachers and fellow monks at IIT  —
        <a href="https://theravado.com" target="_blank" rel="noopener">theravado.com</a>
      </span>
    </div>
    <div class="credit-item">
      <span>Quảng An for his server donation and management</span>
      <span>Various friends for their support and encouragement</span>
    </div>
    <div class="credit-item credit-about-link">
      <a href="${baseUrl}/about" class="about-credit-btn">
        About the Translation
      </a>
    </div>

    <button type="button" class="credits-close" id="close-credits-btn">Close</button>
  </div>
</div>`);
}

const settings = document.getElementById('settings-modal');
const credits  = document.getElementById('credits-modal');
const close = dialog => dialog.classList.remove('show');

document.getElementById('range-font-size').addEventListener('input', e => {
  document.getElementById('font-size-label').textContent = `${e.target.value}px`;
});
for (const id of ['settings-cancel', 'settings-cancel-2']) {
  document.getElementById(id).addEventListener('click', () => close(settings));
}
document.getElementById('open-credits-btn').addEventListener('click', () => credits.classList.add('show'));
document.getElementById('close-credits-btn').addEventListener('click', () => close(credits));
for (const dialog of [settings, credits]) {
  dialog.addEventListener('click', e => { if (e.target === dialog) close(dialog); });
}
