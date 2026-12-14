// R10: two-week comparison setup, progress and summaries.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Card, ChoiceRow, Label2, Muted, Page, Section, confirmSheet } from '../components/ui';
import { startRun, runningRun, runCounts, runDay, duePractice, comparisonDoneToday, endRun, plannedDays, activeRun } from '../../engine/comparison';
import { comparisonSummary } from '../../engine/effects';
import { addDays, formatDay } from '../../engine/time';
import { fmt1 } from '../../engine/stats';
import { changeWords } from '../format';
import { pname } from '../content';
import { downloadIcs, reminderTime } from '../ics';
import { startComparisonToday } from '../actions';
import type { ComparisonRun } from '../../engine/types';

export function ComparisonScreen() {
  const s = useStore();
  const nav = useNavigate();
  const today = s.today();
  const run = runningRun(s.data);
  const [first, setFirst] = useState<'P2' | 'P3'>('P3');
  const [when, setWhen] = useState<'today' | 'tomorrow'>('today');
  const past = s.data.comparisonRuns.filter((r) => r.status !== 'running').sort((a, b) => b.number - a.number);

  return (
    <Page title={t('comparison.title')}>
      <p className="prose-body">{t('comparison.intro')}</p>
      {!run ? (
        <Card>
          <Label2 label={t('comparison.first')}>
            <ChoiceRow value={first} onChange={setFirst} options={[{ value: 'P3', label: t('comparison.firstP3') }, { value: 'P2', label: t('comparison.firstP2') }]} label={t('comparison.first')} />
          </Label2>
          <Label2 label={t('comparison.startDay')}>
            <ChoiceRow value={when} onChange={setWhen} options={[{ value: 'today', label: t('comparison.startToday') }, { value: 'tomorrow', label: t('comparison.startTomorrow') }]} label={t('comparison.startDay')} />
          </Label2>
          <Button kind="primary" full onClick={() => store.apply(startRun(store.data, first, when === 'today' ? today : addDays(today, 1), store.now()).changes)}>
            {past.length ? t('comparison.another') : t('comparison.start')}
          </Button>
        </Card>
      ) : <Running run={run} onStart={() => startComparisonToday(nav)} />}
      {past.map((r) => <Summary key={r.id} run={r} />)}
    </Page>
  );
}

function Running({ run, onStart }: { run: ComparisonRun; onStart: () => void }) {
  const s = useStore();
  const today = s.today();
  const c = runCounts(s.data, run);
  const active = activeRun(s.data, today);
  const due = duePractice(s.data, run);
  const done = comparisonDoneToday(s.data, today);
  const calendar = () => downloadIcs(`after-the-laugh-comparison-${run.number}.ics`, plannedDays(run).map((p) => ({
    uid: `${run.id}-${p.d}`, day: p.day, time: reminderTime(), summary: t('ics.comparison.summary', { practice: pname(p.practice), d: p.d }),
  })));
  return (
    <>
      <Card soft>
        <p className="font-semibold">{t('comparison.run', { n: run.number })} · {active ? t('comparison.dayOf', { d: runDay(run, today) }) : formatDay(run.startDay)}</p>
        <p>{t('comparison.counts', { n2: c.P2, n3: c.P3 })}</p>
        {active && due && (done ? <p>{t('comparison.todayDone')}</p> : <Button kind="primary" onClick={onStart}>{t('comparison.todayDue', { practice: pname(due) })}</Button>)}
        <div className="flex flex-wrap gap-2">
          <Button small onClick={calendar}>{t('comparison.calendar')}</Button>
          <Button small kind="quiet" onClick={() => confirmSheet(t('comparison.endConfirm'), t('comparison.end'), () => store.apply(endRun(run, 'early', store.now())))}>{t('comparison.end')}</Button>
        </div>
      </Card>
      <Summary run={run} />
    </>
  );
}

function Summary({ run }: { run: ComparisonRun }) {
  const s = useStore();
  const sum = comparisonSummary(s.data, run, s.today(), s.settings.baselineOn);
  const head = run.status === 'complete' ? t('comparison.complete') : run.endReason === 'day28' ? t('comparison.endedDay28', { n2: sum.per[0].n, n3: sum.per[1].n }) : run.status === 'ended' ? `${t('comparison.end')} · ${formatDay((run.endedAt ?? '').slice(0, 10) || run.startDay)}` : '';
  const cell = (ready: boolean, n: number, v: string) => (ready ? v : t('common.nOf7', { n }));
  return (
    <Section title={`${t('comparison.run', { n: run.number })}${head ? ' · ' + head : ''}`}>
      <div className="table-wrap">
        <table className="w-full text-[0.88em]">
          <thead><tr className="text-left"><th className="p-1" /><th className="p-1">{pname('P2')}</th><th className="p-1">{pname('P3')}</th></tr></thead>
          <tbody>
            <tr><td className="p-1 text-muted">{t('effects.colSessions')}</td>{sum.per.map((p) => <td key={p.practice} className="p-1">{t('common.count', { n: p.n })}</td>)}</tr>
            <tr><td className="p-1 text-muted">{t('comparison.colExpect')}</td>{sum.per.map((p) => <td key={p.practice} className="p-1">{fmt1(p.expectation.mean)} ({t('common.count', { n: p.expectation.n })})</td>)}</tr>
            <tr><td className="p-1 text-muted">{t('comparison.colStart')}</td>{sum.per.map((p) => <td key={p.practice} className="p-1">{cell(p.ready, p.n, fmt1(p.sting.startMean))}</td>)}</tr>
            <tr><td className="p-1 text-muted">{t('comparison.colSting')}</td>{sum.per.map((p) => <td key={p.practice} className="p-1">{cell(p.ready, p.n, `${changeWords(p.sting.changeMean)} (${t('common.count', { n: p.sting.n })})`)}</td>)}</tr>
            <tr><td className="p-1 text-muted">{t('comparison.colSteady')}</td>{sum.per.map((p) => <td key={p.practice} className="p-1">{cell(p.ready, p.n, `${changeWords(p.steadiness.changeMean)} (${t('common.count', { n: p.steadiness.n })})`)}</td>)}</tr>
            <tr><td className="p-1 text-muted">{t('comparison.colBlame')}</td>{sum.per.map((p) => <td key={p.practice} className="p-1">{cell(p.ready, p.n, `${changeWords(p.self_blame.changeMean)} (${t('common.count', { n: p.self_blame.n })})`)}</td>)}</tr>
            <tr><td className="p-1 text-muted">{t('comparison.colNext')}</td>{sum.per.map((p) => <td key={p.practice} className="p-1">{cell(p.ready, p.n, `${fmt1(p.nextAfter.mean)} (${t('common.count', { n: p.nextAfter.n })})`)}</td>)}</tr>
          </tbody>
        </table>
      </div>
      <Muted>{t('comparison.duringRun')}: {t('lookback.means', { s: fmt1(sum.during.sting.mean), r: fmt1(sum.during.replay.mean), u: fmt1(sum.during.urge_hide.mean) })} ({t('common.count', { n: sum.during.sting.n })})</Muted>
      {sum.baseline && <Muted>{t('comparison.baseline')}: {t('lookback.means', { s: fmt1(sum.baseline.sting.mean), r: fmt1(sum.baseline.replay.mean), u: fmt1(sum.baseline.urge_hide.mean) })} ({t('common.count', { n: sum.baseline.sting.n })})</Muted>}
      <Card soft><p className="text-[0.92em]">{t('comparison.carryover')}</p></Card>
    </Section>
  );
}
export { Summary as ComparisonSummary };
