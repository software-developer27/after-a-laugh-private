// Types for everything in src/data. Content is plain data; the engine and UI read it.

export type MeasureId =
  | 'sting' | 'steadiness' | 'next_step' | 'replay' | 'self_blame'
  | 'anger' | 'urge_hide' | 'belief' | 'image_distress' | 'expectation';

export interface MeasureDef { id: string; question: string; low: string; high: string }

export type CardType = 'reading' | 'concept' | 'compare' | 'case' | 'passage' | 'map' | 'quickcheck';
export interface CardMeta { id: string; type: CardType; title: string; sources: string[] }
export interface Chapter { id: string; title: string; intro: string; cards: string[] }
export interface Passage { quote: string; cite: string; commentary: string }
export interface QuickCheckQuestion { q: string; options: string[]; correct: number; explanation: string }
export interface PathItem { id: string; read: string; why: string; start: string }
export interface Flashcard { id: string; front: string; back: string; source: string }
export interface GlossaryTerm { term: string; definition: string; source: string; related: string }
export interface SourceRef { tag: string; short: string; full: string; use: string }

// ---- Practices

export type PracticeId = 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8' | 'P9' | 'P10' | 'P11' | 'P12' | 'P13';

export type FieldKind =
  | 'text'      // multi-line
  | 'line'      // one line
  | 'list'      // one item per line (stored as string[])
  | 'tick'      // single checkbox (boolean)
  | 'ticks'     // several checkboxes (string[])
  | 'choice'    // one of several (string)
  | 'scale'     // 0–10 form field (number), not a tracked measure
  | 'number'
  | 'date';

export interface FieldDef {
  id: string;
  kind: FieldKind;
  label?: string;
  hint?: string;
  below?: string;
  options?: string[];
  /** options come from another list field's items */
  optionsFrom?: string;
  allowOther?: boolean;
  optional?: boolean;
  /** scale end words */
  low?: string;
  high?: string;
  placeholder?: string;
  /** show only when another field has this value */
  showIf?: { field: string; equals?: string | boolean; includes?: string };
}

export interface TimerDef {
  minutes: number;
  /** "One more minute" up to this many minutes */
  extendTo?: number;
  /** counts up instead of down; chime at `minutes` */
  countUp?: boolean;
}

export type StepSpecial =
  | 'p1pros'          // two-column list
  | 'p4audio'         // recording or script
  | 'p5curve'         // arousal curve image M2
  | 'calendar'        // add-to-calendar button for the date field
  | 'avoidPick'       // pick from avoided list
  | 'avoidAdd'        // add to avoided list
  | 'avoidOff'        // take P7 situation off the list
  | 'p12options'      // per-option cost/gain/safe
  | 'keepPage'        // P10 keep page tick
  | 'trustNote';      // P13 add a trust note

export interface StepDef {
  id: string;
  title: string;
  body?: string;
  bodyList?: string[];
  fields: FieldDef[];
  timer?: TimerDef;
  /** timer belongs to the given field (a text written while the timer runs) */
  special?: StepSpecial;
  /** shown in the step as an extra line under the fields */
  note?: string;
  /** a ratings screen inside the steps (P6 Part A) */
  ratings?: { measures: MeasureId[]; into: 'before' | 'after' };
  showIf?: { field: string; equals?: string | boolean };
}

export interface PartDef {
  id: string; // 'd1' | 'd2' | 'd3' | 'A' | 'B' | '1' | '2' | 'main'
  title?: string;
  steps: StepDef[];
  endLine?: string;
}

export type PracticeLabel = 'untested' | 'registered' | 'untestedSelfHelp';

export interface PracticeDef {
  id: PracticeId;
  name: string;
  sourceTag: string; // shown after the name, e.g. "[S01]" or "[AI idea, from S04]"
  label?: PracticeLabel;
  intro: string;
  length: string[];
  before: string[];
  notice: string;
  tags: string[];
  cardNotes?: string[];
  footer?: string;
  followUpNote?: string;
  parts: PartDef[];
}

export interface RatingSets { before: MeasureId[]; after: MeasureId[] }
