import { t } from '../data/strings';
import { directionWords, fmt1 } from '../engine/stats';
import { measureShort } from '../data/measures';
import type { MeasureId } from '../engine/types';

export function changeWords(x: number | null | undefined): string {
  if (x == null) return '–';
  const d = directionWords(x);
  return t(d.key, { x: d.x });
}
export { fmt1 };
export const mname = (m: MeasureId) => measureShort[m];
