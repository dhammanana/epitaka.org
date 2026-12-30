/** libs/recent.js — recently opened passages, kept in this browser only. */
import { readJSON, writeJSON } from './util.js';

const KEY = 'epitaka_recent';
const MAX = 12;

export const getRecent = () => readJSON(localStorage, KEY, []);

export function addRecent(entry) {
  const rest = getRecent().filter(r => r.bookId !== entry.bookId);
  writeJSON(localStorage, KEY, [entry, ...rest].slice(0, MAX));
}
