import 'fake-indexeddb/auto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadAll, putRecord, replaceAll, deleteRecord, db, DamagedError, clearAll } from '../src/storage/db';
import { emptyData } from '../src/engine/types';
import { checkin } from './helpers';

test('Storage: put, load, delete, replace and clear', async () => {
  await clearAll();
  await putRecord('checkins', checkin('2026-12-01', 4));
  let d = await loadAll();
  assert.equal(d.checkins.length, 1);
  await deleteRecord('checkins', d.checkins[0].id);
  d = await loadAll();
  assert.equal(d.checkins.length, 0);
  const full = emptyData();
  full.checkins.push(checkin('2026-12-02', 5));
  full.pathTicks.push({ itemId: 'RP01', tickedAt: 'x' });
  await replaceAll(full);
  d = await loadAll();
  assert.equal(d.checkins.length, 1);
  assert.equal(d.pathTicks[0].itemId, 'RP01');
});

test('Storage: damaged records are reported with a raw copy, not silently dropped', async () => {
  await clearAll();
  const conn = await db();
  await conn.put('journal', { id: 42, text: 'bad id type' } as any);
  await assert.rejects(loadAll(), (e: unknown) => e instanceof DamagedError && Array.isArray((e.raw as any).journal));
  await clearAll();
});
