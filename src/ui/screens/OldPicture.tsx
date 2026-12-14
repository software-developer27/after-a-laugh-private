// R9: door "An old picture came back".
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Card, Label2, Muted, Page, Radio, TagPicker } from '../components/ui';
import { RatingPad } from '../components/Rating';
import { createMoment } from '../../engine/moments';
import { logImage, p3FieldsFromBelief, linkLog } from '../../engine/door2';
import { memoryP6 } from '../../engine/p6';
import { themeTags } from '../../data/measures';
import type { ImageLog, Rating } from '../../engine/types';
import { startAndGo } from '../actions';

export function OldPicture() {
  const s = useStore();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const olds = s.data.moments.filter((m) => m.kind === 'old' && m.status === 'active');
  const [memoryId, setMemoryId] = useState<string | null>(params.get('memory') ?? olds[0]?.id ?? null);
  const [isNew, setIsNew] = useState(olds.length === 0);
  const [picture, setPicture] = useState('');
  const [age, setAge] = useState('');
  const [distress, setDistress] = useState<Rating | undefined>();
  const [whereNow, setWhereNow] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [log, setLog] = useState<ImageLog | null>(null);

  if (log) {
    const m = s.data.moments.find((x) => x.id === log.momentId);
    const st = memoryP6(s.data, log.momentId, s.today());
    const p6Label = st.nextPart === 'C' ? t('oldpic.rescriptingFollowup') : st.nextPart === 'B' ? t('oldpic.rescriptingPrepared') : t('oldpic.rescripting');
    return (
      <Page title={t('oldpic.title')}>
        <Card soft><p>{t('oldpic.saved')}</p></Card>
        <h2 className="text-[1.15em]">{t('oldpic.next')}</h2>
        <Button full onClick={() => {
          const sess = startAndGo(nav, { practiceId: 'P3', door: 'old_picture', momentId: log.momentId, fields: p3FieldsFromBelief(m) });
          store.apply(linkLog(log, sess.id));
        }}>{t('oldpic.thoughtRecord')}</Button>
        {!m?.old?.beliefSentence && <Muted>{t('oldpic.noBelief')}</Muted>}
        <Button full onClick={() => {
          if (st.nextPart === 'C' && st.followUpDue) { nav(`/followup/${st.followUpDue.id}`); return; }
          const sess = startAndGo(nav, { practiceId: 'P6', part: st.nextPart === 'B' ? 'B' : 'A', door: 'old_picture', momentId: log.momentId });
          store.apply(linkLog(log, sess.id));
        }}>{p6Label}</Button>
        <Button kind="quiet" onClick={() => nav('/')}>{t('oldpic.justLog')}</Button>
      </Page>
    );
  }

  const canSave = (isNew ? picture.trim() : memoryId) && distress !== undefined;
  const save = () => {
    let id = memoryId;
    if (isNew) {
      const r = createMoment(store.data, { kind: 'old', title: picture.trim(), old: { picture: picture.trim(), ...(age ? { ageThen: Number(age) } : {}) } }, store.now());
      store.apply(r.changes); id = r.moment.id;
    }
    const r = logImage({ momentId: id!, imageDistress: distress, whereNow: whereNow.trim() || undefined, tags }, store.now());
    store.apply(r.changes);
    setLog(r.log);
  };

  return (
    <Page title={t('oldpic.title')}>
      <h2 className="text-[1.15em]">{t('oldpic.which')}</h2>
      <div className="flex flex-col gap-2">
        {olds.map((m) => <Radio key={m.id} name="mem" checked={!isNew && memoryId === m.id} onChange={() => { setIsNew(false); setMemoryId(m.id); }}>{m.title}</Radio>)}
        <Radio name="mem" checked={isNew} onChange={() => setIsNew(true)}>{t('oldpic.new')}</Radio>
      </div>
      {isNew && (
        <Card>
          <Label2 label={t('moment.picture')}><input value={picture} onChange={(e) => setPicture(e.target.value)} placeholder={t('moment.pictureHint')} /></Label2>
          <Label2 label={t('moment.ageThen')}><input type="number" inputMode="numeric" className="w-24" value={age} onChange={(e) => setAge(e.target.value)} /></Label2>
        </Card>
      )}
      <RatingPad measure="image_distress" value={distress} onChange={setDistress} />
      <Label2 label={t('oldpic.whereNow')}><input value={whereNow} onChange={(e) => setWhereNow(e.target.value)} /></Label2>
      <Label2 label={t('session.tagsLabel')}><TagPicker value={tags} onChange={setTags} tags={s.settings.myTags} suggested={themeTags} /></Label2>
      <Button kind="primary" full disabled={!canSave} onClick={save}>{t('common.save')}</Button>
    </Page>
  );
}
