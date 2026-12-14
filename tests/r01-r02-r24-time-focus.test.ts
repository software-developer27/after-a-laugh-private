import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appDay, addDays, diffDays, weekStart, weekdayIndex } from '../src/engine/time';
import { createMoment, currentFocus, setFocus, restMoment, deleteMoment, momentTitle } from '../src/engine/moments';
import { World, at, session } from './helpers';

test('R1: an entry at 01:30 or 02:00 belongs to the previous app day; 04:00 starts a new day', () => {
  assert.equal(appDay(new Date(2026, 11, 10, 1, 30)), '2026-12-09');
  assert.equal(appDay(new Date(2026, 11, 10, 2, 0)), '2026-12-09');
  assert.equal(appDay(new Date(2026, 11, 10, 3, 59)), '2026-12-09');
  assert.equal(appDay(new Date(2026, 11, 10, 4, 0)), '2026-12-10');
});

test('R1: day helpers', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(diffDays('2026-12-01', '2026-12-09'), 8);
  assert.equal(weekdayIndex('2026-12-07'), 0); // Monday
  assert.equal(weekStart('2026-12-13'), '2026-12-07'); // Sunday belongs to the week starting Monday
});

test('R2: the first moment becomes the focus; later moments do not', () => {
  const w = new World();
  const a = createMoment(w.data, { kind: 'recent', title: 'dinner' }, at('2026-12-01'));
  w.apply(a.changes);
  assert.equal(currentFocus(w.data), a.moment.id);
  const b = createMoment(w.data, { kind: 'recent', title: 'meeting' }, at('2026-12-02'));
  w.apply(b.changes);
  assert.equal(currentFocus(w.data), a.moment.id);
});

test('R2: switching focus saves a focus event with from and to', () => {
  const w = new World();
  const a = createMoment(w.data, { kind: 'recent', title: 'a' }, at('2026-12-01')); w.apply(a.changes);
  const b = createMoment(w.data, { kind: 'recent', title: 'b' }, at('2026-12-01', '13:00')); w.apply(b.changes);
  w.apply(setFocus(w.data, b.moment.id, at('2026-12-03')));
  assert.equal(currentFocus(w.data), b.moment.id);
  const ev = w.data.focusEvents.at(-1)!;
  assert.deepEqual([ev.fromMomentId, ev.toMomentId, ev.day], [a.moment.id, b.moment.id, '2026-12-03']);
  assert.deepEqual(setFocus(w.data, b.moment.id, at('2026-12-03')), [], 'same focus again does nothing');
});

test('R2: resting the focus moment leaves no focus until one is chosen', () => {
  const w = new World();
  const a = createMoment(w.data, { kind: 'recent', title: 'a' }, at('2026-12-01')); w.apply(a.changes);
  w.apply(restMoment(w.data, a.moment.id, at('2026-12-02')));
  assert.equal(currentFocus(w.data), null);
  const b = createMoment(w.data, { kind: 'recent', title: 'b' }, at('2026-12-03')); w.apply(b.changes);
  assert.equal(currentFocus(w.data), null, 'a new moment does not silently become the focus');
});

test('R24: a deleted moment keeps its sessions, shown as "(deleted moment)"', () => {
  const w = new World();
  const a = createMoment(w.data, { kind: 'recent', title: 'a' }, at('2026-12-01')); w.apply(a.changes);
  w.apply([{ put: 'sessions', rec: session('P9', '2026-12-01', {}, {}, { momentId: a.moment.id }) }]);
  w.apply(deleteMoment(w.data, a.moment.id, at('2026-12-02')));
  assert.equal(w.data.sessions.length, 1);
  assert.equal(momentTitle(w.data, w.data.sessions[0].momentId), '(deleted moment)');
  assert.equal(currentFocus(w.data), null);
});
