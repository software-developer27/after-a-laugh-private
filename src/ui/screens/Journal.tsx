import { useState } from 'react';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import type { AvoidedItem, JournalEntry } from '../../engine/types';
import { Button, Card, ChoiceRow, Label2, Muted, Page, TagPicker, confirmSheet, cx } from '../components/ui';
import { put, del } from '../../engine/changes';
import { formatDay, uid, appDay } from '../../engine/time';
import { journalStarters } from '../../data/reference';
import { themeTags } from '../../data/measures';

type JFilter = 'all' | JournalEntry['kind'];

function Editor({ entry, onClose }: { entry: JournalEntry; onClose: () => void }) {
  const s = useStore();
  const [title, setTitle] = useState(entry.title ?? '');
  const [text, setText] = useState(entry.text);
  const [tags, setTags] = useState(entry.tags);
  const [placeholder] = useState(() => (entry.kind === 'trust' ? t('trust.bodyPrompt') : journalStarters[Math.floor(Math.random() * journalStarters.length)]));
  const save = () => {
    if (!text.trim() && !title.trim()) { onClose(); return; }
    store.apply([put('journal', { ...entry, title: title.trim() || undefined, text, tags, updatedAt: store.now().toISOString() })]);
    onClose();
  };
  return (
    <Card>
      <Label2 label={entry.kind === 'trust' ? t('trust.titlePrompt') : t('journal.titleField')}><input value={title} onChange={(e) => setTitle(e.target.value)} /></Label2>
      <textarea value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} aria-label={t('journal.new')} className="min-h-[12rem]" />
      <TagPicker value={tags} onChange={setTags} tags={s.settings.myTags} suggested={themeTags} />
      <div className="flex gap-2"><Button kind="primary" onClick={save}>{t('common.save')}</Button><Button kind="quiet" onClick={onClose}>{t('common.cancel')}</Button></div>
    </Card>
  );
}

export function JournalScreen() {
  const s = useStore();
  const [f, setF] = useState<JFilter>('all');
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const entries = s.data.journal.filter((j) => f === 'all' || j.kind === f).sort((a, b) => (a.at < b.at ? 1 : -1));
  const newEntry = (kind: JournalEntry['kind']) => setEditing({ id: uid('j'), at: store.now().toISOString(), kind, text: '', tags: [] });
  return (
    <Page title={t('journal.title')}>
      <div className="flex flex-wrap gap-2">
        <Button kind="primary" onClick={() => newEntry('free')}>{t('journal.new')}</Button>
        <Button onClick={() => newEntry('trust')}>{t('journal.filter.trust')}</Button>
      </div>
      {editing && <Editor entry={editing} onClose={() => setEditing(null)} />}
      <div className="-mx-1 flex gap-1 overflow-x-auto">
        {(['all', 'free', 'trust', 'anger_page', 'what_it_took'] as JFilter[]).map((k) => (
          <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}
            className={cx('tap whitespace-nowrap rounded-full px-3 py-1 text-[0.85em]', f === k ? 'bg-accent text-on-accent' : 'border border-line bg-card')}>
            {k === 'all' ? t('log.filterAll') : t(`journal.filter.${k === 'anger_page' ? 'anger' : k === 'what_it_took' ? 'took' : k}`)}
          </button>
        ))}
      </div>
      {!entries.length && <Muted>{t('journal.empty')}</Muted>}
      <ul className="flex flex-col gap-3">
        {entries.map((j) => (
          <li key={j.id} className="flex flex-col gap-1 rounded-xl border border-line bg-card px-4 py-3">
            <span className="text-[0.8em] text-muted">{formatDay(appDay(new Date(j.at)))} · {j.kind === 'free' ? t('journal.filter.free') : t(`journal.filter.${j.kind === 'anger_page' ? 'anger' : j.kind === 'what_it_took' ? 'took' : 'trust'}`)}</span>
            {j.title && <strong>{j.title}</strong>}
            <p className="prose-body whitespace-pre-line">{j.text}</p>
            {j.tags.length > 0 && <span className="text-[0.8em] text-muted">{j.tags.join(' · ')}</span>}
            <div className="flex gap-2">
              <Button small kind="quiet" onClick={() => setEditing(j)}>{t('common.edit')}</Button>
              <Button small kind="quiet" onClick={() => confirmSheet(t('common.confirmDelete'), t('common.delete'), () => store.apply([del('journal', j.id)]))}>{t('common.delete')}</Button>
            </div>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function AvoidedScreen() {
  const s = useStore();
  const [label, setLabel] = useState('');
  const [kind, setKind] = useState<AvoidedItem['kind']>('place');
  const add = () => {
    if (!label.trim()) return;
    store.apply([put('avoided', { id: uid('a'), label: label.trim(), kind, addedDay: store.today() })]);
    setLabel('');
  };
  const items = [...s.data.avoided].sort((a, b) => (a.offDay ? 1 : 0) - (b.offDay ? 1 : 0) || (a.addedDay < b.addedDay ? 1 : -1));
  return (
    <Page title={t('avoided.title')}>
      <Muted>{t('avoided.intro')}</Muted>
      <Card>
        <Label2 label={t('avoided.label')}><input value={label} onChange={(e) => setLabel(e.target.value)} /></Label2>
        <ChoiceRow value={kind} onChange={setKind} label="Kind" options={(['place', 'person', 'group', 'situation'] as const).map((k) => ({ value: k, label: t(`avoided.kind.${k}`) }))} />
        <Button kind="primary" onClick={add}>{t('avoided.add')}</Button>
      </Card>
      {!items.length && <Muted>{t('avoided.empty')}</Muted>}
      <ul className="flex flex-col gap-2">
        {items.map((a) => (
          <li key={a.id} className={cx('flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2', a.offDay && 'opacity-70')}>
            <div className="flex flex-col">
              <span>{a.label} <span className="text-[0.8em] text-muted">· {t(`avoided.kind.${a.kind}`)}</span></span>
              <span className="text-[0.8em] text-muted">{t('avoided.since', { date: formatDay(a.addedDay) })}{a.offDay ? ` · ${t('avoided.offOn', { date: formatDay(a.offDay) })}` : ''}</span>
            </div>
            {a.offDay
              ? <Button small kind="quiet" onClick={() => confirmSheet(t('common.confirmDelete'), t('common.delete'), () => store.apply([del('avoided', a.id)]))}>{t('common.delete')}</Button>
              : <Button small onClick={() => store.apply([put('avoided', { ...a, offDay: store.today(), updatedAt: store.now().toISOString() })])}>{t('avoided.off')}</Button>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
