# AGENTS.md

Guidance for AI agents working in this repository.

## What this repository is

This is a zero-dependency, single-file WFM simulator for an Israeli call center.
The full app lives in `index.html` (about 8k lines). It is pure client-side
HTML + CSS + vanilla JS, no build step, no framework, no server.

Open `index.html` directly in a browser to run.

Core product areas:

- Forecast ingestion and forecasting models
- Roster/constraints ingestion (including Tikshuv multi-sheet workbooks)
- Weekly matrix and trends
- Workforce and Iron dashboard (כוח אדם וברזל)
- Demand-driven auto-scheduler
- Recruitment/training simulations

## Project layout

- `index.html`: entire app and business logic
- `AGENTS.md`: this file
- `README.md`: currently minimal
- `LICENSE`: MIT
- `סידור עבודה מושלם שירות שבוע 27 עדכני.xls`: real legacy workbook for validation

Companion docs (read the one matching your task before editing):

- `ARCHITECTURE.md`: runtime model, main state, rendering flow
- `INGESTION_SPEC.md`: supported input types and detection order
- `API_CONNECTORS.md`: opt-in Live API connectivity infrastructure (`window.WFM_CONNECTORS`), schemas for all 7 data inputs, custom adapters & secret isolation
- `TESTING.md`: automated checks (node unit tests + headless-browser scripts) and manual smoke steps
- `TROUBLESHOOTING.md`: known failure modes (stale localStorage, header errors)
- `DATA_PRIVACY.md`: local-processing guarantees
- `CONTRIBUTING.md`: constraints and branching
- `DESGIN.md` (sic): product design principles — the bar (rules 1–35), personas + the week's journey, design tokens
- `HOLIDAY_FORECAST_SPEC.md`: the plan for holiday forecasting (Hanukkah factor, eves, the week after) — the bar, evidence, `holGate`, tests
- `CHANGELOG.md`: unreleased changes log — update it with your change
- `DESIGN_UPGRADE_PLAN.md`: the phased design-upgrade plan (measured baseline, tokens, Home status, salience) — read before a design phase

## Non-negotiable rules

- Meet the owner's bar in `DESGIN.md` → "The bar every change must clear" (rules 1–44): low cognitive load,
  power features one click deep, follow the user's journey, one applicative design, fewest clicks,
  value with minimum friction, **silence when all is well** (no notice that makes a healthy state
  feel broken; a notice only when the user can act, knows how, one click away), root cause over warnings,
  every secondary area folds, **design from where the user stands in the journey and in time** (history in
  the file · the gap to today · the future — every number says which), **words last** (visual first; weigh
  every word; titles are the user's question), **the hours ladder** (rule 23: committed hours → paid → gross login →
  net login; productivity / no-shows always name their time, the same base on both sides, sums not averages of
  percents, never a circular base; the ⏱ header chip says the login in use on every page), **recurring data is read,
  not loaded** (rule 24: a folder per kind), **no dead click** (rule 25), **quiet normal, loud abnormal** (rule 26:
  color only for what is off, never alone, nothing moves unless it asks for a click), **readable by everyone** (rule 27:
  text ≥ 4.5:1 incl. faded rows; text colors are tokens — `--muted`, `--link`; `--sky` is a fill, never text; a new
  color goes in DESGIN's token table first), **keyboard + hand** (rule 28: global `:focus-visible`, reduced motion, a
  disabled control stays and says why), **numbers like instruments** (rule 29: tabular digits, "—" + why, never NaN),
  **about four things at a time** (rule 30: ≤ 4 KPI tiles, one filled button per card), **L1–L4 depth + click
  budget** (rule 31), **before → after, then ↶ instead of "are you sure?"** (rule 32), **fast** (rule 33), **a user story
  first** (rule 34: persona from DESGIN's table + Given/When/Then), **measured** (rule 35: `tests/browser/design-rules.js`
  passes before a merge), **single source of numerical truth** (rule 36), **zero-click executive brief** (rule 37),
  **zero-touch inference** (rule 38), **truth tables & idempotency** (rule 39), **bounded caches & measured speed**
  (rule 40), **browser storage budget (~5.2M `localStorage` ceiling — compact `daysPack` v2, zero persisted caches,
  layered keys so a big history file NEVER wipes sidur/iron/settings)** (rule 41), and **active connection visibility
  (every live folder/API connection shows a calm `.connPill` indicator in-place and is centralized in Settings
  `#setConnCard`, never running invisibly in the background)** (rule 42), and **additive hover (hovering an interactive
  button, toggle or chip NEVER erases/fades its active navy border — one unified border+tint+shadow hover grammar
  app-wide, enforced by `tests/browser/design-rules.js`)** (rule 43), and **strictly Left-to-Right charts (every SVG,
  bar chart, gauge, timeline, Gantt, and canvas plot flows strictly LTR even in Hebrew RTL — enforced by
  `tests/browser/design-rules.js`)** (rule 44).
- Keep the project single-file and offline-capable. Do not add dependencies.
- Never send user data to external services. Parsing and analytics remain in-browser.
- Maintain bilingual behavior. Any new user-facing string must be added to both EN and HE in `I18N` and wired via `data-i18n`/`t()`.
- Preserve local coding style (compact, terse, direct). Avoid broad reformatting.

## Architecture map

Key areas in `index.html`:

- UI pages and controls are in the HTML body sections near the top.
- Internationalization dictionary is in `const I18N` with `setLang()` and `t()`.
- State-driven rendering uses one central `state` object and page renderers.
- Queue math is Erlang A/C based (`evalInterval`, `requiredAgents`, etc.).
- Data ingestion is universal and auto-detecting (`bytesToGrid` -> `ingestRows`).
- Persistence is via localStorage:
  - `wfmSimWorkspace` for settings/policies/sims
  - `wfmSimData` for uploaded dataset and derived structures

## Ingestion pipeline (most sensitive area)

The app implements file parsing itself (no SheetJS).

Primary path:

1. `ingestFile(file, hint)`
2. `bytesToGrid(buf)` detects file type and returns grid/json/multi-sheet
3. `ingestRows(res, hint)` classifies and routes
4. Build functions populate state and trigger renders

Important functions:

- `xlsxToGrid(buf)`: ZIP/XML parser, all sheets
- `xlsToGrid(buf)`: BIFF8/CFB legacy `.xls` parser, visible sheets preferred
- `htmlToGrid`, `csvToGrid`: disguised HTML/CSV/TSV support
- `findHeader` + `SYN` + `matchHeader`: fuzzy EN/HE header mapping
- `buildForecastGrid`: robust forecast ingestion and normalization
- `buildRosterGrid`: long-format roster/constraints ingestion
- `parseMatrixRoster`: day x interval matrix roster ingestion
- `parseTikshuvWorkbook`: fuzzy pairing of Iron + roster sheets in one workbook
- `applyDataWeek`: updates active week from ingested roster dates

Tikshuv workbook support is explicit:

- Iron-like sheet is detected by `/ברזל|iron|בסיס/i`
- Roster-like sheet is detected by `/סידור|roster|actual/i`
- Extras are extracted for workforce analytics via `walkRosterExtras`

Real Tikshuv workbook shape (the `.xls` in the repo root): legacy multi-sheet
BIFF8, ~23 sheets, several hidden (`ADMIN` is first and empty). The two sheets
that matter are long-format with header row 0:

| Col | Header      | Meaning                        |
|-----|-------------|--------------------------------|
| A   | מוקד        | site                           |
| B   | כניסה       | start (Excel day-fraction)     |
| C   | יציאה       | end (Excel day-fraction)       |
| D   | תאריך       | date (Excel serial)            |
| E   | יום         | day (Hebrew letter א–ו)        |
| F   | שם הנציג/ה  | rep name                       |
| J   | מנהל צוות   | team                           |
| N   | מיומנות     | skill                          |

Note: in the week-27 export, columns A/J/N are empty in every data row, so the
workforce filter lists legitimately show only "(all)" for this file.

## Workforce and scheduler data flow

- Skills are ONE list app-wide: the 🎧 answering skills (`settings.answerSkills` → `state.capSkills`
  = `state.schedSkills`), one menu builder `renderScopeMenu` for every 🎧 button (matrix, recruit,
  scheduler, Workforce `renderWfScope`) + Settings chips. `wfPass` applies it on the Workforce page
  (untagged reps always count). Never add a second skill filter.
- Workforce team/site filters are populated from both roster metadata and Iron data:
  - `wfFilterValues`
  - `populateWfFilters`
- Workforce KPIs and visuals (iron = in the sidur + on leave + can come back):
  - `computeWorkforce` (KPI ① in the sidur ÷ iron, ② on leave + who/why in `#wfKpiLeakS`)
  - `ironGap()` = who is below their iron (page filters + day): `rec` = hours that can come back (no leave behind
    them), `abs` = explained by leave. KPI ③ `#wfKpiRec` (click → the card) and the "Below their iron" card both
    read it — one number. Hours print through `hU(v)` ("8.5h" / "8.5 ש׳").
  - `renderTreemap` (tile % = share of the IRON, like KPI ①; folds, `#treeSum`)
  - `renderIronDays` (iron vs sidur by day, people; folds)
  - `renderImpactMatrix` (folds; `#impSum` = the day leave hurts most) + `renderHeadroom` (+k can be off · −k missing)
  - `renderValidation`
  - 🔍 `renderIronChanges` ("What changed in the iron?", `#wfIronChg`, silent when nothing did): `settings.ironHist` =
    one snapshot per WEEK of the file's sidur (`recordIronHist(sidurWeek())` in `parseTikshuvWorkbook`; `state.iron.wk`;
    the latest file of a week replaces it, week order, a week equal to the one before keeps nothing, last 12 changes) —
    alternating this/next week's files never flips it. `ironChanges()` = the loaded iron's week vs the week before, per rep and day: down / up / del / add / move / new / gone.
    Multi-select kind chips, a key, groups per team manager with a trend line of its iron hours (`spark`), and a
    `tlMsg` per manager; before ← after reads in the page's direction. Test: `tests/unit/iron-history.test.js`.
  - `renderInternalRoster` ("Below their iron — who and why": reasons from the sidur; multi-select reason chips
    `state._rrWhy` (a Set); a legend for the bar + day colors; "Copy list" = one `tlMsg` per team, each rep then a line
    per day with what can be added and why — only the chosen reasons' days when chips are on)
  - `renderHeadroom`: a rep with an EMPTY cell that day (sidur still being filled) counts at their iron hours; Friday
    only if due by the rotation (`friW`=1). Typed statuses / leave = not coming.
- Friday rotation (each rep works every other Friday; `settings.friEvery`): every iron total reads
  Friday through `friW` → `ironDayH`/`ironWeekH` (worked last Friday → 0, didn't → 1, unknown → ½).
  The Friday memory `settings.friHist` (names only, last 12 Fridays) is filled by `recordFriHist`
  on each sidur upload, or by `ingestFriOnly` (last week's file, Friday only). `renderFriday`
  draws every `.friCard` (Auto-Scheduler under step ① with `schWeek()`; inside the Iron validation
  card with `wfWeek()`). `repLeft` = the sidur says resigned / left / not active.
- Scheduler:
  - Mode 1 `optimizeSidur` (move-only: slides existing shifts ±2h) and Mode 2
    `generateIronBaseline` (greedy build from the iron base); toggle via `applySchedMode`
  - `schedulerCore` is legacy — no longer called by the app, only by
    `tests/unit/scheduler.test.js` (the live engines have no unit tests yet)
  - `runScheduler` and `renderSchedulerResults`; the banner `schDoneMsg(out,gen)` and the KPI read `weekShortage`
    (`explainDay` rounds each half hour to whole reps, like the Uncovered-Demand grid) — one shortage number.
  - Messages to team managers: `tlMsg(team,purpose,lines)` — the one shape (hi · purpose · "• rep — …" · thanks)
    for scheduler changes, extension requests, iron validation and the Friday lists.
  - Constraints (both modes) via `parseConstraintsGrid`: long format, or the managers' grid (`parseConMatrix`,
    `conCell`: a cell = when the rep CAN work; the template comes filled with the iron shift — unchanged = nothing,
    emptied = can't, `xlsxBytes({protect})` locks all but the "ed" cells). `conMerge` = a file replaces only its own reps. `conTemplate` =
    the plain grid; `conPerRep` (settings.conPerRep, 2) + `conPlan` (each team's week by day room) → `renderConSum`
    speaks only when over. Enforced: `conMerge` keeps a rep's first X changed days (`state._conCut` = the rest); the
    file refuses a change beyond X (data validation vs hidden locked originals J:O) and paints a row over X red.
  - Split shifts: the iron day keeps every part (`w.parts`, `ironParts(w)`; `w.s`/`w.e` = the first, `w.h` = all).
    Capacity, breaks, the template and Mode 2 read the parts; Mode 2 keeps a split at its iron hours (`fixedParts`). Mode 2 honours windows (`segsOf` / `fitWin` in `generateIronBaseline`).
  - "⚙ Before running" (`#schPrep`): the Friday card `#wfFriCard` (data-wk="sch") is a REQUIRED part only in Mode 2
    while last Friday is unknown; "every Friday" leaves its switch. Only "Required" is tagged.

## Forecast extras

- ↩ The days after a lost day keep teaching WITHOUT their comeback calls: `state.cuAmt` (ds → calls, min(model, the day's rise
  over normal); computed with ↩ off too, applied only on) — `catchUpAt` of a past day returns it; `cuLearnNote()` = the switch's hover line.
- ↩ Catch-up layer: learned in `rebuildLearningSeries` (`state.cuParam` {c,q}, `state.cuEvents`, `state.cuDays`
  kept out of learning) → `catchUpAt(ds,force)` added in `forecastDay` and taken out in `fastState`; `cuInfo` /
  `cuToggle` drive ONE switch `.cuBtn` (`syncCu(page,dates)`, matrix + Date Trends, before the lens; ALWAYS shown when forecast days are on screen — the hover says what it does + the numbers while
  returning calls touch the days on screen) + a "↩ +n" mark on each affected Trends day (no sentence line; `#trCu` stays hidden); `state.cuCheck` (error without/with on past lost days) + the switch
  live in the backtest window. `settings.cuOn` (on unless false). 0 on a regular week.
- `settings.volCal` is retired (forced to 1 on load; no UI) — the fast lane owns level corrections.
- 📈 Fast lane for sudden demand changes: `fastState` (memoized on `_serVer` + settings) /
  `fastFor` inside `forecastDay`; `preDaily` = the daily model on history before the window;
  `domFactorPre` = billing calendar learned before the window. UI: only during a real shift —
  `.wkFast` inside the matrix week pill, `#trFast` in Date Trends; panel `openFast` (⚙ folded).
- 📣 Planned demand events LEARN (`openEvents(ds)`, Settings `#evBtn`): an event KIND (`settings.evKinds` {id,name,size,len,
  learned}) + its dates (`demandEvents` {id,kind,start}; the old exact form {name,start,days,total,shape} = calls, kept).
  `evKindFx(k)` = the wave: each past date + the next working days vs `evUsual` (same weekday ±5 weeks, median, billing
  day) → median rise per day, stops < 3%; no past date → `k.learned` (survives a new file), else `evGuess(size,len)`.
  `evMap()` → {extra, pct, names}; `forecastDay` adds extra + pct × the day's level; the fast lane expects it too.
  `evSurges()` = 📣? the first day of an unexplained rise (last 4 months, ≥ 15% and 4 typical wobbles; no holiday /
  event / ↩ / `settings.evDismiss`) → `evAskTag` in the matrix header + Trends date cell, rows on top of the window
  (one click = a kind / new / "nothing special"). Words stay plain ("+n calls on the day · lasts d days") — no math
  in the UI. Ids via `evNewId()`. Test: `tests/browser/demand-events.js`.
- ⏱ Matrix hover on a :30 cell = also the round hour's calls (`mxHour`, both halves; `cu.last`).
- Your own holidays: `settings.customHol` → `applyCustomHol` (wins over the Hebrew calendar,
  works with it off) and `customHolOn` (names); edited in the holidays table (`renderCustomHol`).
- Date Trends charts: `renderTrendDash` + `trRelTile`, fed by the same rows as the table.
- 📤 Monthly summary (`openShare` → `#shPanel`, title key `shWinT`): `shareMonths` → `shareInsights` (ONLY what the table
  can't show — today the courses joining ahead; never a sentence that restates a row) → `shareCanvas` (no status column:
  forecast rows lighter under a dashed line, the mixed month "*", the target bar; every canvas string through `cvDir`) +
  `shareText` (WhatsApp: *title*, 🟢🟡🔴 per month). `shareSub()` = the line under the title: target · the login (ONCE —
  column names never carry it) · measured through. Default columns vol / occ / prod (dm = optional; the bar says on target).
  Buttons: copy image (primary; falls back to a PNG download) · copy as text. Test: `tests/browser/share-summary.js`.
- 📅 `renderSidurChip()` (in `renderAll`): the header chip `#sidurChip` = `sidurWeek()` (the loaded sidur's first date)
  + where it stands vs today's week; the ONE place every page shows which sidur is loaded. Click → Home.
- 📈 Forecast-day productivity in `trendDayStat`: answered = Σ vol × the matrix's AR, capped at net hours × 3600 ×
  `occMaxHist()` ÷ AHT; net hours = scheduled (capacity) × `prodBacktest().rho` (else × availability). The carry /
  ratio pick below no longer drives forecast days (only ρ is used).
- 🧪 `prodBacktest()`: the forecast's NET (login) hours, two ways tested on the file's past (each day predicted only
  from the days before it): "carry" (last 4 same weekdays) vs "ratio" (scheduled hours × login÷scheduled of the 8 weeks
  before). The lower error wins and `trendDayStat` uses it on forecast days; the productivity / net-hours header hover
  says which and why. Net hours now show on forecast days too (projected). Test: `tests/unit/productivity.test.js`.
- 🤖 The model per HORIZON: `HZ` = [[1],[2,3,4],[6,9,13]] weeks from the data's last week, `hzOf(h)`;
  `rankModels(kind,b)` = bucket b's ranking by `backtestModel(kind,mid,h)` (volume = the weekday DAILY TOTALS,
  Σ|F−A|÷ΣA; AHT / MPT per half hour weighted by calls; memo per kind in `state._rkC`), `hzBest(kind)` = the winner
  per bucket (needs `HZ_MIN` = 12 tests, else inherits / null), `modelFor(kind,h)` = what `ForecastEngines` calls
  (hand-picked → that model at every horizon). `settings.model*` holds the next-week winner; when the horizons differ
  the 🤖 option reads "by how far ahead" and `.mdlHz` under each list names the model per horizon (`populateModelSelects`).
  Never add a control for this. Added volume models: `theta`, `sqrtses`, `comb`, `mixed` (cross-weekday shared
  causal level), `ens3` (adaptive top-3 blend), `seasonal` (2-harmonic annual Fourier + trend, gated `h ≥ 3` & `n ≥ 52`),
  `prophet2` (`enhancedProphet`: log-scale continuous `K=2..8` sparse-IRLS changepoints + Huber + joint annual Fourier +
  `φ=0.85` damping); added AHT model: `volcoup` (`ahtVolCoup`, causal volume-coupled hierarchical AHT). New models are
  ADDED to the registry — never change an existing one. Tests: `tests/browser/forecast-horizons.js`,
  `tests/unit/academic-models.test.js`.
- 🌙 Localized minor Israeli & Islamic working days (`extCalTag` / `extAt` / `calExtFactor`): Purim, Shushan Purim,
  Tisha B'Av, Lag BaOmer, Sep 1, Eid al-Fitr (3d), Eid al-Adha (4d) — strictly data-learned with Empirical Bayes shrinkage
  (`n ≥ 2`, `|f − 1| ≥ 4%`, gated by `autoHolidays !== false`). Follows the Hanukkah zero-ripple rule: applied on forecast
  days & fast-lane expectations only (never divided out of `state.series`, and inactive on `holidayDates` & `preDates` so
  run-up days never double-dip). Weekday Chol HaMoed intraday shape blends 65% historical CHM + 35% regular weekday when
  `≥ 4` past CHM days exist. Short histories (`o.length < 8` in `calcDom`) apply smooth EB shrinkage to quiet days while
  preserving genuine billing peaks; multi-year files (`≥ 8` obs/day) use the exact median untouched. Friday billing days
  (`domFactorFri` / `domFactorAt`) activate only when ≥ 3 clean Fridays diverge ≥ 15% from pooled `dom[d]` (zero-ripple:
  forecast & fast-lane only, never perturbs `state.series`).
- 🔍 Forecast Explainability (`openFcExplain(ds)` / `fcExplainData` / `fcExplainText`): 1-click breakdown from Matrix
  daily forecast totals, Date Trends hover `🔍` / `#cellEditor` `#ceWhyBtn`, and Analyst Mode `anTag` — shows sanity
  verdict, active-driver waterfall, real comparable dates from `state.days`, model accuracy, and 1-click manager brief copy.
  API connectors UI (`#apiPanel`) is consolidated strictly in Settings (`#setApiBtn`); zero scattered buttons on daily pages.
- 📄 Recruitment Actuals & Executive Report (`#rcRepMenu`, `repScen`, `rcReportHtml`, `openHcInlineEdit`):
  - Export menu includes scenario checkboxes (`settings.repScen`: `base` / `imp` — baseline-only, improved-only, or both),
    honored consistently across `kpi`, `mon`, `plan`, `wi`, `out`, `gantt`, and header `basis`.
  - Course list `listOf` never prints `"?"` (uses `"—"` + quiet footnote only when a started course has blank `count`,
    flagged by `#rcValid`). `data-k="count"` is editable on ALL courses (past, active, AND upcoming, including `0`);
    `normCourse` preserves `c.count >= 0`.
  - Inline `#kpiHc` / `#kpiHcEdit` lets users type actual current headcount directly on Recruitment (2-way synced with
    Settings `hcOverride` + 1-click `↺` restore to file); `recruitPlan`, `scopeHc`, `hirePlanRaw`, `wiWeekIvs`, and
    `lensScaleRaw` honor `hcOverride` via `hcMul = hc / fileHc` so `N` stays invariant and `Gap` + AR reconcile across every page.
- 📋 `profTsv(g)` (g = 30 | 60) = the split in use as Excel takes it; the two `#profCopy` chips above the 📊 table copy it.
- 🕰 The 📊 window's "over time" view (`renderProfTime`): `profHist()` = every history day's split vs "a usual day" (the
  plain average of that weekday's ordinary days — NOT the forecast's split, so a drift shows), with `dev` per half
  hour, `am` (points moved before 12:00), `odd` (share of calls at other hours) and `ev` = `profEvt(ds)` (holiday /
  auto-flagged / planned event / marked by the user); `profCols()` = weeks | days (`state._profG`); the chosen column
  = `state._profSel`. Ways in: `#profBtn` (a real button; `.pulse` = askPulse until `settings.profSeen`) and `#mxProf`
  in the matrix ⋯. `profNext()` = toward next week (the split in use vs a usual day → calls a day and reps in the 2-hour
  block that gains / loses most; next week's holidays matched to their kind's past effect), `profPatterns()` = what
  repeats (holiday kinds · after a closed day · billing peaks · busy days · weekdays; ≥ 2 days, ≥ 1 point),
  `profFacts()` = the lead lines, `profInsText()` = the same as text. Drag = zoom (`state._profZ`, ✕ `#profZoomX`);
  a selection is a date or "p:<pattern>". `fmAdvSumUpd()` = the fold's one-line value (`#fmAdvSum`).
  Test: `tests/browser/intraday-history.js`.
- 🔬 Analyst mode (the owner's lens, never a user's): a double-click on the app's name (`.brand`), Ctrl+Alt+A or `#analyst`
  (Ctrl+Shift+A is the browser's tab search — never arrives); `localStorage.wfmAnalyst`, not a setting (never travels with the
  team file). READ ONLY — no forecast number changes. `anTag(ds)` beside each day (matrix daily row `.anBlk`, Trends date cell):
  a forecast day = WAPE + bias of the volume model in use at that horizon (`anMdl` = `modelFor` × `rankModels`), its hover = the
  model + how the day was built (`state._why`, written by `forecastDay`: model × billing × 🕎 → 📈 + 📣 + ↩); a measured day =
  the file's own forecast (`rec.fcFile` ← the "חיזוי נכנסות" column, `map.fcFile`) vs what came. `anWeekTag` under "Daily" = the
  week's model. `#anChip` 🔬 → `anPanel`: calls + handle time per horizon (model · WAPE · bias · tested · best other), the
  day's shape (`profBacktest`), the file's own forecast over 4 / 12 weeks vs the app next week.
- 🕎 Hanukkah = level `vac` (Kislev 25 → Tevet 2, Tevet 3 after a 29-day Kislev): a WORKING holiday. Its factor is learned only
  from past Hanukkahs in the file:
  - per day kind (`holKeys`: vac|F · vac|W · vac), against the same weekday ±5 weeks (`locBase` in `rebuildLearningSeries`);
  - shrunk toward `holidayFactor.chm` by the number of past Hanukkah years: (Y·f + f_chm) ÷ (Y + 1);
  - none in the file → 1 (the regular forecast).

  Hanukkah keeps teaching the regular series (`isFactored` excludes vac). `holOdd(ds)` (vac is not odd) is used by
  `evUsual` / `evSurges` / the no-shows. `holFactorAt(ds)` = THE factor a day multiplies by (forecastDay + the fast lane);
  eve / chm / closed read their level as before. The holidays table shows days in a row with the same name and level as
  ONE row. `state.holidayFactorN` = past days per group. Test: `tests/unit/holidays-hanukkah.test.js`.
- 🕯 Eves: 29 Elul (Erev Rosh Hashana) + 14 Tishri (Erev Sukkot) are `eve` in `HEB_HOLIDAYS`; `holKeys` splits eve too
  (eve|F · eve|W · eve); `eve|F` with < 2 past Friday eves = 1 (a regular Friday).
- 🕯 The run-up (`rebuildLearningSeries`, after the holiday factors): stretches = holiday days ≤ 8 apart; a kind (`pes` /
  `tis`, by `holidayName`) whose EVERY past run-up (14 days before, working days, ÷ the weekday 5–8 weeks earlier) ran
  under 97% (≥ 2 years) gets `state.preFactor[k]` (median). `state.preDates` = run-up days → kind, `state.preHol` = the
  stretch's own holiday days → kind. `preAt(ds)` = a run-up day's share (they teach the series ÷ it; `holFactorAt` × it
  for a regular day); `preAt(ds,1)` = the season of a holiday day: `holFactorAt` = F × it, and `forecastDay` builds such a
  day from the series with its run-up put back (`learnDates` × `preAt`) × F — the holiday keeps the level the season left.
  Bench: `tests/browser/rolling-bench.js <file> <build.html…>` (regular · holiday · run-up · after; a progress bar).
- 📏 Holidays: `node tests/browser/holiday-bench.js <history file> [other.html …]` (HB_APP · HB_ONLY · HB_LEADS · HB_FROM):
  cuts a real file before each holiday stretch and prints, per day, actual · each build · the file's own forecast column,
  plus WAPE and bias. The plan and the owner's proof bar: `HOLIDAY_FORECAST_SPEC.md`.
- 📏 Before claiming a forecast change is better, run `node tests/browser/forecast-bench.js` (this build vs git main,
  or vs any html given as an argument): 12 generated centers × 3 cut dates, scored on the weeks AFTER the cut.
- 🤖 `autoPickModels()` (after each forecast load): every volume / AHT / MPT model is ranked by `rankModels` (= the
  🧪 backtest window's ranking) and the best is used unless that list was picked by hand (`settings.modelUser[key]`,
  per list — `mUser(key)`; the old single `modelUserSet` only seeds it on load); the model lists start with
  "🤖 Automatic — <model>" (value "auto") to give the choice back.
- ↩ `state.rtParam` {p,q,r0,n,check,guard,known,X} (learned in `rebuildLearningSeries` next to the catch-up): the share
  of EXTRA abandoned calls (over the usual rate r0) that call again and how they split over the next 2 working days;
  shrunk toward 40% · ¾+¼; worse on the past → `guard` (p=0). `settings.retryKnown` (optional field in Settings) =
  a known p. `retryAt(ds)` adds it in `forecastDay` (history days too, for the split bar) under the same ↩ switch as
  `catchUpAt`; the fast lane takes it out before measuring its level and no longer adds callbacks itself (the
  manual `retryShare` slider is gone). Trends: `trRet` → the volume bar's hatched "returning" layer + its key + hover.
  Next stage (not built): the loop — forecast abandonment → returns on the following forecast days.
- ✎ A day the file doesn't hold yet: `settings.arNote` {ds: answer %} typed in the matrix header (`.arNote`, only maxDate <
  ds ≤ today, last 3 days, ↩ on). `arNoteX(ds)` = its extra abandons (over `rtParam.r0`, else 1 − target) on that day's
  forecast calls; `retryAt` adds them to the next two working days at `arNoteP()` (learned p / q, else Settings' known
  rate, else 40% · ¾ + ¼); `retCause` marks the typed day. Test: `tests/browser/ar-note.js`.
- 📊 The 📊 window = opening hours only (`profOpenTm`, `TIMES`); shown shares scale to 100% (`profOpenK`); pins are stored
  on the split's own scale. 📄 The report's month table is drawn again with the What-If scenario (`dayScen`, `hcR`).
- ↩ the CAUSE: `retCause(ds)` = what a past day sends back (a lost day's `g.lost×c` + its extra abandons `X×p`, ≥3% of the
  day). Marked with a blue ▲ (`.retCauseMk` in the Trends volume + answer-rate charts, `.retCauseTag` in the Trends date
  cell and the matrix daily row); the effect = hatched blue: the charts' layer (`trRet`) and ONE tag `retPill(ds,n)`
  ("↩ +n", hatched) in the Trends date cell and the matrix daily row — history days too (the day after an outage).
  `retShown(ds,vol)` = the same rule as the cause (≥3% of the day or 20 calls), else 0 — no trace marks. `retSrc(ds)` =
  the day that sent them (the tag's hover). The matrix key `#mxRetLeg` shows only with its marks.
- 📊 `profBacktest()` (memoized on `_serVer`): the interval-profile windows (8w adaptive · 12w) tested on the last 8
  learning days per weekday, each spread from the days before it (`profileShares(di,mode,cut)`); error = % of the
  day's calls in the wrong half hour. `profMode()` = the window in use: the lower error unless `settings.profUserSet`
  (`profileMode` "auto" | "adaptive" | "w12"). Shown in the 📊 panel (`#profTest`), the 🧪 window and the list's hover.
- Settings › Forecasting models (`.fmCard`): a row with a list stacks (name above, the list full width); the 🤖 option
  shows the model's short name (the full one on hover).
- Settings › Forecasting models: one list of switches (holidays · war/outage · 📈 fast lane · ↩ returning calls
  `#setCuOn` = the same `settings.cuOn` as every `.cuBtn`, synced both ways via `cuToggle` → `syncCleanUI`) + the
  optional `#setRetryKnown` under it; the models fold (the patience row only when the file has MPT data). The 🧪
  window ("How accurate is the forecast?") = results in plain words via `rankModels`, the model in use first, the rest
  folded — no switch inside.
- Date Trends table: the TSF column = Settings' window (`metricTsfDyn`, the matrix's TSF; `mLab` in the charts);
  TSF 60 stays as a labeled benchmark (hidden when the window is 60). Only the primary metric's column is tinted;
  the last column is the target bar (`goalCell`: 0–100% fill, navy tick at the target, "−x%" or ✓).

## ⏱ No-shows by hour (the hours ladder in the math)

- no-shows = 1 − net login ÷ COMMITTED hours (scheduled + courses that answer), per clock hour, from sums. Login = the
  history file (`rec.login` net; `rec.loginG` gross when the file has both — `findHeader` keeps them apart; several
  calls columns → the measured one, not "חיזוי נכנסות"). Committed hours = their own file (`commitHeader` /
  `ingestCommit`: date · hour · total hours, no calls column; half-hour rows add up; a later file replaces only its
  hours) → `state.commit` ("ds|HH:00" → hours), own storage key `wfmSimCommit`. Detected before every other kind
  (also on the Recruitment page — the sheet has a "courses" column).
- `absOn()` (commit + ≥ 3 measured days) → `absAt(ds,tm)`: history = what happened · forecast = `absDay`: the day's
  LEVEL = the no-shows model (`Models.abs`, kind "abs": mix3 = 50/30/20 · fast = + `absShift` the last days' change,
  halved per week ahead · lastweek · ma4 · wavg4 · holt · custom) on `absSeries(di)` (the weekday's day-level %, week by
  week), picked by `rankModels("abs")` / `backtestModel` like every kind (`settings.modelAbs`, Settings `#setModelAbs`,
  the play window's "No-shows" tab); each hour = the level + its distance from the day in the last 3 same weekdays.
  `settings.absEdit` {"ds|HH:00": %} wins. null → Settings' flat %. An hour with login above its committed hours = no value.
- `absWhy()` = ok | hist | commit | login | overlap: the window always opens (matrix ⋯ `#mxAbs`, Settings `#setAbsBtn`
  "by hour…") and, without the data, says what is missing (`absOffA`–`D` in `#mCore`) + ONE filled `#absPick` (the
  committed hours; the history file when that is missing) · ⬇ `#absEx` · 📁 `#absFd` (→ `fdGuide`). NOSHOWS_INPUT_SPEC.md.
- ⏱ The ladder (`renderAbs`, no-shows tab, `.absLad`): per day committed hours (whole bar) vs login (navy, `.fc` lighter =
  forecast), hatched = no-shows; hours via `hU`, sums. No committed hours at all → one row "Xh reached net login — out of ?".
  Two inputs: `#absCmBtn` (committed hours, shown when healthy) · `#hrFileBtn` (text per tab: `hrFileAbs`) + the paste line
  (placeholder per tab: `hrPastePhAbs`).
- ✎ Pasted PAST days = real values: `settings.absObs` {"ds|HH:00": %} for days ≤ `absPastTo()` (yesterday); `absHist` adds
  them as `obs` days (each hour on `commitAt` when known, else 1) — a day the files measure wins; `absOn()` = ≥ 3 days of
  either (no longer needs the committed hours). `absAt` reads an `obs` day after `maxDate` too. `hrPaste` routes: files'
  day → skip (`hrPAllMeasured`), past → `absObs`, ahead → `absEdit`; `state._hrUndo.O` / `.C` (the committed hours before a
  load in the open window) for ↶; `state._obsVer` keys `absHist`. Test: `tests/browser/noshows-input.js`.
- ⏱ THE TIME BASE: a record keeps `loginN` (net) and `loginG` (gross); `rec.login` = the one in use, set only by
  `applyTimeBase()` (`timeBase()`, `settings.timeBase`; a file with only gross = gross). `TB_GROSS` + `TB_KEYS` make
  the labels that name the login follow it (`t`). Header chip `#baseChip` (`renderBaseChip`), `setTimeBase(b)`.
- ONE path into the math: `computeDay` / `trendDayStat` rows (`row.abs`, `row.eff`), `breakPlan` (`h.eff`), and
  `histEff` for `calibrateModel` + `computeSlotBias`. A history half hour's scheduled base = the committed hours (the
  file's own "scheduled" may be net of a forecast absence — circular). `settings.shrinkage` is never touched.
  `absMirror` (in `calibrateModel`): `settings.absence` follows `absLevel()` while on (the typed % waits in
  `absenceUser`). After a change: `absChanged()`.
- UI: matrix hover line `mxAbs`; the window `openAbs(wk)` ("How many don't come, by hour?": week grid, measured /
  forecast lighter / ✎ typed, ↺) from the matrix ⋯ `#mxAbs` and Settings `#setAbsBtn` (replaces the input while on);
  Home chip `fcX_commit`. Test: `tests/browser/hourly-absence.js`.
- ⏱ The ⏱ header chip (`#baseChip`) opens `openTb()` "Which hours are we counting?": `tbLadder(wk)` = Σ committed (`state.commit`),
  Σ `loginG`, Σ `loginN` of a file week; gaps named (tbGapCG / tbGapGN / tbGapCN); the rung in use marked; the net ⇄ gross
  `.tbSeg` → `setTimeBase`. "ברוטו" = gross LOGIN only — the hours to schedule are "committed" (thWork / repGross). Labels
  that name their login are in `TB_KEYS` (now also thUtil, shColOcc, shLine) — add a new one there. Test: hourly-absence.js.
- 📁 `#fdChip` (in `fdSync`): only while `FD.st[kind]` is err (✕ red) / perm / none (⚠ amber); perm → `fdAllow()` (one click
  allows all), else the guide; the guide rows show `FD.st` with a sign + "⟳ Check now" (`#fdCheck`). Test: folder-status.js.
- ✎ The user's own per-hour values, both kinds: `hrUser(K,ds,tm)` (K = "abs" | "unav"; `settings[K+"Edit"]` {"ds|HH:00": %}
  wins over `settings[K+"Tpl"]` {"di|HH:00": %} = every week). `unavAt` = unavailable time (history + forecast alike);
  `absAt` = measured on history (only with the committed hours), else typed / pasted, else the model. `hrAvail` = THE one
  way both reach the math (computeDay, trendDayStat, effShareAt, histEff). A partial table never moves Settings' %
  (it stays the value of the empty hours); `absMirror` follows only the MEASURED level. Window `openAbs(wk,K)` (tab
  `hrK`, `#hrKind`), `renderAbs`, `hrPaste` (parser `parseHourPaste(text,{dates,hours})` — pure, unit-tested; past
  no-shows are skipped), 📋 `#hrCopy` (TSV that pastes back), ↶ `state._hrUndo`. Tests: `tests/unit/hour-paste.test.js`,
  `tests/browser/hour-paste.js`.
- 💾 What was SAVED, per kind: `SRC` / `wfmSimSrc` ("path|modified" of the folder file the stored data came from) — written
  only when `saveData` / `saveCommit` succeed; a failed save removes the old copy (`srcSaved(kinds,false)`). `fdScan`
  reloads when the newest file ≠ seen OR ≠ saved, once per session (`FD.sess`); a file that failed to read
  (`ingestFail` → `FD.err`) is retried; `FD.st[kind]` = ok | perm | none | err (for a header status — not drawn yet).
  `ingestCommit`: a newer file replaces whole DAYS.
- 📁 A folder PER KIND (`FD.dirs`, `FD_KINDS` fc · commit · sidur · cons · courses; IndexedDB `wfmSim`/`kv`/"dir:<kind>"):
  Home `#fdRow` → `fdGuide()` "Where are your files saved?" — one line + one 📂 per kind (picker `id` per kind).
  `fdNewest(K)` = the newest file of that kind in its folder, 5 deep (`fdWalk`; told apart by content, `fdKindOf` /
  `fdIs`; no backups / lock files), loaded through the drop loaders (`fdLoad`, one at a time); `fdScan` on open · tab
  back · every 5 min, `settings.fdSeen` {kind: "path|modified"}; asked while busy → runs again. Permission asked on the
  first click when the browser wants it again.
- ✎ The user's inputs have their own save `wfmSimInputs` (`inputsSave` in `saveData`, `inputsLoad`): the forecast
  cells changed (`simDays` / `edits` / `cellOrig` — never saved before), bulk changes, exceptions, trainees, break
  adjustments. After a new history file only the days it doesn't hold come back (`afterForecastLoad`).
- 🎧 The answering skills' first default = line 1 + clinics (`/קו\s*1|מרפא|clinic/`), then the user's choice is kept.
- 💾 Team card (Settings `#teamCard`, `teamSync`): words = "this computer" vs "the team" only. `teamApply` = a THREE-WAY merge
  (base `wfmTeamBase` = the team settings last taken): a newer file updates only keys the person never changed; `teamDiff` =
  the TEAM file's keys that differ (labels `TEAM_LBL`, personal keys `TEAM_SKIP` never travel), `#teamTake` + ↶, `teamSave`
  writes into the app folder picked once (`dir:app` in IndexedDB, checked to hold index.html). Courses are read by ONE
  function `crsLoad` (browser and team file alike). Test: `tests/browser/team-settings.js`.
- ⏸ Unavailable time has its own folder kind (`FD_KINDS` "unav", `fdIs`: anything in its folder that isn't another kind) →
  `hrFile(file,K)` (first sheet → `hrPaste(text,K,file)`; a file REPLACES the table / its days, a paste adds).
- 💾 The team's settings file `wfm-config.js` NEXT TO index.html (`<script src>` before the app script →
  `window.WFM_TEAM` {app, v, at, settings, policy, cohorts}): `teamApply` in `loadState` — a browser with nothing saved
  starts from it; a newer `at` is taken once (`localStorage.wfmTeamAt`); afterwards each person's own changes stay.
  Written by Settings "💾 Save these settings for the team" (`teamSave`: save picker, else a download); never
  `fdSeen`. `navigator.storage.persist()` on open. The launcher `פתיחת הסימולטור.cmd` (ASCII, CRLF) opens index.html
  next to it in Chrome → Edge → the default browser — the same browser = the same saved settings (each browser keeps
  its own; a `.url` shortcut always opens the default one). Test: `tests/browser/team-settings.js`.

## Forecast-week capacity (matrix + Date Trends)

- `capacityFor` order: optimized preview → what-if cell → sidur (dated, then weekly template) →
  for a forecast date with an iron: `ironCapAt` (today's team) × `lensScale` → else the file's
  history `rec.agents` (scaled by `lensScale` inside `forecastDay`).
- `lensFrom()` = the projection's day 0: today, or the first forecast day when the file ends before today.
- 🧭 The page toolbar (`.toolbar.tbBar`, matrix + Date Trends) = three `.tbZone`s (DESGIN rule 22); `.tbEnd` = the shared end
  zone (↩ `.cuBtn` · `.lensBtn` · … · `.moreBtn` ⋯). A switch = `<span class="swI">icon</span><span class="swL">name</span>`; an
  `@container` rule hides `.swL` on a narrow row (its hover starts with the name). `edChip(id,n,show,tip)` = the "✎ n"
  edits chip (`#mxEdits`, `#trEdits`). Holidays mode: `setExcMode` (on from ⋯ `#excModeOn`, the row's `#excModeBtn` = off).
  The week list: `wkOptTxt` ("Week 27 · 05-Jul", an LTR embedding — a <select> drops isolates) in `<optgroup>`s per
  time zone (wkGrpAct / wkGrpFc / wkGrpOut). `.splitbtn[hidden]` must stay display:none.
- `settings.capLens`: "today" (default) | "real" — the single `.lensBtn` switch, rendered by
  `syncLens` on both pages, ALWAYS shown in the same place (it acts on forecast days without a sidur — its hover says so).
- 🎓 `traineeAt(ds,di,tm)` from `state.trainees[Sunday]` ({n,s,e,days,pct}, saved with the data) is
  added in `computeDay` and `trendDayStat` only — never in the scheduler or the What-If.

## Recruitment & training

- Courses (`state.cohorts`, persisted with the workspace) live in ONE editable table
  (`renderCohortTable`); `addCourses` replaces a course with the same name + start.
- `hirePlan().cut` / `cutTotal` = what recruiting can let go when there's room to spare (latest course first, never below
  its reps, only courses graduating inside the plan's months) — separate from `add` / `total`.
- A course = {name, site, count?, start, duration, yield, req?}: `count` = reps who came on day one (a course that
  hasn't opened has none — `normCourse` moves a number there to `req`, the table locks the cell), `req` = the
  recruiting target ("דרישת גיוס"; empty = `siteMax(site)`). Every number reads `crsReps(c)` (started → count; ahead →
  max(count, req); neither → class size) — never `c.count` directly. The plan's apply raises `req`. `K.req` in
  `parseCoursesGrid` is picked before the reps (its header also says "גיוס").
- `parseCoursesGrid(grid, defaults)` returns the courses (any layout; carried-down hire rate /
  length; `courseDefaults()` = the remembered "hire % for new courses"). Files dropped anywhere on
  the page go to `ingestCourseFile`, which hands a forecast / sidur (by `findHeader` + `classifyGrid`, or iron /
  sidur sheet names) to `ingestFile`. `crsTemplateRows` = the template + the drop box's mini table.
- `scopeHc()` = today's reps in the 🎧 skills (+ the course filter) — the plan, the What-If, the lens and the report
  start from it. `normCourse(c)` runs in `cohortsChanged` and on load (no empty fields reach the math).
  `whatIfCurve(wi,extra)` (extra = planned courses); `shadowPrices(full)` (levers incl. `availPts`).
- `hirePlan(sc)`: `sc` = `wiScenario()` (the What-If levers, null at 0) — AHT × (1−cut), shrinkage / absence / attrition
  cut; memoized per scenario. `histProductivity()` → `mo.Np` (the productivity check in a month's numbers).
- `hirePlan()` key = `siteRules()` (not the raw setting) — else every first open computed it twice; `hirePlanRaw` reads
  each forecast day once per data key (`state._hpDays`, shared by the lever checks); `warmPlan()` (renderAll) computes it
  when idle. A row's `reqEff` is 0, never undefined, for a half hour with no calls.
- `hirePlan()` is memoized (`state._hpC`, keyed on courses + settings + `_crsVer`) → `hirePlanRaw`; `lensScale` per
  date (`state._lensC`). `cohortsChanged` bumps `state._crsVer`. Lanes: `settings.siteRules` ([[location…]…], chip rows) → `siteLane`;
  `courseOverlaps()` marks rows. 📄 `rcReportHtml` / `rcReport(fmt)`, sections `settings.repSec` (`REP_SECS`).
  `rcReport` always builds with the "realistic" lens (attrition + courses), then restores the screen's lens.
  On paper: `d5` = dd/mm (no year, no direction marks); portrait A4 36pt (`WordSection1`); the Gantt's course cell =
  `.n1` name · `.n2` location · people · `.n2` range + `.sth` historical / `.stn` active now; the Gantt is last, on its
  own page, followed by the course list (inline styles — Word drops most selectors): `listOf(P)` = target as
  entered · P's addition (own column) · reps (0 = not recruited yet) · gap = target + addition − reps, P's new courses as
  "recommended" rows, one total row (each column summed); drawn for `hirePlan()` and, with a
  scenario, again for `hirePlan(wiScenario())`. `levHtml(w)` = the levers in plain numbers ("5:00 → 4:39 (−7%)"). The What-If sliders persist in `settings.wiSliders` (`whatIfSyncSliders`
  restores, `whatIfSaveSliders` on change, ↺ clears). `sg(v)` = an isolate (never a bare span) so `wordMarks` makes it
  RLM + LTR span + RLM. A Word header with an arrow between Hebrew words: LRE…PDF + LRM by the arrow, short enough
  never to wrap (Word ignores nowrap in a header). Word: every cell gets `dir="rtl"`
  in Hebrew (Word reads cells LTR otherwise) and `wordMarks` turns isolates into RLM + LTR span + RLM. Verify a Word
  change in Word itself (COM: Documents.Open → SaveAs2 PDF; Range.Information(5) = a character's x) — the browser lies
  about it (test: `tests/browser/report-format.js`). The Gantt
  fills each week cell by days (start day → last day), a gradient in print, the whole cell in Word.
- `hirePlan` / `renderHirePlan` ("are your courses enough?") implement `RECRUIT_PLAN_SPEC.md` —
  read it before touching them. Course calendar: `courseDayOK` + `cohortFloorDate` (working days,
  closed holidays push; cached by `state._holVer`, bumped in `holChanged`). Locations: `SITES`,
  `courseSite`, `siteMax`, `siteLen`. The Trajectory decision line reads `hirePlan` — keep one source.
- Courses move forecast-day capacity via `hcScale` in `forecastDay` (only for dates after today).
- Undo: `crsSnap(msg)` / `state._crsUndo` ({prev, msg}) before a file drop, a ✕ or the plan's apply; the bar
  `#crsUndo` (in `renderCohortTable`); any other edit clears it (`cohortsChanged()`). `hirePlan().addFor` /
  `sug[].for` = the month each addition is for. Rules: `settings.siteMax` / `siteLen` (per location;
  `siteLen(s)` falls back to the median) and `settings.crsNoOverlap` → `siteLane` (ב"ש + רחובות share a lane).
- What-If / trajectory measure `wiSun()` (the first forecast week, else the last measured) via `wiRows`.
- 💲 `WI_LEVERS` = the four What-If sliders (ahtCut, attrCut, shrinkCut, absCut) — the shadow price lists exactly them;
  a lever at 0% in Settings reads "nothing to improve". `#wiReset` shows only while `wiScenario()` (a slider moved).

## 🧮 "How are the numbers calculated?" (Settings — the play window)

- `openLogic(tab)` (`#revealLogic`; `#lgFcBtn` beside 🧪 opens the forecast tab) → the `.mpanel` `#lgPanel`, two tabs
  (`settings.lgTab`), all session state in `LG`. Built to PLAY: every picture answers a slider, a drag or a chip.
- erl: `lgMine(peak|quiet)` = the user's half hour of `wiSun()` (reps = effective, `lgEff`) → `lgErlUpd` (equation chips,
  `lgErlChart` — click / drag = reps, `lgDots` = 100 callers from `lgProb` (`erlangA` pWait / pAb), `lgRace` = patience
  vs the next free rep, `lgSimBuild` / `lgSimPlay` = one seeded half hour) + `lgInvest` (rep hours the first forecast
  week needs per lever step; a lever at 0% in Settings has no row). The playground is raw Erlang (no slot anchor).
- fc: `lgFcSet` (volume = the weekday's daily totals like `backtestDaily`; AHT / MPT = its busiest half hour with the
  real ctx; < 5 weeks → an example series) → `lgFcChart` (drag a point = `LG.arr`, scale frozen while dragging) +
  `lgCards` (order, error and lean = `rankModels`, cached per open in `LG.rk`).
- A new model = one line in `Models[kind]` → it is a card by itself. Add its three sentences `lgM_<id>_h` / `_g` / `_b`
  (EN + HE; without them the card just has no text) and, if you like, a picture in `lgGlyph`.
- 🛠 "My model": `Models[kind].custom` = `myModel(series,h,myP(kind))`, `settings.myModel[kind]` = {a, tr} (level
  reaction · trend share). `rankModels` counts it only once set; the card is always there (`lgTune`, `lgMySet`,
  `lgMyChanged` → re-rank + `autoPickModels` + rebuild the forecast; 🎯 = a grid search on `backtestModel`'s error).
- 📊 Interval shape: `PROF_MODES` = adaptive · w12 · **smart** (`profSmart(di,before)`: recency-weighted day SHARES
  from `profDayShares()`, shrunk toward the Sun–Thu shape by B = noise ÷ squared distance; Friday never borrows; < 3
  days → the plain window). `profBacktest` scores all three (`profileShares(di,mode,cut,before)`); smart wins only
  when lower at one decimal. `profLab(m)` = a mode's name.
- Test: `tests/browser/learn-logic.js` (`LG_SHOTS=<folder>` = screenshots; `LG_SAMPLE=<forecast file>` prints the
  interval-shape test on that file).

## Dates and pickers (app-wide)

- Display: `fmtD(ds)` = 05-Jul-2026 / 05-יולי-2026 (LRI…PDI isolate + an LRM after the month), `fmtDs` = 05-Jul.
  Files Excel reads: `fmtDx` = 05/07/2026 (tikshuvRow, the analyst copy, CSV exports, the course + constraints
  templates). `csvQuote` strips the direction marks; the Trends CSV writes `fmtDx` from `.trDate[data-ds]`.
- `dpUpgrade(root)` turns every `input[type=date]` (and new ones, via a MutationObserver) into the one picker: the input
  hides (`.dpOn`) and keeps the value + its change listeners; `.dpBtn` shows `fmtD`; `dpOpen` / `dpPaint` / `dpPick`
  draw the month in `#dpPop`. `data-reco` + `data-reco-l` = a quiet suggestion (the plan date's forecast end).
- 👥 Matrix "who should be on": the reps number in a cell (`.whoLnk`, only with a sidur or an iron) → `openWho(ds,tm)`;
  `whoOn(ds,tm)` = the day's sidur (`schedRows`), else the iron's weekday (Friday via `friW`, leave out), 🎧 skills like
  capacity. Tick who isn't on the floor (`state._whoMiss`, session only) → "missing m of n" + the half hour's rate
  without them (`evalInterval` delta on the shown value) + 📋 one `tlMsg` per team. Silent until someone is ticked.
  The window is 980px, 3 columns; each rep = tick · name · `.whoBar` (the shift over the opening hours, this half hour
  navy) · times; `.whoTH` ticks a whole team (indeterminate when partial, "−k"); `#mMsg` is pinned (`.whoTop`: the
  bar's key · `.whoFind` name search when > 20 reps · `.whoGap` + copy). The gap is navy, red + ▼ only when the rate
  drops under the target; no change = `whoNoImpact`. Test: `tests/browser/settings-who.js`.
- ⚙ Settings page = `.setGrid` of three `.setCol`s (🎯 service + ☎ callers · 🎧 who answers + 💾 team · 📈 forecast +
  ✉ feedback with the quiet reset). Rows `.setCard .frow` (name | one end column), numbers in `.fld` with the unit
  (`.fld.ltr` for % and :00), `.frow.stack` for a full-width control, `.frow.acts` for buttons. `#setPrimary` /
  `#setMode` stay as hidden selects driven by a `.selSeg` (`selSegSync()` after restores). Notes are hovers
  (`shiftNote`, `shrinkNote`, `setMptHint`, `qaNote`). The `.mpanel`s still park inside `.fmCard` (moved to the modal on open).
- ⏱ Matrix time marks: `mxTimeMarks()` (end of `renderMatrixBody`, every minute, on `visibilitychange`; a new day → `renderMatrix`):
  cells carry `data-ds` / `data-tm`; only in the week that holds today — `.mxPast` (washed out, `td.cell` + the daily row), `.mxNow`
  (sky ring + `--nowP` elapsed line; the row header `th.nowHd`); keys `#mxNowLeg` / `#mxPastLeg` only with their marks.
- Matrix: hover = a crosshair (row + column + both headers, `.xh` / `.xhc`); a cell's tooltip = only what the cell doesn't show:
  the day so far up to its half hour (`mxCum`), a sentence only when the marks seem to contradict the %, trainees; the cumulative line ends at the interval's end (`addHalf`).
- 📅 `planTo()` (settings.planTo, else `planToAuto()` = the forecast's end, 30 days … 6 months): the What-If curve,
  the capacity outlook, `hirePlanRaw`'s months and the report all run to it. `shAbs(k,v)` = a lever step in plain numbers.
- Course rules: `siteAtOnce(s)` (settings.siteAtOnce, 1) = courses a location runs together; `courseOverlaps()`
  returns {n, why:"site"|"rule", s}; `crsPeak` counts concurrency.
- Page order is CSS `order` on `#page-recruit` (kpis → `#trajCard` → `#whatIfCard` → `#crsCard` → the rest).

## ☕ Breaks tab

- Exports: `brkSheetHtml(bp,mode)` mode tpl | names (board + `brkEntitle(ds)` list + queue) | proc (the flowchart
  alone); `brkParts(d)` = the long/short split shared with the plan. Black & white on purpose.
- `breakPlan(ds,over)`: reps from `schedRows` (else the iron's weekday, Friday via `friW`), each with
  their shift(s) and `5 × hours` minutes split into a long (= slot) + short break (`parts`), each in its
  own slot ≥ 90 min apart (60 / one slot when needed), inside the shift (`fits`). Tightest shifts first;
  each pair goes where the marginal loss of answered calls is smallest (`cost` = `evalInterval` +
  `slotBias`, interpolated). Spare = catch-up places (`s.spare`): inside short shifts first, then late.
  `over.flat` = the same breaks spread evenly (the "no planning" comparison). A catch-up place only AFTER the first
  slot with a regular place (`r0`) — it serves a break pushed from an earlier place; none placed → none.
- 🤖 The limit per slot is CHOSEN: `settings.brk.cap` empty / 0 → `brkAutoCap(ds,over)` builds the plan for every limit
  1…`BRK_HARD` (10) and returns the smallest ≤ `BRK_SOFT` (9) that places everyone + all catch-up places and is within
  `BRK_EPS` (0.1 pt) of the best ≤ 9; 10 only when it adds ≥ that; none fits → the smallest that does (≤ 40).
  `bp.capAuto`, `bp.capWhy` {less, more} → the legend pill `.brkCapP`. A helper call that must not re-choose passes
  `cap` (the flat comparison: `{flat:true,cap:bp.cap}`). Catch-up places ("spare" in code) need room under the limit —
  a typed limit that cuts them shows "+k/n" and the `capAuto` tile. `s.vol` = calls during the slot → `.brkLd` bar.
  Test: `tests/browser/breaks-optimal.js`.
- Bounds: `brkCfg(di)` (`settings.brk`: start, end, friEnd = 12:00, step 20, cap 6, spare 10 %) and
  `brkOpen(di)` = Settings `dayStart` / `dayEnd` / `friEnd` — no slot outside opening hours.
- `renderBreaks`: tiles, `brkAlts` (option tiles), `state._brkUndo` (the ↶ pill). The floor format:
  `brkSheetHtml(bp,mode)` (board · queue · flowchart; mode "tpl" blank | "names" filled) with `brkCell`;
  `brkExport(fmt,mode)` → pdf | word | xlsx (`xlsxBytes` cells may be `{v,s}` named styles) | text.
- Split: `brkParts(d)` = breaks of at most `brkMaxRun()` minutes in a row (settings.brk.maxRun, 20), even in
  5-minute steps (`brkSplit`): 7h → 20 + 15, 8h → 20 + 20, 10h → 20 + 15 + 15. `brkLS` = bold when they differ.
- Print: `brkSheetHtml(bp,mode,fmt)` lays the board out at 259 × 184 mm (inside 10 mm margins on A4 AND Letter; `@page`
  says `landscape` only — the paper is the printer's); > 12 places → one board page per ≤ 12 places (`parts`,
  `brkPlacesAB`); each `.bdw` zooms itself to fit (its inline script must write `<\/script>`). Blocked places (always the
  slot's last) = ONE bold "Blocked" cell; a catch-up place carries the word `brkCatch` (`.spL`) — never color alone.
  `fmt` "word" = `wordMarks` + `dir="rtl"` cells + `<br>` page breaks (Word drops `div.pb`); dates on paper = `fmtDx`.
  `xlsxBytes(rows,{print:{land,brk}})` = Excel page setup.
- 🖨 `printDoc(html,wmm)` = every PDF / print (break sheets, the executive report): a hidden `#prFrame` inside the app,
  NEVER a pop-up — a pop-up's `print()` froze the app until its tab was closed. The toolbar: `#brkPrint` = the blank
  sheet (one click, 90% of uses); ⋯ `#brkExpWrap` = with names (`#brkExpN`, only with names) · blank · procedure.
  Test: `tests/browser/breaks-print.js`.

## Persistence and reset behavior

- `saveState`/`loadState` persist settings/policy/courses/injections/language.
- 💾 `saveData` writes the history file COMPACT (`daysPack` → {v:2, F field names, X extras names, d: a row of values per
  half hour, H = hourly days kept one row per hour}; `login` is not stored when `_tb` is — `applyTimeBase` sets it); `loadData`
  reads it (`daysUnpack`) or a save from before. localStorage holds ≈ 5.2M characters for everything: an object per half hour
  made a 4-year 360 export 5.6M → it never saved and the sidur went down with it (one key); compact = 1.0M. Still too big →
  everything is saved WITHOUT the days (the sidur, iron, constraints survive; the folder reads the file again).
  Test: `tests/unit/data-pack.test.js`.
- `saveData`/`loadData` persist uploaded datasets and derived operational structures.
- 📅 `wfmSimNow` = THIS WEEK's sidur, kept for the matrix while another week is loaded (`keepNowSidur` in `renderAll`:
  copies the loaded sidur's days of today's week — cap, cap by skill, shifts; drops it once the week is over). Read only
  through `nowSidOn(ds)` (a day the loaded sidur doesn't cover) in `capacityFor` / `skillCountAt` / `capSource` and
  `sidurRowsOn(ds)` (👥 `whoOn`, ☕ `breakPlan` / `brkEntitle`); the chip shows "27 · this week" (`.scKeep`, click → matrix).
  Planning pages (Workforce, scheduler) never read it. ⛓ `ironEmpsFor(ds)` = the iron in effect that week (latest `ironHist` week ≤ ds; else the loaded
  iron) — `ironCapAt` (per-week cache by reference) and the 👥 / ☕ iron fallbacks; `ironNewerWk()` → the chip's hover. Test: `tests/unit/this-week-sidur.test.js` + `tests/browser/this-week-sidur.js`.
- A single-sheet sidur with names + start/end runs `walkRosterExtras` too; other sidurim `dropRosterRows()` — the shifts
  always belong to the file just loaded.
- Workspace reset action clears the persisted layers (incl. `wfmSimNow`) and restores defaults.

When debugging ingestion or rendering, clear localStorage or use UI reset to avoid stale cached state.

## Practical validation checklist

After changing ingestion, workforce, or scheduler logic:

1. Reload app and test drag-drop into both forecast and roster portals.
2. Test drop-anywhere upload path (outside portals).
3. Validate legacy `.xls` workbook ingestion with the real file in repo root.
4. Confirm week auto-selection follows roster data (`applyDataWeek` effect).
5. Check Workforce filters (team/skill/site) populate and apply.
6. Run scheduler and verify outputs, pool, and uncovered demand sections.
7. Refresh browser to ensure persisted data restores correctly.

## Known open bugs — fix these first

1. **Sidur + forecast can't be uploaded together** — loading both files into
   the same workspace fails; the dual-ingest path needs root-causing.
2. **Workforce (כוח אדם וברזל) filter lists still don't populate in the real
   browser flow** — `populateWfFilters()`/`wfFilterValues()` and the A/J/N
   mapping are correct and pass in a Node harness, but the lists stay empty
   in-app. Debug in the browser, not just in Node (and mind stale localStorage).

## Notes for future agents

- No build tooling. Tests: `node --test tests/unit/*.test.js` (use the glob — a bare
  dir arg fails on Windows) and `node tests/browser/smoke.js` / `forecast-logic.js`
  (need `puppeteer-core` via `NODE_PATH` + Edge). See `TESTING.md`.
- UI change → `node tests/browser/design-rules.js --list` (contrast, text floor, names, the hand, reduced motion,
  no NaN, ≤ 4 KPI tiles, one filled button per card; 8 pages, empty + loaded, EN/HE). A failing color is fixed at
  its token / root (the palette, the fade), not per element.
- Claude Code on this machine: the Bash tool's sandbox blocks launching Edge — run
  the browser scripts through the PowerShell tool. Write test scripts with the Write
  tool, not PowerShell `Set-Content` (it mangles the Hebrew repo path).
- Manual browser verification is the source of truth.
- For ingestion changes, a fast pre-check: extract the relevant functions from
  `index.html` (brace-matching on the source text) and run them in Node against
  the real `.xls` in the repo root — this exercises the shipped code, not a
  copy. A passing harness still does not replace an in-browser check.
- Users often test against a stale copy or cached page — a "bug reappeared"
  report may just mean the fix isn't in the file they opened. Confirm which
  copy/branch they're running before debugging.
- Prefer minimal, localized edits. In this codebase, broad refactors are high-risk.

## 🏢 Modular Generic Israeli WFM (`WFM_PROFILE`, Auto-DOM, Hourly/Outbound, Multi-Niche Swaps)

- **Multi-center profiles (`WFM_BUILTIN_PROFILES`, `activeProfile()`, `wfmKey()`, `switchCenter()`):** Default `clalit_mushlam` preserves exact legacy `wfmSim*` keys, sites, default skills, Dec 22–24 outages, and LTC seed events; `generic_il` and custom centers (`#setCenterCard` / `#centerPanel`, Profile Pack JSON v2 export/import) run in completely isolated `localStorage` / `sessionStorage` / `IndexedDB` / `wfm-config.js` namespaces with dynamic branding (`#centerChip` silent on single default center).
- **2-Pass Auto-DOM & broad ingestion (`calcDom`, `SYN`, `buildForecastGrid`, `walkRosterExtras`):** Zero hardcoded billing dates (`autoBill` threshold `|median − 1| ≥ 6%`, `n ≥ 4`); 15-min agent averaging; `abandoned`/`arPct` → `answered`; outbound dialer synonyms; adaptive high-AHT audit ceiling; generic `statusCol` leave fallback when entry-hour cell is blank.
- **Commercial & queue modes (`queueMode`, `commercialMode`, `queueConcurrency`, `profileRampDays`, `friEvery`):** `outbound` occupancy-capped math (`evalInterval`/`requiredAgents`), `concurrency` multiplier, `AHT > 1800s` cross-interval load spillover (`computeDay`), `hourly` mode (min SLA floor stays red; zero `.overm` overstaffed flags & zero course cuts), configurable `rampDays`, and `friEvery` = `0 | 1 | 2 | 3`.
- **Multi-queue niches & cross-skilling swaps (`state.queues`, `selectQueue`, `computeNicheSwaps`, `#mxQueueSeg`, `#wfSwapCard`):** Unified CSV (`SYN.queue`) + separate niche append (`#fcAddNicheBtn`), prioritizing cross-skilled reps in Workforce `#wfSwapCard` and `openWho` Tab 2 (100% hidden on single-queue centers). Test: `tests/browser/generic-profiles.js`.

## Git / PR conventions

- Branch from `main`; do not commit directly to `main`.
- Commit only when explicitly requested.
- PRs target `main`.
- Never commit the `.xls` workbook or other real employee data files.

<!-- agent-skills:begin - managed by C:\dev\agent-skills (scripts\apply-policy.ps1); edit policy-block.md there, not here -->
## Agent skills (shared by every agent: Claude Code, Antigravity/Gemini, Codex, Cursor)

Skills use the open SKILL.md format. One personal library is the source of truth; projects hold their own copies.

**Where to look, in this order**
1. This project: `.agents/skills/<name>/SKILL.md` is the canonical copy. `.claude/skills/<name>` is a junction to it so Claude Code sees the same files. Versions are recorded in `.agents/library-lock.json` (library skills) and `skills-lock.json` (skills installed from GitHub with `npx skills`).
2. The personal library: `C:\dev\agent-skills` (GitHub: https://github.com/AniShpiz/agent-skills, private). `INDEX.md` there lists every skill, its scope and source. Search it before writing a new skill or downloading one.
3. Global skills: generic skills from the library are linked into each agent's global skills folder and are available in every project.

**Using a skill**: read its SKILL.md before doing the task it covers. Keep skills generic: project-specific values (brand colors, fonts, tone, naming, conventions) go in project files such as `DESIGN.md` or this file, and the skill reads them from there.

**Adding a library skill to this project**: `powershell -File C:\dev\agent-skills\scripts\add-skill.ps1 -Project <this project> -Skill <name>` - copies it into `.agents/skills`, links `.claude/skills`, records the version. Copy, never link to the library: a project must stay self-contained (cloud sessions, other machines, collaborators).

**Changing a skill**
- Improvement that helps every project: edit it in this project, then save it back: `save-skill.ps1 -Project <this project> -Skill <name> -Force` (review the diff it shows first). Other projects pick it up with `update-skills.ps1 -Project <path> -Apply`.
- Change that only fits this project: edit the project copy and leave it; `update-skills.ps1` detects the local change and never overwrites it.

**New skill** - written here or downloaded from GitHub (`npx skills add <owner/repo> --skill <name>`): keep it in `.agents/skills/<name>/`, then save it to the library: `save-skill.ps1 -Project <this project> -Skill <name> [-Scope global]`. Keep the full skill, assets and data included (storage is not a concern). Never leave a useful skill only inside one project or only in a chat.

**Never** put secrets, tokens or personal data in a skill.

If `C:\dev\agent-skills` is not present (cloud session, another machine), use the project copies; to get more, clone the library repo.
<!-- agent-skills:end -->
