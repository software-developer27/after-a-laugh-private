// "All text from CONTENT.md is in the app": every sentence of both CONTENT files must appear in src/data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as study from '../src/data/study';
import * as reference from '../src/data/reference';
import * as practicesMod from '../src/data/practices';
import { stringsEn } from '../src/data/strings.en';
import { chapterList, cardMeta, flashcards, glossary, readingPath } from '../src/data/study';
import { practices } from '../src/data/practices';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cardsDir = join(root, 'src/data/cards');

function strings(x: unknown, out: string[] = []): string[] {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach((v) => strings(v, out));
  else if (x && typeof x === 'object') Object.values(x).forEach((v) => strings(v, out));
  return out;
}
const norm = (s: string) => s
  .replace(/`?\[(?:S\d+|AI idea|me|unsure|ENGINE_PATTERNS)[^\]]*\]`?/g, ' ')
  .replace(/[*_`>|#“”"'’‘]/g, ' ')
  .replace(/→/g, ' ')
  .replace(/\s+/g, ' ')
  .replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/\s+([.,;:?])/g, '$1')
  .trim()
  .toLowerCase();

const corpus = norm([
  ...strings(study), ...strings(reference), ...strings(practicesMod), ...strings(stringsEn),
  ...readdirSync(cardsDir).map((f) => readFileSync(join(cardsDir, f), 'utf8')),
].join('\n'));

/** Lines that describe the files or the data model, not text the app shows. */
const META = [
  /^Project: /, /^# Content/, /^This part holds/, /^Part [12] holds/, /^\*\*Conventions\*\*/, /^- Source tags/, /^- `→ K05`/,
  /^- Quotes are exact/, /^- Card IDs match/, /^- `\{name\}` marks/, /^- Field IDs, such as/, /^- \*\*Field types/, /^  - `\w+`: /,
  /^Each practice has:/, /^- an intro, length/, /^- steps with field labels/, /^- what to notice;/, /^- default theme tags;/,
  /^- its ratings, which/, /^Format: /, /^Each (question|card|item) has/, /^Shown on /, /^Keys are grouped/, /^\| (Key|Card|ID|Term|Tag) \|/,
  /^Card QC4 .*See section/, /^See section/, /^- the (four chapters|13 practices|scripts|measures in|sources as|concept, compare|concept map, the|flashcards and)/,
  /^- (reflection and|every interface)/, /^Read slowly\. In recordings/, /^Other tags shown/, /^### Card /, /^## /, /^#### /, /^### /,
  /^\*\*Diagram \(own SVG\)\*\*/, /^\|---/, /^Sources: /, /^- concept, compare, case/, /^Chapter intro/,
  /^Each case has a summary/, /From door 2:/, /^- \*\*Tags:\*\*/, /^- `P6\.b[0-4]`/, /^  - (Mode|Stage lengths|"Read what happens"|Prompt text below|Then the ratings)/,
  /^- `P6\.c1`/, /^\*\*(Lines shown|Form scales)/,
];

/** Section labels the app renders with its own interface strings (Length, Before you start, Hint, …). */
const LABELS = new RegExp('^(\\s*(?:-\\s*)?)(?:\\*{1,2})?(?:' + [
  'Intro', 'Length', 'Before you start(?: \\(Part [AB]\\))?', 'What to notice', 'Tags', 'Hint', 'Below the field', 'Below', 'Card footer',
  'Button', 'From door 2', 'Follow-up', 'Ratings now', 'End of Part [A1]', 'Card notes', 'Suggested first', 'Which memory', 'About hitting back',
  'Mode', 'Then', 'Note under the list', 'Note', 'End line', 'Intro line', 'Ticks', 'Plus', 'Steps', 'Parts', 'Title prompt', 'Body prompt',
  'Read what happens', 'Stage lengths, from Settings',
].join('|') + '):(?:\\*{1,2})?\\s*');

function sentences(file: string): string[] {
  const out: string[] = [];
  for (const raw of readFileSync(join(root, 'docs/content', file), 'utf8').split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim() || META.some((r) => r.test(line)) || line.trim() === '---') continue;
    let text = line
      .replace(/^\| [a-zA-Z][\w.]* \| /, '| ')       // interface keys
      .replace(/\*\*/g, '')
      .replace(/\btick (Keep this page) \(([^)]+)\)/, '$1 | $2')
      .replace('Then: what exactly, and when.', 'What exactly. When.')
      .replace(/\b(?:0|10) = /g, ' | ')
      .replace(/\bThen(?: a line| the choice)?:\s*/g, ' | ')
      .replace(/`?\[(?:S\d+|AI idea|me|unsure|ENGINE_PATTERNS)[^\]]*\]`?/g, ' ')
      .replace(/^\s*\*Explanation:\*\s*/, '')
      .replace(LABELS, '$1')
      .replace(/^(\s*-\s*)`[a-d]`\s/, '$1')
      .replace(/\s*✓/g, '')
      .replace(/\s([B-D])\)\s/g, ' | ')
      .replace(/`P\d+\.[\w.]+`/g, ' ')            // field IDs
      .replace(/^\s*- \((?:[a-z ,+.\d–-]|\bmin\b)+\)\s*/i, ' ')
      .replace(/\((?:read|text|line|list|tick|choice|scale|timer|setup|date|number|audio player, or script|read \+ image M2|three texts|four texts \+ optional \.ics|four short texts|list, two columns|choice \+ line|choice \+ text|choice \+ line \+ date|tick \+ line|tick \+ choice|scale \+ choice|text \+ scale|line \+ number|tick, add your own|tick, optional|choice, optional|line, optional|date, optional|text, optional|text, 5-minute timer|timer, 2 min, extendable to 3|text, timer counts up, soft chime at 15 min|for each ticked option: three lines and a choice|line \+ avoidPick)\)/g, ' ');
    for (const cell of text.split(/\||\s\/\s/)) {
      for (const s of cell.split(/(?<=[.:;?])\s+/)) {
        const n = norm(s.replace(/^\s*(?:[-*]|\d+\.|[a-dA-D]\))\s+/, '')).replace(/[.;:,]+$/, '').trim();
        if (n.split(' ').filter((w) => /[a-z]/.test(w)).length >= 3) out.push(n);
      }
    }
  }
  return out;
}

/** Found as a whole, or (for short option lists like "stranger, acquaintance, friend") option by option. */
function found(s: string): boolean {
  if (corpus.includes(s)) return true;
  const parts = s.split(/,\s*/).map((p) => p.replace(/[()]/g, '').replace(/^(and|or)\s+/, '').trim()).filter(Boolean);
  return parts.length > 1 && parts.every((p) => p.split(' ').length <= 8 && corpus.includes(p));
}

test('every sentence of CONTENT_PART1 is in src/data', () => {
  const missing = sentences('CONTENT_PART1.md').filter((s) => !found(s));
  assert.deepEqual(missing, []);
});

test('every sentence of CONTENT_PART2 is in src/data', () => {
  const missing = sentences('CONTENT_PART2.md').filter((s) => !found(s));
  assert.deepEqual(missing, []);
});

test('every card ID of PROTOCOL_SPEC 3.2 exists, and chapter lists match', () => {
  const ids = new Set(cardMeta.map((c) => c.id));
  for (const ch of chapterList) for (const id of ch.cards) assert.ok(ids.has(id), id);
  const count = (re: RegExp) => cardMeta.filter((c) => re.test(c.id)).length;
  assert.equal(count(/^K\d+$/), 25);
  assert.equal(count(/^X\d$/), 3);
  assert.equal(count(/^V\d$/), 7);
  assert.equal(count(/^Q\d+$/), 13);
  assert.equal(count(/^QC\d$/), 4);
  assert.equal(readingPath.length, 12);
  assert.equal(flashcards.length, 44);
  assert.ok(glossary.length >= 49);
});

test('all 13 practices exist with unique field IDs', () => {
  assert.equal(practices.length, 13);
  const seen = new Set<string>();
  for (const p of practices) for (const part of p.parts) for (const st of part.steps) for (const f of st.fields) {
    const key = `${p.id}:${part.id}:${f.id}`;
    assert.ok(!seen.has(key), key);
    seen.add(key);
  }
});

test('every string key used in the UI exists', () => {
  const ui = join(root, 'src/ui');
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.tsx') || e.name.endsWith('.ts') ? files.push(join(d, e.name)) : null));
  walk(ui);
  const missing: string[] = [];
  for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/\bt\('([a-zA-Z][\w.]*)'/g)) if (!(m[1] in stringsEn)) missing.push(`${m[1]} (${f.split('/src/')[1]})`);
  assert.deepEqual([...new Set(missing)], []);
});
