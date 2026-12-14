// R16: weekly look-back with the week's numbers, Self-blame, one question and (monthly) the monthly section.
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Card, Label2, Muted, Page, Section } from '../components/ui';
import { RatingPad } from '../components/Rating';
import { weekNumbers } from '../../engine/effects';
import { includesMonthly, QUESTIONS } from '../../engine/lookbacks';
import { currentFocus, momentTitle } from '../../engine/moments';
import { addDays, formatDay, monthOf } from '../../engine/time';
import { fmt1 } from '../../engine/stats';
import { put } from '../../engine/changes';
import { uid } from '../../engine/time';
import { changeWords, mname } from '../format';
import { pname } from '../content';
import type { LookBack, Rating } from '../../engine/types';

export function LookbackScreen() {
  const s = useStore();
  const nav = useNavigate();
  const { week } = useParams();
  const existing = s.data.lookbacks.find((l) => l.weekStart === week);
  const lb: LookBack = existing ?? { id: uid('l'), weekStart: week!, status: 'due', ratings: {}, questionId: QUESTIONS[s.data.lookbacks.length % 8] };
  const [blame, setBlame] = useState<Rating | undefined>(lb.ratings.self_blame);
  const [answer, setAnswer] = useState(lb.answer ?? '');
  const [note, setNote] = useState(lb.note ?? '');
  const [monthly, setMonthly] = useState(lb.monthly ?? {});
  const n = weekNumbers(s.data, lb.weekStart);
  const focus = currentFocus(s.data);
  const today = s.today();
  const showMonthly = includesMonthly(s.data, lb, today);

  // monthly numbers: last calendar month
  const lastMonth = monthOf(addDays(`${monthOf(today)}-01`, -1));
  const inLast = (day: string) => monthOf(day) === lastMonth;
  const tagCounts = new Map<string, number>();
  for (const e of [...s.data.checkins, ...s.data.sessions, ...s.data.imageLogs]) if (inLast(e.day)) for (const tg of e.tags) tagCounts.set(tg, (tagCounts.get(tg) ?? 0) + 1);
  const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} (${v})`).join(', ') || '–';
  const offLast = s.data.avoided.filter((a) => a.offDay && inLast(a.offDay)).length;
  const pics = s.data.imageLogs.filter((l) => inLast(l.day)).length;

  const save = (status: 'done' | 'skipped') => {
    store.apply([put('lookbacks', {
      ...lb, status, doneAt: store.now().toISOString(),
      ratings: blame === undefined ? {} : { self_blame: blame },
      answer: answer.trim() || undefined, note: note.trim() || undefined,
      ...(showMonthly && status === 'done' ? { monthly } : {}),
    })]);
    nav('/');
  };

  return (
    <Page title={t('lookback.title', { date: formatDay(lb.weekStart) })}>
      {lb.status === 'missed' && <Muted>{t('lookback.missed')}</Muted>}
      <Section title={t('lookback.numbers')}>
        <p>{t('lookback.checkins', { n: n.checkinDays })}</p>
        <p>{t('lookback.means', { s: fmt1(n.sting.mean), r: fmt1(n.replay.mean), u: fmt1(n.urge_hide.mean) })} <span className="text-muted">({t('common.count', { n: n.sting.n })})</span></p>
        <h3 className="font-semibold">{t('lookback.sessions')}</h3>
        {n.per.length ? (
          <ul className="flex flex-col gap-1">{n.per.map((p) => (
            <li key={p.practice}>{t('lookback.sessionLine', { practice: pname(p.practice), n: p.n, measure: mname(p.measure), x: p.change == null ? '–' : changeWords(p.change) })} <span className="text-muted">({t('common.count', { n: p.changeN })})</span></li>
          ))}</ul>
        ) : <Muted>{t('lookback.noSessions')}</Muted>}
      </Section>
      <Section>
        {focus && <Muted>{t('lookback.selfBlame', { title: momentTitle(s.data, focus)! })}</Muted>}
        <RatingPad measure="self_blame" value={blame} onChange={setBlame} />
      </Section>
      <Section title={t('lookback.question')}>
        <Label2 label={t(`lb.q.${lb.questionId}`)}><textarea value={answer} onChange={(e) => setAnswer(e.target.value)} /></Label2>
      </Section>
      {showMonthly && (
        <Card soft>
          <h2 className="text-[1.05em]">{t('lookback.monthly')}</h2>
          <Label2 label={t('lb.month.themes', { 'top tags with counts': topTags })}><textarea value={monthly.themes ?? ''} onChange={(e) => setMonthly({ ...monthly, themes: e.target.value })} /></Label2>
          <Label2 label={t('lb.month.avoided', { n: s.data.avoided.filter((a) => !a.offDay).length, m: offLast })}><textarea value={monthly.avoided ?? ''} onChange={(e) => setMonthly({ ...monthly, avoided: e.target.value })} /></Label2>
          <Label2 label={t('lb.month.trust')}><textarea value={monthly.trust ?? ''} onChange={(e) => setMonthly({ ...monthly, trust: e.target.value })} /></Label2>
          <Label2 label={t('lb.month.pictures', { n: pics })}><textarea value={monthly.pictures ?? ''} onChange={(e) => setMonthly({ ...monthly, pictures: e.target.value })} /></Label2>
        </Card>
      )}
      <Label2 label={t('lookback.note')}><textarea value={note} onChange={(e) => setNote(e.target.value)} /></Label2>
      <Button kind="primary" full onClick={() => save('done')}>{t('lookback.save')}</Button>
      {lb.status === 'due' && <Button kind="quiet" onClick={() => save('skipped')}>{t('lookback.skip')}</Button>}
    </Page>
  );
}
