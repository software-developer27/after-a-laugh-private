// Data model (PROTOCOL_SPEC section 6).
import type { MeasureId, PracticeId } from '../data/content.types';
export type { MeasureId, PracticeId };

export type Rating = number | 'skip';
export type Ratings = Partial<Record<MeasureId, Rating>>;
export type AppDay = string; // 'YYYY-MM-DD'

export type WhoLaughed = 'nobody' | 'one' | 'a_few' | 'many' | 'not_sure';
export type Relationship = 'stranger' | 'acquaintance' | 'friend' | 'partner' | 'family' | 'colleague' | 'boss_or_teacher' | 'other';

export interface Moment {
  id: string; kind: 'recent' | 'old'; title: string; status: 'active' | 'resting';
  createdAt: string; updatedAt: string; deleted?: boolean;
  recent?: { date?: string; place?: string; whatHappened?: string; whoLaughed?: WhoLaughed; laughedWho?: string;
    relationship?: Relationship; valueTargeted?: string };
  old?: { picture: string; ageThen?: number; place?: string; beliefSentence?: string };
}
export interface FocusEvent { id: string; at: string; day: AppDay; fromMomentId: string | null; toMomentId: string | null }
export interface CheckIn {
  id: string; day: AppDay; at: string; momentId: string | null;
  ratings: Pick<Ratings, 'sting' | 'replay' | 'urge_hide'>; tags: string[]; note?: string;
  late?: boolean; editedAt?: string; baseline?: boolean;
}
export type SessionStatus = 'open' | 'waiting' | 'finished' | 'unfinished' | 'not_logged';
export type Door = 'happened' | 'old_picture' | 'menu' | 'comparison' | 'suggestion';
export type FieldValue = string | number | boolean | string[];
export interface Session {
  id: string; practiceId: PracticeId; part?: 'A' | 'B' | '1' | '2';
  door: Door; momentId: string | null; day: AppDay; startedAt: string; finishedAt?: string;
  status: SessionStatus; durationMin?: number; before: Ratings; after: Ratings;
  fields: Record<string, FieldValue>; note?: string; tags: string[];
  comparisonRunId?: string; comparisonIndex?: number;
  p1RunId?: string; p1Day?: number; linkedSessionId?: string;
  recordingMode?: 'text' | 'recorded';
  updatedAt?: string; waitingSince?: string;
}
export interface FollowUp {
  id: string; sessionId: string; practiceId: 'P4' | 'P5' | 'P6'; momentId?: string | null;
  dueDay: AppDay; status: 'due' | 'done' | 'skipped'; doneAt?: string; daysAfter?: number; ratings: Ratings;
}
export interface ComparisonRun {
  id: string; number: number; firstPractice: 'P2' | 'P3'; startDay: AppDay;
  status: 'running' | 'complete' | 'ended'; endedAt?: string; endReason?: 'complete' | 'early' | 'day28';
}
export interface P1Run { id: string; startDay: AppDay; status: 'running' | 'ended'; lastDay: number }
export interface ImageLog {
  id: string; at: string; day: AppDay; momentId: string; whereNow?: string;
  ratings: Pick<Ratings, 'image_distress'>; tags: string[]; note?: string; followedBySessionId?: string;
}
export interface JournalEntry {
  id: string; at: string; kind: 'free' | 'trust' | 'anger_page' | 'what_it_took';
  title?: string; text: string; tags: string[]; momentId?: string; sessionId?: string; updatedAt?: string;
}
export interface Note { id: string; targetId: string; text: string; updatedAt: string }
export interface Highlight { id: string; cardId: string; text: string; start: number; end: number; createdAt: string }
export interface FlashState { cardId: string; step: 0 | 1 | 2 | 3 | 4; dueDay: AppDay; lastReviewed?: string }
export interface ReadState { cardId: string; firstOpenedAt: string; lastOpenedAt?: string; scrollY: number }
export interface PathTick { itemId: string; tickedAt: string }
export interface AvoidedItem {
  id: string; label: string; kind: 'place' | 'person' | 'group' | 'situation';
  addedDay: AppDay; offDay?: AppDay; momentId?: string; note?: string; updatedAt?: string;
}
export interface LookBack {
  id: string; weekStart: AppDay; status: 'due' | 'done' | 'skipped' | 'missed';
  doneAt?: string; ratings: Pick<Ratings, 'self_blame'>; questionId: string; answer?: string; note?: string;
  monthly?: { themes?: string; avoided?: string; trust?: string; pictures?: string };
}
export interface RecordingMeta { id: string; slot: string; mimeType: string; durationSec: number; createdAt: string }
export interface Recording extends RecordingMeta { blob: Blob }

export interface Settings {
  theme: 'system' | 'light' | 'dark'; textSize: 'S' | 'M' | 'L' | 'XL'; font: 'serif' | 'sans';
  showSources: boolean; baselineOn: boolean; chime: boolean;
  stageMinutes: { b1: number; b2: number; b3: number };
  reminderTime?: string; myTags: string[]; language: 'en'; onboarded: boolean; lastExportAt?: string;
}

/** Everything except recordings (blobs), kept in memory. */
export interface Data {
  moments: Moment[]; focusEvents: FocusEvent[]; checkins: CheckIn[]; sessions: Session[]; followUps: FollowUp[];
  comparisonRuns: ComparisonRun[]; p1Runs: P1Run[]; imageLogs: ImageLog[]; journal: JournalEntry[]; notes: Note[];
  highlights: Highlight[]; flashcards: FlashState[]; readState: ReadState[]; pathTicks: PathTick[]; avoided: AvoidedItem[];
  lookbacks: LookBack[];
}
export type StoreName = keyof Data;
export const storeNames: StoreName[] = [
  'moments', 'focusEvents', 'checkins', 'sessions', 'followUps', 'comparisonRuns', 'p1Runs', 'imageLogs', 'journal',
  'notes', 'highlights', 'flashcards', 'readState', 'pathTicks', 'avoided', 'lookbacks',
];
/** Key field per store (most use `id`). */
export const storeKey: Record<StoreName, string> = {
  moments: 'id', focusEvents: 'id', checkins: 'id', sessions: 'id', followUps: 'id', comparisonRuns: 'id', p1Runs: 'id',
  imageLogs: 'id', journal: 'id', notes: 'id', highlights: 'id', flashcards: 'cardId', readState: 'cardId',
  pathTicks: 'itemId', avoided: 'id', lookbacks: 'id',
};

export function emptyData(): Data {
  return Object.fromEntries(storeNames.map((n) => [n, []])) as unknown as Data;
}

export const defaultSettings: Settings = {
  theme: 'system', textSize: 'M', font: 'serif', showSources: true, baselineOn: true, chime: true,
  stageMinutes: { b1: 10, b2: 10, b3: 20 }, myTags: ['slept badly', 'stressful day', 'alcohol', 'new event'],
  language: 'en', onboarded: false,
};

export const SCHEMA_VERSION = 1;
export const APP_ID = 'after-the-laugh';
