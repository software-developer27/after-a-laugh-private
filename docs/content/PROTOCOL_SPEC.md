Project: after-the-laugh | Step: 04 | Date: 2026-12-09 | Model: Opus 5.5

# Protocol spec: After the Laugh

**Inputs:**
- PROJECT_BRIEF (2026-12-09);
- BLUEPRINT_CHOICE: Blueprint B, with three parts taken from C;
- BLUEPRINTS sections 1, 3 and 4;
- RESEARCH_SYNTHESIS;
- DESIGN_SYSTEM v2, ENGINE_PATTERNS v2, LESSONS_FROM_PROJECT_0, DECISIONS.

**Where the text is:** every text the app shows is in `CONTENT_PART1.md` (study material) and `CONTENT_PART2.md` (practices, measures, prompts, sources, interface text). This file uses IDs only.

**Tags:** `[me]`, `[AI idea]` and `[S..]` as in RULES_CORE.

**Defaults:** section 10 lists every default I set where nothing had been decided.

---

## 1. Summary

After the Laugh is a personal practice and study app for the sting that stays after being laughed at, teased or mocked. It covers old memories that still come back as pictures, too [me].
1. Home has three doors and a menu with all 13 practices [me]:
   - "Something happened";
   - "An old picture came back";
   - "Daily check-in".
2. Every session is rated before and after. My effects shows what changed for each practice, always with counts. It compares practices only once each has 7 sessions [me, ENGINE_PATTERNS].
3. On request, a two-week comparison runs the short letter and the thought record on alternate days. A weekly look-back closes each week [me].
4. A study library explains what happens, what it means and what helps. It has 4 chapters, 24 concept cards, 7 cases, 13 key passages, flashcards and a reading path.
5. Everything stays on the device, and the app works offline. Export, Import and Reset are in Settings [RULES_CORE].

| | |
|---|---|
| Name | After the Laugh |
| Slug | `after-the-laugh` |
| Accent | `#3A7369` (deep sea green). White text on it ≈ 5.5:1; the accent on light paper `#FAF7F2` ≈ 5.1:1. In dark mode (paper `#1E2430`), buttons keep `#3A7369` with white text, and links and focus rings use the derived token `--accent-ink: #8CC2B8` (≈ 7.8:1 on dark paper) `[AI idea]` |
| Tone | Calm, plain, warm and direct. No emojis, no exclamation marks, and no praise for using the app. Instructions say "you"; the measures keep the brief's "I" [me] |
| Language | English. All text sits under string keys in `src/data/` (CONTENT_PART2, Interface text), so a Slovenian pack can be added or removed without touching code [me] |

---

## 2. Screens

**Navigation** `[AI idea]`:
- On mobile, a bottom bar with Home, Practise, Effects, Study and More.
- At 900 px and wider, the same items sit in a side rail.
- More opens Moments, Journal, Practice log, Avoided list, Search, My notes, Glossary, Sources, Recordings, Settings and About.
- Every screen has Back.

| Route | Screen | Purpose | Main action | What is shown | What is saved |
|---|---|---|---|---|---|
| `#/welcome` | First opening | Explain the app once | Continue | One explanation screen; optional first moment; the baseline choice (default on); optional daily reminder (.ics) | `settings.onboarded`, `settings.baselineOn`, first moment |
| `#/` | Home | Today at a glance | **Primary button**: "Daily check-in" if today's is not done; otherwise "Today's comparison session" if a comparison is running and today's session is not done; otherwise "Something happened" | Focus moment chip with Switch; Continue row; due items (follow-ups, look-back, "log what happened", prepared rescripting); the three doors; Practice menu link; suggestion line; own-trend note; My effects link; flashcards due; backup reminder | — |
| `#/checkin` | Daily check-in | Three ratings in under 30 seconds | Save | Focus moment title; Sting, Replay, Urge to hide; context tags; optional note | `checkin` |
| `#/happened` | Door: Something happened | Get from the sting to a next step | Next | Moment, then before rating, P8, chooser, the chosen practice, after rating, result, and the offer of P12 | moment (new or picked), 1–2 sessions |
| `#/old-picture` | Door: An old picture came back | Log the picture, then work on it if wanted | Save, then a choice | Pick or add an old memory; where I am now; Image distress; tags; then "Thought record on the belief", "Imagery rescripting" or "Just log it" | `imageLog`, optional session |
| `#/practices` | Practice menu | Every practice, on any day | Open a practice | 13 rows (name, length, session count, "untested" label where it applies); the two-week comparison card at the top | — |
| `#/practice/:id` | Practice card | What the practice is and how to do it | Start | Intro; length; "Before you start"; step titles; source line; sessions so far; last result line; NoteField | note |
| `#/session/:sid` | Session runner | Do one session | Next / Finish | Moment picker; expectation (first use only); before rating; steps with fields and timer; after rating; note and tags; result line; one study card offered | `session`, autosaved after every step |
| `#/comparison` | Two-week comparison | Set up, run and read the short-letter vs thought-record comparison | Start comparison / Start today's session | Setup; "Day x of the run"; counts for each practice; the summary once ready; earlier runs | `comparisonRun` |
| `#/moments` | Moments | Keep the list and choose the focus | Make focus | Recent moments and old memories; the focus marked; resting moments folded away | `moment`, `focusEvent` |
| `#/moment/:id` | Moment detail | Everything about one moment | Edit | Fields; sessions on this moment; the check-in line while it was the focus; P6 record; image logs | `moment` |
| `#/log` | Practice log | Every entry in date order | Open an entry | Filter by type, practice and moment; each entry can be edited or deleted | edits |
| `#/effects` | My effects | See what changed | Switch tab | Tabs: Over time, Practices, Side by side, Comparison, Old memories, Themes, Look-backs | — |
| `#/effects/practice/:id` | Practice result | One practice in detail | — | Count; starting level, after and change for each measure; change-over-time chart; change vs starting level dots; that practice's notes | — |
| `#/lookback/:week` | Weekly look-back | Close the week | Save | The week's numbers with counts; Self-blame; one question; the monthly section in the first look-back of each month | `lookback` |
| `#/journal` | Journal | Free writing and the slow-effects notes | New entry | Entries by date; filters (free, trust and connection, anger pages, what it took); tags | `journal` |
| `#/avoided` | Avoided places and people | The running list | Add / "No longer avoiding" | Items with the date added and the date taken off | `avoided` |
| `#/library` | Study | The library | Open | 4 chapters with ticks; collections: Concept cards, Cases, Key passages, Compare cards, Concept map, Quick checks; Reading path; Flashcards | — |
| `#/chapter/:id` | Chapter | A chapter's contents | Open card | Card list in order, with read ticks | — |
| `#/card/:id` | Study card | Any study card | Next card | The card, rendered by type; source refs; glossary links; NoteField; Highlight | note, highlights, read state, scroll position |
| `#/flashcards` | Flashcards | Spaced review | Start review | Due count; decks by chapter; "Add all cards" | flashcard state |
| `#/glossary` | Glossary | Look up a term | — | Terms A–Z with a filter; link to the concept card where one exists | — |
| `#/sources` | Sources | Full references | — | The citation list | — |
| `#/reading-path` | Reading path | What to read next, and why | Tick | 12 items with ticks | ticks |
| `#/search` | Search | Find anything | — | Results grouped as Content, My notes, Journal, Moments | — |
| `#/notes` | My notes and highlights | Find my own notes again | — | Notes by card; highlights by card | — |
| `#/recordings` | Recordings | Record your own voice for the P6 stage prompts and the P4 audio | Record | 6 prompt slots (4 for P6, 2 for P4) with Record, Play and Delete; the script to read | `recording` |
| `#/settings` | Settings | Preferences and data | — | Groups: Look, Practice, Reminders, Your data, Language | settings |
| `#/about` | About | What this is | — | Purpose; app version; schema version; how data is stored | — |
| `#/inspect` | Inspector (developer) | Every screen and string | — | Screen list with preview presets; string table | — |

---

## 3. Structure

### 3.1 Practices

Step IDs refer to texts in CONTENT_PART2, section "Practices". "Untested" means that the card shows the small "untested" label.

| ID | Name | Where it appears | Length | Parts and steps (IDs) | Label |
|---|---|---|---|---|---|
| P1 | Letter to someone else, then to myself | Menu | 20–30 min a session, a run of 16 | Day 1: `P1.d1.1`–`P1.d1.6`; Day 2: `P1.d2.1`–`P1.d2.6`; Days 3–16: `P1.d3.1`–`P1.d3.3` | — |
| P2 | Short self-compassion letter | Menu, door 1, comparison | 5–15 min | `P2.s1`–`P2.s2` | — |
| P3 | Thought record | Menu, door 1, door 2, comparison | 5–15 min | `P3.s1`–`P3.s5` | — |
| P4 | Write, listen, advise | Menu | ~25 min | `P4.s1`–`P4.s3` (recording: `P4.rec.compassion` or `P4.rec.breathing`) | "registered study, no results" |
| P5 | One-sitting plan | Menu | ~27 min, once | `P5.p1`–`P5.p7` | — |
| P6 | Imagery rescripting of an old memory | Menu, door 2 | Part A 30–45 min; Part B ~45 min; Part C 2 min | A: `P6.a1`–`P6.a3`; B: `P6.b0`–`P6.b4`; C: `P6.c1` | untested as self-help |
| P7 | Behavioural experiment | Menu | 10 min + the real situation | Part 1: `P7.s1`–`P7.s3`; Part 2: `P7.s4`–`P7.s5` | — |
| P8 | Notice and let it settle | Door 1, menu | 2–3 min | `P8.s1`–`P8.s2` | untested |
| P9 | What happened to me | Door 1, menu | 10–15 min | `P9.s1`–`P9.s6` | untested |
| P10 | Anger without aggression | Door 1, menu | 10–15 min | `P10.s1`–`P10.s3` | untested |
| P11 | What it took | Door 1, menu | 10–15 min | `P11.s1`–`P11.s4` | untested |
| P12 | Response choice | Door 1 (also offered after any door-1 practice), menu | 10 min | `P12.s1`–`P12.s4` | untested |
| P13 | Reconnection step | Menu | 5 min + the real step | Part 1: `P13.s1`; Part 2: `P13.s2` | untested |

Menu order follows the IDs. The comparison card sits above the list.

### 3.2 Study library

Default start is chapter 1, card 1 (lesson 5). The order is a suggestion only; every card can be opened directly.

| Chapter | Cards in order |
|---|---|
| **Ch1 What happens** | C1.1, K01, K02, Q06, C1.2, K08, K03, C1.3, V5, X3, Q04, C1.4, K06, K07, M1, Q05, C1.5, K09, Q03, QC1 |
| **Ch2 What it means** | C2.1, K04, C2.2, K05, X1, Q01, C2.3, C2.4, C2.5, K13, V7, C2.6, K10, K12, K11, V4, Q02, K24, QC2 |
| **Ch3 What helps** | C3.1, K14, K17, Q08, X2, C3.2, K15, K16, K18, Q09, C3.3, V6, Q10, C3.4, K20, K21, V1, V3, C3.5, K22, V2, Q07, C3.6, K19, K25, K23, Q11, C3.7, Q12, Q13, C3.8, QC3 |
| **Ch4 Watching what works for me** `[AI idea]` | C4.1, C4.2, C4.3, QC4 |

Collections (the same cards, grouped): Concept cards K01–K25; Compare cards X1–X3; Cases V1–V7; Key passages Q01–Q13; Concept map M1; Quick checks QC1–QC4; Reading path RP01–RP12; Flashcards F01–F44.

K01–K24 are the 24 concepts of the synthesis (section 2). K25 (Behavioural experiment) is an extra card `[AI idea, from S03, S40]`, so that P7 has a concept card like the other sourced practices. The glossary links all 25.

### 3b. Measures

All measures are 0–10 RatingPads with words at both ends, plus Skip. A skip is saved as `"skip"`; a question that was not asked is absent [me, ENGINE_PATTERNS]. No screen shows more than 4 ratings [DESIGN_SYSTEM].

| ID | Question | 0 = | 10 = |
|---|---|---|---|
| `sting` | How much does it still sting? | no sting | the most sting |
| `steadiness` | How steady do I feel right now? | shaken | steady |
| `next_step` | Do I know what I can do next, including nothing? | no idea | completely clear |
| `replay` | How much did the moment replay in my mind today? | not at all | almost all day |
| `self_blame` | How much do I blame myself for what happened? | not at all | completely |
| `anger` | How angry am I about it right now? | not at all | furious |
| `urge_hide` | How much do I want to avoid those people or places? | not at all | completely |
| `belief` | How true does my belief sentence feel now? | not true | completely true |
| `image_distress` | How upsetting is the memory picture now? | not at all | extremely |
| `expectation` | How much do I expect this practice to help me? | not at all | very much |

When `belief` is asked, the moment's belief sentence is shown above the pad in quotation marks.

**When each measure is asked** [BLUEPRINTS 1.4]:

| Occasion | Ratings |
|---|---|
| Daily check-in | Sting, Replay, Urge to hide + context tags + optional note |
| Weekly look-back | Self-blame (about the focus moment) |
| P1, P2, P3 | Before: Sting, Steadiness, Self-blame. After: the same + Next step |
| P4, P5, P8, P11 | Before: Sting, Steadiness. After: the same + Next step |
| P8 inside door 1 | Before: Sting, Steadiness. After: Sting, Steadiness only (Next step is asked once, at the end of the chosen practice) `[AI idea]` |
| P9 | Before: Sting, Self-blame. After: the same + Next step |
| P10 | Before: Anger, Steadiness. After: the same + Next step |
| P12 | Before: Next step. After: Next step, Steadiness |
| P6 | Part A, once the belief is written: Belief, Image distress. End of Part B: Belief, Image distress. Part C, 7 days after Part B: Belief, Image distress |
| P7, P13 | Part 1: Urge to hide. Part 2: Urge to hide |
| P4, P5 follow-up | 7 days later: Sting, Steadiness |
| Door 2 image log | Image distress |
| Expectation | On the before screen of the first session of each practice ever, and of the first session of each practice in each comparison run. The most it adds is a 4th rating on one screen |

**Primary measure** (used in the result line and the main per-practice chart):
- Sting for P1–P5, P8, P9 and P11;
- Anger for P10;
- Next step for P12;
- Belief for P6;
- Urge to hide for P7 and P13.

**Context fields on entries:**
- **Duration:** minutes, filled automatically from start to finish and editable (0–240). Sessions only.
- **Where I am now:** one line, optional. Door 2 and P7.
- **Tags:** the defaults are "slept badly", "stressful day", "alcohol" and "new event" [me]. You can add, rename and delete your own tags in Settings. Theme tags are suggested in the TagPicker: audience, family, work, appearance, friends, partner `[AI idea, from synthesis 9]`.
- **Note:** free text on every entry.
- **Moment:** each session rates one moment, picked at its start (default: the focus); "No particular moment" is allowed.

### 3c. Comparison and My effects

**Change scores**
- Change = after − before, for each measure where both values are numbers. Skips and missing values are left out and counted ("2 skipped").
- An average is the arithmetic mean, shown to 1 decimal place, always with its count (`n = 9`).
- Direction is said in words, never only with a sign `[AI idea]`:
  - for Sting, Self-blame, Anger, Urge to hide, Belief and Image distress, a fall is shown as "down 2.3";
  - for Steadiness and Next step, a rise is shown as "up 1.5".
- One accent colour throughout. No red or green verdicts.

**Minimum before a comparison** [ENGINE_PATTERNS, BLUEPRINT_CHOICE]
- An average change for a practice is shown when it has at least **7 sessions with numeric before and after on that measure**. Below that, the screen shows "n of 7" in its place, and the individual session values are still listed.
- The count is always visible next to every average.

**Starting level.** Next to every average change, the average before value is shown, because starting on a bad day makes any practice look good [synthesis 10].
- The practice detail screen also shows a dot chart of change against starting level (one dot per session) `[AI idea]`.

**Over time** (tab 1)
- **Lines:** check-in values as dots, with a 7-day rolling mean as a line. The line is drawn for a day only if at least 4 values fall in its 7-day window.
- **Ranges:** 30 days (default), 90 days, all.
- **Measure toggles:** Sting, Replay, Urge to hide. Weekly Self-blame appears as separate diamonds.
- **Markers:**
  - baseline days (light shading);
  - comparison runs (shading labelled "Comparison 1");
  - focus switches (a thin vertical line with the moment title);
  - practice days (small ticks in a strip under the chart, one row per practice used);
  - door-1 sessions during a comparison (a small dot on the comparison shading).
- **Baseline box**, if a baseline exists: the mean of each check-in measure over the baseline days, with n, for example "Baseline (5 days): Sting 6.4, Replay 5.0, Urge to hide 4.2".

**Practices** (tab 2): one row per practice used, with:
- sessions;
- primary measure: starting level, after, change (or "n of 7");
- a sparkline of change by session.

**Side by side** (tab 3)
- Choose a measure (default Sting). The table lists every practice that asks that measure before and after.
- Columns: sessions (n), average starting level, average change.
- Rows below 7 show "4 of 7".
- Rows are sorted by practice ID, not by effect, so the table doesn't crown a winner from small numbers `[AI idea]`.
- Footer line: CONTENT `effects.side.footer`.

**Comparison** (tab 4): one summary per comparison run.
- For each of P2 and P3:
  - comparison sessions (n);
  - expectation;
  - average starting Sting;
  - average change in Sting, Steadiness and Self-blame;
  - average Next step after.
- Check-in means during the run (n), and baseline means if a baseline exists.
- The fixed line `comparison.carryover`: same-day change only, because both practices can keep working for weeks and carry over from day to day [S02].
- If one practice has fewer than 7 sessions, its averages are hidden and "n of 7" is shown.

**Old memories** (tab 5): for each old memory, a 3-point table of Belief and Image distress (before restructuring, after imagery, 7 days), plus image logs per month (count and mean Image distress).

**Themes** (tab 6)
- Tag counts per calendar month, across all entries: a bar chart for the last 6 months and a table.
- The avoided list with the dates items came off it.
- Counts of trust-and-connection notes per month.

**Look-backs** (tab 7): the list of weekly look-backs, each openable.

**Result line after a session:** "{Measure} {before} → {after}. {n} sessions of this practice so far." It uses the primary measure, or the next measure in that practice's set if the primary was skipped. If nothing numeric is available, it shows only the count.

**Weekly numbers in the look-back:**
- mean of each check-in measure that week, with n;
- sessions per practice that week;
- mean change in the primary measure per practice that week, with n (no minimum here; this is a description of the week, not a comparison).

---

## 4. Rules

Each rule has exact numbers and a way past it. Every rule gets at least one test [ENGINE_PATTERNS 3].

**R1. The app day.** A day runs from 04:00 to 03:59 local time; an entry made at 01:30 belongs to the day before `[AI idea]`.
- Way past: the date of any entry can be edited in the log.

**R2. Focus moment.** At most one moment is the focus.
- The first moment created becomes the focus.
- Choosing another moment as the focus saves a `focusEvent` (time, from, to), which appears on the charts [me, Q1].
- Daily check-ins and the weekly Self-blame rating refer to the focus.
- Resting the focus moment leaves no focus until one is chosen.
- Way past: with no focus, the check-in shows "Name a moment" and "Check in without one"; the second saves the check-in with `momentId: null`.

**R3. Check-in.** One check-in per app day.
- Opening the check-in when today's exists opens it for editing; the saved values are replaced, and `editedAt` is set.
- Any question can be skipped.
- Way past: a missed day can be added from the Over time tab ("Add a past check-in") for up to 3 days back; it is marked `late`. Older days stay blank and show as gaps, never as failure.

**R4. Baseline.** Chosen at first opening (default on) or in Settings [me, B2b].
- When on, check-ins made before the first finished practice session form the baseline, up to the first 5 check-in days.
- A practice started before day 5 ends the baseline early, and the chart says "Baseline: 3 days".
- Way past: the baseline never blocks a practice. Turning it off removes the label and keeps the data.

**R5. Sessions.** States: `open` → `waiting` (P7, P13 only) → `finished`, or `unfinished` / `not_logged`.
- The session autosaves after each step.
- The most recent open session shows on Home as "Continue: {practice}, started {time}" for **48 hours**. After that it becomes `unfinished`: it is kept in the log without an after rating and left out of change averages.
- Way past: "Finish now" (jumps to the after rating), "End now" inside the steps (same), and "Discard" (deletes after one confirmation).

**R6. After rating.** "Skip all" saves skips for every after measure and finishes the session.

**R7. Expectation.** Asked as in 3b. It is never repeated within the same practice outside a new comparison run.
- Way past: Skip.

**R8. Door "Something happened"** [me, BLUEPRINT_CHOICE]. The flow:
1. Pick a moment, or add one with a one-line title and "who laughed".
2. Before rating: Sting, Steadiness.
3. P8, with a 2-minute timer. "Skip settling" is allowed.
4. P8's after rating: Sting, Steadiness.
5. The chooser lists P9, P10, P11, P12, P2 and P3, each with one line and its session count. P9 is marked "Suggested first" when this moment has no P9 session yet `[AI idea, BLUEPRINTS 1.1]`.
6. The chosen practice. Its before rating reuses Sting and Steadiness from step 4, or from step 2 if P8 was skipped, without asking again. Only measures not yet asked are added: Self-blame for P9, P2 and P3; Anger for P10; Next step for P12.
7. After rating, then the result line.
8. "Plan a response?" offers P12, unless P12 was just done.

The flow is logged as two sessions (P8 and the chosen practice), linked by `linkedSessionId`. Both have `door: "happened"`.
- Way past: "Done for now" at the chooser ends with only P8 logged.

**R9. Door "An old picture came back"** [me].
1. Pick an old memory, or add one: the picture in one line, plus the age then.
2. Rate Image distress; add where I am now and tags.
3. The log is saved before step 4, so leaving at the choice loses nothing.
4. Choose one:
   - "Thought record on the belief": P3, with the belief sentence copied into its automatic-thought field. The field is empty, with a hint, if there is no belief yet.
   - "Imagery rescripting": P6 at the next due part for this memory: Part A if it is unprepared, Part B if prepared, Part C if a follow-up is due.
   - "Just log it".

**R10. Two-week comparison (short letter P2 vs thought record P3)** [me, BLUEPRINT_CHOICE]
- **Starting:** from the Practice menu card or `#/comparison`. One run at a time.
- **Setup:** which comes first (default: thought record `[AI idea]`), and a start day (today or tomorrow).
- **Today's comparison practice:** the one with fewer comparison sessions. On a tie, it is the one not done in the previous comparison session. The first session is the chosen first practice. With no missed days, this gives strict alternation over 14 days and 7 sessions each.
- **One per day:** at most one comparison session per app day. A second P2 or P3 session that day is a regular session.
- **Counting from elsewhere:** a P2 or P3 session started anywhere (menu or door 1) on a day without a comparison session counts automatically if it is today's comparison practice. The session screen then says "Counts as comparison session {n} of 7".
- **Opening the other practice:** the app asks once, "Today is a {due} day. Count this {other} for the comparison?", with Yes and No. Yes counts it, and the fewer-sessions rule rebalances. No logs it as a regular session.
- **Expectation:** on the first comparison session of each practice.
- **Ending:**
  - Complete: when both practices have 7 comparison sessions.
  - Ended automatically: 28 days after the start, if not complete, with the counts shown ("Ended on day 28 with 5 and 6 sessions") `[AI idea]`.
  - Ended early: "End comparison" at any time.
- **Missed days:** they do not break the run.
- **During the run:** door-1 sessions stay available and are marked on the chart [me].
- **Later runs:** after a run ends, "Start another comparison" is available. Runs are numbered.
- **Calendar (.ics):** "Add the comparison to my calendar" makes 14 events at the reminder time, named by the planned alternation.

**R11. P1 run** [S01].
- A run has up to 16 sessions, and session k shows the content for day k: Day 1, Day 2, then the Days 3–16 card.
- The day number advances with each finished session.
- If a P1 session was finished today, the card says "Day {k} done today. Next: day {k+1} tomorrow."
- The run ends after day 16, or with "End run". A new run can start at any time.
- Way past: "Do day {k+1} now anyway".

**R12. P6, imagery rescripting** [S40, me Q3]
- **Three parts for each memory:**
  - Part A, preparation (find the image, the memory and the belief; restructuring). Belief and Image distress are rated once the belief sentence is written.
  - Part B, rescripting (setup, three stages, close, rating).
  - Part C, follow-up.
- **Soft prerequisite:** with fewer than 7 P3 sessions in total, the P6 card says "Suggested first: two weeks of thought records ({n} of 7 so far)" `[AI idea, from S40]`.
  - Way past: "Start anyway" (lesson 7).
- **Prepared, not yet rescripted:** after Part A, Home shows "Rescripting prepared: {memory}" for 14 days; after that it is reached from the memory's page.
- **Text mode:**
  - Each stage shows its prompt. "Close my eyes and start" starts the stage timer.
  - A soft chime marks the stage time. The defaults are stage 1: 10 min, stage 2: 10 min, stage 3: 20 min (adjustable 3–30 min each, in 1-min steps, in Settings).
  - In stages 1 and 2, the next stage waits for a tap, because its prompt has to be read.
- **Recorded mode** [me Q3]:
  - The stage recording plays, followed by silence for the stage time, then the chime.
  - The next stage's recording starts 5 seconds after the chime, so the eyes can stay closed.
  - A tap anywhere on the screen moves on early.
- **Stage 3, both modes:** it ends when you tap, because the source says to finish when calm and comforted, not by the clock. The chime sounds at the set time and then every 10 minutes [S40].
- **Controls:** the whole screen is one large tap target during the stages, with Pause and Stop in a corner. The timer uses an absolute end time and survives a reload. A screen wake lock is requested where supported.
- **Part C** becomes due 7 days after Part B and is shown on Home from day 7 until done or skipped. Done after day 10, it is marked late ("rated on day 12").
  - Way past: "Skip follow-up".

**R13. Recordings** [me Q3]
- There are 6 slots: `P6.rec.b1`, `P6.rec.b2`, `P6.rec.b3`, `P6.rec.b4` (close), `P4.rec.compassion` and `P4.rec.breathing`.
- **Recording:** MediaRecorder, at most 10 minutes per slot. Re-recording replaces the old recording after one confirmation.
- **Storage:** Blobs in IndexedDB, on this device only. Playback is from a blob URL (lesson 12).
- **No MediaRecorder:** the screen says the recording text from CONTENT `rec.unsupported`, and text mode is used.
- **Backups:** recordings are not in the JSON backup unless "Include recordings" is ticked at export `[AI idea]`.

**R14. Follow-ups for P4 and P5.**
- Due 7 days after the session: Sting and Steadiness.
- Shown on Home from day 7 until done or skipped. After day 10 they are marked late.
- Way past: Skip.

**R15. Two-part practices P7 and P13.**
- **Part 1:** Urge to hide, then the prediction (P7) or the plan (P13). The session becomes `waiting`.
- **While waiting:** Home shows "Log what happened: {practice} from {weekday}" for **14 days**. After that the session closes as `not_logged` and is left out of averages.
- Way past: "Log now" (from the practice log, at any time before the 14 days end) and "Discard".
- **Plan card:** P7, P12 and P13 offer an .ics event for the planned day.

**R16. Weekly look-back** [me, from C]
- **The week:** Monday 04:00 to the next Monday 03:59.
- **When it appears:** from Sunday 04:00, or at the first opening after that. It stays on Home until it is done or skipped.
- **When a new week arrives first:** if the next Sunday comes and it is still not done, it is marked `missed`; it can still be opened and filled in from Effects > Look-backs.
- **Contents:** the week's numbers (3c), Self-blame, one question (8 questions, in turn), and an optional note.
- **Monthly section:** the first look-back finished in each calendar month adds it: themes (tag counts last month), the avoided list, trust and connection, and recurring pictures [me, BLUEPRINTS 1.4].

**R17. Suggestion line** `[AI idea]` [BLUEPRINT_CHOICE]
- It is chosen at the first opening of each app day and stays the same that day. The first rule that applies wins:
  1. A comparison is running and today's comparison session is not done: `suggest.comparison`.
  2. The last 7 check-in days all have Sting < 3, and there was no P13 session in those 7 days: `suggest.reconnect` [synthesis gap 5].
  3. One or more practices have 4–6 sessions: the one with the most sessions (lowest ID on a tie): `suggest.near7`.
  4. A practice has never been tried, taking them in the order P9, P8, P12, P10, P11, P3, P2, P13, P7, P5, P4, P1, P6: `suggest.untried`.
  5. The next unticked reading path item: `suggest.reading`.
  6. Otherwise, no line.
- "Not today" hides it until the next app day.
- It never blocks anything.

**R18. Own-trend note** [me Q5]. Computed for Sting and for Urge to hide separately, from daily check-ins.
- **A** = mean of the last 7 app days (including today); **B** = mean of the 7 days before those.
- **The line appears** when both windows have at least 5 numeric values and A − B ≥ 1.5.
- **Wording:** `trend.one` or `trend.both`, with both numbers. If the focus changed within those 14 days, `trend.focusChanged` is added.
- "Not now" hides it for 7 days.
- **Why not literally "risen 14 days in a row":** a 0–10 daily rating almost never rises every single day, so the line would never appear. Two 7-day averages catch the same thing. The numbers can be changed in `src/engine/trend.ts` `[AI idea]`.

**R19. Flashcards** [ENGINE_PATTERNS]
- **Steps:** 1, 3, 7, 14 and 30 days. A new card is due on the day it is added.
- **Answers:** "I knew it" moves to the next step (30 stays 30). "Again" resets to the 1-day step.
- **Adding cards:** a chapter's flashcards join the review when its first card is opened, or all at once with "Add all cards".
- **Review:** shows up to 20 due cards per round; "Another round" appears if more are due.
- **Home:** shows "{n} flashcards due" when n ≥ 1.

**R20. Backup reminder** (lesson 10).
- Shown on Home when either:
  - there are at least 5 app days with any entry and no export has ever been made, or
  - 21 days have passed since the last export [BLUEPRINT_CHOICE: 3 weeks].
- "Later" hides it for 7 days.

**R21. Study card after a practice** [BLUEPRINT_CHOICE]. After the result line, one card is offered: the first card in that practice's list (section 5) not yet opened. If all have been opened, nothing is offered.
- Way past: "Not now".

**R22. Continue.** Home's Continue row shows the most recent open session (R5). If there is none, it shows the last study card opened in the last 7 days, which opens at the saved scroll position.
- Choosing an item in any list opens that item, not the next unread one (lesson 9).

**R23. Reading path.** Ticks are manual, and the order is a suggestion. Any item can be ticked or unticked.

**R24. Deleting.** Any entry can be edited, or deleted after one confirmation. A deleted moment keeps its sessions, which are then shown as "(deleted moment)".

**R25. No loops.** No rule asks the same question twice in a row. Where the app cannot check something (for example, whether a P13 step really happened), it asks once and trusts the answer (lesson 6).

---

## 5. Features

| Feature | How it works |
|---|---|
| Notes | NoteField on every study card and practice card; autosaved; listed in My notes; searchable |
| Highlights | Select text in a reading card, key passage, case or concept card, then tap "Highlight"; listed in My notes |
| Search | One in-memory search over all content, notes, journal, moments and session notes. Results are grouped and show a short snippet |
| Glossary links | Glossary terms in reading cards are linked the first time they appear in each card; a tap opens a popover with the definition and "Open card" |
| Source display | Reading cards end with small source links (`SourceRef`); a tap opens the full citation. Setting **Show sources** (default on `[AI idea]`): when on, practices and claims show their tags (`[S01]`, `[AI idea]`); when off, only the "untested" label and the end-of-card links stay [BLUEPRINTS 1.7] |
| Key passages | QuoteBlock: the passage, then author, year and page, then a commentary and a NoteField |
| Review scheduling | R19 |
| Journal | Free entries plus three fixed kinds: trust and connection, anger pages (from P10 step 1, saved only if "Keep this page" is ticked; otherwise discarded at the end of the session `[AI idea]`), what it took (from P11) |
| Avoided list | Add items from P7, P9, the check-in note or the list itself; "No longer avoiding" sets `offDay` |
| Timers | Absolute end time; survive reload; Pause and Stop; chime at the end (Web Audio, can be turned off) |
| Ratings | RatingPad (0–10, word labels, Skip). Large targets (≥ 44 px), one tap each |
| .ics files | Daily check-in reminder (daily at the chosen time); comparison (14 events); follow-ups (1 event); plan cards (P7, P12, P13: 1 event). Downloaded, never pushed |
| Practice log | Every entry in date order, with filters and edit or delete |
| Gamification | None [me] |
| Offline | PWA (generateSW); everything works offline after the first visit |
| Inspector | `#/inspect` with all screens, preview presets and the string table (lesson 15) |
| Preview mode | `?mode=preview&preset=<name>#/route`. Presets: `empty`, `day3`, `comparison-day6`, `comparison-done`, `p6-prepared`, `p6-followup-due`, `trend-up`, `lookback-due`, `backup-due` |

**Study card offered after each practice (R21):**

| Practice | Offered cards, in order |
|---|---|
| P1 | Q08, C3.1, K14 |
| P2 | X2, C3.2, K16 |
| P3 | K17, X2, C2.4 |
| P4 | K15, C3.2 |
| P5 | V6, Q10, C3.3 |
| P6 | V2, Q07, C3.5 |
| P7 | K19, K25, C3.6 |
| P8 | Q10, C1.3 |
| P9 | M1, C2.2, C1.1 |
| P10 | V4, Q02, K11 |
| P11 | V7, C2.5, K13 |
| P12 | K02, C2.3, Q06 |
| P13 | K12, K10, C2.6 |

---

## 6. Data model

**Storage**
- IndexedDB database `after-the-laugh`, version 1, with one object store per type below, through a small wrapper (`idb`, free). The log and journal live here [ENGINE_PATTERNS].
- localStorage `after-the-laugh:settings` and `after-the-laugh:ui` (last route, scroll positions, hidden-until dates).
- `navigator.storage.persist()` is requested at first opening.
- `schemaVersion: 1`. `src/storage/upgrade.ts` handles later versions. If stored data is damaged, the app offers "Download the raw copy" before "Reset".

```ts
type MeasureId = 'sting'|'steadiness'|'next_step'|'replay'|'self_blame'|'anger'|'urge_hide'|'belief'|'image_distress'|'expectation';
type Rating = number | 'skip';                // integer 0–10, or 'skip'; absent = not asked
type Ratings = Partial<Record<MeasureId, Rating>>;
type AppDay = string;                         // 'YYYY-MM-DD' by R1

interface Moment { id: string; kind: 'recent'|'old'; title: string; status: 'active'|'resting';
  createdAt: string; updatedAt: string;
  recent?: { date?: string; place?: string; whatHappened?: string;
             whoLaughed?: 'nobody'|'one'|'a_few'|'many'|'not_sure'; laughedWho?: string;
             relationship?: 'stranger'|'acquaintance'|'friend'|'partner'|'family'|'colleague'|'boss_or_teacher'|'other';
             valueTargeted?: string };
  old?: { picture: string; ageThen?: number; place?: string; beliefSentence?: string } }
interface FocusEvent { id: string; at: string; day: AppDay; fromMomentId: string|null; toMomentId: string|null }
interface CheckIn { id: string; day: AppDay; at: string; momentId: string|null;
  ratings: Pick<Ratings,'sting'|'replay'|'urge_hide'>; tags: string[]; note?: string;
  late?: boolean; editedAt?: string; baseline?: boolean }
interface Session { id: string; practiceId: `P${number}`; part?: 'A'|'B'|'1'|'2';
  door: 'happened'|'old_picture'|'menu'|'comparison'|'suggestion';
  momentId: string|null; day: AppDay; startedAt: string; finishedAt?: string;
  status: 'open'|'waiting'|'finished'|'unfinished'|'not_logged';
  durationMin?: number; before: Ratings; after: Ratings;
  fields: Record<string, string|number|boolean|string[]>;     // step answers by field ID (CONTENT_PART2)
  note?: string; tags: string[];
  comparisonRunId?: string; comparisonIndex?: number;         // 1–7 per practice
  p1RunId?: string; p1Day?: number; linkedSessionId?: string;
  recordingMode?: 'text'|'recorded' }
interface FollowUp { id: string; sessionId: string; practiceId: 'P4'|'P5'|'P6';
  dueDay: AppDay; status: 'due'|'done'|'skipped'; doneAt?: string; daysAfter?: number; ratings: Ratings }
interface ComparisonRun { id: string; number: number; firstPractice: 'P2'|'P3'; startDay: AppDay;
  status: 'running'|'complete'|'ended'; endedAt?: string; endReason?: 'complete'|'early'|'day28' }
interface P1Run { id: string; startDay: AppDay; status: 'running'|'ended'; lastDay: number }
interface ImageLog { id: string; at: string; day: AppDay; momentId: string; whereNow?: string;
  ratings: Pick<Ratings,'image_distress'>; tags: string[]; note?: string; followedBySessionId?: string }
interface JournalEntry { id: string; at: string; kind: 'free'|'trust'|'anger_page'|'what_it_took';
  title?: string; text: string; tags: string[]; momentId?: string; sessionId?: string }
interface Note { id: string; targetId: string; text: string; updatedAt: string }
interface Highlight { id: string; cardId: string; text: string; start: number; end: number; createdAt: string }
interface FlashState { cardId: string; step: 0|1|2|3|4; dueDay: AppDay; lastReviewed?: string }
interface ReadState { cardId: string; firstOpenedAt: string; scrollY: number }
interface PathTick { itemId: string; tickedAt: string }
interface AvoidedItem { id: string; label: string; kind: 'place'|'person'|'group'|'situation';
  addedDay: AppDay; offDay?: AppDay; momentId?: string; note?: string }
interface LookBack { id: string; weekStart: AppDay; status: 'due'|'done'|'skipped'|'missed';
  doneAt?: string; ratings: Pick<Ratings,'self_blame'>; questionId: string; answer?: string; note?: string;
  monthly?: { themes?: string; avoided?: string; trust?: string; pictures?: string } }
interface Recording { id: string; slot: string; blob: Blob; mimeType: string; durationSec: number; createdAt: string }

interface Settings {  // localStorage
  theme: 'system'|'light'|'dark'; textSize: 'S'|'M'|'L'|'XL'; font: 'serif'|'sans';
  showSources: boolean; baselineOn: boolean; chime: boolean;
  stageMinutes: { b1: number; b2: number; b3: number };      // defaults 10, 10, 20
  reminderTime?: string;                                     // 'HH:MM'
  myTags: string[]; language: 'en'; onboarded: boolean;
  lastExportAt?: string }
```

**JSON backup:** `after-the-laugh-backup_YYYY-MM-DD.json`

```json
{ "schemaVersion": 1, "app": "after-the-laugh", "exportedAt": "ISO time",
  "settings": { }, "includesRecordings": false,
  "data": { "moments": [], "focusEvents": [], "checkins": [], "sessions": [], "followUps": [],
            "comparisonRuns": [], "p1Runs": [], "imageLogs": [], "journal": [], "notes": [],
            "highlights": [], "flashcards": [], "readState": [], "pathTicks": [], "avoided": [],
            "lookbacks": [], "recordings": [] } }
```

- With "Include recordings", the recordings are base64 strings with their `mimeType`.
- **Import** checks that `app` matches and that `schemaVersion` is no higher than the current one, then runs `upgrade()` and asks "Replace" or "Merge".
  - Merge works by `id`; on a conflict, the record with the later `updatedAt`, `editedAt` or `at` wins.
- An invalid file is rejected with the reason, and nothing changes.

**CSV export:** `after-the-laugh-data_YYYY-MM-DD.csv`. UTF-8 with BOM, comma-separated, one row per entry, and an option "Leave out note texts" [ENGINE_PATTERNS 5].

| Column group | Columns |
|---|---|
| When | `date` (calendar), `time`, `app_day` |
| What | `entry_type` (`checkin`, `session`, `followup`, `image_log`, `lookback`, `focus_switch`), `practice_id`, `practice_name`, `part`, `door`, `status` |
| About | `moment_id`, `moment_title`, `moment_kind`, `focus_moment_id`, `baseline` (yes/no) |
| Plans | `comparison_run`, `comparison_index`, `p1_day`, `duration_min` |
| Single ratings | `sting`, `replay`, `urge_hide`, `self_blame`, `steadiness`, `belief`, `image_distress` |
| Before and after | `sting_before`, `sting_after`, `steadiness_before`, `steadiness_after`, `self_blame_before`, `self_blame_after`, `anger_before`, `anger_after`, `next_step_before`, `next_step_after`, `urge_hide_before`, `urge_hide_after`, `belief_before`, `belief_after`, `image_distress_before`, `image_distress_after` |
| Other | `expectation`, `tags` (separated by `;`), `note` |

Cell values: a number 0–10, `skip`, or empty (not asked). Focus switches write `moment_id` (to) and the previous focus in `note`.

---

## 7. Media list

| ID | What it shows | Where it comes from |
|---|---|---|
| M1 | Concept map: "Put-down taken in?" × "Judged unfair?", giving humiliation, shame or anger, with witnesses and laughter as amplifiers [S39, S38] | Own SVG, drawn in code; tappable nodes open K05, K06, K07 |
| M2 | Arousal-performance curve for P5 part 2: a smooth inverted U with "too little", "helpful", "too much" | Own SVG; caption says "Illustration, not data" [S04 describes the curve; ours is generic] |
| M3 | Soft chime for timers and P6 stages | Generated with Web Audio (two sine tones, 0.8 s fade); no audio file |
| M4 | App icon and maskable icon: a simple open circle with a small gap, in the accent colour on paper | Own drawing (SVG to PNG at 192, 512) |
| M5 | Chapter illustrations | None in v1; the ReadingCard keeps an optional image slot `[AI idea]` |
| M6 | My voice recordings for P6 and P4 | Made by me in the app; stored on this device only |

There are no photos and no third-party images.

---

## 8. Out of scope for version 1

- Blueprint A's block plan (14-day blocks with pauses); a later version can add it [BLUEPRINT_CHOICE].
- Graded practice (steps back towards avoided places), which BLUEPRINTS 1.6 lists for use only if avoidance lingers; candidate for v2.
- The Slovenian translation itself. v1 has all strings in a removable English pack under keys; the Slovenian pack is translated from the corrected CONTENT files once you have checked them, so corrections are not made twice `[AI idea]`.
- The original P4 trial recordings. Both P4 audios are self-recorded from the scripts in CONTENT_PART2 `[AI idea]`.
- Full original texts of the sources (the reading path names them) [ENGINE_PATTERNS 1].
- Timeline cards (the sources give little history) [synthesis 12].
- Push notifications, accounts, sync, runtime AI, analytics [RULES_CORE].
- Gamification [me].
- Psychoanalytic content of any kind [me].
- Automatic statistics beyond means, counts and rolling means (no significance tests). Step 08 can analyse the CSV.

---

## 9. Acceptance checklist

1. Every rating screen shows the exact question and both end words from section 3b, never "0 none, 10 worst", and has a Skip button. A skip appears as `skip` in the CSV (lesson 1).
2. No screen shows more than 4 ratings.
3. The daily check-in can be finished in 4 taps (3 ratings + Save) and refers to the focus moment by name.
4. Making a different moment the focus takes one tap from Home, and a marker appears on the Over time chart for that day.
5. With no focus moment, "Check in without one" saves a check-in; the app never loops back to "Name a moment" (lesson 6).
6. An entry made at 02:00 belongs to the previous app day.
7. In door 1, Sting and Steadiness are asked twice at most before the chosen practice (once at the start, once after P8), and never again on the chosen practice's before screen.
8. "Done for now" at the door-1 chooser saves the P8 session and returns Home.
9. Leaving door 2 at the choice step still keeps the image log.
10. A two-week comparison with no missed days alternates practices daily and is complete after 14 days with 7 sessions each.
11. With 3 missed days, the comparison keeps going and completes when both practices have 7 sessions; on day 28 it ends by itself and shows the counts.
12. A second P2 session on the same day is logged as a regular session, not a comparison session.
13. Opening the non-due comparison practice asks once whether to count it, and both answers work.
14. Expectation appears on the first session of a practice and not on the second.
15. My effects shows "4 of 7" instead of an average for a practice with 4 sessions, and the average once it has 7. The count is next to every average.
16. Every average change has its average starting level beside it.
17. Side by side sorts rows by practice ID, not by size of change.
18. P6 Part A with fewer than 7 thought records shows the suggestion and a working "Start anyway" (lesson 7).
19. In P6 recorded mode, stages 1 → 2 → 3 run without touching the screen. Stage 3 ends only on a tap. Recordings play offline from a blob URL on Safari (lesson 12).
20. A running timer survives a page reload and ends at the same clock time.
21. P6 Part C appears on Home 7 days after Part B, and doing it on day 12 marks it "late".
22. A P7 session waiting for Part 2 shows "Log what happened" on Home for 14 days, then closes as not logged.
23. The weekly look-back appears on Sunday, or at the first opening after it, and the first one finished in a month includes the monthly section.
24. The own-trend line appears in preset `trend-up` (last 7 days' mean ≥ 1.5 above the 7 before, ≥ 5 values each) and not with 4 values in a window.
25. The suggestion line never blocks anything, stays the same through the day, and "Not today" hides it until the next day.
26. The backup reminder does not appear before 5 days with entries; after an export it does not appear again for 21 days (lesson 10).
27. Export JSON → Reset → Import (Replace) restores every entry, note, highlight and flashcard state. Merge of the same file creates no duplicates.
28. The CSV opens in a spreadsheet with one row per entry and the columns of section 6. "Leave out note texts" empties the `note` column.
29. Reopening the app shows Continue for an unfinished session started in the last 48 hours. Choosing a card in a list opens that card (lesson 9).
30. Colours System, Light and Dark work, text size XL and 200% zoom keep every screen usable, and focus rings are visible in both themes. `npm run check` passes in a folder whose path contains spaces (lesson 13), and the delivered zip has no `node_modules`, `dist` or logs (lesson 17).

---

## 10. Decisions made in this step (defaults where nothing was decided)

All are `[AI idea]` unless marked; change any of them freely.

1. **Accent colour:** `#3A7369`, with `--accent-ink #8CC2B8` for links in dark mode.
2. **App day:** starts at 04:00.
3. **Baseline:** optional, default on; up to the first 5 check-in days before the first practice.
4. **Comparison alternation:** session-based (fewer sessions first) instead of date-based, so missed days don't spoil the run. One comparison session per day; the run ends by itself at day 28; the thought record comes first by default.
5. **Own-trend note (your answer Q5):** "risen for 14 days" is computed as the last-7-day mean being at least 1.5 above the previous 7 days, with at least 5 values in each window.
6. **P6 stage defaults:** 10, 10 and 20 minutes. Stage 3 ends only on a tap. Recorded mode plays the next stage 5 s after the chime. There are 6 recording slots (4 for P6, 2 for P4). Recordings stay out of backups unless ticked.
7. **Measures inside door 1:** P8 asks only Sting and Steadiness after; the chosen practice reuses those values.
8. **Two-part practices and reminders:**
   - unfinished sessions stay resumable for 48 hours;
   - P7 and P13 wait 14 days for Part 2;
   - follow-ups are late after day 10;
   - the backup reminder comes after 5 active days, then every 21 days.
9. **Look-backs:** weekly look-back every Sunday; the first one each month carries the monthly section (merging Blueprint B's monthly and C's weekly look-backs).
10. **Show sources:** default on.
11. **Anger pages (P10):** discarded unless "Keep this page" is ticked.
12. **Slovenian:** translated after your content corrections.
13. **P4 audio:** both recordings are self-recorded from scripts I wrote.
14. **Concept cards:** one per synthesis concept (K01–K24), plus K25 "Behavioural experiment". K24 "Recovery stages" (Herman) stays marked unverified, because no text of S46 was available.
