import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saveCheckin, checkinFor, canAddPast, baselineDays } from '../src/engine/checkins';
import { World, at, session } from './helpers';

test('R3: one check-in per app day; saving again replaces the values and sets editedAt', () => {
  const w = new World();
  w.apply(saveCheckin(w.data, { day: '2026-12-09', momentId: null, ratings: { sting: 5 }, tags: [] }, at('2026-12-09', '09:00'), '2026-12-09'));
  w.apply(saveCheckin(w.data, { day: '2026-12-09', momentId: null, ratings: { sting: 3, replay: 'skip' }, tags: ['alcohol'] }, at('2026-12-09', '20:00'), '2026-12-09'));
  assert.equal(w.data.checkins.length, 1);
  const c = checkinFor(w.data, '2026-12-09')!;
  assert.equal(c.ratings.sting, 3);
  assert.equal(c.ratings.replay, 'skip', 'a skip is saved as a skip');
  assert.ok(c.editedAt);
});

test('R3: a past check-in up to 3 days back is marked late; older is refused', () => {
  assert.equal(canAddPast('2026-12-09', '2026-12-06'), true);
  assert.equal(canAddPast('2026-12-09', '2026-12-05'), false);
  const w = new World();
  w.apply(saveCheckin(w.data, { day: '2026-12-07', momentId: null, ratings: { sting: 4 }, tags: [] }, at('2026-12-09'), '2026-12-09'));
  assert.equal(w.data.checkins[0].late, true);
  assert.throws(() => saveCheckin(w.data, { day: '2026-12-01', momentId: null, ratings: {}, tags: [] }, at('2026-12-09'), '2026-12-09'));
  // an existing older check-in can still be edited from the log
  w.apply(saveCheckin(w.data, { day: '2026-12-07', momentId: null, ratings: { sting: 2 }, tags: [] }, at('2026-12-20'), '2026-12-20'));
  assert.equal(w.data.checkins[0].ratings.sting, 2);
});

test('R2/R25: a check-in without a focus moment saves with momentId null', () => {
  const w = new World();
  w.apply(saveCheckin(w.data, { day: '2026-12-09', momentId: null, ratings: { sting: 2 }, tags: [] }, at('2026-12-09'), '2026-12-09'));
  assert.equal(w.data.checkins[0].momentId, null);
});

test('R4: baseline = check-ins before the first finished practice, up to 5 days', () => {
  const w = new World();
  for (let d = 1; d <= 7; d++) {
    const day = `2026-12-0${d}`;
    w.apply(saveCheckin(w.data, { day, momentId: null, ratings: { sting: 6 }, tags: [] }, at(day, '09:00'), day));
  }
  assert.deepEqual(baselineDays(w.data, true), ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']);
  assert.deepEqual(baselineDays(w.data, false), [], 'turning it off removes the label and keeps the data');
  assert.equal(w.data.checkins.length, 7);
});

test('R4: a practice before day 5 ends the baseline early ("Baseline: 3 days")', () => {
  const w = new World();
  for (let d = 1; d <= 5; d++) {
    const day = `2026-12-0${d}`;
    w.apply(saveCheckin(w.data, { day, momentId: null, ratings: { sting: 6 }, tags: [] }, at(day, '09:00'), day));
  }
  w.apply([{ put: 'sessions', rec: session('P8', '2026-12-03', { sting: 6 }, { sting: 4 }) }]);
  assert.deepEqual(baselineDays(w.data, true), ['2026-12-01', '2026-12-02', '2026-12-03']);
});
