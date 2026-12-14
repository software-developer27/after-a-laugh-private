import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Card, LinkButton, Muted, openSheet, closeSheet } from '../components/ui';
import { setFocus } from '../../engine/moments';
import { currentFocus, momentTitle } from '../../engine/moments';
import { checkinFor } from '../../engine/checkins';
import { activeRun, comparisonDoneToday, duePractice, runCounts, runDay } from '../../engine/comparison';
import { continueItem } from '../../engine/study';
import { dueFollowUps, backupDue } from '../../engine/reminders';
import { dueLookback } from '../../engine/lookbacks';
import { preparedOnHome } from '../../engine/p6';
import { suggestionFor, type Suggestion } from '../../engine/suggestion';
import { ownTrend } from '../../engine/trend';
import { dueCards } from '../../engine/flashcards';
import { addDays, formatDay, formatTime, weekdayName, diffDays } from '../../engine/time';
import { fmt1 } from '../../engine/stats';
import { cardTitle, pname } from '../content';
import { startAndGo, startComparisonToday, exportBackup } from '../actions';
import { memoryP6 } from '../../engine/p6';

function Door({ to, title, sub, onClick }: { to?: string; title: string; sub: string; onClick?: () => void }) {
  const inner = (
    <>
      <span className="text-[1.08em] font-semibold text-ink">{title}</span>
      <span className="text-[0.88em] text-muted">{sub}</span>
    </>
  );
  const cls = 'tap flex flex-col gap-0.5 rounded-2xl border border-line bg-card px-4 py-3 text-left no-underline hover:border-accent';
  return to ? <Link to={to} className={cls}>{inner}</Link> : <button type="button" onClick={onClick} className={cls}>{inner}</button>;
}

function Row({ to, children, onClick }: { to?: string; children: React.ReactNode; onClick?: () => void }) {
  const cls = 'tap flex items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-2.5 text-left no-underline text-ink hover:border-accent';
  const body = <><span>{children}</span><span aria-hidden className="text-muted">›</span></>;
  return to ? <Link to={to} className={cls}>{body}</Link> : <button type="button" className={cls} onClick={onClick}>{body}</button>;
}

function suggestionText(sg: Suggestion): string {
  if (!sg) return '';
  switch (sg.key) {
    case 'suggest.comparison': return t(sg.key, { practice: pname(sg.practice), n: sg.n });
    case 'suggest.near7': return t(sg.key, { practice: pname(sg.practice), n: sg.n });
    case 'suggest.untried': return t(sg.key, { practice: pname(sg.practice) });
    case 'suggest.reading': return t(sg.key, { title: sg.title });
    default: return t(sg.key);
  }
}
function suggestionLink(sg: Suggestion): string {
  if (!sg) return '/';
  if (sg.key === 'suggest.reconnect') return '/practice/P13';
  if (sg.key === 'suggest.reading') return '/reading-path';
  if (sg.key === 'suggest.comparison') return '/comparison';
  return `/practice/${sg.practice}`;
}

/** One tap to open, one tap to choose (acceptance item 4). */
function openFocusSheet(nav: (to: string) => void) {
  const focus = currentFocus(store.data);
  const ms = store.data.moments.filter((m) => m.status === 'active');
  openSheet(
    <div className="flex flex-col gap-2">
      <h2 className="text-[1.05em]">{t('moments.title')}</h2>
      {ms.map((m) => (
        <button key={m.id} type="button" disabled={m.id === focus}
          onClick={() => { store.apply(setFocus(store.data, m.id, store.now())); closeSheet(); }}
          className="tap flex items-center justify-between rounded-xl border border-line px-3 py-2 text-left disabled:border-accent disabled:bg-accent-soft">
          <span>{m.title}</span>{m.id === focus && <span className="text-[0.8em] text-accent-ink">{t('moments.isFocus')}</span>}
        </button>
      ))}
      <Button kind="quiet" onClick={() => { closeSheet(); nav('/moments'); }}>{t('moments.add')}</Button>
    </div>,
  );
}

export function Home() {
  const s = useStore();
  const nav = useNavigate();
  const now = s.now(), today = s.today();
  const d = s.data;
  const focusId = currentFocus(d);
  const checkin = checkinFor(d, today);
  const run = activeRun(d, today);
  const due = run ? duePractice(d, run) : null;
  const compPending = !!run && !!due && !comparisonDoneToday(d, today);

  // R17: the suggestion is chosen at the first opening of each app day.
  useEffect(() => {
    if (s.ui.suggestion?.day !== today) store.setUi({ suggestion: { day: today, value: suggestionFor(store.data, today) } });
  }, [today, s.ui.suggestion?.day]);
  const sg = (s.ui.suggestion?.day === today ? s.ui.suggestion.value : null) as Suggestion;
  const sgHidden = s.ui.hidden.suggestion === today;

  const cont = continueItem(d, now);
  const followUps = dueFollowUps(d, today);
  const lookback = dueLookback(d);
  const waiting = d.sessions.filter((x) => x.status === 'waiting');
  const prepared = preparedOnHome(d, today);
  const trend = ownTrend(d, today);
  const trendHidden = !!s.ui.hidden.trendUntil && today < s.ui.hidden.trendUntil;
  const flashDue = dueCards(d, today).length;
  const backup = backupDue(d, s.settings.lastExportAt, today);
  const backupHidden = !!s.ui.hidden.backupUntil && today < s.ui.hidden.backupUntil;

  let primary: { label: string; go: () => void };
  if (!checkin) primary = { label: t('home.primaryCheckin'), go: () => nav('/checkin') };
  else if (compPending) primary = { label: t('home.primaryComparison', { practice: pname(due!) }), go: () => startComparisonToday(nav) };
  else primary = { label: t('home.primaryHappened'), go: () => nav('/happened') };

  const trendLine = () => {
    const [a, b] = [trend.items.find((x) => x.measure === 'sting'), trend.items.find((x) => x.measure === 'urge_hide')];
    const txt = a && b
      ? t('trend.both', { b1: fmt1(a.b), a1: fmt1(a.a), b2: fmt1(b.b), a2: fmt1(b.a) })
      : t('trend.one', { measure: (a ?? b)!.measure === 'sting' ? 'Sting' : 'Urge to hide', b: fmt1((a ?? b)!.b), a: fmt1((a ?? b)!.a) });
    return txt + (trend.focusChangedDay ? ' ' + t('trend.focusChanged', { date: formatDay(trend.focusChangedDay) }) : '');
  };

  return (
    <div className="mx-auto flex w-full max-w-read flex-col gap-5 px-4 pb-28 pt-5 md:pb-12">
      <header className="flex flex-col gap-2">
        <p className="text-[0.85em] text-muted">{weekdayName(today)}, {formatDay(today)}</p>
        <div className="flex flex-wrap items-center gap-2">
          {focusId ? (
            <>
              <Link to={`/moment/${focusId}`} className="rounded-full border border-line bg-card px-3 py-1 text-[0.9em] text-ink no-underline">
                {t('home.focus', { title: momentTitle(d, focusId)! })}
              </Link>
              <Button kind="quiet" small onClick={() => openFocusSheet(nav)}>{t('home.focusSwitch')}</Button>
            </>
          ) : (
            <>
              <span className="text-[0.9em] text-muted">{t('home.focusNone')}</span>
              {d.moments.length ? <Button kind="quiet" small onClick={() => openFocusSheet(nav)}>{t('home.focusSwitch')}</Button>
                : <LinkButton to="/moments" kind="quiet" small>{t('home.focusName')}</LinkButton>}
            </>
          )}
        </div>
      </header>

      <div className="flex flex-col gap-2">
        <Button kind="primary" full onClick={primary.go} className="py-4 text-[1.1em]">{primary.label}</Button>
        {checkin && <p className="text-center text-[0.85em] text-muted">{t('home.checkinDone')} · <Link to="/checkin">{t('common.edit')}</Link></p>}
      </div>

      {cont && (
        cont.kind === 'session'
          ? <Row to={`/session/${cont.session.id}`}>{t('home.continue', { practice: pname(cont.session.practiceId), time: diffDays(cont.session.day, today) === 0 ? formatTime(cont.session.startedAt) : `${weekdayName(cont.session.day)} ${formatTime(cont.session.startedAt)}` })}</Row>
          : <Row to={`/card/${cont.cardId}`}>{t('home.continueReading', { card: cardTitle(cont.cardId) })}</Row>
      )}

      {(followUps.length > 0 || lookback || waiting.length > 0 || prepared.length > 0 || (compPending && !checkin)) && (
        <div className="flex flex-col gap-2">
          {compPending && !checkin && run && (
            <Row onClick={() => startComparisonToday(nav)}>{t('home.dueComparison', { d: runDay(run, today), practice: pname(due!), n: runCounts(d, run)[due!] })}</Row>
          )}
          {followUps.map((f) => (
            <Row key={f.id} to={`/followup/${f.id}`}>
              {f.practiceId === 'P6' ? t('home.dueFollowupP6', { memory: momentTitle(d, f.momentId) ?? '' }) : t('home.dueFollowup', { practice: pname(f.practiceId) })}
            </Row>
          ))}
          {lookback && <Row to={`/lookback/${lookback.weekStart}`}>{t('home.dueLookback')}</Row>}
          {waiting.map((w) => <Row key={w.id} to={`/session/${w.id}`}>{t('home.dueLogWhatHappened', { practice: pname(w.practiceId), weekday: weekdayName(w.day) })}</Row>)}
          {prepared.map((p) => (
            <Row key={p.momentId} onClick={() => memoryP6(store.data, p.momentId, today).nextPart === 'B' && startAndGo(nav, { practiceId: 'P6', part: 'B', momentId: p.momentId })}>
              {t('home.duePrepared', { memory: momentTitle(d, p.momentId) ?? '' })}
            </Row>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Door to="/happened" title={t('home.doorHappened')} sub={t('home.doorHappenedSub')} />
        <Door to="/old-picture" title={t('home.doorOldPicture')} sub={t('home.doorOldPictureSub')} />
        <Door to="/checkin" title={t('home.doorCheckin')} sub={t('home.doorCheckinSub')} />
      </div>

      {sg && !sgHidden && (
        <Card soft>
          <p><Link to={suggestionLink(sg)}>{suggestionText(sg)}</Link></p>
          <div><Button kind="quiet" small onClick={() => store.setUi({ hidden: { suggestion: today } })}>{t('common.notToday')}</Button></div>
        </Card>
      )}

      {trend.items.length > 0 && !trendHidden && (
        <Card>
          <p>{trendLine()}</p>
          <div className="flex flex-wrap gap-2">
            <LinkButton to="/effects" small>{t('trend.open')}</LinkButton>
            <Button kind="quiet" small onClick={() => store.setUi({ hidden: { trendUntil: addDays(today, 7) } })}>{t('common.notNow')}</Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-2">
        <LinkButton to="/practices">{t('home.menu')}</LinkButton>
        <LinkButton to="/effects">{t('home.effects')}</LinkButton>
        <LinkButton to="/library">{t('home.study')}</LinkButton>
        <LinkButton to="/flashcards">{flashDue > 0 ? t('home.flashDue', { n: flashDue }) : t('flash.title')}</LinkButton>
      </div>

      {backup && !backupHidden && (
        <Card>
          <h2 className="text-[1.05em]">{t('backup.title')}</h2>
          <Muted>{backup === 'first' ? t('backup.bodyFirst') : t('backup.bodyAgain', { n: diffDays(s.settings.lastExportAt!.slice(0, 10), today) })}</Muted>
          <div className="flex flex-wrap gap-2">
            <Button kind="primary" small onClick={() => void exportBackup(false)}>{t('backup.button')}</Button>
            <Button kind="quiet" small onClick={() => store.setUi({ hidden: { backupUntil: addDays(today, 7) } })}>{t('common.later')}</Button>
          </div>
        </Card>
      )}
      {s.writeError && <Muted className="text-center">{s.writeError}</Muted>}
    </div>
  );
}
