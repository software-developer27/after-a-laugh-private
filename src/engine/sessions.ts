// R5 sessions, R6 after rating, R7 expectation, R8 door "Something happened", R15 two-part practices.
import type { AppDay, Data, Door, MeasureId, PracticeId, Ratings, Session, JournalEntry, AvoidedItem } from './types';
import { appDay, uid } from './time';
import { put, type Change } from './changes';
import { ratingSets, p8InDoorAfter, primaryMeasure } from '../data/measures';
import { classify, onComparisonFinish, type Classification } from './comparison';
import { p1ForNewSession, onP1Finish } from './p1';
import { followUpFor, memoryP6 } from './p6';
import { isNum } from './stats';

export const OPEN_HOURS = 48;
export const WAITING_DAYS = 14;
export const TWO_PART: PracticeId[] = ['P7', 'P13'];

export interface StartInput {
  practiceId: PracticeId; door: Door; momentId: string | null; part?: Session['part'];
  before?: Ratings; linkedSessionId?: string; fields?: Session['fields'];
  /** answer to the comparison question (when classify() said 'ask') */
  countForComparison?: boolean;
}

export interface StartResult { session: Session; changes: Change[]; comparison: Classification }

export function startSession(data: Data, input: StartInput, now: Date): StartResult {
  const day = appDay(now);
  const changes: Change[] = [];
  const s: Session = {
    id: uid('s'), practiceId: input.practiceId, door: input.door, momentId: input.momentId, day,
    startedAt: now.toISOString(), status: 'open', before: { ...(input.before ?? {}) }, after: {},
    fields: { ...(input.fields ?? {}) }, tags: [],
  };
  if (input.part) s.part = input.part;
  if (input.linkedSessionId) s.linkedSessionId = input.linkedSessionId;
  if (TWO_PART.includes(input.practiceId) && !s.part) s.part = '1';
  if (input.practiceId === 'P1') {
    const p = p1ForNewSession(data, day);
    s.p1RunId = p.runId; s.p1Day = p.day; changes.push(...p.changes);
  }
  if (input.practiceId === 'P6' && s.part === 'B' && s.momentId) {
    // Part B's before values are the ratings from the memory's Part A.
    const st = memoryP6(data, s.momentId, day);
    if (st.lastA) s.before = { ...pick(st.lastA.before, ['belief', 'image_distress']), ...s.before };
  }
  const comparison = classify(data, input.practiceId, day);
  if (comparison?.kind === 'auto' || (comparison?.kind === 'ask' && input.countForComparison)) {
    s.comparisonRunId = comparison.run.id;
  }
  changes.push(put('sessions', s));
  return { session: s, changes, comparison };
}

function pick(r: Ratings, ms: MeasureId[]): Ratings {
  const out: Ratings = {};
  for (const m of ms) if (r[m] !== undefined) out[m] = r[m];
  return out;
}

/** R7: expectation on the first session of each practice ever, and on the first of each practice in each comparison run. */
export function needsExpectation(data: Data, s: Session): boolean {
  if (s.practiceId === 'P6' && s.part === 'B') return false;
  if (TWO_PART.includes(s.practiceId) && s.part === '2') return false;
  const others = data.sessions.filter((x) => x.id !== s.id && x.practiceId === s.practiceId && x.before.expectation !== undefined);
  if (others.length === 0) return true;
  if (s.comparisonRunId) return !others.some((x) => x.comparisonRunId === s.comparisonRunId);
  return false;
}

/** Measures for the before screen (already-known values are not asked again; R8 step 6). */
export function beforeToAsk(data: Data, s: Session): MeasureId[] {
  let base: MeasureId[] = ratingSets[s.practiceId].before;
  if (s.practiceId === 'P6') base = [];
  if (TWO_PART.includes(s.practiceId) && s.part === '2') base = [];
  const out = base.filter((m) => s.before[m] === undefined);
  if (needsExpectation(data, s) && s.before.expectation === undefined) out.push('expectation');
  return out.slice(0, 4);
}

/** Measures for the after screen. */
export function afterToAsk(s: Session): MeasureId[] {
  if (s.practiceId === 'P8' && s.door === 'happened') return p8InDoorAfter;
  if (s.practiceId === 'P6') return s.part === 'B' ? ratingSets.P6.after : [];
  if (TWO_PART.includes(s.practiceId) && s.part !== '2') return [];
  return ratingSets[s.practiceId].after;
}

/** R8 step 6: the chosen practice reuses Sting and Steadiness from P8 (or from the door's first rating). */
export function door1Before(practiceId: PracticeId, known: Ratings): Ratings {
  const out: Ratings = {};
  for (const m of ratingSets[practiceId].before) if (known[m] !== undefined) out[m] = known[m];
  return out;
}

/** R6: "Skip all" saves skips for every after measure. */
export function skipAll(ms: MeasureId[]): Ratings {
  return Object.fromEntries(ms.map((m) => [m, 'skip'])) as Ratings;
}

export interface FinishExtras {
  avoidedAdd?: { label: string; kind: AvoidedItem['kind'] };
  trustNote?: string;
}

/** Part 1 of P7/P13 is done: the session waits up to 14 days for Part 2. */
export function finishPart1(s: Session, now: Date): Change[] {
  return [put('sessions', { ...s, status: 'waiting', part: '1', waitingSince: now.toISOString(), updatedAt: now.toISOString() })];
}
export function resumePart2(s: Session, now: Date): Change[] {
  return [put('sessions', { ...s, status: 'open', part: '2', updatedAt: now.toISOString() })];
}

/** Finish a session and apply its side effects. */
export function finishSession(data: Data, s0: Session, now: Date, extras: FinishExtras = {}): Change[] {
  const iso = now.toISOString();
  const minutes = Math.max(0, Math.min(240, Math.round((now.getTime() - new Date(s0.startedAt).getTime()) / 60000)));
  let s: Session = { ...s0, status: 'finished', finishedAt: iso, updatedAt: iso, durationMin: s0.durationMin ?? minutes };
  const changes: Change[] = [];
  const day = appDay(now);
  const journal = (kind: JournalEntry['kind'], title: string, text: string) =>
    changes.push(put('journal', { id: uid('j'), at: iso, kind, title, text, tags: [], momentId: s.momentId ?? undefined, sessionId: s.id }));

  if (s.practiceId === 'P10') {
    const keep = s.fields['P10.s1.keep'] === true;
    const text = String(s.fields['P10.s1'] ?? '');
    if (keep && text.trim()) journal('anger_page', 'Anger page', text);
    if (!keep) { const f = { ...s.fields }; delete f['P10.s1']; s = { ...s, fields: f }; }
  }
  if (s.practiceId === 'P11') {
    const list = (id: string) => (Array.isArray(s.fields[id]) ? (s.fields[id] as string[]) : String(s.fields[id] ?? '').split('\n')).filter(Boolean);
    const text = [
      'What it took:', ...list('P11.s1').map((x) => `- ${x}`), '', String(s.fields['P11.s2'] ?? ''), '',
      'What remains:', ...list('P11.s3').map((x) => `- ${x}`), '', `Letting go of: ${s.fields['P11.s4'] ?? ''}`,
    ].join('\n');
    journal('what_it_took', 'What it took', text);
  }
  if (s.practiceId === 'P13' && s.fields['P13.s2b'] === true && extras.trustNote?.trim()) journal('trust', 'Reconnection step', extras.trustNote);
  if (s.practiceId === 'P9' && s.fields['P9.s6b'] === true && extras.avoidedAdd?.label.trim()) {
    changes.push(put('avoided', { id: uid('a'), label: extras.avoidedAdd.label.trim(), kind: extras.avoidedAdd.kind, addedDay: day, momentId: s.momentId ?? undefined }));
  }
  if (s.practiceId === 'P7' && s.fields['P7.s5b'] === true) {
    const item = data.avoided.find((a) => a.id === s.fields['P7.s1.avoidedId']);
    if (item && !item.offDay) changes.push(put('avoided', { ...item, offDay: day, updatedAt: iso }));
  }
  if (s.practiceId === 'P6' && s.part === 'A' && s.momentId) changes.push(...saveBelief(data, s, now));
  if (s.practiceId === 'P4' || s.practiceId === 'P5') changes.push(put('followUps', followUpFor(s, s.practiceId, uid('u'))));
  if (s.practiceId === 'P6' && s.part === 'B') changes.push(put('followUps', followUpFor(s, 'P6', uid('u'))));
  if (s.practiceId === 'P1' && s.p1RunId && s.p1Day) changes.push(...onP1Finish(data, s.p1RunId, s.p1Day));

  changes.push(put('sessions', s));
  if (s.comparisonRunId) {
    const withThis = { ...data, sessions: [...data.sessions.filter((x) => x.id !== s.id), s] };
    changes.push(...onComparisonFinish(withThis, s, now));
  }
  return changes;
}

/** P6 Part A: the belief sentence and age are saved to the memory. */
export function saveBelief(data: Data, s: Session, now: Date): Change[] {
  const m = data.moments.find((x) => x.id === s.momentId);
  const belief = String(s.fields['P6.a2.4'] ?? '').trim();
  const age = Number(s.fields['P6.a2.2.age']);
  if (!m || (!belief && !age)) return [];
  const old = { picture: m.old?.picture ?? m.title, ...m.old };
  if (belief) old.beliefSentence = belief;
  if (age && !old.ageThen) old.ageThen = age;
  return [put('moments', { ...m, kind: 'old', old, updatedAt: now.toISOString() })];
}

/** R5 and R15: open sessions become unfinished after 48 h; waiting sessions close as not logged after 14 days. */
export function sweepSessions(data: Data, now: Date): Change[] {
  const t = now.getTime();
  const out: Change[] = [];
  for (const s of data.sessions) {
    const since = new Date(s.updatedAt && s.status === 'open' && s.part === '2' ? s.updatedAt : s.startedAt).getTime();
    if (s.status === 'open' && t - since > OPEN_HOURS * 3600_000) out.push(put('sessions', { ...s, status: 'unfinished' }));
    if (s.status === 'waiting' && t - new Date(s.waitingSince ?? s.startedAt).getTime() > WAITING_DAYS * 86400_000) {
      out.push(put('sessions', { ...s, status: 'not_logged' }));
    }
  }
  return out;
}

export function openSessionOnHome(data: Data, now: Date): Session | null {
  const open = data.sessions.filter((s) => s.status === 'open' && now.getTime() - new Date(s.startedAt).getTime() <= OPEN_HOURS * 3600_000)
    .sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));
  return open[0] ?? null;
}

export function finishedCount(data: Data, p: PracticeId): number {
  return data.sessions.filter((s) => s.practiceId === p && s.status === 'finished').length;
}

/** Result line: the primary measure, or the next measure in the set if the primary was skipped. */
export function resultMeasure(s: Session): { measure: MeasureId; before: number; after: number } | null {
  const order = [primaryMeasure[s.practiceId], ...ratingSets[s.practiceId].after, ...ratingSets[s.practiceId].before];
  for (const m of order) {
    const b = s.before[m], a = s.after[m];
    if (isNum(b) && isNum(a)) return { measure: m, before: b, after: a };
  }
  return null;
}

export function sessionsForDay(data: Data, day: AppDay) { return data.sessions.filter((s) => s.day === day); }
