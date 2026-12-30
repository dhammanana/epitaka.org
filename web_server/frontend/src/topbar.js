/**
 * topbar.js
 * Top bar and settings dialog of the pages without an open book (home and
 * search). The reader wires its own in book.js.
 */
import { onLanguageSelect, loadSettings, applySettings, saveSettings,
         populateSettingsForm, readSettingsForm, buildScriptOptions,
         setThemePreference } from './settings.js';
import { applyPaliScript } from './pali-text.js';
import { refreshDictionaryLookup } from './dictionary.js';
import { initQuickSettings } from './quick-settings.js';
import { bindLangMenu } from './libs/menus.js';
import './settings-dialog.js';

// ══════════════════════════════════════════════════════════════
// Full settings dialog, opened from "More settings" in the quick panel
// ══════════════════════════════════════════════════════════════

export function openSettings() {
  const s = loadSettings();
  populateSettingsForm(s);
  buildScriptOptions(document.getElementById('pali-script-select'), s.paliScript);
  document.getElementById('settings-modal')?.classList.add('show');
}

export function bindSettingsModal() {
  const settingsModal = document.getElementById('settings-modal');
  const settingsForm  = document.getElementById('settings-form');
  if (!settingsModal || !settingsForm) return;

  settingsForm.addEventListener('submit', e => {
    e.preventDefault();
    const s = readSettingsForm();
    s.scriptManuallySet = true;  // user explicitly chose a script
    saveSettings(s);
    setThemePreference(s.theme);
    applySettings(s);
    applyPaliScript(s.paliScript);
    refreshDictionaryLookup();
    settingsModal.classList.remove('show');
  });
}

/**
 * Reader-style top bar dropdowns (language + ⋯ menu). The
 * index top bar has no M/A/Ṭ ref buttons
 * because no book is open.
 */
export function bindTopbar() {
  const quick = initQuickSettings({ openFull: openSettings });
  bindLangMenu();

  const moreToggle = document.getElementById('more-btn');
  const moreMenu = document.getElementById('topbar-more-menu');
  if (moreToggle && moreMenu) {
    moreToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      // Same as the book page: mobile toggles the dropdown, desktop opens
      // the reading settings directly.
      if (window.innerWidth < 768) {
        const expanded = moreToggle.getAttribute('aria-expanded') === 'true';
        moreToggle.setAttribute('aria-expanded', String(!expanded));
        moreMenu.classList.toggle('open');
      } else {
        moreToggle.setAttribute('aria-expanded', 'false');
        moreMenu.classList.remove('open');
        quick.toggle();
      }
    });
    // ⚙ Settings item inside the (mobile) dropdown
    moreMenu.querySelector('.topbar-more__settings')?.addEventListener('click', (e) => {
      e.stopPropagation();
      moreMenu.classList.remove('open');
      moreToggle.setAttribute('aria-expanded', 'false');
      quick.open();
    });
  }

  // Switching language also switches to that language's Pāli script.
  document.querySelectorAll('.lang-dropdown__item').forEach(link => {
    link.addEventListener('click', () => {
      const m = new URL(link.href).pathname.match(/^\/([a-z]{2})\//);
      if (m) onLanguageSelect(m[1]);
    });
  });

  document.addEventListener('click', () => {
    moreToggle?.setAttribute('aria-expanded', 'false');
    moreMenu?.classList.remove('open');
  });

  return quick;
}
