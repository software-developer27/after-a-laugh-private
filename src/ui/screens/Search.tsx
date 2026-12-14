import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../state/store';
import { t } from '../../data/strings';
import { Muted, Page, Section } from '../components/ui';
import { search, type SearchDoc } from '../../engine/search';
import { cardMeta, glossary, passages } from '../../data/study';
import { practices } from '../../data/practices';
import { cardBody, cardTitle } from '../content';
import { plainText } from '../components/Text';

const contentDocs: SearchDoc[] = [
  ...cardMeta.map((c) => ({ group: 'content' as const, id: c.id, title: plainText(cardTitle(c.id)), route: `/card/${c.id}`,
    text: plainText(c.type === 'passage' ? `${passages[c.id].quote} ${passages[c.id].commentary}` : cardBody(c.id)) })),
  ...practices.map((p) => ({ group: 'content' as const, id: p.id, title: p.name, route: `/practice/${p.id}`,
    text: plainText([p.intro, p.notice, ...p.parts.flatMap((x) => x.steps.map((s) => `${s.title} ${s.body ?? ''}`))].join(' ')) })),
  ...glossary.map((g) => ({ group: 'content' as const, id: `g:${g.term}`, title: g.term, route: '/glossary', text: plainText(g.definition) })),
];

export function SearchScreen() {
  const s = useStore();
  const [q, setQ] = useState('');
  const docs = useMemo<SearchDoc[]>(() => [
    ...contentDocs,
    ...s.data.notes.map((n) => ({ group: 'notes' as const, id: n.id, title: n.targetId.replace(/^(card|reflect|practice):/, ''), route: n.targetId.startsWith('practice:') ? `/practice/${n.targetId.slice(9)}` : `/card/${n.targetId.replace(/^(card|reflect):/, '')}`, text: n.text })),
    ...s.data.sessions.filter((x) => x.note).map((x) => ({ group: 'notes' as const, id: x.id, title: `${x.practiceId} · ${x.day}`, route: `/session/${x.id}`, text: x.note! })),
    ...s.data.journal.map((j) => ({ group: 'journal' as const, id: j.id, title: j.title ?? j.at.slice(0, 10), route: '/journal', text: j.text })),
    ...s.data.moments.map((m) => ({ group: 'moments' as const, id: m.id, title: m.title, route: `/moment/${m.id}`,
      text: [m.recent?.whatHappened, m.recent?.place, m.old?.picture, m.old?.beliefSentence].filter(Boolean).join(' ') })),
  ], [s.data.notes, s.data.sessions, s.data.journal, s.data.moments]);
  const hits = search(docs, q);
  const groups = ['content', 'notes', 'journal', 'moments'] as const;
  return (
    <Page title={t('search.title')}>
      <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search.placeholder')} aria-label={t('search.title')} />
      {q.trim().length >= 2 && !hits.length && <Muted>{t('search.none', { q })}</Muted>}
      {groups.map((g) => {
        const hs = hits.filter((h) => h.group === g);
        if (!hs.length) return null;
        return (
          <Section key={g} title={t(`search.${g}`)}>
            <ul className="flex flex-col gap-2">{hs.map((h) => (
              <li key={h.group + h.id}><Link to={h.route} className="flex flex-col rounded-xl border border-line bg-card px-3 py-2 text-ink no-underline hover:border-accent">
                <span className="font-semibold">{h.title}</span><span className="text-[0.85em] text-muted">{h.snippet}</span></Link></li>
            ))}</ul>
          </Section>
        );
      })}
    </Page>
  );
}
