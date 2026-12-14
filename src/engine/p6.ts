// R12: imagery rescripting, three parts per memory.
import type { AppDay, Data, FollowUp, Session } from './types';
import { addDays, appDay, diffDays } from './time';

export const P6_PREPARED_DAYS = 14;
export const SUGGEST_P3 = 7;
export const FOLLOWUP_DAYS = 7;
export const LATE_AFTER = 10;

const byTime = (a: Session, b: Session) => ((a.finishedAt ?? a.startedAt) < (b.finishedAt ?? b.startedAt) ? -1 : 1);

export function p3Count(data: Data): number {
  return data.sessions.filter((s) => s.practiceId === 'P3' && s.status === 'finished').length;
}

export interface MemoryP6 {
  lastA: Session | null;
  lastB: Session | null;
  prepared: boolean;          // Part A finished and no Part B after it
  followUp: FollowUp | null;  // the latest P6 follow-up
  followUpDue: FollowUp | null;
  nextPart: 'A' | 'B' | 'C';
}

export function memoryP6(data: Data, momentId: string, today: AppDay): MemoryP6 {
  const own = data.sessions.filter((s) => s.practiceId === 'P6' && s.momentId === momentId && s.status === 'finished').sort(byTime);
  const lastA = [...own].reverse().find((s) => s.part === 'A') ?? null;
  const lastB = [...own].reverse().find((s) => s.part === 'B') ?? null;
  const prepared = !!lastA && (!lastB || byTime(lastB, lastA) < 0);
  const fus = data.followUps.filter((f) => f.practiceId === 'P6' && own.some((s) => s.id === f.sessionId))
    .sort((a, b) => (a.dueDay < b.dueDay ? -1 : 1));
  const followUp = fus.at(-1) ?? null;
  const followUpDue = followUp && followUp.status === 'due' && followUp.dueDay <= today ? followUp : null;
  const nextPart = followUpDue ? 'C' : lastA ? 'B' : 'A';
  return { lastA, lastB, prepared, followUp, followUpDue, nextPart };
}

/** Home shows "Rescripting prepared" for 14 days after Part A. */
export function preparedOnHome(data: Data, today: AppDay): { momentId: string; session: Session }[] {
  const out: { momentId: string; session: Session }[] = [];
  for (const m of data.moments.filter((x) => x.kind === 'old')) {
    const st = memoryP6(data, m.id, today);
    if (st.prepared && st.lastA && diffDays(st.lastA.day, today) < P6_PREPARED_DAYS) out.push({ momentId: m.id, session: st.lastA });
  }
  return out;
}

/** Follow-up due 7 days after the session; late when done after day 10. */
export function followUpFor(session: Session, practiceId: 'P4' | 'P5' | 'P6', id: string): FollowUp {
  return { id, sessionId: session.id, practiceId, momentId: session.momentId, dueDay: addDays(session.day, FOLLOWUP_DAYS), status: 'due', ratings: {} };
}
export function followUpDaysAfter(f: FollowUp, data: Data, doneAt: Date): number {
  const s = data.sessions.find((x) => x.id === f.sessionId);
  const base = s ? s.day : addDays(f.dueDay, -FOLLOWUP_DAYS);
  return diffDays(base, appDay(doneAt));
}
export const isLate = (daysAfter: number | undefined) => (daysAfter ?? 0) > LATE_AFTER;
