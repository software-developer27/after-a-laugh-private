import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startSession, finishSession, beforeToAsk, afterToAsk } from '../src/engine/sessions';
import { p1NextDay, p1DoneToday, endP1Run, p1Part, currentP1Run } from '../src/engine/p1';
import { memoryP6, preparedOnHome, p3Count, followUpDaysAfter, isLate } from '../src/engine/p6';
import { dueFollowUps } from '../src/engine/reminders';
import { createMoment } from '../src/engine/moments';
import { addDays } from '../src/engine/time';
import { World, at, session } from './helpers';

test('R11: P1 day advances with each finished session; ends after day 16', () => {
  const w = new World();
  for (let i = 0; i < 16; i++) {
    const day = addDays('2026-12-01', i);
    const r = startSession(w.data, { practiceId: 'P1', door: 'menu', momentId: null }, at(day));
    assert.equal(r.session.p1Day, i + 1);
    w.apply(r.changes);
    w.apply(finishSession(w.data, r.session, at(day, '12:30')));
    if (i === 0) assert.equal(p1DoneToday(w.data, day), 1, 'Day 1 done today');
  }
  assert.equal(currentP1Run(w.data), null);
  assert.equal(p1NextDay(w.data), 1, 'a new run starts at day 1');
  assert.equal(p1Part(1), 'd1'); assert.equal(p1Part(2), 'd2'); assert.equal(p1Part(9), 'd3');
});

test('R11: "Do day k+1 now anyway" and "End run"', () => {
  const w = new World();
  const r1 = startSession(w.data, { practiceId: 'P1', door: 'menu', momentId: null }, at('2026-12-01')); w.apply(r1.changes);
  w.apply(finishSession(w.data, r1.session, at('2026-12-01', '12:30')));
  const r2 = startSession(w.data, { practiceId: 'P1', door: 'menu', momentId: null }, at('2026-12-01', '18:00'));
  assert.equal(r2.session.p1Day, 2);
  w.apply(endP1Run(w.data));
  assert.equal(p1NextDay(w.data), 1);
});

test('R12: P6 parts A → B → C, prepared on Home for 14 days, soft prerequisite count', () => {
  const w = new World();
  const m = createMoment(w.data, { kind: 'old', title: 'canteen', old: { picture: 'blushing' } }, at('2026-12-01')); w.apply(m.changes);
  const id = m.moment.id;
  assert.equal(memoryP6(w.data, id, '2026-12-01').nextPart, 'A');
  assert.equal(p3Count(w.data), 0);
  const a = startSession(w.data, { practiceId: 'P6', part: 'A', door: 'menu', momentId: id }, at('2026-12-01'));
  w.apply(a.changes);
  assert.deepEqual(beforeToAsk(w.data, a.session), ['expectation'], 'Part A rates belief inside the steps');
  w.apply(finishSession(w.data, { ...a.session, before: { belief: 8, image_distress: 7 }, fields: { 'P6.a2.4': 'I am odd', 'P6.a2.2.age': 16 } }, at('2026-12-01', '13:00')));
  assert.equal(w.data.moments[0].old?.beliefSentence, 'I am odd', 'belief saved to the memory');
  assert.equal(w.data.moments[0].old?.ageThen, 16);
  assert.equal(memoryP6(w.data, id, '2026-12-02').nextPart, 'B');
  assert.equal(preparedOnHome(w.data, '2026-12-14').length, 1);
  assert.equal(preparedOnHome(w.data, '2026-12-15').length, 0, 'after 14 days it is reached from the memory page');
  const b = startSession(w.data, { practiceId: 'P6', part: 'B', door: 'menu', momentId: id }, at('2026-12-03'));
  assert.deepEqual(b.session.before, { belief: 8, image_distress: 7 });
  assert.deepEqual(afterToAsk(b.session), ['belief', 'image_distress']);
  w.apply(b.changes);
  w.apply(finishSession(w.data, { ...b.session, after: { belief: 4, image_distress: 3 } }, at('2026-12-03', '14:00')));
  const fu = w.data.followUps[0];
  assert.equal(fu.dueDay, '2026-12-10');
  assert.equal(memoryP6(w.data, id, '2026-12-09').nextPart, 'B');
  assert.equal(memoryP6(w.data, id, '2026-12-10').nextPart, 'C');
  assert.equal(followUpDaysAfter(fu, w.data, at('2026-12-15')), 12);
  assert.equal(isLate(12), true, 'done on day 12 is late');
  assert.equal(isLate(10), false);
});

test('R14: P4/P5 follow-ups due 7 days after, shown until done or skipped, late after day 10', () => {
  const w = new World();
  w.apply(finishSession(w.data, session('P5', '2026-12-01', {}, {}, { status: 'open' }), at('2026-12-01', '13:00')));
  assert.equal(dueFollowUps(w.data, '2026-12-07').length, 0);
  assert.equal(dueFollowUps(w.data, '2026-12-08').length, 1);
  assert.equal(dueFollowUps(w.data, '2026-12-30').length, 1);
  w.apply([{ put: 'followUps', rec: { ...w.data.followUps[0], status: 'skipped' } }]);
  assert.equal(dueFollowUps(w.data, '2026-12-30').length, 0);
});
