// Section 3c: change scores, means, counts, rolling means.
import type { MeasureId, Rating, Ratings, Session, CheckIn, AppDay } from './types';
import { addDays } from './time';

export const MIN_SESSIONS = 7;
export const isNum = (r: Rating | undefined): r is number => typeof r === 'number';

export function mean(xs: number[]): number | null {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}
export const round1 = (x: number) => Math.round(x * 10) / 10;
export const fmt1 = (x: number | null | undefined) => (x == null ? '–' : round1(x).toFixed(1));

/** after − before, when both are numbers. */
export function change(before: Ratings, after: Ratings, m: MeasureId): number | null {
  const b = before[m], a = after[m];
  return isNum(b) && isNum(a) ? a - b : null;
}

/** Sessions that count for averages: finished only (unfinished and not_logged are left out). */
export function countable(sessions: Session[]): Session[] {
  return sessions.filter((s) => s.status === 'finished');
}

export interface MeasureSummary {
  measure: MeasureId;
  n: number;             // sessions with numeric before and after on this measure
  skipped: number;       // sessions where this measure was skipped before or after
  startMean: number | null;
  afterMean: number | null;
  changeMean: number | null; // null below MIN_SESSIONS
  ready: boolean;
  changes: { sessionId: string; day: AppDay; before: number; after: number; change: number }[];
}

export function summarize(sessions: Session[], m: MeasureId, min = MIN_SESSIONS): MeasureSummary {
  const changes: MeasureSummary['changes'] = [];
  let skipped = 0;
  for (const s of countable(sessions)) {
    const b = s.before[m], a = s.after[m];
    if (isNum(b) && isNum(a)) changes.push({ sessionId: s.id, day: s.day, before: b, after: a, change: a - b });
    else if (b === 'skip' || a === 'skip') skipped++;
  }
  changes.sort((x, y) => (x.day < y.day ? -1 : x.day > y.day ? 1 : 0));
  const n = changes.length;
  const ready = n >= min;
  return {
    measure: m, n, skipped, ready, changes,
    startMean: mean(changes.map((c) => c.before)),
    afterMean: mean(changes.map((c) => c.after)),
    changeMean: ready ? mean(changes.map((c) => c.change)) : null,
  };
}

/** Direction in words, never only a sign. */
export function directionWords(x: number): { key: 'common.down' | 'common.up' | 'common.noChange'; x: string } {
  const r = round1(x);
  if (r < 0) return { key: 'common.down', x: Math.abs(r).toFixed(1) };
  if (r > 0) return { key: 'common.up', x: r.toFixed(1) };
  return { key: 'common.noChange', x: '0.0' };
}

/** 7-day rolling mean; a day gets a value only when at least 4 values fall in its window. */
export function rollingMean(points: { day: AppDay; value: number }[], days: AppDay[], window = 7, minValues = 4) {
  const byDay = new Map<AppDay, number[]>();
  for (const p of points) byDay.set(p.day, [...(byDay.get(p.day) ?? []), p.value]);
  return days.map((d) => {
    const vals: number[] = [];
    for (let i = 0; i < window; i++) vals.push(...(byDay.get(addDays(d, -i)) ?? []));
    return { day: d, value: vals.length >= minValues ? mean(vals) : null };
  });
}

export function checkinValues(checkins: CheckIn[], m: 'sting' | 'replay' | 'urge_hide') {
  return checkins.filter((c) => isNum(c.ratings[m])).map((c) => ({ day: c.day, value: c.ratings[m] as number }));
}
