// RatingPad: the exact question, 0–10 buttons with the end words, and Skip. One tap per rating.
import { useState } from 'react';
import type { MeasureId, Rating, Ratings } from '../../engine/types';
import { measures } from '../../data/measures';
import { t } from '../../data/strings';
import { Button, cx } from './ui';

export function RatingPad({ measure, value, onChange, belief }: { measure: MeasureId; value: Rating | undefined; onChange: (v: Rating) => void; belief?: string }) {
  const m = measures[measure];
  const id = `rp-${measure}`;
  return (
    <fieldset className="flex flex-col gap-2" aria-labelledby={id}>
      {measure === 'belief' && belief && <p className="prose-body text-[0.95em] italic text-muted">{t('rating.beliefShown', { belief })}</p>}
      <legend id={id} className="mb-1 text-[1.15em] font-semibold leading-snug">{m.question}</legend>
      <div className="grid grid-cols-6 gap-1.5">
        {Array.from({ length: 11 }, (_, i) => (
          <button key={i} type="button" aria-pressed={value === i} aria-label={`${i}${i === 0 ? ` (${m.low})` : i === 10 ? ` (${m.high})` : ''}`}
            onClick={() => onChange(i)}
            className={cx('tap rounded-xl border text-[1.05em] font-medium', value === i ? 'border-accent bg-accent text-on-accent' : 'border-edge bg-card hover:border-accent')}>
            {i}
          </button>
        ))}
        <button type="button" aria-pressed={value === 'skip'} onClick={() => onChange('skip')}
          className={cx('tap rounded-xl border text-[0.85em]', value === 'skip' ? 'border-accent bg-accent-soft font-semibold' : 'border-dashed border-edge text-muted')}>
          {t('rating.skip')}
        </button>
      </div>
      <div className="flex justify-between gap-4 text-[0.85em] text-muted">
        <span>0 = {m.low}</span><span className="text-right">10 = {m.high}</span>
      </div>
    </fieldset>
  );
}

/** Up to 4 ratings on one screen. Continue is enabled once each has a number or a skip. */
export function RatingScreen({ title, sub, measuresToAsk, initial = {}, onDone, onSkipAll, belief, doneLabel, extra, alt }:
  { title: string; sub?: string; measuresToAsk: MeasureId[]; initial?: Ratings; onDone: (r: Ratings) => void; onSkipAll?: () => void;
    belief?: string; doneLabel?: string; extra?: React.ReactNode; alt?: { label: string; onClick: (r: Ratings) => void } }) {
  const [r, setR] = useState<Ratings>(initial);
  const ms = measuresToAsk.slice(0, 4);
  const complete = ms.every((m) => r[m] !== undefined);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-[1.25em]">{title}</h2>
        {sub && <p className="text-[0.9em] text-muted">{sub}</p>}
      </div>
      {ms.map((m) => (
        <div key={m} className="flex flex-col gap-1">
          {m === 'expectation' && <span className="text-[0.85em] text-muted">{t('rating.expectationFirst')}</span>}
          <RatingPad measure={m} value={r[m]} onChange={(v) => setR({ ...r, [m]: v })} belief={belief} />
        </div>
      ))}
      {extra}
      <div className="flex flex-col gap-2">
        <Button kind="primary" full disabled={!complete} onClick={() => onDone(r)}>{doneLabel ?? t('common.continue')}</Button>
        {alt && <Button full disabled={!complete} onClick={() => alt.onClick(r)}>{alt.label}</Button>}
        {onSkipAll && <Button kind="quiet" onClick={onSkipAll}>{t('rating.skipAll')}</Button>}
      </div>
    </div>
  );
}
