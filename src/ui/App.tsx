import { useEffect } from 'react';
import { HashRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useStore, store } from '../state/store';
import { t } from '../data/strings';
import { SheetHost, cx } from './components/ui';
import { Welcome } from './screens/Welcome';
import { Home } from './screens/Home';
import { Checkin } from './screens/Checkin';
import { Happened } from './screens/Happened';
import { OldPicture } from './screens/OldPicture';
import { PracticeMenu, PracticeCard } from './screens/Practices';
import { SessionRunner } from './screens/Session';
import { ComparisonScreen } from './screens/Comparison';
import { MomentsScreen, MomentDetail } from './screens/Moments';
import { LogScreen } from './screens/Log';
import { EffectsScreen, PracticeResult } from './screens/Effects';
import { LookbackScreen } from './screens/Lookback';
import { JournalScreen, AvoidedScreen } from './screens/Journal';
import { Library, ChapterScreen, CardScreen, FlashcardsScreen, GlossaryScreen, SourcesScreen, ReadingPathScreen, NotesScreen } from './screens/Study';
import { SearchScreen } from './screens/Search';
import { RecordingsScreen } from './screens/Recordings';
import { SettingsScreen, AboutScreen } from './screens/Settings';
import { MoreScreen } from './screens/More';
import { FollowUpScreen } from './screens/FollowUp';
import { DamagedScreen } from './screens/Damaged';
import { Inspector } from './inspector/Inspector';

function useTheme() {
  const s = useStore();
  useEffect(() => {
    const el = document.documentElement;
    if (s.settings.theme === 'system') el.removeAttribute('data-theme'); else el.setAttribute('data-theme', s.settings.theme);
    el.setAttribute('data-size', s.settings.textSize);
    el.setAttribute('data-font', s.settings.font);
  }, [s.settings.theme, s.settings.textSize, s.settings.font]);
}

const navItems = [
  { to: '/', key: 'nav.home', icon: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { to: '/practices', key: 'nav.practise', icon: 'M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5' },
  { to: '/effects', key: 'nav.effects', icon: 'M4 20V10 M10 20V4 M16 20v-7 M21 20H3' },
  { to: '/library', key: 'nav.study', icon: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M19 19v2H6' },
  { to: '/more', key: 'nav.more', icon: 'M5 12h.01 M12 12h.01 M19 12h.01' },
] as const;

function Nav() {
  const loc = useLocation();
  const active = (to: string) => (to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(to) ||
    (to === '/library' && /^\/(chapter|card|flashcards|glossary|reading-path|sources)/.test(loc.pathname)) ||
    (to === '/practices' && /^\/(practice|session|comparison|happened|old-picture)/.test(loc.pathname)));
  return (
    <nav aria-label="Main" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card md:inset-y-0 md:left-0 md:right-auto md:w-44 md:border-r md:border-t-0">
      <div className="hidden px-4 pb-2 pt-5 text-[0.95em] font-semibold md:block">{t('app.name')}</div>
      <ul className="mx-auto flex max-w-read justify-around md:flex-col md:gap-1 md:px-2">
        {navItems.map((n) => (
          <li key={n.to} className="flex-1 md:flex-none">
            <NavLink to={n.to} aria-current={active(n.to) ? 'page' : undefined}
              className={cx('tap flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[0.72em] no-underline md:flex-row md:justify-start md:gap-3 md:px-3 md:text-[0.9em]',
                active(n.to) ? 'font-semibold text-accent-ink md:bg-accent-soft' : 'text-muted')}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active(n.to) ? 2.2 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={n.icon} /></svg>
              {t(n.key)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { if (!pathname.startsWith('/card/')) window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Shell() {
  const s = useStore();
  const loc = useLocation();
  useTheme();
  useEffect(() => {
    const f = () => { if (document.visibilityState === 'visible') store.sweep(); };
    document.addEventListener('visibilitychange', f);
    const id = window.setInterval(() => store.sweep(), 60_000);
    return () => { document.removeEventListener('visibilitychange', f); window.clearInterval(id); };
  }, []);
  if (s.status === 'loading') return <div className="p-6 text-muted">…</div>;
  if (s.status === 'damaged') return <DamagedScreen />;
  if (!s.settings.onboarded && loc.pathname !== '/welcome' && !loc.pathname.startsWith('/inspect')) return <Navigate to="/welcome" replace />;
  const immersive = /^\/(welcome|session\/[^/]+\/stages)/.test(loc.pathname);
  return (
    <div className={cx(!immersive && 'md:pl-44')}>
      <ScrollTop />
      <main className="pt-2">
        <Routes>
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/" element={<Home />} />
          <Route path="/checkin" element={<Checkin />} />
          <Route path="/checkin/:day" element={<Checkin />} />
          <Route path="/happened" element={<Happened />} />
          <Route path="/old-picture" element={<OldPicture />} />
          <Route path="/practices" element={<PracticeMenu />} />
          <Route path="/practice/:id" element={<PracticeCard />} />
          <Route path="/session/:sid" element={<SessionRunner />} />
          <Route path="/session/:sid/stages" element={<SessionRunner />} />
          <Route path="/followup/:fid" element={<FollowUpScreen />} />
          <Route path="/comparison" element={<ComparisonScreen />} />
          <Route path="/moments" element={<MomentsScreen />} />
          <Route path="/moment/:id" element={<MomentDetail />} />
          <Route path="/log" element={<LogScreen />} />
          <Route path="/effects" element={<EffectsScreen />} />
          <Route path="/effects/:tab" element={<EffectsScreen />} />
          <Route path="/effects/practice/:id" element={<PracticeResult />} />
          <Route path="/lookback/:week" element={<LookbackScreen />} />
          <Route path="/journal" element={<JournalScreen />} />
          <Route path="/avoided" element={<AvoidedScreen />} />
          <Route path="/library" element={<Library />} />
          <Route path="/chapter/:id" element={<ChapterScreen />} />
          <Route path="/card/:id" element={<CardScreen />} />
          <Route path="/flashcards" element={<FlashcardsScreen />} />
          <Route path="/glossary" element={<GlossaryScreen />} />
          <Route path="/sources" element={<SourcesScreen />} />
          <Route path="/reading-path" element={<ReadingPathScreen />} />
          <Route path="/search" element={<SearchScreen />} />
          <Route path="/notes" element={<NotesScreen />} />
          <Route path="/recordings" element={<RecordingsScreen />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="/about" element={<AboutScreen />} />
          <Route path="/more" element={<MoreScreen />} />
          <Route path="/inspect" element={<Inspector />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!immersive && <Nav />}
      <SheetHost />
    </div>
  );
}

export function App() {
  return <HashRouter><Shell /></HashRouter>;
}
