import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startRun, duePractice, classify, runCounts, sweepRuns, plannedDays, endRun } from '../src/engine/comparison';
import { startSession, finishSession } from '../src/engine/sessions';
import { addDays } from '../src/engine/time';
import { World, at } from './helpers';

function doSession(w: World, p: 'P2' | 'P3', day: string, answer?: boolean) {
  const r = startSession(w.data, { practiceId: p, door: 'comparison', momentId: null, countForComparison: answer }, at(day, '19:00'));
  w.apply(r.changes);
  const s = { ...r.session, before: { sting: 6 }, after: { sting: 4 } };
  w.apply(finishSession(w.data, s, at(day, '19:15')));
  return r;
}

test('R10: no missed days → strict daily alternation, complete after 14 days with 7 each (thought record first by default)', () => {
  const w = new World();
  w.apply(startRun(w.data, 'P3', '2026-12-01', at('2026-12-01')).changes);
  const run = w.data.comparisonRuns[0];
  const seq: string[] = [];
  for (let i = 0; i < 14; i++) {
    const day = addDays('2026-12-01', i);
    const due = duePractice(w.data, w.data.comparisonRuns[0])!;
    seq.push(due);
    doSession(w, due, day);
  }
  assert.deepEqual(seq, ['P3', 'P2', 'P3', 'P2', 'P3', 'P2', 'P3', 'P2', 'P3', 'P2', 'P3', 'P2', 'P3', 'P2']);
  assert.deepEqual(runCounts(w.data, run), { P2: 7, P3: 7 });
  assert.equal(w.data.comparisonRuns[0].status, 'complete');
  assert.deepEqual(w.data.sessions.filter((s) => s.practiceId === 'P2').map((s) => s.comparisonIndex), [1, 2, 3, 4, 5, 6, 7]);
});

test('R10: with 3 missed days it keeps going and completes at 7 + 7', () => {
  const w = new World();
  w.apply(startRun(w.data, 'P2', '2026-12-01', at('2026-12-01')).changes);
  const missed = new Set([2, 5, 9]);
  let day = 0;
  while (w.data.comparisonRuns[0].status === 'running') {
    const d = addDays('2026-12-01', day);
    w.apply(sweepRuns(w.data, d, at(d)));
    if (!missed.has(day) && w.data.comparisonRuns[0].status === 'running') doSession(w, duePractice(w.data, w.data.comparisonRuns[0])!, d);
    day++;
  }
  assert.equal(w.data.comparisonRuns[0].status, 'complete');
  assert.equal(day, 17);
});

test('R10: ends by itself after day 28 with the counts', () => {
  const w = new World();
  w.apply(startRun(w.data, 'P3', '2026-12-01', at('2026-12-01')).changes);
  doSession(w, 'P3', '2026-12-01');
  doSession(w, 'P2', '2026-12-02');
  assert.equal(sweepRuns(w.data, addDays('2026-12-01', 27), at(addDays('2026-12-01', 27))).length, 0, 'still running on day 28');
  w.apply(sweepRuns(w.data, addDays('2026-12-01', 28), at(addDays('2026-12-01', 28))));
  assert.equal(w.data.comparisonRuns[0].status, 'ended');
  assert.equal(w.data.comparisonRuns[0].endReason, 'day28');
  assert.deepEqual(runCounts(w.data, w.data.comparisonRuns[0]), { P2: 1, P3: 1 });
});

test('R10: a second P2 session on the same day is a regular session', () => {
  const w = new World();
  w.apply(startRun(w.data, 'P2', '2026-12-01', at('2026-12-01')).changes);
  doSession(w, 'P2', '2026-12-01');
  assert.deepEqual(classify(w.data, 'P2', '2026-12-01'), { kind: 'second' });
  const r = startSession(w.data, { practiceId: 'P2', door: 'menu', momentId: null }, at('2026-12-01', '21:00'));
  assert.equal(r.session.comparisonRunId, undefined);
});

test('R10: the due practice opened elsewhere counts automatically; the other asks once and both answers work', () => {
  const w = new World();
  w.apply(startRun(w.data, 'P3', '2026-12-01', at('2026-12-01')).changes);
  assert.equal(classify(w.data, 'P3', '2026-12-01')?.kind, 'auto');
  const ask = classify(w.data, 'P2', '2026-12-01');
  assert.equal(ask?.kind, 'ask');
  assert.equal(ask && ask.kind === 'ask' ? ask.due : '', 'P3');
  const no = startSession(w.data, { practiceId: 'P2', door: 'menu', momentId: null, countForComparison: false }, at('2026-12-01'));
  assert.equal(no.session.comparisonRunId, undefined);
  doSession(w, 'P2', '2026-12-01', true); // Yes: counts, and the fewer-sessions rule rebalances
  assert.equal(runCounts(w.data, w.data.comparisonRuns[0]).P2, 1);
  assert.equal(duePractice(w.data, w.data.comparisonRuns[0]), 'P3');
});

test('R10: start tomorrow, one run at a time, end early, 14 planned calendar days', () => {
  const w = new World();
  w.apply(startRun(w.data, 'P3', '2026-12-02', at('2026-12-01')).changes);
  assert.equal(classify(w.data, 'P3', '2026-12-01'), null, 'not active before its start day');
  assert.throws(() => startRun(w.data, 'P2', '2026-12-02', at('2026-12-01')));
  const plan = plannedDays(w.data.comparisonRuns[0]);
  assert.equal(plan.length, 14);
  assert.deepEqual(plan.slice(0, 3).map((p) => p.practice), ['P3', 'P2', 'P3']);
  w.apply(endRun(w.data.comparisonRuns[0], 'early', at('2026-12-03')));
  assert.equal(w.data.comparisonRuns[0].status, 'ended');
  assert.equal(startRun(w.data, 'P2', '2026-12-04', at('2026-12-04')).run.number, 2, 'later runs are numbered');
});

test('R7: expectation again on the first session of each practice in a comparison run', async () => {
  const { needsExpectation } = await import('../src/engine/sessions');
  const w = new World();
  const first = startSession(w.data, { practiceId: 'P3', door: 'menu', momentId: null }, at('2026-11-20'));
  w.apply(first.changes);
  w.apply(finishSession(w.data, { ...first.session, before: { expectation: 5 } }, at('2026-11-20')));
  w.apply(startRun(w.data, 'P3', '2026-12-01', at('2026-12-01')).changes);
  const c1 = startSession(w.data, { practiceId: 'P3', door: 'comparison', momentId: null }, at('2026-12-01'));
  assert.equal(needsExpectation(w.data, c1.session), true);
  w.apply(c1.changes);
  w.apply(finishSession(w.data, { ...c1.session, before: { expectation: 6 } }, at('2026-12-01')));
  const c2 = startSession(w.data, { practiceId: 'P3', door: 'comparison', momentId: null }, at('2026-12-03'));
  assert.equal(needsExpectation(w.data, c2.session), false);
});
