import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportCsv, CSV_COLUMNS } from '../src/engine/csv';
import { makeBackup, validateBackup, mergeData } from '../src/engine/backup';
import { buildIcs } from '../src/engine/ics';
import { defaultSettings, emptyData } from '../src/engine/types';
import { World, at, session, checkin } from './helpers';

function sample() {
  const w = new World();
  w.apply([
    { put: 'moments', rec: { id: 'm1', kind: 'recent', title: 'the dinner, "Friday"', status: 'active', createdAt: 'a', updatedAt: 'a' } },
    { put: 'focusEvents', rec: { id: 'f1', at: at('2026-12-01', '08:00').toISOString(), day: '2026-12-01', fromMomentId: null, toMomentId: 'm1' } },
    { put: 'checkins', rec: { ...checkin('2026-12-01', 'skip', 4, 6), note: 'slept, badly' } },
    { put: 'sessions', rec: session('P9', '2026-12-02', { sting: 7, self_blame: 6, expectation: 5 }, { sting: 4, self_blame: 3, next_step: 7 }, { momentId: 'm1', note: 'a note' }) },
  ]);
  return w;
}

test('CSV: BOM, the section 6 columns, one row per entry, skip written as "skip"', () => {
  const csv = exportCsv(sample().data, { baselineOn: true });
  assert.ok(csv.startsWith('﻿'));
  const lines = csv.slice(1).trim().split('\r\n');
  assert.equal(lines[0], CSV_COLUMNS.join(','));
  assert.equal(lines.length, 4); // header + focus switch + check-in + session
  const idx = (c: string) => CSV_COLUMNS.indexOf(c as any);
  const row = (i: number) => lines[i].match(/("([^"]|"")*"|[^,]*)(,|$)/g)!.map((x) => x.replace(/,$/, ''));
  const ci = row(2);
  assert.equal(ci[idx('entry_type')], 'checkin');
  assert.equal(ci[idx('sting')], 'skip');
  assert.equal(ci[idx('urge_hide')], '4');
  assert.equal(ci[idx('baseline')], 'yes');
  assert.equal(ci[idx('note')], '"slept, badly"');
  const se = row(3);
  assert.equal(se[idx('practice_id')], 'P9');
  assert.equal(se[idx('sting_before')], '7');
  assert.equal(se[idx('sting_after')], '4');
  assert.equal(se[idx('anger_before')], '', 'not asked = empty');
  assert.equal(se[idx('expectation')], '5');
  assert.equal(se[idx('moment_title')], '"the dinner, ""Friday"""');
  assert.equal(row(1)[idx('entry_type')], 'focus_switch');
});

test('CSV: "Leave out note texts" empties the note column', () => {
  const csv = exportCsv(sample().data, { baselineOn: true, leaveOutNotes: true });
  assert.ok(!csv.includes('a note'));
  assert.ok(!csv.includes('slept, badly'));
});

test('Backup: export → validate → replace restores everything; merge of the same file adds no duplicates', () => {
  const w = sample();
  w.apply([{ put: 'notes', rec: { id: 'n1', targetId: 'C1.1', text: 'mine', updatedAt: 'x' } },
    { put: 'highlights', rec: { id: 'h1', cardId: 'C1.1', text: 'markers', start: 1, end: 5, createdAt: 'x' } },
    { put: 'flashcards', rec: { cardId: 'F01', step: 2, dueDay: '2026-12-10' } }]);
  const file = JSON.stringify(makeBackup(w.data, defaultSettings, at('2026-12-09'), null));
  const v = validateBackup(file);
  assert.ok(v.ok);
  if (!v.ok) return;
  const { recordings, ...restored } = v.backup.data;
  assert.equal(recordings.length, 0);
  assert.deepEqual(restored, w.data);
  const merged = mergeData(w.data, restored);
  for (const k of Object.keys(w.data) as (keyof typeof w.data)[]) assert.equal(merged[k].length, w.data[k].length, k);
});

test('Backup: merge keeps the later version of a record', () => {
  const a = emptyData(), b = emptyData();
  a.journal.push({ id: 'j', at: '2026-12-01T10:00:00Z', kind: 'free', text: 'old', tags: [] });
  b.journal.push({ id: 'j', at: '2026-12-01T10:00:00Z', updatedAt: '2026-12-05T10:00:00Z', kind: 'free', text: 'new', tags: [] });
  assert.equal(mergeData(a, b).journal[0].text, 'new');
  assert.equal(mergeData(b, a).journal[0].text, 'new');
});

test('Backup: invalid files are rejected with a reason', () => {
  assert.deepEqual(validateBackup('{nope'), { ok: false, reason: 'json' });
  assert.deepEqual(validateBackup(JSON.stringify({ app: 'other', schemaVersion: 1, data: {} })), { ok: false, reason: 'app' });
  assert.deepEqual(validateBackup(JSON.stringify({ app: 'after-the-laugh', schemaVersion: 99, data: {} })), { ok: false, reason: 'version' });
});

test('ICS: a daily reminder and single events', () => {
  const ics = buildIcs([{ uid: 'c', day: '2026-12-09', time: '20:30', summary: 'After the Laugh: daily check-in', daily: true }], at('2026-12-09'));
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20261209T203000'));
  assert.ok(ics.includes('RRULE:FREQ=DAILY'));
  assert.ok(ics.includes('\r\n'));
});
