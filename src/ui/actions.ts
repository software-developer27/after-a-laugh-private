// UI actions that combine engine rules with the store.
import type { NavigateFunction } from 'react-router-dom';
import { store } from '../state/store';
import { startSession, type StartInput } from '../engine/sessions';
import { currentFocus } from '../engine/moments';
import { makeBackup, backupFileName, type BackupRecording } from '../engine/backup';
import { exportCsv, csvFileName } from '../engine/csv';
import { listRecordings, blobToBase64 } from '../storage/db';
import { download } from './components/ui';
import type { PracticeId } from '../engine/types';
import { activeRun, duePractice } from '../engine/comparison';

export function startAndGo(nav: NavigateFunction, input: Partial<StartInput> & { practiceId: PracticeId }) {
  const { session, changes } = startSession(store.data, {
    door: 'menu', momentId: input.momentId === undefined ? currentFocus(store.data) : input.momentId, ...input,
  } as StartInput, store.now());
  store.apply(changes);
  nav(`/session/${session.id}`);
  return session;
}

export function startComparisonToday(nav: NavigateFunction) {
  const run = activeRun(store.data, store.today());
  const due = run && duePractice(store.data, run);
  if (due) startAndGo(nav, { practiceId: due, door: 'comparison' });
}

export async function exportBackup(includeRecordings: boolean) {
  let recs: BackupRecording[] | null = null;
  if (includeRecordings && store.persist) {
    recs = [];
    for (const r of await listRecordings()) recs.push({ id: r.id, slot: r.slot, mimeType: r.mimeType, durationSec: r.durationSec, createdAt: r.createdAt, base64: await blobToBase64(r.blob) });
  }
  const file = makeBackup(store.data, store.settings, store.now(), recs);
  download(backupFileName(store.today()), JSON.stringify(file, null, 1), 'application/json');
  store.setSettings({ lastExportAt: store.now().toISOString() });
}

export function exportCsvFile(leaveOutNotes: boolean) {
  download(csvFileName(store.today()), exportCsv(store.data, { leaveOutNotes, baselineOn: store.settings.baselineOn }), 'text/csv;charset=utf-8');
}
