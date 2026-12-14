import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Muted, Page } from '../components/ui';
import { RatingScreen } from '../components/Rating';
import { followUpMeasures } from '../../data/measures';
import { followUpDaysAfter, isLate } from '../../engine/p6';
import { momentTitle } from '../../engine/moments';
import { p6FollowupField } from '../../data/practices';
import { pname } from '../content';
import { put } from '../../engine/changes';

export function FollowUpScreen() {
  const s = useStore();
  const nav = useNavigate();
  const { fid } = useParams();
  const f = s.data.followUps.find((x) => x.id === fid);
  const [text, setText] = useState('');
  if (!f) return <Page title={t('home.dueFollowup', { practice: '' })}><Muted>–</Muted></Page>;
  const n = followUpDaysAfter(f, s.data, s.now());
  const session = s.data.sessions.find((x) => x.id === f.sessionId);
  const memory = momentTitle(s.data, f.momentId ?? session?.momentId) ?? '';
  const intro = f.practiceId === 'P6' ? t('p6.followupIntro', { memory }) : t('rating.followupIntro', { n, practice: pname(f.practiceId) });
  const belief = s.data.moments.find((m) => m.id === (f.momentId ?? session?.momentId))?.old?.beliefSentence;
  const save = (r: typeof f.ratings, status: 'done' | 'skipped') => {
    const days = followUpDaysAfter(f, store.data, store.now());
    store.apply([put('followUps', { ...f, status, ratings: r, doneAt: store.now().toISOString(), daysAfter: days })]);
    if (f.practiceId === 'P6' && text.trim() && session) store.apply([put('sessions', { ...session, fields: { ...session.fields, [p6FollowupField.id]: text.trim() } })]);
    nav('/');
  };
  return (
    <Page title={f.practiceId === 'P6' ? t('p6.partC') : t('home.dueFollowup', { practice: pname(f.practiceId) })}>
      {isLate(n) && <Muted>{t('p6.lateNote', { n })}</Muted>}
      <RatingScreen title={intro} measuresToAsk={followUpMeasures[f.practiceId]} belief={belief} doneLabel={t('common.save')}
        onDone={(r) => save(r, 'done')}
        extra={f.practiceId === 'P6' ? (
          <label className="flex flex-col gap-1"><span className="font-medium">{p6FollowupField.label}</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} /></label>) : undefined} />
      <Button kind="quiet" onClick={() => save({}, 'skipped')}>{f.practiceId === 'P6' ? t('p6.followupSkip') : t('common.skip')}</Button>
    </Page>
  );
}
