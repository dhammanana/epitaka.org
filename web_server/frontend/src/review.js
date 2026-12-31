/**
 * review.js — /review
 * Settling suggested corrections quickly: one card per suggestion with the
 * difference marked, and one key (or button) per decision. Everything can be
 * undone. The super admin also finds the history, the editors' accounts and
 * the Telegram alerts here. Uses the session of /editor/api/login.
 */
import './css/review.css';
import { applyTheme } from './settings.js';
import { diffHTML, richText } from './libs/word-diff.js';
import { icon } from './libs/icons.js';
import { ago } from './libs/local-time.js';
import { toast } from './libs/toast.js';
import { esc } from './libs/util.js';

const { baseUrl } = window.PAGE_CONFIG;
const root = document.getElementById('app');
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const TABS = {
  readers: ['Readers', 'Suggestions from readers of the website and the app.'],
  editors: ['Editors', 'Proposals from your translators.'],
  assistants: ['AI assistants', 'Sent through the MCP connector by Claude, ChatGPT and others.'],
  findings: ['AI check', 'What the automatic check of the translation found.'],
};
const REASONS = { meaning: 'Wrong meaning', term: 'Better term', typo: 'Typo or grammar', missing: 'Missing text', other: 'Other' };
const EMPTY = {
  pending: ['All done', 'Nothing is waiting here.'],
  applied: ['Nothing accepted yet', 'Accepted suggestions are listed here.'],
  rejected: ['Nothing rejected', 'Rejected suggestions are listed here.'],
};

let me = null;
const view = { tab: '', status: 'pending', lang: '', items: [], total: 0, at: 0, loading: false };

async function api(path, body, method = body ? 'POST' : 'GET') {
  const res = await fetch(baseUrl + path, {
    method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && me) { me = null; login(); }
  if (!res.ok) throw Object.assign(new Error(data.error || `Error ${res.status}`), { status: res.status });
  return data;
}
/** Run a job for a button: no double clicks, errors in a toast. */
async function busy(button, job) {
  if (button?.disabled) return;
  if (button) button.disabled = true;
  try { await job(); } catch (err) { toast(err.message, { ms: 6000 }); } finally { if (button) button.disabled = false; }
}

/* ── Sign in ── */

function login() {
  root.innerHTML = `
    <form class="rv-login pg-card">
      <img src="/static/icon.png" width="52" height="52" alt="">
      <h1>Review corrections</h1>
      <p>For the translators of E-Piṭaka.</p>
      <label class="pg-field"><span>Email</span><input class="cm-input" type="email" name="email" autocomplete="username" required></label>
      <label class="pg-field"><span>Password</span><input class="cm-input" type="password" name="password" autocomplete="current-password" required></label>
      <p class="sg-error" role="alert" hidden></p>
      <button class="cm-btn cm-main">Sign in</button>
    </form>`;
  const form = $('form', root);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const button = $('button', form), error = $('.sg-error', form);
    button.disabled = true;
    error.hidden = true;
    try {
      await api('/editor/api/login', Object.fromEntries(new FormData(form)));
      await start();
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
      button.disabled = false;
    }
  });
}

/* ── Frame ── */

function frame() {
  root.innerHTML = `
    <header class="pg-top">
      <a class="pg-brand" href="${baseUrl}/" title="To the website"><img src="/static/icon.png" width="30" height="30" alt=""><span>Review</span></a>
      <nav class="rv-tabs" aria-label="Lists">
        ${me.tabs.map(t => `<button type="button" data-tab="${t}">${TABS[t][0]} <b></b></button>`).join('')}
        <button type="button" data-tab="history">History</button>
      </nav>
      <span class="pg-space"></span>
      ${me.is_super ? `<button type="button" class="sg-icon" data-tab="team" title="Editors" aria-label="Editors">${icon('people', 20)}</button>
        <button type="button" class="sg-icon" data-tab="settings" title="Telegram alerts" aria-label="Telegram alerts">${icon('gear', 20)}</button>` : ''}
      <button type="button" class="sg-icon" data-tab="account" title="${esc(me.name)}" aria-label="My account">${icon('user', 20)}</button>
    </header>
    <main id="rv-main"></main>`;
  $$('[data-tab]').forEach(b => b.addEventListener('click', () => open(b.dataset.tab)));
  counts();
}

function counts() {
  for (const tab of me.tabs) {
    const n = me.counts[tab] || 0;
    $(`.rv-tabs [data-tab="${tab}"] b`).textContent = n > 999 ? `${Math.floor(n / 1000)}k` : n || '';
  }
}

function open(tab) {
  view.tab = tab;
  $$('[data-tab]').forEach(b => b.setAttribute('aria-current', b.dataset.tab === tab ? 'page' : 'false'));
  window.history.replaceState(null, '', `#${tab}`);
  ({ history: showHistory, team: showTeam, settings: showTelegram, account: showAccount }[tab] || showQueue)();
}

/* ── The queue ── */

function showQueue() {
  view.status = 'pending';
  $('#rv-main').innerHTML = `
    <div class="rv-bar">
      <p>${TABS[view.tab][1]}</p>
      <div class="rv-filters">
        <select class="cm-input" id="rv-lang" aria-label="Language"><option value="">All languages</option>
          ${me.langs.map(l => `<option value="${l.code}"${l.code === view.lang ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}</select>
        <select class="cm-input" id="rv-status" aria-label="Status"><option value="pending">Waiting</option><option value="applied">Accepted</option><option value="rejected">Rejected</option></select>
      </div>
    </div>
    <div class="rv-list" id="rv-list"></div>
    <p class="rv-keys"><kbd>A</kbd> accept <kbd>E</kbd> edit <kbd>R</kbd> reject <kbd>S</kbd> skip <kbd>Z</kbd> undo <kbd>J</kbd> <kbd>K</kbd> move</p>`;
  $('#rv-lang').addEventListener('change', e => { view.lang = e.target.value; load(); });
  $('#rv-status').addEventListener('change', e => { view.status = e.target.value; load(); });
  load();
}

async function load(more = false) {
  const list = $('#rv-list');
  const wanted = `${view.tab}|${view.status}|${view.lang}`;
  if (!more) { view.items = []; view.at = 0; list.innerHTML = '<p class="pg-empty">Loading…</p>'; }
  view.loading = true;
  try {
    const data = await api(`/review/api/items?${new URLSearchParams({
      tab: view.tab, status: view.status, lang: view.lang, offset: more ? view.items.length : 0 })}`);
    if (wanted !== `${view.tab}|${view.status}|${view.lang}` || !list.isConnected) return;
    if (!more) list.innerHTML = '';
    // Settled cards shift the pages, so the same item can come twice.
    const fresh = data.items.filter(i => !view.items.some(x => x.key === i.key));
    view.items.push(...fresh);
    view.total = data.total;
    list.querySelector('.rv-more')?.remove();
    fresh.forEach(item => list.append(card(item)));
    if (view.items.length < data.total && fresh.length) {
      const button = document.createElement('button');
      button.className = 'cm-btn rv-more';
      button.textContent = `Show more (${data.total - view.items.length} left)`;
      button.addEventListener('click', () => busy(button, () => load(true)));
      list.append(button);
    }
    if (!view.items.length) empty();
    else if (!more) focus(0, false);
  } catch (err) {
    if (list.isConnected && !more) list.innerHTML = `<p class="pg-empty">${esc(err.message)}</p>`;
  } finally { view.loading = false; }
}

function empty() {
  const [title, text] = EMPTY[view.status];
  $('#rv-list').innerHTML = `<div class="pg-empty">${icon('check', 44)}<h2>${title}</h2><p>${text}</p></div>`;
}

const readerUrl = i => `${baseUrl}/${i.lang}/book/${encodeURIComponent(i.book_id)}/${i.section}#${i.para_id}-${i.line_id}`;

function card(item) {
  const el = document.createElement('article');
  el.className = 'rv-card pg-card';
  el.dataset.key = item.key;
  el.tabIndex = -1;
  const same = view.items.filter(x => x !== item && x.lang === item.lang && x.book_id === item.book_id
    && x.para_id === item.para_id && x.line_id === item.line_id).length;
  const waiting = item.status === 'pending';
  const who = [item.sender || (item.source === 'mcp' ? 'AI assistant' : ''), item.source === 'app' ? 'in the app' : '', ago(item.created_at)].filter(Boolean).join(' · ');
  el.innerHTML = `
    <header>
      <span class="rv-lang">${esc(item.lang)}</span>
      <a href="${esc(readerUrl(item))}" target="_blank" rel="noopener" title="Read it in its place">${esc(item.book_name)} <span>§ ${item.para_id}.${item.line_id}</span>${icon('external', 14)}</a>
      ${item.reason ? `<span class="rv-tag">${esc(REASONS[item.reason] || item.reason)}</span>` : ''}
      ${same ? `<span class="rv-tag">${same + 1} for this line</span>` : ''}
      ${waiting ? '' : `<span class="cm-status cm-status--${item.status}">${item.status === 'applied' ? 'Accepted' : 'Rejected'}${item.reviewed_by ? ` by ${esc(item.reviewed_by)}` : ''}</span>`}
    </header>
    <p class="rv-pali" lang="pi">${richText(item.pali)}</p>
    ${item.text ? `<p class="cm-diff" lang="${esc(item.lang)}"></p>` : `<p class="rv-now" lang="${esc(item.lang)}">${richText(item.current)}</p>`}
    ${item.missing ? '<p class="rv-warn">This line is no longer in the translation.</p>' : ''}
    ${item.changed ? '<p class="rv-warn">The line was changed after this was sent. The difference is shown against the text of today.</p>' : ''}
    ${item.fragment ? '<p class="rv-warn">This covers only part of the line. Use “Edit” to put it in its place.</p>' : ''}
    ${item.problem ? `<p class="rv-note">${esc(item.problem)}</p>` : ''}
    ${item.note ? `<p class="rv-note">${esc(item.note)}</p>` : ''}
    <div class="rv-editor" hidden></div>
    <div class="rv-terms" hidden></div>
    <footer>
      ${waiting && !item.missing ? `
        <button type="button" class="cm-btn cm-ok" data-do="accept"${item.text && !item.fragment && item.text !== item.current ? '' : ' disabled'}>${icon('check', 17)} Accept</button>
        <button type="button" class="cm-btn" data-do="edit">${icon('edit', 16)} Edit</button>` : ''}
      ${waiting ? '<button type="button" class="cm-btn cm-no" data-do="reject">Reject</button>' : ''}
      ${item.status === 'rejected' ? `<button type="button" class="cm-btn" data-do="reopen">${icon('undo', 16)} Put back</button>` : ''}
      <button type="button" class="cm-btn cm-quiet" data-do="terms">Glossary</button>
      <span class="pg-space"></span>
      <span class="rv-who">${esc(who)}</span>
      ${me.is_super && item.uid && !item.uid.startsWith('editor:') ? '<button type="button" class="cm-btn cm-quiet cm-no" data-do="block">Block</button>' : ''}
    </footer>`;
  if (item.text) $('.cm-diff', el).innerHTML = waiting ? diffHTML(item.current, item.text, item.lang) : diffHTML(item.seen ?? item.current, item.text, item.lang);
  el.addEventListener('click', e => {
    focus(view.items.indexOf(item), false);
    const button = e.target.closest('[data-do]');
    if (button) act(button.dataset.do, item, button);
  });
  return el;
}

const cardOf = item => $(`.rv-card[data-key="${CSS.escape(item.key)}"]`);

function focus(index, scroll = true) {
  view.at = Math.max(0, Math.min(index, view.items.length - 1));
  $('.rv-card.is-current')?.classList.remove('is-current');
  const el = view.items[view.at] && cardOf(view.items[view.at]);
  if (!el) return;
  el.classList.add('is-current');
  if (scroll) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (view.at >= view.items.length - 4 && view.items.length < view.total && !view.loading) load(true).catch(() => {});
}

let lastUndo = null;

function act(kind, item, button) {
  const actions = {
    accept: () => accept(item),
    edit: () => edit(item),
    reject: () => settle(item, () => api('/review/api/reject', { key: item.key }), 'Rejected', { key: item.key }),
    reopen: () => settle(item, () => api('/review/api/undo', { key: item.key }), 'It is waiting for review again'),
    terms: () => terms(item),
    block: () => block(item),
  };
  return busy(button, actions[kind]);
}

const accept = (item, text) => settle(item,
  () => api('/review/api/accept', { key: item.key, expected: item.current, ...(text === undefined ? {} : { text }) }),
  'Accepted. It is live now.');

async function settle(item, job, message, undo) {
  let done;
  try { done = await job(); } catch (err) {
    if (err.status === 409) load(); // show the text of today
    throw err;
  }
  undo ||= done.history_id && { history_id: done.history_id };
  const tab = view.tab;
  const index = view.items.indexOf(item);
  cardOf(item)?.remove();
  view.items.splice(index, 1);
  view.total -= 1;
  if (view.status === 'pending') { me.counts[tab] -= 1; counts(); }
  // Others for the same line must now be compared with the new text.
  if (done.history_id && view.items.some(x => x.lang === item.lang && x.book_id === item.book_id
    && x.para_id === item.para_id && x.line_id === item.line_id)) load();
  else if (view.items.length) focus(index);
  else if (view.total > 0) load();
  else empty();
  lastUndo = undo && (async () => {
    lastUndo = null;
    await api('/review/api/undo', undo);
    me.counts[tab] += 1;
    counts();
    toast('Undone');
    if (view.tab === tab) load();
  });
  toast(message, lastUndo ? { action: 'Undo', run: () => busy(null, lastUndo) } : {});
}

function edit(item) {
  const el = cardOf(item), box = $('.rv-editor', el);
  if (!box.hidden) { $('textarea', box).focus(); return; }
  box.hidden = false;
  box.innerHTML = `<textarea class="cm-input" lang="${esc(item.lang)}" aria-label="Translation"></textarea>
    <div class="sg-row"><button type="button" class="cm-btn cm-main" data-save>Accept with my text</button>
      <button type="button" class="cm-btn" data-cancel>Cancel</button><span class="rv-who"><kbd>Ctrl</kbd> <kbd>Enter</kbd></span></div>`;
  const area = $('textarea', box), save = $('[data-save]', box);
  // A finding about a few words starts from the whole line.
  area.value = item.fragment || !item.text ? item.current : item.text;
  const update = () => {
    area.style.height = 'auto';
    area.style.height = `${area.scrollHeight + 2}px`;
    const text = area.value.trim();
    save.disabled = !text || text === item.current.trim();
    const diff = $('.cm-diff', el) || $('.rv-now', el);
    diff.className = 'cm-diff';
    diff.innerHTML = diffHTML(item.current, text, item.lang);
  };
  area.addEventListener('input', update);
  area.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save.click(); }
    if (e.key === 'Escape') $('[data-cancel]', box).click();
  });
  save.addEventListener('click', () => busy(save, () => accept(item, area.value.trim())));
  $('[data-cancel]', box).addEventListener('click', () => { const fresh = card(item); el.replaceWith(fresh); fresh.classList.add('is-current'); });
  update();
  area.focus();
}

async function terms(item) {
  const box = $('.rv-terms', cardOf(item));
  if (!box.hidden) { box.hidden = true; return; }
  const { items } = await api(`/review/api/glossary?key=${encodeURIComponent(item.key)}`);
  box.hidden = false;
  box.innerHTML = items.length
    ? items.map(t => `<span title="${esc(t.note || t.context)}"><i lang="pi">${esc(t.pali)}</i> ${esc(t.translation)}</span>`).join('')
    : 'No glossary terms for this line.';
}

async function block(item) {
  if (!window.confirm(`Block ${item.sender || 'this sender'}? Everything they have waiting will be rejected, and they can send nothing more.`)) return;
  await api('/review/api/block', { uid: item.uid, name: item.sender });
  me = await api('/review/api/me');
  counts();
  toast('Blocked. You can lift this under “Editors”.');
  load();
}

document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !me || !TABS[view.tab]) return;
  if (e.target.closest?.('input, textarea, select') || $('dialog[open]')) return;
  const key = e.key.toLowerCase();
  if (key === 'z') { if (lastUndo) busy(null, lastUndo); return; }
  const item = view.items[view.at];
  if (!item) return;
  if (key === 'j' || key === 's' || key === 'k') { e.preventDefault(); focus(view.at + (key === 'k' ? -1 : 1)); return; }
  const kind = { a: 'accept', e: 'edit', r: 'reject' }[key];
  const button = kind && $(`[data-do="${kind}"]`, cardOf(item));
  if (button && !button.disabled && !e.repeat) { e.preventDefault(); act(kind, item, button); }
});

/* ── History ── */

async function showHistory() {
  const main = $('#rv-main');
  main.innerHTML = '<div class="rv-bar"><p>Every change made to the translations, newest first.</p></div><div class="rv-list"></div>';
  const list = $('.rv-list', main);
  const page = async offset => {
    const { items } = await api(`/review/api/history?offset=${offset}`);
    if (!items.length && !offset) list.innerHTML = '<div class="pg-empty"><h2>No changes yet</h2></div>';
    for (const h of items) {
      const el = document.createElement('article');
      el.className = `rv-card pg-card${h.undone_at ? ' is-undone' : ''}`;
      el.innerHTML = `
        <header><span class="rv-lang">${esc(h.lang)}</span>
          <a href="${esc(readerUrl(h))}" target="_blank" rel="noopener">${esc(h.book_name)} <span>§ ${h.para_id}.${h.line_id}</span></a>
          <span class="pg-space"></span><span class="rv-who">${esc(h.changed_by)} · ${ago(h.created_at)}</span></header>
        <p class="cm-diff" lang="${esc(h.lang)}">${diffHTML(h.old_text, h.new_text, h.lang)}</p>
        <footer>${h.undone_at ? '<span class="rv-who">Undone</span>' : `<button type="button" class="cm-btn">${icon('undo', 16)} Undo</button>`}</footer>`;
      $('button', el)?.addEventListener('click', e => busy(e.currentTarget, async () => {
        await api('/review/api/undo', { history_id: h.id });
        el.classList.add('is-undone');
        $('footer', el).innerHTML = '<span class="rv-who">Undone</span>';
        me = await api('/review/api/me');
        counts();
      }));
      list.append(el);
    }
    if (items.length === 30) {
      const more = document.createElement('button');
      more.className = 'cm-btn rv-more';
      more.textContent = 'Show more';
      more.addEventListener('click', () => busy(more, async () => { await page(offset + 30); more.remove(); }));
      list.append(more);
    }
  };
  try { await page(0); } catch (err) { list.innerHTML = `<p class="pg-empty">${esc(err.message)}</p>`; }
}

/* ── Editors ── */

const langChips = chosen => `<div class="rv-chips">${me.langs.map(l =>
  `<label class="cm-chip"><input type="checkbox" name="langs" value="${l.code}"${chosen.includes(l.code) ? ' checked' : ''}><span>${esc(l.name)}</span></label>`).join('')}</div>`;

function accountForm(person) {
  const form = document.createElement('form');
  form.className = 'rv-form pg-card';
  form.innerHTML = `
    <h3>${person ? esc(person.display_name || person.email) : 'Add an editor'}</h3>
    <div class="rv-two">
      <label class="pg-field"><span>Name</span><input class="cm-input" name="display_name" maxlength="120" value="${esc(person?.display_name)}" required></label>
      <label class="pg-field"><span>Email</span><input class="cm-input" type="email" name="email" value="${esc(person?.email)}" ${person ? 'disabled' : 'required'}></label>
      <label class="pg-field"><span>${person ? 'New password (empty keeps the old one)' : 'Password (8 characters or more)'}</span><input class="cm-input" type="password" name="password" minlength="8" autocomplete="new-password" ${person ? '' : 'required'}></label>
    </div>
    <div class="pg-field"><span>Languages</span>${langChips(person?.langs || [])}</div>
    <label class="pg-check"><input type="checkbox" name="is_super"${person?.is_super ? ' checked' : ''}> Admin: reviews everything and manages editors</label>
    <div class="sg-row"><button class="cm-btn cm-main">${person ? 'Save' : 'Add editor'}</button>
      ${person ? '<button type="button" class="cm-btn cm-no" data-delete>Delete account</button>' : ''}</div>`;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const body = { display_name: data.get('display_name'), langs: data.getAll('langs'), is_super: data.has('is_super') };
    if (!person) body.email = data.get('email');
    if (data.get('password')) body.password = data.get('password');
    busy($('.cm-main', form), async () => {
      await api(`/editor/api/editors${person ? `/${person.id}` : ''}`, body, person ? 'PATCH' : 'POST');
      toast('Saved');
      showTeam();
    });
  });
  $('[data-delete]', form)?.addEventListener('click', e => {
    if (!window.confirm(`Delete the account of ${person.display_name || person.email}?`)) return;
    busy(e.currentTarget, async () => { await api(`/editor/api/editors/${person.id}`, undefined, 'DELETE'); showTeam(); });
  });
  return form;
}

async function showTeam() {
  const main = $('#rv-main');
  try {
    const [{ editors }, { items }] = await Promise.all([api('/editor/api/editors'), api('/review/api/blocked')]);
    main.innerHTML = `<div class="rv-bar"><p>Translators you trust. They propose from the reader and settle the AI check of their languages.</p></div>
      <div class="rv-list"></div>
      ${items.length ? `<section class="rv-form pg-card"><h3>Blocked senders</h3>${items.map(b =>
        `<p class="sg-row"><span>${esc(b.name || 'Reader')}</span><span class="rv-who">${ago(b.created_at)}</span><span class="pg-space"></span><button type="button" class="cm-btn" data-uid="${esc(b.uid)}">Unblock</button></p>`).join('')}</section>` : ''}`;
    $('.rv-list', main).append(...editors.map(accountForm), accountForm(null));
    $$('[data-uid]', main).forEach(b => b.addEventListener('click', () => busy(b, async () => {
      await api('/review/api/block', { uid: b.dataset.uid, blocked: false });
      showTeam();
    })));
  } catch (err) { main.innerHTML = `<p class="pg-empty">${esc(err.message)}</p>`; }
}

/* ── Telegram ── */

const EVENTS = {
  readers: 'Suggestions from readers', editors: 'Proposals from editors', assistants: 'Suggestions from AI assistants',
  reports: 'Reported chat messages', chat: 'Every chat message',
};

async function showTelegram() {
  const main = $('#rv-main');
  let conf;
  try { conf = await api('/review/api/telegram'); } catch (err) { main.innerHTML = `<p class="pg-empty">${esc(err.message)}</p>`; return; }
  main.innerHTML = `
    <form class="rv-form pg-card">
      <h3>Telegram alerts</h3>
      ${conf.has_token ? '' : `<div class="rv-warn"><p><b>First connect a bot.</b> In Telegram, write <code>/newbot</code> to <a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a>. Put the token it gives you in the server’s <code>.env</code> file as <code>TELEGRAM_BOT_TOKEN=…</code> and restart the site.</p></div>`}
      <label class="pg-check"><input type="checkbox" name="enabled"${conf.enabled ? ' checked' : ''}> Send alerts to Telegram</label>
      <div class="pg-field"><span>Send to (chat ID)</span>
        <div class="sg-row"><input class="cm-input rv-chat" name="chat_id" value="${esc(conf.chat_id)}" placeholder="123456789" aria-label="Chat ID">
          <button type="button" class="cm-btn" data-find>Find my chat</button><button type="button" class="cm-btn" data-test>Send a test</button></div>
        <div class="rv-chips" id="rv-chats"></div>
        <p class="rv-who">Write any message to your bot (or add it to a group), then press “Find my chat”.</p></div>
      <div class="pg-field"><span>Tell me about</span>
        ${Object.entries(EVENTS).map(([k, v]) => `<label class="pg-check"><input type="checkbox" name="events" value="${k}"${conf.events[k] ? ' checked' : ''}> ${v}</label>`).join('')}</div>
      <div class="pg-field"><span>Only these languages (none chosen means all)</span>${langChips(conf.langs)}</div>
      <div class="sg-row"><button class="cm-btn cm-main">Save</button></div>
    </form>`;
  const form = $('form', main);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    busy($('.cm-main', form), async () => {
      await api('/review/api/telegram', {
        enabled: data.has('enabled'), chat_id: data.get('chat_id'), langs: data.getAll('langs'),
        events: Object.fromEntries(Object.keys(EVENTS).map(k => [k, data.getAll('events').includes(k)])),
      }, 'PUT');
      toast('Saved');
    });
  });
  $('[data-test]', form).addEventListener('click', e => busy(e.currentTarget, async () => {
    await api('/review/api/telegram/test', { chat_id: form.chat_id.value });
    toast('Sent. Look in Telegram.');
  }));
  $('[data-find]', form).addEventListener('click', e => busy(e.currentTarget, async () => {
    const { items } = await api('/review/api/telegram/chats');
    $('#rv-chats').innerHTML = items.map(c => `<button type="button" class="cm-btn" data-chat="${esc(c.id)}">${esc(c.name)}</button>`).join('')
      || '<p class="rv-who">No message yet. Write something to your bot first.</p>';
    $$('[data-chat]', form).forEach(b => b.addEventListener('click', () => { form.chat_id.value = b.dataset.chat; }));
  }));
}

/* ── My account ── */

function showAccount() {
  $('#rv-main').innerHTML = `
    <form class="rv-form pg-card">
      <h3>${esc(me.name)}</h3>
      <div class="rv-two">
        <label class="pg-field"><span>Current password</span><input class="cm-input" type="password" name="current_password" autocomplete="current-password" required></label>
        <label class="pg-field"><span>New password (8 characters or more)</span><input class="cm-input" type="password" name="new_password" minlength="8" autocomplete="new-password" required></label>
      </div>
      <div class="sg-row"><button class="cm-btn cm-main">Change password</button><span class="pg-space"></span>
        <button type="button" class="cm-btn" data-out>Sign out</button></div>
    </form>`;
  const form = $('#rv-main form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    busy($('.cm-main', form), async () => {
      await api('/editor/api/account/password', Object.fromEntries(new FormData(form)));
      form.reset();
      toast('Password changed');
    });
  });
  $('[data-out]', form).addEventListener('click', async () => {
    await api('/editor/api/logout', {}).catch(() => {});
    me = null;
    login();
  });
}

/* ── Start ── */

async function start() {
  me = await api('/review/api/me');
  frame();
  const wanted = window.location.hash.slice(1);
  const first = me.tabs.find(t => me.counts[t]) || me.tabs[0];
  open($(`[data-tab="${CSS.escape(wanted)}"]`) ? wanted : first);
}

applyTheme();
start().catch(login);
