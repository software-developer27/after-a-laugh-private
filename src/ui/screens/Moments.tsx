import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import type { Moment, Relationship, WhoLaughed } from '../../engine/types';
import { Button, Card, ChoiceRow, Label2, Muted, Page, Section, confirmSheet } from '../components/ui';
import { createMoment, currentFocus, setFocus, restMoment, wakeMoment, deleteMoment } from '../../engine/moments';
import { memoryP6 } from '../../engine/p6';
import { put } from '../../engine/changes';
import { formatDay } from '../../engine/time';
import { isNum } from '../../engine/stats';
import { pname } from '../content';

const who: WhoLaughed[] = ['nobody', 'one', 'a_few', 'many', 'not_sure'];
const rels: Relationship[] = ['stranger', 'acquaintance', 'friend', 'partner', 'family', 'colleague', 'boss_or_teacher', 'other'];

export function MomentRow({ m }: { m: Moment }) {
  const s = useStore();
  const focus = currentFocus(s.data) === m.id;
  return (
    <li className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2">
      <Link to={`/moment/${m.id}`} className="flex-1 text-ink no-underline">{m.title}</Link>
      {focus ? <span className="rounded-full bg-accent-soft px-2 text-[0.8em] text-accent-ink">{t('moments.isFocus')}</span>
        : <Button small onClick={() => store.apply(setFocus(store.data, m.id, store.now()))}>{t('moments.makeFocus')}</Button>}
    </li>
  );
}

export function MomentsScreen() {
  const s = useStore();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<'recent' | 'old'>('recent');
  const active = s.data.moments.filter((m) => m.status === 'active');
  const resting = s.data.moments.filter((m) => m.status === 'resting');
  const add = () => {
    if (!title.trim()) return;
    store.apply(createMoment(store.data, kind === 'old' ? { kind, title: title.trim(), old: { picture: title.trim() } } : { kind, title: title.trim(), recent: { date: store.today() } }, store.now()).changes);
    setTitle(''); setAdding(false);
  };
  return (
    <Page title={t('moments.title')}>
      {s.data.moments.length === 0 && <Muted>{t('moments.empty')}</Muted>}
      {adding ? (
        <Card>
          <Label2 label={t('moment.title')}><input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('moment.titleHint')} /></Label2>
          <ChoiceRow value={kind} onChange={setKind} label={t('moment.kind')} options={[{ value: 'recent', label: t('welcome.momentKindRecent') }, { value: 'old', label: t('welcome.momentKindOld') }]} />
          <div className="flex gap-2"><Button kind="primary" onClick={add}>{t('common.save')}</Button><Button kind="quiet" onClick={() => setAdding(false)}>{t('common.cancel')}</Button></div>
        </Card>
      ) : <Button onClick={() => setAdding(true)}>{t('moments.add')}</Button>}
      <Section title={t('moments.recent')}><ul className="flex flex-col gap-2">{active.filter((m) => m.kind === 'recent').map((m) => <MomentRow key={m.id} m={m} />)}</ul></Section>
      <Section title={t('moments.old')}><ul className="flex flex-col gap-2">{active.filter((m) => m.kind === 'old').map((m) => <MomentRow key={m.id} m={m} />)}</ul></Section>
      {resting.length > 0 && (
        <details>
          <summary className="tap cursor-pointer py-2 font-semibold">{t('moments.resting')} ({resting.length})</summary>
          <ul className="flex flex-col gap-2 pt-2">{resting.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2">
              <Link to={`/moment/${m.id}`} className="flex-1 text-ink no-underline">{m.title}</Link>
              <Button small onClick={() => store.apply(wakeMoment(store.data, m.id, store.now()))}>{t('moments.wake')}</Button>
            </li>))}
          </ul>
        </details>
      )}
    </Page>
  );
}

function MiniLine({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const w = 300, h = 60;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * (w - 8) + 4},${h - 4 - (v / 10) * (h - 8)}`).join(' ');
  return <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-sm" role="img" aria-label="Sting in check-ins"><polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth={2} /></svg>;
}

export function MomentDetail() {
  const s = useStore();
  const nav = useNavigate();
  const { id } = useParams();
  const m = s.data.moments.find((x) => x.id === id);
  if (!m) return <Page title="–"><Muted>{t('common.deletedMoment')}</Muted></Page>;
  const upd = (patch: Partial<Moment>) => { const cur = store.data.moments.find((x) => x.id === m.id)!; store.apply([put('moments', { ...cur, ...patch, updatedAt: store.now().toISOString() })]); };
  const updRecent = (patch: Partial<NonNullable<Moment['recent']>>) => upd({ recent: { ...m.recent, ...patch } });
  const updOld = (patch: Partial<NonNullable<Moment['old']>>) => upd({ old: { picture: m.old?.picture ?? '', ...m.old, ...patch } });
  const sessions = s.data.sessions.filter((x) => x.momentId === m.id).sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));
  const checkins = s.data.checkins.filter((c) => c.momentId === m.id).sort((a, b) => (a.day < b.day ? -1 : 1));
  const logs = s.data.imageLogs.filter((l) => l.momentId === m.id);
  const focus = currentFocus(s.data) === m.id;
  const st = m.kind === 'old' ? memoryP6(s.data, m.id, s.today()) : null;
  return (
    <Page title={m.title}>
      <div className="flex flex-wrap gap-2">
        {focus ? <span className="rounded-full bg-accent-soft px-3 py-1 text-[0.85em] text-accent-ink">{t('moments.isFocus')}</span> : <Button small onClick={() => store.apply(setFocus(store.data, m.id, store.now()))}>{t('moments.makeFocus')}</Button>}
        {m.status === 'active' ? <Button small kind="quiet" onClick={() => store.apply(restMoment(store.data, m.id, store.now()))}>{t('moments.rest')}</Button>
          : <Button small onClick={() => store.apply(wakeMoment(store.data, m.id, store.now()))}>{t('moments.wake')}</Button>}
      </div>
      <Card>
        <Label2 label={t('moment.title')}><input defaultValue={m.title} onBlur={(e) => e.target.value.trim() && upd({ title: e.target.value.trim() })} /></Label2>
        <ChoiceRow value={m.kind} onChange={(k) => upd({ kind: k, ...(k === 'old' && !m.old ? { old: { picture: m.title } } : {}) })} label={t('moment.kind')} options={[{ value: 'recent', label: t('welcome.momentKindRecent') }, { value: 'old', label: t('welcome.momentKindOld') }]} />
        {m.kind === 'recent' ? (
          <>
            <Label2 label={t('moment.date')}><input type="date" className="w-48" defaultValue={m.recent?.date} onBlur={(e) => updRecent({ date: e.target.value || undefined })} /></Label2>
            <Label2 label={t('moment.place')}><input defaultValue={m.recent?.place} onBlur={(e) => updRecent({ place: e.target.value })} /></Label2>
            <Label2 label={t('moment.what')}><textarea defaultValue={m.recent?.whatHappened} onBlur={(e) => updRecent({ whatHappened: e.target.value })} /></Label2>
            <Label2 label={t('moment.whoLaughed')}>
              <select value={m.recent?.whoLaughed ?? ''} onChange={(e) => updRecent({ whoLaughed: (e.target.value || undefined) as WhoLaughed })}>
                <option value="">–</option>{who.map((w) => <option key={w} value={w}>{t(`moment.whoLaughed.${w}`)}</option>)}
              </select>
            </Label2>
            <Label2 label={t('moment.laughedWho')}><input defaultValue={m.recent?.laughedWho} onBlur={(e) => updRecent({ laughedWho: e.target.value })} /></Label2>
            <Label2 label={t('moment.relationship')}>
              <select value={m.recent?.relationship ?? ''} onChange={(e) => updRecent({ relationship: (e.target.value || undefined) as Relationship })}>
                <option value="">–</option>{rels.map((r) => <option key={r} value={r}>{t(`moment.relationship.${r}`)}</option>)}
              </select>
            </Label2>
            <Label2 label={t('moment.value')}><input defaultValue={m.recent?.valueTargeted} placeholder={t('moment.valueHint')} onBlur={(e) => updRecent({ valueTargeted: e.target.value })} /></Label2>
          </>
        ) : (
          <>
            <Label2 label={t('moment.picture')}><input defaultValue={m.old?.picture} placeholder={t('moment.pictureHint')} onBlur={(e) => updOld({ picture: e.target.value })} /></Label2>
            <Label2 label={t('moment.ageThen')}><input type="number" className="w-24" defaultValue={m.old?.ageThen} onBlur={(e) => updOld({ ageThen: e.target.value ? Number(e.target.value) : undefined })} /></Label2>
            <Label2 label={t('moment.belief')}><input defaultValue={m.old?.beliefSentence} placeholder={t('moment.beliefHint')} onBlur={(e) => updOld({ beliefSentence: e.target.value || undefined })} /></Label2>
          </>
        )}
      </Card>
      {st && (
        <Section title={t('moment.p6')}>
          <Muted>{st.lastB ? t('moment.p6Done', { date: formatDay(st.lastB.day), status: st.followUp?.status ?? '–' }) : st.lastA ? t('moment.p6Prepared', { date: formatDay(st.lastA.day) }) : t('moment.p6NotStarted')}</Muted>
          <Button small onClick={() => nav(`/old-picture?memory=${m.id}`)}>{t('home.doorOldPicture')}</Button>
        </Section>
      )}
      <Section title={t('moment.focusLine')}>
        <MiniLine values={checkins.map((c) => c.ratings.sting).filter(isNum)} />
        <Muted>{t('common.count', { n: checkins.length })}</Muted>
      </Section>
      {logs.length > 0 && <Section title={t('moment.imageLogs')}><Muted>{t('common.count', { n: logs.length })}</Muted></Section>}
      <Section title={t('moment.sessions')}>
        <ul className="flex flex-col gap-1">{sessions.map((x) => <li key={x.id}><Link to={`/session/${x.id}`}>{formatDay(x.day)} · {pname(x.practiceId)}{x.part ? ` (${x.part})` : ''}</Link></li>)}</ul>
        {!sessions.length && <Muted>–</Muted>}
      </Section>
      <Button kind="quiet" onClick={() => confirmSheet(t('common.confirmDelete'), t('common.delete'), () => { store.apply(deleteMoment(store.data, m.id, store.now())); nav('/moments'); })}>{t('common.delete')}</Button>
    </Page>
  );
}
