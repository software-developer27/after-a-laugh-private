import { Link } from 'react-router-dom';
import { t } from '../../data/strings';
import { Page } from '../components/ui';

const items: [string, string][] = [
  ['/moments', 'moments.title'], ['/journal', 'journal.title'], ['/log', 'log.title'], ['/avoided', 'avoided.title'],
  ['/search', 'search.title'], ['/notes', 'notes.title'], ['/glossary', 'glossary.title'], ['/sources', 'sources.title'],
  ['/recordings', 'rec.title'], ['/settings', 'settings.title'], ['/about', 'about.title'],
];
export function MoreScreen() {
  return (
    <Page title={t('nav.more')} back={false}>
      <ul className="flex flex-col gap-2">
        {items.map(([to, key]) => (
          <li key={to}><Link to={to} className="tap flex items-center justify-between rounded-xl border border-line bg-card px-4 py-3 text-ink no-underline hover:border-accent">{t(key)}<span aria-hidden className="text-muted">›</span></Link></li>
        ))}
      </ul>
    </Page>
  );
}
