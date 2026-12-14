// R13: six recording slots, MediaRecorder, max 10 minutes, Blobs in IndexedDB on this device only.
import { useEffect, useRef, useState } from 'react';
import { store } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Card, Muted, Page, confirmSheet } from '../components/ui';
import { deleteRecording, listRecordings, putRecording } from '../../storage/db';
import type { Recording } from '../../engine/types';
import { p4Scripts, p6Prompts, p6PromptIntro, p4ScriptIntro } from '../../data/practices';
import { uid } from '../../engine/time';
import { Inline } from '../components/Text';
import { mmss } from '../components/Timer';

const SLOTS: { slot: string; key: string; script: string }[] = [
  { slot: 'P6.rec.b1', key: 'rec.slot.P6.rec.b1', script: p6Prompts.b1.text },
  { slot: 'P6.rec.b2', key: 'rec.slot.P6.rec.b2', script: p6Prompts.b2.text },
  { slot: 'P6.rec.b3', key: 'rec.slot.P6.rec.b3', script: p6Prompts.b3.text },
  { slot: 'P6.rec.b4', key: 'rec.slot.P6.rec.b4', script: p6Prompts.b4.text },
  { slot: 'P4.rec.compassion', key: 'rec.slot.P4.rec.compassion', script: p4Scripts.compassion.text },
  { slot: 'P4.rec.breathing', key: 'rec.slot.P4.rec.breathing', script: p4Scripts.breathing.text },
];
const MAX_SEC = 600;
const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia;

function Slot({ slot, label, script, rec, reload }: { slot: string; label: string; script: string; rec?: Recording; reload: () => void }) {
  const [state, setState] = useState<'idle' | 'recording'>('idle');
  const [sec, setSec] = useState(0);
  const [err, setErr] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  const mr = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => { if (!rec) { setUrl(null); return; } const u = URL.createObjectURL(rec.blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [rec]);

  const start = async () => {
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const m = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      const t0 = Date.now();
      m.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      m.onstop = async () => {
        stream.getTracks().forEach((x) => x.stop());
        window.clearInterval(timer.current);
        const blob = new Blob(chunks, { type: m.mimeType || 'audio/webm' });
        await putRecording({ id: uid('rec'), slot, blob, mimeType: blob.type, durationSec: Math.round((Date.now() - t0) / 1000), createdAt: store.now().toISOString() });
        setState('idle'); reload();
      };
      m.start(1000);
      mr.current = m; setState('recording'); setSec(0);
      timer.current = window.setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); setSec(s); if (s >= MAX_SEC) m.stop(); }, 500);
    } catch { setErr(t('rec.permission')); }
  };
  const record = () => (rec ? confirmSheet(t('rec.replaceConfirm'), t('rec.replace'), () => void start()) : void start());
  return (
    <Card>
      <h2 className="text-[1.02em]">{label}</h2>
      <Muted>{rec ? t('rec.length', { m: String(Math.floor(rec.durationSec / 60)), s: String(rec.durationSec % 60).padStart(2, '0') }) : t('rec.none')}</Muted>
      {url && <audio controls src={url} className="w-full" />}
      <div className="flex flex-wrap gap-2">
        {state === 'recording'
          ? <Button kind="primary" onClick={() => mr.current?.stop()}>{t('rec.stop')} · {mmss(sec)}</Button>
          : supported && <Button kind="primary" onClick={record}>{rec ? t('rec.replace') : t('rec.record')}</Button>}
        {rec && state === 'idle' && <Button kind="quiet" onClick={() => confirmSheet(t('common.confirmDelete'), t('rec.delete'), async () => { await deleteRecording(slot); reload(); })}>{t('rec.delete')}</Button>}
      </div>
      {err && <Muted>{err}</Muted>}
      <details><summary className="tap cursor-pointer py-1 text-accent-ink">{t('rec.script')}</summary>
        <p className="prose-body whitespace-pre-line pt-2">{script.replace(/ \[(long )?pause\]/g, (m) => `\n${m.trim()}\n`)}</p></details>
    </Card>
  );
}

export function RecordingsScreen() {
  const [recs, setRecs] = useState<Recording[]>([]);
  const reload = () => { if (store.persist) listRecordings().then(setRecs).catch(() => {}); };
  useEffect(reload, []);
  return (
    <Page title={t('rec.title')}>
      <Muted>{t('rec.intro')}</Muted>
      {!supported && <Card soft><p>{t('rec.unsupported')}</p></Card>}
      <Muted>{t('rec.tip')} {t('rec.maxLength')}</Muted>
      <Muted><Inline text={p6PromptIntro} /></Muted>
      {SLOTS.slice(0, 4).map((x) => <Slot key={x.slot} slot={x.slot} label={t(x.key)} script={x.script} rec={recs.find((r) => r.slot === x.slot)} reload={reload} />)}
      <Muted><Inline text={p4ScriptIntro} /></Muted>
      {SLOTS.slice(4).map((x) => <Slot key={x.slot} slot={x.slot} label={t(x.key)} script={x.script} rec={recs.find((r) => r.slot === x.slot)} reload={reload} />)}
    </Page>
  );
}
