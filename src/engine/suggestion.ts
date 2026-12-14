// R17: the suggestion line. Chosen at the first opening of each app day; the first rule that applies wins.
import type { AppDay, Data, PracticeId } from './types';
import { activeRun, comparisonDoneToday, duePractice, runCounts } from './comparison';
import { finishedCount } from './sessions';
import { practiceIds, untriedOrder } from '../data/practices';
import { readingPath } from '../data/study';
import { isNum } from './stats';

export type Suggestion =
  | { key: 'suggest.comparison'; practice: PracticeId; n: number }
  | { key: 'suggest.reconnect' }
  | { key: 'suggest.near7'; practice: PracticeId; n: number }
  | { key: 'suggest.untried'; practice: PracticeId }
  | { key: 'suggest.reading'; itemId: string; title: string }
  | null;

export function suggestionFor(data: Data, today: AppDay): Suggestion {
  const run = activeRun(data, today);
  if (run && !comparisonDoneToday(data, today)) {
    const due = duePractice(data, run);
    if (due) return { key: 'suggest.comparison', practice: due, n: runCounts(data, run)[due] };
  }
  const recent = data.checkins.filter((c) => c.day <= today && isNum(c.ratings.sting)).sort((a, b) => (a.day < b.day ? 1 : -1)).slice(0, 7);
  if (recent.length === 7 && recent.every((c) => (c.ratings.sting as number) < 3)) {
    const from = recent[6].day;
    if (!data.sessions.some((s) => s.practiceId === 'P13' && s.day >= from && s.day <= today)) return { key: 'suggest.reconnect' };
  }
  const near = practiceIds.map((p) => ({ p, n: finishedCount(data, p) })).filter((x) => x.n >= 4 && x.n <= 6);
  if (near.length) {
    const best = near.sort((a, b) => b.n - a.n || Number(a.p.slice(1)) - Number(b.p.slice(1)))[0];
    return { key: 'suggest.near7', practice: best.p, n: best.n };
  }
  const tried = new Set(data.sessions.map((s) => s.practiceId));
  const untried = untriedOrder.find((p) => !tried.has(p));
  if (untried) return { key: 'suggest.untried', practice: untried };
  const ticked = new Set(data.pathTicks.map((t) => t.itemId));
  const next = readingPath.find((r) => !ticked.has(r.id));
  if (next) return { key: 'suggest.reading', itemId: next.id, title: next.read };
  return null;
}
