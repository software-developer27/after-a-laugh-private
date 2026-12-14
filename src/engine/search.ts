// Simple in-memory search.
export interface SearchDoc { group: 'content' | 'notes' | 'journal' | 'moments'; id: string; title: string; text: string; route: string }
export interface SearchHit extends SearchDoc { snippet: string }

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

export function search(docs: SearchDoc[], query: string, limit = 60): SearchHit[] {
  const q = norm(query.trim());
  if (q.length < 2) return [];
  const words = q.split(/\s+/).filter(Boolean);
  const hits: (SearchHit & { score: number })[] = [];
  for (const d of docs) {
    const title = norm(d.title), text = norm(d.text);
    if (!words.every((w) => title.includes(w) || text.includes(w))) continue;
    const score = words.reduce((a, w) => a + (title.includes(w) ? 3 : 0) + (text.includes(w) ? 1 : 0), 0);
    const i = text.indexOf(words[0]);
    const from = Math.max(0, i - 50);
    const snippet = i < 0 ? d.text.slice(0, 120) : (from > 0 ? '…' : '') + d.text.slice(from, from + 140).replace(/\s+/g, ' ') + '…';
    hits.push({ ...d, snippet, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
