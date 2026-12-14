// R9: door "An old picture came back".
import type { AppDay, Data, ImageLog, Moment, Session } from './types';
import { appDay, uid } from './time';
import { put, type Change } from './changes';
import { memoryP6 } from './p6';

export interface ImageLogInput { momentId: string; imageDistress: number | 'skip' | undefined; whereNow?: string; tags: string[]; note?: string }

/** The log is saved before the choice, so leaving at the choice loses nothing. */
export function logImage(input: ImageLogInput, now: Date): { log: ImageLog; changes: Change[] } {
  const log: ImageLog = {
    id: uid('i'), at: now.toISOString(), day: appDay(now), momentId: input.momentId,
    ratings: input.imageDistress === undefined ? {} : { image_distress: input.imageDistress }, tags: input.tags,
  };
  if (input.whereNow) log.whereNow = input.whereNow;
  if (input.note) log.note = input.note;
  return { log, changes: [put('imageLogs', log)] };
}

/** "Thought record on the belief": the belief sentence goes into the automatic-thought field. */
export function p3FieldsFromBelief(m: Moment | undefined): Session['fields'] {
  const b = m?.old?.beliefSentence?.trim();
  return b ? { 'P3.s2': [b] } : {};
}

export function rescriptingPart(data: Data, momentId: string, today: AppDay): 'A' | 'B' | 'C' {
  return memoryP6(data, momentId, today).nextPart;
}

export function linkLog(log: ImageLog, sessionId: string): Change[] {
  return [put('imageLogs', { ...log, followedBySessionId: sessionId })];
}
