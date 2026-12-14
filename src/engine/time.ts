// R1: the app day runs from 04:00 to 03:59 local time.
import type { AppDay } from './types';

export const DAY_START_HOUR = 4;
const pad = (n: number) => String(n).padStart(2, '0');

export function localDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function appDay(d: Date): AppDay {
  return localDate(new Date(d.getTime() - DAY_START_HOUR * 3600_000));
}
function parse(day: AppDay): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export function addDays(day: AppDay, n: number): AppDay {
  const d = parse(day);
  d.setUTCDate(d.getUTCDate() + n);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
/** b − a in days. */
export function diffDays(a: AppDay, b: AppDay): number {
  return Math.round((parse(b).getTime() - parse(a).getTime()) / 86400_000);
}
/** 0 = Monday … 6 = Sunday */
export function weekdayIndex(day: AppDay): number {
  return (parse(day).getUTCDay() + 6) % 7;
}
export const weekdayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export function weekdayName(day: AppDay): string { return weekdayNames[weekdayIndex(day)]; }
/** R16: weeks run Monday 04:00 to the next Monday 03:59. */
export function weekStart(day: AppDay): AppDay { return addDays(day, -weekdayIndex(day)); }
export function monthOf(day: AppDay): string { return day.slice(0, 7); }
export function dayRange(from: AppDay, to: AppDay): AppDay[] {
  const out: AppDay[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function formatDay(day: AppDay): string {
  const [y, m, d] = day.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}
export function formatShort(day: AppDay): string {
  const [, m, d] = day.split('-').map(Number);
  return `${d} ${months[m - 1]}`;
}
export function formatMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return `${months[m - 1]} ${y}`;
}
export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
/** A date-time for a given app day at local HH:MM (HH:MM before 04:00 falls on the next calendar date). */
export function atLocal(day: AppDay, hhmm = '12:00'): Date {
  const [y, m, d] = day.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  const dt = new Date(y, m - 1, d, hh, mm, 0, 0);
  if (hh < DAY_START_HOUR) dt.setDate(dt.getDate() + 1);
  return dt;
}

let counter = 0;
export function uid(prefix = ''): string {
  counter = (counter + 1) % 1e6;
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + counter.toString(36);
}
