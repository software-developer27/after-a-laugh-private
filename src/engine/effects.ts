// My effects (PROTOCOL_SPEC 3c): the numbers behind every tab.
import type { AppDay, ComparisonRun, Data, MeasureId, PracticeId, Session } from './types';
import { addDays, dayRange, monthOf } from './time';
import { checkinValues, countable, isNum, mean, rollingMean, summarize, type MeasureSummary } from './stats';
import { baselineDays } from './checkins';
import { runSessions, runDay } from './comparison';
import { practiceIds } from '../data/practices';
import { primaryMeasure, ratingSets } from '../data/measures';

export type CheckinMeasure = 'sting' | 'replay' | 'urge_hide';

export function practicesUsed(data: Data): PracticeId[] {
  const used = new Set(data.sessions.map((s) => s.practiceId));
  return practiceIds.filter((p) => used.has(p));
}

export function sessionsOf(data: Data, p: PracticeId): Session[] {
  return data.sessions.filter((s) => s.practiceId === p);
}

export function practiceRow(data: Data, p: PracticeId) {
  const ss = sessionsOf(data, p);
  return { practice: p, sessions: countable(ss).length, summary: summarize(ss, primaryMeasure[p]) };
}

/** Side by side: every practice that asks the measure before and after, in practice order (not ranked). */
export function sideBySide(data: Data, m: MeasureId): { practice: PracticeId; summary: MeasureSummary }[] {
  return practiceIds
    .filter((p) => {
      const before = p === 'P6' ? ['belief', 'image_distress'] : ratingSets[p].before;
      return before.includes(m) && ratingSets[p].after.includes(m);
    })
    .map((p) => ({ practice: p, summary: summarize(sessionsOf(data, p), m) }));
}

export function baselineBox(data: Data, baselineOn: boolean) {
  const days = new Set(baselineDays(data, baselineOn));
  if (!days.size) return null;
  const cs = data.checkins.filter((c) => days.has(c.day));
  const m = (k: CheckinMeasure) => {
    const v = cs.map((c) => c.ratings[k]).filter(isNum);
    return { mean: mean(v), n: v.length };
  };
  return { days: [...days].sort(), sting: m('sting'), replay: m('replay'), urge_hide: m('urge_hide') };
}

export function overTime(data: Data, from: AppDay, to: AppDay, baselineOn: boolean) {
  const days = dayRange(from, to);
  const series = (['sting', 'replay', 'urge_hide'] as const).map((m) => {
    const pts = checkinValues(data.checkins, m);
    return { measure: m, points: pts.filter((p) => p.day >= from && p.day <= to), rolling: rollingMean(pts, days) };
  });
  const baseline = baselineDays(data, baselineOn).filter((d) => d >= from && d <= to);
  const runs = data.comparisonRuns.map((r) => ({
    run: r, from: r.startDay,
    to: r.status === 'running' ? to : r.endedAt ? minDay(addDays(r.startDay, 27), dayOfIso(r.endedAt)) : addDays(r.startDay, 27),
  }));
  const focus = data.focusEvents.filter((f) => f.day >= from && f.day <= to);
  const ticks = practicesUsed(data).map((p) => ({
    practice: p, days: [...new Set(countable(sessionsOf(data, p)).map((s) => s.day))].filter((d) => d >= from && d <= to),
  })).filter((x) => x.days.length);
  const door1InRuns = data.sessions.filter((s) => s.door === 'happened' && s.status === 'finished' &&
    runs.some((r) => s.day >= r.from && s.day <= r.to) && s.day >= from && s.day <= to).map((s) => s.day);
  const selfBlame = data.lookbacks.filter((l) => isNum(l.ratings.self_blame)).map((l) => ({ day: addDays(l.weekStart, 6), value: l.ratings.self_blame as number }))
    .filter((p) => p.day >= from && p.day <= to);
  return { days, series, baseline, runs, focus, ticks, door1InRuns: [...new Set(door1InRuns)], selfBlame };
}
const dayOfIso = (iso: string) => iso.slice(0, 10);
const minDay = (a: AppDay, b: AppDay) => (a < b ? a : b);

export function comparisonSummary(data: Data, run: ComparisonRun, today: AppDay, baselineOn: boolean) {
  const ss = runSessions(data, run);
  const per = (['P2', 'P3'] as const).map((p) => {
    const own = ss.filter((s) => s.practiceId === p);
    const fin = countable(own);
    const exp = fin.map((s) => s.before.expectation).filter(isNum);
    const nextAfter = fin.map((s) => s.after.next_step).filter(isNum);
    return {
      practice: p, n: fin.length, ready: fin.length >= 7,
      expectation: { mean: mean(exp), n: exp.length },
      sting: summarize(own, 'sting'), steadiness: summarize(own, 'steadiness'), self_blame: summarize(own, 'self_blame'),
      nextAfter: { mean: mean(nextAfter), n: nextAfter.length },
    };
  });
  const end = run.status === 'running' ? today : run.endedAt ? minDay(today, dayOfIso(run.endedAt)) : today;
  const cs = data.checkins.filter((c) => c.day >= run.startDay && c.day <= end);
  const cm = (k: CheckinMeasure) => { const v = cs.map((c) => c.ratings[k]).filter(isNum); return { mean: mean(v), n: v.length }; };
  return {
    run, day: Math.min(runDay(run, today), 28), per,
    during: { sting: cm('sting'), replay: cm('replay'), urge_hide: cm('urge_hide') },
    baseline: baselineBox(data, baselineOn),
  };
}

export function oldMemories(data: Data) {
  return data.moments.filter((m) => m.kind === 'old').map((m) => {
    const p6 = data.sessions.filter((s) => s.practiceId === 'P6' && s.momentId === m.id && s.status === 'finished')
      .sort((a, b) => ((a.finishedAt ?? '') < (b.finishedAt ?? '') ? -1 : 1));
    const A = [...p6].reverse().find((s) => s.part === 'A');
    const B = [...p6].reverse().find((s) => s.part === 'B');
    const C = B ? data.followUps.find((f) => f.sessionId === B.id && f.status === 'done') : undefined;
    const logs = data.imageLogs.filter((l) => l.momentId === m.id);
    const months = [...new Set(logs.map((l) => monthOf(l.day)))].sort().map((mo) => {
      const v = logs.filter((l) => monthOf(l.day) === mo).map((l) => l.ratings.image_distress).filter(isNum);
      return { month: mo, count: logs.filter((l) => monthOf(l.day) === mo).length, meanDistress: mean(v), n: v.length };
    });
    return {
      moment: m,
      points: [
        { key: 'before', belief: A?.before.belief, image: A?.before.image_distress },
        { key: 'after', belief: B?.after.belief, image: B?.after.image_distress },
        { key: 'week', belief: C?.ratings.belief, image: C?.ratings.image_distress, late: (C?.daysAfter ?? 0) > 10, daysAfter: C?.daysAfter },
      ],
      months,
    };
  });
}

export function themes(data: Data, today: AppDay) {
  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const [y, m] = monthOf(today).split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 - i, 1));
    months.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  const entries: { day: AppDay; tags: string[] }[] = [
    ...data.checkins.map((c) => ({ day: c.day, tags: c.tags })),
    ...data.sessions.map((s) => ({ day: s.day, tags: s.tags })),
    ...data.imageLogs.map((i) => ({ day: i.day, tags: i.tags })),
    ...data.journal.map((j) => ({ day: j.at.slice(0, 10), tags: j.tags })),
  ];
  const counts = new Map<string, Map<string, number>>();
  for (const e of entries) {
    const mo = monthOf(e.day);
    for (const t of e.tags) {
      if (!counts.has(t)) counts.set(t, new Map());
      counts.get(t)!.set(mo, (counts.get(t)!.get(mo) ?? 0) + 1);
    }
  }
  const tags = [...counts.entries()].map(([tag, byMonth]) => ({ tag, byMonth: months.map((m) => byMonth.get(m) ?? 0) }))
    .filter((t) => t.byMonth.some((x) => x > 0)).sort((a, b) => b.byMonth.reduce((x, y) => x + y, 0) - a.byMonth.reduce((x, y) => x + y, 0));
  const trust = months.map((m) => data.journal.filter((j) => j.kind === 'trust' && monthOf(j.at.slice(0, 10)) === m).length);
  return { months, tags, trust };
}

/** Weekly numbers for the look-back (a description of the week; no minimum). */
export function weekNumbers(data: Data, weekStart: AppDay) {
  const end = addDays(weekStart, 6);
  const cs = data.checkins.filter((c) => c.day >= weekStart && c.day <= end);
  const cm = (k: CheckinMeasure) => { const v = cs.map((c) => c.ratings[k]).filter(isNum); return { mean: mean(v), n: v.length }; };
  const ss = countable(data.sessions.filter((s) => s.day >= weekStart && s.day <= end));
  const per = practiceIds.filter((p) => ss.some((s) => s.practiceId === p)).map((p) => {
    const own = ss.filter((s) => s.practiceId === p);
    const sm = summarize(own, primaryMeasure[p], 0);
    return { practice: p, n: own.length, measure: primaryMeasure[p], change: sm.n ? mean(sm.changes.map((c) => c.change)) : null, changeN: sm.n };
  });
  return { checkinDays: new Set(cs.map((c) => c.day)).size, sting: cm('sting'), replay: cm('replay'), urge_hide: cm('urge_hide'), per };
}
