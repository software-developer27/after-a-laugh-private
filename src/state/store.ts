// App store: all records in memory, written through to IndexedDB. Preview mode keeps everything in memory.
import { useSyncExternalStore } from 'react';
import { applyChanges, type Change } from '../engine/changes';
import { defaultSettings, emptyData, type AppDay, type Data, type Ratings, type Settings } from '../engine/types';
import { appDay } from '../engine/time';
import { sweepSessions } from '../engine/sessions';
import { sweepRuns } from '../engine/comparison';
import { sweepLookbacks } from '../engine/lookbacks';
import * as idb from '../storage/db';

export interface Door1Draft { momentId: string | null; before: Ratings; p8SessionId?: string; stage: 'moment' | 'before' | 'chooser' }

export interface UiState {
  hidden: { suggestion?: AppDay; trendUntil?: AppDay; backupUntil?: AppDay };
  suggestion?: { day: AppDay; value: unknown };
  door1?: Door1Draft;
  lastCard?: string;
}

type Status = 'loading' | 'ready' | 'damaged';

class Store {
  data: Data = emptyData();
  settings: Settings = { ...defaultSettings };
  ui: UiState = { hidden: {} };
  status: Status = 'loading';
  damagedRaw: unknown = null;
  persist = true;
  /** Fixed clock for preview mode; null = real time. */
  fixedNow: Date | null = null;
  writeError: string | null = null;
  private version = 0;
  private listeners = new Set<() => void>();

  now = (): Date => (this.fixedNow ? new Date(this.fixedNow) : new Date());
  today = (): AppDay => appDay(this.now());

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getVersion = () => this.version;
  private emit() { this.version++; this.listeners.forEach((l) => l()); }

  async init() {
    this.settings = idb.readJson(idb.SETTINGS_KEY, { ...defaultSettings });
    this.ui = idb.readJson(idb.UI_KEY, { hidden: {} } as UiState);
    try {
      this.data = await idb.loadAll();
      this.status = 'ready';
      this.sweep();
    } catch (e) {
      if (e instanceof idb.DamagedError) { this.status = 'damaged'; this.damagedRaw = e.raw; }
      else { this.status = 'ready'; this.writeError = String(e); }
    }
    this.emit();
  }

  initPreview(data: Data, settings: Partial<Settings>, now: Date | null, ui: Partial<UiState> = {}) {
    this.persist = false;
    this.data = data;
    this.settings = { ...defaultSettings, onboarded: true, ...settings };
    this.ui = { hidden: {}, ...ui };
    this.fixedNow = now;
    this.status = 'ready';
    this.sweep();
    this.emit();
  }

  /** Time-based rules: 48 h sessions, 14-day waits, day-28 comparison end, look-backs. */
  sweep() {
    const now = this.now(), today = appDay(now);
    const ch = [...sweepSessions(this.data, now), ...sweepRuns(this.data, today, now)];
    const after = applyChanges(this.data, ch);
    ch.push(...sweepLookbacks(after, today));
    if (ch.length) this.apply(ch);
  }

  apply(changes: Change[]) {
    if (!changes.length) return;
    this.data = applyChanges(this.data, changes);
    if (this.persist) {
      for (const c of changes) {
        const p = 'put' in c ? idb.putRecord(c.put, c.rec) : idb.deleteRecord(c.del, c.key);
        p.catch((e) => { this.writeError = String(e); this.emit(); });
      }
    }
    this.emit();
  }

  setSettings(patch: Partial<Settings>) {
    this.settings = { ...this.settings, ...patch };
    if (this.persist) idb.writeJson(idb.SETTINGS_KEY, this.settings);
    this.emit();
  }

  setUi(patch: Partial<UiState>) {
    this.ui = { ...this.ui, ...patch, hidden: { ...this.ui.hidden, ...(patch.hidden ?? {}) } };
    if (this.persist) idb.writeJson(idb.UI_KEY, this.ui);
    this.emit();
  }

  async replaceData(data: Data) {
    this.data = data;
    if (this.persist) await idb.replaceAll(data);
    this.emit();
  }

  async resetAll() {
    if (this.persist) { await idb.clearAll(); idb.clearLocal(); }
    this.data = emptyData();
    this.settings = { ...defaultSettings };
    this.ui = { hidden: {} };
    this.status = 'ready';
    this.emit();
  }
}

export const store = new Store();

/** Re-render when anything in the store changes. */
export function useStore() {
  useSyncExternalStore(store.subscribe, store.getVersion);
  return store;
}
