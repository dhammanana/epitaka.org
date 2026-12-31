/** libs/toast.js — one short message at the bottom, optionally with an action. */
let timer;
export function toast(message, { action, run, ms = 3200 } = {}) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
  }
  // A modal <dialog> covers everything outside it.
  (document.querySelector('dialog[open]') || document.body).appendChild(el);
  el.textContent = message;
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = action;
    button.addEventListener('click', () => { hide(el); run(); });
    el.append(button);
  }
  requestAnimationFrame(() => el.classList.add('show'));
  el.classList.toggle('has-action', !!action);
  clearTimeout(timer);
  timer = setTimeout(() => hide(el), action ? 8000 : ms);
}
const hide = el => {
  el.classList.remove('show');
  // Never leave it inside a dialog that is about to be removed.
  if (el.parentElement !== document.body) document.body.appendChild(el);
};
