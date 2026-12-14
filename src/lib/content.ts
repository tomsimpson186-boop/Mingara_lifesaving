import { getCollection } from 'astro:content';
import { site } from '../data/site';

const TZ = 'Australia/Sydney';

export function formatDate(date: Date, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat('en-AU', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric', ...opts }).format(date);
}
export const dayOf = (d: Date) => new Intl.DateTimeFormat('en-AU', { timeZone: TZ, day: 'numeric' }).format(d);
export const monthShort = (d: Date) =>
  new Intl.DateTimeFormat('en-AU', { timeZone: TZ, month: 'short' }).format(d).toUpperCase();

const startOfTodaySydney = () => {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(now); // YYYY-MM-DD
  return new Date(`${ymd}T00:00:00+11:00`);
};

/** Events that have not finished yet, soonest first. Past events are hidden automatically. */
export async function upcomingEvents(limit?: number) {
  const today = startOfTodaySydney();
  const all = await getCollection('events');
  const list = all
    .filter((e) => (e.data.endDate ?? e.data.date) >= today)
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
  return limit ? list.slice(0, limit) : list;
}

/** Every news article, newest first (the News library). */
export async function allNews() {
  const all = await getCollection('news');
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** News from the last N days for the home page. The whole section disappears when this is empty. */
export async function newsHighlights(limit = 3) {
  const cutoff = Date.now() - site.newsHighlightDays * 24 * 60 * 60 * 1000;
  return (await allNews()).filter((n) => n.data.date.getTime() >= cutoff).slice(0, limit);
}

/** "17 Jan to 28 Mar 2027", "From 17 Jan 2027", or "" when no start date is set. */
export function dateRange(start?: Date, end?: Date) {
  if (!start) return '';
  const full = (d: Date) => formatDate(d, { day: 'numeric', month: 'short', year: 'numeric' });
  if (!end) return `From ${full(start)}`;
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const short = formatDate(start, sameYear ? { day: 'numeric', month: 'short', year: undefined } : { day: 'numeric', month: 'short', year: 'numeric' });
  return `${short} to ${full(end)}`;
}
