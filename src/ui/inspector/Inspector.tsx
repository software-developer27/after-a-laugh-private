// Developer Inspector (#/inspect): every screen with preview presets, and the string table.
import { useState } from 'react';
import { stringsEn } from '../../data/strings.en';
import { presetNames } from '../../preview/presetNames';
import { Muted, Page, Section } from '../components/ui';
import { t } from '../../data/strings';

const routes = ['/welcome', '/', '/checkin', '/happened', '/old-picture', '/practices', '/practice/P9', '/practice/P6', '/comparison', '/moments', '/log',
  '/effects/time', '/effects/practices', '/effects/side', '/effects/comparison', '/effects/old', '/effects/themes', '/effects/lookbacks', '/effects/practice/P9',
  '/journal', '/avoided', '/library', '/chapter/Ch1', '/card/C1.1', '/card/M1', '/card/Q01', '/card/QC1', '/flashcards', '/glossary', '/sources',
  '/reading-path', '/search', '/notes', '/recordings', '/settings', '/about', '/more'];

export function Inspector() {
  const [preset, setPreset] = useState('example');
  const [q, setQ] = useState('');
  const base = window.location.pathname;
  const entries = Object.entries(stringsEn).filter(([k, v]) => !q || k.includes(q) || v.toLowerCase().includes(q.toLowerCase()));
  return (
    <Page title={t('inspect.title')} wide>
      <Section title={t('inspect.presets')}>
        <select value={preset} onChange={(e) => setPreset(e.target.value)} aria-label={t('inspect.presets')}>{presetNames.map((p) => <option key={p}>{p}</option>)}</select>
        <Muted>Preview mode keeps everything in memory; nothing is saved.</Muted>
      </Section>
      <Section title={t('inspect.screens')}>
        <ul className="grid grid-cols-1 gap-1 text-[0.9em] sm:grid-cols-2">
          {routes.map((r) => <li key={r}><a href={`${base}?mode=preview&preset=${preset}#${r}`} target="_blank" rel="noreferrer">{r}</a></li>)}
        </ul>
      </Section>
      <Section title={`${t('inspect.strings')} (${Object.keys(stringsEn).length})`}>
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter" placeholder="Filter" />
        <table className="w-full text-[0.8em]"><tbody>{entries.map(([k, v]) => <tr key={k} className="border-t border-line align-top"><td className="p-1 font-mono">{k}</td><td className="p-1">{v}</td></tr>)}</tbody></table>
      </Section>
    </Page>
  );
}
