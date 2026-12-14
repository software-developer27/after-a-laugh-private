// R16: weekly look-back.
import type { AppDay, Data, LookBack } from './types';
import { addDays, monthOf, weekStart, weekdayIndex, uid } from './time';
import { put, type Change } from './changes';

export const QUESTIONS = ['LB1', 'LB2', 'LB3', 'LB4', 'LB5', 'LB6', 'LB7', 'LB8'];

/** The week whose look-back is current: this week from Sunday 04:00, otherwise last week. */
export function lookbackWeek(today: AppDay): AppDay {
  const ws = weekStart(today);
  return weekdayIndex(today) === 6 ? ws : addDays(ws, -7);
}

function firstActivityDay(data: Data): AppDay | null {
  const days = [...data.checkins.map((c) => c.day), ...data.sessions.map((s) => s.day), ...data.imageLogs.map((i) => i.day)];
  return days.length ? days.sort()[0] : null;
}

/** Creates the current look-back when due; marks older due ones as missed. */
export function sweepLookbacks(data: Data, today: AppDay): Change[] {
  const out: Change[] = [];
  const target = lookbackWeek(today);
  for (const lb of data.lookbacks) if (lb.status === 'due' && lb.weekStart < target) out.push(put('lookbacks', { ...lb, status: 'missed' }));
  const first = firstActivityDay(data);
  if (first && first <= addDays(target, 6) && !data.lookbacks.some((l) => l.weekStart === target)) {
    const n = data.lookbacks.filter((l) => l.weekStart < target).length;
    const lb: LookBack = { id: uid('l'), weekStart: target, status: 'due', ratings: {}, questionId: QUESTIONS[n % QUESTIONS.length] };
    out.push(put('lookbacks', lb));
  }
  return out;
}

export function dueLookback(data: Data): LookBack | null {
  return data.lookbacks.find((l) => l.status === 'due') ?? null;
}

/** The first look-back finished in each calendar month adds the monthly section. */
export function includesMonthly(data: Data, lb: LookBack, today: AppDay): boolean {
  if (lb.status === 'done' && lb.doneAt) {
    const m = lb.doneAt.slice(0, 7);
    return !data.lookbacks.some((o) => o.id !== lb.id && o.status === 'done' && o.doneAt && o.doneAt.slice(0, 7) === m && o.doneAt < lb.doneAt!);
  }
  const m = monthOf(today);
  return !data.lookbacks.some((o) => o.id !== lb.id && o.status === 'done' && o.doneAt?.slice(0, 7) === m);
}
