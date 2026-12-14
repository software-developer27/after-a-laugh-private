// One practice step: title, text, fields, timer and the special parts (calendar, avoided list, P12 options…).
import { useEffect, useRef, useState } from 'react';
import type { FieldDef, StepDef } from '../../data/content.types';
import type { FieldValue, Session } from '../../engine/types';
import { Check, Radio, Button, Label2, cx, ChoiceRow } from '../components/ui';
import { Inline, MD } from '../components/Text';
import { Timer, type TimerState } from '../components/Timer';
import { store, useStore } from '../../state/store';
import { t } from '../../data/strings';
import { p12Safe, p4Scripts, practiceById } from '../../data/practices';
import { getRecording } from '../../storage/db';
import { downloadIcs, reminderTime } from '../ics';
import { addDays } from '../../engine/time';

type SetField = (id: string, v: FieldValue | undefined) => void;
const asList = (v: FieldValue | undefined): string[] => (Array.isArray(v) ? v : typeof v === 'string' && v ? v.split('\n') : []);
const filled = (v: FieldValue | undefined) => asList(v).map((x) => x.trim()).filter(Boolean);

export function fieldVisible(f: { showIf?: FieldDef['showIf'] }, fields: Session['fields']) {
  if (!f.showIf) return true;
  const v = fields[f.showIf.field];
  if (f.showIf.includes !== undefined) return Array.isArray(v) && v.includes(f.showIf.includes);
  return v === f.showIf.equals;
}

function Debounced({ value, onSave, multiline, placeholder, label, id }: { value: string; onSave: (v: string) => void; multiline?: boolean; placeholder?: string; label?: string; id: string }) {
  const [v, setV] = useState(value);
  const tm = useRef<number | undefined>(undefined);
  const latest = useRef(value);
  useEffect(() => () => { if (tm.current) { window.clearTimeout(tm.current); onSave(latest.current); } }, []); // eslint-disable-line
  const ch = (x: string) => { setV(x); latest.current = x; window.clearTimeout(tm.current); tm.current = window.setTimeout(() => { tm.current = undefined; onSave(x); }, 400); };
  return multiline
    ? <textarea id={id} value={v} placeholder={placeholder} aria-label={label ?? placeholder} onChange={(e) => ch(e.target.value)} />
    : <input id={id} value={v} placeholder={placeholder} aria-label={label ?? placeholder} onChange={(e) => ch(e.target.value)} />;
}

function Scale({ value, onChange, low, high, label }: { value: number | undefined; onChange: (v: number) => void; low?: string; high?: string; label?: string }) {
  return (
    <div className="flex flex-col gap-1" role="radiogroup" aria-label={label}>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11">
        {Array.from({ length: 11 }, (_, i) => (
          <button key={i} type="button" role="radio" aria-checked={value === i} onClick={() => onChange(i)}
            className={cx('tap rounded-xl border', value === i ? 'border-accent bg-accent text-on-accent' : 'border-edge bg-card')}>{i}</button>
        ))}
      </div>
      {(low || high) && <div className="flex justify-between text-[0.85em] text-muted"><span>0 = {low}</span><span>10 = {high}</span></div>}
    </div>
  );
}

export function FieldInput({ f, fields, set, hintOverride }: { f: FieldDef; fields: Session['fields']; set: SetField; hintOverride?: string }) {
  const v = fields[f.id];
  const id = `f-${f.id}`;
  const hint = hintOverride ?? f.hint;
  let input: React.ReactNode;
  switch (f.kind) {
    case 'text': input = <Debounced id={id} multiline value={String(v ?? '')} onSave={(x) => set(f.id, x)} label={f.label} />; break;
    case 'line': input = <Debounced id={id} value={String(v ?? '')} onSave={(x) => set(f.id, x)} label={f.label} />; break;
    case 'list': input = (
      <>
        <Debounced id={id} multiline value={asList(v).join('\n')} onSave={(x) => set(f.id, x.split('\n'))} label={f.label} />
        <span className="text-[0.78em] text-muted">One item per line.</span>
      </>); break;
    case 'number': input = <input id={id} type="number" inputMode="numeric" min={0} max={120} className="w-28" value={v === undefined ? '' : String(v)} onChange={(e) => set(f.id, e.target.value === '' ? undefined : Number(e.target.value))} aria-label={f.label} />; break;
    case 'date': input = <input id={id} type="date" className="w-48" value={String(v ?? '')} onChange={(e) => set(f.id, e.target.value || undefined)} aria-label={f.label ?? 'Date'} />; break;
    case 'tick': return (
      <div className="flex flex-col gap-1">
        <Check checked={v === true} onChange={(x) => set(f.id, x)}><Inline text={f.label ?? ''} /></Check>
        {f.below && <span className="text-[0.85em] text-muted"><Inline text={f.below} /></span>}
      </div>);
    case 'scale': input = <Scale value={typeof v === 'number' ? v : undefined} onChange={(x) => set(f.id, x)} low={f.low} high={f.high} label={f.label} />; break;
    case 'ticks': {
      const arr = Array.isArray(v) ? v : [];
      const opts = [...(f.options ?? []), ...arr.filter((x) => !(f.options ?? []).includes(x))];
      input = (
        <div className="flex flex-col gap-2">
          {opts.map((o) => <Check key={o} checked={arr.includes(o)} onChange={(x) => set(f.id, x ? [...arr, o] : arr.filter((y) => y !== o))}><Inline text={o} /></Check>)}
          {f.allowOther && <AddOther onAdd={(o) => set(f.id, [...arr, o])} />}
        </div>); break;
    }
    case 'choice': {
      let opts = f.options ?? [];
      if (f.optionsFrom) opts = filled(fields[f.optionsFrom]);
      if (f.id === 'P12.s3') opts = ['Nothing for now', ...opts];
      input = opts.length ? (
        <div className="flex flex-col gap-2">
          {opts.map((o) => <Radio key={o} name={f.id} checked={v === o} onChange={() => set(f.id, o)}><Inline text={o} /></Radio>)}
          {f.optional && v !== undefined && <Button kind="quiet" small onClick={() => set(f.id, undefined)}>{t('common.skip')}</Button>}
        </div>
      ) : <span className="text-[0.9em] text-muted">–</span>;
      break;
    }
  }
  return (
    <div className="flex flex-col gap-1.5">
      {f.label && <label htmlFor={id} className="font-medium"><Inline text={f.label} /></label>}
      {hint && <span className="text-[0.88em] text-muted"><Inline text={hint} /></span>}
      {input}
      {f.below && <span className="text-[0.85em] text-muted"><Inline text={f.below} /></span>}
    </div>
  );
}

function AddOther({ onAdd }: { onAdd: (o: string) => void }) {
  const [v, setV] = useState('');
  return (
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onAdd(v.trim()); setV(''); }}>
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Add another" aria-label="Add another" />
      <Button type="submit" small>{t('avoided.add')}</Button>
    </form>
  );
}

export function ArousalCurve() {
  return (
    <figure className="flex flex-col gap-1">
      <svg viewBox="0 0 320 170" className="w-full max-w-sm" role="img" aria-label="Arousal and performance: an inverted U">
        <line x1="30" y1="140" x2="305" y2="140" stroke="var(--edge)" />
        <line x1="30" y1="140" x2="30" y2="12" stroke="var(--edge)" />
        <rect x="118" y="14" width="88" height="126" fill="var(--accent)" fillOpacity="0.1" />
        <path d="M30,132 C95,132 120,24 162,24 C204,24 229,132 300,132" fill="none" stroke="var(--accent)" strokeWidth="3" />
        <text x="58" y="125" fontSize="11" fill="var(--muted)" textAnchor="middle">too little</text>
        <text x="162" y="40" fontSize="11" fill="var(--ink)" textAnchor="middle">helpful</text>
        <text x="270" y="125" fontSize="11" fill="var(--muted)" textAnchor="middle">too much</text>
        <text x="168" y="160" fontSize="10" fill="var(--muted)" textAnchor="middle">arousal →</text>
        <text x="14" y="80" fontSize="10" fill="var(--muted)" textAnchor="middle" transform="rotate(-90 14 80)">performance</text>
      </svg>
      <figcaption className="text-[0.8em] text-muted">Illustration, not data</figcaption>
    </figure>
  );
}

function P4Audio({ choice }: { choice: string | undefined }) {
  const key = choice === 'Relaxed breathing' ? 'breathing' : 'compassion';
  const [url, setUrl] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    let u: string | null = null;
    if (store.persist) getRecording(`P4.rec.${key}`).then((r) => { if (r) { u = URL.createObjectURL(r.blob); setUrl(u); } setChecked(true); }).catch(() => setChecked(true));
    else setChecked(true);
    return () => { if (u) URL.revokeObjectURL(u); };
  }, [key]);
  if (!checked) return null;
  const sc = p4Scripts[key];
  return url ? <audio controls src={url} className="w-full" /> : (
    <div className="flex flex-col gap-2 rounded-xl bg-accent-soft p-4">
      <p className="font-medium">{sc.title}</p>
      <p className="prose-body whitespace-pre-line">{sc.text.replace(/ \[(long )?pause\]/g, (m) => `\n${m.trim()}\n`)}</p>
    </div>
  );
}

function AvoidPick({ set }: { set: SetField }) {
  const s = useStore();
  const items = s.data.avoided.filter((a) => !a.offDay);
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  return (
    <div className="flex flex-col gap-2">
      <Button small onClick={() => setOpen(!open)}>Pick from my avoided list</Button>
      {open && items.map((a) => (
        <Button key={a.id} kind="quiet" small onClick={() => { set('P7.s1', a.label); set('P7.s1.avoidedId', a.id); setOpen(false); }}>{a.label}</Button>
      ))}
    </div>
  );
}

function CalendarButton({ step, fields, session }: { step: StepDef; fields: Session['fields']; session: Session }) {
  const p = practiceById[session.practiceId];
  const dateField = step.fields.find((f) => f.kind === 'date');
  const day = dateField ? String(fields[dateField.id] ?? '') : addDays(store.today(), 1);
  const plan = String(fields['P13.s1.what'] ?? fields['P7.s1'] ?? fields['P12.s3'] ?? fields['P5.p7.d'] ?? '').slice(0, 80);
  if (!day) return null;
  return (
    <Button small onClick={() => downloadIcs(`after-the-laugh-${session.practiceId}-${day}.ics`, [{ uid: `${session.id}-plan`, day, time: reminderTime(), summary: t('ics.plan.summary', { practice: p.name, plan }) }])}>
      {step.id === 'P5.p7' ? step.note : t('common.addToCalendar')}
    </Button>
  );
}

export function StepView({ step, session, set, practiceDoor }: { step: StepDef; session: Session; set: SetField; practiceDoor?: string }) {
  const fields = session.fields;
  const timerKey = `__timer.${step.id}`;
  const timerState = fields[timerKey] ? (JSON.parse(String(fields[timerKey])) as TimerState) : null;
  const ticked12 = filled(fields['P12.s1']);
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-[1.25em]"><Inline text={step.title} /></h2>
      {step.body && <MD text={step.body} />}
      {step.special === 'p5curve' && <ArousalCurve />}
      {step.special === 'p4audio' && <P4Audio choice={fields['P4.s1b'] as string | undefined} />}
      {step.timer && <Timer minutes={step.timer.minutes} countUp={step.timer.countUp} extendTo={step.timer.extendTo} state={timerState} onState={(st) => set(timerKey, JSON.stringify(st))} />}
      {step.special === 'avoidPick' && <AvoidPick set={set} />}
      <div className={cx('flex flex-col gap-4', step.special === 'p1pros' && 'md:grid md:grid-cols-2')}>
        {step.fields.filter((f) => fieldVisible(f, fields)).map((f) => {
          if (step.special === 'avoidOff' && !fields['P7.s1.avoidedId']) return null;
          const hint = f.id === 'P3.s2' && practiceDoor === 'old_picture' && !filled(fields['P3.s2']).length ? t('oldpic.noBelief') : undefined;
          return <FieldInput key={f.id === 'P7.s1' ? `${f.id}-${String(fields['P7.s1.avoidedId'] ?? '')}` : f.id} f={f} fields={fields} set={set} hintOverride={hint} />;
        })}
      </div>
      {step.special === 'p12options' && (
        <div className="flex flex-col gap-4">
          {ticked12.length === 0 && <p className="text-muted">–</p>}
          {ticked12.map((o) => (
            <div key={o} className="flex flex-col gap-2 rounded-xl border border-line p-3">
              <p className="font-medium">{o}</p>
              <Label2 label="Cost"><Debounced id={`c-${o}`} value={String(fields[`P12.s2.${o}.cost`] ?? '')} onSave={(x) => set(`P12.s2.${o}.cost`, x)} /></Label2>
              <Label2 label="Gain"><Debounced id={`g-${o}`} value={String(fields[`P12.s2.${o}.gain`] ?? '')} onSave={(x) => set(`P12.s2.${o}.gain`, x)} /></Label2>
              <Label2 label="Is it safe?">
                <ChoiceRow value={String(fields[`P12.s2.${o}.safe`] ?? '')} onChange={(x) => set(`P12.s2.${o}.safe`, x)} options={p12Safe.map((x) => ({ value: x, label: x }))} label="Is it safe?" />
              </Label2>
            </div>
          ))}
        </div>
      )}
      {step.special === 'avoidAdd' && fields['P9.s6b'] === true && (
        <div className="flex flex-col gap-2 rounded-xl border border-line p-3">
          <Label2 label={t('avoided.label')}><Debounced id="avoid-label" value={String(fields['P9.s6b.label'] ?? '')} onSave={(x) => set('P9.s6b.label', x)} /></Label2>
          <ChoiceRow value={String(fields['P9.s6b.kind'] ?? 'place')} onChange={(x) => set('P9.s6b.kind', x)} label="Kind"
            options={(['place', 'person', 'group', 'situation'] as const).map((k) => ({ value: k, label: t(`avoided.kind.${k}`) }))} />
        </div>
      )}
      {step.special === 'trustNote' && fields['P13.s2b'] === true && (
        <Debounced id="trust" multiline value={String(fields['P13.s2b.text'] ?? '')} onSave={(x) => set('P13.s2b.text', x)} placeholder={t('trust.bodyPrompt')} />
      )}
      {step.special === 'calendar' && <CalendarButton step={step} fields={fields} session={session} />}
      {step.note && step.special !== 'calendar' && step.special !== 'avoidPick' && <p className="text-[0.9em] text-muted"><Inline text={step.note} /></p>}
    </div>
  );
}
