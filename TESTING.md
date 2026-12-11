# TESTING.md

Automated checks plus a manual checklist for this repository.

## Automated Checks (run before every merge)

Zero-dependency unit tests — they extract functions straight out of `index.html`
(`tests/extract.js`), so they exercise the shipped code:

```
node --test tests/unit/*.test.js
```

(83 tests: page integrity — the whole script parses + EN/HE key parity —, dates/times, ingestion, real .xls,
Erlang, scheduler, Friday rotation + own holidays, course files (any layout + template). Run them after EVERY edit: a stray `//` that
comments out a brace breaks the whole app and only the page-integrity test sees it.)

Use the glob: passing the bare `tests/unit` directory fails on Windows.

Headless-browser scripts (load the real page, drive it, report `ok`/`not ok`):

```
node tests/browser/smoke.js
node tests/browser/forecast-logic.js
node tests/browser/recruit-page.js       # Recruitment: no NaN, opens fast, the plan computed once
node tests/browser/recruit-reconcile.js  # Recruitment & Report: cross-page headcount/AR parity, active courses, Brief vs Full, validation strip
node tests/browser/report-format.js      # Executive report Gantt: dd/mm, three-line course cell + status, portrait A4, Brief vs Full
node tests/browser/report-plan.js        # Report "are the courses enough?": the add table only when needed, the Gantt condition
node tests/browser/this-week-sidur.js   # this week's kept sidur + iron/Friday memories under alternating uploads
node tests/browser/matrix-time.js       # the matrix's past · now · ahead marks follow a moving clock
node tests/browser/design-rules.js      # DESGIN rules 26–35 on every page (empty + loaded, EN/HE); --list = every offender
node tests/browser/settings-who.js      # Settings: .seg sets + survives reload, units at the number · 👥 team tick, search, red only under target
node tests/browser/hour-paste.js        # ⏱ by hour: paste/copy/undo, unavailable time in the math, committed-hours update, a full browser
node tests/browser/folder-status.js     # 📁 the header chip only when a folder needs you; one click allows; statuses with signs
node tests/browser/share-summary.js     # 📤 the summary: answer rate + 3 columns, the login once, nothing restated, one primary button
```

**After EVERY batch of edits to index.html** (the owner opens the working copy mid-session): load the page fresh, with
data and after a reload, click all 8 tabs and look for page errors — the unit tests do not catch a runtime
ReferenceError (a `//` comment added mid-line once hid a `const` and blanked the matrix). Minimum set before handing
back: `node --test tests/unit/*.test.js` + that sweep + `design-rules.js` + the browser test of the area touched.

```
```

`design-rules.js` measures what the eye misses: text contrast ≥ 4.5:1 against the real background (faded rows and
overlays included; disabled controls and their names exempt), no text under 9px, every button named, the hand cursor
on every clickable, no NaN / undefined on screen, ≤ 4 KPI tiles per row, one filled button per card, and that
`prefers-reduced-motion` stills pulses and transitions. Run it after any CSS, color or new-control change.

They need `puppeteer-core` (kept **outside** the repo — the app stays
zero-dependency) and Edge at `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`:

```
cd <any scratch folder> && npm i puppeteer-core@23
set NODE_PATH=<scratch folder>\node_modules      (PowerShell: $env:NODE_PATH="...")
```

Run them from a normal terminal (PowerShell/cmd). Sandboxed shells may be blocked
from launching the browser.

Automated checks do not replace the manual pass below for UI changes.

## Why Manual Too

Layout, RTL/LTR, and "does this make sense to a manager" can only be judged in a
real browser, in both languages.

## Test Environment

- Browser: latest Chrome or Edge
- Open app by double-clicking index.html
- Use fresh session when needed (incognito or cleared localStorage)

## Baseline Smoke Test

1. App loads with no console errors.
2. Navigation tabs switch correctly.
3. Language toggle changes text and direction.

## Ingestion Tests

### Forecast ingest

1. Drop CSV/Excel/JSON forecast file.
2. Confirm success status and toast.
3. Confirm matrix and trends populate.

### Roster ingest

1. Drop long-format roster.
2. Confirm status updates and capacity effects.
3. Confirm named roster behavior if names exist.

### Matrix roster ingest

1. Drop day x interval matrix roster.
2. Confirm inferred capacity blocks appear.

### Multi-sheet workbook

1. Drop real Tikshuv workbook sample.
2. Confirm Iron + roster pairing is recognized.
3. Confirm active week adjusts to data week.

## Matrix and Trends Tests

1. Change week forward/back.
2. Edit a matrix cell and apply.
3. Validate recalculated metrics.
4. Run trends export CSV.

## Workforce Tests

1. Open Workforce and Iron page.
2. Validate team/skill/site filter population.
3. Verify KPI updates when filters change.
4. Verify validation matrix content and exports.
5. Iron vs sidur by day: 6 columns, % under each, a day click opens its hours; fold → one-line
   summary, still folded after refresh.
6. Below their iron: reason chips (vacation / empty / no status…) filter the list.
7. Friday rotation (week-27 file): with no memory of the week before, Friday iron counts half
   and the Friday card offers last week's file; after a previous week's sidur (or its file in the
   drop box) the groups appear: two in a row / their turn / on / off / no longer active.

## Forecast & Trends Tests

1. Calm history → no 📈 anywhere (matrix week pill, Date Trends). Silence is the expected state.
2. A sustained jump in the last days (see `tests/unit/rotation-holidays.test.js` for the pure
   parts; the controlled surge CSV in the PR notes) → "📈 +N%" in the week pill and one line in
   Date Trends; the next working day ≈ model × level + callbacks; far days back to the model.
3. Date Trends 📊: hover shows one tooltip for all charts; clicking a week opens its days.
4. Holidays table → your own date (closed) → that forecast day is 0 and carries its name.

## Scheduler Tests

1. Run auto-scheduler with loaded data.
2. Validate optimized schedule table.
3. Validate overstaffing pool and uncovered demand sections.
4. Export optimized CSV.

## Breaks Tests

1. Breaks tab, a forecast day: every rep gets two places (7h → 20 + 15) inside their shift; the tiles show
   placed / reps and the day's answer rate; quiet hours get the places first.
2. Cap 3 (⚙) → a red tile + option tiles; click one → green, "↶ Back to 3 per slot" restores it.
3. Friday → last break 12:00; no slot or option outside the center's hours (Settings).
4. Export menu: 📋 Template (blank names) and 👤 Auto-assigned (names; hidden when the reps have no names).
   Word / PDF = 3 pages (board · owed-break queue · flowchart), landscape, RTL; Excel = the board
   (blocked grey, catch-up yellow, merged place headers) — it reads back through the app's own parser.

## Lost-day catch-up

Automated: `node tests/browser/forecast-events.js` — 13 synthetic datasets with a known true demand (clean,
trend, noise, billing, a level shift, an outage week, a spike, and lost days with / without a comeback), the
forecast with the layer off vs on. Pass = clean sets unchanged, comeback sets improve, no-comeback history steps aside.

1. History where yesterday is ~15% of a normal day → next days ≈ 121% · 110% · 105% · 102%, then 100%;
   the week pill says "↩ +N returning calls"; a click → 100% (the regular model), again → back.
2. The event a week back with a real comeback in the data → next week flat 100% (the comeback didn't teach),
   no chip (only a trace is left).
3. `rebuildLearningSeries()` several times → the event stays flagged every time.

## Recruitment checks (this round)

1. 🎧 Line 1 only → the KPI, the plan and the What-If count Line 1's reps (not the whole roster).
2. A course with an empty hire rate / length / size → no NaN anywhere (page, report).
3. Tick all courses → one hire rate → ↶ undo; tick two → delete.
4. 💲 Shadow price opens with three levers, none at a flat 0; the report carries it as a work plan.
5. Breaks export: board + entitlement (split shift adds up) + queue; 📑 the procedure alone.

## Persistence Tests

1. Load data and change settings.
2. Refresh browser.
3. Confirm workspace and data restore.
4. Use reset action and confirm cleanup.

## Regression Focus Areas

- Header synonym matching
- Week alignment after roster ingest
- Forecast cache invalidation after edits/settings changes
- Workforce filter option generation
- Scheduler constraint parsing
