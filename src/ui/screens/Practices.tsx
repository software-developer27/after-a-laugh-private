import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { practices, practiceById } from '../../data/practices';
import type { PracticeId } from '../../engine/types';
import { Button, Card, LinkButton, Muted, Page, Section, UntestedLabel } from '../components/ui';
import { Inline } from '../components/Text';
import { NoteField } from '../components/NoteField';
import { finishedCount, resultMeasure } from '../../engine/sessions';
import { runningRun, runCounts, runDay } from '../../engine/comparison';
import { currentP1Run, p1DoneToday, p1NextDay, endP1Run } from '../../engine/p1';
import { p3Count, SUGGEST_P3, memoryP6 } from '../../engine/p6';
import { startAndGo } from '../actions';
import { mname } from '../format';
import { useShowSources } from '../components/Text';

export function PracticeMenu() {
  const s = useStore();
  const run = runningRun(s.data);
  const c = run ? runCounts(s.data, run) : null;
  return (
    <Page title={t('practices.title')} back={false}>
      <Muted>{t('practices.intro')}</Muted>
      <Link to="/comparison" className="flex flex-col gap-1 rounded-2xl border border-transparent bg-accent-soft px-4 py-3 text-ink no-underline">
        <span className="font-semibold">{t('practices.compareCard')}</span>
        <span className="text-[0.9em] text-muted">{run && c ? t('practices.compareRunning', { d: Math.max(1, runDay(run, s.today())), n2: c.P2, n3: c.P3 }) : t('practices.compareCardBody')}</span>
      </Link>
      <ul className="flex flex-col gap-2">
        {practices.map((p) => (
          <li key={p.id}>
            <Link to={`/practice/${p.id}`} className="tap flex flex-col gap-0.5 rounded-2xl border border-line bg-card px-4 py-3 text-ink no-underline hover:border-accent">
              <span className="flex flex-wrap items-center gap-2 font-semibold">{p.name} <UntestedLabel kind={p.label} /></span>
              <span className="text-[0.85em] text-muted">{p.length[0]} · {t('common.sessions', { n: finishedCount(s.data, p.id) })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function PracticeCard() {
  const s = useStore();
  const nav = useNavigate();
  const { id } = useParams();
  const p = practiceById[id as PracticeId];
  const showSources = useShowSources();
  if (!p) return <Page title="–">–</Page>;
  const n = finishedCount(s.data, p.id);
  const last = s.data.sessions.filter((x) => x.practiceId === p.id && x.status === 'finished').sort((a, b) => ((a.finishedAt ?? '') < (b.finishedAt ?? '') ? 1 : -1))[0];
  const lr = last && resultMeasure(last);
  const waiting = s.data.sessions.find((x) => x.practiceId === p.id && x.status === 'waiting');
  const today = s.today();
  const start = () => startAndGo(nav, { practiceId: p.id });

  let startArea: React.ReactNode = <Button kind="primary" full onClick={start}>{t('practice.start')}</Button>;
  if (p.id === 'P1') {
    const doneDay = p1DoneToday(s.data, today);
    const k = p1NextDay(s.data);
    startArea = (
      <div className="flex flex-col gap-2">
        {doneDay ? <Muted>{t('practice.p1DoneToday', { k: doneDay, k1: doneDay + 1 })}</Muted> : <Muted>{t('practice.p1Day', { k })}</Muted>}
        {doneDay ? <Button full onClick={start}>{t('practice.p1Anyway', { k1: k })}</Button> : <Button kind="primary" full onClick={start}>{t('practice.start')}</Button>}
        {currentP1Run(s.data) && <Button kind="quiet" onClick={() => store.apply(endP1Run(store.data))}>{t('practice.p1EndRun')}</Button>}
      </div>
    );
  }
  if (p.id === 'P6') {
    const n3 = p3Count(s.data);
    const olds = s.data.moments.filter((m) => m.kind === 'old');
    startArea = (
      <div className="flex flex-col gap-2">
        {n3 < SUGGEST_P3 && <Card soft><p>{t('practice.p6Suggest', { n: n3 })}</p></Card>}
        {olds.map((m) => {
          const st = memoryP6(s.data, m.id, today);
          if (st.nextPart === 'A') return null;
          return (
            <Button key={m.id} full onClick={() => st.nextPart === 'C' && st.followUpDue ? nav(`/followup/${st.followUpDue.id}`) : startAndGo(nav, { practiceId: 'P6', part: 'B', momentId: m.id })}>
              {st.nextPart === 'C' ? t('home.dueFollowupP6', { memory: m.title }) : `${t('p6.partB')}: ${m.title}`}
            </Button>
          );
        })}
        <Button kind="primary" full onClick={() => startAndGo(nav, { practiceId: 'P6', part: 'A', momentId: null })}>
          {n3 < SUGGEST_P3 ? t('common.startAnyway') : t('p6.partA')}
        </Button>
      </div>
    );
  }
  if (waiting) {
    startArea = (
      <div className="flex flex-col gap-2">
        <LinkButton to={`/session/${waiting.id}`} kind="primary" full>{t('session.logNow')}</LinkButton>
        <Button full onClick={start}>{t('practice.start')}</Button>
      </div>
    );
  }

  return (
    <Page title={<span className="flex flex-col gap-1"><span>{p.name}</span><span className="flex flex-wrap items-center gap-2 text-[0.6em] font-normal">{showSources && <span className="text-muted"><Inline text={p.sourceTag.startsWith('[S') ? p.sourceTag : '`' + p.sourceTag + '`'} /></span>}<UntestedLabel kind={p.label} /></span></span>}>
      <p className="prose-body text-[1.05em]"><Inline text={p.intro} /></p>
      <Section title={t('practice.length')}><ul className="flex flex-col gap-1">{p.length.map((l) => <li key={l}>{l}</li>)}</ul></Section>
      <Card soft>
        <h2 className="text-[1.05em]">{t('practice.before')}</h2>
        <ul className="flex flex-col gap-1">{p.before.map((b) => <li key={b}><Inline text={b} /></li>)}</ul>
      </Card>
      {p.cardNotes && <ul className="flex flex-col gap-1 text-[0.92em]">{p.cardNotes.map((c) => <li key={c}><Inline text={c} /></li>)}</ul>}
      {startArea}
      <Muted>{n ? t('practice.sessionsSoFar', { n }) : t('practice.never')}{lr ? ` · ${t('practice.lastResult', { line: `${mname(lr.measure)} ${lr.before} → ${lr.after}` })}` : ''}</Muted>
      <Section title={t('practice.steps')}>
        {p.parts.map((part) => (
          <div key={part.id} className="flex flex-col gap-1">
            {part.title && <h3 className="font-semibold">{part.title}</h3>}
            <ol className="ml-5 list-decimal text-[0.95em]">{part.steps.filter((st) => !st.showIf).map((st) => <li key={st.id}><Inline text={st.title.replace(/[.:]$/, '')} /></li>)}</ol>
          </div>
        ))}
      </Section>
      <Section title={t('practice.notice')}><p className="prose-body"><Inline text={p.notice} /></p></Section>
      {p.footer && <Muted><Inline text={p.footer} /></Muted>}
      {p.followUpNote && <Muted><Inline text={p.followUpNote} /></Muted>}
      {showSources && <Muted>{t('practice.sources')}: <Inline text={p.sourceTag.startsWith('[S') ? p.sourceTag : '`' + p.sourceTag + '`'} /></Muted>}
      <NoteField targetId={`practice:${p.id}`} />
      <LinkButton to={`/effects/practice/${p.id}`} kind="quiet">{t('home.effects')}</LinkButton>
    </Page>
  );
}
