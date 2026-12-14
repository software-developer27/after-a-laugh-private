// The only code that touches browser storage: IndexedDB (records, recordings) and localStorage (settings, UI state).
import { openDB, type IDBPDatabase } from 'idb';
import { storeKey, storeNames, emptyData, type Data, type Recording, type StoreName } from '../engine/types';
import { upgrade } from '../engine/upgrade';

export const DB_NAME = 'after-the-laugh';
export const DB_VERSION = 1;
let dbp: Promise<IDBPDatabase> | null = null;

export function db(): Promise<IDBPDatabase> {
  if (!dbp) {
    dbp = openDB(DB_NAME, DB_VERSION, {
      upgrade(d) {
        for (const n of storeNames) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: storeKey[n] });
        if (!d.objectStoreNames.contains('recordings')) d.createObjectStore('recordings', { keyPath: 'slot' });
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
      },
    });
  }
  return dbp;
}

export class DamagedError extends Error {
  constructor(public raw: unknown) { super('damaged'); }
}

/** Loads everything; throws DamagedError (with whatever could be read) when records are unreadable. */
export async function loadAll(): Promise<Data> {
  const d = await db();
  const raw: Record<string, unknown> = {};
  let bad = false;
  for (const n of storeNames) {
    try {
      const rows = await d.getAll(n);
      raw[n] = rows;
      if (!rows.every((r) => r && typeof r === 'object' && typeof (r as any)[storeKey[n]] === 'string')) bad = true;
    } catch (e) { raw[n] = String(e); bad = true; }
  }
  let version = 1;
  try { version = ((await d.get('meta', 'schemaVersion')) as number) ?? 1; } catch { /* first run */ }
  if (bad) throw new DamagedError(raw);
  const data = upgrade(raw as Partial<Data>, version);
  try { await d.put('meta', 1, 'schemaVersion'); } catch { /* read-only is fine */ }
  return data;
}

export async function putRecord(store: StoreName, rec: unknown) { await (await db()).put(store, rec); }
export async function deleteRecord(store: StoreName, key: string) { await (await db()).delete(store, key); }

export async function replaceAll(data: Data) {
  const d = await db();
  const tx = d.transaction(storeNames, 'readwrite');
  for (const n of storeNames) {
    const s = tx.objectStore(n);
    await s.clear();
    for (const r of (data as any)[n]) await s.put(r);
  }
  await tx.done;
}

export async function clearAll() {
  await replaceAll(emptyData());
  const d = await db();
  await d.clear('recordings');
}

// ---- recordings (Blobs, this device only)
export async function listRecordings(): Promise<Recording[]> { return (await db()).getAll('recordings'); }
export async function getRecording(slot: string): Promise<Recording | undefined> { return (await db()).get('recordings', slot); }
export async function putRecording(r: Recording) { await (await db()).put('recordings', r); }
export async function deleteRecording(slot: string) { await (await db()).delete('recordings', slot); }

/** Ask the browser to keep the data (where supported). */
export async function requestPersist(): Promise<boolean> {
  try { return (await navigator.storage?.persist?.()) ?? false; } catch { return false; }
}

// ---- localStorage
export const SETTINGS_KEY = 'after-the-laugh:settings';
export const UI_KEY = 'after-the-laugh:ui';
export function readJson<T>(key: string, fallback: T): T {
  try { const s = localStorage.getItem(key); return s ? { ...fallback, ...JSON.parse(s) } : fallback; } catch { return fallback; }
}
export function writeJson(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
}
export function clearLocal() {
  try { localStorage.removeItem(SETTINGS_KEY); localStorage.removeItem(UI_KEY); } catch { /* ignore */ }
}

export function blobToBase64(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1] ?? '');
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });
}
export function base64ToBlob(b64: string, type: string): Blob {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type });
}
