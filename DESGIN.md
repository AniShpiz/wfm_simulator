# DESGIN.md

Project design guide for the WFM Simulator.

## Purpose

This file explains how to design features in this repository without breaking the core product constraints.

The app is intentionally:

- Single file
- Zero dependency
- Offline-first
- Browser-only

Any new design work should preserve those constraints.

## The bar every change must clear (owner's standard)

These come from the product owner and override taste. A feature that adds value but breaks one of
them is not done.

1. **Low cognitive load.** One idea per view. Managers read the floor's daily language — people ("29 reps")
   and hours ("+40 ש׳") — never model terms. Plain words first; the method lives behind an "i" or a folded
   "⚙ fine-tune". One unit spelling app-wide: hours go through `hU()` ("8.5h" / "8.5 ש׳"), never a mix of h, H
   and שעות on one screen.
2. **Power features, one click deep.** Depth is always there — hover = the period's numbers,
   click = open it (drill-down), fold/unfold a card — but never in the way of the main answer.
3. **Follow the user's journey.** Put a feature where the decision is made, not where the data
   lives: the Friday rotation sits where the sidur is built (Auto-Scheduler, step ①) and next to
   the iron lists (Iron validation card), not on a page of its own.
4. **One applicative design.** Reuse what exists: the Over/Under column shell, chips, pills,
   `details` fold cards, the `drl` people lists, the same palette and the same interactions. A new
   chart looks like it was always there.
5. **Fewest clicks.** Merge into an existing control instead of adding a button (the 📈 demand
   shift lives inside the week pill on the matrix). Remember choices (folds, chart picks, the
   Friday memory) so nothing is asked twice.
6. **Value with minimum confusion and friction.** Every screen answers "what do I do now" with the
   one number that matters.
7. **Silence when all is well.** Never show a notice, banner or chip that makes a healthy state feel
   broken — no "no shift detected", "not in memory yet", "filtered view…", "missing column"
   lines. Speak only when something real happened, in plain words with its number
   ("📈 calls rose 18% in the last 6 days — the next days are raised to match").
   A notice earns its place only if the user **can and should act on it, knows exactly how, and the fix is
   one click away** (the "💡 add answered calls" chip opens the file picker itself). An empty page says ONE
   thing — the empty-state line with its button — never a stack of "load X" notices. "Missing input" is
   information (navy), never red; a button that can't run is gray (`.btn:disabled`).
8. **Fix the root cause, never paper over it.** No ⚠ badges or heuristic data conversions to hide a
   suspicious number — trace it, reproduce it, fix the math.
9. **Every area can step aside.** Secondary cards fold to a one-line summary (e.g. "89% of the iron
   in the sidur") and stay folded across sessions.
10. **If it could confuse, it does.** Don't ship it and offer to fix it later — fix it. One concept =
    one control app-wide (the skills are the single 🎧 answering-skills list on every page, Workforce
    included). Two numbers for the same thing must match exactly, at the same precision.
11. **Explanations are short.** An "i" or a panel intro is two plain sentences at most: what
    happened / what it does, and what the user gets.
12. **One word per concept.** Staff who leave = "עזיבה"; "נטישה" is only for abandoned calls. A person is a
    **נציג** — never חניך, עובד or סוכן; someone in a course = "נציג בקורס" (EN: rep / rep in course).
    In-shift time not answering (breaks, training) = "זמן לא זמין" (EN: unavailable time) — never "שחיקה";
    scheduled reps who don't come = "חוסרים" (EN: no-shows); vacation / sick / reserve duty written in the sidur
    = "היעדרות" (EN: leave). A half hour = "אינטרוול". Full-time equivalents = "משרות" (EN: FTE).
    A tool answers the user's question in its title ("Are your courses enough?"), the answer comes
    first, the knobs last.
13. **Same control, same place, same look.** A control that appears on several pages sits in the same spot on
    each ("Include attrition & courses" is at the far end of the toolbar, by the holidays / charts controls, on
    the matrix and on Date Trends — always shown, never appearing and vanishing by week) and every on/off switch
    looks the same: a `.seg` without words (the recessed track; a gray thumb at the start = off, the navy thumb
    at the end = on), for `input.sw` and `.btn.sw` alike, one size, never stretched by a form row. Messages to
    team managers share one shape (`tlMsg`): "Hi {manager}," · the purpose in one line · "• rep — detail" · thanks.
14. **No "i" icons on crowded pages** (the matrix): the explanation is the hover of the control it explains.
15. **Design from where the user stands — in the journey and in time.** Before adding or changing anything, ask:
    where is the user in their journey right now, what do they want, what do they already know, and what is
    the single most valuable thing to give them here (or how to steer them to it) — in the fewest clicks.
    The app has **three time zones**, and the user must always know which one a number lives in:
    (1) the history in the file (measured, fixed), (2) the gap from the file's last day to today (not in the
    file — the iron / today's team stands in), and (3) the future (forecast, courses, attrition — estimates).
    A number on screen says its time (a date, a week, "today", "for Nov 2026's demand"); a page about the
    future never shows a number from a past browsed week (the Recruitment "short today" KPI is computed from
    today, with the plan's own math); forecast rows look lighter than measured ones.
16. **Words are the last resort.** Before writing a sentence, ask whether the journey and the design can make
    the user act, understand and find their way without reading. Prefer the visual — a bar that fills toward
    the target beats a "Met / Missed" word — at minimum cognitive load. When words are needed, weigh every
    letter, word and sentence: cut until nothing more can go without losing understanding, and use only the
    app's defined terms (rule 12). Titles are the user's question ("Where do the iron hours go?"), not the
    method ("Treemap").
17. **One date look, one date picker.** Every date on screen reads `05-Jul-2026` (`fmtD`; `05-Jul` = `fmtDs`): the
    day number on the left, the short month in the middle, the year on the right — in Hebrew too (`05-יולי-2026`).
    Files Excel reads (CSV, xlsx, the sidur copy) keep `05/07/2026` (`fmtDx`) — that is data, not display. Every
    date field is the one picker (`dpUpgrade`): a month, today ringed, the choice navy, out-of-range days off, and a
    suggestion (e.g. the forecast's end) is a quiet teal dot + one line inside the calendar — never a button that
    looks like it must be pressed. A date range reads in the page's direction (start first). A time cell says the
    half hour it covers ("09:30–10:00").
18. **A list filter is multi-select chips.** Each chip adds or removes its value (none chosen = everything), with a
    quiet "✕ everyone" once something is chosen — like the 🎧 skill chips. A copy / export of a filtered list carries
    only what the filter shows, down to the line (a rep with several reasons lists only the chosen ones).
19. **Every mark has its key.** A chart or list that uses colors or shapes shows a small legend above it, in plain
    words ("Reps in the iron", "Needed by the forecast") — never colors the user has to guess.
20. **The analyst's choices are automatic — and tested.** A model or a forecast toggle is chosen by testing the
    options on the user's own history (each past day predicted only from the days before it) and keeping the more
    accurate one; a part that makes the forecast worse steps aside by itself. The hover says what was chosen and why,
    in numbers ("error 5.7% vs 9.0% on your last 14 days"). A hand-picked choice stays the user's, one click deep, with
    "🤖 Automatic" in the same place to give it back. A value the user may know better (e.g. from another
    measurement) is an optional field, marked "optional", empty = learned.
21. **Cause and effect wear the same mark.** When a number grows because of another day (calls coming back after a lost
    day or a day of heavy abandonment), the effect and its cause share one visual — hatched blue = the calls coming
    back, a small blue ▲ = the day that sends them — on every page that shows the days (matrix, Date Trends charts and
    table). No sentence: the eye links the low day to the hatched days after it, and the hover gives the number.
    Settings show each forecast behavior once, as one switch in one list; a check window reports results in plain
    words ("off by 3.4% on average · no lean either way") and holds no switch of its own.
22. **A page toolbar is ONE row in three zones, always in this order** (matrix · Date Trends): ① *when* — the week /
    range and where it stands vs today · ② *how the numbers read* — 🎧 skills, the metric, current vs optimized, and the
    edits as ONE chip "✎ n" (only while there are some; its menu holds ↺ / ⬇) · ③ *the forecast's assumptions + tools*,
    at the far end, in the same order on every page (🎓 · ↩ · attrition & courses · page extras · ⋯). Rare tools live in
    ⋯ (holidays & exceptions, exports); a mode turned on from ⋯ shows in the row while it is on (its state + one click
    out). A zone never breaks inside; on a narrow row the switches keep their place and icon and their name moves into the
    hover — the row never takes a second line before the content does. A list shows its time zones as group headings
    (בפועל · תחזית), not a suffix on every line.
23. **Every number built on time says WHICH time — the hours ladder.** Next to the three time zones (rule 15: past ·
    the gap to today · future) the app has one ladder of hours, and a feature is designed knowing which rung it stands on:

    ```
    committed hours (שעות התחייבות) = scheduled to reps (שעות שיבוץ) + courses that answer (קורסים במענה)
      − no-shows (חוסרים)                 → paid hours (Mekano — courses not included)
      − disconnections (ניתוקים)          → gross login (לוגין ברוטו — the rep's whole bar)
      − feedback + briefing (משוב, תדריך) → net login (לוגין נטו)
    ```

    - **Productivity** is calls ÷ a time, so it always names that time ("calls per NET hour"); a rate of people who
      don't come names its base the same way. The user must never have to guess which hours a number divides by.
    - **Same base on both sides.** Hours that reach the phones = committed × (1 − no-shows X) and calls = those hours ×
      productivity X, with the SAME X (net with net, gross with gross). Mixing them inflates or shrinks the supply.
    - **Unavailable time** (זמן לא זמין: breaks, aux inside the shift) is its own number — never folded into no-shows
      and never derived from login.
    - **Sums, not averages of percents:** a day / week rate = Σ hours ÷ Σ hours.
    - **Never divide by a number that already contains the answer.** A source's "scheduled" may be an expected arrival
      (already net of a forecast of no-shows) — using it as the base of no-shows is circular. The base is the committed
      hours.
    - **One word, one rung.** "ברוטו / gross" is ONLY gross login. The hours to schedule (no-shows and unavailable time
      included) are the COMMITTED hours — never "gross hours". The ⏱ chip opens the ladder of a file week (committed →
      gross → net, each gap named) so a difference between two pages can be read, not guessed.
    - A new feature that touches hours, productivity, occupancy, no-shows or courses states its rung in the code
      comment and, where the user reads it, in the label or its hover.
    - **The time in use is always on screen, like the sidur week.** The header chip "⏱ net login / gross login" says on
      EVERY page which login productivity, occupancy, no-shows and every forecast built on them are counted on — the
      same way the 📅 chip says which sidur week is loaded. One click switches (when the file has both) and everything
      moves together; a label that names the login follows it ("calls per net hour" → "per gross hour").
24. **Data that comes back every week is READ, not loaded.** The user should not drag the same file again and again:
    each recurring kind (the history file, the committed hours, the sidur, constraints, courses; the live floor next —
    REALTIME_SPEC.md) is read from the folder where it is SAVED, chosen once per kind ("Where is your sidur saved?" —
    never "which folder first?"), sub-folders included (a new dated folder every week needs nothing), and the newest
    file loads by itself whenever it changes — no button, no reminder. Dropping a file always still works. Nothing
    ever leaves the computer. What the user decided and typed survives a restart (the browser keeps it, like cookies).
25. **No dead click.** Every way in opens something. A feature that needs data the user hasn't given yet is still
    shown where it belongs; its window says in one plain line what is missing and offers the action right there (the
    file picker, an example file, the folder) — never a button or a menu item that does nothing.

### Rules 26–35 — the floor every page stands on (measured)

Rules 1–25 say *what* to show and *where*. These say how it must read, so a shift manager glancing at the floor
and a planner at the end of a long day see the same thing. Rules 27–28 and part of 26 are measured by
`tests/browser/design-rules.js` on every page, in both languages, with data loaded (see rule 35).

26. **Quiet when normal, loud when not.** The healthy state is gray, navy and white; color marks what is *off*, and
    the further off, the louder: a tint → the tier color → bold + a sign. Red and amber mean a problem the user
    should act on, never decoration, a brand accent or "selected" (selected = navy). Nothing moves, pulses or flashes
    unless it asks for one click (`askPulse`, twice, then still), and a number never blinks. **One-glance test:** a
    healthy page reads "all is well" in 3 seconds. **Grayscale test:** in black and white the order of importance
    still reads, because a status always has a second cue (rule 27).
27. **Readable by everyone, by the numbers.**
    - Text ≥ **4.5:1** against what is behind it (≥ 3:1 at ≥ 24px, or bold ≥ 18.7px). A control that can't be used
      is exempt; its hover says why (rule 28).
    - Text colors are tokens (table below): `--ink`, `--muted` (secondary), `--link` (text in the sky family).
      `--sky` is a *fill*: as text it is 2.6:1, so it is never text.
    - A row faded on purpose (forecast rows, `opacity:.88`) must still pass, so the tier text colors are set
      dark enough for it. Fade with a lighter *background* before fading text.
    - Text floor: **9px** inside a dense grid cell (the matrix), **11px** for secondary text elsewhere, 14px body.
      A view uses at most 4 sizes and 2 weights. Emphasis = weight or size, never underline (underline = a link).
    - **Color is never alone.** A status also carries a sign (▲ ▼ ✓ ✕ ↩), a word, a position or a hatch.
    - Skill colors (`QPAL`) pass as text, as their own tint and under white text.
28. **The keyboard and the hand.** Every control Tab reaches shows the magenta ring (`:focus-visible`, set once,
    app-wide); every clickable shows the hand cursor (a summary, a switch's label); an icon-only button has a name
    (`title` / `aria-label`) that starts with what it does. A control that can't be used **stays in its place**,
    grayed (`:disabled`), and the hover on it *and on its name* says why and where to fix it — it never vanishes
    (the user learns where things live). `prefers-reduced-motion` stills every pulse, flash and transition (one
    global rule); a loading ring keeps turning, slowly. Desktop hit target ≥ 24 × 24px, a primary action ≥ 32px tall.
29. **Numbers read like instruments.** Digits are tabular (`font-variant-numeric:tabular-nums` on tables, KPIs,
    pills, fold summaries) so columns line up and a changing number never jitters. One precision per column,
    matched to what the number can know (reps whole, % one decimal, hours through `hU`); a leading 0 below 1 (0.5);
    the unit shown once. A value that can't be computed is **"—" with a hover saying why**, never 0, NaN or a blank.
30. **About four things at a time.** Working memory holds about 4 chunks. A KPI row has ≤ 4 tiles, a card ≤ 4–5
    independent numbers, and a list or menu of 7 or more items is grouped under headings. **One primary action per
    view** (the one filled button); the rest are ghost. The key sits next to its chart and the label on its mark
    (no split attention: the eye never travels to decode); prose never restates the table beside it.
31. **Levels of depth, a click budget.** Every page is built in four levels:
    **L1 the answer** (the KPI row / hero: scannable in seconds, nothing to edit) · **L2 the working view** (the
    matrix, the plan, the sidur) · **L3 the detail** (a hover, a drill-down, a fold) · **L4 the reference** (the "i",
    ⚙ fine-tune, the 🧮 play window). From anywhere: a page's answer is 1 click away (the nav), its detail ≤ 2,
    nothing deeper than 4, and there is always one click back up. A window that matters has at least two ways in:
    one where the decision is made, and one in ⋯ or Settings.
32. **Show before → after, then let it be undone.** An action that moves numbers (apply a plan, adopt a sidur,
    drop a file over data) says in numbers what changes ("+12 reps across 3 courses") and leaves one ↶ for the last
    step (the `crsSnap` / `_brkUndo` pattern) **instead of** an "Are you sure?", because routine confirmations train
    blind clicking. Confirm only what can't be undone (reset, delete saved data). A button is a verb phrase
    ("Update the courses"), never "OK".
33. **Fast is part of the design.** A page shows its frame at once and fills in; a page switch with real data takes
    ≤ 1s (heavy math memoized or warmed when idle: `warmPlan`); typing or a slider answers in < 100ms; arriving data
    never makes the layout jump (reserve its space). A feature that makes a page slower is not done.
34. **A feature starts as a user story.** Before code, write one story and one check in the PR and in CHANGELOG:
    *As a [persona], I want to [action], so that [outcome].* + *Given [where they stand], When [the one action],
    Then [what they see, measurably].* The persona comes from the list below, never "a user". "So that" is the
    outcome, not the action again. One When and one Then; needing more means splitting the feature. The Then is what
    the browser test checks.
35. **Measured, not argued.** `node tests/browser/design-rules.js` (`--list` = every offender) checks contrast, the
    text floor, button names, the hand cursor and reduced motion on all 8 pages × EN/HE. It passes before a merge.
    A new exemption is written in the test, with its reason.

### Rules 36–40 — Production & Executive Bar (from the owner's Apple-Grade Playbook, Dec 2026)

Distilled from the owner's production engineering & product principles (`production_engineering_playbook.md` and the
owner's insistence list), adapted for a zero-dependency desktop WFM simulator:

36. **Single source of numerical truth across every page and export.** Two pages (or two sections of the executive
    report) showing the same month, headcount, or service-level projection MUST read the **same underlying model** —
    same anchor date (`lensFrom`), same active-course inclusion (`floor > today`), same 30-day ramp-up (`cohortRamp`),
    same hourly availability (`scenEff`), same plan horizon (`planTo`). Never freeze one week for a multi-month curve
    or scrape stale text from the DOM to build a report.
37. **Zero-click executive output (nothing left to delete in Word).** Every exported management document defaults to
    a concise **Executive Brief** — only the numbers and tables a manager acts on, with zero internal math formulas,
    zero redundant sections, and every table reconciled to the same date horizon and time base (`⏱`). Deeper technical
    breakdowns live one click away ("Full analysis").
38. **Zero friction & zero-touch inference ("0 vs 1 click is a chasm").** Whatever the system can infer from context
    (active courses, skill scope, login time base, plan end date, overlapping rules) it handles automatically without
    asking the user. Silent when healthy (rule 7); when an actionable anomaly exists, surface one compact clickable
    chip that jumps straight to the fix — never a stack of banners.
39. **Spec-first truth tables, idempotency & regression proof.** Before touching complex multi-view math, write out
    the edge-case truth table (e.g., active vs future vs historical courses, holiday-mix months, zero headcount,
    before/after applying a plan). Actions must be **idempotent** (applying the plan's own recommendation leaves 0
    remaining gap), and every real-world bug fix ships with a browser/unit regression test (`Repro Test`).
40. **Bounded caches & zero-freeze hot paths (BEFORE → AFTER benchmarked).** Heavy loops (`ahtHier`, `forecastDay`,
    `rankModels`, `hirePlan`, `rcReport`) use bounded caches (`WeakMap` / LRU / per-version memo), never wipe pure-math
    caches (`memo`) on view/lens toggles, and prove performance gains with measured BEFORE → AFTER numbers on real data.
41. **Browser storage budget & history durability (~5.2M char `localStorage` ceiling).** The browser caps all
    `localStorage` keys combined at ≈ 5.2M characters — a 3–4 year 360 history export used to overflow it and take down
    the sidur, iron and settings on reload. Every feature MUST obey:
    - **Never persist caches or derived structures.** Every memo (`fcCache`, `memo`, `reqMemo`, `_fcDiC`, `_wiWkC`,
      `_hpCs`, `_hpDays`, `_lensC`, `ahtHier._wm`, date caches) lives in RAM only — zero bytes in `localStorage`.
    - **Compact history format only (`daysPack` v2).** Field names stored once (`F`/`X`), each interval a compact value
      array, hourly files stored once per hour (`H`), derived `login` omitted when `_tb` is present. Stay well under
      50% of quota on 3–4 year real exports (currently ~1.09M / 21%).
    - **Layered persistence — a big history file NEVER wipes operational work.** Settings & courses (`wfmSimWorkspace`),
      user manual edits (`wfmSimInputs`), this week's kept sidur (`wfmSimNow`), committed hours (`wfmSimCommit`) and
      dataset (`wfmSimData`) stay in separate keys; if `wfmSimData` overflows, `saveData()` falls back to saving sidur,
      iron and constraints WITHOUT `days` (so the folder re-reads the history file next open without losing the sidur),
      and `saveState()` can reclaim `days` before ever losing settings/courses.
    - **Clean reset & verified durability.** Workspace reset clears EVERY persisted key (`wfmSimWorkspace`, `wfmSimData`,
      `wfmSimInputs`, `wfmSimNow`, `wfmSimCommit`, `wfmSimSrc`). Any change touching persistence MUST pass
      `tests/unit/data-pack.test.js` and a reload test on a multi-year real CSV.
42. **Active connection visibility — in place and centralized in Settings.** Whenever any live connection is active
    (a local watched folder via File System Access API or an enabled `WFM_CONNECTORS` API channel):
    - **In-place visual indicator (`.connPill`):** Show a calm, high-contrast active-connection badge right next to the
      control or dropzone that consumes that data (e.g., No-shows / Committed hours, Unavailable time, Home forecast &
      roster portals, and `#absCtx` inside the hourly modal). Clicking it opens connection management.
    - **Centralized Settings hub (`#setConnCard` / "🔗 Active connections"):** Every active connection MUST appear in
      Settings under one unified card showing its channel, source folder/API, latest file read, live status (`Active` /
      `Permission needed` / `Error`), and 1-click manage. When no connection is active, the card stays quiet (1 line).
43. **Additive hover — hover NEVER erases an active state (one tactile grammar app-wide).** Every interactive button,
    toggle switch, filter chip, and header pill MUST obey the same tactile hover physics across every page:
    - **Inactive control (`rest → hover`):** pale border (`var(--border)`) strengthens to crisp accent border (`#8fb7df`),
      soft tint (`#f4f9fe`), and subtle elevation shadow (`0 2px 6px rgba(13,42,77,.10)`).
    - **Active / ON control (`.btn.ghost.sw.on`, `#trnBtn.on`, `.edChip > button`, `.trChip.on`, `.rrWhy.on`, `.hpChip.on`):**
      hover MUST **preserve** the active border/identity (`border-color: var(--navy)`, never downgrading to gray!) and
      layer additive feedback on top (slightly richer tint + subtle elevation shadow `0 2px 7px rgba(13,42,77,.15)`).
    - **No `filter: brightness()` wash-out on white ghost controls** and no mismatched hover rules between sibling
      controls on the same toolbar (e.g. `🎧`, `🎓`, `↩`, `🔭`). Enforced automatically by `tests/browser/design-rules.js`.
44. **All charts, graphs, bars, gauges & timelines are strictly Left-to-Right (LTR) with explicit directional cues.**
    Even when the UI is in Hebrew (`dir="rtl"`), data visualizations NEVER mirror horizontally and NEVER leave the
    reader guessing which way time or scale runs:
    - **Time & quantitative axes** always progress left → right (past → future, `08:00 → 20:00`, Dec → Jun, low → high,
      `0% → 100%`) and carry a crisp **directional X-axis arrow (`svgXAxis` / `.ouDir` `▸`)** so the reading direction is
      unmistakable at a glance. Cross-year day charts append the year (`'26`/`'27`) on the first label and on year change.
    - **Progress & target capsules** (especially non-zero baselines like Breaks `.brkBar` `50%–100%`) display explicit
      LTR scale anchors (`50% → יעד 90% · 100%`) so fullness and direction are unambiguous without hovering.
    - **Weekday-only strips paired with Hebrew RTL tables (Option A alignment):** on Workforce, weekday-only columns
      (`א׳–ו׳` in `#wfIronDays` / `#wfReady`, `.ouWeek`) match the Hebrew RTL column order of `#wfImpact`, `#wfHeadroom`,
      and the Weekly Matrix (`ראשון` right → `שישי` left) so stacked weekday cards never clash vertically; clicking a day
      into its **hours (`08 → 19`)** switches immediately to LTR with the directional arrow.
    - **Global enforcement:** `svg { direction: ltr }` locks every SVG plot/sparkline/treemap/scatter, and every HTML/canvas/export
      chart or bar track (`.trTile`, `.goalBar .gbT`, `shareCanvas`, `#hpChart`/`.ouWrap:not(.ouWeek)`, `.kpibar`, `.brkBar`,
      `.brkCov`, `.brkLd`, `.whoBar`, `.alTr`, `.tbB`, `.lgBar`, `.lgErrT`, `.evFx`, `wfReportHtml` micro-bars, and
      `rcReportHtml` `.gantt`) explicitly runs `direction: ltr`. Enforced automatically by `tests/browser/design-rules.js`.

## Who uses it: personas and their week

| Persona | Their question | Time zone | Where they work |
|---|---|---|---|
| **Shift manager** (מנהל/ת משמרת) | "Are we covered right now? Who's missing? Who goes on break when?" | today, now | Matrix (the ⏱ now ring), 👥 who's on, ☕ Breaks (the printed sheet) |
| **Planner** (WFM / מתכנן/ת) | "What will next week need, and does the sidur cover it?" | next week | Home (files), Matrix, Date Trends, Workforce & Iron, Auto-Scheduler |
| **Team manager** (ראש/ת צוות) | "What do you need from my reps?" | next week | No app: the `tlMsg` message and the constraints template are their touchpoint |
| **Recruitment & training lead / management** | "Are the courses enough, and what do I tell management?" | months ahead | Recruitment & Training, 📄 executive report, 📤 monthly summary |
| **Owner / analyst** | "Are the numbers right, and can I trust the model?" | the history | Settings, 🧪 accuracy, 🧮 how the numbers are calculated, 💾 team settings |

The week, stage by stage (a feature goes on the stage where its decision is made: rule 3):

| Stage | Persona | Moment that matters | The app's answer |
|---|---|---|---|
| ① Files arrive (Sun) | Planner | "Is my data in?" without dragging the same file again | 📁 folders read by themselves (rule 24); the 📅 / ⏱ chips say what is loaded |
| ② Next week's demand | Planner | the week pill: how many calls, which days are odd | Matrix + Date Trends, 📈 / 📣 / ↩ marks, 🧪 when in doubt |
| ③ The people | Planner | who is below their iron and why | Workforce: KPIs → "Below their iron" → `tlMsg` per team |
| ④ Build the sidur (Thu) | Planner | one shortage number, then what to move | Auto-Scheduler ①②③, constraints from team managers |
| ⑤ Send it out | Planner → team managers | one message per team, ready to paste | `tlMsg`, 📋 copy |
| ⑥ The day itself | Shift manager | the 10:00 peak: now vs needed, who's not in | Matrix today (past washed out, the now ring), 👥, ☕ sheet |
| ⑦ Months ahead | Recruitment lead | "Are your courses enough?" by the plan date | Recruitment: the plan, What-If, 📄 report |

Pain points the design must never bring back: dragging the same file every week; a number that doesn't say which
week or which hours; a notice that alarms on a healthy page; two controls for one concept; a click that opens nothing;
a fixed bar slicing across mid-page charts; or a header wrapping onto two rows on a 1024px laptop.

## Apple-Grade User Stories — Every Page & Data Surface

Every page is anchored to one primary persona, one core question, and a measurable acceptance criterion (Rule 34):

| Page / Surface | Persona | User Story (As / I want / So that) | Given / When / Then (Acceptance Bar) |
|---|---|---|---|
| **Home (בית)** | Planner | As a **Planner**, I want to see which operational feeds are loaded and connect either local folders or live APIs, so that every morning starts with fresh ground-truth data in zero friction. | **Given** forecast & sidur files (or API endpoints), **When** loaded, **Then** each portal turns into a calm white status card, one filled next-step CTA ("Open the weekly matrix") appears, and the header stays silent unless an error needs action. |
| **Weekly Matrix (מטריצה שבועית)** | Shift Manager / Planner | As a **Shift Manager**, I want the entire week's half-hourly service grid on one screen with "now" clearly ringed and zero page scroll, so that I spot understaffed intervals and act in seconds. | **Given** a 1024px–1440px viewport with data loaded, **When** viewing Weekly Matrix, **Then** the header stays on 1 row, the grid fits 100vh with no outer scroll, on-target cells remain quiet white, and clicking any cell previews before → after live. |
| **Date Trends (מגמות תאריכים)** | Planner / Management | As a **Planner**, I want to scan daily, weekly, and monthly trends and spot true demand anomalies (holidays, events, returning calls) instantly, so that I adjust forecasts and export a clean management snapshot. | **Given** multi-month actual + forecast rows, **When** scanning the table, **Then** repetitive row actions (`📈`) stay quiet until hover/focus so real exceptions (`🕎`/`📣`/`↩`) pop immediately, and "Monthly summary" exports an aligned image/text brief. |
| **Workforce & Iron (כוח אדם וברזל)** | Planner | As a **Planner**, I want to see iron utilization, daily people vs. forecast need, and who is below their iron without scrolling past diagnostic tables, so that I send actionable team-leader messages fast. | **Given** a Tikshuv workbook with Iron + Sidur, **When** opening Workforce, **Then** bar counts never collide with the orange need line, secondary validation folds cleanly with its issue count on the summary bar, and "Below their iron" sits high on the page. |
| **Auto-Scheduler (שיבוץ אוטומטי)** | Planner | As a **Planner**, I want to fine-tune the current sidur or generate a fresh baseline from Iron with manager constraints (file or API), so that weekly shortage drops with ready-to-paste `tlMsg` messages. | **Given** forecast + sidur/iron + constraints, **When** running the scheduler, **Then** required prerequisites surface only when missing, one filled Run button drives the step, and shortage matches the Uncovered Demand grid to the rep. |
| **Breaks (הפסקות)** | Shift Manager | As a **Shift Manager**, I want an optimal, print-ready break schedule for today that adapts to real-time attendance, so that reps take fair breaks without breaking service level peaks. | **Given** today's roster and demand curve, **When** opening Breaks, **Then** every shift is placed cleanly with ± attendance adjustments and 1-click PDF/Excel export, showing the coverage strip only if someone cannot be placed. |
| **Recruitment & Training (גיוס והכשרה)** | Recruitment Lead / Management | As a **Recruitment Lead**, I want one reconciled hiring recommendation across KPIs, courses, What-If, and Executive Brief, so that I present to management without deleting formulas or explaining mismatches. | **Given** forecast, Iron, and active/upcoming courses, **When** opening Recruitment or exporting the Executive Brief, **Then** one filled primary CTA sits in the main view, skill chips meet ≥24px hit targets, secondary shift simulation folds cleanly, and every section reconciles to the same headcount & horizon. |
| **Advanced Settings (הגדרות מתקדמות)** | Owner / Analyst | As an **Analyst**, I want clear question-grouped controls, team config sharing, and safe workspace reset, so that model assumptions stay transparent and local storage stays clean. | **Given** Settings, **When** toggling parameters or resetting workspace, **Then** controls align in one end column with units inside inputs, team exports never leak personal endpoints/secrets, and reset clears all 6 persisted storage keys + session secrets. |
| **Live API Connectors (`WFM_CONNECTORS`)** | Planner / IT Integrator | As a **Planner / Integrator**, I want every data input (forecast, sidur, committed hours, unavailable %, constraints, courses, Friday) to accept live REST APIs or custom adapters through the exact same parser, so that manual file exports can evolve into automated pipelines safely. | **Given** any of the 7 input surfaces, **When** clicking `🔌 Connect API` or calling `WFM_CONNECTORS.ingest()`, **Then** zero network requests occur until opt-in sync, secrets stay in `sessionStorage` only, and ingested payloads validate and render identically to file uploads. |

## Design tokens (reference)

| Token | Value | Use | Contrast / Discipline |
|---|---|---|---|
| `--ink` | #15263a | body text | 15:1 on white |
| `--muted` | #5a6b80 | secondary text, captions, inactive `.seg` | ≥ 4.6:1 on white, `--bg`, `.seg`, `--sky-soft` |
| `--link` | #1a6fb5 | links (`.linklike`), the "i", sky-family text | 5.3:1 on white |
| `--navy` | #0d2a4d | headings, selected state, the switch thumb | — |
| `--sky` | #3fa9f5 | **fills only**: primary button, active tab, bars | 2.6:1: never text |
| `--bg` | #f4f6f9 | calm neutral page canvas | — |
| `--emerald` / `--amber` / `--crimson` | #0f6a3f / #744c00 / #a11a1a | good / warning / bad, with their `-bg` tints | ≥ 4.5:1 on their tint |
| `--magenta` | #d63384 | the focus ring only | — |
| `--r-xs` / `--r-sm` / `--r-md` / `--r-pill` | 4px / 8px / 12px / 999px | unified geometric radius scale (tags / controls / cards / pills) | 4-step radius family |
| `--shadow-sm` / `--shadow-md` | layered soft elevation | cards & KPIs / floating sheets & modals | calm Apple-grade depth |
| Typography | 2 weights (`400`, `700`), `b,strong{font-weight:700}` | body `14px` (`.875rem`), secondary `.8rem`, micro `.72rem`, title `.95rem`, hero `1.5rem` | zero `600`, zero `900`, tabular numerals |
| `QPAL` | 7 skill colors | one color per skill, app-wide | ≥ 4.6:1 as text, on its tint, under white |
| tiers `td.tier-*` | exc → crit | matrix / Trends cell heat | text ≥ 4.5:1 even on a faded forecast row |

A new color is added here first, with its contrast, or it is not added.

**A form of settings** (the Settings page is the model): cards titled by the user's question, in columns by the
journey; each row = the name at the start, the control in ONE end column (`.setCard .frow`); a number is a `.fld` with
its unit printed at the number (`%`, `:00`, `sec`, `reps`, never "(%)" in the label); a pick-one is a `.seg`
(`.selSeg` over a hidden `<select>`); a note is the hover of what it explains (`data-i18n-title`); an action row is
`.frow.acts`; anything destructive folds quietly at the bottom of its card.

## Where rules 26–35 come from

Distilled in Nov 2026 from a set of public design skills, keeping only what fits a dense, bilingual, desktop
planning tool:
- **HMI design (ISA-101 / situation awareness):** quiet normal / loud abnormal, salience in proportion to the
  deviation, gray first, color never alone, the grayscale test, 4 display levels, click budgets, no blinking numbers,
  tabular numbers with units.
- **UI/UX pro-max and the ui-skills playbook:** 4.5:1 contrast, visible focus, reduced motion, the hand cursor,
  named icon buttons, tabular-nums, errors next to the field, a disabled control that says why.
- **Cognitive load theory:** about 4 chunks, no split attention, no redundancy, one primary action, progressive
  disclosure (already rules 1, 2 and 9).
- **User-story and journey-mapping skills (Product-Manager-Skills):** persona · action · outcome + Given/When/Then;
  stages × moments that matter × pain points.
- **System-design skills:** a constraint that changes invalidates only what rests on it, so redesign that part,
  not the page (matches "prefer minimal, localized edits").

Deliberately **not** adopted:
- **"No emoji as icons."** The emoji are this app's one icon language, offline and bilingual (rule 4). Instead:
  one emoji = one meaning app-wide (🎧 skills · 📅 sidur week · ⏱ time base / now · ↩ returning calls · 📈 fast lane
  · 📣 events · 🎓 trainees · 👥 who's on · ☕ breaks · 🧪 accuracy · 🧮 how it's computed · 🤖 automatic · 📊 interval
  split · 📋 copy · ⬇ download · 📂 open a file · 📁 folder · 💾 save · 🖨 print · ✎ edits · ↶ undo · 💲 shadow price
  · 🛠 my model · ⚙ fine-tune · 🎯 target · 🔍 what changed · 🕘 opening hours · ☎ callers / the queue · ✉ feedback · ⏸ unavailable time).
  A new emoji for an existing concept is a bug.
- **Mobile rules** (44px touch targets, thumb zone, bottom nav): this is a desktop tool. It keeps 24px targets and
  stays usable at 1024px wide.
- **Alarm blinking and audible alarms:** nothing in planning needs an operator's reflex. The live CMS layer
  (REALTIME_SPEC.md) revisits this when it is built.

## Product Design Principles

1. Keep one-screen clarity
Each page should present the main action first and supporting controls second.

2. Respect operational workflows
Design should match real call-center planning flow:

- ingest data
- validate quality
- review matrix and trends
- optimize staffing
- export decisions

3. Show confidence and limits
Whenever values are derived, expose context with labels, tooltips, or notes.

4. Keep manager-friendly language
Use direct operational wording instead of technical math terms in main UI.

5. Bilingual parity
Every new user-facing string must be added to both English and Hebrew dictionaries.

## UX Structure

Current top-level page model:

- Home
- Weekly Matrix
- Date Trends
- Workforce and Iron
- Auto-Scheduler
- Breaks (how many can be on break per slot, by the day's forecast)
- Recruitment and Training
- Advanced Settings

Do not add new pages unless there is a clear workflow boundary.

## Visual Design Direction

- Keep dense but readable data layouts (rules 27, 29, 30).
- Preserve table-first decision views.
- Keep color semantics stable, from the token table: good = emerald, warning = amber, bad = crimson, selected =
  navy, information = sky / navy (never amber or red). Quiet when normal (rule 26).
- A light, unsaturated page background (`--bg`); never a dark or saturated one behind data.
- No gradients on static surfaces (the header hero and the brand stripe are the exceptions); a gradient may show a
  level (a fill, the print Gantt).
- Space on a 4 / 8px rhythm; group with space before adding a border or a divider.
- Do not introduce heavy visual themes that reduce readability.

## Interaction Design Rules

- Data-edit actions must be reversible (rule 32: before → after, then ↶).
- Forecast and roster ingest should remain drag-and-drop first; recurring files are read from their folder (rule 24).
- Export actions must stay one-click and explicit.
- Any critical reset action must require confirmation, and only that (rule 32).
- A typed field has a visible label (a placeholder is not a label). A wrong value is answered next to the field, in
  one line that says what is expected ("A hire rate between 10 and 100"), and what the user typed is kept.
- A navigation control (opens a page or a window) looks different from an action that changes data (a filled
  button) and from a field (recessed).

## State and Feedback Design

- Always provide success/error feedback after ingestion.
- Keep status messages in-page and also visible as toast.
- Avoid silent failures.
- Avoid noisy successes too: a calm state shows nothing (rule 7 above). Status colors (amber/red)
  are for real problems only; informational lines use the sky/navy family.

## Charts

- Small multiples: one metric per chart, ONE axis each (never dual-axis), shared time axis.
- Hover shows every metric of the period (one crosshair across all charts); click opens it.
- Forecast periods: lighter bars / dashed line on a pale band — never mixed into "evidence"
  (relationship scatters use actual periods only).
- The table stays the accessible twin of every chart.

## Performance Design

- Budgets (rule 33): frame at once, page switch ≤ 1s with real data, input answers < 100ms, no layout jump.
- Prefer incremental rendering for large date ranges.
- Avoid expensive full rerenders when a single page changes.
- Keep memory use stable with bounded caches.

## Accessibility and Input

- Keep keyboard support for primary actions; the magenta `:focus-visible` ring is global (rule 28).
- Contrast, text floor, names, the hand cursor and reduced motion: rules 27–28, measured by
  `tests/browser/design-rules.js`.
- Preserve RTL/LTR switching behavior. Numbers, dates and times inside Hebrew text are isolates (`.num`, `fmtD`),
  so they never flip.

## Definition of Done for Design Changes

A design change is done only if:

1. It works in both languages.
2. It does not break existing data flows.
3. It is understandable without extra training.
4. It keeps offline/single-file constraints.
5. It is validated with real ingest samples.
6. It clears "The bar every change must clear" at the top of this file (rules 1–35).
7. It has its user story + Given/When/Then (rule 34), and `node tests/browser/design-rules.js` passes (rule 35).
