// Engine functions return Changes; the store applies them to memory and IndexedDB.
import type { Data, StoreName } from './types';

export type Change = { put: StoreName; rec: any } | { del: StoreName; key: string };
export const put = <K extends StoreName>(store: K, rec: Data[K][number]): Change => ({ put: store, rec });
export const del = (store: StoreName, key: string): Change => ({ del: store, key });

/** Apply changes to an in-memory Data (pure; returns a new object). Used by the store and by tests. */
export function applyChanges(data: Data, changes: Change[]): Data {
  const next: any = { ...data };
  const keyOf = (s: StoreName) => (s === 'flashcards' || s === 'readState' ? 'cardId' : s === 'pathTicks' ? 'itemId' : 'id');
  for (const c of changes) {
    const store = 'put' in c ? c.put : c.del;
    const k = keyOf(store);
    const list: any[] = next[store] === (data as any)[store] ? [...(data as any)[store]] : next[store];
    if ('put' in c) {
      const i = list.findIndex((r) => r[k] === c.rec[k]);
      if (i >= 0) list[i] = c.rec; else list.push(c.rec);
    } else {
      const i = list.findIndex((r) => r[k] === c.key);
      if (i >= 0) list.splice(i, 1);
    }
    next[store] = list;
  }
  return next as Data;
}
