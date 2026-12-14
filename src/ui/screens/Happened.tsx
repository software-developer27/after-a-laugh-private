// R8: door "Something happened": moment → before rating → P8 → chooser → chosen practice.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, store, type Door1Draft } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Card, Label2, Muted, Page, Radio, cx } from '../components/ui';
import { RatingScreen } from '../components/Rating';
import { createMoment, currentFocus } from '../../engine/moments';
import { door1Before, finishedCount, startSession } from '../../engine/sessions';
import { door1Choices } from '../../data/practices';
import type { PracticeId, WhoLaughed } from '../../engine/types';
import { pname } from '../content';

const whoOptions: WhoLaughed[] = ['nobody', 'one', 'a_few', 'many', 'not_sure'];

export function Happened() {
  const s = useStore();
  const nav = useNavigate();
  const draft: Door1Draft = s.ui.door1 ?? { momentId: currentFocus(s.data), before: {}, stage: 'moment' };
  const setDraft = (d: Partial<Door1Draft>) => store.setUi({ door1: { ...draft, ...d } });
  useEffect(() => { if (!s.ui.door1) store.setUi({ door1: draft }); }, []); // eslint-disable-line

  const [isNew, setIsNew] = useState(false);
  const [title, setTitle] = useState('');
  const [who, setWho] = useState<WhoLaughed | ''>('');

  const close = () => { store.setUi({ door1: undefined }); nav('/'); };

  if (draft.stage === 'moment') {
    const recent = s.data.moments.filter((m) => m.status === 'active');
    return (
      <Page title={t('happened.title')} back="/">
        <h2 className="text-[1.15em]">{t('happened.pick')}</h2>
        <div className="flex flex-col gap-2">
          {recent.map((m) => <Radio key={m.id} name="m" checked={!isNew && draft.momentId === m.id} onChange={() => { setIsNew(false); setDraft({ momentId: m.id }); }}>{m.title}</Radio>)}
          <Radio name="m" checked={isNew} onChange={() => setIsNew(true)}>{t('happened.new')}</Radio>
        </div>
        {isNew && (
          <Card>
            <Label2 label={t('happened.newTitle')}><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('moment.titleHint')} /></Label2>
            <Label2 label={t('moment.whoLaughed')}>
              <div className="flex flex-wrap gap-2">
                {whoOptions.map((w) => (
                  <button key={w} type="button" aria-pressed={who === w} onClick={() => setWho(w)}
                    className={cx('tap rounded-full border px-3 py-1 text-[0.9em]', who === w ? 'border-accent bg-accent text-on-accent' : 'border-edge bg-card')}>{t(`moment.whoLaughed.${w}`)}</button>
                ))}
              </div>
            </Label2>
          </Card>
        )}
        <Button kind="primary" full disabled={isNew ? !title.trim() : false} onClick={() => {
          let momentId = draft.momentId;
          if (isNew) {
            const r = createMoment(store.data, { kind: 'recent', title: title.trim(), recent: { date: store.today(), ...(who ? { whoLaughed: who } : {}) } }, store.now());
            store.apply(r.changes); momentId = r.moment.id;
          }
          setDraft({ momentId, stage: 'before' });
        }}>{t('common.next')}</Button>
        {!recent.length && !isNew && <Button onClick={() => setDraft({ momentId: null, stage: 'before' })}>{t('common.noMoment')}</Button>}
      </Page>
    );
  }

  if (draft.stage === 'before') {
    return (
      <Page title={t('happened.title')}>
        <RatingScreen title={t('rating.before')} measuresToAsk={['sting', 'steadiness']} initial={draft.before}
          sub={draft.momentId ? t('rating.about', { 'moment title': s.data.moments.find((m) => m.id === draft.momentId)?.title ?? '' }) : t('rating.aboutNone')}
          doneLabel={t('happened.settle')}
          alt={{ label: t('happened.skipSettle'), onClick: (b) => setDraft({ before: b, p8SessionId: undefined, stage: 'chooser' }) }}
          onDone={(r) => {
            const res = startSession(store.data, { practiceId: 'P8', door: 'happened', momentId: draft.momentId, before: r }, store.now());
            store.apply(res.changes);
            store.setUi({ door1: { ...draft, before: r, p8SessionId: res.session.id, stage: 'before' } });
            nav(`/session/${res.session.id}`);
          }} />
        <Muted>{t('happened.settleBody')}</Muted>
      </Page>
    );
  }

  // chooser
  const p8 = draft.p8SessionId ? s.data.sessions.find((x) => x.id === draft.p8SessionId && x.status === 'finished') : undefined;
  const known = p8 ? p8.after : draft.before;
  const suggestP9 = !s.data.sessions.some((x) => x.practiceId === 'P9' && x.momentId === draft.momentId && x.momentId && x.status === 'finished');
  const choose = (p: PracticeId) => {
    const res = startSession(store.data, { practiceId: p, door: 'happened', momentId: draft.momentId, before: door1Before(p, known), linkedSessionId: p8?.id }, store.now());
    store.apply(res.changes);
    store.setUi({ door1: undefined });
    nav(`/session/${res.session.id}`, { replace: true });
  };
  return (
    <Page title={t('happened.chooser')} back={false}>
      <div className="flex flex-col gap-2">
        {door1Choices.map((p) => (
          <button key={p} type="button" onClick={() => choose(p)}
            className="tap flex flex-col gap-0.5 rounded-2xl border border-line bg-card px-4 py-3 text-left hover:border-accent">
            <span className="flex flex-wrap items-center gap-2 font-semibold">{pname(p)}
              {p === 'P9' && suggestP9 && <span className="rounded-full bg-accent-soft px-2 text-[0.75em] font-normal text-accent-ink">{t('happened.suggestedFirst')}</span>}
            </span>
            <span className="text-[0.9em] text-muted">{t(`happened.line.${p}`)}</span>
            <span className="text-[0.8em] text-muted">{t('common.sessions', { n: finishedCount(s.data, p) })}</span>
          </button>
        ))}
      </div>
      <Button onClick={close}>{t('happened.doneForNow')}</Button>
    </Page>
  );
}
