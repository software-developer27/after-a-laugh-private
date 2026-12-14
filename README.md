Project: after-the-laugh | Step: 05 | Date: 2026-12-09 | Model: Opus 5.5

# After the Laugh

A personal practice and study app for the sting that stays after being laughed at, teased or mocked. Everything stays in your browser. It works offline after the first visit.

## Run it

You need Node 20 or newer.

```
npm install
npm run check      # typecheck + tests + production build (must pass)
npm run dev        # open the address it prints; add -- --host to open it on your phone in the same Wi-Fi
```

Other scripts: `npm test` (tests only), `npm run build` (makes `dist/`), `npm run preview` (serves `dist/` to test offline).

## Host it for free (optional)

The build in `dist/` is a static site with relative paths, so it works in any folder.

- **Cloudflare Pages:** connect a private GitHub repo. Build command `npm run build`, output folder `dist`.
- **GitHub Pages:** build, then publish the `dist` folder (for example with the `actions/deploy-pages` workflow).

Anyone with the address can open the app and read the study texts, but never your entries: those stay in your browser. On iPhone, add the page to the Home Screen. Safari can delete stored data after about 7 days without a visit unless the app is on the Home Screen.

## Preview mode and Inspector

- `#/inspect` lists every screen, the preview presets and all interface strings.
- `?mode=preview&preset=<name>#/route` opens a screen with made-up data, kept in memory only. Nothing is saved.
- Presets: `empty`, `day3`, `example` (40 days of data), `comparison-day6`, `comparison-done`, `p6-prepared`, `p6-followup-due`, `trend-up`, `lookback-due`, `backup-due`.
- Add `&theme=dark` or `&theme=light` to force a theme.

## How the code is organised

```
src/data/       all content and text (edit here)
src/engine/     pure rules: app day, check-ins, sessions, doors, comparison, P1 runs, P6, look-backs,
                suggestion, trend, flashcards, effects maths, CSV, backup, .ics. Time comes in as a parameter.
src/storage/    the only code that touches IndexedDB and localStorage
src/state/      the store (all records in memory, written through to IndexedDB)
src/ui/         screens, components, Inspector
src/preview/    preview presets
tests/          Node test runner; at least one test per rule R1–R25, plus content checks
docs/content/   the CONTENT and PROTOCOL_SPEC files this build was made from (used by the content test)
```

## How the content is organised, and how to edit it

| What | Where |
|---|---|
| Reading, concept, compare and case cards, and the text version of the concept map | `src/data/cards/<ID>.md` (Markdown, one file per card) |
| Chapters and card order, key passages, quick checks, reading path, flashcards, glossary, reflection prompts | `src/data/study.ts` |
| Practices: every step, field label and hint; P6 prompts; P4 scripts; door-1 order; cards offered after each practice | `src/data/practices.ts` |
| When each measure is asked; the primary measures | `src/data/measures.ts` |
| Measure wording, sources, journal starters | `src/data/reference.ts` |
| Every interface string | `src/data/strings.en.ts` |

Conventions inside the texts:
- Source tags such as `[S11]` stay in the text. They appear as links when **Show sources** is on, and are hidden when it is off.
- `` `[AI idea]` ``, `[me]` and `` `[unsure: …]` `` appear as small labels.
- `→ K05` becomes a link to card K05.
- A **bold** term that is in the glossary becomes a glossary link the first time it appears in a reading card.

**Keep field IDs** (for example `P3.s2`) when you edit a practice. Saved sessions use them.

**The content test.** `tests/content.test.ts` checks that every sentence of `docs/content/CONTENT_PART1.md` and `CONTENT_PART2.md` still appears in `src/data`. When you change a text on purpose, make the same change in the matching `docs/content` file, or `npm run check` will name the sentence it can no longer find.

**A Slovenian pack** would be a copy of `strings.en.ts` with the same keys, plus translated copies of the data files. A few short labels still live in the code rather than in `strings.en.ts` (see the deviations below).

## Data

- **IndexedDB** database `after-the-laugh` holds one store per record type, plus `recordings` (audio Blobs) and `meta`.
- **localStorage** holds `after-the-laugh:settings` and `after-the-laugh:ui`.
- Schema version 1. Later versions go in `src/engine/upgrade.ts`.
- **Backup:** Settings > Export backup gives `after-the-laugh-backup_YYYY-MM-DD.json`. Import checks the file, then asks Replace or Merge.
- **CSV:** `after-the-laugh-data_YYYY-MM-DD.csv`, one row per entry, with the columns of spec section 6.
- **Damaged data:** if stored data can't be read, the app offers a raw copy for download before it resets anything.
- Session answers are saved under their field IDs. Fields that start with `__` (`__stage`, `__step`, `__timer.*`, `__p6`, `__asked`) only hold where a session is up to, so it can be resumed.

## Deviations from the spec (the simpler option, noted)

1. **Comparison end (R10):** a comparison that isn't complete ends overnight after its 28th day and says "Ended on day 28". A session on day 28 still counts.
2. **Focus switch (checklist 4):** Switch on Home opens the list of moments, and one tap on a moment makes it the focus.
3. **Add a past check-in:** it is on the Over time tab (as R3 says) and also on the check-in screen, where its string lives. An existing older check-in can always be edited from the log. Only *new* past check-ins are limited to 3 days back.
4. **Saving a check-in** needs an answer to each of the three questions, either a number or Skip. That way a skip is always a deliberate skip.
5. **P12:** step `P12.s5` (date) is included. The spec's step list stops at s4. "Nothing for now" is the first choice in step 3. "Plan a response?" after a door-1 practice reuses that practice's Next-step rating as P12's before value, so the question isn't asked twice in a row (R25).
6. **P1, days 3–16:** answering Yes to "Letter to someone else first?" shows the day-2 "Briefly, for them again" field and the read-aloud tick before your own letter.
7. **P6:**
   - Part C is a FollowUp record, because `Session.part` has no 'C'. Its optional text is saved on the Part B session as `P6.c1.1`.
   - A Part B session takes the Belief and Image distress values from Part A as its before values, so My effects can show the change per rescripting.
   - Expectation is not asked again on Part B, or on Part 2 of P7 and P13.
8. **Door 1, "Skip settling":** the Sting and Steadiness ratings go straight to the chosen practice. If you then choose "Done for now", only the moment is kept, because no P8 session exists.
9. **Highlights** are found again by their text (start and end positions are kept as hints), so editing a card doesn't break them. A highlight that spans bold and plain text is listed under the card but not marked inside it.
10. **Glossary links:** only bold text that matches a glossary term is linked. Bold sub-headings stay plain.
11. **Look-backs** are created for the current look-back week once the app has any entries. Weeks before you started are not filled in afterwards.
12. **Flashcards join by chapter:** F01–F15 with chapter 1, F16–F26 with chapter 2, F27–F44 with chapter 3, matching the sources each chapter uses.
13. **Small labels in code, not yet in `strings.en.ts`:** "Cost", "Gain", "Is it safe?" (P12), "One item per line.", "Pick from my avoided list", "Add another", "Text version", "untested as self-help", "Illustration, not data", "Self-blame (weekly)".
14. **Extra stored fields:** `ReadState.lastOpenedAt` (for Continue), and `Session.updatedAt` and `waitingSince`.

## Small ideas added (the brief allows some)

- Each practice's own tags (for example "sorting out", "blame") are pre-selected on its result screen. Untick them freely.
- My effects uses shapes and dash patterns, not colours, to tell the measures apart. Door-1 sessions during a comparison are small triangles on the comparison shading.
- The concept map has a "Text version" with the full description.
- The `example` preview preset fills 40 days of data, useful for trying My effects.
- In P4, if there's no recording, the script is shown with the pauses on their own lines, so it is easy to read slowly.

## Things to check on your own devices

- **Safari (iPhone):** audio recording (MediaRecorder), playing recordings offline from a blob URL (lesson 12), and the screen wake lock during rescripting. Recorded mode was tested only in Chromium, with fake microphone input.
- The chime needs one tap on the page first (browser autoplay rules). The "Close my eyes and start" tap does this.
