import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { upcomingEvents } from './content';

const TZ = 'Australia/Sydney';
const dayKey = (d: Date) => d.toISOString().slice(0, 10);
export const monthKey = (y: number, m: number) => `${y}-${String(m).padStart(2, '0')}`;
export const monthLabel = (y: number, m: number) =>
  new Intl.DateTimeFormat('en-AU', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(y, m - 1, 1)));

export function thisMonth() {
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()).split('-').map(Number);
  return { y, m };
}
const todayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
const index = (y: number, m: number) => y * 12 + (m - 1);
const fromIndex = (i: number) => ({ y: Math.floor(i / 12), m: (i % 12) + 1 });

export type CalDay = {
  key: string;
  day: number;
  inMonth: boolean;
  today: boolean;
  events: CollectionEntry<'events'>[];
  programs: CollectionEntry<'programs'>[];
};

/** Months to publish: this month, at least five more, and any month that has an event or running program (max 18). */
export async function calendarMonths() {
  const start = thisMonth();
  let last = index(start.y, start.m) + 5;
  const ends: Date[] = [
    ...(await upcomingEvents()).map((e) => e.data.endDate ?? e.data.date),
    ...(await getCollection('programs')).flatMap((p) => (p.data.startDate ? [p.data.endDate ?? p.data.startDate] : [])),
  ];
  for (const d of ends) last = Math.max(last, index(d.getUTCFullYear(), d.getUTCMonth() + 1));
  last = Math.min(last, index(start.y, start.m) + 17);
  const months: { y: number; m: number }[] = [];
  for (let i = index(start.y, start.m); i <= last; i++) months.push(fromIndex(i));
  return months;
}

export async function buildMonth(y: number, m: number) {
  const events = await upcomingEvents();
  const programs = (await getCollection('programs'))
    .filter((p) => p.data.startDate)
    .sort((a, b) => a.data.order - b.data.order);
  const today = todayKey();
  const first = new Date(Date.UTC(y, m - 1, 1));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const cells = Math.ceil((lead + daysInMonth) / 7) * 7;

  const weeks: CalDay[][] = [];
  for (let i = 0; i < cells; i++) {
    const date = new Date(Date.UTC(y, m - 1, 1 - lead + i));
    const key = dayKey(date);
    const within = (start: Date, end?: Date) => key >= dayKey(start) && key <= dayKey(end ?? start);
    const cell: CalDay = {
      key,
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === m - 1,
      today: key === today,
      events: events.filter((e) => within(e.data.date, e.data.endDate)),
      programs: programs.filter((p) => within(p.data.startDate!, p.data.endDate)),
    };
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1].push(cell);
  }

  const monthStart = dayKey(first);
  const monthEnd = dayKey(new Date(Date.UTC(y, m - 1, daysInMonth)));
  const overlaps = (s: Date, e?: Date) => dayKey(s) <= monthEnd && dayKey(e ?? s) >= monthStart;
  return {
    weeks,
    events: events.filter((e) => overlaps(e.data.date, e.data.endDate)),
    programs: programs.filter((p) => overlaps(p.data.startDate!, p.data.endDate)),
  };
}
