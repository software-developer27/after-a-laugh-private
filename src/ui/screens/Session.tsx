// Session runner: moment, (comparison question), before rating, steps, after rating, result.
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { practiceById } from '../../data/practices';
import type { PartDef, StepDef } from '../../data/content.types';
import type { FieldValue, Ratings, Session } from '../../engine/types';
import { put, del } from '../../engine/changes';
import { afterToAsk, beforeToAsk, finishPart1, finishSession, resumePart2, resultMeasure, skipAll, finishedCount } from '../../engine/sessions';
import { classify, runCounts } from '../../engine/comparison';
import { offeredCard } from '../../engine/study';
import { momentTitle, createMoment } from '../../engine/moments';
import { p1Part } from '../../engine/p1';
import { formatDay, weekdayName } from '../../engine/time';
import { Button, Card, Muted, Page, TagPicker, confirmSheet, UntestedLabel, LinkButton, Label2 } from '../components/ui';
import { RatingScreen } from '../components/Rating';
import { Inline } from '../components/Text';
import { StepView, fieldVisible } from './Fields';
import { P6Setup, P6Stages } from './P6';
import { cardTitle, pname } from '../content';
import { mname } from '../format';
import { startAndGo } from '../actions';
import { themeTags } from '../../data/measures';
import { downloadIcs, reminderTime } from '../ics';

type Stage = 'ask' | 'pick' | 'before' | 'steps' | 'after' | 'result' | 'waiting' | 'b0';

export function partFor(s: Session): PartDef {
  const p = practiceById[s.practiceId];
  if (s.practiceId === 'P1') return p.parts.find((x) => x.id === p1Part(s.p1Day ?? 1))!;
  if (s.part) return p.parts.find((x) => x.id === s.part) ?? p.parts[0];
  return p.parts[0];
}
export function visibleSteps(s: Session): StepDef[] {
  return partFor(s).steps.filter((st) => fieldVisible(st, s.fields));
}

/** Always read the latest copy (fields are saved from debounced inputs). */
function latest(id: string) { return store.data.sessions.find((x) => x.id === id)!; }
function update(id: string, patch: Partial<Session> | ((s: Session) => Partial<Session>)) {
  const cur = latest(id);
  if (!cur) return;
  const p = typeof patch === 'function' ? patch(cur) : patch;
  store.apply([put('sessions', { ...cur, ...p, updatedAt: store.now().toISOString() })]);
}
function setField(id: string, key: string, v: FieldValue | undefined) {
  update(id, (cur) => { const f = { ...cur.fields }; if (v === undefined) delete f[key]; else f[key] = v; return { fields: f }; });
}

export function SessionRunner() {
  const s = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const { sid } = useParams();
  const sess = s.data.sessions.find((x) => x.id === sid);
  if (!sess) return <Page title="–"><Muted>{t('log.empty')}</Muted></Page>;
  const p = practiceById[sess.practiceId];
  if (loc.pathname.endsWith('/stages')) return <P6Stages session={sess} />;

  const stage = resolveStage(sess, (sess.fields.__stage as Stage | undefined) ?? initialStage(sess));
  const go = (st: Stage, extra: Partial<Session['fields']> = {}) => update(sess.id, (cur) => ({ fields: { ...cur.fields, ...extra, __stage: st } }));
  const steps = visibleSteps(sess);
  const stepIdx = Math.min(Number(sess.fields.__step ?? 0), Math.max(0, steps.length - 1));
  const today = s.today();

  const title = (
    <span className="flex flex-col gap-1">
      <span>{p.name}{sess.part && sess.practiceId !== 'P1' ? ` · ${partFor(sess).title ?? ''}` : ''}{sess.practiceId === 'P1' ? ` · ${partFor(sess).title} (${sess.p1Day})` : ''}</span>
      {p.label && <span className="text-[0.55em] font-normal"><UntestedLabel kind={p.label} /></span>}
    </span>
  );

  // ---- finished / closed sessions open read-only (with result line)
  if (sess.status === 'finished' && stage !== 'result') return <Page title={title}><ResultView sess={sess} /></Page>;
  if (sess.status === 'unfinished' || sess.status === 'not_logged') {
    return (
      <Page title={title}>
        <Muted>{sess.status === 'unfinished' ? t('session.unfinished') : t('session.notLogged')}</Muted>
        <Button onClick={() => confirmSheet(t('common.confirmDelete'), t('common.delete'), () => { store.apply([del('sessions', sess.id)]); nav('/log'); })}>{t('common.delete')}</Button>
      </Page>
    );
  }

  const discard = () => confirmSheet(t('common.confirmDiscard'), t('common.discard'), () => { store.apply([del('sessions', sess.id)]); nav('/'); });
  const endNow = () => {
    if (sess.part === '1') { store.apply(finishPart1(latest(sess.id), store.now())); go('waiting'); return; }
    if (afterToAsk(sess).length) go('after'); else finish({});
  };

  const finish = (after: Ratings) => {
    const cur = latest(sess.id);
    const done = { ...cur, after: { ...cur.after, ...after }, fields: { ...cur.fields, __stage: 'result' } };
    const extras = {
      avoidedAdd: cur.fields['P9.s6b'] === true ? { label: String(cur.fields['P9.s6b.label'] ?? ''), kind: (cur.fields['P9.s6b.kind'] ?? 'place') as 'place' } : undefined,
      trustNote: String(cur.fields['P13.s2b.text'] ?? ''),
    };
    if (!done.tags.length) done.tags = [...p.tags];
    store.apply(finishSession(store.data, done, store.now(), extras));
    if (cur.practiceId === 'P8' && cur.door === 'happened') {
      store.setUi({ door1: { ...(store.ui.door1 ?? { momentId: cur.momentId, before: {} }), stage: 'chooser', p8SessionId: cur.id, momentId: cur.momentId } });
      nav('/happened', { replace: true });
    }
  };

  // ---- stages
  if (sess.status === 'waiting') {
    return (
      <Page title={title}>
        <Card soft>
          <p>{t('session.waiting')}</p>
          <Muted>{weekdayName(sess.day)}, {formatDay(sess.day)}</Muted>
        </Card>
        <Button kind="primary" full onClick={() => { store.apply(resumePart2(latest(sess.id), store.now())); go('steps', { __step: 0 }); }}>{t('session.logNow')}</Button>
        <Button kind="quiet" onClick={discard}>{t('common.discard')}</Button>
      </Page>
    );
  }

  if (stage === 'pick') return <Page title={title}><P6Setup sess={sess} onDone={(momentId) => { update(sess.id, { momentId }); go('before'); }} /></Page>;

  if (stage === 'ask') {
    const c = classify(s.data, sess.practiceId, today)!;
    if (c.kind !== 'ask') return null;
    return (
      <Page title={title}>
        <p className="text-[1.1em]">{t('session.askCount', { due: pname(c.due), other: pname(sess.practiceId) })}</p>
        <Button kind="primary" full onClick={() => { update(sess.id, { comparisonRunId: c.run.id }); go('before', { __asked: true }); }}>{t('session.askCountYes')}</Button>
        <Button full onClick={() => go('before', { __asked: true })}>{t('session.askCountNo')}</Button>
      </Page>
    );
  }

  if (stage === 'before') {
    const ms = beforeToAsk(s.data, sess);
    const c = classify(s.data, sess.practiceId, today);
    return (
      <Page title={title}>
        <MomentLine sess={sess} />
        {sess.comparisonRunId && <Muted>{t('session.countsComparison', { n: Math.min(7, runCounts(s.data, s.data.comparisonRuns.find((r) => r.id === sess.comparisonRunId)!)[sess.practiceId as 'P2'] + 1) })}</Muted>}
        {!sess.comparisonRunId && c?.kind === 'second' && <Muted>{t('session.secondToday')}</Muted>}
        <RatingScreen title={t('rating.before')} measuresToAsk={ms} initial={sess.before}
          belief={momentBelief(sess)}
          onDone={(r) => { update(sess.id, (cur) => ({ before: { ...cur.before, ...r } })); go(sess.practiceId === 'P6' && sess.part === 'B' ? 'b0' : 'steps', { __step: 0 }); }} />
        <Button kind="quiet" onClick={discard}>{t('common.discard')}</Button>
      </Page>
    );
  }

  if (stage === 'b0') return <Page title={title}><P6Setup sess={sess} partB onDone={() => nav(`/session/${sess.id}/stages`)} /></Page>;

  if (stage === 'steps') {
    const step = steps[stepIdx];
    const last = stepIdx >= steps.length - 1;
    const next = () => {
      if (!last) { go('steps', { __step: stepIdx + 1 }); window.scrollTo(0, 0); return; }
      if (sess.part === '1') { store.apply(finishPart1(latest(sess.id), store.now())); go('waiting'); return; }
      if (afterToAsk(sess).length) { go('after'); window.scrollTo(0, 0); return; }
      finish({});
    };
    if (!step) return <Page title={title}><Button kind="primary" full onClick={next}>{t('common.next')}</Button></Page>;
    if (step.ratings) {
      return (
        <Page title={title}>
          <p className="text-[0.85em] text-muted">{t('session.step', { i: stepIdx + 1, n: steps.length })}</p>
          <RatingScreen title={step.title} measuresToAsk={step.ratings.measures} initial={sess[step.ratings.into]} belief={String(sess.fields['P6.a2.4'] ?? '') || momentBelief(sess)}
            onDone={(r) => { update(sess.id, (cur) => ({ [step.ratings!.into]: { ...cur[step.ratings!.into], ...r } })); next(); }} />
        </Page>
      );
    }
    return (
      <Page title={title}>
        <div className="flex items-center justify-between gap-2 text-[0.85em] text-muted">
          <span>{t('session.step', { i: stepIdx + 1, n: steps.length })}</span>
          <Button kind="quiet" small onClick={endNow}>{t('session.endNow')}</Button>
        </div>
        <StepView key={step.id} step={step} session={sess} set={(k, v) => setField(sess.id, k, v)} practiceDoor={sess.door} />
        {last && partFor(sess).endLine && <Muted>{partFor(sess).endLine}</Muted>}
        <div className="flex gap-2">
          {stepIdx > 0 && <Button onClick={() => go('steps', { __step: stepIdx - 1 })}>{t('common.back')}</Button>}
          <Button kind="primary" full onClick={next}>{last ? (sess.part === '1' ? t('common.save') : t('common.next')) : t('common.next')}</Button>
        </div>
        {p.footer && last && <Muted><Inline text={p.footer} /></Muted>}
      </Page>
    );
  }

  if (stage === 'after') {
    const ms = afterToAsk(sess);
    return (
      <Page title={title}>
        <MomentLine sess={sess} readOnly />
        <RatingScreen title={t('rating.after')} measuresToAsk={ms} belief={momentBelief(sess)}
          onDone={(r) => finish(r)} onSkipAll={() => finish(skipAll(ms))} />
      </Page>
    );
  }

  return <Page title={title}><ResultView sess={sess} fresh /></Page>;
}

/** Skips stages that have nothing to ask, without writing during render. */
function resolveStage(s: Session, st: Stage): Stage {
  if (st === 'ask') {
    const c = classify(store.data, s.practiceId, store.today());
    if (c?.kind !== 'ask' || s.comparisonRunId || s.fields.__asked) st = 'before';
  }
  if (st === 'before' && !beforeToAsk(store.data, s).length) st = s.practiceId === 'P6' && s.part === 'B' ? 'b0' : 'steps';
  return st;
}

function initialStage(s: Session): Stage {
  if (s.practiceId === 'P6' && (!s.momentId || store.data.moments.find((m) => m.id === s.momentId)?.kind !== 'old')) return 'pick';
  if ((s.practiceId === 'P2' || s.practiceId === 'P3') && !s.comparisonRunId && !s.fields.__asked) {
    const c = classify(store.data, s.practiceId, store.today());
    if (c?.kind === 'ask') return 'ask';
  }
  return 'before';
}

function momentBelief(s: Session) { return store.data.moments.find((m) => m.id === s.momentId)?.old?.beliefSentence; }

function MomentLine({ sess, readOnly }: { sess: Session; readOnly?: boolean }) {
  const s = useStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const title0 = sess.momentId ? momentTitle(s.data, sess.momentId)! : t('common.noMoment');
  const active = s.data.moments.filter((m) => m.status === 'active' && (sess.practiceId !== 'P6' || m.kind === 'old'));
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-card px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[0.92em]">{sess.momentId ? t('rating.about', { 'moment title': title0 }) : t('rating.aboutNone')}</span>
        {!readOnly && sess.practiceId !== 'P6' && <Button kind="quiet" small onClick={() => setOpen(!open)}>{t('session.momentChange')}</Button>}
      </div>
      {open && (
        <div className="flex flex-col gap-2">
          <span className="text-[0.85em] text-muted">{t('session.momentPick')}</span>
          <select value={sess.momentId ?? ''} aria-label={t('session.momentPick')} onChange={(e) => { update(sess.id, { momentId: e.target.value || null }); setOpen(false); }}>
            <option value="">{t('common.noMoment')}</option>
            {active.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; const r = createMoment(store.data, { kind: 'recent', title: title.trim() }, store.now()); store.apply(r.changes); update(sess.id, { momentId: r.moment.id }); setOpen(false); }}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('moments.add')} aria-label={t('moments.add')} />
            <Button type="submit" small>{t('common.save')}</Button>
          </form>
        </div>
      )}
    </div>
  );
}

function ResultView({ sess, fresh }: { sess: Session; fresh?: boolean }) {
  const s = useStore();
  const nav = useNavigate();
  const [offerHidden, setOfferHidden] = useState(false);
  const n = finishedCount(s.data, sess.practiceId);
  const r = resultMeasure(sess);
  const offer = offeredCard(s.data, sess.practiceId);
  const fu = s.data.followUps.find((f) => f.sessionId === sess.id);
  const keptAnger = sess.practiceId === 'P10' && sess.fields['P10.s1.keep'] !== true;
  return (
    <div className="flex flex-col gap-5">
      <Card soft>
        <p className="text-[1.1em] font-medium">
          {r ? t('session.result', { measure: mname(r.measure), before: r.before, after: r.after, n }) : t('session.resultCountOnly', { n })}
        </p>
        {sess.comparisonIndex && <Muted>{t('session.countsComparison', { n: sess.comparisonIndex })}</Muted>}
        {keptAnger && fresh && <Muted>{t('session.pageDeleted')}</Muted>}
      </Card>
      {fu && (
        <div className="flex flex-wrap items-center gap-2">
          <Muted>{sess.practiceId === 'P6' ? t('p6.followupLine', { date: formatDay(fu.dueDay) }) : `${t('home.dueFollowup', { practice: pname(sess.practiceId) })}: ${formatDay(fu.dueDay)}`}</Muted>
          <Button small onClick={() => downloadIcs(`after-the-laugh-followup-${fu.dueDay}.ics`, [{ uid: `${fu.id}`, day: fu.dueDay, time: reminderTime(), summary: t('ics.followup.summary', { practice: pname(sess.practiceId) }) }])}>{t('common.addToCalendar')}</Button>
        </div>
      )}
      <Label2 label={t('prompt.afterPractice')}>
        <textarea defaultValue={sess.note ?? ''} aria-label={t('session.noteLabel')} onBlur={(e) => update(sess.id, { note: e.target.value.trim() || undefined })} />
      </Label2>
      <Label2 label={t('session.tagsLabel')}>
        <TagPicker value={sess.tags} onChange={(tags) => update(sess.id, { tags })} tags={s.settings.myTags} suggested={[...themeTags, ...practiceById[sess.practiceId].tags]} />
      </Label2>
      {fresh && offer && !offerHidden && (
        <Card>
          <p>{t('session.offerCard')}</p>
          <div className="flex flex-wrap gap-2">
            <LinkButton to={`/card/${offer}`} small>{t('session.offerOpen', { card: cardTitle(offer) })}</LinkButton>
            <Button kind="quiet" small onClick={() => setOfferHidden(true)}>{t('common.notNow')}</Button>
          </div>
        </Card>
      )}
      {fresh && sess.door === 'happened' && sess.practiceId !== 'P12' && sess.practiceId !== 'P8' && (
        <Card>
          <p>{t('happened.planResponse')}</p>
          <div className="flex flex-wrap gap-2">
            <Button small onClick={() => startAndGo(nav, { practiceId: 'P12', door: 'happened', momentId: sess.momentId, before: { next_step: sess.after.next_step ?? undefined } as Ratings, linkedSessionId: sess.id })}>{t('happened.planYes')}</Button>
          </div>
        </Card>
      )}
      {sess.practiceId === 'P6' && sess.part === 'A' && fresh && (
        <div className="flex flex-wrap gap-2">
          <Button kind="primary" onClick={() => startAndGo(nav, { practiceId: 'P6', part: 'B', momentId: sess.momentId })}>{t('p6.doNow')}</Button>
        </div>
      )}
      <Button kind={fresh ? 'primary' : 'secondary'} full onClick={() => nav('/')}>{t('common.done')}</Button>
      {!fresh && <Link to="/log" className="text-center text-[0.9em]">{t('log.title')}</Link>}
      {fresh && sess.practiceId === 'P1' && sess.p1Day && sess.p1Day < 16 && <Muted>{t('practice.p1DoneToday', { k: sess.p1Day, k1: sess.p1Day + 1 })}</Muted>}
    </div>
  );
}
