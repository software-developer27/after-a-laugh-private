import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Card, Check, ChoiceRow, Label2, Muted, Page, Section, openSheet, closeSheet } from '../components/ui';
import { validateBackup, mergeData, countEntries } from '../../engine/backup';
import { upgrade } from '../../engine/upgrade';
import { exportBackup, exportCsvFile } from '../actions';
import { putRecording, base64ToBlob } from '../../storage/db';
import { downloadIcs } from '../ics';
import { formatDay, appDay } from '../../engine/time';
import { SCHEMA_VERSION } from '../../engine/types';
import type { Settings } from '../../engine/types';

const stageOpts = Array.from({ length: 28 }, (_, i) => i + 3);

export function SettingsScreen() {
  const s = useStore();
  const st = s.settings;
  const set = (p: Partial<Settings>) => store.setSettings(p);
  const [withRec, setWithRec] = useState(false);
  const [noNotes, setNoNotes] = useState(false);
  const [msg, setMsg] = useState('');
  const [newTag, setNewTag] = useState('');
  const [reset, setReset] = useState('');
  const file = useRef<HTMLInputElement>(null);

  const onFile = async (f: File) => {
    const v = validateBackup(await f.text());
    if (!v.ok) { setMsg(t('settings.importBad', { reason: t(`settings.importBad.${v.reason}`) })); return; }
    const { recordings, ...data } = v.backup.data;
    const incoming = upgrade(data, v.backup.schemaVersion);
    const run = async (mode: 'replace' | 'merge') => {
      closeSheet();
      const next = mode === 'replace' ? incoming : mergeData(store.data, incoming);
      await store.replaceData(next);
      if (mode === 'replace' && v.backup.settings) store.setSettings({ ...v.backup.settings, onboarded: true });
      if (store.persist) for (const r of recordings) await putRecording({ id: r.id, slot: r.slot, mimeType: r.mimeType, durationSec: r.durationSec, createdAt: r.createdAt, blob: base64ToBlob(r.base64, r.mimeType) });
      setMsg(t('settings.importDone', { n: countEntries(incoming) }));
    };
    openSheet(
      <div className="flex flex-col gap-3">
        <p>{t('settings.importAsk')}</p>
        <Button kind="primary" onClick={() => void run('replace')}>{t('settings.importReplace')}</Button>
        <Button onClick={() => void run('merge')}>{t('settings.importMerge')}</Button>
      </div>,
    );
  };

  return (
    <Page title={t('settings.title')}>
      <Section title={t('settings.look')}>
        <Label2 label={t('settings.colours')}>
          <ChoiceRow value={st.theme} onChange={(theme) => set({ theme })} label={t('settings.colours')} options={[
            { value: 'system', label: t('settings.colours.system') }, { value: 'light', label: t('settings.colours.light') }, { value: 'dark', label: t('settings.colours.dark') }]} />
        </Label2>
        <Label2 label={t('settings.textSize')}>
          <ChoiceRow value={st.textSize} onChange={(textSize) => set({ textSize })} label={t('settings.textSize')} options={(['S', 'M', 'L', 'XL'] as const).map((x) => ({ value: x, label: x }))} />
        </Label2>
        <Label2 label={t('settings.font')}>
          <ChoiceRow value={st.font} onChange={(font) => set({ font })} label={t('settings.font')} options={[{ value: 'serif', label: t('settings.font.serif') }, { value: 'sans', label: t('settings.font.sans') }]} />
        </Label2>
        <Check checked={st.showSources} onChange={(showSources) => set({ showSources })}>{t('settings.showSources')}</Check>
        <Muted>{t('settings.showSourcesHint')}</Muted>
      </Section>

      <Section title={t('settings.practice')}>
        <Check checked={st.baselineOn} onChange={(baselineOn) => set({ baselineOn })}>{t('settings.baseline')}</Check>
        <Check checked={st.chime} onChange={(chime) => set({ chime })}>{t('settings.chime')}</Check>
        <Label2 label={t('settings.tags')}>
          <ul className="flex flex-col gap-1">
            {st.myTags.map((tg, i) => (
              <li key={tg + i} className="flex gap-2">
                <input defaultValue={tg} aria-label={tg} onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== tg) set({ myTags: st.myTags.map((x, j) => (j === i ? v : x)) }); }} />
                <Button small kind="quiet" onClick={() => set({ myTags: st.myTags.filter((_, j) => j !== i) })}>{t('common.delete')}</Button>
              </li>
            ))}
          </ul>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = newTag.trim(); if (v && !st.myTags.includes(v)) set({ myTags: [...st.myTags, v] }); setNewTag(''); }}>
            <input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder={t('settings.tagsAdd')} aria-label={t('settings.tagsAdd')} />
            <Button type="submit" small>{t('avoided.add')}</Button>
          </form>
        </Label2>
        <Label2 label={t('settings.stages')}>
          <div className="grid grid-cols-3 gap-2">
            {(['b1', 'b2', 'b3'] as const).map((k, i) => (
              <label key={k} className="flex flex-col gap-1 text-[0.85em]">{t(`settings.stage${i + 1}`)}
                <select value={st.stageMinutes[k]} onChange={(e) => set({ stageMinutes: { ...st.stageMinutes, [k]: Number(e.target.value) } })}>
                  {stageOpts.map((m) => <option key={m} value={m}>{t('common.minutes', { n: m })}</option>)}
                </select>
              </label>
            ))}
          </div>
        </Label2>
        <Link to="/recordings">{t('settings.recordings')}</Link>
      </Section>

      <Section title={t('settings.reminders')}>
        <div className="flex flex-wrap items-end gap-2">
          <Label2 label={t('settings.reminderTime')}><input type="time" className="w-32" value={st.reminderTime ?? '20:00'} onChange={(e) => set({ reminderTime: e.target.value })} /></Label2>
          <Button onClick={() => downloadIcs('after-the-laugh-checkin.ics', [{ uid: 'checkin-daily', day: store.today(), time: st.reminderTime ?? '20:00', daily: true, minutes: 5, summary: t('ics.checkin.summary'), description: t('ics.checkin.description') }])}>{t('settings.reminderDownload')}</Button>
        </div>
        <Muted>{t('settings.reminderHint')}</Muted>
      </Section>

      <Section title={t('settings.data')}>
        <Muted>{t('settings.dataHint')}</Muted>
        <Muted>{st.lastExportAt ? t('settings.lastExport', { date: formatDay(appDay(new Date(st.lastExportAt))) }) : t('settings.neverExported')}</Muted>
        <Card>
          <Button kind="primary" onClick={() => void exportBackup(withRec)}>{t('settings.exportJson')}</Button>
          <Check checked={withRec} onChange={setWithRec}>{t('settings.includeRecordings')}</Check>
        </Card>
        <Card>
          <Button onClick={() => exportCsvFile(noNotes)}>{t('settings.exportCsv')}</Button>
          <Check checked={noNotes} onChange={setNoNotes}>{t('settings.csvNoNotes')}</Check>
        </Card>
        <Card>
          <Button onClick={() => file.current?.click()}>{t('settings.import')}</Button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); e.target.value = ''; }} />
          {msg && <p aria-live="polite">{msg}</p>}
        </Card>
        <Card>
          <h3 className="font-semibold">{t('settings.reset')}</h3>
          <Muted>{t('settings.resetBody')}</Muted>
          <input value={reset} onChange={(e) => setReset(e.target.value)} placeholder={t('settings.resetConfirm')} aria-label={t('settings.resetConfirm')} />
          <Button disabled={reset !== 'RESET'} onClick={async () => { await store.resetAll(); setReset(''); setMsg(t('settings.resetDone')); }}>{t('settings.resetButton')}</Button>
        </Card>
      </Section>

      <Section title={t('settings.language')}>
        <ChoiceRow value="en" onChange={() => undefined} label={t('settings.language')} options={[{ value: 'en', label: t('settings.language.en') }]} />
      </Section>
      <Link to="/about">{t('settings.about')}</Link>
    </Page>
  );
}

export function AboutScreen() {
  return (
    <Page title={t('about.title')}>
      <p className="prose-body">{t('about.body')}</p>
      <p>{t('about.data')}</p>
      <p><Link to="/sources">{t('about.sources')}</Link></p>
      <Muted>{t('about.version', { v: __APP_VERSION__, s: SCHEMA_VERSION })}</Muted>
    </Page>
  );
}
