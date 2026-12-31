/**
 * chat.js — /chat
 * Group chat on Supabase. Reading is open; writing needs a sign-in. All rules
 * (limits, roles, bans) live in the database functions of 0002_chat.sql: this
 * page only shows what they allow. New messages come over the realtime channel,
 * and by polling whenever that is not connected.
 */
import './css/chat.css';
import { applyTheme } from './settings.js';
import { auth, authReady, signIn, signOutUser } from './auth/auth.js';
import { supabase } from './auth/supabase-provider.js';
import { icon } from './libs/icons.js';
import { clock, day } from './libs/local-time.js';
import { toast } from './libs/toast.js';
import { esc } from './libs/util.js';

const { baseUrl } = window.PAGE_CONFIG;
const root = document.getElementById('app');
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const PAGE = 50;
const MAX = 2000;

const state = {
  me: null, groups: [], group: null, messages: [], older: false, people: new Map(), blocked: new Set(),
  unread: new Map(), reply: null, editing: null, passage: null, live: false, reports: 0,
};
const isStaff = () => ['admin', 'moderator'].includes(state.me?.role);
const isAdmin = () => state.me?.role === 'admin';

async function ask(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.code === 'P0001' ? error.message : 'The chat cannot be reached right now. Please try again.');
  return data;
}
const rpc = (name, args) => ask(supabase.rpc(name, args));
async function attempt(job, button) {
  if (button?.disabled) return false;
  if (button) button.disabled = true;
  try { await job(); return true; } catch (err) { toast(err.message, { ms: 6000 }); return false; } finally { if (button) button.disabled = false; }
}

/* ── Data ── */

async function needPeople(ids) {
  const missing = [...new Set(ids)].filter(id => !state.people.has(id));
  if (!missing.length) return;
  for (const p of await ask(supabase.from('chat_profiles').select('*').in('user_id', missing))) state.people.set(p.user_id, p);
}

async function loadGroups() {
  state.groups = await ask(supabase.from('chat_groups').select('*').order('position').order('id'));
}

async function loadUnread() {
  if (!state.me) { state.unread.clear(); return; }
  state.unread = new Map((await rpc('chat_unread')).map(r => [r.group_id, r.unread]));
}

const fetchMessages = (group, filter = q => q) => ask(filter(
  supabase.from('chat_messages').select('*').eq('group_id', group.id)).order('id', { ascending: false }).limit(PAGE));

/** Put new or changed rows into the open thread. */
async function take(rows) {
  const mine = rows.filter(m => m.group_id === state.group?.id);
  if (mine.length) {
    await needPeople(mine.map(m => m.user_id));
    const stick = atBottom();
    for (const m of mine) {
      const at = state.messages.findIndex(x => x.id === m.id);
      if (at >= 0) state.messages[at] = m; else state.messages.push(m);
    }
    state.messages.sort((a, b) => a.id - b.id);
    drawMessages();
    if (stick || mine.some(m => m.user_id === state.me?.user_id)) toBottom();
    markRead();
  }
}

const markRead = () => {
  const last = state.messages.at(-1)?.id;
  if (!state.me || !last || document.hidden || !state.group) return;
  state.unread.delete(state.group.id);
  drawGroups();
  rpc('chat_mark_read', { p_group: state.group.id, p_last: last }).catch(() => {});
};

function listen() {
  supabase.channel('chat')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, ({ eventType, new: m }) => {
      if (eventType === 'DELETE') return;
      if (m.group_id === state.group?.id) take([m]).catch(() => {});
      else if (eventType === 'INSERT' && state.me && m.user_id !== state.me.user_id && !state.blocked.has(m.user_id)) {
        state.unread.set(m.group_id, (state.unread.get(m.group_id) || 0) + 1);
        drawGroups();
      }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_groups' }, () => refreshGroups().catch(() => {}))
    .subscribe(status => {
      const live = status === 'SUBSCRIBED';
      if (live && !state.live) catchUp().catch(() => {}); // whatever came while it was away
      state.live = live;
    });
  setInterval(() => { if (!state.live && !document.hidden) catchUp().catch(() => {}); }, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) catchUp().catch(() => {}); });
}

async function catchUp() {
  if (state.group) await take((await fetchMessages(state.group)).reverse());
  await loadUnread();
  state.unread.delete(state.group?.id);
  drawGroups();
}

async function refreshGroups() {
  await loadGroups();
  state.group = state.groups.find(g => g.id === state.group?.id) || null;
  drawGroups();
  drawHead();
  drawComposer();
}

/* ── Frame ── */

function frame() {
  root.innerHTML = `
    <div class="ch">
      <aside class="ch-side">
        <header><a class="pg-brand" href="${baseUrl}/" title="To the website"><img src="/static/icon.png" width="30" height="30" alt=""><span>Community</span></a></header>
        <nav id="ch-groups" aria-label="Groups"></nav>
        <footer id="ch-me"></footer>
      </aside>
      <main class="ch-main" id="ch-main">
        <header class="ch-head" id="ch-head"></header>
        <div class="ch-scroll" id="ch-scroll" tabindex="0" aria-label="Messages"><div id="ch-list" role="log" aria-live="polite"></div></div>
        <div id="ch-composer"></div>
      </main>
    </div>`;
  $('#ch-groups').addEventListener('click', e => {
    const link = e.target.closest('[data-slug]');
    if (link) { e.preventDefault(); openGroup(state.groups.find(g => g.slug === link.dataset.slug)); }
    if (e.target.closest('[data-new]')) groupDialog();
    if (e.target.closest('[data-reports]')) reportsDialog();
  });
  $('#ch-list').addEventListener('click', onMessageClick);
  $('#ch-scroll').addEventListener('scroll', e => { if (e.target.scrollTop < 80) loadOlder(); });
  window.addEventListener('popstate', () => {
    const g = groupFromUrl();
    if (g) openGroup(g, false); else showList();
  });
}

const visibleGroups = () => state.groups.filter(g => !g.archived || isStaff());

function drawGroups() {
  $('#ch-groups').innerHTML = visibleGroups().map(g => {
    const n = state.unread.get(g.id) || 0;
    return `<a href="?g=${esc(g.slug)}" data-slug="${esc(g.slug)}"${g.id === state.group?.id ? ' aria-current="page"' : ''}>
      <span class="ch-icon" aria-hidden="true">${esc(g.icon)}</span>
      <span class="ch-name"><b>${esc(g.name)}</b><small>${g.archived ? 'Closed' : esc(g.description)}</small></span>
      ${n ? `<span class="ch-unread" aria-label="${n} unread">${n > 99 ? '99+' : n}</span>` : ''}</a>`;
  }).join('') + (isAdmin() ? `<button type="button" class="cm-btn cm-quiet" data-new>${icon('plus', 17)} New group</button>` : '')
    + (isStaff() ? `<button type="button" class="cm-btn cm-quiet" data-reports>${icon('flag', 17)} Reports${state.reports ? ` <span class="ch-unread">${state.reports}</span>` : ''}</button>` : '');
}

function drawMe() {
  const box = $('#ch-me');
  if (!state.me) {
    box.innerHTML = '<button type="button" class="cm-btn cm-main" data-in>Sign in with Google</button>';
    $('[data-in]', box).addEventListener('click', e => attempt(() => signIn('google'), e.currentTarget));
    return;
  }
  box.innerHTML = `${face(state.me)}<span class="ch-name"><b>${esc(state.me.display_name)}</b>${isStaff() ? `<small>${esc(state.me.role)}</small>` : ''}</span>
    <button type="button" class="sg-icon" aria-label="My chat settings">${icon('gear', 19)}</button>`;
  $('button', box).addEventListener('click', meDialog);
}

function drawHead() {
  const g = state.group;
  $('#ch-head').innerHTML = g ? `
    <button type="button" class="sg-icon ch-back" aria-label="All groups">${icon('left', 21)}</button>
    <span class="ch-icon" aria-hidden="true">${esc(g.icon)}</span>
    <span class="ch-name"><b>${esc(g.name)}</b><small>${esc(g.description)}</small></span>
    ${isAdmin() ? `<button type="button" class="sg-icon ch-gear" aria-label="Change this group">${icon('edit', 19)}</button>` : ''}` : '';
  $('.ch-back')?.addEventListener('click', () => { window.history.pushState(null, '', window.location.pathname); showList(); });
  $('.ch-gear')?.addEventListener('click', () => groupDialog(g));
}

function showList() {
  state.group = null;
  $('.ch').classList.remove('has-group');
  $('#ch-list').innerHTML = '<div class="pg-empty"><h2>Choose a group</h2><p>Talk about the translation, Pāli and practice.</p></div>';
  drawHead();
  drawGroups();
  $('#ch-composer').innerHTML = '';
}

const groupFromUrl = () => {
  const slug = new URLSearchParams(window.location.search).get('g');
  return visibleGroups().find(g => g.slug === slug);
};

async function openGroup(g, push = true) {
  state.group = g;
  state.messages = [];
  state.reply = state.editing = null;
  $('.ch').classList.add('has-group');
  if (push) window.history.pushState(null, '', `?g=${g.slug}`);
  document.title = `${g.name} — E-Piṭaka`;
  drawGroups();
  drawHead();
  drawComposer();
  $('#ch-list').innerHTML = '<p class="pg-empty">Loading…</p>';
  try {
    const rows = await fetchMessages(g);
    if (state.group !== g) return;
    state.older = rows.length === PAGE;
    await needPeople(rows.map(m => m.user_id));
    state.messages = rows.reverse();
    drawMessages();
    toBottom();
    markRead();
  } catch (err) {
    if (state.group === g) $('#ch-list').innerHTML = `<p class="pg-empty">${esc(err.message)}</p>`;
  }
}

let loadingOlder = false;
async function loadOlder() {
  if (loadingOlder || !state.older || !state.messages.length) return;
  loadingOlder = true;
  const g = state.group;
  try {
    const rows = await fetchMessages(g, q => q.lt('id', state.messages[0].id));
    await needPeople(rows.map(m => m.user_id));
    if (state.group !== g) return;
    state.older = rows.length === PAGE;
    state.messages.unshift(...rows.reverse());
    const box = $('#ch-scroll'), before = box.scrollHeight - box.scrollTop;
    drawMessages();
    box.scrollTop = box.scrollHeight - before;
  } catch { /* scrolling up again retries */ } finally { loadingOlder = false; }
}

/* ── Messages ── */

const atBottom = () => { const b = $('#ch-scroll'); return b.scrollHeight - b.scrollTop - b.clientHeight < 120; };
const toBottom = () => { const b = $('#ch-scroll'); b.scrollTop = b.scrollHeight; };
const nameOf = id => state.people.get(id)?.display_name || 'Reader';

function face(person) {
  const name = person?.display_name || 'Reader';
  const hue = [...(person?.user_id || name)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7);
  const url = /^https:\/\//.test(person?.avatar_url || '') ? person.avatar_url : '';
  return `<span class="ch-face" style="--hue:${hue}" aria-hidden="true">${esc([...name][0]?.toUpperCase())}${url ? `<img src="${esc(url)}" alt="" referrerpolicy="no-referrer" loading="lazy">` : ''}</span>`;
}

/** Escaped text with links; quotes and brackets stay outside a link. */
const linked = text => esc(text).replace(/https?:\/\/(?:&amp;|[^\s<>&])+/g, found => {
  const url = found.replace(/[).,;:!?]+$/, '');
  return `<a href="${url}" target="_blank" rel="noopener nofollow ugc">${url}</a>${found.slice(url.length)}`;
});

const passageHTML = p => `<a class="ch-passage" href="${baseUrl}/${encodeURIComponent(p.lang)}/book/${encodeURIComponent(p.book_id)}?para=${Number(p.para_id)}&line=${Number(p.line_id)}" target="_blank" rel="noopener">
  <span lang="${esc(p.lang)}">${esc(p.quote || 'Open the passage')}</span><small>${esc(p.book_id)} ${Number(p.para_id)}.${Number(p.line_id)}</small></a>`;

function drawMessages() {
  const shown = state.messages.filter(m => !state.blocked.has(m.user_id));
  let last = null, lastDay = '';
  $('#ch-list').innerHTML = shown.map(m => {
    const today = day(m.created_at);
    const head = today !== lastDay || last?.user_id !== m.user_id || new Date(m.created_at) - new Date(last.created_at) > 3e5;
    const divider = today !== lastDay ? `<p class="ch-day"><span>${esc(today)}</span></p>` : '';
    last = m; lastDay = today;
    const mine = m.user_id === state.me?.user_id;
    const person = state.people.get(m.user_id);
    const source = m.reply_to && state.messages.find(x => x.id === m.reply_to);
    const body = m.status !== 'visible'
      ? `<p class="ch-gone">${m.status === 'hidden' ? 'Hidden until a moderator has looked at it' : 'Message removed'}</p>`
      : `${m.reply_to ? `<button type="button" class="ch-quote" data-jump="${m.reply_to}">${source && source.status === 'visible'
        ? `<b>${esc(nameOf(source.user_id))}</b> ${esc(source.body.slice(0, 120))}` : 'An earlier message'}</button>` : ''}
        ${m.passage ? passageHTML(m.passage) : ''}<p class="ch-text" dir="auto">${linked(m.body)}</p>`;
    return `${divider}<article class="ch-msg${mine ? ' is-mine' : ''}${head ? ' is-first' : ''}" data-id="${m.id}">
      ${mine ? '' : head ? face(person) : '<span class="ch-face is-blank"></span>'}
      <div class="ch-bubble">
        ${head && !mine ? `<p class="ch-who"><b>${esc(nameOf(m.user_id))}</b>${person && person.role !== 'member' ? `<span>${esc(person.role)}</span>` : ''}</p>` : ''}
        ${body}<time datetime="${esc(m.created_at)}">${m.edited_at && m.status === 'visible' ? 'edited ' : ''}${clock(m.created_at)}</time>
      </div>
      ${m.status === 'visible' && state.me ? `<span class="ch-tools">
        <button type="button" data-do="reply" aria-label="Reply" title="Reply">${icon('reply', 17)}</button>
        <button type="button" data-do="more" aria-label="More" title="More" aria-haspopup="menu">${icon('more', 17)}</button></span>` : ''}
    </article>`;
  }).join('') || '<div class="pg-empty"><h2>No messages yet</h2><p>Be the first to write here.</p></div>';
  $$('.ch-face img').forEach(i => i.addEventListener('error', () => i.remove()));
}

function onMessageClick(e) {
  const jump = e.target.closest('[data-jump]');
  if (jump) {
    const target = $(`.ch-msg[data-id="${jump.dataset.jump}"]`);
    target?.scrollIntoView({ block: 'center' });
    target?.classList.add('is-hit');
    setTimeout(() => target?.classList.remove('is-hit'), 1600);
    return;
  }
  const button = e.target.closest('[data-do]');
  if (!button) return;
  const m = state.messages.find(x => x.id === Number(button.closest('.ch-msg').dataset.id));
  if (button.dataset.do === 'reply') { state.reply = m; state.editing = null; drawComposer(true); } else menu(button, m);
}

function menu(anchor, m) {
  $('.ch-menu')?.remove();
  const mine = m.user_id === state.me.user_id;
  const staffTarget = ['admin', 'moderator'].includes(state.people.get(m.user_id)?.role);
  const name = nameOf(m.user_id);
  const items = [
    ['Copy text', () => navigator.clipboard.writeText(m.body).then(() => toast('Copied'))],
    mine && ['Edit', () => { state.editing = m; state.reply = null; drawComposer(true); }],
    (mine || isStaff()) && ['Delete', () => window.confirm('Delete this message?') && attempt(() => rpc('chat_delete', { p_message: m.id }).then(catchUp)), 1],
    !mine && ['Report', () => {
      const why = window.prompt('What is wrong with this message?', '');
      if (why !== null) attempt(async () => { await rpc('chat_report', { p_message: m.id, p_reason: why.slice(0, 300) }); toast('Thank you. A moderator will look at it.'); await catchUp(); });
    }],
    !mine && [`Hide everything from ${name}`, () => attempt(async () => {
      await rpc('chat_block', { p_user: m.user_id });
      state.blocked.add(m.user_id);
      drawMessages();
      toast('Hidden. You can undo this in your chat settings.');
    })],
    !mine && isStaff() && !staffTarget && [`Ban ${name}…`, () => banDialog(m.user_id, name), 1],
    !mine && isAdmin() && state.people.get(m.user_id)?.role !== 'admin' && [staffTarget ? 'Remove as moderator' : 'Make moderator', () => attempt(async () => {
      await rpc('chat_set_role', { p_user: m.user_id, p_role: staffTarget ? 'member' : 'moderator' });
      state.people.delete(m.user_id);
      await needPeople([m.user_id]);
      drawMessages();
    })],
  ].filter(Boolean);
  const el = document.createElement('div');
  el.className = 'ch-menu pg-card';
  el.setAttribute('role', 'menu');
  el.innerHTML = items.map(([label, , danger], i) => `<button type="button" role="menuitem" data-i="${i}"${danger ? ' class="is-danger"' : ''}>${esc(label)}</button>`).join('');
  document.body.append(el);
  const at = anchor.getBoundingClientRect();
  el.style.left = `${Math.max(8, Math.min(at.right - el.offsetWidth, innerWidth - el.offsetWidth - 8))}px`;
  el.style.top = `${at.bottom + el.offsetHeight + 8 > innerHeight ? at.top - el.offsetHeight - 4 : at.bottom + 4}px`;
  const stop = new AbortController();
  const close = () => { el.remove(); stop.abort(); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { close(); items[b.dataset.i][1](); } });
  setTimeout(() => {
    document.addEventListener('click', e => { if (!el.contains(e.target)) close(); }, { signal: stop.signal });
    document.addEventListener('keydown', e => {
      const all = $$('button', el), i = all.indexOf(document.activeElement);
      if (e.key === 'Escape') { close(); anchor.focus(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); all.at(i - 1).focus(); }
    }, { signal: stop.signal });
    $('#ch-scroll').addEventListener('scroll', close, { signal: stop.signal });
  });
  $('button', el).focus();
}

/* ── Writing ── */

function drawComposer(focus = false) {
  const box = $('#ch-composer'), g = state.group;
  if (!g) { box.innerHTML = ''; return; }
  const kept = $('textarea', box)?.value || '';
  if (!state.me) {
    box.innerHTML = '<div class="ch-closed"><span>Sign in to join the conversation.</span><button type="button" class="cm-btn cm-main">Sign in with Google</button></div>';
    $('button', box).addEventListener('click', e => attempt(() => signIn('google'), e.currentTarget));
    return;
  }
  if (g.archived || (g.read_only && !isStaff())) {
    box.innerHTML = `<div class="ch-closed"><span>${g.archived ? 'This group is closed.' : 'Only moderators write here.'}</span></div>`;
    return;
  }
  const { reply, editing, passage } = state;
  const context = editing ? '<b>Edit your message</b>' : reply ? `<b>Reply to ${esc(nameOf(reply.user_id))}</b> ${esc(reply.body.slice(0, 140))}`
    : passage ? `<b>${esc(passage.book_id)} ${passage.para_id}.${passage.line_id}</b> ${esc(passage.quote)}` : '';
  box.innerHTML = `<form class="ch-form">
      ${context ? `<div class="ch-context"><p>${context}</p><button type="button" class="sg-icon" aria-label="Cancel">${icon('close', 17)}</button></div>` : ''}
      <div class="ch-write"><textarea class="cm-input" rows="1" maxlength="${MAX}" dir="auto" placeholder="Write a message" aria-label="Message"></textarea>
      <button class="cm-btn cm-main ch-send" aria-label="Send" disabled>${icon(editing ? 'check' : 'send', 20)}</button></div></form>`;
  const form = $('form', box), area = $('textarea', box), send = $('.ch-send', box);
  area.value = editing ? editing.body : kept;
  const update = () => {
    area.style.height = 'auto';
    area.style.height = `${Math.min(area.scrollHeight + 2, 180)}px`;
    send.disabled = !area.value.trim();
  };
  area.addEventListener('input', update);
  area.addEventListener('keydown', e => {
    // On a phone, Enter makes a new line; the button sends.
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover: hover)').matches) { e.preventDefault(); form.requestSubmit(); }
    if (e.key === 'Escape' && context) $('.ch-context button', box).click();
  });
  $('.ch-context button', box)?.addEventListener('click', () => {
    if (state.editing) area.value = '';
    if (state.editing) state.editing = null; else if (state.reply) state.reply = null; else state.passage = null;
    drawComposer(true);
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const text = area.value.trim();
    if (!text || send.disabled) return;
    const ok = await attempt(async () => {
      if (editing) {
        await rpc('chat_edit', { p_message: editing.id, p_body: text });
        await catchUp();
      } else {
        const sent = await rpc('chat_send', { p_group: g.id, p_body: text, p_reply_to: reply?.id ?? null, p_passage: reply ? null : passage });
        if (!reply) state.passage = null;
        await take([sent]);
      }
    }, send);
    if (ok && state.group === g) { area.value = ''; state.reply = state.editing = null; drawComposer(true); }
  });
  update();
  if (focus) area.focus();
}

/* ── Dialogs ── */

function dialog(title, html) {
  const el = document.createElement('dialog');
  el.className = 'sg';
  el.setAttribute('aria-label', title);
  el.innerHTML = `<header class="sg-head"><h2>${esc(title)}</h2><button type="button" class="sg-icon" data-close aria-label="Close">${icon('close', 20)}</button></header><div class="sg-body">${html}</div>`;
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-close]')) el.close(); });
  el.addEventListener('close', () => el.remove());
  document.body.append(el);
  el.showModal();
  return el;
}

function groupDialog(g = null) {
  const el = dialog(g ? 'Change the group' : 'New group', `
    <form class="ch-fields">
      <div class="ch-pair"><label class="pg-field"><span>Icon</span><input class="cm-input" name="icon" maxlength="8" value="${esc(g?.icon || '💬')}"></label>
        <label class="pg-field"><span>Name</span><input class="cm-input" name="name" maxlength="60" value="${esc(g?.name)}" required></label></div>
      <label class="pg-field"><span>What is it for?</span><input class="cm-input" name="description" maxlength="300" value="${esc(g?.description)}"></label>
      <label class="pg-field"><span>Translation it is about (language code, may be empty)</span><input class="cm-input" name="lang" maxlength="10" pattern="[A-Za-z\\-]*" placeholder="en" value="${esc(g?.lang)}"></label>
      <label class="pg-check"><input type="checkbox" name="read_only"${g?.read_only ? ' checked' : ''}> Only moderators can write (announcements)</label>
      ${g ? `<label class="pg-check"><input type="checkbox" name="archived"${g.archived ? ' checked' : ''}> Closed: hidden from readers, nothing is deleted</label>` : ''}
      <div class="sg-row"><button class="cm-btn cm-main">${g ? 'Save' : 'Create group'}</button><span class="sg-space"></span>
        ${g ? `<button type="button" class="cm-btn" data-move="-1">${icon('up', 16)} Up</button><button type="button" class="cm-btn" data-move="1">${icon('down', 16)} Down</button>` : ''}</div>
    </form>`);
  $('form', el).addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const slug = g ? null : (f.get('name').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
      || `group-${Date.now().toString(36)}`);
    attempt(async () => {
      const saved = await rpc('chat_save_group', {
        p_id: g?.id ?? null, p_slug: slug, p_name: f.get('name').trim(), p_description: f.get('description').trim(), p_icon: f.get('icon').trim() || '💬',
        p_lang: f.get('lang').trim().toLowerCase() || null, p_read_only: f.has('read_only'), p_archived: f.has('archived'),
      });
      el.close();
      await refreshGroups();
      if (!g) openGroup(state.groups.find(x => x.id === saved.id));
    }, $('.cm-main', el));
  });
  $$('[data-move]', el).forEach(b => b.addEventListener('click', () => attempt(async () => {
    const ids = state.groups.map(x => x.id), at = ids.indexOf(g.id), to = at + Number(b.dataset.move);
    if (to < 0 || to >= ids.length) return;
    [ids[at], ids[to]] = [ids[to], ids[at]];
    await rpc('chat_order_groups', { p_ids: ids });
    await refreshGroups();
  }, b)));
}

function banDialog(user, name) {
  const el = dialog(`Ban ${name}`, `<form class="ch-fields"><div class="sg-reasons">
      ${[[1, '1 day'], [7, '1 week'], [30, '1 month'], [36500, 'For good']].map(([d, label]) => `<label class="cm-chip"><input type="radio" name="days" value="${d}"${d === 7 ? ' checked' : ''}><span>${label}</span></label>`).join('')}</div>
      <label class="pg-check"><input type="checkbox" name="clean"> Also delete all their messages</label>
      <div class="sg-row"><button class="cm-btn cm-main">Ban</button></div></form>`);
  $('form', el).addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    attempt(async () => {
      await rpc('chat_ban', { p_user: user, p_days: Number(f.get('days')), p_clean: f.has('clean') });
      el.close();
      toast(`${name} is banned`);
      await catchUp();
      await countReports();
    }, $('.cm-main', el));
  });
}

async function countReports() {
  state.reports = isStaff() ? (await rpc('chat_open_reports')).length : 0;
  drawGroups();
}

async function reportsDialog() {
  const el = dialog('Reports', '<p class="sg-quiet">Loading…</p>');
  const body = $('.sg-body', el);
  const draw = async () => {
    const [reports, bans] = await Promise.all([rpc('chat_open_reports'), rpc('chat_bans')]);
    state.reports = reports.length;
    drawGroups();
    body.innerHTML = (reports.map(r => `<article class="sg-mine" data-id="${r.message_id}" data-user="${r.user_id}" data-name="${esc(r.sender)}">
        <p class="sg-row"><b>${esc(r.sender)}</b><span class="sg-quiet">${day(r.created_at)}, ${r.reports} report${r.reports > 1 ? 's' : ''}${r.hidden ? ', hidden' : ''}</span></p>
        <p class="ch-text">${esc(r.body)}</p>${r.reasons ? `<p class="sg-reply">${esc(r.reasons)}</p>` : ''}
        <div class="sg-row"><button type="button" class="cm-btn cm-ok" data-r="keep">Keep it</button><button type="button" class="cm-btn cm-no" data-r="delete">Delete</button><button type="button" class="cm-btn cm-no" data-r="ban">Ban…</button></div></article>`).join('')
      || '<p class="sg-quiet">No open reports.</p>')
      + (bans.length ? `<h3 class="sg-label">Banned</h3>${bans.map(b => `<p class="sg-row" data-user="${b.user_id}"><span>${esc(b.name)}</span><span class="sg-quiet">until ${new Date(b.until).getFullYear() > 2100 ? 'you lift it' : new Date(b.until).toLocaleDateString()}</span><span class="sg-space"></span><button type="button" class="cm-btn" data-r="unban">Lift</button></p>`).join('')}` : '');
  };
  body.addEventListener('click', e => {
    const b = e.target.closest('[data-r]');
    if (!b) return;
    const { id, user, name } = b.closest('[data-user]').dataset;
    if (b.dataset.r === 'ban') { el.close(); banDialog(user, name); return; }
    attempt(async () => {
      if (b.dataset.r === 'keep') await rpc('chat_keep', { p_message: Number(id) });
      if (b.dataset.r === 'delete') await rpc('chat_delete', { p_message: Number(id) });
      if (b.dataset.r === 'unban') await rpc('chat_ban', { p_user: user, p_days: 0 });
      await draw();
      await catchUp();
    }, b);
  });
  if (!await attempt(draw)) el.close();
}

async function meDialog() {
  await needPeople([...state.blocked]).catch(() => {});
  const el = dialog('My chat settings', `<form class="ch-fields">
      <label class="pg-field"><span>Name shown in the chat</span><input class="cm-input" name="name" maxlength="60" value="${esc(state.me.display_name)}" required></label>
      <div class="sg-row"><button class="cm-btn cm-main">Save</button><span class="sg-space"></span><button type="button" class="cm-btn" data-out>Sign out</button></div></form>
      ${state.blocked.size ? `<h3 class="sg-label">People you have hidden</h3>${[...state.blocked].map(id => `<p class="sg-row"><span>${esc(nameOf(id))}</span><span class="sg-space"></span><button type="button" class="cm-btn" data-show="${id}">Show again</button></p>`).join('')}` : ''}
      <p class="sg-quiet"><a href="${baseUrl}/privacy">Privacy and deleting your account</a></p>`);
  $('form', el).addEventListener('submit', e => {
    e.preventDefault();
    const name = new FormData(e.target).get('name').trim();
    attempt(async () => {
      await rpc('chat_rename', { new_name: name });
      state.me = { ...state.me, display_name: name };
      state.people.set(state.me.user_id, state.me);
      el.close(); drawMe(); drawMessages();
    }, $('.cm-main', el));
  });
  $('[data-out]', el).addEventListener('click', () => { el.close(); signOutUser(); });
  $$('[data-show]', el).forEach(b => b.addEventListener('click', () => attempt(async () => {
    await rpc('chat_block', { p_user: b.dataset.show, p_blocked: false });
    state.blocked.delete(b.dataset.show);
    b.closest('p').remove();
    drawMessages();
  }, b)));
}

/* ── Start ── */

async function identify(user) {
  if ((user?.id || null) === (state.me?.user_id || null)) return;
  if (user) {
    state.me = await rpc('chat_join');
    state.people.set(state.me.user_id, state.me);
    state.blocked = new Set((await ask(supabase.from('chat_blocks').select('blocked_id'))).map(b => b.blocked_id));
    await loadUnread();
  } else { state.me = null; state.blocked.clear(); state.unread.clear(); }
}

function passageFromUrl() {
  const q = new URLSearchParams(window.location.search);
  const para = Number(q.get('para')), line = Number(q.get('line'));
  if (!q.get('book') || !para) return null;
  return { lang: q.get('lang') || 'en', book_id: q.get('book'), para_id: para, line_id: line || 1, quote: (q.get('quote') || '').slice(0, 300) };
}

(async function start() {
  applyTheme();
  try {
    await Promise.all([loadGroups(), authReady]);
    await identify(auth.user).catch(err => toast(err.message, { ms: 6000 }));
  } catch (err) {
    root.innerHTML = `<div class="pg-empty"><h2>The chat is not available</h2><p>${esc(err.message)}</p><a class="cm-btn" href="${baseUrl}/">Back to the website</a></div>`;
    return;
  }
  frame();
  drawMe();
  drawGroups();
  state.passage = passageFromUrl();
  const wanted = groupFromUrl() || (state.passage && (state.groups.find(g => g.lang === state.passage.lang && !g.archived)
    || state.groups.find(g => g.slug === 'suggestions'))) || (matchMedia('(min-width: 760px)').matches ? visibleGroups()[0] : null);
  if (wanted) {
    // Keep the passage in the address until it is sent: signing in reloads the page.
    if (!state.passage) window.history.replaceState(null, '', `?g=${wanted.slug}`);
    await openGroup(wanted, false);
  } else showList();
  countReports().catch(() => {});
  listen();
  auth.onChange(async user => {
    if ((user?.id || null) === (state.me?.user_id || null)) return;
    await attempt(() => identify(user));
    drawMe(); drawGroups(); drawHead(); drawComposer();
    if (state.group) drawMessages();
    countReports().catch(() => {});
  });
}());
