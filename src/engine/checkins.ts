// R3 check-in, R4 baseline.
import type { AppDay, CheckIn, Data } from './types';
import { diffDays, uid } from './time';
import { put, type Change } from './changes';

export const PAST_LIMIT_DAYS = 3;

export function checkinFor(data: Data, day: AppDay): CheckIn | undefined {
  return data.checkins.find((c) => c.day === day);
}

export function canAddPast(today: AppDay, day: AppDay): boolean {
  const d = diffDays(day, today);
  return d >= 1 && d <= PAST_LIMIT_DAYS;
}

export interface CheckinInput { day: AppDay; momentId: string | null; ratings: CheckIn['ratings']; tags: string[]; note?: string }

/** One check-in per app day; saving again replaces the values and sets editedAt. */
export function saveCheckin(data: Data, input: CheckinInput, now: Date, today: AppDay): Change[] {
  if (input.day > today) throw new Error('future day');
  const existing = checkinFor(data, input.day);
  // A new past check-in can go back 3 days; an existing one can always be edited (from the log).
  if (input.day < today && !existing && !canAddPast(today, input.day)) throw new Error('too far back');
  const iso = now.toISOString();
  const rec: CheckIn = existing
    ? { ...existing, ...input, editedAt: iso }
    : { id: uid('c'), at: iso, ...input, ...(input.day < today ? { late: true } : {}) };
  if (!rec.note) delete rec.note;
  return [put('checkins', rec)];
}

/** R4: check-ins before the first finished practice session, up to the first 5 check-in days. */
export function firstPracticeAt(data: Data): { day: AppDay; at: string } | null {
  const done = data.sessions
    .filter((s) => s.status === 'finished' || s.status === 'waiting' || s.status === 'not_logged')
    .map((s) => ({ day: s.day, at: s.finishedAt ?? s.waitingSince ?? s.startedAt }))
    .sort((a, b) => (a.at < b.at ? -1 : 1));
  return done[0] ?? null;
}

export const BASELINE_DAYS = 5;

export function baselineDays(data: Data, baselineOn: boolean): AppDay[] {
  if (!baselineOn) return [];
  const first = firstPracticeAt(data);
  const days = data.checkins
    .filter((c) => !first || c.day < first.day || (c.day === first.day && !c.late && c.at < first.at))
    .map((c) => c.day)
    .sort();
  return [...new Set(days)].slice(0, BASELINE_DAYS);
}
