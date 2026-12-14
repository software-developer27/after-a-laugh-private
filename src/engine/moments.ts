// R2 focus moment, R24 deleting.
import type { Data, Moment, FocusEvent } from './types';
import { appDay, uid } from './time';
import { put, del, type Change } from './changes';

export function currentFocus(data: Data): string | null {
  if (!data.focusEvents.length) return null;
  const last = [...data.focusEvents].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).at(-1)!;
  const id = last.toMomentId;
  if (!id) return null;
  const m = data.moments.find((x) => x.id === id);
  return m && m.status === 'active' ? id : null;
}

function focusEvent(data: Data, to: string | null, now: Date): FocusEvent {
  return { id: uid('f'), at: now.toISOString(), day: appDay(now), fromMomentId: currentFocus(data), toMomentId: to };
}

export type MomentInput = Pick<Moment, 'kind' | 'title'> & Partial<Pick<Moment, 'recent' | 'old'>>;

/** The first moment ever created becomes the focus. */
export function createMoment(data: Data, input: MomentInput, now: Date): { moment: Moment; changes: Change[] } {
  const iso = now.toISOString();
  const moment: Moment = { id: uid('m'), status: 'active', createdAt: iso, updatedAt: iso, ...input };
  const changes: Change[] = [put('moments', moment)];
  if (data.moments.length === 0 && currentFocus(data) === null) changes.push(put('focusEvents', focusEvent(data, moment.id, now)));
  return { moment, changes };
}

export function setFocus(data: Data, momentId: string, now: Date): Change[] {
  if (currentFocus(data) === momentId) return [];
  const m = data.moments.find((x) => x.id === momentId);
  const changes: Change[] = [];
  if (m && m.status === 'resting') changes.push(put('moments', { ...m, status: 'active', updatedAt: now.toISOString() }));
  changes.push(put('focusEvents', focusEvent(data, momentId, now)));
  return changes;
}

/** Resting the focus moment leaves no focus until one is chosen. */
export function restMoment(data: Data, momentId: string, now: Date): Change[] {
  const m = data.moments.find((x) => x.id === momentId);
  if (!m) return [];
  const changes: Change[] = [put('moments', { ...m, status: 'resting', updatedAt: now.toISOString() })];
  if (currentFocus(data) === momentId) changes.push(put('focusEvents', focusEvent(data, null, now)));
  return changes;
}

export function wakeMoment(data: Data, momentId: string, now: Date): Change[] {
  const m = data.moments.find((x) => x.id === momentId);
  return m ? [put('moments', { ...m, status: 'active', updatedAt: now.toISOString() })] : [];
}

/** A deleted moment keeps its sessions; they then show "(deleted moment)". */
export function deleteMoment(data: Data, momentId: string, now: Date): Change[] {
  const changes: Change[] = [del('moments', momentId)];
  if (currentFocus(data) === momentId) changes.push(put('focusEvents', focusEvent(data, null, now)));
  return changes;
}

export function momentTitle(data: Data, id: string | null | undefined): string | null {
  if (!id) return null;
  return data.moments.find((m) => m.id === id)?.title ?? '(deleted moment)';
}
