// R11: P1 runs of up to 16 sessions.
import type { AppDay, Data, P1Run } from './types';
import { uid } from './time';
import { put, type Change } from './changes';

export const P1_DAYS = 16;
export function currentP1Run(data: Data): P1Run | null {
  return data.p1Runs.find((r) => r.status === 'running') ?? null;
}
export function p1NextDay(data: Data): number {
  const r = currentP1Run(data);
  return r ? r.lastDay + 1 : 1;
}
export function p1DoneToday(data: Data, today: AppDay): number | null {
  const r = currentP1Run(data);
  if (!r) return null;
  const s = data.sessions.find((x) => x.practiceId === 'P1' && x.p1RunId === r.id && x.status === 'finished' && x.day === today);
  return s?.p1Day ?? null;
}
/** Run and day for a new P1 session (creates a run when none is running). */
export function p1ForNewSession(data: Data, today: AppDay): { runId: string; day: number; changes: Change[] } {
  const r = currentP1Run(data);
  if (r) return { runId: r.id, day: r.lastDay + 1, changes: [] };
  const run: P1Run = { id: uid('p1'), startDay: today, status: 'running', lastDay: 0 };
  return { runId: run.id, day: 1, changes: [put('p1Runs', run)] };
}
export function onP1Finish(data: Data, runId: string, day: number): Change[] {
  const r = data.p1Runs.find((x) => x.id === runId);
  if (!r) return [];
  const lastDay = Math.max(r.lastDay, day);
  return [put('p1Runs', { ...r, lastDay, status: lastDay >= P1_DAYS ? 'ended' : r.status })];
}
export function endP1Run(data: Data): Change[] {
  const r = currentP1Run(data);
  return r ? [put('p1Runs', { ...r, status: 'ended' })] : [];
}
/** Which content card a P1 day uses. */
export function p1Part(day: number): 'd1' | 'd2' | 'd3' { return day <= 1 ? 'd1' : day === 2 ? 'd2' : 'd3'; }
