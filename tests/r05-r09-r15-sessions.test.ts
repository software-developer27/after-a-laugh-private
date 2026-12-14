import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startSession, beforeToAsk, afterToAsk, finishSession, door1Before, skipAll, sweepSessions, finishPart1, resumePart2,
  openSessionOnHome, resultMeasure, needsExpectation } from '../src/engine/sessions';
import { createMoment } from '../src/engine/moments';
import { logImage, p3FieldsFromBelief, rescriptingPart } from '../src/engine/door2';
import { World, at, session } from './helpers';

test('R5: an open session shows for 48 hours, then becomes unfinished', () => {
  const w = new World();
  const { session: s, changes } = startSession(w.data, { practiceId: 'P9', door: 'menu', momentId: null }, at('2026-12-01', '10:00'));
  w.apply(changes);
  assert.equal(openSessionOnHome(w.data, at('2026-12-03', '09:00'))?.id, s.id);
  assert.equal(sweepSessions(w.data, at('2026-12-03', '09:00')).length, 0);
  w.apply(sweepSessions(w.data, at('2026-12-03', '10:01')));
  assert.equal(w.data.sessions[0].status, 'unfinished');
  assert.equal(openSessionOnHome(w.data, at('2026-12-03', '10:01')), null);
});

test('R6: "Skip all" saves skips for every after measure', () => {
  assert.deepEqual(skipAll(['sting', 'next_step']), { sting: 'skip', next_step: 'skip' });
});

test('R7: expectation on the first session of a practice, not on the second', () => {
  const w = new World();
  const a = startSession(w.data, { practiceId: 'P2', door: 'menu', momentId: null }, at('2026-12-01'));
  w.apply(a.changes);
  assert.deepEqual(beforeToAsk(w.data, a.session), ['sting', 'steadiness', 'self_blame', 'expectation']);
  w.apply([{ put: 'sessions', rec: { ...a.session, before: { sting: 5, steadiness: 4, self_blame: 6, expectation: 'skip' } } }]);
  const b = startSession(w.data, { practiceId: 'P2', door: 'menu', momentId: null }, at('2026-12-02'));
  w.apply(b.changes);
  assert.equal(needsExpectation(w.data, b.session), false);
  assert.ok(!beforeToAsk(w.data, b.session).includes('expectation'));
});

test('Max 4 ratings on any before screen', () => {
  const w = new World();
  for (const p of ['P1', 'P2', 'P3', 'P4', 'P5', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'] as const) {
    const s = startSession(w.data, { practiceId: p, door: 'menu', momentId: null }, at('2026-12-01')).session;
    assert.ok(beforeToAsk(w.data, s).length <= 4, p);
    assert.ok(afterToAsk(s).length <= 4, p);
  }
});

test('R8: door 1 — P8 asks only Sting and Steadiness after; the chosen practice reuses them', () => {
  const w = new World();
  const p8 = startSession(w.data, { practiceId: 'P8', door: 'happened', momentId: null, before: { sting: 7, steadiness: 3 } }, at('2026-12-01'));
  w.apply(p8.changes);
  assert.deepEqual(afterToAsk(p8.session), ['sting', 'steadiness']);
  const p8after = { sting: 5, steadiness: 4 } as const;
  // P9: Sting reused, only Self-blame (and expectation on first use) is asked.
  const p9 = startSession(w.data, { practiceId: 'P9', door: 'happened', momentId: null, before: door1Before('P9', p8after), linkedSessionId: p8.session.id }, at('2026-12-01'));
  assert.deepEqual(p9.session.before, { sting: 5 });
  assert.deepEqual(beforeToAsk(w.data, p9.session).filter((m) => m !== 'expectation'), ['self_blame']);
  assert.equal(p9.session.linkedSessionId, p8.session.id);
  // P10 adds Anger; P12 adds Next step; P11 adds nothing.
  const asks = (p: 'P10' | 'P11' | 'P12' | 'P2' | 'P3') => {
    const s = startSession(w.data, { practiceId: p, door: 'happened', momentId: null, before: door1Before(p, p8after) }, at('2026-12-01')).session;
    return beforeToAsk({ ...w.data, sessions: [...w.data.sessions, { ...s, id: 'x', before: { ...s.before, expectation: 5 } }] }, s);
  };
  assert.deepEqual(asks('P10'), ['anger']);
  assert.deepEqual(asks('P11'), []);
  assert.deepEqual(asks('P12'), ['next_step']);
  assert.deepEqual(asks('P2'), ['self_blame']);
  assert.deepEqual(asks('P3'), ['self_blame']);
});

test('R9: the image log is saved before the choice; the thought record gets the belief sentence', () => {
  const w = new World();
  const m = createMoment(w.data, { kind: 'old', title: 'wall', old: { picture: 'me at the wall', ageThen: 13, beliefSentence: 'I am an outsider' } }, at('2026-12-01'));
  w.apply(m.changes);
  const { changes } = logImage({ momentId: m.moment.id, imageDistress: 6, whereNow: 'office', tags: [] }, at('2026-12-01'));
  w.apply(changes);
  assert.equal(w.data.imageLogs.length, 1);
  assert.deepEqual(p3FieldsFromBelief(m.moment), { 'P3.s2': ['I am an outsider'] });
  assert.deepEqual(p3FieldsFromBelief({ ...m.moment, old: { picture: 'x' } }), {}, 'empty field (with hint) when no belief yet');
  assert.equal(rescriptingPart(w.data, m.moment.id, '2026-12-01'), 'A');
});

test('R15: P7 waits up to 14 days for Part 2, then closes as not logged', () => {
  const w = new World();
  const s = startSession(w.data, { practiceId: 'P7', door: 'menu', momentId: null }, at('2026-12-01'));
  w.apply(s.changes);
  assert.equal(s.session.part, '1');
  assert.deepEqual(beforeToAsk(w.data, s.session).filter((m) => m !== 'expectation'), ['urge_hide']);
  assert.deepEqual(afterToAsk(s.session), []);
  w.apply(finishPart1({ ...s.session, before: { urge_hide: 8 } }, at('2026-12-01', '12:10')));
  assert.equal(w.data.sessions[0].status, 'waiting');
  assert.equal(sweepSessions(w.data, at('2026-12-15', '12:00')).length, 0);
  const later = new World(); later.data = w.data;
  later.apply(sweepSessions(w.data, at('2026-12-15', '12:11')));
  assert.equal(later.data.sessions[0].status, 'not_logged');
  // Log now within 14 days: Part 2 asks Urge to hide after.
  w.apply(resumePart2(w.data.sessions[0], at('2026-12-05')));
  assert.deepEqual(afterToAsk(w.data.sessions[0]), ['urge_hide']);
  assert.deepEqual(beforeToAsk(w.data, w.data.sessions[0]), []);
});

test('Result line uses the primary measure, or the next one if the primary was skipped', () => {
  assert.deepEqual(resultMeasure(session('P2', '2026-12-01', { sting: 7, steadiness: 3 }, { sting: 4, steadiness: 5 })), { measure: 'sting', before: 7, after: 4 });
  assert.deepEqual(resultMeasure(session('P2', '2026-12-01', { sting: 'skip', steadiness: 3 }, { sting: 4, steadiness: 5 })), { measure: 'steadiness', before: 3, after: 5 });
  assert.equal(resultMeasure(session('P2', '2026-12-01', {}, {})), null);
});

test('Finishing: P10 page is deleted unless kept; P11 goes to the journal; P4 gets a follow-up', () => {
  const w = new World();
  const p10 = session('P10', '2026-12-01', {}, {}, { status: 'open', fields: { 'P10.s1': 'furious text' } });
  w.apply(finishSession(w.data, p10, at('2026-12-01', '11:00')));
  assert.equal(w.data.sessions[0].fields['P10.s1'], undefined);
  assert.equal(w.data.journal.length, 0);
  const kept = session('P10', '2026-12-01', {}, {}, { status: 'open', fields: { 'P10.s1': 'keep me', 'P10.s1.keep': true } });
  w.apply(finishSession(w.data, kept, at('2026-12-01', '11:00')));
  assert.equal(w.data.journal.at(-1)!.kind, 'anger_page');
  const p11 = session('P11', '2026-12-01', {}, {}, { status: 'open', fields: { 'P11.s1': ['ease'], 'P11.s3': ['friends'] } });
  w.apply(finishSession(w.data, p11, at('2026-12-01', '11:00')));
  assert.equal(w.data.journal.at(-1)!.kind, 'what_it_took');
  w.apply(finishSession(w.data, session('P4', '2026-12-01', {}, {}, { status: 'open' }), at('2026-12-01', '11:00')));
  assert.equal(w.data.followUps.at(-1)!.dueDay, '2026-12-08');
});
