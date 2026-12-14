Project: after-the-laugh | Step: 05 | Date: 2026-12-09 | Model: Opus 5.5

# Acceptance checklist (PROTOCOL_SPEC section 9), with results

**How each item was checked:**
- **unit**: a test in `tests/` (run by `npm run check`; 62 tests, all passing).
- **walk**: a scripted walk-through in headless Chrome against the production build. It saved real data to IndexedDB and passed all 28 of its checks.
- **preview**: a preview preset opened in the browser.
- **code**: checked by reading the code.

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | Every rating screen shows the exact question and end words, with Skip; a skip shows as `skip` in the CSV | Pass | The content test confirms the wording comes from CONTENT_PART2; walk: CSV contains `,skip,` |
| 2 | No screen shows more than 4 ratings | Pass | unit "Max 4 ratings on any before screen"; RatingScreen shows at most 4 |
| 3 | Check-in in 4 taps, naming the focus moment | Pass | walk: 3 ratings + Save; "About: the dinner on Friday" shown |
| 4 | Focus switch one tap from Home; marker on the Over time chart | Pass, with a note | walk: Switch opens the list, one tap on a moment sets the focus (2 taps in all; README deviation 2). The chart draws a thin line with the moment title on that day |
| 5 | "Check in without one" saves; no loop | Pass | unit R2/R25 (momentId null); the screen offers both buttons once |
| 6 | An entry at 02:00 belongs to the previous app day | Pass | unit R1 (01:30, 02:00, 03:59, 04:00) |
| 7 | Door 1: Sting and Steadiness asked at most twice before the chosen practice | Pass | walk: P8 before asks only Expectation; P9 before asks only Self-blame and Expectation; unit R8 |
| 8 | "Done for now" keeps the P8 session and returns Home | Pass | code: P8 is finished before the chooser opens; walk shows the chooser after P8 was saved |
| 9 | Leaving door 2 at the choice keeps the image log | Pass | unit R9; the log is saved before the choice screen appears |
| 10 | No missed days → daily alternation, complete after 14 days, 7 each | Pass | unit R10 |
| 11 | 3 missed days → keeps going and completes at 7 + 7; ends by itself after day 28 and shows the counts | Pass, with a note | unit R10. The run ends overnight after day 28 and shows "Ended on day 28" (README deviation 1) |
| 12 | A second P2 session on the same day is a regular session | Pass | unit R10 |
| 13 | Opening the non-due practice asks once; both answers work | Pass | unit R10 (Yes counts, No doesn't); the session screen asks before the before rating |
| 14 | Expectation on a practice's first session, not its second | Pass | unit R7; walk (first P8 and first P9) |
| 15 | "4 of 7" until 7 sessions, then the average; the count beside every average | Pass | unit 3c; walk shows "1 of 7"; preview `example` shows averages with n |
| 16 | Every average change has its starting level beside it | Pass | preview: Practices tab, Side by side, Practice result, Comparison |
| 17 | Side by side sorted by practice ID | Pass | unit 3c |
| 18 | P6 with fewer than 7 thought records: suggestion and a working "Start anyway" | Pass | preview `/practice/P6`; "Start anyway" starts Part A |
| 19 | P6 recorded mode: stages 1 → 2 → 3 without touching; stage 3 ends only on a tap; offline Safari playback from a blob URL | Partly tested (Safari missing) | Chromium, with fake microphone recordings and short stage times: stages 1 → 2 → 3 ran untouched, stage 3 waited for the tap, then Close. **Not tested on Safari** (no iPhone here): please check recording, offline playback and the wake lock |
| 20 | A running timer survives a reload and ends at the same clock time | Pass | walk: 01:58 before the reload → 01:57 after |
| 21 | P6 Part C on Home 7 days after Part B; done on day 12 = late | Pass | unit R12 (day 12 → late); preview `p6-followup-due` shows it on Home |
| 22 | A P7 session waiting for Part 2: "Log what happened" for 14 days, then not logged | Pass | unit R15; the Home line comes from `waiting` sessions |
| 23 | Look-back from Sunday (or first opening after); the first one in a month has the monthly section | Pass | unit R16; preview `lookback-due` |
| 24 | Trend line in `trend-up`; not with 4 values in a window | Pass | unit R18; preview `trend-up` shows the line |
| 25 | Suggestion line never blocks, stays the same all day, "Not today" hides it until tomorrow | Pass | code: chosen once per app day and stored; unit R17 covers the order |
| 26 | Backup reminder not before 5 days with entries; not again for 21 days after an export | Pass | unit R20; preview `backup-due` |
| 27 | Export JSON → Reset → Import (Replace) restores everything; Merge of the same file adds no duplicates | Pass | walk: every store count equal after Replace; Merge kept 2 sessions; unit covers notes, highlights and flashcard state too |
| 28 | CSV opens with one row per entry and the section 6 columns; "Leave out note texts" empties notes | Pass | walk + unit |
| 29 | Continue for an unfinished session from the last 48 h; choosing a card opens that card | Pass | unit R5/R22; walk: "Continue reading" |
| 30 | System, Light and Dark; XL text and 200% zoom usable; focus rings in both themes; `npm run check` with spaces in the path; zip without `node_modules`, `dist` or logs | Pass, with a note | walk: Dark switch. 27 screens at 320 px with XL text have no horizontal overflow (a stand-in for 200% zoom). Focus rings use `--accent-ink` in both themes (code). `npm run check` passed in `/tmp/path with spaces/after the laugh`. The zip was checked after packing |

No unexplained failures. The one open item is Safari (item 19), which needs your iPhone.
