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

  settingsModal.querySelector('#settings-cancel')?.addEventListener('click',
    () => settingsModal.classList.remove('show'));
  document.getElementById('settings-cancel-2')?.addEventListener('click',
    () => settingsModal.classList.remove('show'));
  settingsModal.addEventListener('click', e => {
    if (e.target === settingsModal) settingsModal.classList.remove('show');
  });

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

  // Credits modal (opened from the settings footer)
  const creditsModal = document.getElementById('credits-modal');
  if (creditsModal) {
    document.getElementById('open-credits-btn')?.addEventListener('click',
      () => creditsModal.classList.add('show'));
    document.getElementById('close-credits-btn')?.addEventListener('click',
      () => creditsModal.classList.remove('show'));
    creditsModal.addEventListener('click', e => {
      if (e.target === creditsModal) creditsModal.classList.remove('show');
    });
  }
}

/**
 * Reader-style top bar dropdowns (language + ⋯ menu). Mirrors the inline
 * script on the book page; the index top bar has no M/A/Ṭ ref buttons
 * because no book is open.
 */
export function bindTopbar() {
  const quick = initQuickSettings({ openFull: openSettings });
  const langToggle = document.querySelector('.lang-dropdown__toggle');
  const langMenu = document.querySelector('.lang-dropdown__menu');
  if (langToggle && langMenu) {
    const langFilter = langMenu.querySelector('.lang-dropdown__filter');
    const langEmpty = langMenu.querySelector('.lang-dropdown__empty');
    const langRows = [...langMenu.querySelectorAll('.lang-dropdown__list > li')];
    const applyFilter = () => {
      if (!langFilter) return;
      const q = langFilter.value.trim().toLowerCase();
      let visible = 0;
      for (const li of langRows) {
        const hit = !q || (li.dataset.search || li.textContent).toLowerCase().includes(q);
        li.hidden = !hit;
        if (hit) visible++;
      }
      if (langEmpty) langEmpty.hidden = visible !== 0;
    };
    langFilter?.addEventListener('input', applyFilter);
    langMenu.addEventListener('click', (e) => e.stopPropagation());
    const closeLang = () => {
      langToggle.setAttribute('aria-expanded', 'false');
      langMenu.classList.remove('open');
    };
    langToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !langMenu.classList.contains('open');
      langToggle.setAttribute('aria-expanded', String(willOpen));
      langMenu.classList.toggle('open', willOpen);
      if (willOpen) {
        if (langFilter) { langFilter.value = ''; applyFilter(); }
        langMenu.querySelector('.lang-dropdown__item.selected')
          ?.scrollIntoView({ block: 'nearest' });
        langFilter?.focus({ preventScroll: true });
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLang();
    });
  }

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
    langToggle?.setAttribute('aria-expanded', 'false');
    langMenu?.classList.remove('open');
    moreToggle?.setAttribute('aria-expanded', 'false');
    moreMenu?.classList.remove('open');
  });

  return quick;
}
