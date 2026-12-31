/**
 * suggest.js
 * Suggesting a better translation from inside the reader. The pencil beside a
 * paragraph (or the key e) opens its lines; the reader changes the text in
 * place, sees the difference and sends it. The reviewer gets the waiting
 * suggestions and a "Save to the site" button in the same dialog.
 */
import { auth, authFetch, authReady } from './auth/auth.js';
import { showLoginDialog } from './auth/auth-ui.js';
import { applyPaliScript, currentPaliScript } from './pali-text.js';
import { currentParagraph, linesOf } from './section-context.js';
import { diffHTML, richText } from './libs/word-diff.js';
import { esc } from './libs/util.js';
import { icon } from './libs/icons.js';
import { toast } from './libs/toast.js';
import { addShortcuts } from './shortcuts.js';

const { baseUrl, bookId, lang } = window.BOOK_CONFIG;
const DRAFT = 'epitaka_suggestion_draft';
export const REASONS = {
  meaning: 'Wrong meaning', term: 'Better term', typo: 'Typo or grammar', missing: 'Missing text', other: 'Other',
};
const STATUS = { pending: 'Waiting for review', applied: 'Accepted', rejected: 'Not used' };

let dialog = null;

/* ── A plain modal ── */

function openDialog(title, className = '') {
  dialog?.close();
  const back = document.activeElement;
  const el = document.createElement('dialog');
  el.className = `sg ${className}`;
  el.setAttribute('aria-label', title);
  el.innerHTML = `
    <header class="sg-head"><h2>${esc(title)}</h2>
      <button type="button" class="sg-icon" data-close aria-label="Close">${icon('close', 20)}</button></header>
    <div class="sg-body"><p class="sg-quiet">Loading…</p></div>`;
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-close]')) tryClose(el); });
  el.addEventListener('cancel', e => { e.preventDefault(); tryClose(el); });
  el.addEventListener('close', () => { el.remove(); if (dialog === el) dialog = null; back?.focus?.(); });
  document.body.appendChild(el);
  el.showModal();
  dialog = el;
  return el;
}

function tryClose(el) {
  if (el.querySelector('.sg-line.is-dirty') && !window.confirm('Close without sending your change?')) return;
  el.close();
}

async function api(path, body, method = body ? 'POST' : 'GET') {
  const res = await authFetch(baseUrl + path, { method, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong. Please try again.'), { status: res.status });
  return data;
}

/* ── The lines of a paragraph ── */

export async function openSuggest(para, line = null) {
  const el = openDialog('Suggest a better translation');
  const body = el.querySelector('.sg-body');
  let data;
  try {
    await authReady;
    data = await api(`/api/translation-lines?${new URLSearchParams({ lang, book_id: bookId, para_id: para })}`);
  } catch {
    body.innerHTML = '<p class="sg-quiet">This paragraph could not be loaded. Please try again.</p>';
    return;
  }
  if (!data.lines.length) {
    body.innerHTML = '<p class="sg-quiet">This paragraph has no translation yet.</p>';
    return;
  }
  const many = data.lines.length > 1;
  body.innerHTML = `
    ${many ? '<p class="sg-quiet">Choose the line you want to improve.</p>' : ''}
    ${data.lines.map(l => `
      <section class="sg-line" data-line="${l.line_id}">
        <button type="button" class="sg-pick" aria-expanded="false">
          <span class="pali-text" lang="pi" data-pali-script="ro">${l.pali}</span>
          <span class="sg-now" lang="${esc(lang)}">${richText(l.text)}</span>
        </button>
        <div class="sg-edit" hidden></div>
      </section>`).join('')}`;
  applyPaliScript(currentPaliScript(), body);
  const draft = takeDraft(para);
  for (const l of data.lines) {
    const section = body.querySelector(`[data-line="${l.line_id}"]`);
    section.querySelector('.sg-pick').addEventListener('click', () => {
      const open = !section.classList.contains('is-open');
      body.querySelectorAll('.sg-line.is-open:not(.is-dirty)').forEach(collapse);
      if (open) expand(section, l, para, data);
    });
    const waiting = data.waiting.filter(w => w.line_id === l.line_id);
    if (waiting.length) section.querySelector('.sg-pick').insertAdjacentHTML('beforeend',
      `<span class="sg-count">${waiting.length} waiting</span>`);
  }
  const wanted = draft?.line ?? line ?? (many ? null : data.lines[0].line_id);
  const first = data.lines.find(l => l.line_id === wanted);
  if (first) {
    const section = body.querySelector(`[data-line="${first.line_id}"]`);
    expand(section, first, para, data, draft);
    section.scrollIntoView({ block: 'nearest' });
  }
}

function collapse(section) {
  section.classList.remove('is-open', 'is-dirty');
  section.querySelector('.sg-pick').setAttribute('aria-expanded', 'false');
  section.querySelector('.sg-edit').hidden = true;
}

function expand(section, l, para, data, draft = null) {
  section.classList.add('is-open');
  section.querySelector('.sg-pick').setAttribute('aria-expanded', 'true');
  const box = section.querySelector('.sg-edit');
  box.hidden = false;
  const chatUrl = window.AUTH_CONFIG?.community && discussUrl(para, l);
  box.innerHTML = `
    ${data.waiting.filter(w => w.line_id === l.line_id).map(w => `
      <div class="sg-waiting" data-key="${esc(w.key)}">
        <p class="cm-diff" lang="${esc(lang)}">${diffHTML(l.text, w.text, lang)}</p>
        <p class="sg-quiet">${esc(w.sender || 'AI assistant')}${w.note ? ` · ${esc(w.note)}` : ''}</p>
        <div class="sg-row"><button type="button" class="cm-btn cm-ok" data-accept>${icon('check', 16)} Accept</button>
          <button type="button" class="cm-btn" data-reject>Reject</button></div>
      </div>`).join('')}
    <label class="sg-label" for="sg-text-${l.line_id}">Your translation</label>
    <textarea id="sg-text-${l.line_id}" class="cm-input" lang="${esc(lang)}" maxlength="20000"></textarea>
    <div class="sg-preview" hidden><span class="sg-label">What changes</span><p class="cm-diff" lang="${esc(lang)}"></p></div>
    <fieldset class="sg-reasons"><legend class="sg-label">Why? (optional)</legend>
      ${Object.entries(REASONS).map(([k, v]) => `<label class="cm-chip"><input type="radio" name="sg-reason-${l.line_id}" value="${k}"><span>${v}</span></label>`).join('')}
    </fieldset>
    <input class="cm-input sg-note" maxlength="1000" placeholder="Add a note for the reviewer (optional)" aria-label="Note for the reviewer">
    <p class="sg-error" role="alert" hidden></p>
    <div class="sg-row sg-actions">
      ${chatUrl ? `<a class="cm-btn cm-quiet" href="${esc(chatUrl)}">${icon('chat', 16)} Discuss</a>` : ''}
      <span class="sg-space"></span>
      ${data.can_edit ? '<button type="button" class="cm-btn cm-main" data-save disabled>Save to the site</button>'
        : `<button type="button" class="cm-btn cm-main" data-send disabled>${icon('send', 16)} Send suggestion</button>`}
    </div>`;
  const area = box.querySelector('textarea');
  const send = box.querySelector('[data-send], [data-save]');
  const reason = () => box.querySelector('.sg-reasons input:checked')?.value || '';
  const note = box.querySelector('.sg-note');
  area.value = draft?.text ?? l.text;
  if (draft) {
    note.value = draft.note || '';
    const chosen = box.querySelector(`.sg-reasons input[value="${CSS.escape(draft.reason || '')}"]`);
    if (chosen) chosen.checked = true;
  }
  const grow = () => { area.style.height = 'auto'; area.style.height = `${area.scrollHeight + 2}px`; };
  const update = () => {
    grow();
    const text = area.value.trim();
    const dirty = !!text && text !== l.text.trim();
    section.classList.toggle('is-dirty', dirty);
    send.disabled = !dirty;
    const preview = box.querySelector('.sg-preview');
    preview.hidden = !dirty;
    if (dirty) preview.querySelector('p').innerHTML = diffHTML(l.text, text, lang);
  };
  area.addEventListener('input', update);
  area.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !send.disabled) { e.preventDefault(); send.click(); }
  });
  update();
  area.focus();

  const error = message => {
    const p = box.querySelector('.sg-error');
    p.hidden = !message;
    p.textContent = message || '';
  };
  const work = async (button, job) => {
    error('');
    button.disabled = true;
    try { await job(); } catch (err) { error(err.message); button.disabled = false; }
  };
  const show = (text, html) => {
    l.text = text;
    section.querySelector('.sg-now').innerHTML = richText(text);
    showInReader(para, l.line_id, html);
  };

  send.addEventListener('click', () => work(send, async () => {
    const text = area.value.trim();
    if (data.can_edit) {
      const done = await api('/review/api/edit',
        { lang, book_id: bookId, para_id: para, line_id: l.line_id, text, expected: l.text });
      show(text, done.html);
      collapse(section);
      toast('Saved. Cached pages can show the old text for up to an hour.');
      return;
    }
    if (!auth.loggedIn && !data.editor) {
      sessionStorage.setItem(DRAFT, JSON.stringify(
        { at: Date.now(), book: bookId, lang, para, line: l.line_id, text, note: note.value, reason: reason() }));
      section.classList.remove('is-dirty');
      dialog.close();
      showLoginDialog();
      return;
    }
    await api('/api/translation-suggestions', {
      source: 'web', lang, book_id: bookId, para_id: para, line_id: l.line_id,
      suggested_translation: text, seen_translation: l.text, note: note.value, reason: reason(),
    });
    collapse(section);
    section.classList.add('is-sent');
    section.querySelector('.sg-pick').insertAdjacentHTML('beforeend', `<span class="sg-count">${icon('check', 13)} Sent</span>`);
    toast('Thank you! You can follow it under “My suggestions”.');
  }));

  box.querySelectorAll('.sg-waiting').forEach(card => {
    const key = card.dataset.key;
    const settle = () => {
      data.waiting = data.waiting.filter(w => w.key !== key);
      card.remove();
      const badge = section.querySelector('.sg-count');
      const left = data.waiting.filter(w => w.line_id === l.line_id).length;
      if (left) badge.textContent = `${left} waiting`; else badge?.remove();
    };
    card.querySelector('[data-accept]').addEventListener('click', e => work(e.currentTarget, async () => {
      const text = data.waiting.find(w => w.key === key).text;
      const done = await api('/review/api/accept', { key, expected: l.text });
      settle();
      show(text, done.html);
      collapse(section);
      toast('Accepted');
    }));
    card.querySelector('[data-reject]').addEventListener('click', e => work(e.currentTarget, async () => {
      await api('/review/api/reject', { key });
      settle();
      toast('Rejected');
    }));
  });
}

/** Show the saved text on the page behind the dialog. */
function showInReader(para, line, html) {
  const group = document.querySelector(`.reading-flow .para-group[data-para-id="${para}"]`);
  const found = group && linesOf(group).find(x => x.para === para && x.line === line);
  const row = document.getElementById(`p-${para}-l-${line}`);
  const target = row?.querySelector('.translation-text')
    || row?._paraOrigNodes?.find(n => n.matches?.('.translation-text'))
    || (found?.el.matches?.('.translation-text') ? found.el : null);
  if (target && html) target.innerHTML = html;
}

export const discussUrl = (para, l) => `${baseUrl}/chat?${new URLSearchParams({
  lang, book: bookId, para, line: l.line_id, quote: l.text.replace(/<\/?[bi]>/gi, '').slice(0, 300),
})}`;

/** What the reader had typed before signing in took them away. */
function takeDraft(para = null) {
  let draft;
  try { draft = JSON.parse(sessionStorage.getItem(DRAFT)); } catch { return null; }
  if (!draft || draft.book !== bookId || draft.lang !== lang || Date.now() - draft.at > 36e5) return null;
  if (para === null) return draft;
  if (draft.para !== para) return null;
  sessionStorage.removeItem(DRAFT);
  return draft;
}

/* ── My suggestions ── */

export async function showMySuggestions() {
  const el = openDialog('My suggestions');
  const body = el.querySelector('.sg-body');
  try {
    const { items } = await api('/api/translation-suggestions/mine');
    body.innerHTML = items.length ? items.map(i => `
      <article class="sg-mine">
        <p class="sg-row"><span class="cm-status cm-status--${esc(i.status)}">${STATUS[i.status]}</span>
          <a href="${baseUrl}/${esc(i.lang)}/book/${encodeURIComponent(i.book_id)}?para=${i.para_id}&line=${i.line_id}">${esc(i.book_id)} ${i.para_id}.${i.line_id}</a>
          <span class="sg-quiet">${esc(i.lang.toUpperCase())} · ${esc(i.created_at.slice(0, 10))}</span></p>
        <p class="cm-diff" lang="${esc(i.lang)}">${diffHTML(i.original_translation, i.suggested_translation, i.lang)}</p>
        ${i.review_note ? `<p class="sg-reply">${esc(i.review_note)}</p>` : ''}
      </article>`).join('')
      : '<p class="sg-quiet">Nothing yet. While reading, use the pencil beside a paragraph to suggest a better translation.</p>';
  } catch (err) {
    body.innerHTML = `<p class="sg-quiet">${esc(err.status === 401 ? 'Please sign in first.' : err.message)}</p>`;
  }
}

/* ── Buttons in the text ── */

export function addSuggestButtons(root) {
  for (const group of root.querySelectorAll('.para-group')) {
    if (group.querySelector(':scope > .suggest-btn') || !group.querySelector('.translation-text')) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'suggest-btn';
    button.title = 'Suggest a better translation (e)';
    button.setAttribute('aria-label', 'Suggest a better translation');
    button.innerHTML = icon('edit', 17);
    button.addEventListener('mousedown', e => e.preventDefault()); // keep the selection
    group.prepend(button);
  }
}

/** The line that holds the selection, or the one marked as current. */
function lineIn(group) {
  const node = window.getSelection()?.anchorNode;
  const at = (node?.nodeType === 3 ? node.parentElement : node);
  const lines = linesOf(group);
  const hit = lines.find(l => l.el.contains(at)) || lines.find(l => l.el.classList.contains('line-current'));
  const row = at?.closest?.('.sentence-row');
  return hit?.line ?? (row && group.contains(row) ? Number(row.id.split('-l-')[1]) : null);
}

export function initSuggest() {
  addSuggestButtons(document);
  const openFor = group => group && openSuggest(Number(group.dataset.paraId), lineIn(group));
  document.addEventListener('click', e => {
    const button = e.target.closest('.suggest-btn');
    if (button) openFor(button.closest('.para-group'));
  });
  addShortcuts('Reading', [{
    keys: ['e'], label: 'Suggest a better translation',
    when: () => !!document.querySelector('.suggest-btn'), run: () => openFor(currentParagraph()),
  }]);
  // Back from signing in: open what was being written.
  auth.onChange(user => {
    const draft = user && !dialog && takeDraft();
    if (draft) openSuggest(draft.para, draft.line);
  });
}
