/**
 * libs/icons.js
 * Inline SVG icons (24×24 stroke icons, drawn in currentColor).
 * templates/_icons.html holds the same set for server-rendered markup.
 */
const PATHS = {
  menu:     '<path d="M4 6h16M4 12h16M4 18h16"/>',
  home:     '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  search:   '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
  library:  '<path d="M4 4v16M8 4v16M12 4h4v16h-4zM18.5 5l2.5 14.5"/>',
  list:     '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  outline:  '<path d="M4 5h7M8 12h12M8 19h12M4 9v10h2M4 12h2"/>',
  dict:     '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v18H6.5A1.5 1.5 0 0 1 5 19.500zM5 18h14"/><path d="m9 13 3-7 3 7M10 11h4"/>',
  book:     '<path d="M12 6.500C10 5 7 4.500 3 4.500v14c4 0 7 .5 9 2 2-1.500 5-2 9-2v-14c-4 0-7 .5-9 2zM12 6.500v14"/>',
  heading:  '<path d="M6 4v16M18 4v16M6 12h12"/>',
  arrow:    '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left:     '<path d="m15 6-6 6 6 6"/>',
  right:    '<path d="m9 6 6 6-6 6"/>',
  close:    '<path d="M6 6l12 12M18 6 6 18"/>',
  pin:      '<path d="M9 3h6l-1 6 3 4H7l3-4zM12 13v8"/>',
  clock:    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  gear:     '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  theme:    '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  keyboard: '<rect x="2.500" y="6" width="19" height="12" rx="2"/><path d="M6.500 10h.01M10 10h.01M14 10h.01M17.500 10h.01M8 14h8"/>',
  user:     '<circle cx="12" cy="8" r="4"/><path d="M4 20.500c1-4 4-6 8-6s7 2 8 6"/>',
  quote:    '<path d="M10 7H5v6h5zM10 13c0 2.500-1.500 4-4 4M19 7h-5v6h5zM19 13c0 2.500-1.500 4-4 4"/>',
  grip:     '<path stroke-width="3" d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',
  lock:     '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  unlock:   '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.700-1.500"/>',
  edit:     '<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16zM13.500 6.500l4 4"/>',
  chat:     '<path d="M4 5h16v11H9.500L5 20v-4H4z"/>',
  check:    '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  undo:     '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>',
  send:     '<path d="M4 4.500 20.500 12 4 19.500 6.500 12zM6.500 12H13"/>',
  reply:    '<path d="M9 6 4 11l5 5M4 11h9a7 7 0 0 1 7 7"/>',
  flag:     '<path d="M5 21V4h12l-2 4 2 4H5"/>',
  plus:     '<path d="M12 5v14M5 12h14"/>',
  more:     '<path stroke-width="3" d="M5 12h.01M12 12h.01M19 12h.01"/>',
  up:       '<path d="m6 15 6-6 6 6"/>',
  down:     '<path d="m6 9 6 6 6-6"/>',
  people:   '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 19.500c.7-3.200 3-5 6.500-5s5.800 1.800 6.500 5M16 5.200a3.500 3.500 0 0 1 0 6.600M18 14.800c2 .7 3.100 2.300 3.500 4.700"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
};

export function icon(name, size = 18) {
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || ''}</svg>`;
}
