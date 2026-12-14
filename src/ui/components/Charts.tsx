// Plain SVG charts. One accent colour; measures are told apart by mark shape and dash, never by red/green.
import { useEffect, useRef, useState } from 'react';
import type { AppDay } from '../../engine/types';
import { diffDays, formatShort } from '../../engine/time';
import type { overTime } from '../../engine/effects';
import { measureShort } from '../../data/measures';

type OT = ReturnType<typeof overTime>;
const H = 230, L = 30, R = 10, T = 12, B = 26;

/** Width of the container in CSS pixels, so chart text renders at its real size. */
function useWidth(initial = 360) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(initial);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
const styles: Record<string, { dash?: string; shape: 'circle' | 'square' | 'triangle'; opacity: number }> = {
  sting: { shape: 'circle', opacity: 1 },
  replay: { dash: '2 4', shape: 'square', opacity: 0.85 },
  urge_hide: { dash: '8 4', shape: 'triangle', opacity: 0.85 },
};

function Mark({ x, y, shape, r = 3.6 }: { x: number; y: number; shape: string; r?: number }) {
  if (shape === 'square') return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill="var(--accent-ink)" fillOpacity={0.6} />;
  if (shape === 'triangle') return <path d={`M${x},${y - r - 1} L${x + r + 1},${y + r} L${x - r - 1},${y + r} Z`} fill="var(--accent-ink)" fillOpacity={0.6} />;
  return <circle cx={x} cy={y} r={r} fill="var(--accent-ink)" fillOpacity={0.6} />;
}

export function OverTimeChart({ ot, measures, focusTitles, practiceNames }:
  { ot: OT; measures: ('sting' | 'replay' | 'urge_hide')[]; focusTitles: (id: string | null) => string; practiceNames: Record<string, string> }) {
  const [ref, W] = useWidth();
  const days = ot.days;
  const n = Math.max(1, days.length - 1);
  const tickRows = ot.ticks.length;
  const HH = H + tickRows * 13 + 8;
  const x = (d: AppDay) => L + (diffDays(days[0], d) / n) * (W - L - R);
  const y = (v: number) => T + (1 - v / 10) * (H - T - B);
  const span = (from: AppDay, to: AppDay) => ({ x: x(from < days[0] ? days[0] : from) - 3, w: Math.max(6, x(to > days.at(-1)! ? days.at(-1)! : to) - x(from < days[0] ? days[0] : from) + 6) });
  const labelEvery = Math.ceil(days.length / Math.max(3, Math.floor(W / 80)));
  return (
    <div ref={ref} className="w-full">
    <svg viewBox={`0 0 ${W} ${HH}`} width={W} height={HH} className="block max-w-full" role="img" aria-label="Daily check-ins over time">
      {[0, 2, 4, 6, 8, 10].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={1} />
          <text x={L - 6} y={y(v) + 4} fontSize={10} textAnchor="end" fill="var(--muted)">{v}</text>
        </g>
      ))}
      {ot.baseline.length > 0 && (() => { const s = span(ot.baseline[0], ot.baseline.at(-1)!); return <rect x={s.x} y={T} width={s.w} height={H - T - B} fill="var(--muted)" fillOpacity={0.1} />; })()}
      {ot.runs.filter((r) => r.to >= days[0] && r.from <= days.at(-1)!).map((r) => {
        const s = span(r.from, r.to);
        return (
          <g key={r.run.id}>
            <rect x={s.x} y={T} width={s.w} height={H - T - B} fill="var(--accent)" fillOpacity={0.1} />
            <text x={Math.max(L + 2, s.x + 4)} y={T + 12} fontSize={11} fill="var(--accent-ink)">Comparison {r.run.number}</text>
          </g>
        );
      })}
      {ot.focus.map((f) => (
        <g key={f.id}>
          <line x1={x(f.day)} x2={x(f.day)} y1={T} y2={H - B} stroke="var(--ink)" strokeOpacity={0.5} strokeWidth={1} />
          <text x={x(f.day) + 3} y={H - B - 4} fontSize={9.5} fill="var(--muted)">{focusTitles(f.toMomentId).slice(0, 22)}</text>
        </g>
      ))}
      {ot.door1InRuns.map((d) => <path key={d} d={`M${x(d)},${H - B - 9} l3.5,6 l-7,0 Z`} fill="var(--ink)" fillOpacity={0.55}><title>Something happened</title></path>)}
      {ot.series.filter((s) => measures.includes(s.measure)).map((s) => {
        const st = styles[s.measure];
        const segs: string[] = [];
        let cur = '';
        for (const p of s.rolling) {
          if (p.value == null) { if (cur) segs.push(cur); cur = ''; continue; }
          cur += `${cur ? 'L' : 'M'}${x(p.day).toFixed(1)},${y(p.value).toFixed(1)} `;
        }
        if (cur) segs.push(cur);
        return (
          <g key={s.measure}>
            {s.points.map((p, i) => <Mark key={i} x={x(p.day)} y={y(p.value)} shape={st.shape} />)}
            {segs.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--accent)" strokeWidth={2.4} strokeDasharray={st.dash} strokeOpacity={st.opacity} />)}
          </g>
        );
      })}
      {ot.selfBlame.map((p, i) => <path key={i} d={`M${x(p.day)},${y(p.value) - 5} l5,5 l-5,5 l-5,-5 Z`} fill="none" stroke="var(--ink)" strokeWidth={1.4} />)}
      {days.map((d, i) => (i % labelEvery === 0 || i === days.length - 1) && (
        <text key={d} x={x(d)} y={H - 8} fontSize={10} textAnchor="middle" fill="var(--muted)">{formatShort(d)}</text>
      ))}
      {ot.ticks.map((row, i) => (
        <g key={row.practice}>
          <text x={L - 6} y={H + 7 + i * 13} fontSize={10} textAnchor="end" fill="var(--muted)">{row.practice}</text>
          {row.days.map((d) => <line key={d} x1={x(d)} x2={x(d)} y1={H + i * 13} y2={H + 9 + i * 13} stroke="var(--accent-ink)" strokeWidth={2} />)}
          <title>{practiceNames[row.practice]}</title>
        </g>
      ))}
    </svg>
    </div>
  );
}

export function Legend({ measures }: { measures: string[] }) {
  return (
    <div className="flex flex-wrap gap-3 text-[0.8em] text-muted">
      {measures.map((m) => (
        <span key={m} className="inline-flex items-center gap-1">
          <svg width="28" height="10" aria-hidden><line x1="0" x2="28" y1="5" y2="5" stroke="var(--accent)" strokeWidth="2.4" strokeDasharray={styles[m]?.dash} /></svg>
          {measureShort[m as keyof typeof measureShort]}
        </span>
      ))}
      <span className="inline-flex items-center gap-1"><svg width="12" height="12" aria-hidden><path d="M6,1 l5,5 l-5,5 l-5,-5 Z" fill="none" stroke="var(--ink)" /></svg>Self-blame (weekly)</span>
    </div>
  );
}

/** Small bar sparkline of change per session (bars below the midline = a fall). */
export function Sparkline({ values }: { values: number[] }) {
  if (!values.length) return null;
  const w = Math.max(40, values.length * 7), h = 34, mid = h / 2;
  const top = Math.max(3, ...values.map((v) => Math.abs(v)));
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={Math.min(160, w * 1.6)} height={h * 1.2} preserveAspectRatio="none" aria-hidden>
      <line x1={0} x2={w} y1={mid} y2={mid} stroke="var(--line)" />
      {values.map((v, i) => {
        const bh = (Math.abs(v) / top) * (mid - 1);
        return <rect key={i} x={i * 7 + 1} width={5} y={v < 0 ? mid : mid - bh} height={Math.max(1, bh)} fill="var(--accent)" />;
      })}
    </svg>
  );
}

/** Change over time (one dot per session, in order). */
export function ChangeChart({ points }: { points: { change: number; day: AppDay }[] }) {
  const w = 600, h = 200, l = 44, b = 40, t = 10;
  const n = Math.max(1, points.length - 1);
  const y = (v: number) => t + ((10 - v) / 20) * (h - t - b);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Change per session over time">
      {[-10, -5, 0, 5, 10].map((v) => <g key={v}><line x1={l} x2={w} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={v === 0 ? 1.5 : 1} /><text x={l - 5} y={y(v) + 4} fontSize={18} textAnchor="end" fill="var(--muted)">{v}</text></g>)}
      <path d={points.map((p, i) => `${i ? 'L' : 'M'}${l + (i / n) * (w - l - 10)},${y(p.change)}`).join(' ')} fill="none" stroke="var(--accent)" strokeOpacity={0.5} />
      {points.map((p, i) => <circle key={i} cx={l + (i / n) * (w - l - 10)} cy={y(p.change)} r={7} fill="var(--accent)" />)}
      <text x={l} y={h - 5} fontSize={18} fill="var(--muted)">{points[0] && formatShort(points[0].day)}</text>
      <text x={w - 10} y={h - 5} fontSize={18} textAnchor="end" fill="var(--muted)">{points.at(-1) && formatShort(points.at(-1)!.day)}</text>
    </svg>
  );
}

/** Change against starting level, one dot per session. */
export function StartVsChange({ points }: { points: { before: number; change: number }[] }) {
  const w = 600, h = 220, l = 44, b = 40, t = 10;
  const x = (v: number) => l + (v / 10) * (w - l - 10);
  const y = (v: number) => t + ((10 - v) / 20) * (h - t - b);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Change against starting level">
      {[-10, -5, 0, 5, 10].map((v) => <g key={v}><line x1={l} x2={w} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={v === 0 ? 1.5 : 1} /><text x={l - 5} y={y(v) + 4} fontSize={18} textAnchor="end" fill="var(--muted)">{v}</text></g>)}
      {[0, 2, 4, 6, 8, 10].map((v) => <text key={v} x={x(v)} y={h - 14} fontSize={18} textAnchor="middle" fill="var(--muted)">{v}</text>)}
      <text x={w - 10} y={h - 2} fontSize={18} textAnchor="end" fill="var(--muted)">starting level →</text>
      {points.map((p, i) => <circle key={i} cx={x(p.before) + ((i % 3) - 1) * 3} cy={y(p.change)} r={8} fill="var(--accent)" fillOpacity={0.55} />)}
    </svg>
  );
}

export function Bars({ labels, values, max }: { labels: string[]; values: number[]; max?: number }) {
  const m = Math.max(1, max ?? Math.max(...values));
  return (
    <div className="flex items-end gap-1.5" style={{ height: 70 }} role="img" aria-label={labels.map((l, i) => `${l}: ${values[i]}`).join(', ')}>
      {values.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <div className="w-full rounded-t bg-accent" style={{ height: `${(v / m) * 48}px`, minHeight: v ? 2 : 0 }} />
          <span className="text-[0.65em] text-muted">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
