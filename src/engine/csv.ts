// CSV export (PROTOCOL_SPEC section 6): one row per entry, UTF-8 with BOM.
import type { Data, MeasureId, Ratings, Rating } from './types';
import { appDay, localDate, formatTime } from './time';
import { baselineDays } from './checkins';
import { practiceById } from '../data/practices';

export const CSV_COLUMNS = [
  'date', 'time', 'app_day', 'entry_type', 'practice_id', 'practice_name', 'part', 'door', 'status',
  'moment_id', 'moment_title', 'moment_kind', 'focus_moment_id', 'baseline',
  'comparison_run', 'comparison_index', 'p1_day', 'duration_min',
  'sting', 'replay', 'urge_hide', 'self_blame', 'steadiness', 'belief', 'image_distress',
  'sting_before', 'sting_after', 'steadiness_before', 'steadiness_after', 'self_blame_before', 'self_blame_after',
  'anger_before', 'anger_after', 'next_step_before', 'next_step_after', 'urge_hide_before', 'urge_hide_after',
  'belief_before', 'belief_after', 'image_distress_before', 'image_distress_after',
  'expectation', 'tags', 'note',
] as const;
type Col = (typeof CSV_COLUMNS)[number];
type Row = Partial<Record<Col, string | number>>;

const BA: MeasureId[] = ['sting', 'steadiness', 'self_blame', 'anger', 'next_step', 'urge_hide', 'belief', 'image_distress'];
const cell = (r: Rating | undefined) => (r === undefined ? '' : r);
function esc(v: string | number | undefined): string {
  if (v === undefined || v === null) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportCsv(data: Data, opts: { leaveOutNotes?: boolean; baselineOn: boolean }): string {
  const moment = (id: string | null | undefined) => (id ? data.moments.find((m) => m.id === id) : undefined);
  const focusAt = (iso: string) => {
    const ev = data.focusEvents.filter((f) => f.at <= iso).sort((a, b) => (a.at < b.at ? 1 : -1))[0];
    return ev?.toMomentId ?? '';
  };
  const base = new Set(baselineDays(data, opts.baselineOn));
  const rows: { at: string; row: Row }[] = [];
  const when = (iso: string): Row => { const d = new Date(iso); return { date: localDate(d), time: formatTime(iso), app_day: appDay(d) }; };
  const about = (id: string | null | undefined, iso: string): Row => {
    const m = moment(id);
    return { moment_id: id ?? '', moment_title: id ? m?.title ?? '(deleted moment)' : '', moment_kind: m?.kind ?? '', focus_moment_id: focusAt(iso) };
  };
  const note = (n?: string) => (opts.leaveOutNotes ? '' : n ?? '');

  for (const c of data.checkins) {
    rows.push({ at: c.at, row: { ...when(c.at), app_day: c.day, entry_type: 'checkin', status: c.late ? 'late' : '', ...about(c.momentId, c.at),
      baseline: base.has(c.day) ? 'yes' : 'no', sting: cell(c.ratings.sting), replay: cell(c.ratings.replay), urge_hide: cell(c.ratings.urge_hide),
      tags: c.tags.join(';'), note: note(c.note) } });
  }
  for (const s of data.sessions) {
    const r: Row = { ...when(s.startedAt), app_day: s.day, entry_type: 'session', practice_id: s.practiceId, practice_name: practiceById[s.practiceId].name,
      part: s.part ?? '', door: s.door, status: s.status, ...about(s.momentId, s.startedAt), baseline: 'no',
      comparison_run: s.comparisonRunId ? data.comparisonRuns.find((x) => x.id === s.comparisonRunId)?.number ?? '' : '',
      comparison_index: s.comparisonIndex ?? '', p1_day: s.p1Day ?? '', duration_min: s.durationMin ?? '',
      expectation: cell(s.before.expectation), tags: s.tags.join(';'), note: note(s.note) };
    for (const m of BA) { (r as any)[`${m}_before`] = cell(s.before[m]); (r as any)[`${m}_after`] = cell(s.after[m]); }
    rows.push({ at: s.startedAt, row: r });
  }
  const singles = (rt: Ratings): Row => ({ sting: cell(rt.sting), steadiness: cell(rt.steadiness), belief: cell(rt.belief), image_distress: cell(rt.image_distress), self_blame: cell(rt.self_blame) });
  for (const f of data.followUps.filter((x) => x.status !== 'due')) {
    const s = data.sessions.find((x) => x.id === f.sessionId);
    const at = f.doneAt ?? (s?.finishedAt ?? '');
    if (!at) continue;
    rows.push({ at, row: { ...when(at), entry_type: 'followup', practice_id: f.practiceId, practice_name: practiceById[f.practiceId].name,
      status: f.status + (f.daysAfter && f.daysAfter > 10 ? ' (late)' : ''), ...about(f.momentId ?? s?.momentId, at), baseline: 'no', ...singles(f.ratings) } });
  }
  for (const i of data.imageLogs) {
    rows.push({ at: i.at, row: { ...when(i.at), app_day: i.day, entry_type: 'image_log', ...about(i.momentId, i.at), baseline: 'no',
      image_distress: cell(i.ratings.image_distress), tags: i.tags.join(';'), note: note([i.whereNow, i.note].filter(Boolean).join(' · ')) } });
  }
  for (const l of data.lookbacks.filter((x) => x.doneAt)) {
    rows.push({ at: l.doneAt!, row: { ...when(l.doneAt!), entry_type: 'lookback', status: l.status, baseline: 'no', self_blame: cell(l.ratings.self_blame),
      note: note([l.answer, l.note].filter(Boolean).join(' · ')) } });
  }
  for (const f of data.focusEvents) {
    const prev = moment(f.fromMomentId);
    rows.push({ at: f.at, row: { ...when(f.at), app_day: f.day, entry_type: 'focus_switch', moment_id: f.toMomentId ?? '',
      moment_title: f.toMomentId ? moment(f.toMomentId)?.title ?? '(deleted moment)' : '', baseline: 'no',
      note: f.fromMomentId ? `previous focus: ${prev?.title ?? '(deleted moment)'} (${f.fromMomentId})` : 'previous focus: none' } });
  }
  rows.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  const lines = [CSV_COLUMNS.join(','), ...rows.map(({ row }) => CSV_COLUMNS.map((c) => esc(row[c])).join(','))];
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

export function csvFileName(day: string) { return `after-the-laugh-data_${day}.csv`; }
