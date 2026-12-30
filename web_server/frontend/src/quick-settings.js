/**
 * quick-settings.js
 * The small panel behind the settings button: text size, font, theme, text
 * colours, and which languages to show. Every change applies at once to the
 * page behind it. Everything else is in the full dialog ("More settings").
 */
import { applySettings, defaultSettings, displayColor, getThemePreference, loadSettings,
         READER_FONTS, saveSettings, setThemePreference } from './settings.js';
import { esc, pageConfig } from './libs/util.js';
import { icon } from './libs/icons.js';
import { setPaletteHooks } from './palette.js';

const THEMES = [['light', 'Light'], ['sepia', 'Sepia'], ['dark', 'Dark'], ['system', 'Auto']];
const COLORS = {
  paliColor:  ['#000000', '#5b2d0e', '#8b1e1e', '#14532d', '#1e3a8a'],
  transColor: ['#1e3a5f', '#2d2420', '#6b3f1d', '#14532d', '#5b21b6'],
};
const COLOR_NAMES = {
  '#000000': 'Black', '#5b2d0e': 'Brown', '#8b1e1e': 'Red', '#14532d': 'Green', '#1e3a8a': 'Blue',
  '#1e3a5f': 'Navy', '#2d2420': 'Dark grey', '#6b3f1d': 'Brown', '#5b21b6': 'Purple',
};
const MIN = 14, MAX = 32;

/**
 * @param {() => void} openFull  opens the full settings dialog
 * @param {() => void} [onApply] extra work after the layout changed (reader)
 */
export function initQuickSettings({ openFull, onApply }) {
  const { lang } = pageConfig();
  const button = document.querySelector('.topbar-more__toggle');
  let panel = null;

  const radios = (name, options, cls = '') => `
    <div class="qs-seg ${cls}">${options.map(([value, label, attr = '']) => `
      <label ${attr}><input type="radio" name="${name}" value="${value}"><span>${label}</span></label>`).join('')}</div>`;
  const swatches = (key, label) => `
    <div class="qs-row" role="radiogroup" aria-label="${label} colour"><span class="qs-name">${label}</span>
      <div class="qs-swatches">${COLORS[key].map(c => `
        <label title="${COLOR_NAMES[c]}"><input type="radio" name="qs-${key}" value="${c}" aria-label="${COLOR_NAMES[c]}"><span></span></label>`).join('')}
        <label class="qs-custom" title="Other colour"><input type="color" data-custom="${key}" aria-label="Other ${label} colour"><span>+</span></label>
      </div></div>`;

  function build() {
    // The page's own language menu already links to this passage in every
    // translation, so the list is taken from there.
    const langs = [...document.querySelectorAll('.lang-dropdown__item')];
    panel = document.createElement('div');
    panel.className = 'qs';
    panel.id = 'quick-settings';
    panel.tabIndex = -1;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Reading settings');
    panel.innerHTML = `
      <div class="qs-head"><span>Reading settings</span>
        <button type="button" class="qs-close" aria-label="Close">${icon('close', 16)}</button></div>
      <div class="qs-body">
        <div class="qs-size">
          <button type="button" data-step="-1" aria-label="Smaller text">A</button>
          <input type="range" min="${MIN}" max="${MAX}" step="1" name="qs-size" aria-label="Text size">
          <button type="button" data-step="1" aria-label="Larger text">A</button>
          <output></output>
        </div>
        <fieldset><legend>Font</legend>
          ${radios('qs-font', Object.entries(READER_FONTS).map(([id, label]) => [id, label, `data-font="${id}"`]), 'qs-fonts')}
        </fieldset>
        <fieldset><legend>Theme</legend>
          ${radios('qs-theme', THEMES.map(([id, label]) => [id, label, `data-swatch="${id}"`]), 'qs-themes')}
        </fieldset>
        <fieldset><legend>Text colour</legend>
          ${swatches('paliColor', 'Pāli')}${swatches('transColor', 'Translation')}
        </fieldset>
        <fieldset><legend>Show</legend>
          ${radios('qs-show', [['both', 'Both'], ['pali', 'Pāli'], ['translation', 'Translation']])}
          ${radios('qs-layout', [['stacked', 'Stacked'], ['sidebyside', 'Side by side']])}
        </fieldset>
        ${langs.length ? `<label class="qs-row"><span class="qs-name">Translation language</span>
          <select name="qs-lang">${langs.map((a, i) => `<option value="${i}" ${a.classList.contains('selected') ? 'selected' : ''}>${esc(a.querySelector('.lang-native')?.textContent || a.textContent.trim())}</option>`).join('')}</select></label>` : ''}
        <button type="button" class="qs-keys" data-open-shortcuts>${icon('keyboard')} Keyboard shortcuts <kbd>?</kbd></button>
      </div>
      <div class="qs-foot">
        <button type="button" class="qs-reset">Reset</button>
        <button type="button" class="qs-more">More settings ${icon('right', 16)}</button>
      </div>`;
    document.body.appendChild(panel);

    panel.addEventListener('input', e => {
      const { name, value, dataset } = e.target;
      if (name === 'qs-size') change({ fontSize: +value });
      else if (name === 'qs-font') change({ readerFont: value });
      else if (name === 'qs-theme') { setThemePreference(value); change({}); }
      else if (name === 'qs-paliColor') change({ paliColor: value });
      else if (name === 'qs-transColor') change({ transColor: value });
      else if (dataset.custom) change({ [dataset.custom]: value });
      else if (name === 'qs-show') change({ pali: value !== 'translation', translation: value !== 'pali' }, true);
      else if (name === 'qs-layout') change({ layout: value }, true);
      else if (name === 'qs-lang') langs[value].click();
    });
    panel.addEventListener('click', e => {
      const step = e.target.closest('[data-step]');
      if (step) {
        const size = (parseInt(loadSettings(lang).fontSize, 10) || 22) + Number(step.dataset.step);
        change({ fontSize: Math.min(MAX, Math.max(MIN, size)) });
      } else if (e.target.closest('.qs-close')) close();
      else if (e.target.closest('.qs-keys')) close(); // the dialog opens from [data-open-shortcuts]
      else if (e.target.closest('.qs-more')) { close(); openFull(); }
      else if (e.target.closest('.qs-reset')) {
        const { fontSize, readerFont, paliColor, transColor, pali, translation, layout } = defaultSettings();
        setThemePreference('system');
        change({ fontSize, readerFont, paliColor, transColor, pali, translation, layout }, true);
      }
    });
  }

  function change(patch, layoutChanged = false) {
    const s = { ...loadSettings(lang), ...patch };
    saveSettings(s);
    applySettings(s);
    if (layoutChanged) onApply?.();
    sync();
  }

  /** Show the stored values; also after a shortcut such as + or Shift D. */
  function sync() {
    if (!panel) return;
    const s = loadSettings(lang);
    const check = (name, value) => panel.querySelectorAll(`[name="${name}"]`).forEach(r => { r.checked = r.value === value; });
    panel.querySelector('[name="qs-size"]').value = s.fontSize;
    panel.querySelector('output').textContent = s.fontSize;
    check('qs-font', s.readerFont);
    check('qs-theme', getThemePreference());
    check('qs-show', s.pali && s.translation ? 'both' : s.translation ? 'translation' : 'pali');
    check('qs-layout', s.layout);
    panel.querySelectorAll('[name="qs-layout"]').forEach(r => { r.disabled = !(s.pali && s.translation); });
    for (const key of Object.keys(COLORS)) {
      const current = String(s[key]).toLowerCase();
      check(`qs-${key}`, current);
      panel.querySelectorAll(`[name="qs-${key}"]`).forEach(r => {
        r.nextElementSibling.style.background = displayColor(key, r.value);
      });
      const custom = panel.querySelector(`[data-custom="${key}"]`);
      const isCustom = !COLORS[key].includes(current);
      custom.value = current;
      custom.parentElement.classList.toggle('on', isCustom);
      custom.nextElementSibling.style.background = isCustom ? displayColor(key, current) : '';
    }
  }

  const isOpen = () => !!panel?.classList.contains('open');

  function open() {
    if (!panel) build();
    sync();
    panel.classList.add('open');
    panel.focus({ preventScroll: true });
  }

  function close({ refocus = false } = {}) {
    panel?.classList.remove('open');
    if (refocus) button?.focus();
  }

  document.addEventListener('click', e => {
    if (isOpen() && !panel.contains(e.target)) close();
  });
  // Before the sidebar's own Esc handler: one press closes one thing.
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !isOpen() || document.querySelector('.pal-overlay.show, .kb-overlay.show')) return;
    e.stopPropagation();
    close({ refocus: true });
  }, true);
  window.addEventListener('epitaka:settings', () => { if (isOpen()) sync(); });

  const toggle = () => (isOpen() ? close() : open());
  setPaletteHooks({ openSettings: open });
  return { open, close, toggle };
}
