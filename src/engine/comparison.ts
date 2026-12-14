// R10: two-week comparison, short letter (P2) vs thought record (P3).
import type { AppDay, ComparisonRun, Data, PracticeId, Session } from './types';
import { addDays, diffDays, uid } from './time';
import { put, type Change } from './changes';

export const PER_PRACTICE = 7;
export const MAX_RUN_DAYS = 28;
type CP = 'P2' | 'P3';
const other = (p: CP): CP => (p === 'P2' ? 'P3' : 'P2');

export function runningRun(data: Data): ComparisonRun | null {
  return data.comparisonRuns.find((r) => r.status === 'running') ?? null;
}
/** A running run whose start day has come. */
export function activeRun(data: Data, today: AppDay): ComparisonRun | null {
  const r = runningRun(data);
  return r && r.startDay <= today ? r : null;
}
export function runDay(run: ComparisonRun, today: AppDay): number { return diffDays(run.startDay, today) + 1; }

export function runSessions(data: Data, run: ComparisonRun): Session[] {
  return data.sessions.filter((s) => s.comparisonRunId === run.id);
}
export function runCounts(data: Data, run: ComparisonRun): Record<CP, number> {
  const fin = runSessions(data, run).filter((s) => s.status === 'finished');
  return { P2: fin.filter((s) => s.practiceId === 'P2').length, P3: fin.filter((s) => s.practiceId === 'P3').length };
}

/** Today's comparison practice: the one with fewer sessions; on a tie, the one not done last time. */
export function duePractice(data: Data, run: ComparisonRun): CP | null {
  const c = runCounts(data, run);
  if (c.P2 >= PER_PRACTICE && c.P3 >= PER_PRACTICE) return null;
  if (c.P2 < c.P3) return 'P2';
  if (c.P3 < c.P2) return 'P3';
  const fin = runSessions(data, run).filter((s) => s.status === 'finished')
    .sort((a, b) => ((a.finishedAt ?? '') < (b.finishedAt ?? '') ? -1 : 1));
  if (!fin.length) return run.firstPractice;
  return other(fin.at(-1)!.practiceId as CP);
}

/** At most one comparison session per app day (open or finished). */
export function comparisonSessionToday(data: Data, run: ComparisonRun, today: AppDay): Session | null {
  return runSessions(data, run).find((s) => s.day === today && (s.status === 'open' || s.status === 'finished')) ?? null;
}
export function comparisonDoneToday(data: Data, today: AppDay): boolean {
  const run = activeRun(data, today);
  if (!run) return false;
  const s = comparisonSessionToday(data, run, today);
  return !!s && s.status === 'finished';
}

export type Classification =
  | { kind: 'auto'; run: ComparisonRun }
  | { kind: 'ask'; run: ComparisonRun; due: CP }
  | { kind: 'second' }
  | null;

/** How a new P2 or P3 session relates to the running comparison. */
export function classify(data: Data, practiceId: PracticeId, today: AppDay): Classification {
  if (practiceId !== 'P2' && practiceId !== 'P3') return null;
  const run = activeRun(data, today);
  if (!run) return null;
  if (comparisonSessionToday(data, run, today)) return { kind: 'second' };
  const due = duePractice(data, run);
  if (!due) return null;
  if (runCounts(data, run)[practiceId] >= PER_PRACTICE) return null;
  return due === practiceId ? { kind: 'auto', run } : { kind: 'ask', run, due };
}

export function startRun(data: Data, first: CP, startDay: AppDay, now: Date): { run: ComparisonRun; changes: Change[] } {
  if (runningRun(data)) throw new Error('A comparison is already running');
  const run: ComparisonRun = {
    id: uid('r'), number: data.comparisonRuns.length + 1, firstPractice: first, startDay, status: 'running',
  };
  return { run, changes: [put('comparisonRuns', run)] };
}

export function endRun(run: ComparisonRun, reason: 'complete' | 'early' | 'day28', now: Date): Change[] {
  return [put('comparisonRuns', { ...run, status: reason === 'complete' ? 'complete' : 'ended', endedAt: now.toISOString(), endReason: reason })];
}

/** On finishing a comparison session: number it and complete the run when both have 7. */
export function onComparisonFinish(data: Data, session: Session, now: Date): Change[] {
  const run = data.comparisonRuns.find((r) => r.id === session.comparisonRunId);
  if (!run) return [];
  const changes: Change[] = [];
  const c = runCounts(data, run); // data already contains the finished session
  changes.push(put('sessions', { ...session, comparisonIndex: c[session.practiceId as CP] }));
  if (c.P2 >= PER_PRACTICE && c.P3 >= PER_PRACTICE && run.status === 'running') changes.push(...endRun(run, 'complete', now));
  return changes;
}

/** Ends a run automatically after day 28. */
export function sweepRuns(data: Data, today: AppDay, now: Date): Change[] {
  const run = runningRun(data);
  if (run && runDay(run, today) > MAX_RUN_DAYS) return endRun(run, 'day28', now);
  return [];
}

/** The planned alternation (for the 14 calendar events). */
export function plannedDays(run: ComparisonRun): { day: AppDay; practice: CP; d: number }[] {
  return Array.from({ length: PER_PRACTICE * 2 }, (_, i) => ({
    day: addDays(run.startDay, i), d: i + 1, practice: i % 2 === 0 ? run.firstPractice : other(run.firstPractice),
  }));
}
