// UI access to content: card bodies (Markdown files), titles, chapters.
import { cardMeta, chapterList } from '../data/study';
import { practiceById } from '../data/practices';
import type { PracticeId } from '../engine/types';

const bodies = import.meta.glob('../data/cards/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export function cardBody(id: string): string { return bodies[`../data/cards/${id}.md`] ?? ''; }
export const metaById = Object.fromEntries(cardMeta.map((c) => [c.id, c]));
export function chapterOf(cardId: string) { return chapterList.find((c) => c.cards.includes(cardId)) ?? null; }
export function cardTitle(id: string): string {
  const m = metaById[id];
  if (!m) return id;
  const strip = (x: string) => x.replace(/\s*`?\[(?:S\d+|AI idea|me|unsure)[^\]]*\]`?/g, '').trim();
  if (m.type === 'passage') return `Key passage: ${strip(m.title)}`;
  return strip(m.title) || id;
}
export const typeLabel: Record<string, string> = {
  reading: 'Reading', concept: 'Concept', compare: 'Compare', case: 'Case', passage: 'Key passage', map: 'Concept map', quickcheck: 'Quick check',
};
export function pname(p: PracticeId | string): string { return (practiceById as any)[p]?.name ?? p; }
