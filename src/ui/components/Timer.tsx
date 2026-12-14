// Timer with an absolute end time, so it survives a reload. Pause, Resume, Stop; chime at the end.
import { useEffect, useState } from 'react';
import { t } from '../../data/strings';
import { chime } from '../audio';
import { store } from '../../state/store';
import { Button } from './ui';

export interface TimerState { mode: 'down' | 'up'; totalSec: number; endAt?: number; startAt?: number; pausedLeft?: number; pausedElapsed?: number; chimed?: boolean; stopped?: boolean }

const pad = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');
export const mmss = (sec: number) => `${pad(sec / 60)}:${pad(sec % 60)}`;

export function Timer({ minutes, countUp, extendTo, state, onState }:
  { minutes: number; countUp?: boolean; extendTo?: number; state: TimerState | null; onState: (s: TimerState) => void }) {
  const [, tick] = useState(0);
  const now = store.now().getTime();
  const running = state && !state.stopped && state.pausedLeft === undefined && state.pausedElapsed === undefined;
  useEffect(() => { if (!running) return; const id = window.setInterval(() => tick((x) => x + 1), 500); return () => window.clearInterval(id); }, [running]);

  const left = !state ? minutes * 60 : state.mode === 'down'
    ? (state.pausedLeft ?? Math.max(0, ((state.endAt ?? now) - now) / 1000))
    : 0;
  const elapsed = state?.mode === 'up' ? (state.pausedElapsed ?? (now - (state.startAt ?? now)) / 1000) : 0;
  const over = state && (state.mode === 'down' ? left <= 0 : elapsed >= state.totalSec);

  useEffect(() => {
    if (state && over && !state.chimed && !state.stopped) { chime(store.settings.chime); onState({ ...state, chimed: true }); }
  });

  const start = () => onState(countUp
    ? { mode: 'up', totalSec: minutes * 60, startAt: store.now().getTime() }
    : { mode: 'down', totalSec: minutes * 60, endAt: store.now().getTime() + minutes * 60_000 });
  const pause = () => state && onState(state.mode === 'down' ? { ...state, pausedLeft: left } : { ...state, pausedElapsed: elapsed });
  const resume = () => state && onState(state.mode === 'down'
    ? { ...state, endAt: store.now().getTime() + (state.pausedLeft ?? 0) * 1000, pausedLeft: undefined }
    : { ...state, startAt: store.now().getTime() - (state.pausedElapsed ?? 0) * 1000, pausedElapsed: undefined });
  const stop = () => state && onState({ ...state, stopped: true, pausedLeft: state.mode === 'down' ? 0 : state.pausedLeft, pausedElapsed: state.mode === 'up' ? elapsed : undefined });
  const extend = () => state && onState({ ...state, totalSec: state.totalSec + 60, endAt: Math.max(now, state.endAt ?? now) + 60_000, chimed: false, extended: true } as TimerState);
  const canExtend = !!extendTo && state?.mode === 'down' && state.totalSec < extendTo * 60;

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-card p-4" role="timer" aria-live="off">
      <div className="text-[2.2em] font-semibold tabular-nums">{countUp ? mmss(elapsed) : mmss(Math.ceil(left))}</div>
      {state && !state.stopped && over && <p className="text-center text-[0.92em] text-muted">{t('session.timerOver')}</p>}
      <div className="flex flex-wrap justify-center gap-2">
        {!state && <Button kind="primary" onClick={start}>{t('session.timerStart')}</Button>}
        {state && !state.stopped && !over && (running ? <Button onClick={pause}>{t('session.timerPause')}</Button> : <Button onClick={resume}>{t('session.timerResume')}</Button>)}
        {state && !state.stopped && !over && <Button kind="quiet" onClick={stop}>{t('session.timerStop')}</Button>}
        {canExtend && (over || state?.pausedLeft !== undefined) && <Button onClick={extend}>{t('session.extend')}</Button>}
        {state?.stopped && <Button kind="quiet" onClick={start}>{t('session.timerStart')}</Button>}
      </div>
    </div>
  );
}
