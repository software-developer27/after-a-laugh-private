// Practice log: every entry in date order; edit date or delete (R1 way past, R24).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, ChoiceRow, Muted, Page, confirmSheet } from '../components/ui';
import { put, del } from '../../engine/changes';
import { formatDay, formatTime } from '../../engine/time';
import { momentTitle } from '../../engine/moments';
import { practices } from '../../data/practices';
import { pname } from '../content';
import { mname } from '../format';
import type { StoreName } from '../../engine/types';
import { resultMeasure } from '../../engine/sessions';

type Filter = 'all' | 'checkins' | 'sessions' | 'pictures' | 'lookbacks';
interface Entry { store: StoreName; id: string; day: string; at: string; kind: Filter; line: string; to?: string; momentId?: string | null; practiceId?: string; rec: any }

export function LogScreen() {
  const s = useStore();
  const [f, setF] = useState<Filter>('all');
  const [practice, setPractice] = useState('');
  const [moment, setMoment] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const d = s.data;
  const all: Entry[] = [
    ...d.checkins.map((c) => ({ store: 'checkins' as const, id: c.id, day: c.day, at: c.at, kind: 'checkins' as const, momentId: c.momentId, rec: c,
      line: `${t('checkin.title')}: ${['sting', 'replay', 'urge_hide'].map((m) => `${mname(m as 'sting')} ${c.ratings[m as 'sting'] ?? '–'}`).join(' · ')}${c.late ? ` (${t('common.late')})` : ''}` })),
    ...d.sessions.map((x) => {
      const r = resultMeasure(x);
      return { store: 'sessions' as const, id: x.id, day: x.day, at: x.startedAt, kind: 'sessions' as const, momentId: x.momentId, practiceId: x.practiceId, rec: x, to: `/session/${x.id}`,
        line: `${pname(x.practiceId)}${x.part ? ` (${x.part})` : ''}${r ? ` · ${mname(r.measure)} ${r.before} → ${r.after}` : ''}${x.status !== 'finished' ? ` · ${x.status === 'unfinished' ? t('session.unfinished') : x.status === 'not_logged' ? t('session.notLogged') : x.status}` : ''}` };
    }),
    ...d.imageLogs.map((l) => ({ store: 'imageLogs' as const, id: l.id, day: l.day, at: l.at, kind: 'pictures' as const, momentId: l.momentId, rec: l,
      line: `${t('oldpic.title')}: ${mname('image_distress')} ${l.ratings.image_distress ?? '–'}` })),
    ...d.lookbacks.filter((l) => l.status !== 'due').map((l) => ({ store: 'lookbacks' as const, id: l.id, day: l.weekStart, at: l.doneAt ?? l.weekStart, kind: 'lookbacks' as const, rec: l, to: `/lookback/${l.weekStart}`,
      line: `${t('lookback.title', { date: formatDay(l.weekStart) })} · ${l.status === 'missed' ? t('lookback.missed') : l.status}` })),
  ];
  const entries = all.filter((e) => (f === 'all' || e.kind === f) && (!practice || e.practiceId === practice) && (!moment || e.momentId === moment))
    .sort((a, b) => (a.at < b.at ? 1 : -1));

  const changeDate = (e: Entry, day: string) => {
    if (!day) return;
    if (e.store === 'checkins' && d.checkins.some((c) => c.day === day && c.id !== e.id)) return;
    store.apply([put(e.store, { ...e.rec, day, ...(e.store === 'checkins' ? { editedAt: store.now().toISOString() } : { updatedAt: store.now().toISOString() }) })]);
  };
  return (
    <Page title={t('log.title')}>
      <ChoiceRow value={f} onChange={setF} label={t('log.title')} options={[
        { value: 'all', label: t('log.filterAll') }, { value: 'checkins', label: t('log.filterCheckins') }, { value: 'sessions', label: t('log.filterSessions') },
        { value: 'pictures', label: t('log.filterPictures') }, { value: 'lookbacks', label: t('log.filterLookbacks') }]} />
      <div className="grid grid-cols-2 gap-2">
        <select value={practice} onChange={(e) => setPractice(e.target.value)} aria-label="Practice"><option value="">{t('practices.title')}: {t('log.filterAll')}</option>{practices.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select value={moment} onChange={(e) => setMoment(e.target.value)} aria-label={t('moments.title')}><option value="">{t('moments.title')}: {t('log.filterAll')}</option>{d.moments.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}</select>
      </div>
      {!entries.length && <Muted>{t('log.empty')}</Muted>}
      <ul className="flex flex-col gap-2">
        {entries.map((e) => (
          <li key={e.id} className="flex flex-col gap-2 rounded-xl border border-line bg-card px-3 py-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-[0.8em] text-muted">{formatDay(e.day)} · {formatTime(e.at)}{e.momentId !== undefined ? ` · ${momentTitle(d, e.momentId) ?? t('common.noMoment')}` : ''}</span>
                {e.to ? <Link to={e.to}>{e.line}</Link> : <span>{e.line}</span>}
                {e.rec.note && <span className="text-[0.85em] text-muted">{e.rec.note}</span>}
              </div>
              <Button small kind="quiet" onClick={() => setEditing(editing === e.id ? null : e.id)}>{t('common.edit')}</Button>
            </div>
            {editing === e.id && (
              <div className="flex flex-wrap items-end gap-2 border-t border-line pt-2">
                {e.store !== 'lookbacks' && (
                  <label className="flex flex-col gap-1 text-[0.85em]">{t('log.editDate')}
                    <input type="date" className="w-44" defaultValue={e.day} onChange={(ev) => changeDate(e, ev.target.value)} />
                  </label>
                )}
                {e.store === 'checkins' && <Link to={`/checkin/${e.day}`} className="text-[0.9em]">{t('common.edit')}</Link>}
                <Button small onClick={() => confirmSheet(t('common.confirmDelete'), t('common.delete'), () => store.apply([del(e.store, e.id)]))}>{t('common.delete')}</Button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Page>
  );
}
