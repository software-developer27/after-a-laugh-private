import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, ChoiceRow, Label2, Muted, Page, Section } from '../components/ui';
import { createMoment } from '../../engine/moments';
import { requestPersist } from '../../storage/db';
import { downloadIcs } from '../ics';

export function Welcome() {
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<'recent' | 'old'>('recent');
  const [baseline, setBaseline] = useState<'on' | 'off'>('on');
  const [time, setTime] = useState(store.settings.reminderTime ?? '20:00');
  const done = () => {
    if (title.trim()) store.apply(createMoment(store.data, kind === 'old' ? { kind, title: title.trim(), old: { picture: title.trim() } } : { kind, title: title.trim() }, store.now()).changes);
    store.setSettings({ onboarded: true, baselineOn: baseline === 'on', reminderTime: time });
    void requestPersist();
    nav('/', { replace: true });
  };
  return (
    <Page title={t('welcome.title')} back={false}>
      <p className="prose-body">{t('welcome.body')}</p>
      <Section title={t('welcome.momentTitle')}>
        <Muted>{t('welcome.momentHint')}</Muted>
        <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label={t('moment.title')} placeholder={t('moment.titleHint')} />
        <ChoiceRow value={kind} onChange={setKind} label={t('moment.kind')} options={[{ value: 'recent', label: t('welcome.momentKindRecent') }, { value: 'old', label: t('welcome.momentKindOld') }]} />
      </Section>
      <Section title={t('welcome.baselineTitle')}>
        <Muted>{t('welcome.baselineBody')}</Muted>
        <ChoiceRow value={baseline} onChange={setBaseline} label={t('welcome.baselineTitle')} options={[{ value: 'on', label: t('welcome.baselineOn') }, { value: 'off', label: t('welcome.baselineOff') }]} />
      </Section>
      <Section title={t('welcome.reminderTitle')}>
        <Muted>{t('welcome.reminderBody')}</Muted>
        <div className="flex items-end gap-2">
          <Label2 label={t('welcome.reminderTime')}><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-32" /></Label2>
          <Button onClick={() => downloadIcs('after-the-laugh-checkin.ics', [{ uid: 'checkin-daily', day: store.today(), time, daily: true, minutes: 5, summary: t('ics.checkin.summary'), description: t('ics.checkin.description') }])}>{t('welcome.reminderButton')}</Button>
        </div>
      </Section>
      <Button kind="primary" full onClick={done}>{t('welcome.done')}</Button>
    </Page>
  );
}
