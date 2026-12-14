// R18: own-trend note. A = mean of the last 7 app days, B = the 7 days before; the line shows when A − B ≥ 1.5.
import type { AppDay, Data } from './types';
import { addDays } from './time';
import { isNum, mean } from './stats';

export const TREND_MIN_VALUES = 5;
export const TREND_RISE = 1.5;

export interface TrendResult { measure: 'sting' | 'urge_hide'; a: number; b: number }

export function trendFor(data: Data, m: 'sting' | 'urge_hide', today: AppDay): TrendResult | null {
  const aFrom = addDays(today, -6), bFrom = addDays(today, -13), bTo = addDays(today, -7);
  const vals = (from: AppDay, to: AppDay) =>
    data.checkins.filter((c) => c.day >= from && c.day <= to && isNum(c.ratings[m])).map((c) => c.ratings[m] as number);
  const A = vals(aFrom, today), B = vals(bFrom, bTo);
  if (A.length < TREND_MIN_VALUES || B.length < TREND_MIN_VALUES) return null;
  const a = mean(A)!, b = mean(B)!;
  return a - b >= TREND_RISE - 1e-9 ? { measure: m, a, b } : null;
}

export function ownTrend(data: Data, today: AppDay): { items: TrendResult[]; focusChangedDay: AppDay | null } {
  const items = (['sting', 'urge_hide'] as const).map((m) => trendFor(data, m, today)).filter((x): x is TrendResult => !!x);
  const from = addDays(today, -13);
  const fe = data.focusEvents.filter((f) => f.day >= from && f.day <= today).sort((a, b) => (a.at < b.at ? 1 : -1))[0];
  return { items, focusChangedDay: fe?.day ?? null };
}
