/**
 * shortcuts.js
 * One registry for every keyboard shortcut, plus the "?" help dialog that is
 * generated from it — a shortcut cannot exist without being documented.
 *
 *   addShortcuts('Reading', [{ keys: ['j'], label: 'Next paragraph', run }]);
 *
 * Single letters are ignored while typing, while a dialog is open, and when
 * the reader has switched them off (WCAG 2.1.4). Letters are matched by the
 * character typed and, for non-Latin layouts (Sinhala, Thai, Myanmar, …), by
 * the physical key.
 */
import { esc, isMac, readJSON, writeJSON } from './libs/util.js';
import { icon } from './libs/icons.js';

const OFF_KEY = 'epitaka_shortcuts_off';
const groups = new Map();
const DIALOGS = '.pal-overlay.show, .kb-overlay.show, #settings-modal.show, #credits-modal.show, '
  + 'dialog[open], .study-modal, .auth-backdrop.open, .auth-backdrop.show, #disclaimer-overlay:not(.hidden)';

const enabled = () => !readJSON(localStorage, OFF_KEY, false);

export function addShortcuts(group, items) {
  groups.set(group, [...(groups.get(group) || []), ...items]);
}

function isTyping(el) {
  return !!el?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
}

/** The key as written in a shortcut: 'j', '?', 'D' (shifted), 'ArrowLeft'. */
function keyOf(e) {
  if (e.key.length > 1 || /^[\x20-\x7e]$/.test(e.key)) return e.key;
  const letter = /^Key([A-Z])$/.exec(e.code)?.[1];
  if (letter) return e.shiftKey ? letter : letter.toLowerCase();
  return { Slash: e.shiftKey ? '?' : '/', BracketLeft: '[', BracketRight: ']' }[e.code] || e.key;
}

document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (isTyping(e.target) || !enabled() || document.querySelector(DIALOGS)) return;
  const key = keyOf(e);
  for (const items of groups.values()) {
    const hit = items.find(s => s.keys.includes(key) && (!s.when || s.when()));
    if (hit?.run) {
      e.preventDefault();
      hit.run(e);
      return;
    }
  }
});

// Esc closes the settings and credits dialogs, topmost first.
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = document.querySelector('#credits-modal.show') || document.querySelector('#settings-modal.show');
  open?.classList.remove('show');
});

/* ── Help dialog ─────────────────────────────────────────── */

const NAMES = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc' };
const keyCaps = keys => keys
  .map(k => k.split('+').filter((p, i, all) => p || all.length === 1))
  .map(parts => (parts.length ? parts : ['+']))
  .map(parts => parts.map(p => `<kbd>${esc(NAMES[p] || (p === 'Mod' ? (isMac ? '⌘' : 'Ctrl') : /^[A-Z]$/.test(p) && parts.length === 1 ? `⇧ ${p}` : p))}</kbd>`).join(''))
  .join('<span class="kb-or">or</span>');

let overlay = null;
let returnFocus = null;

function closeHelp() {
  overlay?.classList.remove('show');
  returnFocus?.focus?.();
}

export function openShortcutHelp() {
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'kb-overlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => {
      if (e.target === overlay || e.target.closest('.kb-close')) closeHelp();
    });
    overlay.addEventListener('change', e => {
      if (e.target.id === 'kb-enabled') writeJSON(localStorage, OFF_KEY, !e.target.checked);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('show')) {
        e.stopPropagation();
        closeHelp();
      }
    }, true);
  }
  overlay.innerHTML = `
    <div class="kb-dialog" role="dialog" aria-modal="true" aria-labelledby="kb-title" tabindex="-1">
      <div class="kb-head">
        <div id="kb-title">${icon('keyboard')} Keyboard shortcuts</div>
        <button type="button" class="kb-close" aria-label="Close">${icon('close')}</button>
      </div>
      <div class="kb-body">
        ${[...groups].map(([name, items]) => [name, items.filter(s => s.label && (!s.when || s.when()))])
          .filter(([, items]) => items.length).map(([name, items]) => `
          <section><div class="kb-group">${esc(name)}</div>
            ${items.map(s => `
              <div class="kb-row"><span>${esc(s.label)}</span><span class="kb-keys">${keyCaps(s.show || s.keys)}</span></div>`).join('')}
          </section>`).join('')}
      </div>
      <label class="kb-foot"><input type="checkbox" id="kb-enabled" ${enabled() ? 'checked' : ''}>
        Single-key shortcuts on</label>
    </div>`;
  returnFocus = document.activeElement;
  overlay.classList.add('show');
  overlay.querySelector('.kb-dialog').focus();
}

document.addEventListener('click', e => {
  if (e.target.closest('[data-open-shortcuts]')) openShortcutHelp();
});
