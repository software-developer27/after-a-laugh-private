import { isValidElement, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { t } from '../../data/strings';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export { cx };

type BtnKind = 'primary' | 'secondary' | 'quiet';
const btnClass = (kind: BtnKind, full?: boolean, small?: boolean) =>
  cx(
    'tap inline-flex items-center justify-center gap-2 rounded-xl text-center font-medium transition-colors disabled:opacity-50',
    small ? 'px-3 py-1.5 text-[0.9em]' : 'px-4 py-2.5',
    full && 'w-full',
    kind === 'primary' && 'bg-accent text-on-accent hover:brightness-110',
    kind === 'secondary' && 'border border-edge bg-card text-ink hover:border-accent',
    kind === 'quiet' && 'text-accent-ink underline-offset-4 hover:underline',
  );

export function Button({ kind = 'secondary', full, small, className, ...p }:
  React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: BtnKind; full?: boolean; small?: boolean }) {
  return <button type="button" {...p} className={cx(btnClass(kind, full, small), className)} />;
}
export function LinkButton({ to, kind = 'secondary', full, small, children, className }:
  { to: string; kind?: BtnKind; full?: boolean; small?: boolean; children: ReactNode; className?: string }) {
  return <Link to={to} className={cx(btnClass(kind, full, small), 'no-underline', className)}>{children}</Link>;
}

export function Card({ children, soft, className, as: As = 'div' }: { children: ReactNode; soft?: boolean; className?: string; as?: any }) {
  return (
    <As className={cx('flex flex-col gap-3 rounded-2xl border p-4', soft ? 'border-transparent bg-accent-soft' : 'border-line bg-card', className)}>
      {children}
    </As>
  );
}

export function Page({ title, children, back = true, actions, wide }: { title?: ReactNode; children: ReactNode; back?: boolean | string; actions?: ReactNode; wide?: boolean }) {
  const nav = useNavigate();
  useEffect(() => { if (typeof title === 'string') document.title = `${title} · ${t('app.name')}`; }, [title]);
  return (
    <div className={cx('mx-auto flex w-full flex-col gap-5 px-4 pb-28 pt-3 md:pb-12', wide ? 'max-w-5xl' : 'max-w-read')}>
      {(back || title || actions) && (
        <header className="flex flex-col gap-1">
          {back && (
            <div>
              <button type="button" className="tap -ml-2 inline-flex items-center gap-1 px-2 text-[0.9em] text-accent-ink"
                onClick={() => (typeof back === 'string' ? nav(back) : window.history.length > 1 ? nav(-1) : nav('/'))}>
                <span aria-hidden>‹</span> {t('common.back')}
              </button>
            </div>
          )}
          <div className="flex items-start justify-between gap-3">
            {title && <h1 className="text-[1.45em]">{title}</h1>}
            {actions}
          </div>
        </header>
      )}
      {children}
    </div>
  );
}

export function Section({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('flex flex-col gap-3', className)}>
      {title && <h2 className="text-[1.1em]">{title}</h2>}
      {children}
    </section>
  );
}

export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('text-[0.88em] text-muted', className)}>{children}</p>;
}

export function ChoiceRow<T extends string>({ value, options, onChange, label }:
  { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-xl border border-edge bg-card p-1">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cx('tap min-w-0 flex-1 rounded-lg px-2 py-1.5 text-[0.92em] [overflow-wrap:anywhere]', value === o.value ? 'bg-accent text-on-accent' : 'text-ink')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="tap flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-card px-3 py-2.5">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1" />
      <span>{children}</span>
    </label>
  );
}

export function Radio({ checked, onChange, children, name }: { checked: boolean; onChange: () => void; children: ReactNode; name: string }) {
  return (
    <label className={cx('tap flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5', checked ? 'border-accent bg-accent-soft' : 'border-line bg-card')}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-1" />
      <span>{children}</span>
    </label>
  );
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return <label htmlFor={htmlFor} className="text-[0.92em] font-medium">{children}</label>;
}

/** Tag picker: my tags plus suggested theme tags; add a new one inline. */
export function TagPicker({ value, onChange, tags, suggested = [] }: { value: string[]; onChange: (v: string[]) => void; tags: string[]; suggested?: string[] }) {
  const [adding, setAdding] = useState('');
  const all = [...new Set([...tags, ...suggested, ...value])];
  const toggle = (tg: string) => onChange(value.includes(tg) ? value.filter((x) => x !== tg) : [...value, tg]);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {all.map((tg) => (
          <button key={tg} type="button" aria-pressed={value.includes(tg)} onClick={() => toggle(tg)}
            className={cx('tap rounded-full border px-3 py-1 text-[0.88em]', value.includes(tg) ? 'border-accent bg-accent text-on-accent' : suggested.includes(tg) && !tags.includes(tg) ? 'border-dashed border-edge' : 'border-edge bg-card')}>
            {tg}
          </button>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = adding.trim(); if (v && !value.includes(v)) onChange([...value, v]); setAdding(''); }}>
        <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder={t('settings.tagsAdd')} aria-label={t('settings.tagsAdd')} />
        <Button type="submit" small>{t('avoided.add')}</Button>
      </form>
    </div>
  );
}

/** Text that saves itself after a short pause. */
export function AutoText({ value, onSave, multiline = true, placeholder, label, id }:
  { value: string; onSave: (v: string) => void; multiline?: boolean; placeholder?: string; label?: string; id?: string }) {
  const [v, setV] = useState(value);
  const [saved, setSaved] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef(v);
  useEffect(() => { setV(value); }, [value]);
  useEffect(() => () => { if (timer.current) { window.clearTimeout(timer.current); if (latest.current !== value) onSave(latest.current); } }, []); // eslint-disable-line
  const change = (x: string) => {
    setV(x); latest.current = x; setSaved(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { onSave(x); setSaved(true); timer.current = undefined; }, 600);
  };
  return (
    <div className="flex flex-col gap-1">
      {label && <Label htmlFor={id}>{label}</Label>}
      {multiline
        ? <textarea id={id} value={v} placeholder={placeholder} onChange={(e) => change(e.target.value)} aria-label={label ?? placeholder} />
        : <input id={id} value={v} placeholder={placeholder} onChange={(e) => change(e.target.value)} aria-label={label ?? placeholder} />}
      <span className="h-4 text-[0.75em] text-muted" aria-live="polite">{saved ? t('common.saved') : ''}</span>
    </div>
  );
}

// ---- Sheet (popover from the bottom), used for citations, glossary terms and confirmations.
let sheetContent: ReactNode = null;
const sheetListeners = new Set<() => void>();
let sheetVersion = 0;
export function openSheet(c: ReactNode) { sheetContent = c; sheetVersion++; sheetListeners.forEach((l) => l()); }
export function closeSheet() { openSheet(null); }
export function SheetHost() {
  useSyncExternalStore((f) => { sheetListeners.add(f); return () => sheetListeners.delete(f); }, () => sheetVersion);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!sheetContent) return;
    ref.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') closeSheet(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  if (!sheetContent) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center" onClick={closeSheet}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}
        className="safe-bottom flex max-h-[80vh] w-full max-w-read flex-col gap-3 overflow-auto rounded-t-2xl border border-line bg-card p-5 md:rounded-2xl">
        {sheetContent}
        <Button onClick={closeSheet}>{t('common.close')}</Button>
      </div>
    </div>
  );
}

export function confirmSheet(message: string, confirmLabel: string, onConfirm: () => void) {
  openSheet(
    <div className="flex flex-col gap-3">
      <p>{message}</p>
      <Button kind="primary" onClick={() => { closeSheet(); onConfirm(); }}>{confirmLabel}</Button>
    </div>,
  );
}

export function download(name: string, content: BlobPart, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** A label above a control. A single input, textarea or select is wrapped in a real <label>. */
export function Label2({ label, children }: { label: string; children: ReactNode }) {
  const single = isValidElement(children) && typeof children.type === 'string' && ['input', 'textarea', 'select'].includes(children.type);
  if (single) return <label className="flex flex-col gap-1"><span className="text-[0.92em] font-medium">{label}</span>{children}</label>;
  return <div className="flex flex-col gap-1" role="group" aria-label={label}><span className="text-[0.92em] font-medium">{label}</span>{children}</div>;
}

export function UntestedLabel({ kind }: { kind?: 'untested' | 'registered' | 'untestedSelfHelp' }) {
  if (!kind) return null;
  const text = kind === 'registered' ? t('common.registeredNoResults') : kind === 'untestedSelfHelp' ? 'untested as self-help' : t('common.untested');
  return <span className="tag-chip">{text}</span>;
}
