import { emptyData, type Data, type Session, type CheckIn, type PracticeId, type Ratings } from '../src/engine/types';
import { applyChanges, type Change } from '../src/engine/changes';
import { atLocal } from '../src/engine/time';

export class World {
  data: Data = emptyData();
  apply(ch: Change[]) { this.data = applyChanges(this.data, ch); return this; }
}
export const at = (day: string, time = '12:00') => atLocal(day, time);

let n = 0;
export function session(p: PracticeId, day: string, before: Ratings, after: Ratings, extra: Partial<Session> = {}): Session {
  n++;
  return {
    id: `s${n}`, practiceId: p, door: 'menu', momentId: null, day, startedAt: at(day, '10:00').toISOString(),
    finishedAt: at(day, '10:20').toISOString(), status: 'finished', before, after, fields: {}, tags: [], ...extra,
  };
}
export function checkin(day: string, sting?: number | 'skip', urge?: number, replay?: number): CheckIn {
  n++;
  const ratings: CheckIn['ratings'] = {};
  if (sting !== undefined) ratings.sting = sting;
  if (urge !== undefined) ratings.urge_hide = urge;
  if (replay !== undefined) ratings.replay = replay;
  return { id: `c${n}`, day, at: at(day, '09:00').toISOString(), momentId: null, ratings, tags: [] };
}
