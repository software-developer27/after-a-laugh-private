// When each measure is asked (PROTOCOL_SPEC 3b). Wording is in reference.ts (measureList).
import type { MeasureDef, MeasureId, PracticeId, RatingSets } from './content.types';
import { measureList } from './reference';

export const measures = Object.fromEntries(measureList.map((m) => [m.id, m])) as Record<MeasureId, MeasureDef>;

export const measureShort: Record<MeasureId, string> = {
  sting: 'Sting', steadiness: 'Steadiness', next_step: 'Next step', replay: 'Replay', self_blame: 'Self-blame',
  anger: 'Anger', urge_hide: 'Urge to hide', belief: 'Belief', image_distress: 'Image distress', expectation: 'Expectation',
};

export const ratingSets: Record<PracticeId, RatingSets> = {
  P1: { before: ['sting', 'steadiness', 'self_blame'], after: ['sting', 'steadiness', 'self_blame', 'next_step'] },
  P2: { before: ['sting', 'steadiness', 'self_blame'], after: ['sting', 'steadiness', 'self_blame', 'next_step'] },
  P3: { before: ['sting', 'steadiness', 'self_blame'], after: ['sting', 'steadiness', 'self_blame', 'next_step'] },
  P4: { before: ['sting', 'steadiness'], after: ['sting', 'steadiness', 'next_step'] },
  P5: { before: ['sting', 'steadiness'], after: ['sting', 'steadiness', 'next_step'] },
  P8: { before: ['sting', 'steadiness'], after: ['sting', 'steadiness', 'next_step'] },
  P11: { before: ['sting', 'steadiness'], after: ['sting', 'steadiness', 'next_step'] },
  P9: { before: ['sting', 'self_blame'], after: ['sting', 'self_blame', 'next_step'] },
  P10: { before: ['anger', 'steadiness'], after: ['anger', 'steadiness', 'next_step'] },
  P12: { before: ['next_step'], after: ['next_step', 'steadiness'] },
  // P6: rated inside Part A (before) and at the end of Part B (after); Part C is a follow-up.
  P6: { before: [], after: ['belief', 'image_distress'] },
  P7: { before: ['urge_hide'], after: ['urge_hide'] },
  P13: { before: ['urge_hide'], after: ['urge_hide'] },
};

/** P8 inside door 1: Next step is asked once, at the end of the chosen practice. */
export const p8InDoorAfter: MeasureId[] = ['sting', 'steadiness'];
export const checkinMeasures: MeasureId[] = ['sting', 'replay', 'urge_hide'];
export const followUpMeasures: Record<'P4' | 'P5' | 'P6', MeasureId[]> = {
  P4: ['sting', 'steadiness'], P5: ['sting', 'steadiness'], P6: ['belief', 'image_distress'],
};

export const primaryMeasure: Record<PracticeId, MeasureId> = {
  P1: 'sting', P2: 'sting', P3: 'sting', P4: 'sting', P5: 'sting', P8: 'sting', P9: 'sting', P11: 'sting',
  P10: 'anger', P12: 'next_step', P6: 'belief', P7: 'urge_hide', P13: 'urge_hide',
};

/** The measures shown for a practice's result rows: its after set (minus expectation). */
export function practiceMeasures(p: PracticeId): MeasureId[] {
  return ratingSets[p].after;
}

/** Default context tags and suggested theme tags (3b). */
export const defaultContextTags = ['slept badly', 'stressful day', 'alcohol', 'new event'];
export const themeTags = ['audience', 'family', 'work', 'appearance', 'friends', 'partner'];
