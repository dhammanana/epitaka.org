/** libs/menus.js — the language and M / A / Ṭ menus of the top bar. */

/** Language menu with its search field. Returns a function that closes it. */
export function bindLangMenu() {
  const toggle = document.querySelector('.lang-dropdown__toggle');
  const menu = document.querySelector('.lang-dropdown__menu');
  if (!toggle || !menu) return () => {};
  const filter = menu.querySelector('.lang-dropdown__filter');
  const empty = menu.querySelector('.lang-dropdown__empty');
  const rows = [...menu.querySelectorAll('.lang-dropdown__list > li')];

  const apply = () => {
    const q = filter.value.trim().toLowerCase();
    let visible = 0;
    for (const li of rows) {
      const hit = !q || (li.dataset.search || li.textContent).toLowerCase().includes(q);
      li.hidden = !hit;
      if (hit) visible++;
    }
    if (empty) empty.hidden = visible !== 0;
  };
  const close = () => {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
  };
  filter?.addEventListener('input', apply);
  menu.addEventListener('click', e => e.stopPropagation());
  toggle.addEventListener('click', e => {
    e.stopPropagation();
    const open = !menu.classList.contains('open');
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
    if (!open) return;
    if (filter) { filter.value = ''; apply(); }
    menu.querySelector('.lang-dropdown__item.selected')?.scrollIntoView({ block: 'nearest' });
    filter?.focus({ preventScroll: true });
  });
  document.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  return close;
}

/** Books with several commentaries list them under one button. */
export function bindRefMenus() {
  const toggles = [...document.querySelectorAll('.ref-dropdown__toggle')];
  const set = (toggle, open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.nextElementSibling?.classList.toggle('open', open);
  };
  for (const toggle of toggles) {
    toggle.addEventListener('click', e => {
      e.stopPropagation();
      set(toggle, toggle.getAttribute('aria-expanded') !== 'true');
    });
  }
  document.addEventListener('click', () => toggles.forEach(t => set(t, false)));
}
