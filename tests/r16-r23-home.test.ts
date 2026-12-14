import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sweepLookbacks, lookbackWeek, includesMonthly, dueLookback } from '../src/engine/lookbacks';
import { suggestionFor } from '../src/engine/suggestion';
import { ownTrend, trendFor } from '../src/engine/trend';
import { backupDue } from '../src/engine/reminders';
import { offeredCard, continueItem, togglePathTick } from '../src/engine/study';
import { addAllCards, addChapterCards, answer, dueCards, STEPS } from '../src/engine/flashcards';
import { startRun } from '../src/engine/comparison';
import { addDays } from '../src/engine/time';
import { World, at, session, checkin } from './helpers';

test('R16: the look-back appears from Sunday (or the first opening after), then is missed when the next Sunday comes', () => {
  assert.equal(lookbackWeek('2026-12-12'), '2026-11-30'); // Saturday → last week
  assert.equal(lookbackWeek('2026-12-13'), '2026-12-07'); // Sunday → this week
  const w = new World();
  w.apply([{ put: 'checkins', rec: checkin('2026-12-08', 5) }]);
  w.apply(sweepLookbacks(w.data, '2026-12-12'));
  assert.equal(w.data.lookbacks.length, 0, 'no look-back for weeks before any use');
  w.apply(sweepLookbacks(w.data, '2026-12-13'));
  assert.equal(dueLookback(w.data)?.weekStart, '2026-12-07');
  assert.equal(dueLookback(w.data)?.questionId, 'LB1');
  w.apply(sweepLookbacks(w.data, '2026-12-15'));
  assert.equal(w.data.lookbacks.length, 1, 'stays on Home until done');
  w.apply(sweepLookbacks(w.data, '2026-12-20'));
  assert.equal(w.data.lookbacks.find((l) => l.weekStart === '2026-12-07')?.status, 'missed');
  assert.equal(dueLookback(w.data)?.questionId, 'LB2', 'questions in turn');
});

test('R16: the first look-back finished in a month carries the monthly section', () => {
  const w = new World();
  const lb1 = { id: 'l1', weekStart: '2026-11-30', status: 'done' as const, doneAt: '2026-12-06T10:00:00.000Z', ratings: {}, questionId: 'LB1' };
  const lb2 = { id: 'l2', weekStart: '2026-12-07', status: 'due' as const, ratings: {}, questionId: 'LB2' };
  w.apply([{ put: 'lookbacks', rec: lb1 }, { put: 'lookbacks', rec: lb2 }]);
  assert.equal(includesMonthly(w.data, lb1, '2026-12-13'), true);
  assert.equal(includesMonthly(w.data, lb2, '2026-12-13'), false);
  assert.equal(includesMonthly(w.data, lb2, '2027-01-03'), true);
});

test('R17: suggestion order — comparison, reconnect, near 7, untried, reading path', () => {
  const w = new World();
  assert.deepEqual(suggestionFor(w.data, '2026-12-09'), { key: 'suggest.untried', practice: 'P9' });
  for (let i = 0; i < 5; i++) w.apply([{ put: 'sessions', rec: session('P3', addDays('2026-12-01', i), {}, {}) }]);
  assert.deepEqual(suggestionFor(w.data, '2026-12-09'), { key: 'suggest.near7', practice: 'P3', n: 5 });
  for (let i = 0; i < 7; i++) w.apply([{ put: 'checkins', rec: checkin(addDays('2026-12-03', i), 2) }]);
  assert.deepEqual(suggestionFor(w.data, '2026-12-09'), { key: 'suggest.reconnect' });
  w.apply(startRun(w.data, 'P3', '2026-12-09', at('2026-12-09')).changes);
  assert.deepEqual(suggestionFor(w.data, '2026-12-09'), { key: 'suggest.comparison', practice: 'P3', n: 0 });
});

test('R17: reading path comes last, after every practice was tried', () => {
  const w = new World();
  const ps = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'] as const;
  ps.forEach((p, i) => w.apply([{ put: 'sessions', rec: session(p, addDays('2026-10-01', i * 3), {}, {}) }]));
  for (let i = 0; i < 6; i++) w.apply([{ put: 'sessions', rec: session('P2', addDays('2026-11-01', i), {}, {}) }]);
  assert.equal(suggestionFor(w.data, '2026-12-09')?.key, 'suggest.reading');
});

test('R18: the trend line needs ≥ 5 values in each 7-day window and a rise of ≥ 1.5', () => {
  const w = new World();
  const today = '2026-12-14';
  for (let i = 0; i < 7; i++) w.apply([{ put: 'checkins', rec: checkin(addDays(today, -13 + i), 3, 2) }]);
  for (let i = 0; i < 7; i++) w.apply([{ put: 'checkins', rec: checkin(addDays(today, -6 + i), 5, 3) }]);
  const t = ownTrend(w.data, today);
  assert.equal(t.items.length, 1);
  assert.deepEqual([t.items[0].measure, t.items[0].b, t.items[0].a], ['sting', 3, 5]);
  const thin = new World();
  for (let i = 0; i < 4; i++) thin.apply([{ put: 'checkins', rec: checkin(addDays(today, -13 + i), 1) }]);
  for (let i = 0; i < 7; i++) thin.apply([{ put: 'checkins', rec: checkin(addDays(today, -6 + i), 8) }]);
  assert.equal(trendFor(thin.data, 'sting', today), null, 'not with 4 values in a window');
});

test('R19: flashcards — steps 1, 3, 7, 14, 30; Again resets; chapter cards join when the chapter is opened', () => {
  const w = new World();
  w.apply(addChapterCards(w.data, 'Ch1', '2026-12-01'));
  assert.equal(w.data.flashcards.length, 15);
  assert.equal(dueCards(w.data, '2026-12-01').length, 15, 'new cards are due the day they are added');
  let f = w.data.flashcards[0];
  const days: string[] = [];
  let today = '2026-12-01';
  for (let i = 0; i < 6; i++) { f = answer(f, true, today, at(today)); days.push(f.dueDay); today = f.dueDay; }
  assert.deepEqual(days, ['2026-12-02', '2026-12-05', '2026-12-12', '2026-12-26', '2027-01-25', '2027-02-24']);
  f = answer(f, false, today, at(today));
  assert.equal(f.step, 0);
  assert.equal(f.dueDay, addDays(today, 1));
  w.apply(addAllCards(w.data, '2026-12-02'));
  assert.equal(w.data.flashcards.length, 44);
  assert.deepEqual(STEPS, [1, 3, 7, 14, 30]);
});

test('R20: backup reminder after 5 active days with no export, then 21 days after an export', () => {
  const w = new World();
  for (let i = 0; i < 4; i++) w.apply([{ put: 'checkins', rec: checkin(addDays('2026-12-01', i), 3) }]);
  assert.equal(backupDue(w.data, undefined, '2026-12-09'), null);
  w.apply([{ put: 'checkins', rec: checkin('2026-12-06', 3) }]);
  assert.equal(backupDue(w.data, undefined, '2026-12-09'), 'first');
  const exported = at('2026-12-09').toISOString();
  assert.equal(backupDue(w.data, exported, '2026-12-29'), null);
  assert.equal(backupDue(w.data, exported, '2026-12-30'), 'again');
});

test('R21: the first not-yet-opened card of the practice list is offered', () => {
  const w = new World();
  assert.equal(offeredCard(w.data, 'P9'), 'M1');
  w.apply([{ put: 'readState', rec: { cardId: 'M1', firstOpenedAt: 'x', scrollY: 0 } }]);
  assert.equal(offeredCard(w.data, 'P9'), 'C2.2');
  w.apply(['C2.2', 'C1.1'].map((c) => ({ put: 'readState' as const, rec: { cardId: c, firstOpenedAt: 'x', scrollY: 0 } })));
  assert.equal(offeredCard(w.data, 'P9'), null);
});

test('R22: Continue shows the open session, else the last card opened in the last 7 days', () => {
  const w = new World();
  const now = at('2026-12-09');
  w.apply([{ put: 'readState', rec: { cardId: 'C1.3', firstOpenedAt: at('2026-12-05').toISOString(), scrollY: 420 } }]);
  assert.deepEqual(continueItem(w.data, now), { kind: 'card', cardId: 'C1.3', scrollY: 420 });
  assert.equal(continueItem(w.data, at('2026-12-13')), null);
  w.apply([{ put: 'sessions', rec: session('P2', '2026-12-09', {}, {}, { status: 'open', startedAt: at('2026-12-09', '08:00').toISOString() }) }]);
  assert.equal(continueItem(w.data, now)?.kind, 'session');
});

test('R23: reading path ticks are manual and can be undone', () => {
  const w = new World();
  w.apply(togglePathTick(w.data, 'RP03', at('2026-12-09')));
  assert.equal(w.data.pathTicks.length, 1);
  w.apply(togglePathTick(w.data, 'RP03', at('2026-12-09')));
  assert.equal(w.data.pathTicks.length, 0);
});
