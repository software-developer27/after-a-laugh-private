// R21 study card after a practice; R22 Continue.
import type { Data, PracticeId, Session } from './types';
import { offeredCards } from '../data/practices';
import { openSessionOnHome } from './sessions';

export function offeredCard(data: Data, p: PracticeId): string | null {
  const opened = new Set(data.readState.map((r) => r.cardId));
  return offeredCards[p].find((c) => !opened.has(c)) ?? null;
}

export const CONTINUE_CARD_DAYS = 7;

export type ContinueItem = { kind: 'session'; session: Session } | { kind: 'card'; cardId: string; scrollY: number } | null;

export function continueItem(data: Data, now: Date): ContinueItem {
  const s = openSessionOnHome(data, now);
  if (s) return { kind: 'session', session: s };
  const limit = now.getTime() - CONTINUE_CARD_DAYS * 86400_000;
  const last = data.readState
    .map((r) => ({ r, at: r.lastOpenedAt ?? r.firstOpenedAt }))
    .filter((x) => new Date(x.at).getTime() >= limit)
    .sort((a, b) => (a.at < b.at ? 1 : -1))[0];
  return last ? { kind: 'card', cardId: last.r.cardId, scrollY: last.r.scrollY } : null;
}

/** R23: ticks are manual; any item can be ticked or unticked. */
export function togglePathTick(data: Data, itemId: string, now: Date) {
  const has = data.pathTicks.some((t) => t.itemId === itemId);
  return has ? [{ del: 'pathTicks' as const, key: itemId }] : [{ put: 'pathTicks' as const, rec: { itemId, tickedAt: now.toISOString() } }];
}
