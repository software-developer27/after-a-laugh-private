import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Card, Label2, Muted, Page, TagPicker } from '../components/ui';
import { RatingPad } from '../components/Rating';
import { currentFocus, momentTitle, createMoment, setFocus } from '../../engine/moments';
import { canAddPast, checkinFor, saveCheckin } from '../../engine/checkins';
import { checkinMeasures, themeTags } from '../../data/measures';
import { addDays, formatDay, weekdayName } from '../../engine/time';
import type { CheckIn, MeasureId } from '../../engine/types';

export function Checkin() {
  const s = useStore();
  const nav = useNavigate();
  const { day: dayParam } = useParams();
  const today = s.today();
  const day = dayParam && (canAddPast(today, dayParam) || checkinFor(s.data, dayParam)) ? dayParam : today;
  const existing = checkinFor(s.data, day);
  const focus = currentFocus(s.data);
  const [momentId, setMomentId] = useState<string | null | undefined>(existing ? existing.momentId : focus ?? undefined);
  const [ratings, setRatings] = useState<CheckIn['ratings']>(existing?.ratings ?? {});
  const [tags, setTags] = useState<string[]>(existing?.tags ?? []);
  const [note, setNote] = useState(existing?.note ?? '');
  const [newTitle, setNewTitle] = useState('');
  const [naming, setNaming] = useState(false);
  const complete = checkinMeasures.every((m) => ratings[m as 'sting'] !== undefined);

  const save = () => {
    store.apply(saveCheckin(store.data, { day, momentId: momentId ?? null, ratings, tags, note: note.trim() || undefined }, store.now(), today));
    nav('/', { replace: true, state: { flash: t('checkin.saved') } });
  };
  const nameMoment = () => {
    if (!newTitle.trim()) return;
    const { moment, changes } = createMoment(store.data, { kind: 'recent', title: newTitle.trim() }, store.now());
    store.apply(changes);
    store.apply(setFocus(store.data, moment.id, store.now()));
    setMomentId(moment.id); setNaming(false);
  };

  return (
    <Page title={t('checkin.title')}>
      {day !== today && <Muted>{weekdayName(day)}, {formatDay(day)}{!existing || existing.late ? ` · ${t('common.late')}` : ''}</Muted>}
      {existing && <Muted>{t('checkin.editing')}</Muted>}
      {momentId === undefined ? (
        <Card>
          <p>{t('checkin.noFocus')}</p>
          {naming ? (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); nameMoment(); }}>
              <input autoFocus value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={t('moment.titleHint')} aria-label={t('moment.title')} />
              <Button type="submit" kind="primary">{t('common.save')}</Button>
            </form>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button kind="primary" onClick={() => setNaming(true)}>{t('checkin.nameMoment')}</Button>
              <Button onClick={() => setMomentId(null)}>{t('checkin.withoutMoment')}</Button>
            </div>
          )}
        </Card>
      ) : (
        <>
          <p className="text-[0.95em] text-muted">{momentId ? t('checkin.about', { title: momentTitle(s.data, momentId)! }) : t('rating.aboutNone')}</p>
          {checkinMeasures.map((m) => (
            <RatingPad key={m} measure={m as MeasureId} value={ratings[m as 'sting']} onChange={(v) => setRatings({ ...ratings, [m]: v })} />
          ))}
          <Button kind="primary" full disabled={!complete} onClick={save}>{t('checkin.save')}</Button>
          <details className="flex flex-col gap-3">
            <summary className="tap cursor-pointer py-2 text-accent-ink">{t('checkin.tags')} · {t('checkin.note')}</summary>
            <div className="flex flex-col gap-4 pt-2">
              <Label2 label={t('checkin.tags')}><TagPicker value={tags} onChange={setTags} tags={s.settings.myTags} suggested={themeTags} /></Label2>
              <Label2 label={t('checkin.note')}><textarea value={note} onChange={(e) => setNote(e.target.value)} aria-label={t('checkin.note')} /></Label2>
              <Button full onClick={save} disabled={!complete}>{t('checkin.save')}</Button>
            </div>
          </details>
        </>
      )}
      {day === today && (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <Muted>{t('checkin.addPast')} · {t('checkin.pastLimit')}</Muted>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3].map((i) => {
              const d = addDays(today, -i);
              return <Link key={d} className="rounded-full border border-line bg-card px-3 py-1 text-[0.88em] no-underline" to={`/checkin/${d}`}>{weekdayName(d)} {formatDay(d).split(' ').slice(0, 2).join(' ')}{checkinFor(s.data, d) ? ' ✓' : ''}</Link>;
            })}
          </div>
        </div>
      )}
    </Page>
  );
}
