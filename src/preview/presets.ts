// Preview presets: ?mode=preview&preset=<name>#/route opens any screen in a chosen state (memory only, nothing saved).
import { emptyData, type Data, type Session, type CheckIn, type PracticeId, type Ratings, type Settings, type MeasureId } from '../engine/types';
import { addDays, appDay, atLocal } from '../engine/time';
import { ratingSets } from '../data/measures';
import { flashcards } from '../data/study';
import type { UiState } from '../state/store';

export { presetNames } from './presetNames';

function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
const clamp = (x: number) => Math.max(0, Math.min(10, Math.round(x)));

class B {
  d: Data = emptyData();
  r = rng(7);
  n = 0;
  constructor(public today: string) {}
  id(p: string) { return `${p}${++this.n}`; }
  iso(day: string, time = '12:00') { return atLocal(day, time).toISOString(); }
  moment(kind: 'recent' | 'old', title: string, extra: object = {}, focus = false, day = addDays(this.today, -40)) {
    const id = this.id('m');
    this.d.moments.push({ id, kind, title, status: 'active', createdAt: this.iso(day, '09:00'), updatedAt: this.iso(day, '09:00'), ...extra } as any);
    if (focus) this.d.focusEvents.push({ id: this.id('f'), at: this.iso(day, '09:01'), day, fromMomentId: null, toMomentId: id });
    return id;
  }
  checkin(day: string, sting: number, replay: number, urge: number, momentId: string | null, tags: string[] = []) {
    const c: CheckIn = { id: this.id('c'), day, at: this.iso(day, '08:30'), momentId, ratings: { sting: clamp(sting), replay: clamp(replay), urge_hide: clamp(urge) }, tags };
    this.d.checkins.push(c);
  }
  session(p: PracticeId, day: string, start: number, drop: number, momentId: string | null, extra: Partial<Session> = {}) {
    const set = ratingSets[p];
    const before: Ratings = {}, after: Ratings = {};
    const val = (m: MeasureId, base: number) => clamp(m === 'steadiness' || m === 'next_step' ? 10 - base + this.r() * 2 : base + this.r() * 2 - 1);
    for (const m of set.before) before[m] = val(m, start);
    for (const m of set.after) after[m] = m === 'next_step' ? clamp(5 + drop + this.r() * 2) : clamp((before[m] as number ?? val(m, start)) + ((m === 'steadiness') ? drop * 0.7 : -drop) + (this.r() - 0.5) * 2);
    const s: Session = { id: this.id('s'), practiceId: p, door: 'menu', momentId, day, startedAt: this.iso(day, '19:00'), finishedAt: this.iso(day, '19:15'),
      status: 'finished', before, after, fields: {}, tags: [], durationMin: 15, ...extra };
    this.d.sessions.push(s);
    return s;
  }
}

function example(today: string, withComparison = true) {
  const b = new B(today);
  const dinner = b.moment('recent', 'the dinner on Friday', { recent: { date: addDays(today, -41), whoLaughed: 'a_few', relationship: 'friend', valueTargeted: 'competence' } }, true);
  b.moment('recent', 'team meeting, the accent joke', { recent: { date: addDays(today, -20), whoLaughed: 'many', relationship: 'colleague' } });
  const old = b.moment('old', 'reading aloud in class', { old: { picture: 'my red face at the front of the class', ageThen: 12, beliefSentence: 'I am odd and people will laugh at me' } });
  const tagsPool = ['work', 'friends', 'slept badly', 'audience', 'stressful day'];
  for (let i = 39; i >= 0; i--) {
    const day = addDays(today, -i);
    if (i === 17 || i === 25 || i === 31) continue;
    const trend = 6.2 - (39 - i) * 0.07;
    b.checkin(day, trend + (b.r() - 0.5) * 2.4, trend - 0.8 + (b.r() - 0.5) * 2, trend - 1 + (b.r() - 0.5) * 2, dinner, b.r() < 0.3 ? [tagsPool[Math.floor(b.r() * 5)]] : []);
  }
  const p = (pid: PracticeId, days: number[], start: number, drop: number, extra: Partial<Session> = {}) =>
    days.map((i) => b.session(pid, addDays(today, -i), start + (b.r() - 0.5), drop + (b.r() - 0.5) * 1.5, dinner, { tags: b.r() < 0.4 ? ['friends'] : [], ...extra }));
  // first practice on day 34 → 5 baseline days
  p('P8', [34, 30, 27, 22, 18, 12, 8, 5, 2], 6.5, 1.6, { door: 'happened' });
  p('P9', [34, 29, 23, 16, 9, 4, 1, 26], 6.3, 2.1, { door: 'happened' });
  p('P10', [28, 15, 6, 3], 6, 2.4);
  p('P12', [27, 14, 7], 4, 1.5);
  p('P11', [20, 10], 5, 1);
  if (withComparison) {
    const run = { id: 'run1', number: 1, firstPractice: 'P3' as const, startDay: addDays(today, -32), status: 'complete' as const, endedAt: b.iso(addDays(today, -18)), endReason: 'complete' as const };
    b.d.comparisonRuns.push(run);
    for (let k = 0; k < 14; k++) {
      const pid: PracticeId = k % 2 === 0 ? 'P3' : 'P2';
      const s = b.session(pid, addDays(run.startDay, k), 5.6, pid === 'P2' ? 1.3 : 1.6, dinner, { comparisonRunId: 'run1', comparisonIndex: Math.floor(k / 2) + 1, door: 'comparison' });
      if (k < 2) s.before.expectation = pid === 'P2' ? 5 : 6;
    }
  }
  const a = b.session('P6', addDays(today, -12), 0, 0, old, { part: 'A' });
  a.before = { belief: 8, image_distress: 7, expectation: 4 }; a.after = {};
  const bb = b.session('P6', addDays(today, -10), 0, 0, old, { part: 'B', recordingMode: 'text' });
  bb.before = { belief: 8, image_distress: 7 }; bb.after = { belief: 5, image_distress: 4 };
  b.d.followUps.push({ id: 'fu1', sessionId: bb.id, practiceId: 'P6', momentId: old, dueDay: addDays(today, -3), status: 'done', doneAt: b.iso(addDays(today, -3)), daysAfter: 7, ratings: { belief: 4, image_distress: 4 } });
  for (const d of [30, 14, 6]) b.d.imageLogs.push({ id: b.id('i'), at: b.iso(addDays(today, -d), '15:00'), day: addDays(today, -d), momentId: old, ratings: { image_distress: clamp(7 - (30 - d) / 8) }, tags: ['work'], whereNow: 'office' });
  b.session('P7', addDays(today, -9), 7, 3, dinner);
  b.d.avoided.push({ id: 'a1', label: 'Friday dinners with that group', kind: 'group', addedDay: addDays(today, -38) },
    { id: 'a2', label: 'speaking first in team meetings', kind: 'situation', addedDay: addDays(today, -19), offDay: addDays(today, -9) });
  b.d.journal.push({ id: 'j1', at: b.iso(addDays(today, -21)), kind: 'trust', title: 'Ana', text: 'Coffee with Ana. Easy, no need to explain.', tags: ['friends'] },
    { id: 'j2', at: b.iso(addDays(today, -6)), kind: 'free', text: 'The joke still comes back when I see the group chat, but less.', tags: [] });
  for (let w = 5; w >= 1; w--) {
    const ws = addDays(today, -7 * w - ((new Date(today).getUTCDay() + 6) % 7));
    b.d.lookbacks.push({ id: b.id('l'), weekStart: ws, status: 'done', doneAt: b.iso(addDays(ws, 6), '20:00'), ratings: { self_blame: clamp(7 - (5 - w) * 0.8) }, questionId: `LB${6 - w}`, answer: 'A little less replay.' });
  }
  b.d.notes.push({ id: 'n1', targetId: 'card:C1.3', text: 'Three of them laughed. That is the weight, not me over-reacting.', updatedAt: b.iso(addDays(today, -15)) });
  for (const f of flashcards.slice(0, 15)) b.d.flashcards.push({ cardId: f.id, step: 1, dueDay: addDays(today, f.id < 'F06' ? 0 : 4) });
  b.d.readState.push({ cardId: 'C1.1', firstOpenedAt: b.iso(addDays(today, -30)), scrollY: 0 }, { cardId: 'C1.3', firstOpenedAt: b.iso(addDays(today, -15)), scrollY: 0 });
  return b;
}

export interface Preset { data: Data; settings: Partial<Settings>; now: Date | null; ui?: Partial<UiState> }

export function loadPreset(name: string): Preset {
  const now = new Date();
  const today = appDay(now);
  const settings: Partial<Settings> = { onboarded: true, lastExportAt: now.toISOString() };
  const b = new B(today);
  switch (name) {
    case 'example': case 'comparison-done': return { data: example(today).d, settings, now: null };
    case 'day3': {
      const m = b.moment('recent', 'the dinner on Friday', {}, true, addDays(today, -3));
      for (let i = 2; i >= 0; i--) b.checkin(addDays(today, -i), 6, 5, 4, m);
      return { data: b.d, settings, now: null };
    }
    case 'comparison-day6': {
      const m = b.moment('recent', 'the dinner on Friday', {}, true);
      for (let i = 9; i >= 0; i--) b.checkin(addDays(today, -i), 5, 4, 4, m);
      b.d.comparisonRuns.push({ id: 'run1', number: 1, firstPractice: 'P3', startDay: addDays(today, -5), status: 'running' });
      for (let k = 0; k < 5; k++) b.session(k % 2 ? 'P2' : 'P3', addDays(today, -5 + k), 5.5, 1.4, m, { comparisonRunId: 'run1', comparisonIndex: Math.floor(k / 2) + 1, door: 'comparison' });
      return { data: b.d, settings, now: null };
    }
    case 'p6-prepared': case 'p6-followup-due': {
      const old = b.moment('old', 'reading aloud in class', { old: { picture: 'my red face', ageThen: 12, beliefSentence: 'I am odd and people will laugh at me' } }, true);
      const a = b.session('P6', addDays(today, name === 'p6-prepared' ? -1 : -9), 0, 0, old, { part: 'A' });
      a.before = { belief: 8, image_distress: 7 }; a.after = {};
      if (name === 'p6-followup-due') {
        const s = b.session('P6', addDays(today, -7), 0, 0, old, { part: 'B' });
        s.before = { belief: 8, image_distress: 7 }; s.after = { belief: 5, image_distress: 4 };
        b.d.followUps.push({ id: 'fu1', sessionId: s.id, practiceId: 'P6', momentId: old, dueDay: today, status: 'due', ratings: {} });
      }
      return { data: b.d, settings, now: null };
    }
    case 'trend-up': {
      const m = b.moment('recent', 'team meeting', {}, true);
      for (let i = 13; i >= 0; i--) b.checkin(addDays(today, -i), i >= 7 ? 3 : 5, 3, i >= 7 ? 2 : 4, m);
      return { data: b.d, settings, now: null };
    }
    case 'lookback-due': {
      const m = b.moment('recent', 'the dinner on Friday', {}, true);
      for (let i = 12; i >= 0; i--) b.checkin(addDays(today, -i), 5, 4, 4, m);
      b.session('P9', addDays(today, -8), 6, 2, m);
      return { data: b.d, settings, now: null };
    }
    case 'backup-due': {
      const m = b.moment('recent', 'the dinner on Friday', {}, true);
      for (let i = 6; i >= 1; i--) b.checkin(addDays(today, -i), 5, 4, 4, m);
      return { data: b.d, settings: { onboarded: true }, now: null };
    }
    default: return { data: emptyData(), settings: { onboarded: true }, now: null };
  }
}
