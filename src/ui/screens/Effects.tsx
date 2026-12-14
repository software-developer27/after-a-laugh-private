// My effects (PROTOCOL_SPEC 3c). Counts beside every average; averages only from 7 sessions.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../state/store';
import { t } from '../../data/strings';
import type { MeasureId, PracticeId } from '../../engine/types';
import { Card, ChoiceRow, LinkButton, Muted, Page, Section, cx } from '../components/ui';
import { OverTimeChart, Legend, Sparkline, ChangeChart, StartVsChange, Bars } from '../components/Charts';
import { overTime, practicesUsed, practiceRow, sideBySide, baselineBox, oldMemories, themes, sessionsOf } from '../../engine/effects';
import { summarize, fmt1, MIN_SESSIONS } from '../../engine/stats';
import { addDays, formatDay, formatMonth, formatShort } from '../../engine/time';
import { momentTitle } from '../../engine/moments';
import { practiceById, practices } from '../../data/practices';
import { practiceMeasures, primaryMeasure, measureShort } from '../../data/measures';
import { changeWords, mname } from '../format';
import { pname } from '../content';
import { ComparisonSummary } from './Comparison';

const tabs = ['time', 'practices', 'side', 'comparison', 'old', 'themes', 'lookbacks'] as const;
type Tab = (typeof tabs)[number];

function Avg({ n, children }: { n: number; children: React.ReactNode }) {
  return n >= MIN_SESSIONS ? <>{children}</> : <span className="text-muted">{t('common.nOf7', { n })}</span>;
}

export function EffectsScreen() {
  const s = useStore();
  const nav = useNavigate();
  const { tab: tabParam } = useParams();
  const tab = (tabs as readonly string[]).includes(tabParam ?? '') ? (tabParam as Tab) : 'time';
  const empty = !s.data.checkins.length && !s.data.sessions.length;
  return (
    <Page title={t('effects.title')} back={false} wide>
      <div role="tablist" className="-mx-1 flex gap-1 overflow-x-auto pb-1">
        {tabs.map((k) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => nav(`/effects/${k}`, { replace: true })}
            className={cx('tap shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[0.88em]', tab === k ? 'bg-accent text-on-accent' : 'border border-line bg-card')}>
            {t(`effects.tab.${k}`)}
          </button>
        ))}
      </div>
      {empty ? <Muted>{t('effects.empty')}</Muted> : (
        <>
          {tab === 'time' && <OverTime />}
          {tab === 'practices' && <PracticesTab />}
          {tab === 'side' && <SideBySide />}
          {tab === 'comparison' && (s.data.comparisonRuns.length ? [...s.data.comparisonRuns].sort((a, b) => b.number - a.number).map((r) => <ComparisonSummary key={r.id} run={r} />) : <><Muted>{t('practices.compareCardBody')}</Muted><LinkButton to="/comparison">{t('comparison.title')}</LinkButton></>)}
          {tab === 'old' && <OldTab />}
          {tab === 'themes' && <ThemesTab />}
          {tab === 'lookbacks' && <LookbacksTab />}
        </>
      )}
    </Page>
  );
}

function OverTime() {
  const s = useStore();
  const today = s.today();
  const [range, setRange] = useState<'30' | '90' | 'all'>('30');
  const [ms, setMs] = useState<('sting' | 'replay' | 'urge_hide')[]>(['sting']);
  const first = [...s.data.checkins.map((c) => c.day), ...s.data.sessions.map((x) => x.day)].sort()[0] ?? today;
  const from = range === 'all' ? (first < addDays(today, -29) ? first : addDays(today, -29)) : addDays(today, -(Number(range) - 1));
  const ot = overTime(s.data, from, today, s.settings.baselineOn);
  const base = baselineBox(s.data, s.settings.baselineOn);
  const names = Object.fromEntries(practices.map((p) => [p.id, p.name]));
  return (
    <div className="flex flex-col gap-4">
      <ChoiceRow value={range} onChange={setRange} label="Range" options={[{ value: '30', label: t('effects.range30') }, { value: '90', label: t('effects.range90') }, { value: 'all', label: t('effects.rangeAll') }]} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Measures">
        {(['sting', 'replay', 'urge_hide'] as const).map((m) => (
          <button key={m} type="button" aria-pressed={ms.includes(m)} onClick={() => setMs(ms.includes(m) ? ms.filter((x) => x !== m) : [...ms, m])}
            className={cx('tap rounded-full border px-3 py-1 text-[0.88em]', ms.includes(m) ? 'border-accent bg-accent-soft font-semibold' : 'border-edge bg-card')}>{measureShort[m]}</button>
        ))}
      </div>
      <Card className="p-2"><OverTimeChart ot={ot} measures={ms} focusTitles={(id) => momentTitle(s.data, id) ?? t('home.focusNone')} practiceNames={names} /></Card>
      <Legend measures={ms} />
      <Muted>{t('effects.legendDots')} {t('effects.legendMarkers')}</Muted>
      {base ? (
        <Card soft><p>{t('effects.baseline', { n: base.days.length, s: fmt1(base.sting.mean), r: fmt1(base.replay.mean), u: fmt1(base.urge_hide.mean) })}</p></Card>
      ) : <Muted>{t('effects.baselineNone')}</Muted>}
      <Link to="/checkin" className="text-[0.92em]">{t('checkin.addPast')}</Link>
    </div>
  );
}

function PracticesTab() {
  const s = useStore();
  const used = practicesUsed(s.data);
  return (
    <ul className="flex flex-col gap-2">
      {used.map((p) => {
        const r = practiceRow(s.data, p);
        const sm = r.summary;
        return (
          <li key={p}>
            <Link to={`/effects/practice/${p}`} className="flex flex-col gap-1 rounded-2xl border border-line bg-card px-4 py-3 text-ink no-underline hover:border-accent">
              <span className="font-semibold">{pname(p)}</span>
              <span className="text-[0.85em] text-muted">{t('common.sessions', { n: r.sessions })} · {mname(sm.measure)}</span>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[0.95em]">
                  {t('effects.colStart')} {fmt1(sm.startMean)} → {t('effects.colAfter')} {fmt1(sm.afterMean)} · {t('effects.colChange')}: <Avg n={sm.n}>{changeWords(sm.changeMean)} ({t('common.count', { n: sm.n })})</Avg>
                  {sm.skipped > 0 && <span className="text-muted"> {t('common.skipped', { n: sm.skipped })}</span>}
                </span>
                <Sparkline values={sm.changes.map((c) => c.change)} />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SideBySide() {
  const s = useStore();
  const [m, setM] = useState<MeasureId>('sting');
  const rows = sideBySide(s.data, m);
  const options: MeasureId[] = ['sting', 'steadiness', 'self_blame', 'anger', 'next_step', 'urge_hide', 'belief', 'image_distress'];
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-[0.92em] font-medium">{t('effects.side.measure')}
        <select value={m} onChange={(e) => setM(e.target.value as MeasureId)}>{options.map((o) => <option key={o} value={o}>{measureShort[o]}</option>)}</select>
      </label>
      <div className="table-wrap">
        <table className="w-full text-[0.92em]">
          <thead><tr className="border-b border-line text-left"><th className="p-2" /><th className="p-2">{t('effects.colSessions')}</th><th className="p-2">{t('effects.colStart')}</th><th className="p-2">{t('effects.colChange')}</th></tr></thead>
          <tbody>
            {rows.map(({ practice, summary }) => (
              <tr key={practice} className="border-b border-line">
                <td className="p-2"><Link to={`/effects/practice/${practice}`}>{pname(practice)}</Link></td>
                <td className="p-2">{t('common.count', { n: summary.n })}</td>
                <td className="p-2">{fmt1(summary.startMean)}</td>
                <td className="p-2"><Avg n={summary.n}>{changeWords(summary.changeMean)}</Avg></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Muted>{t('effects.side.footer')}</Muted>
    </div>
  );
}

function OldTab() {
  const s = useStore();
  const mems = oldMemories(s.data);
  if (!mems.length) return <Muted>{t('moments.empty')}</Muted>;
  return (
    <div className="flex flex-col gap-5">
      {mems.map((o) => (
        <Section key={o.moment.id} title={o.moment.title}>
          {o.moment.old?.beliefSentence && <p className="prose-body italic text-muted">"{o.moment.old.beliefSentence}"</p>}
          <div className="table-wrap"><table className="w-full text-[0.9em]">
            <thead><tr className="text-left"><th className="p-1" /><th className="p-1">{mname('belief')}</th><th className="p-1">{mname('image_distress')}</th></tr></thead>
            <tbody>
              {o.points.map((p) => (
                <tr key={p.key} className="border-t border-line">
                  <td className="p-1 text-muted">{t(`effects.old.${p.key}`)}{'late' in p && p.late ? ` (${t('common.late')})` : ''}</td>
                  <td className="p-1">{p.belief ?? '–'}</td><td className="p-1">{p.image ?? '–'}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
          {o.months.length > 0 && (
            <>
              <h3 className="text-[0.95em] font-semibold">{t('effects.old.logs')}</h3>
              <ul className="text-[0.9em]">{o.months.map((m) => <li key={m.month}>{formatMonth(m.month)}: {m.count} · {mname('image_distress')} {fmt1(m.meanDistress)} ({t('common.count', { n: m.n })})</li>)}</ul>
            </>
          )}
        </Section>
      ))}
    </div>
  );
}

function ThemesTab() {
  const s = useStore();
  const th = themes(s.data, s.today());
  const labels = th.months.map((m) => formatMonth(m).split(' ')[0]);
  return (
    <div className="flex flex-col gap-5">
      <Section title={t('effects.themes.tags')}>
        <Bars labels={labels} values={th.months.map((_, i) => th.tags.reduce((a, tg) => a + tg.byMonth[i], 0))} />
        <div className="table-wrap">
          <table className="w-full text-[0.85em]">
            <thead><tr className="text-left"><th className="p-1" />{labels.map((l, i) => <th key={i} className="p-1">{l}</th>)}</tr></thead>
            <tbody>{th.tags.map((tg) => <tr key={tg.tag} className="border-t border-line"><td className="p-1">{tg.tag}</td>{tg.byMonth.map((v, i) => <td key={i} className="p-1">{v || ''}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title={t('effects.themes.avoided')}>
        <ul className="flex flex-col gap-1 text-[0.92em]">
          {s.data.avoided.map((a) => <li key={a.id}>{a.label} · <span className="text-muted">{a.offDay ? t('effects.themes.off', { date: formatDay(a.offDay) }) : t('avoided.since', { date: formatDay(a.addedDay) })}</span></li>)}
        </ul>
        {!s.data.avoided.length && <Muted>{t('avoided.empty')}</Muted>}
      </Section>
      <Section title={t('effects.themes.trust')}>
        <Bars labels={labels} values={th.trust} />
      </Section>
    </div>
  );
}

function LookbacksTab() {
  const s = useStore();
  const lbs = [...s.data.lookbacks].sort((a, b) => (a.weekStart < b.weekStart ? 1 : -1));
  if (!lbs.length) return <Muted>–</Muted>;
  return (
    <ul className="flex flex-col gap-2">
      {lbs.map((l) => (
        <li key={l.id}><Link to={`/lookback/${l.weekStart}`} className="flex justify-between rounded-xl border border-line bg-card px-4 py-2.5 text-ink no-underline">
          <span>{t('lookback.title', { date: formatShort(l.weekStart) })}</span>
          <span className="text-[0.85em] text-muted">{l.status === 'missed' ? t('lookback.missed') : l.status === 'done' ? t('common.done') : l.status === 'skipped' ? t('common.skip') : ''}</span>
        </Link></li>
      ))}
    </ul>
  );
}

export function PracticeResult() {
  const s = useStore();
  const { id } = useParams();
  const p = practiceById[id as PracticeId];
  if (!p) return <Page title="–">–</Page>;
  const ss = sessionsOf(s.data, p.id);
  const fin = ss.filter((x) => x.status === 'finished');
  const prim = summarize(ss, primaryMeasure[p.id]);
  const notes = fin.filter((x) => x.note).sort((a, b) => (a.day < b.day ? 1 : -1));
  return (
    <Page title={p.name}>
      <Muted>{t('common.sessions', { n: fin.length })}</Muted>
      <div className="table-wrap">
        <table className="w-full text-[0.92em]">
          <thead><tr className="border-b border-line text-left"><th className="p-2" /><th className="p-2">{t('effects.colStart')}</th><th className="p-2">{t('effects.colAfter')}</th><th className="p-2">{t('effects.colChange')}</th></tr></thead>
          <tbody>
            {practiceMeasures(p.id).map((m) => {
              const sm = summarize(ss, m);
              return (
                <tr key={m} className="border-b border-line">
                  <td className="p-2">{mname(m)}</td>
                  <td className="p-2">{fmt1(sm.startMean)}</td>
                  <td className="p-2">{fmt1(sm.afterMean)}</td>
                  <td className="p-2"><Avg n={sm.n}>{changeWords(sm.changeMean)}</Avg> <span className="text-muted">({t('common.count', { n: sm.n })}{sm.skipped ? `, ${t('common.skipped', { n: sm.skipped })}` : ''})</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!prim.ready && <Muted>{t('effects.waitingFor7')}</Muted>}
      {prim.changes.length > 0 && (
        <>
          <Section title={`${mname(prim.measure)}: ${t('effects.colChange')}`}>
            <Card className="p-2"><ChangeChart points={prim.changes} /></Card>
          </Section>
          <Section title={t('effects.startVsChange')}>
            <Card className="p-2"><StartVsChange points={prim.changes} /></Card>
          </Section>
          <Section title={`${mname(prim.measure)}: ${t('effects.colStart')} → ${t('effects.colAfter')}`}>
            <ul className="text-[0.9em]">{[...prim.changes].reverse().map((c) => <li key={c.sessionId}><Link to={`/session/${c.sessionId}`}>{formatShort(c.day)}</Link>: {c.before} → {c.after}</li>)}</ul>
          </Section>
        </>
      )}
      {notes.length > 0 && (
        <Section title={t('effects.practiceNotes')}>
          <ul className="flex flex-col gap-2">{notes.map((x) => <li key={x.id} className="rounded-xl bg-accent-soft px-3 py-2"><span className="text-[0.8em] text-muted">{formatShort(x.day)}</span><p className="prose-body">{x.note}</p></li>)}</ul>
        </Section>
      )}
    </Page>
  );
}
