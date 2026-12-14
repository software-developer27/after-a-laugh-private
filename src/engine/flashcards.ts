// R19: spaced review, steps 1, 3, 7, 14 and 30 days.
import type { AppDay, Data, FlashState } from './types';
import { addDays } from './time';
import { put, type Change } from './changes';
import { flashcards } from '../data/study';

export const STEPS = [1, 3, 7, 14, 30];
export const ROUND_SIZE = 20;

/** Chapter of each flashcard (by its source tradition, matching the chapter order). */
export function flashChapter(id: string): string {
  const n = Number(id.slice(1));
  return n <= 15 ? 'Ch1' : n <= 26 ? 'Ch2' : 'Ch3';
}

export function addCards(data: Data, ids: string[], today: AppDay): Change[] {
  const have = new Set(data.flashcards.map((f) => f.cardId));
  return ids.filter((id) => !have.has(id)).map((id) => put('flashcards', { cardId: id, step: 0, dueDay: today } as FlashState));
}
export function addChapterCards(data: Data, chapterId: string, today: AppDay): Change[] {
  return addCards(data, flashcards.filter((f) => flashChapter(f.id) === chapterId).map((f) => f.id), today);
}
export function addAllCards(data: Data, today: AppDay): Change[] {
  return addCards(data, flashcards.map((f) => f.id), today);
}

export function dueCards(data: Data, today: AppDay): FlashState[] {
  return data.flashcards.filter((f) => f.dueDay <= today).sort((a, b) => (a.dueDay < b.dueDay ? -1 : a.cardId < b.cardId ? -1 : 1));
}

/** "I knew it" moves to the next step (30 stays 30); "Again" resets to the 1-day step. */
export function answer(f: FlashState, knew: boolean, today: AppDay, now: Date): FlashState {
  if (!knew) return { ...f, step: 0, dueDay: addDays(today, STEPS[0]), lastReviewed: now.toISOString() };
  const interval = STEPS[f.step];
  const step = Math.min(f.step + 1, STEPS.length - 1) as FlashState['step'];
  return { ...f, step, dueDay: addDays(today, interval), lastReviewed: now.toISOString() };
}
