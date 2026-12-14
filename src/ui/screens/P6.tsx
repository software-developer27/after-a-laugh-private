// P6 imagery rescripting: memory setup, Part B setup and the eyes-closed stages (R12).
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store, useStore } from '../../state/store';
import { t } from '../../data/strings';
import { p6Prompts, practiceById } from '../../data/practices';
import type { Session } from '../../engine/types';
import { put } from '../../engine/changes';
import { createMoment } from '../../engine/moments';
import { p3Count, SUGGEST_P3 } from '../../engine/p6';
import { listRecordings, getRecording } from '../../storage/db';
import { Button, ChoiceRow, Label2, Muted, Radio, Card } from '../components/ui';
import { Inline } from '../components/Text';
import { chime, keepAwake, unlockAudio } from '../audio';

const SLOTS = ['P6.rec.b1', 'P6.rec.b2', 'P6.rec.b3', 'P6.rec.b4'];

function save(id: string, patch: (s: Session) => Partial<Session>) {
  const cur = store.data.sessions.find((x) => x.id === id)!;
  store.apply([put('sessions', { ...cur, ...patch(cur), updatedAt: store.now().toISOString() })]);
}

export function P6Setup({ sess, partB, onDone }: { sess: Session; partB?: boolean; onDone: (momentId: string) => void }) {
  const s = useStore();
  const [picture, setPicture] = useState('');
  const [age, setAge] = useState('');
  const [mode, setMode] = useState<'text' | 'recorded'>('text');
  const [allRecorded, setAllRecorded] = useState(false);
  useEffect(() => { if (store.persist) listRecordings().then((r) => setAllRecorded(SLOTS.every((sl) => r.some((x) => x.slot === sl)))).catch(() => {}); }, []);
  const p = practiceById.P6;

  if (partB) {
    const m = s.settings.stageMinutes;
    return (
      <div className="flex flex-col gap-4">
        <ul className="flex flex-col gap-1 text-[0.95em]">{p.before.filter((b) => b.startsWith('Part B')).map((b) => <li key={b}>· {b.replace('Part B: ', '')}</li>)}</ul>
        <Label2 label={t('p6.mode')}>
          <ChoiceRow value={mode} onChange={(v) => (v === 'recorded' && !allRecorded ? null : setMode(v))} label={t('p6.mode')}
            options={[{ value: 'text', label: t('p6.modeText') }, { value: 'recorded', label: t('p6.modeRecorded') }]} />
        </Label2>
        {!allRecorded && <Muted>{t('p6.modeRecordedMissing')}</Muted>}
        <Muted>{t('settings.stages')}: {m.b1} / {m.b2} / {m.b3} min</Muted>
        <Card soft><p>{t('p6.howItWorks')}</p></Card>
        <Button kind="primary" full onClick={() => { unlockAudio(); save(sess.id, (c) => ({ recordingMode: mode, fields: { ...c.fields, __p6: JSON.stringify({ stage: 1, mode }) } })); onDone(sess.momentId!); }}>
          {t('p6.closeEyes')}
        </Button>
      </div>
    );
  }

  const olds = s.data.moments.filter((m) => m.kind === 'old');
  const n3 = p3Count(s.data);
  return (
    <div className="flex flex-col gap-4">
      {n3 < SUGGEST_P3 && <Card soft><p>{t('practice.p6Suggest', { n: n3 })}</p></Card>}
      <h2 className="text-[1.15em]">{t('oldpic.which')}</h2>
      {olds.map((m) => <Radio key={m.id} name="mem" checked={false} onChange={() => onDone(m.id)}>{m.title}</Radio>)}
      <form className="flex flex-col gap-2 rounded-xl border border-line p-3" onSubmit={(e) => {
        e.preventDefault(); if (!picture.trim()) return;
        const r = createMoment(store.data, { kind: 'old', title: picture.trim(), old: { picture: picture.trim(), ...(age ? { ageThen: Number(age) } : {}) } }, store.now());
        store.apply(r.changes); onDone(r.moment.id);
      }}>
        <span className="font-medium">{t('oldpic.new')}</span>
        <Label2 label={t('moment.picture')}><input value={picture} onChange={(e) => setPicture(e.target.value)} placeholder={t('moment.pictureHint')} /></Label2>
        <Label2 label={t('moment.ageThen')}><input type="number" className="w-24" value={age} onChange={(e) => setAge(e.target.value)} /></Label2>
        <Button type="submit">{t('common.start')}</Button>
      </form>
    </div>
  );
}

interface P6State { stage: 1 | 2 | 3 | 4; mode: 'text' | 'recorded'; started?: boolean; endAt?: number; chimes?: number; paused?: number; playing?: boolean }

export function P6Stages({ session }: { session: Session }) {
  const s = useStore();
  const nav = useNavigate();
  const st: P6State = session.fields.__p6 ? JSON.parse(String(session.fields.__p6)) : { stage: 1, mode: 'text' };
  const set = (patch: Partial<P6State>) => save(session.id, (c) => ({ fields: { ...c.fields, __p6: JSON.stringify({ ...JSON.parse(String(c.fields.__p6 ?? '{}')), ...patch }) } }));
  const [, tick] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const key = `b${st.stage}` as 'b1' | 'b2' | 'b3' | 'b4';
  const minutes = st.stage === 4 ? 0 : s.settings.stageMinutes[key as 'b1'];
  const age = s.data.moments.find((m) => m.id === session.momentId)?.old?.ageThen;
  const prompt = p6Prompts[key].text.replace(/\{age\}/g, age ? String(age) : 'your younger age');
  const now = s.now().getTime();

  useEffect(() => { void keepAwake(true); const id = window.setInterval(() => tick((x) => x + 1), 500); return () => { window.clearInterval(id); void keepAwake(false); }; }, []);

  // Chime: at the stage time; stage 3 again every 10 minutes until the tap.
  useEffect(() => {
    if (!st.started || st.paused !== undefined || !st.endAt || st.stage === 4) return;
    const chimes = st.chimes ?? 0;
    const due = st.endAt + chimes * 10 * 60_000;
    if (now >= due && (st.stage === 3 || chimes === 0)) {
      chime(store.settings.chime);
      set({ chimes: chimes + 1 });
    }
  });

  // Recorded mode: play the stage recording, then silence for the stage time; next stage 5 s after the chime.
  useEffect(() => {
    if (st.mode !== 'recorded' || !st.started || st.paused !== undefined || !st.playing) return;
    let url: string | null = null;
    getRecording(`P6.rec.${key}`).then((r) => {
      if (!r) return;
      url = URL.createObjectURL(r.blob);
      const a = audio.current ?? new Audio();
      audio.current = a;
      a.src = url;
      a.onended = () => { set({ playing: false, endAt: Date.now() + minutes * 60_000 }); };
      void a.play().catch(() => set({ playing: false }));
    });
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [st.stage, st.started, st.playing, st.paused]); // eslint-disable-line
  useEffect(() => {
    if (st.mode === 'recorded' && st.started && !st.playing && st.paused === undefined && (st.stage === 1 || st.stage === 2) && st.endAt && (st.chimes ?? 0) > 0 && now >= st.endAt + 5000) {
      set({ stage: (st.stage + 1) as 2 | 3, playing: true, endAt: undefined, chimes: 0 });
    }
  });

  const startStage = () => {
    unlockAudio();
    if (st.mode === 'recorded') set({ started: true, playing: true, endAt: undefined, chimes: 0 });
    else set({ started: true, endAt: Date.now() + minutes * 60_000, chimes: 0 });
  };
  const finishAll = () => {
    audio.current?.pause();
    save(session.id, (c) => ({ fields: { ...c.fields, __stage: 'steps', __step: 0 } }));
    nav(`/session/${session.id}`, { replace: true });
  };
  const advance = () => {
    audio.current?.pause();
    if (st.stage === 4) return finishAll();
    const next = (st.stage + 1) as 2 | 3 | 4;
    if (st.mode === 'recorded') set({ stage: next, playing: true, endAt: undefined, chimes: 0, started: true });
    else set({ stage: next, started: next === 4, endAt: undefined, chimes: 0 });
  };
  const pause = () => { audio.current?.pause(); set({ paused: st.endAt ? Math.max(0, st.endAt - now) : 0 }); };
  const resume = () => { set({ paused: undefined, endAt: st.endAt ? Date.now() + (st.paused ?? 0) : undefined }); if (st.playing) void audio.current?.play(); };

  const inStage = st.started && st.stage !== 4;
  const tapLabel = st.stage === 3 || st.stage === 4 ? t('p6.tapToFinish') : t('p6.tapToContinue');
  const stageTitle = st.stage === 4 ? t('p6.close') : t(`p6.stage${st.stage}`);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-paper">
      <div className="flex items-center justify-between gap-2 p-3 text-[0.9em]">
        <span className="text-muted">{t('p6.partB')}</span>
        <div className="flex gap-2">
          {st.started && (st.paused === undefined ? <Button small onClick={pause}>{t('session.timerPause')}</Button> : <Button small onClick={resume}>{t('session.timerResume')}</Button>)}
          <Button small kind="quiet" onClick={finishAll}>{t('session.timerStop')}</Button>
        </div>
      </div>
      <button type="button" className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center" aria-label={inStage || st.stage === 4 ? tapLabel : stageTitle}
        onClick={() => { if (st.paused !== undefined) return; if (inStage || (st.stage === 4 && st.started)) advance(); }}>
        <h1 className="text-[1.4em]">{stageTitle}</h1>
        {(!st.started || st.mode === 'text') && !inStage && (
          <div className="prose-body max-w-read text-left text-[1.05em] leading-relaxed"><Inline text={prompt.replace(/\[(long )?pause\]/g, '…')} /></div>
        )}
        {st.paused !== undefined && <p className="text-muted">{t('p6.paused')}</p>}
        {inStage && st.paused === undefined && <p className="text-muted">{tapLabel}</p>}
        {st.stage === 4 && st.started && <p className="text-muted">{tapLabel}</p>}
      </button>
      {!st.started && (
        <div className="p-4"><Button kind="primary" full onClick={startStage}>{t('p6.closeEyes')}</Button></div>
      )}
      {st.started && st.stage === 4 && st.mode === 'text' && null}
    </div>
  );
}
