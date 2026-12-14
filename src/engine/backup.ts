// JSON backup: export, validate, replace or merge (PROTOCOL_SPEC section 6).
import { APP_ID, SCHEMA_VERSION, storeKey, storeNames, type Data, type Settings } from './types';
import { upgrade } from './upgrade';

export interface BackupRecording { id: string; slot: string; mimeType: string; durationSec: number; createdAt: string; base64: string }
export interface BackupFile {
  schemaVersion: number; app: string; exportedAt: string; settings: Partial<Settings>; includesRecordings: boolean;
  data: Data & { recordings: BackupRecording[] };
}

export function makeBackup(data: Data, settings: Settings, now: Date, recordings: BackupRecording[] | null): BackupFile {
  return {
    schemaVersion: SCHEMA_VERSION, app: APP_ID, exportedAt: now.toISOString(), settings,
    includesRecordings: !!recordings, data: { ...data, recordings: recordings ?? [] },
  };
}
export function backupFileName(day: string) { return `after-the-laugh-backup_${day}.json`; }

export type ValidateResult = { ok: true; backup: BackupFile } | { ok: false; reason: 'json' | 'app' | 'version' };

/** Checks the app and version, then upgrades. An invalid file changes nothing. */
export function validateBackup(text: string): ValidateResult {
  let raw: any;
  try { raw = JSON.parse(text); } catch { return { ok: false, reason: 'json' }; }
  if (!raw || typeof raw !== 'object') return { ok: false, reason: 'json' };
  if (raw.app !== APP_ID) return { ok: false, reason: 'app' };
  if (typeof raw.schemaVersion !== 'number' || !raw.data || typeof raw.data !== 'object') return { ok: false, reason: 'json' };
  if (raw.schemaVersion > SCHEMA_VERSION) return { ok: false, reason: 'version' };
  const data = upgrade(raw.data, raw.schemaVersion);
  for (const n of storeNames) if (!(data as any)[n].every((r: any) => r && typeof r === 'object' && typeof r[storeKey[n]] === 'string')) return { ok: false, reason: 'json' };
  const recordings = Array.isArray(raw.data.recordings) ? raw.data.recordings : [];
  return { ok: true, backup: { ...raw, data: { ...data, recordings } } };
}

const stamp = (r: any): string =>
  r.updatedAt ?? r.editedAt ?? r.doneAt ?? r.finishedAt ?? r.lastReviewed ?? r.lastOpenedAt ?? r.at ?? r.startedAt ?? r.createdAt ?? r.tickedAt ?? '';

/** Merge by key; on a conflict the record with the later timestamp wins. */
export function mergeData(current: Data, incoming: Data): Data {
  const out: any = {};
  for (const n of storeNames) {
    const k = storeKey[n];
    const map = new Map<string, any>((current as any)[n].map((r: any) => [r[k], r]));
    for (const r of (incoming as any)[n]) {
      const cur = map.get(r[k]);
      if (!cur || stamp(r) > stamp(cur)) map.set(r[k], r);
    }
    out[n] = [...map.values()];
  }
  return out as Data;
}

export function countEntries(d: Data): number {
  return storeNames.reduce((a, n) => a + (d as any)[n].length, 0);
}
