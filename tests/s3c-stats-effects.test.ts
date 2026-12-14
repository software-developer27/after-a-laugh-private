import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, change, directionWords, rollingMean, fmt1 } from '../src/engine/stats';
import { sideBySide, practiceRow, comparisonSummary, weekNumbers, baselineBox } from '../src/engine/effects';
import { startRun } from '../src/engine/comparison';
import { addDays } from '../src/engine/time';
import { World, at, session, checkin } from './helpers';

// Known example: before 7,6,8,5,7,6,9 → after 4,4,5,5,3,4,6. Changes −3,−2,−3,0,−4,−2,−3 → mean −17/7 = −2.43
const B = [7, 6, 8, 5, 7, 6, 9], A = [4, 4, 5, 5, 3, 4, 6];

test('3c: change = after − before; skips and missing values are left out and counted', () => {
  assert.equal(change({ sting: 7 }, { sting: 4 }, 'sting'), -3);
  assert.equal(change({ sting: 'skip' }, { sting: 4 }, 'sting'), null);
  const ss = [session('P2', '2026-12-01', { sting: 'skip' }, { sting: 3 }), session('P2', '2026-12-02', { sting: 5 }, { sting: 3 })];
  const s = summarize(ss, 'sting');
  assert.equal(s.n, 1);
  assert.equal(s.skipped, 1);
});

test('3c: an average appears only from 7 sessions ("4 of 7" before), always with its count and starting level', () => {
  const ss = B.map((b, i) => session('P2', addDays('2026-12-01', i), { sting: b }, { sting: A[i] }));
  const four = summarize(ss.slice(0, 4), 'sting');
  assert.equal(four.n, 4);
  assert.equal(four.changeMean, null);
  assert.equal(four.ready, false);
  const seven = summarize(ss, 'sting');
  assert.equal(seven.ready, true);
  assert.equal(fmt1(seven.changeMean), '-2.4');
  assert.equal(fmt1(seven.startMean), '6.9');
  assert.equal(fmt1(seven.afterMean), '4.4');
});

test('3c: unfinished and not-logged sessions are left out of averages', () => {
  const ss = [session('P7', '2026-12-01', { urge_hide: 8 }, { urge_hide: 2 }, { status: 'not_logged' }), session('P7', '2026-12-02', { urge_hide: 8 }, {}, { status: 'unfinished' })];
  assert.equal(summarize(ss, 'urge_hide').n, 0);
});

test('3c: direction is said in words', () => {
  assert.deepEqual(directionWords(-2.34), { key: 'common.down', x: '2.3' });
  assert.deepEqual(directionWords(1.5), { key: 'common.up', x: '1.5' });
  assert.deepEqual(directionWords(0.02), { key: 'common.noChange', x: '0.0' });
});

test('3c: the 7-day line is drawn only when at least 4 values fall in its window', () => {
  const pts = [{ day: '2026-12-01', value: 4 }, { day: '2026-12-02', value: 6 }, { day: '2026-12-04', value: 5 }, { day: '2026-12-07', value: 5 }];
  const r = rollingMean(pts, ['2026-12-06', '2026-12-07', '2026-12-09']);
  assert.equal(r[0].value, null);
  assert.equal(r[1].value, 5);
  assert.equal(r[2].value, null);
});

test('3c: side by side lists practices in ID order, not by size of change', () => {
  const w = new World();
  for (let i = 0; i < 7; i++) {
    w.apply([{ put: 'sessions', rec: session('P3', addDays('2026-12-01', i), { sting: 8 }, { sting: 2 }) }]);
    w.apply([{ put: 'sessions', rec: session('P2', addDays('2026-12-01', i), { sting: 5 }, { sting: 4 }) }]);
  }
  const rows = sideBySide(w.data, 'sting');
  assert.deepEqual(rows.map((r) => r.practice), ['P1', 'P2', 'P3', 'P4', 'P5', 'P8', 'P9', 'P11']);
  assert.ok(rows[1].summary.changeMean! > rows[2].summary.changeMean!, 'P2 (smaller drop) still comes before P3');
  assert.deepEqual(sideBySide(w.data, 'anger').map((r) => r.practice), ['P10']);
  assert.equal(practiceRow(w.data, 'P3').summary.measure, 'sting');
});

test('3c: comparison summary hides averages below 7 and shows check-in means during the run and the baseline', () => {
  const w = new World();
  w.apply([{ put: 'checkins', rec: checkin('2026-11-28', 6) }, { put: 'checkins', rec: checkin('2026-11-29', 6) }]);
  w.apply(startRun(w.data, 'P3', '2026-12-01', at('2026-12-01')).changes);
  const run = w.data.comparisonRuns[0];
  w.apply([{ put: 'sessions', rec: session('P3', '2026-12-01', { sting: 6, expectation: 5 }, { sting: 4 }, { comparisonRunId: run.id }) }]);
  w.apply([{ put: 'checkins', rec: checkin('2026-12-02', 4) }]);
  const s = comparisonSummary(w.data, run, '2026-12-03', true);
  const p3 = s.per.find((p) => p.practice === 'P3')!;
  assert.equal(p3.n, 1);
  assert.equal(p3.ready, false);
  assert.equal(p3.sting.changeMean, null);
  assert.equal(s.during.sting.n, 1);
  assert.equal(baselineBox(w.data, true)?.sting.mean, 6);
});

test('Weekly numbers: check-in means with n, sessions per practice, mean change with no minimum', () => {
  const w = new World();
  w.apply([{ put: 'checkins', rec: checkin('2026-12-07', 6) }, { put: 'checkins', rec: checkin('2026-12-08', 4) }]);
  w.apply([{ put: 'sessions', rec: session('P9', '2026-12-08', { sting: 7 }, { sting: 5 }) }]);
  const n = weekNumbers(w.data, '2026-12-07');
  assert.equal(n.checkinDays, 2);
  assert.equal(n.sting.mean, 5);
  assert.deepEqual(n.per, [{ practice: 'P9', n: 1, measure: 'sting', change: -2, changeN: 1 }]);
});
