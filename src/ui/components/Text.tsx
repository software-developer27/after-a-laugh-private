// Small Markdown renderer for content: paragraphs, lists, tables, quotes, bold, italics,
// source tags, card links (→ K05) and glossary links (first appearance per card).
import { Fragment, createContext, useContext, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { store, useStore } from '../../state/store';
import { glossary, cardMeta } from '../../data/study';
import { sources } from '../../data/reference';
import { practiceById } from '../../data/practices';
import { t } from '../../data/strings';
import { openSheet, Button } from './ui';
import { useNavigate } from 'react-router-dom';

export interface TextCtx { glossaryLinks: boolean; seen: Set<string>; highlights: string[] }
const Ctx = createContext<TextCtx>({ glossaryLinks: false, seen: new Set(), highlights: [] });
export const TextProvider = ({ value, children }: { value: TextCtx; children: ReactNode }) => <Ctx.Provider value={value}>{children}</Ctx.Provider>;

const glossaryIndex = new Map<string, (typeof glossary)[number]>();
for (const g of glossary) {
  for (const part of g.term.split(' / ')) glossaryIndex.set(part.toLowerCase(), g);
  glossaryIndex.set(g.term.toLowerCase(), g);
}
export function findTerm(word: string) {
  const w = word.replace(/[.,:;]+$/, '').trim().toLowerCase();
  return glossaryIndex.get(w) ?? glossaryIndex.get(w.replace(/s$/, '')) ?? glossaryIndex.get(w + 's') ?? null;
}
export function conceptCardFor(term: string): string | null {
  const l = term.toLowerCase();
  const c = cardMeta.find((m) => m.type === 'concept' && (m.title.toLowerCase() === l || m.title.toLowerCase().startsWith(l + ' ') || l.startsWith(m.title.toLowerCase())));
  return c?.id ?? null;
}

// ---- popovers
export function showSource(tag: string) {
  const s = sources.find((x) => x.tag === tag);
  openSheet(
    <div className="flex flex-col gap-2">
      <h2 className="text-[1.05em]">{s ? `${s.tag} · ${s.short}` : tag}</h2>
      {s ? <><p className="prose-body"><Inline text={s.full} /></p><p className="text-[0.9em] text-muted">{s.use}</p></> : <p>{tagMeaning(tag)}</p>}
      <SourcesLink />
    </div>,
  );
}
function SourcesLink() {
  const nav = useNavigate();
  return <Button kind="quiet" onClick={() => { openSheet(null); nav('/sources'); }}>{t('sources.title')}</Button>;
}
function tagMeaning(tag: string) {
  if (tag.startsWith('AI idea')) return t('tag.aiIdea');
  if (tag === 'me') return t('tag.me');
  if (tag.startsWith('unsure')) return t('tag.unsure');
  return tag;
}
export function showTerm(g: (typeof glossary)[number]) {
  const card = conceptCardFor(g.term);
  openSheet(<TermSheet g={g} card={card} />);
}
function TermSheet({ g, card }: { g: (typeof glossary)[number]; card: string | null }) {
  const nav = useNavigate();
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-[1.05em]">{g.term}</h2>
      <p className="prose-body"><Inline text={g.definition} /></p>
      <p className="text-[0.85em] text-muted"><Inline text={g.source} /> {g.related && <>· {g.related}</>}</p>
      {card && <Button onClick={() => { openSheet(null); nav(`/card/${card}`); }}>{t('glossary.openCard')}</Button>}
    </div>
  );
}

// ---- inline
const TOKEN = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[(?:S\d+|AI idea|me|unsure|ENGINE_PATTERNS)[^\]]*\]|\(?→ [A-Z]{1,2}\d+(?:\.\d+)?(?:, [A-Z]{1,2}\d+(?:\.\d+)?)*\)?)/g;

function Tag({ raw }: { raw: string }) {
  const s = useStore();
  const inner = raw.replace(/^`?\[|\]`?$/g, '');
  if (!s.settings.showSources) return null;
  const srcs = inner.match(/S\d+/g);
  if (srcs && /^S\d/.test(inner)) {
    const rest = inner.replace(/^(S\d+(?:, S\d+)*)/, '');
    return (
      <span className="whitespace-nowrap">
        {' '}[{srcs.map((x, i) => (
          <Fragment key={i}>{i > 0 && ', '}<button type="button" className="src-ref" onClick={() => showSource(x)}>{x}</button></Fragment>
        ))}{rest && <span className="text-[0.74em] text-muted">{rest}</span>}]
      </span>
    );
  }
  return <> <button type="button" className="tag-chip" onClick={() => showSource(inner)}>{inner}</button></>;
}

function CardLinks({ raw }: { raw: string }) {
  const ids = raw.match(/[A-Z]{1,2}\d+(?:\.\d+)?/g) ?? [];
  const paren = raw.startsWith('(');
  return (
    <span className="whitespace-nowrap">
      {paren ? '(' : ''}→{' '}
      {ids.map((id, i) => (
        <Fragment key={id}>{i > 0 && ', '}
          <Link className="text-[0.88em]" to={/^P\d+$/.test(id) ? `/practice/${id}` : `/card/${id}`} title={titleFor(id)}>{id}</Link>
        </Fragment>
      ))}{paren && raw.endsWith(')') ? ')' : ''}
    </span>
  );
}
function titleFor(id: string) {
  if (/^P\d+$/.test(id)) return (practiceById as any)[id]?.name ?? id;
  return cardMeta.find((c) => c.id === id)?.title ?? id;
}

function Plain({ text }: { text: string }) {
  const { highlights } = useContext(Ctx);
  if (!highlights.length) return <>{text}</>;
  const parts: ReactNode[] = [];
  let rest = text, k = 0;
  while (rest) {
    let best: { i: number; h: string } | null = null;
    for (const h of highlights) { const i = rest.indexOf(h); if (h && i >= 0 && (!best || i < best.i)) best = { i, h }; }
    if (!best) { parts.push(rest); break; }
    parts.push(rest.slice(0, best.i), <mark key={k++}>{best.h}</mark>);
    rest = rest.slice(best.i + best.h.length);
  }
  return <>{parts}</>;
}

export function Inline({ text }: { text: string }) {
  const ctx = useContext(Ctx);
  const out: ReactNode[] = [];
  let last = 0, k = 0;
  for (const m of text.matchAll(TOKEN)) {
    const raw = m[0], i = m.index ?? 0;
    if (i > last) out.push(<Plain key={k++} text={text.slice(last, i)} />);
    if (raw.startsWith('**')) {
      const inner = raw.slice(2, -2);
      const g = ctx.glossaryLinks ? findTerm(inner) : null;
      if (g && !ctx.seen.has(g.term)) {
        ctx.seen.add(g.term);
        out.push(<strong key={k++}><button type="button" className="gloss font-semibold" onClick={() => showTerm(g)}><Inline text={inner} /></button></strong>);
      } else out.push(<strong key={k++}><Inline text={inner} /></strong>);
    } else if (raw.startsWith('`')) {
      const inner = raw.slice(1, -1);
      if (/^\[(AI idea|me|unsure|S\d)/.test(inner)) out.push(<Tag key={k++} raw={inner} />);
      else out.push(<code key={k++} className="rounded bg-accent-soft px-1 text-[0.9em]">{inner}</code>);
    } else if (raw.startsWith('[')) out.push(<Tag key={k++} raw={raw} />);
    else if (raw.includes('→')) out.push(<CardLinks key={k++} raw={raw} />);
    else if (raw.startsWith('*')) out.push(<em key={k++}><Inline text={raw.slice(1, -1)} /></em>);
    last = i + raw.length;
  }
  if (last < text.length) out.push(<Plain key={k++} text={text.slice(last)} />);
  return <>{out}</>;
}

// ---- blocks
type Block =
  | { t: 'p'; text: string } | { t: 'h'; level: number; text: string } | { t: 'quote'; lines: string[] }
  | { t: 'table'; head: string[]; rows: string[][] } | { t: 'list'; items: ListItem[]; ordered: boolean } | { t: 'hr' };
interface ListItem { text: string; children: ListItem[]; ordered: boolean }

const isItem = (l: string) => /^\s*(?:[-*]|\d+\.)\s+/.test(l);
const indentOf = (l: string) => l.match(/^\s*/)![0].length;

function parseList(lines: string[]): { items: ListItem[]; ordered: boolean } {
  const root: ListItem = { text: '', children: [], ordered: false };
  const stack: { indent: number; item: ListItem }[] = [{ indent: -1, item: root }];
  for (const l of lines) {
    if (!isItem(l)) { const top = stack.at(-1)!.item; top.text += ' ' + l.trim(); continue; }
    const ind = indentOf(l);
    const ordered = /^\s*\d+\./.test(l);
    const item: ListItem = { text: l.replace(/^\s*(?:[-*]|\d+\.)\s+/, ''), children: [], ordered };
    while (stack.length > 1 && stack.at(-1)!.indent >= ind) stack.pop();
    stack.at(-1)!.item.children.push(item);
    stack.push({ indent: ind, item });
  }
  return { items: root.children, ordered: root.children[0]?.ordered ?? false };
}

export function parseMd(src: string): Block[] {
  const lines = src.replace(/\r/g, '').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (/^---+$/.test(l.trim())) { blocks.push({ t: 'hr' }); i++; continue; }
    const h = l.match(/^(#{1,4})\s+(.*)$/);
    if (h) { blocks.push({ t: 'h', level: h[1].length, text: h[2] }); i++; continue; }
    if (l.startsWith('>')) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) q.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push({ t: 'quote', lines: q }); continue;
    }
    if (l.startsWith('|') && lines[i + 1]?.startsWith('|---')) {
      const cells = (x: string) => x.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(l); i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]));
      blocks.push({ t: 'table', head, rows }); continue;
    }
    if (isItem(l)) {
      const ls: string[] = [];
      while (i < lines.length && lines[i].trim() && (isItem(lines[i]) || indentOf(lines[i]) > 0)) ls.push(lines[i++]);
      blocks.push({ t: 'list', ...parseList(ls) }); continue;
    }
    const p: string[] = [];
    while (i < lines.length && lines[i].trim() && !isItem(lines[i]) && !lines[i].startsWith('|') && !lines[i].startsWith('>') && !/^#{1,4}\s/.test(lines[i])) p.push(lines[i++]);
    blocks.push({ t: 'p', text: p.join(' ') });
  }
  return blocks;
}

function List({ items, ordered }: { items: ListItem[]; ordered: boolean }) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={ordered ? 'md-ol' : ''} style={{ listStyle: ordered ? 'decimal' : 'disc' }}>
      {items.map((it, i) => (
        <li key={i}>
          <Inline text={it.text} />
          {it.children.length > 0 && <div className="md-nested"><List items={it.children} ordered={it.children[0].ordered} /></div>}
        </li>
      ))}
    </Tag>
  );
}

export function MD({ text, className }: { text: string; className?: string }) {
  const blocks = parseMd(text);
  return (
    <div className={`md prose-body ${className ?? ''}`}>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'p': return <p key={i}><Inline text={b.text} /></p>;
          case 'h': return b.level <= 2 ? <h2 key={i} className="text-[1.15em]"><Inline text={b.text} /></h2> : <h3 key={i} className="text-[1.05em]"><Inline text={b.text} /></h3>;
          case 'hr': return <hr key={i} className="border-line" />;
          case 'quote': return <blockquote key={i}>{b.lines.map((q, j) => <p key={j} className={j > 0 ? 'text-[0.85em] text-muted' : ''}><Inline text={q} /></p>)}</blockquote>;
          case 'table': return (
            <div key={i} className="table-wrap">
              <table>
                <thead><tr>{b.head.map((c, j) => <th key={j}><Inline text={c} /></th>)}</tr></thead>
                <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}><Inline text={c} /></td>)}</tr>)}</tbody>
              </table>
            </div>
          );
          case 'list': return <List key={i} items={b.items} ordered={b.ordered} />;
        }
      })}
    </div>
  );
}

/** Plain text of a Markdown string (for search and highlights). */
export function plainText(md: string): string {
  return md.replace(/`?\[(?:S\d+|AI idea|me|unsure|ENGINE_PATTERNS)[^\]]*\]`?/g, '').replace(/[*`>#|]/g, '').replace(/→ /g, '').replace(/\s+/g, ' ').trim();
}

export function useShowSources() { return store.settings.showSources; }
