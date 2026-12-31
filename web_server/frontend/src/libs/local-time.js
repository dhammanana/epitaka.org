/** libs/local-time.js — server times ("2026-12-30 14:05:00", UTC) for people. */
const parse = v => (typeof v === 'number' ? new Date(v)
  : new Date(/[TZ+]/.test(v) ? v : `${v.replace(' ', 'T')}Z`));
const sameDay = (a, b) => a.toDateString() === b.toDateString();

export function ago(value) {
  if (!value) return '';
  const date = parse(value);
  const minutes = (Date.now() - date) / 6e4;
  if (Number.isNaN(minutes)) return '';
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${Math.floor(minutes)} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
  return day(value);
}
export const clock = value => parse(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
export function day(value) {
  const date = parse(value), now = new Date();
  if (sameDay(date, now)) return 'Today';
  if (sameDay(date, new Date(now - 864e5))) return 'Yesterday';
  return date.toLocaleDateString([], { day: 'numeric', month: 'short', ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
}
