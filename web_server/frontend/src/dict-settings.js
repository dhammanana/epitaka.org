/**
 * dict-settings.js
 * Which dictionaries a lookup searches, in which order, and how many of them
 * open. The list comes from /api/dictionaries, grouped by language; the
 * reader's choices are kept with the other reader settings and apply at once.
 *
 *   dictionaryOpen     'all' | 'one' | 'none'
 *   dictionaryEnabled  { id: boolean }, only what the reader has switched
 *   dictionaryLangs    language codes in the reader's order, [] = the default
 *   dictionaryOrder    dictionary ids in the reader's order, [] = the default
 */
import { esc } from './libs/util.js';
import { icon } from './libs/icons.js';
import { defaultSettings, loadSettings, saveSettings } from './settings.js';

const { baseUrl = '', lang = '' } = window.BOOK_CONFIG || window.INDEX_CONFIG || {};
const OPEN_MODES = [['one', 'One at a time'], ['all', 'All open'], ['none', 'All closed']];

let request = null;
function fetchSources() {
  request ||= fetch(`${baseUrl}/api/dictionaries?lang=${encodeURIComponent(lang)}`)
    .then(res => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .catch(err => { request = null; throw err; });
  return request;
}

/** Items in the saved order; those it does not know keep their place after them. */
function inOrder(items, saved, idOf) {
  const at = item => { const i = saved.indexOf(idOf(item)); return i === -1 ? saved.length : i; };
  return [...items].sort((a, b) => at(a) - at(b)); // stable
}

const isOn = (source, s) => s.dictionaryEnabled[source.id] ?? source.enabled;

/** [{ lang, language, native, items }] in the reader's order. */
function groupByLanguage(sources, s) {
  const groups = new Map();
  for (const source of sources) {
    if (!groups.has(source.lang)) groups.set(source.lang, { ...source, items: [] });
    groups.get(source.lang).items.push(source);
  }
  return inOrder(groups.values(), s.dictionaryLangs, g => g.lang)
    .map(g => ({ ...g, items: inOrder(g.items, s.dictionaryOrder, i => i.id) }));
}

/** Ids to search, in order, or null for the server's default. */
export async function selectedDictionaries() {
  const s = loadSettings();
  if (!s.dictionaryLangs.length && !s.dictionaryOrder.length && !Object.keys(s.dictionaryEnabled).length) return null;
  const sources = await fetchSources();
  return groupByLanguage(sources, s).flatMap(g => g.items).filter(i => isOn(i, s)).map(i => i.id);
}

/* ── The settings themselves ─────────────────────────────── */

const gripHtml = `<button type="button" class="ds-grip" title="Drag to move">${icon('grip', 16)}</button>`;

const itemHtml = (source, on) => `
  <li class="ds-item" data-id="${esc(source.id)}">
    <label><input type="checkbox" ${on ? 'checked' : ''}><span>${esc(source.name)}</span></label>
    ${gripHtml}
  </li>`;

function groupHtml(group, s, open) {
  const name = esc(group.language);
  return `
    <details class="ds-group" data-lang="${esc(group.lang)}" ${open ? 'open' : ''}>
      <summary>
        <input type="checkbox" aria-label="All ${name} dictionaries" title="All ${name} dictionaries">
        <span class="ds-lang">${name}${group.native === group.language ? '' : ` <span lang="${esc(group.lang)}">${esc(group.native)}</span>`}</span>
        <span class="ds-count"></span>
        ${gripHtml}
      </summary>
      <ul>${group.items.map(i => itemHtml(i, isOn(i, s))).join('')}</ul>
    </details>`;
}

/**
 * Dragging a dictionary within its language, or a whole language: a mouse can
 * take the row anywhere, a finger takes the handle, as the rest scrolls.
 */
function makeSortable(list, scroller, onMoved) {
  let drag = null; // { row, startY, y, next, wasOpen, active }

  /** Moves the row past every neighbour whose middle the pointer has crossed. */
  function place() {
    const { row, y } = drag;
    const middle = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    let el;
    while ((el = row.previousElementSibling) && y < middle(el)) el.before(row);
    while ((el = row.nextElementSibling) && y > middle(el)) el.after(row);
  }

  function tick() {
    if (!drag?.active) return;
    const { top, bottom } = scroller.getBoundingClientRect();
    if (drag.y < top + 36) scroller.scrollTop -= 7;
    else if (drag.y > bottom - 36) scroller.scrollTop += 7;
    place();
    requestAnimationFrame(tick);
  }

  list.addEventListener('pointerdown', e => {
    if (drag || e.button !== 0 || (e.pointerType !== 'mouse' && !e.target.closest('.ds-grip'))) return;
    const row = e.target.closest('.ds-item') || e.target.closest('.ds-group > summary')?.parentElement;
    if (row) drag = { row, id: e.pointerId, startY: e.clientY, y: e.clientY, next: row.nextElementSibling };
  });

  document.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    drag.y = e.clientY;
    if (drag.active || Math.abs(drag.y - drag.startY) < 5) return;
    drag.active = true;
    list.setPointerCapture(e.pointerId); // not the row: moving it would end the capture
    list.classList.add('is-sorting');
    drag.row.classList.add('is-dragged');
    drag.wasOpen = drag.row.open;
    if (drag.wasOpen) drag.row.open = false;
    tick();
  });

  function end(e) {
    if (e.pointerId !== drag?.id) return;
    const { row, next, wasOpen, active } = drag;
    if (active) {
      if (e.type === 'pointerup') place();
      else row.parentElement.insertBefore(row, next); // interrupted: back where it was
    }
    drag = null;
    if (!active) return;
    list.classList.remove('is-sorting');
    row.classList.remove('is-dragged');
    if (wasOpen) row.open = true;
    // The release must not also tick a box or open a language.
    const swallow = click => { click.preventDefault(); click.stopPropagation(); };
    list.addEventListener('click', swallow, { capture: true });
    setTimeout(() => list.removeEventListener('click', swallow, { capture: true }));
    if (row.nextElementSibling !== next) onMoved(row);
  }
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
}

/**
 * Builds the settings inside `box`; render() fills in the current state.
 * @param {{ onSources: () => void, onOpenMode: () => void }} on
 */
export function createDictionarySettings(box, on) {
  box.innerHTML = `
    <div class="ds-title" id="ds-open-title">Dictionaries in a result</div>
    <div class="ds-modes" role="radiogroup" aria-labelledby="ds-open-title">${OPEN_MODES.map(([value, label]) => `
      <label><input type="radio" name="ds-open" value="${value}"><span>${label}</span></label>`).join('')}</div>
    <div class="ds-title">Dictionaries to search <span>Drag to change the order</span></div>
    <div class="ds-groups"></div>
    <button type="button" class="sb-size-reset ds-reset">Reset dictionaries</button>`;
  const list = box.querySelector('.ds-groups');
  let timer;

  function save(patch) {
    saveSettings({ ...loadSettings(), ...patch });
    // Several changes in a row are one new lookup.
    clearTimeout(timer);
    timer = setTimeout(on.onSources, 500);
  }

  /** Counts, the box of each language, and what the handles are called. */
  function refresh() {
    const nameGrips = elements => elements.forEach((el, i) => {
      const name = el.querySelector('.ds-lang, label').textContent.trim();
      el.querySelector('.ds-grip').setAttribute('aria-label',
        `Move ${name}, ${i + 1} of ${elements.length}: up and down arrow keys`);
    });
    const groups = [...list.querySelectorAll('.ds-group')];
    nameGrips(groups);
    for (const group of groups) {
      const items = [...group.querySelectorAll('.ds-item')];
      nameGrips(items);
      const count = items.filter(i => i.querySelector('input').checked).length;
      const all = group.querySelector('summary input');
      all.checked = count === items.length;
      all.indeterminate = count > 0 && count < items.length;
      group.querySelector('.ds-count').textContent = `${count}/${items.length}`;
    }
  }

  /** Only the order that was changed, so the other keeps following the page language. */
  function saveOrder(moved) {
    refresh();
    save(moved.matches('.ds-group')
      ? { dictionaryLangs: [...list.querySelectorAll('.ds-group')].map(g => g.dataset.lang) }
      : { dictionaryOrder: [...list.querySelectorAll('.ds-item')].map(i => i.dataset.id) });
  }

  async function render() {
    const mode = loadSettings().dictionaryOpen;
    box.querySelectorAll('[name="ds-open"]').forEach(r => { r.checked = r.value === mode; });
    let sources;
    try { sources = await fetchSources(); } catch {
      list.innerHTML = '<p class="ds-error">The dictionaries could not be listed. Close this and open it again.</p>';
      return;
    }
    const s = loadSettings();
    const wasOpen = [...list.querySelectorAll('.ds-group[open]')].map(g => g.dataset.lang);
    list.innerHTML = groupByLanguage(sources, s)
      .map((g, i) => groupHtml(g, s, wasOpen.length ? wasOpen.includes(g.lang) : i === 0)).join('');
    refresh();
  }

  box.addEventListener('change', e => {
    if (e.target.name === 'ds-open') {
      saveSettings({ ...loadSettings(), dictionaryOpen: e.target.value });
      on.onOpenMode();
      return;
    }
    const item = e.target.closest('.ds-item');
    const changed = item ? [item] : [...e.target.closest('.ds-group').querySelectorAll('.ds-item')];
    const enabled = { ...loadSettings().dictionaryEnabled };
    for (const el of changed) {
      el.querySelector('input').checked = e.target.checked;
      enabled[el.dataset.id] = e.target.checked;
    }
    refresh();
    save({ dictionaryEnabled: enabled });
  });

  box.addEventListener('click', e => {
    if (e.target.closest('.ds-grip')) {
      e.preventDefault(); // inside a summary it must not open the group
    } else if (e.target.closest('.ds-reset')) {
      const { dictionaryLangs, dictionaryOrder, dictionaryEnabled } = defaultSettings();
      save({ dictionaryLangs, dictionaryOrder, dictionaryEnabled });
      render();
    }
  });

  list.addEventListener('keydown', e => {
    if (!e.target.matches('.ds-grip') || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const row = e.target.closest('.ds-item, .ds-group');
    if (e.key === 'ArrowUp') row.previousElementSibling?.before(row);
    else row.nextElementSibling?.after(row);
    saveOrder(row);
    e.target.focus();
  });

  makeSortable(list, box.parentElement, saveOrder);

  return { render };
}
