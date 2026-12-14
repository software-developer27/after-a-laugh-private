// Study library: chapters, cards by type, flashcards, glossary, sources, reading path, my notes.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore, store } from '../../state/store';
import { t } from '../../data/strings';
import { chapterList, cardMeta, passages, quickChecks, readingPath, flashcards, glossary, reflectionPrompts } from '../../data/study';
import { sources } from '../../data/reference';
import { Button, Card, Check, LinkButton, Muted, Page, Section, cx, confirmSheet } from '../components/ui';
import { Inline, MD, TextProvider, showSource, conceptCardFor } from '../components/Text';
import { NoteField } from '../components/NoteField';
import { cardBody, cardTitle, chapterOf, metaById, typeLabel } from '../content';
import { put, del } from '../../engine/changes';
import { uid } from '../../engine/time';
import { addAllCards, addChapterCards, answer, dueCards, flashChapter, ROUND_SIZE } from '../../engine/flashcards';
import { togglePathTick } from '../../engine/study';
import { plainText } from '../components/Text';

const collections: { key: string; label: string; match: (id: string) => boolean }[] = [
  { key: 'concepts', label: 'library.concepts', match: (id) => /^K\d/.test(id) },
  { key: 'cases', label: 'library.cases', match: (id) => /^V\d/.test(id) },
  { key: 'passages', label: 'library.passages', match: (id) => /^Q\d/.test(id) },
  { key: 'compare', label: 'library.compare', match: (id) => /^X\d/.test(id) },
  { key: 'map', label: 'library.map', match: (id) => id === 'M1' },
  { key: 'checks', label: 'library.checks', match: (id) => /^QC\d/.test(id) },
];

function CardLink({ id, opened }: { id: string; opened: boolean }) {
  const m = metaById[id];
  return (
    <Link to={`/card/${id}`} className="tap flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2 text-ink no-underline hover:border-accent">
      <span className="flex flex-col"><span className="text-[0.75em] text-muted">{id} · {typeLabel[m?.type ?? 'reading']}</span><span><Inline text={cardTitle(id)} /></span></span>
      <span aria-label={opened ? 'opened' : 'not opened'} className="text-accent-ink">{opened ? '✓' : ''}</span>
    </Link>
  );
}

export function Library() {
  const s = useStore();
  const [params] = useSearchParams();
  const opened = new Set(s.data.readState.map((r) => r.cardId));
  const col = collections.find((c) => c.key === params.get('collection'));
  if (col) {
    return (
      <Page title={t(col.label)}>
        <ul className="flex flex-col gap-2">{cardMeta.filter((c) => col.match(c.id)).map((c) => <li key={c.id}><CardLink id={c.id} opened={opened.has(c.id)} /></li>)}</ul>
      </Page>
    );
  }
  return (
    <Page title={t('library.title')} back={false}>
      <Section title={t('library.chapters')}>
        <ul className="flex flex-col gap-2">
          {chapterList.map((ch, i) => {
            const n = ch.cards.filter((c) => opened.has(c)).length;
            return (
              <li key={ch.id}>
                <Link to={`/chapter/${ch.id}`} className="flex flex-col gap-0.5 rounded-2xl border border-line bg-card px-4 py-3 text-ink no-underline hover:border-accent">
                  <span className="font-semibold">{i + 1}. <Inline text={ch.title} /></span>
                  <span className="prose-body text-[0.9em] text-muted">{ch.intro}</span>
                  <span className="text-[0.8em] text-muted">{t('library.progress', { n, m: ch.cards.length })}{n === ch.cards.length ? ' ✓' : ''}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section title={t('library.collections')}>
        <div className="grid grid-cols-2 gap-2">
          {collections.map((c) => <LinkButton key={c.key} to={`/library?collection=${c.key}`}>{t(c.label)}</LinkButton>)}
          <LinkButton to="/reading-path">{t('library.path')}</LinkButton>
          <LinkButton to="/flashcards">{t('library.flash')}</LinkButton>
          <LinkButton to="/glossary">{t('glossary.title')}</LinkButton>
          <LinkButton to="/sources">{t('sources.title')}</LinkButton>
        </div>
      </Section>
    </Page>
  );
}

export function ChapterScreen() {
  const s = useStore();
  const { id } = useParams();
  const ch = chapterList.find((c) => c.id === id);
  if (!ch) return <Page title="–">–</Page>;
  const opened = new Set(s.data.readState.map((r) => r.cardId));
  return (
    <Page title={<Inline text={ch.title} />}>
      <p className="prose-body italic text-muted">{ch.intro}</p>
      <ul className="flex flex-col gap-2">{ch.cards.map((c) => <li key={c}><CardLink id={c} opened={opened.has(c)} /></li>)}</ul>
    </Page>
  );
}

function MapM1() {
  const nav = useNavigate();
  const cell = (x: number, y: number, label: string, sub: string, to?: string, strong?: boolean) => (
    <g role={to ? 'link' : undefined} tabIndex={to ? 0 : undefined} style={{ cursor: to ? 'pointer' : 'default' }}
      onClick={() => to && nav(`/card/${to}`)} onKeyDown={(e) => { if (to && (e.key === 'Enter' || e.key === ' ')) nav(`/card/${to}`); }}>
      <rect x={x} y={y} width={150} height={78} rx={12} fill={strong ? 'var(--accent-soft)' : 'var(--card)'} stroke={strong ? 'var(--accent)' : 'var(--edge)'} strokeWidth={strong ? 2 : 1} />
      <text x={x + 75} y={y + 34} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--ink)">{label}</text>
      <text x={x + 75} y={y + 55} textAnchor="middle" fontSize={11} fill="var(--accent-ink)">{sub}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 420 330" className="w-full" role="img" aria-label="Concept map: taken in and judged unfair">
      <text x={250} y={18} textAnchor="middle" fontSize={12} fill="var(--muted)">Did I judge it unfair?</text>
      <text x={170} y={36} textAnchor="middle" fontSize={11} fill="var(--muted)">yes</text>
      <text x={330} y={36} textAnchor="middle" fontSize={11} fill="var(--muted)">no</text>
      <text x={18} y={150} fontSize={12} fill="var(--muted)" transform="rotate(-90 18 150)" textAnchor="middle">Did I take the put-down in?</text>
      <text x={60} y={92} fontSize={11} fill="var(--muted)" textAnchor="end">yes</text>
      <text x={60} y={192} fontSize={11} fill="var(--muted)" textAnchor="end">no</text>
      {cell(95, 50, 'Humiliation', '→ K06', 'K06', true)}
      {cell(255, 50, 'Shame', '→ K05', 'K05')}
      {cell(95, 150, 'Anger', '')}
      {cell(255, 150, 'it passes', '[AI idea]')}
      <g onClick={() => nav('/card/K07')} style={{ cursor: 'pointer' }} role="link" tabIndex={0}>
        <path d="M120,262 L150,132" stroke="var(--accent)" strokeWidth={1.6} markerEnd="url(#arr)" fill="none" />
        <text x={36} y={282} fontSize={11} fill="var(--accent-ink)">witnesses · laughter · status difference, hostility (→ K07)</text>
      </g>
      <path d="M150,130 C150,140 150,146 150,148" stroke="var(--ink)" strokeWidth={1.4} markerEnd="url(#arr2)" fill="none" />
      <text x={175} y={143} fontSize={10.5} fill="var(--muted)">reacting actively, more control · progress? open</text>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" /></marker>
        <marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--ink)" /></marker>
      </defs>
    </svg>
  );
}

function QuickCheck({ id }: { id: string }) {
  const qs = quickChecks[id] ?? [];
  const [ans, setAns] = useState<(number | null)[]>(qs.map(() => null));
  const [checked, setChecked] = useState<boolean[]>(qs.map(() => false));
  const score = qs.filter((q, i) => checked[i] && ans[i] === q.correct).length;
  const allChecked = checked.every(Boolean);
  return (
    <div className="flex flex-col gap-5">
      {qs.map((q, i) => (
        <fieldset key={i} className="flex flex-col gap-2">
          <legend className="mb-1 font-semibold">{i + 1}. {q.q}</legend>
          {q.options.map((o, j) => (
            <label key={j} className={cx('tap flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2',
              checked[i] && j === q.correct ? 'border-accent bg-accent-soft' : ans[i] === j ? 'border-accent' : 'border-line bg-card')}>
              <input type="radio" name={`${id}-${i}`} checked={ans[i] === j} disabled={checked[i]} onChange={() => setAns(ans.map((a, k) => (k === i ? j : a)))} className="mt-1" />
              <span>{'ABCD'[j]}) {o}</span>
            </label>
          ))}
          {!checked[i] ? <Button small disabled={ans[i] == null} onClick={() => setChecked(checked.map((c, k) => (k === i ? true : c)))}>{t('check.answer')}</Button> : (
            <p className="prose-body text-[0.95em]"><strong>{ans[i] === q.correct ? t('check.right') : t('check.notQuite')}</strong> <Inline text={q.explanation} /></p>
          )}
        </fieldset>
      ))}
      {allChecked && (
        <Card soft>
          <p className="font-semibold">{t('check.score', { n: score, m: qs.length })}</p>
          <Button small onClick={() => { setAns(qs.map(() => null)); setChecked(qs.map(() => false)); }}>{t('check.again')}</Button>
        </Card>
      )}
    </div>
  );
}

export function CardScreen() {
  const s = useStore();
  const { id } = useParams();
  const meta = id ? metaById[id] : undefined;
  const ref = useRef<HTMLDivElement>(null);
  const ch = id ? chapterOf(id) : null;

  // R19 + read state + scroll position
  useEffect(() => {
    if (!id || !meta) return;
    const now = store.now().toISOString();
    const rs = store.data.readState.find((r) => r.cardId === id);
    store.apply([put('readState', { cardId: id, firstOpenedAt: rs?.firstOpenedAt ?? now, lastOpenedAt: now, scrollY: rs?.scrollY ?? 0 })]);
    if (ch) store.apply(addChapterCards(store.data, ch.id, store.today()));
    const y = rs?.scrollY ?? 0;
    window.scrollTo(0, y);
    let tm: number | undefined;
    const onScroll = () => {
      window.clearTimeout(tm);
      tm = window.setTimeout(() => { const cur = store.data.readState.find((r) => r.cardId === id); if (cur) store.apply([put('readState', { ...cur, scrollY: Math.round(window.scrollY) })]); }, 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.clearTimeout(tm); };
  }, [id]); // eslint-disable-line

  const highlights = s.data.highlights.filter((h) => h.cardId === id);
  const ctx = useMemo(() => ({ glossaryLinks: meta?.type === 'reading', seen: new Set<string>(), highlights: highlights.map((h) => h.text) }), [id, s.data.highlights, meta?.type]); // eslint-disable-line
  if (!id || !meta) return <Page title="–">–</Page>;
  ctx.seen.clear();
  const body = cardBody(id);
  const idx = ch ? ch.cards.indexOf(id) : -1;
  const prev = ch && idx > 0 ? ch.cards[idx - 1] : null;
  const next = ch && idx < ch.cards.length - 1 ? ch.cards[idx + 1] : null;

  const highlight = () => {
    const sel = window.getSelection();
    const text = sel?.toString().replace(/\s+/g, ' ').trim();
    if (!text || !ref.current || !sel?.anchorNode || !ref.current.contains(sel.anchorNode)) return;
    const plain = plainText(body);
    const start = Math.max(0, plain.indexOf(text));
    store.apply([put('highlights', { id: uid('h'), cardId: id, text, start, end: start + text.length, createdAt: store.now().toISOString() })]);
    sel.removeAllRanges();
  };

  let content: React.ReactNode;
  if (meta.type === 'passage') {
    const p = passages[id];
    content = (
      <>
        <blockquote className="prose-body flex flex-col gap-2 border-l-4 border-accent pl-4 text-[1.12em]">
          <p>“{p.quote}”</p>
          <footer className="text-[0.8em] text-muted"><Inline text={p.cite} /></footer>
        </blockquote>
        <MD text={p.commentary} />
      </>
    );
  } else if (meta.type === 'quickcheck') content = <QuickCheck id={id} />;
  else if (meta.type === 'map') {
    const [desc, rest] = body.split('**Caption:**');
    content = (
      <>
        <Card className="p-2"><MapM1 /></Card>
        <MD text={'**Caption:**' + (rest ?? '')} />
        <details><summary className="tap cursor-pointer py-2 text-accent-ink">Text version</summary><MD text={desc} /></details>
      </>
    );
  } else content = <MD text={body} />;

  const prompt = reflectionPrompts[id];
  return (
    <Page title={<span className="flex flex-col gap-1"><span className="text-[0.55em] font-normal text-muted">{id} · {typeLabel[meta.type]}{ch ? ` · ${ch.id}` : ''}</span><Inline text={meta.type === 'passage' ? t('library.passages') : meta.title} /></span>}>
      <TextProvider value={ctx}>
        <div ref={ref} className="flex flex-col gap-4">{content}</div>
      </TextProvider>
      {meta.type !== 'quickcheck' && meta.type !== 'passage' && <Button small kind="secondary" onClick={highlight} className="self-start">{t('card.highlight')}</Button>}
      {highlights.length > 0 && (
        <ul className="flex flex-col gap-1">{highlights.map((h) => (
          <li key={h.id} className="flex items-start justify-between gap-2 text-[0.9em]"><mark>{h.text}</mark>
            <Button small kind="quiet" onClick={() => store.apply([del('highlights', h.id)])}>{t('card.removeHighlight')}</Button></li>
        ))}</ul>
      )}
      {meta.sources.length > 0 && s.settings.showSources !== undefined && meta.type !== 'passage' && (
        <p className="flex flex-wrap gap-2 text-[0.85em] text-muted">
          {t('practice.sources')}: {meta.sources.map((x) => <button key={x} type="button" className="src-ref" onClick={() => showSource(x)}>{x}</button>)}
        </p>
      )}
      {prompt && (
        <Card soft>
          <h2 className="text-[1.0em]">{t('card.reflect')}</h2>
          <NoteField targetId={`reflect:${id}`} label={prompt} />
        </Card>
      )}
      {meta.type !== 'quickcheck' && <NoteField targetId={`card:${id}`} />}
      <nav className="flex flex-wrap justify-between gap-2">
        {prev ? <LinkButton to={`/card/${prev}`} small>‹ {t('card.prev')}</LinkButton> : <span />}
        {ch && <LinkButton to={`/chapter/${ch.id}`} small kind="quiet">{t('card.backToChapter')}</LinkButton>}
        {next ? <LinkButton to={`/card/${next}`} small kind="primary">{t('card.next')} ›</LinkButton> : <span />}
      </nav>
    </Page>
  );
}

export function FlashcardsScreen() {
  const s = useStore();
  const today = s.today();
  const due = dueCards(s.data, today);
  const [round, setRound] = useState<string[] | null>(null);
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const byId = Object.fromEntries(flashcards.map((f) => [f.id, f]));
  if (round) {
    const cur = round[i];
    if (!cur) {
      const more = dueCards(store.data, today).length;
      return (
        <Page title={t('flash.title')}>
          <p>{t('check.score', { n: round.length, m: round.length })}</p>
          {more > 0 ? <Button kind="primary" onClick={() => { setRound(dueCards(store.data, today).slice(0, ROUND_SIZE).map((f) => f.cardId)); setI(0); }}>{t('flash.another')}</Button> : <Muted>{t('flash.noneDue')}</Muted>}
          <Button onClick={() => setRound(null)}>{t('common.done')}</Button>
        </Page>
      );
    }
    const f = byId[cur];
    const rate = (knew: boolean) => {
      const st = store.data.flashcards.find((x) => x.cardId === cur)!;
      store.apply([put('flashcards', answer(st, knew, today, store.now()))]);
      setShow(false); setI(i + 1);
    };
    return (
      <Page title={t('flash.title')}>
        <Muted>{i + 1} / {round.length}</Muted>
        <Card className="min-h-[12rem] justify-center">
          <p className="prose-body text-[1.15em] font-semibold">{f.front}</p>
          {show && <><hr className="border-line" /><p className="prose-body">{f.back}</p><p className="text-[0.85em] text-muted">{f.source}</p></>}
        </Card>
        {!show ? <Button kind="primary" full onClick={() => setShow(true)}>{t('flash.show')}</Button> : (
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => rate(false)}>{t('flash.again')}</Button>
            <Button kind="primary" onClick={() => rate(true)}>{t('flash.knew')}</Button>
          </div>
        )}
      </Page>
    );
  }
  const added = new Set(s.data.flashcards.map((f) => f.cardId));
  return (
    <Page title={t('flash.title')}>
      <p className="text-[1.1em]">{due.length ? t('flash.due', { n: due.length }) : t('flash.noneDue')}</p>
      {due.length > 0 && <Button kind="primary" full onClick={() => { setRound(due.slice(0, ROUND_SIZE).map((f) => f.cardId)); setI(0); setShow(false); }}>{t('flash.start')}</Button>}
      <Section title={t('library.chapters')}>
        <ul className="flex flex-col gap-1 text-[0.95em]">
          {chapterList.slice(0, 3).map((ch) => {
            const all = flashcards.filter((f) => flashChapter(f.id) === ch.id);
            return <li key={ch.id}><Inline text={ch.title} />: {all.filter((f) => added.has(f.id)).length} / {all.length}</li>;
          })}
        </ul>
        <Muted>{t('flash.notAdded')}</Muted>
        {added.size < flashcards.length && <Button onClick={() => store.apply(addAllCards(store.data, today))}>{t('flash.addAll')}</Button>}
      </Section>
    </Page>
  );
}

export function GlossaryScreen() {
  const [q, setQ] = useState('');
  const list = [...glossary].sort((a, b) => a.term.localeCompare(b.term)).filter((g) => !q || (g.term + ' ' + g.definition).toLowerCase().includes(q.toLowerCase()));
  return (
    <Page title={t('glossary.title')}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('glossary.filter')} aria-label={t('glossary.filter')} />
      <dl className="flex flex-col gap-3">
        {list.map((g) => {
          const card = conceptCardFor(g.term);
          return (
            <div key={g.term} className="flex flex-col gap-0.5 border-b border-line pb-3">
              <dt className="font-semibold">{g.term}</dt>
              <dd className="prose-body"><Inline text={g.definition} /></dd>
              <dd className="text-[0.82em] text-muted"><Inline text={g.source} />{g.related && <> · {g.related}</>}{card && <> · <Link to={`/card/${card}`}>{t('glossary.openCard')}</Link></>}</dd>
            </div>
          );
        })}
      </dl>
    </Page>
  );
}

export function SourcesScreen() {
  return (
    <Page title={t('sources.title')}>
      <Muted>{t('sources.intro')}</Muted>
      <ul className="flex flex-col gap-3">
        {sources.map((x) => (
          <li key={x.tag} id={x.tag} className="flex flex-col gap-1 border-b border-line pb-3">
            <span className="font-semibold">{x.tag} · {x.short}</span>
            <span className="prose-body text-[0.95em]"><Inline text={x.full} /></span>
            <span className="text-[0.85em] text-muted">{x.use}</span>
          </li>
        ))}
      </ul>
      <Section title="Tags">
        <ul className="flex flex-col gap-1 text-[0.92em]">
          <li><span className="tag-chip">AI idea</span> {t('tag.aiIdea')}</li>
          <li><span className="tag-chip">me</span> {t('tag.me')}</li>
          <li><span className="tag-chip">unsure</span> {t('tag.unsure')}</li>
        </ul>
      </Section>
    </Page>
  );
}

export function ReadingPathScreen() {
  const s = useStore();
  const ticked = new Set(s.data.pathTicks.map((x) => x.itemId));
  return (
    <Page title={t('path.title')}>
      <Muted>{t('path.intro')}</Muted>
      <ul className="flex flex-col gap-3">
        {readingPath.map((r) => (
          <li key={r.id}>
            <Check checked={ticked.has(r.id)} onChange={() => store.apply(togglePathTick(store.data, r.id, store.now()))}>
              <span className="flex flex-col gap-1">
                <span className="font-semibold"><Inline text={r.read} /></span>
                <span className="text-[0.9em]"><span className="text-muted">{t('path.why')}:</span> {r.why}</span>
                <span className="text-[0.9em]"><span className="text-muted">{t('path.startWith')}:</span> {r.start}</span>
              </span>
            </Check>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function NotesScreen() {
  const s = useStore();
  const notes = [...s.data.notes].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  const linkFor = (target: string) => {
    const [kind, id] = target.includes(':') ? target.split(':') : ['card', target];
    return kind === 'practice' ? { to: `/practice/${id}`, title: id } : { to: `/card/${id}`, title: `${kind === 'reflect' ? t('card.reflect') + ': ' : ''}${cardTitle(id)}` };
  };
  return (
    <Page title={t('notes.title')}>
      {!notes.length && !s.data.highlights.length && <Muted>{t('notes.empty')}</Muted>}
      {notes.length > 0 && (
        <Section title={t('notes.notes')}>
          <ul className="flex flex-col gap-2">{notes.map((n) => { const l = linkFor(n.targetId); return (
            <li key={n.id} className="rounded-xl border border-line bg-card px-3 py-2"><Link to={l.to} className="text-[0.85em]"><Inline text={l.title} /></Link><p className="prose-body whitespace-pre-line">{n.text}</p></li>); })}</ul>
        </Section>
      )}
      {s.data.highlights.length > 0 && (
        <Section title={t('notes.highlights')}>
          <ul className="flex flex-col gap-2">{s.data.highlights.map((h) => (
            <li key={h.id} className="flex flex-col gap-1 rounded-xl border border-line bg-card px-3 py-2">
              <Link to={`/card/${h.cardId}`} className="text-[0.85em]"><Inline text={cardTitle(h.cardId)} /></Link>
              <mark className="prose-body">{h.text}</mark>
              <Button small kind="quiet" className="self-start" onClick={() => confirmSheet(t('card.removeHighlight') + '?', t('card.removeHighlight'), () => store.apply([del('highlights', h.id)]))}>{t('card.removeHighlight')}</Button>
            </li>))}</ul>
        </Section>
      )}
    </Page>
  );
}
