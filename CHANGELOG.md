# CHANGELOG.md

All notable changes to this project will be documented in this file.

## Unreleased

### 🌊 Indestructible Iron & Attrition Vault (`PERSIST_VAULT`), McKinsey Iron-Pool Waterfall BI, Course Cut Floor = 0 & Upgraded Yield KPI Card

*As a WFM analyst managing weekly Iron rosters and presenting executive recruitment reports, I want a permanent, ultra-compact Iron history vault (names + exact weekly/interval shift hours across up to 104 weeks, preserved across Workspace Resets and mirrored to IndexedDB + `wfm-config.js`), a McKinsey-style Iron Pool Waterfall Bridge showing absolute inflow (`+ Joined/Certified`, `+ Iron Up`) vs outflow (`− Iron Down`, `− Departed`) with exact rep names and lost/gained weekly hours (plus a synchronized Monthly Certification % vs Attrition % toggle) exported cleanly as a 2× Retina PNG into Word & PDF, a 2-tab Workforce longitudinal Iron & interval-shift view, a course change floor of 0 (never suggesting cutting courses by default), and a clean weighted Yield KPI card with X-axis + per-course dots.*
Given weekly Tikshuv Iron uploads and/or historical course certifications, When loading Iron files, viewing `#page-workforce` (`#wfIronChg`) or `#page-recruit` (`#rcBiCard`), or exporting Word/PDF (`rcReportHtml`), Then `PERSIST_VAULT` stores dictionary-encoded integer tuples (`~30–50 KB` for 104 weeks, strict key/row/finite sanitization + dictionary compaction GC + quota retry + `delManual` tombstones + multi-tab `storage` invalidation, never wiped by `#confirmYes` Workspace Reset, cleaned on custom center delete `bDel`, with 1-click JSON backup/restore), `noCutCourses` (default `true`, synced across `⚙ כללי קורסים` and `#rcRepMenu`) floors course recommendations at `0`, `#spark2` drops the confusing delta badge in favor of a weighted subtitle + LTR SVG X-axis + per-course dots, `#wfIronChg` adds Tab 2 (`מגמת ברזל ואינטרוואלים לאורך זמן` with full-width weekly Iron-hours SVG + dynamic `TIMES` clickable colored interval-delta grid with rep drilldown & `#wfIvCard` jump), and `#rcBiCard` + Word/PDF `bi` section (silent when empty) render a centered `880px` 2× Retina Waterfall Bridge (`שעות ברזל` / `מצבה`, native RTL canvas BiDi, time-span-normalized & Rule 23 sums-over-sums attrition, gross intra-period churn, Friday rotation weighting) with isolated LTR/RTL names & hours drilldown, inline `<input type="month">` + Rule 32 Before→After `↶` Undo on `#biApplyBtn` and `.biDel`, and full `wf.up` + total reconciliation row in Word/PDF. Hardened via 4-group + Fresh Delta Judge eval loop (0 Critical / 0 Major; verified by `tests/browser/recruit-reconcile.js`, `tests/browser/report-format.js`, `tests/browser/recruit-page.js`, `tests/browser/wf-brief-and-intervals.js`, `tests/browser/design-rules.js`, and all 146 unit tests).

- **3-Table Executive Report AR Reconciliation (Rule 36):** Unified `M`/`M2` day-by-day monthly ground truth (`trendDayStat`/`dayScen`) across **all three** Executive Report tables — `חודש אחרי חודש` (`mon`), `הקורסים מספיקים?` (`plan`), and a bold **`סיכום {חודש} (חודש מלא)`** closing summary row at the bottom of `הגעה ליעד` (`wi`) — so every month's Answer Rate matches to the exact tenth of a percent (`90.2% === 90.2% === 90.2%`) across the entire report. Verified by `tests/browser/recruit-reconcile.js`.

### 🎓 Apple-Grade Recruitment Pipeline — Actual Certification Tracking (`מועד א׳/ב׳` + `floorActual`), Learned Yield KPI Card, Compact Sticky-Header Sheet & Historical Overlap Fix

*As a WFM analyst managing past, active, and upcoming courses, I want to record real certification results (`מועד א׳` + optional `מועד ב׳` whose date varies, plus optional actual Round-1 floor date) on past/started courses in a clean, bug-free modal (with `#dpPop` calendar reliably above the modal), see true weighted actual certification trends (`start → end` with dates, values, and delta) in the top Yield KPI card, apply learned past per-site/overall yield to upcoming courses in 1 click, scan a compact 1-line zebra-striped chronological sheet (`~34px` rows, frozen sticky `thead` inside a `520px` scroll frame, `הכול | פעילים ועתידיים` filter, hairline `היום` divider), and never be nagged by false overlap warnings on finished historical courses.*
Given courses across past, active, and upcoming dates on `#page-recruit`, When clicking any started/past course's Certification pill or floor date, Then `.certPop` (`z-index: 150`, with `#dpPop` raised to `260` and pixel-identical R1/R2 fields) captures `cert1`, `cert2`, and `floorActual` with live `total / started (%)` calculation, `cohortEffective()` & `projHcAt()` use actual certified reps when present, `learnedYieldStats()` feeds both the Apple-grade `#spark2` KPI card (weighted sum-over-sum `%`, `+X/-X` delta badge, interactive LTR sparkline with exact `MM/YY · X%` start/end labels) and a 1-click `📊 החל אחוזי עבר על עתידיים` toolbar pill (with `↶` undo), `courseOverlaps()` strictly ignores finished historical courses (`b <= today`) and distinguishes parallel same-site limits from cross-site rules in `#rcValid`, and `.cohWrap` + `.cohT` render single-line compact rows (`≤ 44px`), a frozen sticky `thead`, zebra striping, `הכול | פעילים ועתידיים` toggle, and a `── היום ──` divider. Verified by `tests/browser/recruit-reconcile.js`, `tests/browser/recruit-page.js`, `tests/browser/report-format.js`, `tests/browser/design-rules.js`, and all 146 unit tests.

### 📊 Recruitment Executive Report — Clean Skills Header, Course-Status Exclusion, End-of-Month Stub Fix, Answered Calls + Total Row & Excel-Native Cells

*As a WFM analyst reviewing the Recruitment Executive Report near month-end with active trainees in `"קורס"` status in the Sidur/Iron, I want a clean 1-line header focused on included skills + plan date (zero clutter), accurate active floor headcount & needed-reps math (never distorted by a 2-day end-of-month stub like Dec 30–31 or by trainees in `"קורס"` status inflating `ironCapAt`), Month-by-Month `שיחות נענות` + bold `סה״כ` summary row proving `נענות ÷ נכנסות`, clean Course Limits without raw Tikshuv operational site strings, latest-historical-per-site Gantt + bottom course table, and 100% Excel-summable numeric cells.*
Given a loaded forecast + Tikshuv roster/iron workbook, When opening Recruitment or generating `rcReportHtml()`, Then `<p class="scope">` renders only `🎧 מיומנויות` + `📅 עד ...` (plus scenario levers when active), `walkRosterExtras()` persists `meta.status` and `repInCourse()` + `repLeft()` exclude trainees in `"קורס"` status and separated reps from `recruitPlan()`, `wholeWorkforceHc()`, and `ironCapAt()` (preventing both headcount double-counting and artificially depressed needed-reps `N`), `hirePlanRaw()` skips `< 5`-working-day end-of-month stubs (e.g. Dec 30–31) when the next full month is inside the horizon so KPI & planning anchor on the first full plannable month, `mon` shows `שיחות נענות` + `סה״כ` without prose, `wi` labels its column `שבוע (נקודת זמן)`, `matchProfileSite()` keeps Course Limits clean, both `table.gantt` and `table.clist` keep only the latest historical course per site, and numeric cells output pure `0` and ASCII `-N`/`+N` with zero blanks/dashes/RLM. Verified by `tests/browser/recruit-reconcile.js`, `tests/browser/report-format.js`, `tests/browser/generic-profiles.js`, and `tests/browser/design-rules.js`.

### 📋 Team-Manager-Centric Weekly Optimization Brief (Outlook/Word-Safe RTL + Per-Day Audit + 1-Click WhatsApp)

*As a WFM analyst sending weekly schedule optimization actions to the call-center manager and team managers, I want every issue (iron changes, per-day empty cells, short shifts, red-day vacations, and Friday rotation — without individual rep shift-extension/move noise in either the brief or Workforce `#wfIvCard`) consolidated per Team Manager with zero Outlook/Word RTL corruption or square-box glyphs, plus an interactive modal with 1-click WhatsApp copy per manager, and terminated/resigned reps (`סיום העסקה`, `פיטורין`, `פיטורים`, `התפטר`, `עזב`) excluded from under-iron lists.*
Given a loaded forecast + Tikshuv roster/iron workbook, When opening `📧 Manager brief` → `👁 Open recommendations` / `⚙ Exclude reps from KPIs` or copying/exporting Email / WhatsApp / Word / PDF, Then `LEFT_RE` + `repLeft()` exclude separated reps from `ironGap()` (`#wfKpiRec`, `#rosterWrap`) and the brief, `wfTeamBriefData()` strictly separates real vacations (`v.type === "vacation"`) from sick/justified leave (`מחלה` / `היעדרות מוצדקת`), `wfPackRecovery()` merges unscheduled iron days + short shifts into **1 row per rep** (zero `+0 ש׳`, smart inline notes for off-contract Fridays / short+vacation / sick leave / due-Friday cross-ref), **all 4 unified tables share one identical design language** (clean Team Manager banner row with manager name only + left-aligned per-manager subtotal in `פער (ש׳)` / `לגירוד (ש׳)` / `שעות חופשה (ש׳)` + grand total in table heading, plus tinted status pills in Friday rotation), a modular multi-select `*` exclusion picker (`state.settings.wfBrExcl`) omits checked reps from KPIs & sums while keeping them visible with `*` + footnote, and `wfReportHtml()` emits 100% Outlook/Word-safe physical HTML verified end-to-end by `tests/browser/wf-brief-and-intervals.js`.

### ☕ Live Passed / Active Break-Slot Highlighting (`brkTimeMarks`), Directional Chart X-Axis Arrows (`svgXAxis`), Breaks Scale Anchors, 5-Bar Signal Load Meter & Workforce Weekday Alignment

- **Breaks legend declutter & 5-bar signal load meter (`.brkSig`, `.brkLeg`):** Replaced the ambiguous horizontal per-slot call-load bar (`.brkLd`) with a delicate 5-bar ascending signal staircase (`.brkSig`, `▁▂▄▆█`, sky → navy, inherently self-evident left→right in both RTL & LTR); trimmed `.brkLeg` from 7 items down to only non-obvious markers (catch-up, under-need when present, call load, and the auto-cap pill — dropping self-explanatory regular mug, blocked, now, and passed items).

*As a shift manager (אחמ״ש) cross-checking our Breaks board live against the phone system's "On Break" status, and as an analyst reading cross-year charts and stacked Workforce weekday cards in Hebrew RTL, I want passed break slots today to fade to calm gray, the active slot to stand out immediately, every time/numeric chart X-axis to carry a crisp directional arrow (`→`) + explicit scale anchors on capsules (`.brkBar` `50% → 100%`), and Workforce weekday cards (`ברזל מול סידור לפי יום` + `מטריצת השפעת חופשות`) to align vertically in the same weekday order.*
Given the Breaks page on today's date (`bp.ds === today`), Date Trends across Dec→Jan/Feb year boundaries, and Workforce stacked weekday cards, Then passed break slots render in calm gray (`.brkPast`, ≥ 4.5:1 contrast), the active slot highlights with sky ring + live LTR progress strip + `● עכשיו` (`.brkNow`, updating every 60s), `.brkBar` displays explicit `50% · → יעד X% · 100%` scale anchors (and `brkLegLd` shows `שקט → עמוס`), every SVG chart draws a directional X-axis arrow (`svgXAxis`) and cross-year day charts mark `'26`/`'27`, Workforce weekday strips (`.ouWeek`) align 1-to-1 with `#wfImpact` & the Weekly Matrix while intraday hours (`08 → 19`) and Recruitment monthly bars stay strictly LTR with `.ouDir` arrows — all enforced by Rule 44 in `tests/browser/design-rules.js`.

### 📊 Rule 44 — Strictly Left-to-Right (LTR) Charts, Bars, Gauges & Timelines App-Wide

*As a WFM analyst working in Hebrew RTL, I want every chart, bar graph, progress gauge, shift timeline, and Gantt across the entire app (starting with Date Trends and extending to Workforce, Recruitment, Breaks, Modals, and Exports) to flow strictly Left-to-Right (past → future, 0% → 100%) without mirroring.*
Given Hebrew (`dir="rtl"`), When viewing Date Trends (`.trTile`, `.goalBar`, `shareCanvas`), Workforce (`.ouWrap`/`.ouCols` Iron & Over/Under, `wfReportHtml`), Recruitment (`#hpChart`, `rcReportHtml` `.gantt`), Breaks (`.brkBar`, `.brkCov`, `.brkLd`), or modals (`.whoBar`, `.alTr`, `.tbB`, `.lgBar`, `.lgErrT`, `.evFx`), Then every SVG and chart/bar track renders strictly `direction: ltr` with time & quantitative axes running left → right, while surrounding Hebrew captions stay RTL — enforced automatically by `tests/browser/design-rules.js`.

- **Global & component LTR enforcement (`index.html`):** Added global `svg { direction: ltr }`, fixed `.goalBar .gbT` & `shareCanvas` target bars on Date Trends, fixed `.ouWrap`/`.ouCols` (Workforce Iron/Over-Under days & hours + Recruitment monthly bars), `.brkBar`/`.brkCov`/`.brkLd`, `.whoBar`, `.alTr`, `.tbB`, `.lgBar`, `.lgErrT`, `.evFx`, `.hpBar`, `wfReportHtml` micro-bars, and `rcReportHtml` `.gantt` (`dir="ltr"`, `to right`); restored clean RTL text alignment for Hebrew captions inside `.trTile`.
- **Governance & automated test (`DESGIN.md`, `AGENTS.md`, `tests/browser/design-rules.js`):** Codified as **Rule 44** and added a Puppeteer HE-RTL check verifying `direction === "ltr"` on all visible charts/bars and physical `x0 < xLast` ordering on `.ouCols`.

### 🔬 Analyst Mode Historical Retrospective Explainability & Rule 43 Additive Hover

*As a WFM analyst inspecting past days in Analyst Mode, I want to click any historical day and see what the model would have predicted strictly causally (using only earlier weeks), the step-by-step factor waterfall (base → billing → holiday/ext → events → catch-up), whether actual fell inside the model's normal error band or deviated due to an outage/anomaly/factor shift, and comparable earlier dates — while keeping normal users' UI 100% clean; and across the entire app, hovering an active toggle or chip must NEVER erase its active navy border.*
Given `2023_2026_nov.csv` (1,189 days) and active Matrix toggles (`↩`, `🔭`, `🎓`), When Analyst Mode is OFF, `fcExplainData(pastDate)` returns `null` and zero extra controls render on historical days; When Analyst Mode is ON (`dblclick .brand` / `Ctrl+Alt+A`), clicking any historical day's Matrix total, `#cellEditor` `🔍`, Date Trends `🔍`, or `anTag` opens a strictly causal retrospective breakdown with Actual / Model / Gap strip, diagnostic verdict, factor waterfall, and comparable prior dates (`< ds`); and hovering any active toggle/chip across the app preserves its navy border while adding tint + elevation shadow (enforced by Rule 43 in `tests/browser/design-rules.js`).

- **Analyst Mode historical retrospective explainability (`fcExplainHistData`, `fcExplainData`, `openFcExplain`, `fcExplainText`):** Added strictly causal (`ld[w] < ds`) 1-week-ahead retrospective prediction, full factor waterfall, diagnostic verdict (`🎯 nailed it`, `✅ normal error band`, `⚠ deviation` with outage / anomaly / exception / surge / factor strength / shift diagnosis), comparable prior dates (`< ds`), and 1-click copyable brief — gated strictly behind `anOn()` across Matrix daily totals, `#cellEditor`, Date Trends `🔍`, and `anTag`.
- **Rule 43 — Additive Hover (`DESGIN.md`, `AGENTS.md`, `index.html`, `tests/browser/design-rules.js`):** Fixed CSS cascade where `.btn.ghost:hover` overwrote `.btn.ghost.sw.on` / `#trnBtn.on` navy borders with light gray; removed `.btn:hover { filter: brightness(1.05) }` wash-out on ghost buttons; unified additive hover (navy border preserved + deeper tint + shadow) across `.btn.ghost.sw.on`, `#trnBtn.on`, `.hpChip`, `.trChip`, `.skChip`, `.rrWhy`, `.edChip`, `.connPill`, `.sidurChip`; added real Puppeteer `.hover()` regression check to `tests/browser/design-rules.js`.

### ⚡ Click-to-Paint Speed Optimization (9.2× Faster Cold Date Trends) & LTC 27/12 Standby + Quiet Auto-Wake

*As a WFM analyst switching tabs and stepping weeks on a 4-year dataset (1,189 days, 102 reps), I want page transitions and week arrows to feel instant; and since the Dec 27 LTC TV commercials have not yet caused a demand surge in the field, I want that campaign defaulted to standby (0% uplift) with a 1-click manual toggle and quiet auto-activation if real calls rise ≥ 8%.*
Given real 4-year history (`2023_2026_nov.csv`) + Tikshuv `.xls`, When opening Date Trends cold, stepping weeks in Matrix, or loading Dec 2026 actuals, Then `cold:tab-trends` drops **9.2×** (`2,333ms → 253ms`), `matrix:wkNext` drops **2×** (`172ms → 89ms`), `cold:tab-recruit` drops **2×** (`280ms → 139ms`), `fcMs` load drops **30%** (`5,338ms → 3,748ms`), and the `2026-12-27` LTC TV event sits in standby (`0%` uplift) unless manually activated in 1 click or quietly auto-woken by real ≥ 8% demand growth (with mid-campaign wave continuation scaled to the observed field rise).

- **Speed fixes (`catchUpAt`, `stepWeek`, `prodBacktest`, `daysUnpackMap`, `fitHeader`, `warmPlan`):** Bounded `catchUpAt` event scan to 25 calendar days + memoized per data version (eliminated O(years) day-walks per render); persisted view prefs (`week`, `matrixView`, `trendFrom/To`, `brkDate`) in lightweight `PERSIST_IN` instead of full 2MB `saveData()` on every week arrow click; pre-indexed `prodBacktest` by weekday; direct `Map` unpack in `loadData()`; cached header height in `fitHeader()`.
- **LTC 27/12 Standby + 1-Click Toggle + Quiet Auto-Wake (`seedLtcEvents`, `evAutoWoke`, `evIsActive`, `evKindFx`, `renderEvents`):** Migrated `2026-12-27` TV commercials (`_evSeed26v3`) to `{ standby: true, autoWake: true }` (0% uplift when flat); added 1-click active/standby toggle pill on events in `#evPanel`; added quiet auto-wake when measured window calls rise ≥ 8% (or 2+ days avg ≥ 6%) with amplitude-scaled mid-campaign wave projection.

### 🏢 Modular Generic Israeli WFM (`WFM_PROFILE` + Auto-DOM + Hourly/Outbound/High-AHT + Multi-Queue Niches & Swaps)

*As an operations analyst running multiple Israeli call centers — with different billing calendars, sites, skills, roster status formats, outbound dialers, 30–45 minute calls, hourly-paid contracts (with an SLA floor and no upper hour cap), and multi-niche cross-skilling swaps (הצרחות) — I want one modular app that adapts cleanly per center with zero regression to Clalit Mushlam / Tikshuv.*
Given `clalit_mushlam` (default preset) alongside `generic_il` and custom centers created in Settings (`#setCenterCard` / `#centerPanel`), When switching centers, loading 15m/60m/abandoned/outbound/multi-niche datasets, or planning weekly staffing, Then every center runs in strictly isolated browser storage (`wfmSim*` unchanged on `clalit_mushlam`), 2-pass `Auto-DOM` replaces hardcoded billing dates, `outbound` / `hourly` / `highAht > 1800s` / `concurrency` / `rampDays` / `friEvery (0|1|2|3)` govern queue & commercial math cleanly, and multi-niche datasets activate `#mxQueueSeg` + `#wfSwapCard` + intraday cross-niche swap hints (`openWho` Tab 2) while staying 100% silent on single-queue centers.

- **Phase 0 — Multi-center profile registry & dynamic presets (`WFM_BUILTIN_PROFILES`, `activeProfile`, `wfmKey`, `switchCenter`):** Built-in `clalit_mushlam` (exact legacy `wfmSim*` keys) + clean `generic_il` + custom centers with Profile Pack JSON Export/Import (`v2` including non-PII settings), isolated `localStorage`/`sessionStorage`/`IndexedDB`/`wfm-config.js`, dynamic branding (`#centerChip` silent on single default center), auto-discovered sites (`allKnownSites`, `siteColor`), and generic `walkRosterExtras()` `statusCol` leave fallback (`"חופשה"`/`"מחלה"`).
- **Phase 1 — 2-Pass Auto-DOM (`calcDom`) & Broad Format Ingestion (`SYN`, `buildForecastGrid`):** Replaced hardcoded `inBillWin(8..14, 23..29)` with data-driven 2-pass `Auto-DOM` (`|median − 1| ≥ 6%`), improving all 3 horizon winners on 4-year real data (`mixed` 5.31% → 5.29%, `prophet2` H1 6.08% → 6.04%, `prophet2` H2 5.82% → 5.76%); added 15-min agent averaging, `abandoned`/`arPct` → `answered`, outbound dialer column synonyms, and adaptive high-AHT audit ceiling.
- **Phase 2 — Commercial `hourly` (Min SLA Floor, No Upper Cap), `outbound` Dialers, `highAht > 1800s` Spillover & Modularity:** Added `outbound` occupancy-capped math (`evalInterval`, `requiredAgents`), multi-chat `concurrency`, cross-interval load spillover for 30–45 min calls (`computeDay`), `hourly` mode (hides `.overm` overstaffed flags & course cuts while keeping SLA floor alerts red), configurable `rampDays` (`cohortRamp`), and `friEvery = 0 (No Fridays) | 1 | 2 | 3 (1 in 3)`.
- **Phase 3 — Multi-Queue / Niches (`state.queues`) & Cross-Skilling Swap Engine (`computeNicheSwaps`, `#wfSwapCard`, `#mxQueueSeg`):** Supports both unified CSV (`SYN.queue`: `נישה`/`תור`/`queue`) and appending separate niche files (`#fcAddNicheBtn`), Matrix niche switcher, Workforce foldable swap table prioritizing cross-skilled reps with 1-click `tlMsg` copy, intraday swap hints inside `openWho` Tab 2, and compact v2 persistence in `saveData`/`loadData`.
- **Tests:** Added comprehensive E2E suite [tests/browser/generic-profiles.js](tests/browser/generic-profiles.js); verified `146/146` unit tests + `design-rules.js` (0 violations) + `smoke.js` + `team-settings.js` + `report-format.js` + `recruit-reconcile.js` + `wf-brief-and-intervals.js` + `api-connectors.js` + `forecast-horizons.js`.

### 🌙 Fix Survival Bias in Localized Holiday Factor Learning (`extFactor`)

*As a WFM analyst forecasting minor Israeli and Islamic working holidays (Purim, Shushan Purim, Eid al-Fitr, Eid al-Adha, Tisha B'Av, Lag BaOmer), I want strong real holiday dips to teach their own `extFactor` instead of being discarded by `detectAnomalies()` before `extFactor` runs.*
Given multi-year history (`2023–2026`), When `rebuildLearningSeries()` computes `state.extFactor`, Then it reads raw day totals against a trimmed local ±5-week baseline (`0.55..1.45×` median) with a `0.30 < r < 1.40` shutdown guard — restoring Purim (`n: 0 → 4`, −4.8 pp WAPE), Shushan Purim (`n: 0 → 3`, −6.5 pp WAPE), and full 10-day Eid al-Fitr coverage (`n: 3 → 10`) without polluting the normal weekday series.

### ⚠ Default IVR Router Outage Exclusion (Dec 22–24, 2026)

*As a WFM analyst loading updated history files containing December 2026, I want the IVR router outage days (`2026-12-22`, `2026-12-23`, `2026-12-24`) excluded by default from future demand learning — even without manual entry — while keeping any visible label/mention strictly inside Analyst Mode (`anOn()`).*
Given a history file containing `2026-12-22`–`2026-12-24` with inflated volume, When `rebuildLearningSeries()`, `fastState()`, and `evSurges()` run, Then `KNOWN_OUTAGES` / `isKnownOutage()` excludes those 3 days from `state.series`, `domFactor`, `extFactor`, `fastState`, and `evSurges` silently in normal mode, and surfaces them in Settings → **Review excluded days** (`reviewExclBtn`) and intraday over-time events (`profEvt`) only when Analyst Mode is enabled (`anOn()`).

### ⚡ Interval Management (Planning + Intraday), Unslopped Weekly Manager Brief & Scheduler Rounding Fix

*As a WFM analyst managing daily intervals and sending a weekly schedule-optimization email to the call-center manager, I want to rank under-iron reps by red-interval coverage, inspect intraday rescue/off-phone actions directly on any Matrix half-hour, export an ultra-concise visual manager brief (iron changes, Friday rotation + mid-week vacation extra candidates, recoverable hours, vacations impact & cancel recommendations, short vs surplus intervals) directly into Outlook/Gmail/PDF/Word, and trust that the Auto-Scheduler explanation never reports a shortage increase as a drop.*
Given a loaded forecast + Tikshuv roster/iron workbook, When managing intervals on Workforce/Matrix, exporting the weekly brief, or running `optimizeSidur()`, Then all calculations flow from one shared `wfIntervalAudit()` source of truth, `design-rules.js` passes with 0 violations, `tests/browser/wf-brief-and-intervals.js` passes end-to-end, and `optimizeSidur()` / `buildExplain()` align strictly on rounded interval shortages.

- **Auto-Scheduler shortage rounding & explanation wording fix (`optimizeSidur`, `buildExplain`):** Aligned `optimizeSidur()`'s objective (`Math.max(0, Math.round(req[tm]) - staff[tm]) + 0.001 * unrounded`) with the rounded half-hour deficit reported in `explainDay()` / KPI / grid so moves never worsen reported shortage from rounding noise, and added `exSumSame` / `exSumSkill` so `buildExplain()` never claims shortage "fell" when `shortA >= shortB`.
- **Workforce Interval Management (`wfIntervalAudit`, `#wfIvCard`, `#rosterWrap`):** Added a 2-way sort toggle inside `#rosterWrap` (**🎯 By short intervals** vs **⏱ By hours to recover**) with per-rep red-interval coverage badges (`🎯 covers X short hrs`) and smart Friday-swap hints (`💡 Mid-week vacation — ask for Friday?`); added the foldable `#wfIvCard` pairing red deficit windows with same-day green surplus windows and expandable 3-bucket rescues (slide ±2h from surplus, missing iron in window, vacations hitting window on negative-headroom days).
- **Intraday Interval Control Console (`openWho` Tab 2 on Matrix):** Upgraded the Matrix half-hour click modal with a clean **⚡ Intraday control** tab showing live Scheduled / Needed / Gap / Projected metric, exact safe off-phone capacity on surplus intervals (`+K` reps for training/1:1/briefing while holding target), live `−2..+3` quick What-If simulation with 1-click apply to `state.agWhatIf`, and live intraday rescue candidates (shifts ending right before / starting right after / missing iron) with 1-click `tlMsg` copy.
- **Unslopped Weekly Manager Brief (`#wfRepWrap`, `wfReportHtml`, `wfReport`):** Added a pickable 5-section report menu on Workforce toolbar (Iron changes, Friday rotation & extra candidates, Recoverable hours by short intervals, Vacations impact & targeted cancel candidates, Short vs surplus intervals) with 3 one-click outputs: **📧 Copy for Email** (`ClipboardItem` rich inline-styled RTL HTML for Outlook/Gmail + plain-text fallback), **🖨 PDF**, and **📄 Word** (`.doc`), designed with hairline summary strip, bottom-line action bullets, and inline HTML micro-bars.
- **Tests:** Added [tests/browser/wf-brief-and-intervals.js](tests/browser/wf-brief-and-intervals.js); verified `146/146` unit tests + `design-rules.js` (0 violations) + `report-format.js` + `recruit-reconcile.js` + `smoke.js`.

### 💎 Cycle 3: Targeted Evaluation & Unslop Round (`agent-eval-rounds` + `unslop-app-design`)

*As a WFM analyst and operations manager working in Hebrew RTL, I want modals, RTL signs, committed-hours mapping, demand events, folder auto-read, and recruitment exports to feel visually calm, fail-safe, undoable, and 100% free of regressions.*
Given the 5 highest-need pages (`workforce`, `matrix`, `recruit`, `trends`, `settings`) and 4 key modals (`#absPanel`, `#evPanel`, `#rcRepMenu`, Forecast Explainability) audited from fresh 1440×900 HE screenshots + extracted flow packs across 2 fix waves and 3 independent judge passes, Then every single page and modal reached **95–99/100** across all 3 lenses (Visual/Unslop, Usability/Flow, Engineering/Trust) with **0 Critical / 0 Major**, `146/146` unit tests + all 9 browser suites passing, and E2E Word (`.doc` `13,382` B) and PDF (`print()`) exports verified working.

- **Visual, Unslop & Hebrew RTL polish (`index.html`):**
  - Added top-end `✕` close button (`#mX`) to `#modal` and demoted `#mClose` from `.btn.navy` to `.btn.ghost` (one filled primary CTA per modal); moved `#toast` to `top: 58px` so notifications never cover `.topbar` navigation.
  - Fixed Hebrew RTL sign flipping across `.evUp` (`+19%`), `evSzS/M/L` (`+10%/+25%/+50%`), `openFcExplain` table & bias (`-0.3%`, `+3%`), `ironBars` feet (`−45`, `−12`, `−2`), `hpHero` (`+62`), and `hpWay`/`hpBeyond` (`−45`, `−12`, `−2`); removed `"לאנליסט"` jargon from `fcWhySub` and added `dir="ltr"` on `#evPaste`.
  - Fixed `#setRetryKnown` placeholder clipping (`אוטו׳ 15`, `width: 94px`); added explicit `for=` labels on `#evDays`/`#evTotal`/`#evPaste` (`unlabeledInputs: 0`), nowrap `.evHead` + 22–24px `.xbtn` targets in `#evPanel` (`smallTargets: 0`); added empty-state explanation (`עדיין אין קורסים` / `No active courses yet`) on `#spark2c`, flattened nested `.foldCard` table borders on Workforce, and added a secondary `⚡ Open Auto-Scheduler` footer link in `#rosterWrap`.
- **Engineering, Data Integrity & Operational Trust (`index.html`):**
  - `commitHeader()` & `#cmMapFold`: uncommented the weekly-column guard, blocked equal columns (`di===hi||vi===di||vi===hi`), verified `ingestCommit()` return before persisting `settings.commitColMap` (with automatic rollback + error banner), and snapshotted `before`/`lv0`/`commitColMap`/`_cmMeta` BEFORE deleting replaced days so `↶ Undo` restores everything cleanly.
  - `evMap()` / `evChanged()` / `#mxEv`: expanded `evMap()` cache key (`rolling`, `learned.n`, `exceptions.size`), cleared `_evKey`/`_evMap`/`_fastKey` in `evChanged()`, upgraded residual `other` overlap to Bliss (`1-(1-a)(1-b)`), raised `evKindFx` cutoff to `0.6`, pre-filled `EV.dates` + `evFormUpd()` from `#mxEv`, and cleared `#evStart` in `evAddNow()`.
  - `#absClear`: added `↶ Undo` with bilingual `hrCleared` (`Week cleared.` / `השבוע נוקה.`).
  - Folder auto-read (`fdGet`, `fdLoad`, `fdScan`, `fdNewest`): guaranteed IDB `db.close()` in `try/catch`, bounded `fdLoad` with a 30s timeout, isolated per-kind `fdLoad` errors in `fdScan`, cleared stale `FD.last[K]` on `none`/`perm`, and raised `fdNewest` walk cap to 40.
  - Executive Report (`#rcRepMenu`, `rcReportHtml`) & Explainability (`openFcExplain`): disabled `עם שיפור` when no What-If sliders are active (keeping baseline checked), guarded `o.v > 0` / `!showBase && showImp` / `else if (showBase && rows.length)` in `mon` and explicit `0` in `plan`, and added `execCommand("copy")` + error toast fallback in `openFcExplain`.

### 📄 Executive Report Word/PDF Export Fix, Active+Upcoming Summary Row & Concentrated Demand Waves

*As a call-center manager and WFM planner, I want Word/PDF export to work reliably across every section combination, the course table footer to sum active + upcoming + recommended courses (carrying active shortfalls into remaining-to-recruit while excluding historical courses), and the forecast engine to handle short decaying spikes and overlapping concentrated media/mailing waves without leaking transient peaks into the following week.*
Given an Executive Report with all 9 sections checked (including `traj`), a mix of historical/active/upcoming courses, and concentrated demand waves (Dec 27 LTC TV commercials + Jan 1 policy letters), When exporting Word/PDF or forecasting through and after a short spike, Then Word downloads and PDF prints cleanly with zero errors, the course summary row totals active + upcoming + recommended courses (`סה״כ לגיוס (פעילים + עתידיים)`), `fastState()` applies a deceleration cap and adaptive half-life (`h_run`, `h_dec`) so fading spikes don't overshoot the next week, and `evMap()` combines overlapping waves sub-additively (`1 - (1-p1)(1-p2)`) with residual attribution in `evKindFx()`.

- **Word/PDF export bug fix (`rcReportHtml`, `rcReport`, `downloadFile`, `#rcRepMenu`):** Fixed `ReferenceError: hpBase is not defined` inside the `traj` section (`hpBase` → `p`), added `e.preventDefault(); e.stopPropagation();` + menu close on `[data-rep]` clicks, wrapped `rcReport()` in `try/catch` with user-visible error/success toasts (`repWordDone` / `repErr`), and extended `downloadFile()` Blob URL revocation from `500ms` to `5000ms`.
- **Active + upcoming course summary row (`listOf`):** Kept all courses visible for 1-to-1 Gantt parity, dimmed historical rows (`#5a6b80`), and scoped the footer row (`repTotalAhead`, `repActUp` / `repAheadN` / `repActOnly`) to **active + upcoming + recommended** courses (excluding historical only) so active recruiting shortfalls carry into the bottom-line remaining-to-recruit gap.
- **Fast Lane decay guard & rolling/overlapping concentrated waves (`fastState`, `evMap`, `evKindFx`, `evGuess`, `seedLtcEvents`):** Added a deceleration cap on `L` and adaptive half-life (`h_eff = max(0.5, min(hBase, hRun, hDec))`) in `fastState()` so short/fading spikes don't leak into the next week while sustained shifts keep full `fastHalf`; upgraded `evMap()` to Bliss sub-additive overlap (`1-(1-p1)(1-p2)`) with residual attribution in `evKindFx()`; added rolling multi-day campaign wave profile (`rolling: true` in `evGuess`/`evSkip`) for the full-week Dec 27 TV commercials (6 workdays + 2-day tail) and pre-registered the January policy letters as a rolling event kind ready for 1-click dating once the exact date is known; removed the redundant `.execBrief` banner bars (`#homeBrief`, `#mxBrief`, `#trBrief`, `#wfBrief`, `#schBrief`) to keep daily screens calm and uncluttered.
- **Committed-hours column mapping indicator & live customizer (`commitHeader`, `ingestCommit`, `#cmMapFold`):** Tracks original file headers and sample rows (in RAM only), shows exactly which columns were pulled (`Date`, `Hour`, `Committed hours` + 3-row live preview) inside `#absPanel`, and lets the user override any column via `<select>` (persisted in `settings.commitColMap` across future folder auto-reads, with 1-click `↺ Auto-detect` reset).
- **Active connection visibility & Settings hub (Rule 42 — `renderActiveConnections`, `#setConnCard`, `.connPill`):** Added calm green-dot `.connPill` indicators next to each data entry point when a local folder is linked (`#fcConnPill`, `#roConnPill`, `#absConnPill`, `#unavConnPill`, and `#absCtxConn` inside `#absPanel`), centralized all active local folder & API connections in Settings (`#setConnCard` — "🔗 Active connections"), hardened `fdScan`/`fdDb` (skip background polling when `document.hidden`, release `File`/`Handle` refs, cap `FD.kc` at 500, close IDB connections), and codified Rule 42 in `DESGIN.md` and `AGENTS.md`.
- **Absence & Unavailable Settings clarity + modal declutter (`#setAbsBtn`, `#setUnavBtn`, `#absPanel`):** Updated Settings summaries to explicitly state time scope & source (`Next week forecast: X% (Gross/Net login ÷ committed)` for no-shows; `Entered table: X% (next week)` or `By hour (using % box)` for unavailable time); added a clear 1-line `#absCtx` basis strip inside `#absPanel`, separated `#absLeg` from `.absNav`, folded the weekly hours ladder (`.absLadFold`) with a 1-line weekly summary when healthy, and folded paste/file/folder controls under `<details id="hrImportFold">` (while keeping global Ctrl+V paste active).
- **Demand Events UI polish (`#evPanel`, `#mxEv`):** Added `Wave type` (`Single spike` vs `Rolling campaign`) + `Week (6d)` length button to `#evGuess`, live-save when editing size/length/wave-type of an existing unlearned kind, `+ dates` focuses the date picker directly, and added direct 1-click entry `📣 Planned demand events` inside the Matrix `⋯` menu (`#mxEv`).
- **Tests:** Extended `tests/browser/report-format.js` with all-sections-including-`traj` regression guard and active+upcoming summary row verification.

### 🧮 Cycle 2: 12-Aspect Deep Audit (incl. Stochastic Queueing/OR & Time-Series/Stats Professors)

*As a WFM analyst and operations lead, I want the queueing math, attrition dynamics, time-series models, persistence layer, and responsive toolbars to hold up under graduate-level mathematical scrutiny and daily floor use across every screen.*
Given all 8 pages audited across 12 aspects (original 10 + Prof. of Stochastic Queueing & OR + Prof. of Time-Series Econometrics & Empirical Bayes) over 4 token-lean rounds / 3 surgical fix waves, Then overall quality rose from `93.46` to `97.66` (`45/96` cells at `99/100`, `99/100` Data Integrity on all 8 pages, all toolbars single-row `L1` in HE & EN), and all 6 automated test suites pass 100%.

- **Stochastic Queueing, Optimization & Attrition (`math_queue_or`):**
  - Added exact Erlang-C / fluid-limit asymptotics in `erlangA()` for extreme patience (`x > 1e5 || y > 1e5`), eliminating 200k-term truncation in `lnKummerA()` and subtraction cancellation; added degenerate `volume/ahtSec/targetPct <= 0` guards in `evalInterval()` & `requiredAgents()` plus 100% saturation cap for both Erlang-A and clinic/Erlang-C modes.
  - Enforced `tsf <= ar` monotonicity after `slotBias` across `computeDay()`, `trendDayStat()` (incl. `tsf60`), and `hirePlanRaw()` `evalMonth()`.
  - Upgraded baseline and post-floor graduate attrition in `projHcAt()` and `hirePlanRaw()` (`stay(mo)` / `per(x,mo)`) from linear decay (which could go negative on long horizons) to compound exponential survival `(1 - attr/100)^(d/30)` with 100% parity across Recruitment, Outlook, and Trends.
  - Fixed `hirePlanRaw()` productivity headcount `Np` to use modeled answer rate instead of treating a TSF target as answer rate; upgraded `breakPlan()` with strict non-overlap on paired & 3rd+ breaks plus exact joint convex marginal cost when paired breaks share a 30-minute bucket; aligned `generateIronBaseline()` `gainAt` with `halfHoursBetween` and constrained surplus pool placement within valid `u.segs`; unified Friday rotation weighting across `computeWorkforce()` (`unTot`) and `ironGap()` (including iron-only reps and weekly `schedRows`).
- **Time-Series Econometrics & Statistical Learning (`math_timeseries_stats`):**
  - Replaced 3-point cache keys with full-series FNV content hashes in `mixedForecast()`, `seasonalForecast()`, and `enhancedProphet()` (eliminating pre-holiday `preAt` cache collisions); aligned `dsArr` alongside `y > 0` in `seasonalForecast()`; passed `ctx.ds` in `preDaily()`.
  - Removed oracle future-volume leakage in `backtestModel()` for `ahtVolCoup` (now uses strictly causal `combForecast(dayVols.slice(0, tr), h)`) and passed calendar-normalized `dailyNorm` from `forecastDay()` to match `ahtVolCoup`'s `refV`.
  - Reordered `holFactor` computation before `cuEvents`/`rtParam` in `rebuildLearningSeries()` (fixing first-load non-idempotency in `exp(ds)`), pruned detected anomalies from `dayTot` immediately after `detectAnomalies()`, included `preAt(x.ds, 1)` in `fastState()` expected demand, guarded `state.exceptions?.has(ds)` and `r.aht > 0` in `occMaxHist()` (with `(n-1)*0.95` quantile indexing) & `prodBacktest()` (pairing `A` only on `login > 0`), keyed `extCalTag._c` by `holOverride["Av|9"]`, and fixed short-file `netHrs=0` in `trendDayStat()`.
- **Engineering, Persistence, UI & A11y:**
  - Deep-cloned `T.policy` in `teamApply()` and `window.WFM_TEAM` in `teamSave()`; made `loadData()` stage unpacked structures atomically and call `inputsLoad(false)` even when `PERSIST_DATA` is absent; added quota-full error toasts (`ok=false`) in `saveState()` and `saveData()`.
  - Collapsed Empty Matrix from `794px` to `78px` by removing `mxFit` when empty; reconciled `ensureEmptyState("recruit")` cohorts-only branch; tightened `.tbBar` so every toolbar on Matrix, Workforce, Scheduler, and Breaks renders on a single line (`L1`) in both HE and EN; promoted Workforce's Scheduler handoff to `.btn.navy`; styled `#teamSave` as `.ghost` when empty and `.navy` when shareable; made dropzones (`#dzForecast`, `#dzRoster`, `#dzSchCon`) keyboard-accessible (`role="button"`, `tabindex="0"`, Enter/Space), localized `aria-label`s for Matrix/Scheduler/Workforce/Trends controls, moved `occBandTip` to `I18N`, and removed nested `tabindex="0"` from `.info` inside `<summary>` / `#wfKpiRecT`.
- **Verification:** `146/146` unit tests + `design-rules.js` (0 violations) + `recruit-reconcile.js` + `report-format.js` + `team-settings.js` + `smoke.js` ALL PASS.

### ✨ 10-Aspect Quality, Integrity, A11y & UX Polish Across All 8 Pages

*As a WFM planner and call-center manager, I want every page to reconcile numbers accurately, speak plain floor language in both Hebrew and English, give a 1-line zero-click brief before dense grids, and work cleanly with keyboard navigation and valid bounds.*
Given all 8 pages (`home`, `matrix`, `trends`, `recruit`, `workforce`, `scheduler`, `breaks`, `settings`) in both HE and EN (empty and loaded), When audited across 10 aspects (System Design, Data Integrity, UI, User Journey, UX, Product, Cognitive Load, A11y/Bilingual, Resilience, Operational Trust) over 7 iterative rounds, Then overall quality rose from `87.5` to `97.7` (`34/80` cells at `99/100`), unlabeled inputs dropped from `36+` to `0`, `?` placeholders dropped to `0`, and all 6 automated test suites pass 100%.

- **Data Integrity & System Design:** Fixed inline `//` comment in `hirePlan()` restoring 12 cache-key inputs; unified `wholeWorkforceHc()` across Home/Settings/Recruitment; stopped `ironGap()` from inventing 55h/wk for reps missing from loaded Iron; added `friW` weighting to Friday leave in `computeWorkforce()`; aligned `ceRenderLive()` and `projectedMetricDelta()` with `computeDay()` (`effShareAt`/`traineeAt`/`slotBias`); preserved split shifts in `renderIronDays()` and `explainDay()`; honored `hcOverride` in `lensScale()` when `capLens !== "real"`; computed `rcReportHtml()` trajectory directly from `hpBase` instead of scraping `#trajList`; converted `reqMemo` to LRU, bounded `state._why` (800), cleared `extCalTag._c` in `holChanged()`, precomputed `computeDay()` once in `brkAutoCap()`/`brkAlts()`, and cleared `wfmTeamBase`/`wfmTeamAt`/`wfmAnalyst` + IndexedDB `wfmSim` on workspace reset.
- **Zero-Click Briefs, Floor Language & Journey:** Added 1-line `.execBrief` strips on Home, Matrix, Trends, Workforce, and Scheduler; cleaned Rule-12 floor terminology and question titles in EN & HE I18N (`roTitle`, `trendsTitle`, `wfKpiUtil`, `wfValTitle`, `schTitle`, `schPoolTitle`, `brkTitle`, `injCardTitle`, `injGo`, `setAttr`, `setMpt`); persisted `matrixView`/`trendFrom`/`trendTo`/`brkDate` in `saveData()`/`loadData()`; added 1-click workflow handoffs (Workforce → Scheduler, Scheduler → Matrix/Breaks + `↶ Undo adopt`, Matrix Optimized → Scheduler, Trends → Matrix, Recruit What-If → Settings); defaulted `brkDay()` to the active sidur week when today has no sidur shifts.
- **UX, A11y, Contrast & Resilience:** Fixed `ensureEmptyState()` EN/HE refresh + partial-data gating + empty Recruit phantom `60 → 53`; added inline `#kpiHc` scope hint & validation toast when 🎧 skill filter is active; fixed `#cellEditor` `#ceAgRow` leak, Enter-to-apply, `#ceFut` default on history cells, and Trends `Ctrl+Z` + `saveData()`; labeled all 36+ inputs (`for`/`aria-label`/`dpUpgrade`), mirrored RTL chevrons, added `aria-expanded` on `.splitbtn`, keyboard activation on Matrix/Trends/Treemap/`#brkWk`/`#wfNoIron`, contrast ≥ 4.5:1 across all status/treemap/break tokens, clamped numeric Settings & Breaks inputs, and folded secondary cards (`#wfIronCard`, `#wfIronChg`, `#wfFriIn`, `#whatIfCard`, Settings feedback).
- **Verification:** `146/146` unit tests + `design-rules.js` + `recruit-reconcile.js` + `report-format.js` + `team-settings.js` + `smoke.js` ALL PASS.

### 📄 Recruitment Actuals Input, Zero `?` Marks & Scenario Checkboxes in Executive Report

*As a recruitment & training lead, I want exported executive report tables to never show `?` marks, to pick via checkboxes whether to export without improvements, with improvements, or both, and to enter actual reps directly on the Recruitment page (both per course and today's actual headcount) so every number reconciles cleanly into the executive summary.*
Given a Recruitment page with courses, Iron/Sidur and What-If sliders, When I type actual reps on any course (including upcoming courses or `0`) or edit today's actual headcount inline on `#kpiHc`, and choose baseline-only / improved-only / both checkboxes in `#rcRepMenu`, Then the exported report contains zero `?` characters (`—` + quiet footnote only when a started course has no actual count), all sections (`kpi`, `mon`, `plan`, `wi`, `out`, `gantt`) strictly follow the checked scenario(s), and manual headcount keeps required staffing invariant while widening/narrowing the gap and pulling seamlessly into `rcReportHtml()`.

- **Zero `?` marks & honest totals reconciliation (`rcReportHtml`):** Replaced literal `"?"` in `listOf` with `"—"` (DESGIN Rule 29), added a quiet 1-line note only when started courses lack actual counts, and surfaced an actionable `#rcValid` chip to jump straight to any started course missing actual reps.
- **Scenario checkboxes in Executive Report menu (`#rcRepMenu`, `repScen` → `settings.repScen`):** Added `[✓] בלי שיפור` / `[✓] עם שיפור` (`Without improvements` / `With improvements`) checkboxes (at least one always checked; updates in-place without closing the dropdown). Honored consistently across `kpi`, `mon`, `plan`, `wi`, `out`, `gantt`, and header `basis`.
- **Actual reps input on Recruitment + full propagation to Executive Summary:**
  - **Per-course actuals (`cohCount`):** Removed the `disabled` block on upcoming courses in `renderCohortTable()` and stopped `normCourse()` from deleting `c.count` on future courses; supports explicit `0` (`crsReps`, `listOf`, `miss`).
  - **Actual current headcount (`#kpiHc` / `#kpiHcEdit`):** Added low-noise inline edit on `#kpiHc` synced 2-way with Settings (`hcOverride` / `syncHcUI`, with 1-click `↺` restore to Iron/Sidur); fixed `recruitPlan()`, `scopeHc()`, `hirePlanRaw()`, `wiWeekIvs()`, and `lensScaleRaw()` to honor `hcOverride` with exact physical scaling (`hcMul = hc / fileHc`) so required headcount `N` stays invariant while gaps and projected AR update accurately everywhere.
- **Tests:** Extended `tests/browser/recruit-reconcile.js` and `tests/unit/recruit-reconcile.test.js`.

### 🔍 Friday billing uplift (`domFactorFri`), Forecast Explainability (`openFcExplain`) & Settings-only API UI

*As an analyst, I want billing peaks that fall on short Fridays (e.g., 11th of the month) to reflect Friday's real relative surge, to click any forecast day to verify why the number is valid with real historical precedents and a 1-click explanation for the call-center manager, and to keep optional Live API connectors tucked cleanly inside Settings instead of cluttering daily screens.*
Given the 4-year real history (`2023_2026_nov.csv`) forecasting Hanukkah week (`2026-12-06`–`2026-12-11`), When Friday falls on billing day 11 (`2026-12-11`, actual `1,211`), Then `domFactorFri[11]` learns Friday's true `+68%` billing uplift (zero-ripple on all other days/series), improving Friday's forecast from `888` (`-26.7%`) to `1,156` (`-4.5%`) and full-week WAPE from `3.95%` to `2.68%`; clicking the forecast total opens a plain-language breakdown with real past dates (`11-Jul-2025: 1,448`, `11-Aug-2023: 1,493`) and 1-click Copy; and Home/Recruitment/Auto-Scheduler show zero API buttons.

- **Zero-ripple Friday billing factor (`domFactorFri`, `domFactorAt`).** When ≥ 3 clean Fridays on day-of-month `d` diverge from pooled `dom[d]` by ≥ 15% (e.g., day 11 `+68%` and day 12 `+21%` on a short 5-hour Friday), smooth Empirical Bayes shrinkage applies on forecast days & fast-lane expectations only — leaving `state.series` and all Sun–Thu days bit-for-bit unchanged.
- **1-click Forecast Explainability (`openFcExplain`, `fcExplainData`, `fcExplainText`) — bilingual EN & HE:**
  - Accessible from Matrix daily forecast totals, Date Trends hover `🔍` button & `#cellEditor` (`🔍 Why this forecast?`), and Analyst Mode `anTag` badges — zero visual noise at rest.
  - Shows a plain-language sanity verdict (`✅ Valid & explained` vs normal range vs level shift), step-by-step waterfall (only active drivers), real comparable past dates from the loaded file, model accuracy strip, and a 1-click **"📋 Copy explanation for manager"** button.
- **Settings-only API Connectors UI (DESGIN Rule 1 & Rule 7).** Removed all 7 scattered `🔌 Connect API` triggers from Home, Recruitment, Auto-Scheduler, Hourly modal, and Friday rotation card; consolidated cleanly under `#setApiBtn` in Settings (all 7 channels, `window.WFM_CONNECTORS` API, and `#apiChip` error-only banner remain intact). Updated `tests/browser/api-connectors.js` and `tests/unit/academic-models.test.js`.

### 🔮 Enhanced Prophet (`Models.volume.prophet2`) — multi-changepoint log-scale trend + joint seasonality

*As a planner, I want an Enhanced Prophet model that detects regime shifts anywhere in history, resists outlier weeks, and jointly models multi-year annual seasonality while damping multi-month slope extrapolation, so that medium- and long-horizon forecasts become even more accurate without altering the existing `prophet` model or adding UI controls.*
Given the 4-year real history (`2023_2026_nov.csv`) and 12 synthetic call centers (`forecast-bench.js`), When `prophet2` is added to `Models.volume`, Then standalone `prophet2` ranks **#1 overall of all 12 volume models** across 1–13 weeks on real data (`10.98%` vs `ensemble5` `11.08%` and original `prophet` `11.82%`), system-wide 37-cut `rolling-bench.js` improves further (`regular 9.40% → 9.19%`, `holiday 9.50% → 9.48%`, `after 12.28% → 12.27%`, `all 9.67% → 9.54%` with `-0.3%` near-zero bias), and `forecast-bench.js` improves on next week (`6.08% → 6.04%`), months ahead (`7.56% → 7.54%`), half-hours (`9.86% → 9.83%`), and random spike peaks (`6.65% → 5.45%`).

- **Strictly additive (`enhancedProphet` → `Models.volume.prophet2`, existing `prophetLike` untouched; EN & HE labels + Settings model guide `lgM_*` entries):**
  - Log-scale multiplicative formulation (`log y`) solved **jointly** in one design matrix via `solveSmallLin`: continuous piecewise-linear trend with `K = 2..8` candidate changepoints across `[0.15, 0.85]` + 2-harmonic annual Fourier seasonality when `n ≥ 52` weeks.
  - 3-iteration weighted **Huber IRLS** (outlier resistance) + **Laplace-like sparse IRLS** on changepoint deltas `δ_j` + mild recency weighting (`0.992^(n-1-i)`) + damped forward extrapolation (`φ = 0.85`, preventing Meta Prophet's multi-month overshoot).
  - WeakMap-cached per `allSeries` (zero persisted storage; `< 5 ms` fit).
- **Tests:** Extended `tests/unit/academic-models.test.js` with `enhancedProphet` tests (short fallback, bend changepoint flattening, 3× Huber spike resistance, multi-year joint Fourier seasonality, speed, and EN/HE I18N parity).

### 🧠 Research-backed additive forecasting models, localized calendar effects & short-history shrinkage

*As a planner, I want the automatic per-horizon model selector to draw on academic call-center models (cross-weekday shared level, adaptive top-3 ensemble, multi-year annual seasonality, volume-coupled AHT), reflect recurring minor/Islamic working holidays without perturbing normal days, and avoid overfitting billing factors on short histories, so that out-of-sample forecast accuracy improves across both 4-year real data and new centers with zero extra controls.*
Given a 4-year operational history (`2023_2026_nov.csv`) or any of 12 synthetic call centers (`forecast-bench.js`), When the app auto-selects models per horizon (`rankModels`), Then all existing models remain 100% untouched, real 4-year rolling WAPE improves across `regular` (`9.73% → 9.40%`), `holiday` (`9.61% → 9.50%`), `runup` (`9.51% → 9.46%`) and `all` (`9.92% → 9.67%`), and synthetic 12-center WAPE wins 33 of 36 scenarios (`next week 6.60% → 6.08%`, `coming month 7.26% → 6.45%`, `months ahead 8.39% → 7.56%`, `half hours 10.26% → 9.86%`).

- **Four additive models registered in `Models.volume` / `Models.aht` (existing 9 volume + 4 AHT models untouched; zero new UI controls; EN & HE labels in `I18N`):**
  - `mixed` (`mixedForecast` — Ibrahim et al. 2016; Weinberg, Brown & Stroud 2007): strictly causal cross-weekday shared EWMA latent level blended with `combForecast` via horizon-decaying weight.
  - `ens3` (`ens3Forecast` — Makridakis M4 / Stock & Watson 2004): adaptive inverse-squared-WAPE blend of the top 3 diverse base families (`theta`, `sqrtses`, `holt_damped`, `wavg4`, plus `prophet` for `h ≥ 2`).
  - `seasonal` (`seasonalForecast` — TBATS / Taylor 2010): ridge-regularized 2-harmonic annual Fourier seasonality + Theta/Prophet blend, gated to medium/long horizons (`h ≥ 3`) and multi-year history (`n ≥ 52` weeks) so it never overlaps short-term run-up or fast-lane adjustments.
  - `volcoup` (`ahtVolCoup` — Batt & Terwiesch 2017): strictly causal volume-coupled hierarchical AHT that gently scales `ahtHier` on forecast volume surges when historical volume–AHT elasticity is positive.
- **Localized minor Israeli & Islamic working-holiday layer (`extCalTag`, `extAt`, `calExtFactor`) — Hanukkah-style zero-ripple design:**
  - Data-learned Empirical Bayes factors for Purim, Shushan Purim, Tisha B'Av, Lag BaOmer, Sep 1, Eid al-Fitr (3d), and Eid al-Adha (4d) when `autoHolidays !== false`, ≥ 2 past occurrences, and learned effect ≥ 4%.
  - Applied on forecast days and fast-lane expectations only (never divided out of `state.series`, and automatically inactive on `holidayDates` and `preDates` run-up days), so no unrelated day moves and zero double-dipping occurs.
- **Conditioned Chol HaMoed intraday shape (`forecastDay`):** On weekday Chol HaMoed days (`di ≤ 4`) with `≥ 4` past CHM weekdays, blends 65% historical CHM half-hour profile with 35% regular weekday shape (Shen & Huang 2008).
- **Short-history Empirical Bayes `calcDom` shrinkage:** When a calendar day has `< 8` monthly observations (short/new call centers), applies smooth shrinkage `kap = 6 / (1 + ((raw − 1)/0.07)^4)` to suppress 31-parameter overfitting noise while preserving genuine `≥ 12%` billing peaks at full strength; multi-year files (`≥ 8` obs/day) keep the exact unshrunk median.
- **Tests:** Added `tests/unit/academic-models.test.js` (causality, `h ≥ 3` gating, volume-AHT coupling, `extCalTag`/`calExtFactor` zero-conflict, registry & EN/HE I18N parity).

### ⚡ Returning-calls (`↩`) instant & monotonic toggle + `.info` (`i`) tooltip polish

*As a planner, I want toggling "↩ Returning calls" off to respond instantaneously and only reduce (never increase) forecast calls, and clicking an `i` tooltip inside a collapsible card header to show the explanation without folding the card, so that scenario checks feel trustworthy and effortless.*
Given a 4-year history file (`2023_2026_nov.csv`), When I toggle `↩ Returning calls` OFF and back ON, Then the toggle completes in `< 50 ms` (down from ~1.5 s full rebuild), every forecast day's calls with `↩` OFF are strictly `≤` with `↩` ON (zero inverted spikes), and clicking `.info` inside `<summary>` opens `#tipFloat` without collapsing the card.

- **Root cause & fix (`cuToggle`, `rebuildLearningSeries`, `fastState`).** Previously, turning `cuOn` OFF stopped stripping past comeback spikes (`state.cuAmt`) from history and stopped stripping past callbacks from `fastState`'s 10-day window — AND called `rebuildLearningSeries()` + `memo.clear()` synchronously on every click, causing both ~1.5 s lag and an inverted upward jump in forecast calls. Historical comeback cleaning now stays invariant (matching holiday/anomaly cleaning), so `cuToggle()` only clears `fcCache` (`42 ms` / `38 ms` on 4-year CSV) and is strictly monotonic (`OFF ≤ ON` on all forecast days). Verified by `tests/browser/forecast-events.js` (13/13 sets), `tests/browser/ar-note.js`, and 4-year monotonicity benchmark.
- **`.info` (`i`) tooltip polish across all 8 pages.** Enlarged to `17×17px` with hover feedback, refined `#tipFloat` dark translucent sheet + `Escape` dismissal, and prevented clicks on `.info` inside `<summary>` from accidentally toggling `details.foldCard`.

### ✨ Apple-Grade Design Polish, Storage Durability Guard (Rule 41) & Live API Connectivity (`WFM_CONNECTORS`)

*As a planner / WFM lead, I want every page of the simulator to feel calm, responsive and Apple-grade (2 font weights, zero overlapping labels, 1-row 1024px header, document-anchored footer, quiet tables), keep multi-year history safely inside browser storage, and connect any data input to a live API or custom adapter through the same parser, so that daily work is effortless today and ready for automated enterprise feeds.*
Given all 8 pages in HE & EN at 1440×900 and 1024×768 with real multi-year history + sidur/iron + courses, When I navigate across every page, reload the browser, or ingest JSON via `WFM_CONNECTORS.ingest()`, Then `design-rules.js` reports 0 offenders, every page uses strictly 2 font weights (`400`/`700`), Trends emoji noise drops 5× (`53 → 11`), Workforce bar labels never collide with the need line, 3-year storage stays at 21% of quota (`1.09M / 5.2M`) with 100% reload survival, and all 7 data channels support opt-in REST/adapter sync with secrets isolated to `sessionStorage`.

- **Apple-grade visual & layout craft across all 8 pages (DESGIN rules 26–35).**
  - **2-weight typography discipline**: Added `b,strong{font-weight:700}` and consolidated all `font-weight:600` → `700` across CSS/JS, bringing all 8 pages from 3–4 weights (including browser-computed `900` on Recruitment) down to **strictly 2 weights (`400`/`700`)**; snapped ad-hoc font sizes and border radii onto clean tokens (`--r-xs:4px`, `--r-sm:8px`, `--r-md:12px`, `--r-pill:999px`, `--shadow-sm`, `--shadow-md`, `--bg:#f4f6f9`).
  - **1-row responsive header down to 1024px**: Compacted header/nav spacing and ellipsized `.brand` subtitle below `1180px` (full title on hover), eliminating 2-row wrapping on 1024×768 laptops.
  - **Document-anchored footer (`#footerBar` + `#stripe`)**: Replaced `position:fixed` + `padding-bottom:78px` with a flexbox page shell (`body.mxFit` keeps Matrix 100vh lock cleanly) — reclaiming 78px of viewport and eliminating mid-page slicing on scrollable pages and full-page screenshots.
  - **Targeted page fixes**: Date Trends hides per-row `📈` until row hover/focus (`53 → 11` emoji) and moves `holPill` to CSS classes; Workforce fixes `.ibB .ouLbl` overlapping `.ibN` orange forecast line (`z-index:3` + halo) and folds `#wfValCard` by default (`2050 → 1909px`); Recruitment upgrades `#kpiHcSkills` chips to `.hcChip` (`min-height:24px`, fixing undersized button targets) and folds `#injCard` by default with live `#injSum` headcount summary (auto-opens when simulations exist).
- **Browser storage budget & durability rule (`DESGIN.md` Rule 41 + Workspace Reset fix).**
  - Audited 3-year real history (`2023_2026_nov.csv`, 1,189 days) + week-27 `.xls` + 10 courses: `1,089,433` chars (**21.0% of ~5.2M ceiling**), **100% reload survival**.
  - Codified Rule 41 in `DESGIN.md` and `AGENTS.md` (no persisted caches, compact `daysPack` v2, layered keys, clean reset). Fixed `#confirmYes` workspace reset to also remove `PERSIST_IN` (`wfmSimInputs`), `PERSIST_SRC` (`wfmSimSrc`), and `sessionStorage.wfmSimApiSecrets`.
- **Live API Connectivity Infrastructure (`window.WFM_CONNECTORS`, `API_CONNECTORS.md`).**
  - Unified, opt-in API bridge wired into **every data input surface** across all 7 channels (`fc`, `sidur`, `commit`, `unav`, `cons`, `courses`, `fri`) — Home dropzones + hub, Auto-Scheduler constraints, Recruitment courses, Hourly modal, Friday rotation card, and Settings.
  - Supports REST (`fetch` + timeout + Bearer/API-Key/Basic/Custom auth), nested JSON `dataPath`, `fieldMap`, CSV/XLSX binary responses, custom corporate adapters (`WFM_CONNECTORS.registerAdapter`), programmatic `WFM_CONNECTORS.ingest()`, per-channel JSON schemas, and config JSON export/import.
  - Privacy & silence: zero network calls unless configured and synced; `apiConnectors` excluded from `wfm-config.js` (`TEAM_SKIP`); auth tokens live only in `sessionStorage`; `#apiChip` stays hidden unless a configured connector fails.
- **Complete Page-by-Page User Stories & Tests.** Added full 8-page + API User Stories matrix to `DESGIN.md`; added `API_CONNECTORS.md`, `tests/unit/api-connectors.test.js`, and `tests/browser/api-connectors.js`; updated `DATA_PRIVACY.md` and `AGENTS.md`.

### 🎯 Recruitment reconciliation, Executive Brief & speed boost (DESGIN rules 36–40)

*As a recruitment & training lead, I want every number across Recruitment, Date Trends, What-If and the executive report to agree from one model and export a concise management brief without deleting sections in Word, so that management sees one clear, fast, indisputable picture.*
Given a history file, an iron workbook and active + upcoming courses, When I open Recruitment or export the Executive Brief, Then headcount across the plan, Outlook and Trends lens reconciles within 1 rep, active courses are counted without double-counting graduated ones, the brief omits redundant sections and internal formulas, and opening/exporting finishes under 200 ms.

- **Single source of numerical truth (DESGIN rule 36).**
  - Unified `projHcAt()` + `cohortRamp()` (30-day ramp-up, 50% → 100%) across `hirePlanRaw`, `hcAtDay`, `lensScaleRaw`, `whatIfCurve` and `rcReportHtml`.
  - Fixed `hirePlanRaw` dropping active courses (`start < today < floor`) from expected headcount and `nextSlot` overlap checks (only courses with `start >= today` can be added to or cut).
  - Fixed `lensFrom()` anchoring to an older `maxDate` when today's Iron is loaded — stopping double-counting of courses that already graduated between `maxDate` and `today`.
  - Fixed `whatIfCurve` freezing a single week (`wiSun`) and ignoring hourly availability: now simulates each future week's real forecast demand with `scenEff()` (hourly no-shows + unavailable time), sustained target crossing (`meetWeek` never tripped by a 1-week holiday dip), and shows projected reps on hover.
  - Fixed `hirePlanRaw` monthly needed reps using the call-weighted daily staffing ratio (100% idempotent; resolves holiday-mix months like Pesach where quiet Chol HaMoed days previously masked a monthly AR shortfall), plus `computeTrajectory` no longer dividing by a stale `settings.headcount` and `hiringProfile()` reading the upcoming forecast week instead of a past browsed week.
- **Executive Brief consolidation & Recruitment validations (DESGIN rules 37–38).**
  - `#rcRepMenu`: one-click **🎯 Executive brief** (default) vs **📋 Full analysis** preset above the checkboxes. Brief keeps the manager-ready sections (`kpi`, `mon`, `plan`, `wi`, `gantt`) and strips internal `.how` formula paragraphs, redundant Outlook, shadow price and 3-row course limits (all 1 click away in Full analysis).
  - Reconciled report numbers: `kpi` computed directly from live state (never scraped from DOM), showing today's team · Month 1 needed · exact gap; `repHowKpi` fixed; `mon` capped at `planTo()`'s month (matching the header date) using `projHcAt` + `scenEff`; `plan` adds an Expected AR/TSF column matching `mon`; header carries the `⏱` hours basis.
  - Silent-when-healthy validation strip `#rcValid` on Recruitment (flags location-rule overlaps, `planTo > horizonISO`, or untagged upcoming courses with 1-click jump), plus on-screen surplus reduction pill (`hpCut`) and Expected AR in clicked month detail.
- **Performance (DESGIN rule 40, measured BEFORE → AFTER on real 3-year data + week-27 `.xls` + 10 courses).**
  - `ahtHier` `WeakMap` cache per `allSeries`, per-weekday static cache in `forecastDay`, `requiredAgentsMemo` in `computeDay`, bounded `sundayOf`/`addDays` caches, zero-allocation cache keys, and lens flip in `rcReport` without wiping `memo` or double-rendering the DOM.
  - Measured: `recruit_1` **1,229 → 57 ms (21.6×)** · `forecastDay` 90 days cold **345 → 6 ms (57.5×)** · `rcReport` full flip **2,108 → 154 ms (13.7×)** · `rcReportHtml` with sliders **1,333 → 178 ms (7.5×)** · `renderTrends` monthly **126 → 19 ms (6.6×)** · 3-year CSV ingest **2,517 → 1,061 ms (2.4×)**.
- **Standards & Tests.** Added DESGIN rules 36–40 (from the owner's production playbook); added `tests/unit/recruit-reconcile.test.js` and `tests/browser/recruit-reconcile.js`; updated `tests/browser/report-format.js` for Brief + Full presets. All 129 unit tests + `design-rules.js` (0 offenders) + browser suites pass.

### 🎨 Design cook run (1h, cook/BRIEF.md · cook/ROUNDS.md · DESIGN_UPGRADE_PLAN.md)

*As a shift manager, I want the loudest thing on screen to be the one that's most wrong, so that my eye goes there first.*
Given a week where every half hour is under the target, When I open the matrix, Then the daily row says it once in red
and the cells share one quiet shade — only cells ≥ 18 points under stay loud. Measured by `tests/browser/design-shots.js`.

- **Alarm flood (ISA-101).** Matrix (`mxBands` → `flood`, `tier-flood`) and Date Trends (`trFlood`, `.goalBar.fl`): when ≥ 3 of 4
  cells / days are under and the spread is too narrow to rank, the moderate ones share one quiet shade; the summary row stays loud.
- **Quiet normal (rule 26).** On-target matrix cells are white (green in the text); break places are navy, not green; the healthy
  breaks tile is white; the 66-square strip shows only when someone is missing a break; the validation to-do rows lose their fill;
  Recruitment's trajectory keeps ONE boxed line (the decision).
- **No mark that argues with the %.** "More than the model sizes for" on a cell under the target = a hollow ■ with its own key
  (`legOverSoft`), the mirror of the hollow ● that already existed.
- **The measured floor (rules 27–29).** `body{font-variant-numeric:tabular-nums}`; rem font sizes on a scale (.62 · .72 · .8 · .86 ·
  .95rem), weights 800/900 → 700, 500 → 400; summary / link buttons / chips / `.btn` / `.seg` ≥ 24px; switches 42 × 24 and ON
  fills its track (`--sw-on`).
- **The journey.** Home with data: the drop boxes become status cards, the hero one line, and ONE next step "Open the weekly
  matrix". Date Trends: "Forecast" / "Actual" as one heading row where the zone starts (rule 22), the CSV keeps the mark.
- **More room for the matrix.** Its key shows only the marks on the grid now (`.mxLeg`, one `:has()` rule per key), in short
  words ("תת־איוש", "עודף לפי המודל · מתחת ליעד"); each full sentence and "click a cell to edit" moved to the hover. Two lines → one;
  the grid takes the height.
- Measured (HE, 8 pages): font sizes per view 7–17 → 5–11; targets < 24px 128 → 12; numbers without tabular digits 55 → 0.

### ⏱ No-shows: what to give, and why (NOSHOWS_INPUT_SPEC.md)

*As a planner, I want to see that no-shows are the gap between the committed hours and the login, load the committed
hours where the window says they are missing, and paste the no-shows of the last days the files don't hold yet, so that
the model learns from the newest real value.* Given the history file and no committed hours, When I open ⏱ No-shows by
hour, Then one line says what is missing and ONE filled button loads it; When I paste a past day, Then it is measured
"✎ yours", the model learns from it, and ↶ takes it back.

- **The ladder first (DESGIN 16, 23).** The no-shows tab opens on the week as bars: the whole bar = committed hours, navy =
  reached login (the ⏱ login in use; lighter = forecast), hatched = didn't reach login = no-shows; hours, sums. Without any
  committed hours: one row — "1,700h reached net login — out of ? committed hours".
- **The window by where the user stands (rule 25).** No history → load it · no committed hours → "📂 Load committed hours"
  (the one filled button) + ⬇ an example + 📁 its folder · healthy → silence, and the window says what no-shows ARE.
- **Two inputs, two names (rule 10).** "📂 Committed hours" (the denominator — measured from then on) and "📂 No-shows from a
  file" / the paste line ("past days teach the model, days ahead are yours"). The committed-hours file still loads from
  anywhere it is dropped.
- **A pasted PAST day teaches the model** (the owner: the login reaches yesterday at best, the user's count is the newest
  real value): `settings.absObs` {"ds|HH:00": %} → `absHist` as measured days (each hour on its committed hours when known);
  the model runs from 3 such days even before the committed-hours file. A day the files measure always wins; pasting over
  one is refused in plain words. A day ahead = your own number, as before. Before → after in the note ("no-shows next week
  9% → 22.5%") + ↶; loading the committed hours in the window says the same, with ↶.
- **Settings › 🤖 the model per horizon.** When the horizons pick different models, the list says "🤖 Automatic — by how far
  ahead" and the line under it names each: "Week 1: … · weeks 2–4: … · weeks 6–13: …". (On the owner's file Settings said
  "4-week weighted" while weeks 2–13 already used ensemble 5 / Prophet.)
- Test: `tests/browser/noshows-input.js` (EN + HE); `hourly-absence.js` / `hour-paste.js` updated.

### 🕯 The missing eves + the quiet weeks before a holiday (B and C of HOLIDAY_FORECAST_SPEC.md)

*As a planner, I want Erev Rosh Hashana and Erev Sukkot forecast as the short days they are, and the week after Pesach
and the Tishri holidays at its real level, so that I neither staff a full day for a quarter of the calls nor open the
week after a holiday short.* Given the history file, When I open the week of an eve, or the week after a holiday, Then
the eve is forecast at its learned share and the week after stands on the level the quiet run-up didn't drag down.

- **B · the eves.** 29 Elul (ערב ראש השנה) and 14 Tishri (ערב סוכות) are eves in the calendar (they were forecast as full
  days: 2024 +614%, 2025 +402%). An eve learns per Friday / weekday (`eve|F` ≈ 70% of a Friday, `eve|W` ≈ 23%); with
  fewer than 2 past Friday eves a Friday eve = a regular Friday (no guess).
- **C · the run-up.** The 2 weeks before Pesach and the Tishri holidays run quieter in every year of the file (≈ 85% /
  90%). Those days learn their own share (`state.preFactor`, only when every past year ≥ 2 ran under 97%) and teach the
  regular series at their normal level; a future run-up day = × the share. A holiday day of such a season stands on the
  level as the season left it (the series with its run-up put back) × its own factor — the holiday days keep B's level.
- **Fixed on the way:** the Friday-eve default had been placed between Hanukkah's `if` and its `else` — a file with no
  past Hanukkah would have forecast Hanukkah at Chol HaMoed's share.
- **Proof** (the owner's 2023–2026 file):
  - `rolling-bench.js` (37 cuts, every 4 weeks, the next 14 days), WAPE vs main: regular 10.3 → 9.7 · holiday days 23.0
    → 9.6 · the run-up 14.0 → 9.5 · the week after 14.0 → 12.2 · all 11.5 → 9.9.
  - `holiday-bench.js` (27 holiday stretches, a week ahead): holiday days 23.2 → 14.7 · the week after 16.7 → 14.7 ·
    the 2 weeks before 11.8 → 10.4 (the file's own forecast: 25.2 · 12.6 · 14.1). No stretch worse than main by > 10 pt
    (the most: Erev Yom Kippur 2026, 21.7 → 27.4).
  - The model test itself: every volume model's error drops at every horizon (next week 5.7 → 5.1, 2–4 weeks 7.1 → 6.3).
- `holiday-bench.js` / `rolling-bench.js` show a progress bar (runs · elapsed · left).

### 🕎 Hanukkah learns its own share (A of HOLIDAY_FORECAST_SPEC.md)

*As a planner, I want Hanukkah week forecast from what Hanukkah did in past years, so that I staff it neither like a
regular week nor like Chol HaMoed.* Given a history file with past Hanukkahs, When I open Hanukkah week, Then each day =
the regular forecast × Hanukkah's own learned share, and every other day forecasts as it did before Hanukkah was added.

- Level "vac" (a working holiday that learns), one row in the holidays table. Learned per Friday / weekday against the
  weeks around each day. Shrunk toward the Chol HaMoed factor by the number of past Hanukkahs: (Y·f + f_chm) ÷ (Y + 1).
  None in the file → the regular forecast. Hanukkah days keep teaching the regular series.
- Proof (the owner's 2023–2026 file, `tests/browser/holiday-bench.js`, 3 Hanukkahs):
  - A week ahead: WAPE 12.9% → 6.6%, bias −12.8% → 0.0% (the file's own: 19.4%, +19.4%).
  - Two weeks ahead: WAPE 11.7% → 5.9%.
  - Better in every year at both horizons.
  - 1 of 42 days worse than as Chol HaMoed by > 10 pt: Friday 15-Dec-2023, the year with no past Hanukkah to learn from.
- The scope, checked day by day against the build before Hanukkah was added: only Hanukkah days differ. Against PR #54:
  the regular days, Sukkot and Pesach return to their values from before #54 (Hanukkah no longer sits in the Chol HaMoed pool).
- `holiday-bench.js` is in the repo again; it compares any number of builds and prints the bias.

### 🔬 Analyst mode (the owner only)

*As the owner, I want to see how good each forecast is and what built it, so that I can tell a real change from a model
quirk.* Given a history file, When I double-click the app's name, Then each day shows its WAPE and bias (a past day: the
file's own forecast vs what came), its hover says how the number was built, and 🔬 opens the accuracy per horizon.
Reads only — no forecast number moves (checked day by day against the build without it).

### 💾 A big history file no longer wipes the sidur on refresh · 🕎 Hanukkah = Chol HaMoed

*As a planner, I want what I loaded to be there after a refresh, so that I load each file once.* Given 4 years of an hourly
360 export + a sidur, When I refresh, Then both come back exactly as they were.

- Root cause: the browser keeps ≈ 5.2M characters for the whole app; the file was saved as an object per half hour with
  every field name spelled out (an hourly file twice — each hour is split in two) = 5.6M → the save failed, and the
  sidur, iron and constraints (same save) went with it. Now saved compact (names once, an hour once): the same file = 1.0M.
  Nothing changes on screen; saves from before still open.
- If a save is still too big, everything but the history file is saved — the sidur never goes down with it.
- Hanukkah (25 Kislev → 2/3 Tevet) is in the holidays table as Chol HaMoed — the existing Chol HaMoed factor applies.

### 📤 The monthly summary — simple, nothing said twice

*As a planner, I want to send the month's summary in one click, so that management reads where we stand without
reading anything twice.* Given months of history + the forecast, When I open the summary, Then the picture shows the
answer rate with its bar + three columns, the login said once, no sentence that restates a row, one primary button.

- Gone: the sentences that repeated the table (the month-on-month change, the best month, the forecast range) and the
  "Insights" switch; a line appears only for what the table can't show — the courses joining ahead.
- "Days on target" is no longer a default column (the bar already says on target or not); it can still be added.
- The login is said once, under the title, instead of in two column names; the month range is gone from it (the rows
  are the months).
- Two buttons: 📋 Copy image (primary) · 📋 Copy as text. Where a browser won't copy a picture, it downloads as PNG
  by itself. No intro line under the window title.

### ⏱ Which hours are we counting? · 📁 folders that speak only when needed

*As a planner, I want to see which hours a number stands on, so that two numbers that differ between pages make sense.*
Given a history file with login hours, When I click the ⏱ chip in the header, Then one week's hours ladder shows —
committed hours → gross login → net login — each gap named (no-shows + disconnections · feedback + briefing), the rung
productivity, occupancy and no-shows are counted on marked ⏱, and the net ⇄ gross switch right there.

- "ברוטו" meant two different things: gross login (the ⏱ chip) and "hours to schedule (gross)" in Date Trends and the
  executive report — which are the COMMITTED hours. The column is now "Hours to schedule (committed)"; "ברוטו" is only
  ever gross login.
- Occupancy (Date Trends, the monthly summary) and the summary's productivity now say which login they are on, and
  switch with the chip like productivity already did. The Home file list says "login hours" (a file may hold either).

*As a planner, I want my files read by themselves and told only when something needs me, so that I never wonder if
the numbers are from the newest file.* Given folders chosen, When reading needs my OK, Then one ⚠ chip in the header
says so and one click on it reads them all; When all is read, Then nothing shows.

- The 📁 header chip appears only while a folder needs you: ⚠ allow reading (one click allows every folder) · ⚠ no file
  of its kind in its folder · ✕ a file couldn't be read (red; tried again on the next look). It goes away by itself.
- "Where are your files saved?" gives every kind a status with its sign (✓ the newest file + date · ⚠ Allow · ✕ · —)
  and "⟳ Check now"; the folder buttons no longer compete as filled buttons.

### ⏱ No-shows + unavailable time by the hour — typed or pasted from Excel · an update that really loads

*As a planner, I want to paste my hour-by-hour table from Excel, so that the forecast uses it without retyping.*
Given a forecast file, When I paste a weekday × hour table of unavailable time, Then only those hours answer with fewer
of their reps, the rest keep Settings' %, copy → paste back is the same table, and ↶ puts it back.

- Fixed: an updated committed-hours file kept the old value of every hour it left empty — a newer file now replaces
  whole days. Fixed: when the browser was full the save failed silently, so the next open brought back the OLD copy and
  the folder thought the new file was in — the old copy is removed, and the folder reads the file again (`wfmSimSrc`).
- The window "⏱ By the hour" has two tabs: No-shows · Unavailable time (new — its own number, never folded into
  no-shows). Type a cell, or paste any table: hours down or across, with or without headers, dates or weekday names
  (every week), half hours or hours, 12% / 12 / 0.12. "📋 Copy for Excel" copies the week and pastes back.
- Settings: "⏱ by hour…" next to unavailable time too; the % stays yours for every hour the table leaves empty.
- The matrix hover says the hour's unavailable time; the 🎧 button never cuts its label ("קו 1 + מרפאות", narrow: "🎧 2").
- No-shows and unavailable time work the same way: each tab can be pasted, read 📂 from a file (a file is the whole
  table — it replaces; a paste adds) or 📁 from its folder — unavailable time has its own folder in "Where are your
  files saved?" and is read by itself when a newer file appears.

*As a planner sharing the app with my team, I want to see whether this computer matches the team, so that nobody has to
understand folders or browsers.* Given the team's settings file, When I open Settings, Then one line says "only on this
computer" / "✓ same as the team's" / "≠ n differ", with the differences team → this computer and one action.

- A newer team file now updates only what you never changed yourself; your own changes stay and show as differences
  (it used to overwrite everything, silently). "Take the team's" + ↶.
- "Share with the team": choose the app's folder once (checked — the app must be in it), then sharing is one click.
- Fixed: a course in a team file was read as 20 days on the first open and 15 working days after a reload — one reader.

### ⚙ Settings by the questions you ask · 👥 "Who should be on?" for a full floor

*As a planner, I want Settings to read like the questions I answer, so that I set a value without hunting for it.*
Given the Settings page, When it opens, Then six cards in three columns ask: 🎯 What counts as good service? ·
🕘 When are you open? · ☎ How do callers behave? · 🎧 Who answers — and how much of their time? · 💾 Same settings for
the whole team? · 📈 What does the forecast take into account? · ✉ Something look wrong?

- Every value sits in one column at the card's end, with its unit printed next to the number (90 %, 8:00 – 18:00,
  30 sec, 102 reps); the labels lost their "(%)" and "(hour)".
- The main metric and "do callers hang up?" are one-click switches (were drop-down lists).
- The notes under the fields became the hover of what they explain; the reset folds quietly at the bottom of the
  feedback card (no red frame on a healthy page — it turns red inside, when used).

*As a shift manager, I want to tick who isn't on the floor quickly, so that I see what it costs this half hour and can
tell their team managers.* Given 63 reps should be on, When I tick a whole team or find a rep by name, Then the gap
line stays in sight while I scroll, and it turns red with ▼ only when the half hour drops under the target.

- The window is wider (3 columns); each rep shows their shift as a small bar across the day with this half hour
  marked, so who is about to leave or just arrived shows without reading times.
- One tick for a whole team (a team in training, a meeting); the team's header counts who is missing ("−6").
- A name search on a long list; the key for the bar, the search and the gap + copy stay pinned on top.
- "Answer rate stays 100.0%" when the missing reps change nothing (was "100.0% ← 100.0%" in red).

### 🎨 Design rules 26–35 · every page readable by everyone, and measured

*As a shift manager glancing at the floor, I want every number and label to read at once, so that I never squint at
a faded gray or guess a color.* Given any page, loaded or empty, in Hebrew or English, When it opens, Then every piece
of text stands at least 4.5:1 against what is behind it (`tests/browser/design-rules.js`: 52 kinds of element failed
before, 0 now).

- Secondary gray text is darker (`--muted` #5a6b80); links and the "i" use a new deeper blue (`--link`), since the
  sky blue is a fill, not a text color. Hard-coded grays in the charts follow.
- The skill colors (the same color per skill on every page) are deeper where they were too light, so a selected
  chip's white text reads; each skill keeps its hue.
- Forecast rows in Date Trends and the past half hours in the matrix stay lighter, but their numbers now stay
  readable (the tier text colors and the past-cell fade were tuned for it); amber is a shade deeper.
- The matrix's small "scheduled / needed · calls" line is a touch bigger and less faded.
- Recruitment's "whole workforce / scheduled only" is now the same two-option switch as everywhere else (it was two
  links, the unchosen one faded).
- A What-If lever at 0% says why on its name too, not only on the slider.
- Keyboard: every control the Tab key reaches shows the focus ring. Every switch's label shows the hand cursor.
- "Reduce motion" in Windows now stills the app's pulses, flashes and slides; a loading ring keeps turning, slowly.
- Digits line up in every table, KPI and pill (tabular figures), so a changing number no longer jitters.
- DESGIN.md: rules 26–35 (quiet normal / loud abnormal, readable by everyone, keyboard + hand, numbers like
  instruments, about four things at a time, depth levels and a click budget, before → after then ↶, fast, a user story
  first, measured), personas and the week's journey, and a design-token table with each color's contrast. Distilled
  from public HMI (ISA-101), UI/UX, cognitive-load, user-story and journey-mapping skills; what was deliberately not
  adopted is listed with the reason.
- `tests/browser/design-rules.js`: contrast, text floor, button names, the hand cursor, NaN on screen, ≤ 4 KPI tiles,
  one filled button per card and reduced motion: 8 pages, empty + loaded, EN/HE.

### 💾 The team's settings next to the app · a launcher that always opens the same browser

- Settings › "💾 Same settings for the whole team?": saves every setting and the courses as `wfm-config.js`, next to
  index.html. Everyone who opens the app from that folder starts with them — on a new computer, in another browser, or
  where the browser clears its storage on close; each person's own changes stay theirs until a newer team file.
- `פתיחת הסימולטור.cmd`: opens the app in Chrome, else Edge, else the default browser. Each browser keeps its own saved
  settings, so always opening the same one keeps them (a `.url` shortcut opens whatever browser is the default).
- The app asks the browser to keep what it saved even when space runs low.

### ⏱ No-shows by the hour · 📁 the data folder · the hours ladder

- No-shows are measured per hour — net login ÷ the committed hours (scheduled + courses that answer) — instead of
  one % for everything. Drop the committed-hours file anywhere (date · hour · total hours); the history file already
  has the login. The days ahead continue the last 3 weeks (50/30/20) and the last days' change, so a sharp change shows
  within days; the app checks both ways on your own past and uses the closer one.
- The matrix, Date Trends and the breaks plan read it half hour by half hour. A measured day stands on the committed
  hours (a file's own "scheduled" may already be net of a forecast absence). Unavailable time stays its own number.
- "⏱ How many don't come, by hour?" (matrix ⋯, or the no-shows field in Settings): the week on a grid — measured,
  forecast, yours. Click a number to set your own for that hour; ↺ goes back to the forecast.
- No-shows are a forecasting model like calls and call length: Settings › Forecasting models has its list (🤖 the most
  accurate on your past, or pick one), and "How are the numbers calculated?" has a No-shows tab to play with the models.
- The way in is always there: without the committed hours the window says what is missing and offers the file, an
  example file and the folder (the matrix ⋯ entry used to do nothing).
- ⏱ The time in use, on every page: a header chip says whether productivity, occupancy and no-shows are counted on net
  or gross login; one click switches when the file has both, and everything moves together.
- 📁 Your files read by themselves (Home): "Where are your files saved?" — one line per kind (history, committed hours,
  sidur, constraints, courses), one 📂 each; sub-folders are searched, so next week's sidur in a new dated folder loads
  by itself.
- What you typed survives a restart: the forecast cells you changed (never kept before), bulk changes, exceptions,
  courses in answering per week and break adjustments now have their own save.
- The answering skills start with line 1 + clinics (then your choice is kept).
- History files: a bare "נכנסות" column is the calls (never the "חיזוי נכנסות" before it); gross and net login are
  kept apart.
- Design rules 23 (the hours ladder: every number built on time says which time) and 24 (recurring data is read,
  not loaded).

### 📣 Planned demand events that learn · the round hour in the matrix hover

- An event is a name + its dates (pick them, or paste a whole list). The dates that already passed teach how many
  calls it brings and for how many days; the dates ahead get it in the forecast — nothing to calculate. A new event
  with no past date: "how big?" (small · medium · large) and "how long?" (1 · 3 · 5 days). The exact number of calls
  is still there, folded.
- 📣? on a day in the file with far more calls than usual that nothing explains (matrix + Date Trends): one click
  says what it was — that event learns from it — or "nothing special" (never asked again).
- Saved with the settings; what an event learned stays even when a newer file no longer holds its dates. Event days
  stay out of the normal learning, and the fast lane no longer reads a planned day as a change in level.
- Matrix: hovering the second half hour also shows the round hour's calls ("Hour 10:00–11:00: 503 calls").

### 🖨 Break sheets: one click to print, any printer, readable in black and white

- One button prints the everyday sheet ("🖨 Print the sheet" = the blank board + entitlement + queue); the rest is under ⋯:
  with names (now says what it does: every rep from the sidur already placed inside their shift, where it costs the fewest
  calls), blank in Word / Excel, the delayed-break procedure.
- Printing no longer freezes the app: the print window opens from inside the app (no pop-up tab to close first), for the
  break sheets and the executive report alike.
- The board fits one landscape page on A4 and Letter, on any printer's margins (up to 10 mm). Full names (two lines when
  needed, no "…"). More than 12 places across → the board on two pages (22 → 11 + 11).
- Blocked places: one bold "Blocked" cell for the rest of the slot; catch-up places say "Catch-up" — both read on a
  black-and-white printer (white alone looked like a free place). Same in Excel.
- A catch-up place never comes before the first regular break place: it is for a break that was pushed, so there must
  be an earlier place to push it from.
- Word: no more boxes around the date (hidden direction marks — the date is now 07/07/2026); the entitlement and the
  queue each start a new page; every cell reads right to left.

### ✎ Today's real answer rate → tomorrow's returning calls (matrix)

- On the days the file doesn't hold yet (its last day → today) the matrix header has one small field, "Actual answer %".
  Type the day's real answer rate and the calls that will come back enter the forecast of the next two working days
  (¾ + ¼, the learned return rate — or Settings' known rate, else 40%), marked like a measured day: ▲ on the typed day,
  "↩ +n" on the days that receive them; the cells then show where reps are short. Its hover says how many come back.
  Same ↩ switch; the day drops out once the file covers it. Test: `tests/browser/ar-note.js`.
- "What repeats?" (📊 over time) gained "the day after heavy abandonment": where in the day the returning calls land.

### 📄 The report's month table, without and with the improvement

- With What-If sliders set, "Month by month" is drawn twice, like the course lists: all months as the center runs
  today, then the forecast months with the measures improved — the change under each number, the levers named, one
  line on why both, and the total hours it saves to schedule.

### 📊 The interval window shows opening hours only

- A file's stray calls after closing (e.g. after 18:00) no longer appear in the split table, the "over time" view,
  its facts or the copy for Excel — the window shows the matrix's rows (Settings' day start / end, Friday's close); a
  weekday's shown shares add to 100%.

### ☕ Breaks: the sheet opens on the best plan

- **How many can be on a break at once is chosen, not typed.** The plan is built for every limit and the sheet shows
  the smallest one, up to 9, that gives everyone their breaks and the catch-up places and keeps the day's answer rate
  (within 0.1 point of the best a limit ≤ 9 gives). 10 is taken only when it adds at least that much; a center too big
  for 10 gets the smallest limit that fits everyone. The sheet says it ("🤖 up to 9 on a break at once") and its hover
  says why ("with 8: −0.13% · with 10: only +0.06%"). A limit typed in ⚙ is still yours ("optional" — empty = chosen).
- **Fix: the spare followed nothing.** With the old fixed limit of 6 there was often room for only 2 spare places
  whatever the % said. The chosen limit now leaves room for all of them; a typed limit that is too tight shows
  "+2/12" and one click gives the chosen limit back.
- One name: "spare" is now "catch-up places" everywhere (the tile, ⚙, the key), with a hover that says what they are.
- Every slot shows its call load (the day's shape, quietest ↔ busiest) under its time — why breaks sit where they do.
- Test: `tests/browser/breaks-optimal.js`.

### 🤖 A model per horizon, a call-weighted test, three more volume models

- **The model per horizon.** The test now runs for three horizons counted from the data's last week — next week · the
  coming month (2–4 weeks) · months ahead (6 / 9 / 13 weeks, as far as the history allows) — and every forecast day
  uses the winner of its own horizon (volume, AHT and patience alike). No new control: the matrix simply gets the
  near model, Date Trends / the monthly summary / the recruiting plan the far ones. A horizon the history is too
  short to test inherits the one before it; a model picked by hand is used for every horizon.
- **The test counts calls.** Volume models are scored on what the forecast really uses — each weekday's daily total —
  as Σ|forecast − actual| ÷ Σactual; AHT and patience stay per half hour, each weighted by its calls. The winner is
  the lowest error (the lean breaks ties). A winner needs at least 12 tested days / half hours behind it: a short
  file no longer switches the model on one or two lucky weeks.
- **Three models added** (nothing existing changed): Theta (level + half the trend), stabilised smoothing on the
  √ scale, and the median of five simple methods. Each is used only where it wins.
- 🧪 "How accurate is the forecast?" shows a line per horizon (the model and how far off it was there) instead of the
  separate "daily totals" line — the volume test is the daily totals now.
- Tested and NOT added: correcting a day by yesterday's / last week's deviation — on the sample file it did not lower
  the error (2.05% → 2.06%, 2.00% → 2.01%).
- 📊 The interval-spread window speaks plainly: its title is the question ("How do the calls spread over the day?"),
  the three ways to learn are named by what they learn from (the last 8 weeks · the last 12 weeks · the whole file,
  recent weighs more), "weights / window / adaptive" are gone, and the one insight line is the day's peak half hour.
- 📋 The same window copies the split for Excel in one click — "Half-hourly" or "Hourly" (an hour = its two half
  hours): tab-separated, a column per weekday, real percents. Both choices are in sight above the table.
- 📊 **Over time** — a third view in the same window, for the analyst: every week (or day) of the file against a usual
  day. A strip of half hours × time (blue = more calls than usual, orange = fewer), above it how many points of the
  day's calls moved to the morning or the afternoon, ◆ on holidays / exceptional days, and the chosen week or day
  drawn against a usual day. Two plain facts lead: where the calls moved in the last 4 weeks, and the day that broke
  the pattern most. The copy chips give that table too (a column per week / day, the event named under its date).
- The view leads with what to do: **toward next week** — where the forecast's split differs from a usual day, in calls
  a day and reps ("about 35 more calls a day between 09:00 and 11:00 (about 1 more rep there)"), and what next week's
  holiday did to the day's shape the last times; then the 4-week trend and the most unusual day.
- **What repeats?** — kinds of days that bend the day the same way (each holiday kind, the day after a closed day,
  billing-peak days, unusually busy days, each weekday): how many days, how far and where; a click draws it against a
  usual day. "The insights, as text" copies all of it to send on.
- On the chart: the two sides are written in words ("More in the morning" / "More in the afternoon") with their scale,
  ◆ carries the holiday's or event's name, weeks carry their number. Drag across the chart to zoom into those days
  (✕ gives the whole file back). The "difference from another way" view is gone.
- The "⚙ Models & checks" fold shows its value while folded ("next week's forecast: off by 2.2% on average") and
  pulses twice when Settings is entered, until it was opened once.
- The window is easier to find: a real button "📊 Calls over the day" beside the other checks in Settings (it pulses
  twice when its fold opens, until it was opened once) and an entry in the matrix's ⋯ menu.
- Measured out of sample with the new `tests/browser/forecast-bench.js` (12 generated centers × 3 cut dates, the
  weeks after the cut never seen): daily-total error next week 7.28% → 6.60%, the coming month 7.62% → 7.26%, months
  ahead 9.12% → 8.39%; half hours next week 10.68% → 10.26%. Better in 27 of 36 center × horizon cases, worse in 5.
- Test: `tests/browser/forecast-horizons.js`.

### 🧮 "How are the numbers calculated?" — a place to play (Settings)

- The old "Reveal Analytical Logic" window (six paragraphs of method) is replaced by a window you play with; the same
  button, and "📈 How is the forecast built?" beside the 🧪 check in Forecasting Models, open it.
- **How many reps does a half hour need?** The formula as chips (calls × call length ÷ 30:00 = load + 🎲 buffer for
  randomness = reps for the target); four sliders that start from your own peak / quiet half hour; the answer-rate and
  occupancy curve (click or drag on it = the reps; "one more rep: +x%"); "out of 100 callers" — answered at once ·
  waited · gave up; "how long are callers willing to wait?" (the patience race); one simulated half hour (▶ / 🎲); and
  "where is it worth investing?" — the rep hours a 5 / 10 / 20% step of each lever saves in your first forecast week.
- **How is the forecast built?** The steps of a forecast day as chips (a part switched off in Settings is dimmed); your
  own series with points you can drag and three scenarios (an odd week · a lasting jump · a steady rise); every model
  of the registry as a card — a picture of its logic, its error and lean (the 🧪 window's numbers), its forecast for
  next week (follows the drag) and, for the selected one, how it works · ✓ good when · ✗ weaker when. A model added to
  `Models` later appears by itself. No file loaded → example numbers, still playable.
- Every chip of the formula explains itself on hover; the needed reps are marked on the curve ("needed: 18") and the
  chip says why ("17 reps give 88%, 18 give 92%"); the simulated half hour names its rows (rep 1 … rep n, the waiting
  line) and says it runs on the sliders above; the patience line says where yours comes from (file / Settings) and how
  to find it; values are labelled on the charts.
- **🛠 My model** — a card with two knobs (react to the last week · continue the trend), live on your series, and
  "🎯 Fit to my history" (the pair that was closest on weeks it had not seen). Once set it is a model like any other:
  in the Settings lists, in the 🧪 check, and chosen automatically only if it wins the test.
- **📊 Blended shape** — a third way to spread a day's calls over its half hours, beside the 8- and 12-week windows:
  every day counts by its own split, recent weeks weigh more (half-life 6 weeks), and a noisy weekday leans on the
  shape of the other weekdays exactly as far as its own difference is within its noise. Tested with the two windows on
  the file's own past; used only when its error is clearly lower (at the precision shown).
- Test: `tests/browser/learn-logic.js`.

### 📄 The report says what its numbers stand on — and "without → with the improvement"

- The scope box answers the meeting's question once: "the numbers by the courses as entered now (n reps in the courses
  ahead) — without the +x recommended" (the plan's additions count only once applied, or loaded already enlarged).
- Reaching the target compares, at every date, the courses as entered without improving → with the measures improved
  (the What-If sliders): "53.1% → 59.8%" + the gain in points, and the target line says both ("without — not reached ·
  with — reached 27/01"). An arrow there means only without → with; the date column says when. No slider moved = one
  column, no arrows.
- One colored Gantt, then the course list twice when a What-If slider is set: "without improving the center" and "with
  the measures improved". Numbers only: target as entered · the plan's addition in its own column · reps (0 = not
  recruited yet, "?" = unknown) · gap = target + addition − reps (each row adds up) · the plan's new courses as
  "recommended" rows. One total row, each column summed (no sentence under it). No slider set = one list; no addition
  = no addition column.
- More than enough: the plan says what recruiting can let go (`hirePlan().cut`) — the latest course first, never below
  the reps a course has, only a course graduating inside the plan's months; the list's column is "change in target"
  (+n added · −n can be let go). With the cuts applied the plan needs nothing added (tested).
- "נציגים בקורס" = who came on the course's first day: a course that hasn't opened has none — its cell is locked until
  it opens, and a number there (a file's "actual" column, an older apply) becomes the target when none is typed.
- The improvement in plain numbers wherever it's named (the list, reaching the target, the scenario box): "handle time
  5:00 → 4:39 (−7%) · monthly attrition 4% → 2.2% (−45%) …" (`levHtml`).
- The What-If sliders are kept across a reload (`settings.wiSliders`, saved when a slider is let go; ↺ clears them), so
  the report keeps the last scenario.
- "What to add, by course (on top of what's entered)" — the meeting's question answered where the number stands.
- The work plan's table answers its own questions: "one step" · "the step adds: now / by …" (in points, "+0.4 נק׳") ·
  "enough alone, instead of recruiting?" → "yes, with a 25% improvement" / "no, not even at the most".
- Word: the header's "without → with" lies over its cells — an LTR embedding with an LRM on each side of the arrow (an
  arrow between two Hebrew words turns right-to-left with them). Every signed number / pair (`sg`) goes through the
  isolate → RLM + LTR span + RLM path: a bare span kept the order but sent a sign to the wrong side ("39+") outside
  tables. Checked in Word.
- Test: `tests/browser/report-plan.js`.

### 📄 The executive report, as the managers' summary reads it

- The order and the words of the reference summary: the numbers (2 columns) · month by month (the month the plan date
  falls in says "(full month)") · are the courses enough? (short = the courses as loaded − needed; "yes … provided we keep
  to the recruiting Gantt" while courses are still ahead — also once the Gantt already holds the additions) · "what to
  add, by course" — only while the plan has something to add — with a closing row (the average addition, and each
  location's latest started course that fell short of its class size) · reaching
  the target (one column) · the work plan to improve the measures · how many reps · course limits · the course Gantt
  on its own page, then the same courses as a list (start · days · recruiting target · reps in course · gap · a colored
  time status · a total row). The decision lines are off unless ticked; the lens and the 🎧 left the scope line.
- 🎯 A course's recruiting target (`c.req`, "דרישת גיוס"): a new optional column in the courses table (empty = the
  location's class size, shown as its placeholder), read from course files ("דרישה" / "יעד" / "target" — never taken for
  the reps, though its header also says "גיוס") and in the template. The report's gap and "fell short" read it.
- A course ahead has no reps yet: "נציגים בקורס" is optional (empty = not recruited yet; the table shows what the plan
  counts, faint). `crsReps(c)` = the one count every number reads (graduates, the plan, the What-If, the lens, the
  report): a course that started = its reps; one ahead = its target, or its reps when more; neither = the class size.
  The plan's ✓ apply raises the target (the reps come when recruited); a new course comes with a target, no reps.
- The summary line under "what to add" = the message to recruiting: the average over the next courses' top-ups only,
  new courses named apart ("ועוד 3 קורסים חדשים (26 נציגים)"), then why — each location's latest started course short of
  its target. "דרישה מקורית" = the course's target before the addition.
- "Now → after" reads left to right everywhere (the levers' steps, the What-If line): it showed reversed in Word.
- Root cause of the scrambled numbers in Word: Word reads every table cell as a left-to-right paragraph unless the
  cell says `dir="rtl"` — each cell now does, and an isolate becomes RLM + an LTR span + RLM (Word knows the RLM, not
  isolates). Checked in Word itself (positions of each number on the page).
- Every date in the report = dd/mm without the year (04/10): the week headers, the course's range and "on shifts".
  A range reads 12/10–28/10, start on the left. No hidden direction marks around the dates (Word showed them).
- The course cell is three lines: the name (bold, 7.5pt, dark blue) · location · people (ב"ש · 11) · the range — the
  count on its own line never runs into a date ("28/1011"). Under them, centered: "Historical" (gray) once the later of
  its last day / first day on shifts has passed, "Active now" (orange) once it started; future courses carry no label.
- Portrait A4 with 36pt margins (also as a Word section); the Gantt spans the full 522pt between them, the name and
  "on shifts" columns fixed, the weeks share the rest (their font fits the column). The header row repeats on the next
  page, a course row never splits, and a 1pt last paragraph keeps Word from adding an empty page.
- No hidden direction marks anywhere in the file (Word drew them as boxes): the header dates are dd/mm/yyyy, every
  isolate left in a text becomes a span with its direction (`wordMarks`), and a course name drops them — saved names
  on load (`normCourse`), and the plan's new courses are named with dd/mm.
- Test: `tests/browser/report-format.js`.

### ⏱ Past · now · ahead on each matrix cell

- In the week that holds today, every cell says where it stands in time without a word: the half hours already gone are
  washed out (their numbers keep their color; hover = full), the current half hour carries a sky ring that closes today's
  column frame + a line under it as long as the part of the half hour already gone (its row's time gets the same sky bar),
  what is ahead stays as is. The daily row of a day gone is washed out too.
- It moves by itself: every minute and on return to the tab, without a re-render; a new day re-renders (today's column moves).
- Silence elsewhere: a week all past or all ahead has no marks (its day tags say it); the key ("now · already passed")
  shows only with its marks.
- Test: `tests/browser/matrix-time.js`.

### 📤 The monthly summary (Date Trends), polished

- The window opened as "💲 Shadow price" (its title key `shTitle` was defined twice; the shadow price's won) — now its own
  `shWinT`. The answer first: the picture and its buttons on top, the options folded under one line ("⚙ 3 months back · 2
  ahead · 5 columns", remembered).
- The picture says its time without words: no "Data" column — the forecast months are lighter, under a dashed line marked
  "forecast"; the mixed month carries "*" ("measured through 28-Oct, forecast after"); the sub-line ends "measured through
  28-Oct". The main metric is the app's target bar (fill toward the target, a navy tick at it), as in the Trends table.
- Dates read the app's way in the picture (a canvas dropped the isolates: "2026-נוב׳-06").
- Insights: no "strongest month — 0/26 days on target"; the forecast line is about the forecast months ("Forecast
  November–January: 73.0%–74.0% — below the 90% target"), not a mostly-measured month; the courses are one line, all of
  them ("+59 reps from 9 courses by 27-Jan — already in the forecast"; was the first two, "Course \"Course …\"").
- The productivity column carries its unit (the Trends name: "calls / net hr"); a header that doesn't fit takes two lines.
- The text copy (WhatsApp): a bold title, a dot per month (🟢 on target · 🟡 close · 🔴 below), the forecast months under
  their own line.
- Test: `tests/unit/share-summary.test.js`.

### 🧭 The matrix toolbar, rethought: one row in three zones (matrix + Date Trends)

- One row, three zones in a fixed order: ① when (‹ week › + where it stands vs today) · ② how the numbers read (🎧 ·
  metric · current | optimized ✨ · ✎ edits) · ③ the forecast's assumptions + tools at the far end (🎓 · ↩ · attrition &
  courses · ⋯). Measured: one line in every state, 1024–1920 px, Hebrew and English (was 2–3 lines: 82–128 px, the matrix
  started up to 130 px lower).
- The week list: "שבוע 27 · 05-יולי" (was a 316 px line, its dates reversed — "2026-יולי-05" — a select drops the
  direction marks), grouped under בפועל / תחזית / סידור בלבד instead of "(תחזית)" on every line. "שבוע:" is gone.
- Edits = ONE chip "✎ n" (only while there are some): hover = what changed, menu = ↺ back to the original · ⬇ the
  what-if changes (were a badge + two links). The same chip on Date Trends.
- ⋯ holds the rare tools: holidays & exceptions (while on, its switch shows in the row — one click out) and the demand
  export (matrix) · the CSV (Date Trends).
- Narrow rows: the switches keep their place and icon, their name moves into the hover (it starts with it); the 🎧
  button keeps its icon (the skills in the hover); "↩ to this week" keeps the ↩.
- Date Trends: the same end zone in the same order; the range = two dates with a dash (no "Start / End date" words).
- Fix: an empty "✎" chip showed with no edits (`[hidden]` lost to the menu's display) · `/^d{4}-/` never matched, so a
  sidur's dated weeks didn't join the week list from its capacity.

### Matrix hover: only what the cell doesn't show · no crash from a huge number · files are read only

- Matrix hover: one line — the day so far up to this half hour ("day so far (08:00–10:00): 77.9% · 648 calls"). Gone: the
  day / date / hour (the headers + crosshair show them), the cell's % and measured / forecast, target · scheduled ·
  needed (the cell shows reps/needed), the plain status sentence and the 👥 hint. A sentence stays only when the marks seem
  to contradict the % (a short ring while on target · more reps yet below target); trainees and the metric note stay.
  The daily row: only what it doesn't show (calls outside the window, returning calls, the cause).
- A crash that reloaded the app on Home: Erlang B kept a factorial table as long as the largest agent count ever asked —
  a huge number in the cell editor (an accidental paste) froze the tab and grew it by hundreds of MB. Now the standard
  recurrence (same result, no table, faster) and the editor takes at most 50,000 calls / 5,000 reps a half hour.
  A day-long session measured flat (≈25 MB, listeners and DOM steady).
- Files are read only (checked: the loaded sidur stays writable and renamable while the page is open) — see DATA_PRIVACY.md.

### 📅 This week's sidur stays in the matrix while next week's is loaded · the iron and Friday memories survive alternating uploads

- 📅 A manager loads next week's sidur to plan while this week runs. This week's sidur is now kept (on this computer,
  `wfmSimNow`) for this week's days only: the matrix, Date Trends, 👥 who should be on and ☕ breaks keep reading it for
  those days; next week's days read the loaded sidur. The latest upload of this week replaces it; once the week is over
  it is dropped — never carried into the next week. The header chip adds "27 · this week" while another week is loaded
  (hover = when it was uploaded); a click on it opens this week in the matrix. The Workforce, scheduler and other
  planning pages stay on the loaded sidur.
- 🔍 What changed in the iron: one snapshot per WEEK of the file's sidur (was: one per upload). Loading this week's file,
  then next week's, then this week's again used to add a snapshot each time and flip the comparison (fewer hours ↔ more
  hours); now each week keeps its latest file, the list is in week order, and the card compares the loaded week with
  the week before ("vs week 27"). Older saves are read by their upload's week.
- A single-sheet sidur (no iron sheet) now also replaces the shifts by name; before, the previous file's shifts stayed
  (who-on / breaks could show another week's names). An anonymous sidur clears them; the chip reads its dates.
- ⛓ Last week's file, loaded to look back, no longer rolls the future back to its iron: a forecast day without a sidur
  reads the iron in effect that week = the latest week's iron known up to it (`ironEmpsFor` — the matrix, Date Trends,
  the outlook, 👥 / ☕ fallbacks). The chip's hover says so while an older file is loaded. The Workforce page and the
  scheduler stay on the loaded file's iron.
- 🎓 Recruitment: NaN in the courses plan and its chart (root cause: a half hour with 0 forecast calls — holiday half-days
  — left its need undefined in `computeDay`, and one undefined turned every monthly sum into NaN). Headcount 0 / empty in
  Settings made the trajectory divide by 0 → infinite agents → 9 s and an error (now: today's team is the scale, and
  `erlangB` returns at once for an absurd agent count). First open ~3× faster: the plan was computed twice (the location
  rules were created during the render, after the cache key), every lever check recomputed all forecast days, and
  `ironCapAt` built a text key with last Friday's names per half hour; the plan is now also prepared while the browser is idle.
- ↩ Returning calls on lowered the next weeks with no sign (sample file, week 45: Wednesday 4,412 → 4,099, under every
  normal Wednesday). Root cause: a day after an outage was dropped from learning WHOLE — the file's last Wednesday (4,967)
  held ~711 returning calls and ~4,250 normal ones. Now it keeps teaching without its returning calls (`state.cuAmt`),
  never more than it rose above its normal level (a day that didn't rise loses nothing): Wednesday 4,159. The benchmark
  (`tests/browser/forecast-events.js`) passes again (set 8 failed: 3.3 → 3.5, now 3.3 → 2.3).
- ↩ The switch's hover says what it does to the weeks ahead ("the 711 extra calls of 28-Oct, callers coming back after
  27-Oct, aren't learned as a normal day") — it said "no such day before the days on screen" while the week moved. The
  past day's tag ("↩ 711 of them") is that same number. No new marks on the matrix.
- The Friday memory was already keyed by Friday's date — tests now prove alternating uploads leave it unchanged.
- Tests: `tests/unit/this-week-sidur.test.js`, `tests/unit/iron-history.test.js` (weeks), `tests/browser/this-week-sidur.js`
  (the real .xls as week 27 + a week-28 copy, loaded 27/28/27/28, last week's file, a refresh, the week ending),
  `tests/browser/recruit-page.js` (no NaN, open time, the plan computed once).

### 👥 Who should be on in this half hour · 📅 the loaded sidur on every page · steady forecast productivity · ↩ a ▲ is always followed by its tag

- 📅 One chip in the header, the same on every page: "Sidur week 27 · 17 weeks ago" (this week / next week / last week /
  n weeks ago or ahead) — the sidur whose iron sets every forecast and calculation; the dates on hover; a click goes
  to Home to load another. Iron without a sidur says so; nothing loaded = no chip.
- 📈 Forecast-day productivity (Date Trends): the hours the sidur / iron gives (on the file's net basis, × login÷scheduled)
  and the calls they answer at the forecast call length (the matrix's answer rate), never busier than the file's 95th
  percentile occupancy (`occMaxHist`). It no longer carries the old login average and answer rate, which jumped on busy
  or thin days (sample file: 7.6–7.9 forecast vs 7.7–7.9 history, was up to 9.3).

- Matrix: click the reps number in a cell → who should be on in that half hour (the sidur, else the iron), by team
  manager with each shift. Tick who isn't on the floor → "missing m of n", what it does to the half hour's answer rate,
  and 📋 one message per team manager — each says what that team's missing reps cost the half hour against the target.
  The number shows it is a button: dotted at rest, a "👥 41" chip under the pointer, a 👥 key under the matrix and a
  line in the cell's hover. Before → after reads in the page's direction (Hebrew: 77.0% ← 75.2%).
- ↩ A measured day's tag reads "↩ 711 of them" (its count already holds them and stays as measured — the switch can't
  change it); "↩ +n" stays for forecast days, where they are added.
- ↩ The working days right after a ▲ always carry their "↩ +n" tag (a full day hid it under the 3% rule while the ▲
  showed).

### ↩ Returning calls marked from the first day back · 📊 the interval profile tested · tidy model lists

- ↩ The day right after an outage now carries its "↩ +n" tag too (it was shown only from the first forecast day, so
  a ▲ on the 27th seemed to send calls back from the 29th). The matrix's thin bar became the same hatched "↩ +n" tag
  as Date Trends; tags (and the charts' hatched layer) appear only when returns are ≥3% of the day or 20 calls — the
  same rule as the ▲. The hover names the day that sent them.
- 📊 Interval profile window: tested on your own past — each of the last 8 days per weekday spread over its half hours
  by each window using only the days before it; the one that puts fewer calls in the wrong half hour is used
  ("🤖 Automatic", the default), shown in the 📊 window, the 🧪 window and the list's hover. Picking a window by hand stays.
- Settings › Forecasting models: each list sits full width under its name, so its text shows whole; the "🤖 Automatic"
  option shows the model's short name.
- Fix: picking a call-volume model by hand no longer takes the AHT / patience lists off "🤖 Automatic" — each list keeps
  its own choice (it was one shared "picked by hand" flag).

### ⚙ Forecasting models in one list · 🧪 "How accurate is the forecast?" in plain words · ↩ cause and effect, without words

- Settings › Forecasting models: one list of switches — holidays, war/outage detection, 📈 sudden changes, ↩ returning
  calls (the SAME setting as the switch on the matrix and Date Trends, connected both ways) with its optional known rate
  right under it. The models fold away; the patience model shows only when the file has patience data. "AHT model" →
  "Call-length model".
- 🧪 The check window: "How accurate is the forecast?" — for each part the model in use, "off by X% on average" and
  which way it leans; the other models fold; both returning-calls tests as plain results. No switch inside any more;
  no PACE / MAPE / rolling jargon.
- ↩ Why demand grew, without words: the day that sends calls back (a lost day, a day of heavy abandonment) carries a
  small blue ▲, the calls coming back are hatched — in the matrix daily row (a thin bar under the day's calls), on the
  Date Trends volume and answer-rate charts, and next to the date in the table. Keys appear with the marks; the hover
  gives the numbers.
- DESGIN.md rule 21 (cause and effect wear the same mark).

### 🤖 The analyst's choices, automatic: productivity method, forecast models, returning calls · 🔍 what changed in the iron

- Productivity / net hours (Date Trends): the forecast's net hours are projected the way that tested more accurate on
  your own past — the last 4 same weekdays, or scheduled hours × the login share of the last 8 weeks (on the real
  June file: 5.7% vs 9.0% error → the ratio). The header hover says which and why; net hours now show on forecast days.
- Forecast models: every volume / call-length / patience model is backtested on each load and the best is used
  ("🤖 Automatic — <model>" in the list); a hand-picked one stays yours.
- ↩ Returning calls, one model: besides a lost day's calls, the EXTRA abandoned callers who call again are learned from
  your history (share + how they spread over the next 2 days) and tested — worse than without → they step aside by
  themselves (the switch's hover says so, in numbers). The manual "call again" slider in the fast lane is gone; a
  known rate (e.g. from your repeat-contacts measurement) is an optional field in Settings. Date Trends: the volume bar
  shows new calls solid and returning ones hatched (estimated on past days, forecast ahead), with its key and hover.
- 🔍 Workforce → "What changed in the iron?": each upload is kept (the last 12, on this computer) and compared with
  the previous one — fewer / more hours, a day removed / added, a shift moved, a rep new / gone — by team manager, with
  a trend line of the team's iron hours, multi-select chips and one message per manager. Silent when nothing changed.
- DESGIN.md rule 20 (the analyst's choices are automatic — and tested).

### 📅 One date look + one date picker · ↩ returning calls as a switch · matrix crosshair · report fixes

- Dates: everywhere on screen `05-Jul-2026` / `05-יולי-2026` (day left, month middle, year right; `fmtD`, short `fmtDs`).
  Files Excel reads keep `05/07/2026` (`fmtDx`). Every date field is one picker (a month; today ringed; the choice navy;
  out-of-range days off). "Plan until": the forecast's end is a quiet teal dot + one line in the calendar — the
  "↺ forecast end" button is gone. Date ranges read in the page's direction.
- Recruitment: the shadow price lists the four What-If sliders (fewer no-shows and less unavailable time each get a
  row; a 0% lever says "nothing to improve"); "↺ Back to current" only after a slider moved; the "How many reps will
  we have?" tip says it runs to the plan date; the What-If headline reads right in Hebrew.
- Executive report: always counts attrition and courses (whatever the on-screen switch); the Gantt fills each week by
  days — a course starts on its own start day and ends on its last day, so head-to-tail courses show head to tail.
- Workforce: the iron-by-day legend sits on top in plain words ("Reps in the iron", "Needed by the forecast");
  "Below their iron" gets a legend, colored day cells (they were always gray — a CSS bug), multi-select reason chips,
  and a copy that is one message per team manager with each rep's days, what can be added and why — only the chosen
  reasons. "How many more can be off?": an empty cell (sidur still being filled) counts at the rep's iron hours —
  no more absurd −57 (Friday: only reps due by the rotation).
- Scheduler: the likelihood filter of extension offers = multi-select chips, like every list filter.
- Weekly matrix: hover = a crosshair (the row, the column and both headers light up); the tooltip starts with the day,
  date and half hour (09:30–10:00); the daily cumulative ends at the interval's end (08:00–08:30, not 08:00–08:00).
- ↩ Returning calls: one switch in the same place on the matrix and Date Trends, always there for forecast days (it sets
  how the forecast behaves); its hover says what it does and when to switch it off, with the numbers when an event
  touches the days on screen; each affected day carries a "↩ +n" mark — the sentence banner and the toggle chip are gone.
- Hours in Hebrew: the number (with its sign) is isolated — "+40 ש׳" reads right inside any layout.
- DESGIN.md: rules 17 (one date look, one picker), 18 (a list filter is multi-select chips; exports follow the filter),
  19 (every mark has its key).

### 🎨 Design-rules pass: one number per question, titles that ask, the target bar, one switch, one message shape

- Workforce: the three KPIs now add up — ① in the sidur ÷ iron · ② "of the iron is on leave" (who + the biggest
  reasons under it) · ③ "iron hours that can come back" (no leave behind them; click → who). ③ and the "Below their
  iron" card read one function (`ironGap`), so their numbers match; a rep whose whole gap is leave reads "—".
  "Contractual deviation" is gone (timing isn't good or bad by itself).
- Workforce: the treemap and the leave-impact card fold (folded by default, remembered) with a one-line summary;
  titles are questions ("Where do the iron hours go?", "What does each day's leave cost?"); treemap % = share of the
  iron, like KPI ①. "How many more can be off?" shows −k (reps missing to reach the target) instead of ⚠.
- Hours: one spelling app-wide — "8.5h" / "8.5 ש׳" (`hU`); no Hebrew hard-coded in English tooltips.
- Auto-Scheduler: the banner and the KPI under it show the same shortage (rounded per half hour, like the
  Uncovered-Demand grid) — "18 shifts moved — the shortage fell from 934 to 921 rep-hours". No "no coverage rules"
  line. A button that can't run is gray; "what's missing" is navy, not red.
- Recruitment: "Reps short today" (was "max daily deficit" of a past browsed week) = today's team vs this month's need,
  the plan's own math, with when the courses close it. Titles ask: "Where are we heading?", "What gets us to target
  sooner?", "When do new reps join?", "How many reps will we have?". The planning note moved into a hover.
- Date Trends: the TSF column follows Settings' window (as the matrix); the last column is a target bar — fills toward
  the target tick, "−x%" or ✓; the header names the metric and its target. Only the target metric is colored.
- One switch look (a `.seg` without words), never stretched; "Include attrition & courses" is always in its place.
- Messages to team managers share one shape (`tlMsg`): hi {manager} · purpose · "• rep — detail" · thanks.
- Words: זמן לא זמין (not שחיקה), חוסרים (no-shows), היעדרות (leave in the sidur), אינטרוול, משרות / FTE. Long tips cut to
  two sentences. An empty page shows one line + its button. The "💡 add answered calls" chip opens the file picker.
- DESGIN.md: new rules 15 (design from where the user stands — in the journey and in the three time zones) and
  16 (words last).

### ☕ Breaks: up to 20 min in a row, one landscape A4 page, the procedure in color · 🎓 one plan date, shadow price in plain numbers, נציג · 🗓 constraints from the managers, Friday in "Before running"

- Breaks: ⚙ Slots and rules → "Most break minutes in a row" (default 20). A rep's minutes split into breaks no longer
  than that, as even as 5-minute steps allow: 7h → 20 + 15 · 8h → 20 + 20 (was 25 + 15) · 10h → 20 + 15 + 15. Bold on
  the board only when the breaks differ.
- Print: the board fits ONE landscape A4 page at the browser's default settings (font by places, row height by slots,
  shrinks itself if names run long); Word the same; Excel prints landscape, one page wide, the entitlement list on
  its own page. The delayed-break procedure is fully in color (start/end · question · action · priority 1 green ·
  priority 2 orange) and prints its colors.
- Recruitment: one 📅 "Plan until" date (top card) — both charts end on it, the plan's months run to it, the executive
  report measures to it. Default = the forecast's end (30 days … 6 months), ↺ back to it.
- Shadow price: one sentence per lever, in plain numbers ("1% shorter calls = 0:03 min (4:52 → 4:49) → answer rate
  +0.5 pts now · +0.1 by 28/01"); the "trainees not needed" column is gone; the report's "alone" in numbers too.
- Course overlap marks name their rule. The hidden "a location runs one course at a time" is now visible and
  editable: ⚙ Course rules → "At once" per location (default 1); the plan finds the earliest free slot by it.
- Words: a person is a נציג (in a course: נציג בקורס) — never חניך / עובד / סוכן (EN: rep).
- Auto-Scheduler: "⚙ Before running" = what is required (tagged, only while missing) + the rest. Last Friday is
  required only when building from the iron and it isn't known yet; "every Friday" keeps a one-line switch to come back.
- Constraints work in both modes (from the iron: vacation / can't = off; "until 14" / "from 12" / "10-14" = only
  those hours, a shorter shift if needed). One drop box takes all the managers' files at once (each file replaces only
  its own reps); "⬇ template for the managers" comes ANSWERED: rep × day, each cell = the rep's iron shift. Can't →
  delete it · only part → change the hours · vacation → write it. The sheet is locked except those cells; an untouched
  file = no constraints. A split shift shows in one cell ("08:00-12:00 + 16:00-20:00"); delete a part = only the other.
- The limit is enforced: in the file, a change beyond X (default 2, vacation free) is refused and a row over X turns
  red; in the app, only a rep's first X changed days count — the rest are listed as not applied (your own manual
  entries are never cut).
- ✂ Split shifts in the iron: the reader kept only a day's first row (the second part was lost from the hours, the
  capacity, the breaks and the generator). Every part is kept now; the generator keeps a split at its iron hours. Up to 2 per rep a week (vacation not counted; folded with the manual
  entry); a day over the teams' share (by the room the forecast leaves) or a rep over the limit is flagged.

### ☕ Break sheets: entitlement list, the procedure on its own, black & white · 🎓 Recruitment: one skill list, no NaN, shadow price

- Breaks export: by default the board + the day's break entitlement + the owed-break queue; the delayed-break
  procedure is its own export (📑). The entitlement list (from the sidur that covers the day, answering skills):
  each rep's shift(s) — a split shift adds its hours — hours, minutes (5 per working hour), long + short; 6 blank
  rows for backups not on the sidur (a day without a sidur: an empty list with the rule, to fill by hand). The
  sheets are black & white: bold black lines between places, grey = blocked, dashed = catch-up, bold minutes = the
  long break. Excel: the same, a black separator column between places, the list under the board.
- Fix (root cause): the Recruitment page counted reps with an old second skill filter — the KPI, the plan, the
  What-If and the realistic lens now all count the 🎧 answering skills' reps (untagged = קו 1), and only courses
  that train those skills. The KPI's skill chips set 🎧 itself. The report's headcount names its skills.
- Fix (root cause of NaN): a course with an empty / text field (hire rate, length, size, date — an old save or a
  partial file) reached the math. Every course is normalized when it changes or loads.
- The What-If counts graduates from today on (earlier ones are in today's team), so courses now move it; the
  report's What-If table adds "after recruiting the +N recommended". The hero says "not reached by <date>" (was a
  fixed "half a year"); hovering the curve shows the date, the answer rate and the gap to the target.
- 💲 Shadow price (fold under the levers, and a report section as a work plan): per lever — 1% shorter calls,
  10% less attrition, 1 point more availability — the answer-rate points now and at the horizon, the trainees no
  longer needed, and the improvement that alone would replace the extra recruiting.
- Courses table: tick rows (or all) → one hire rate for them, or delete them — undoable.
- The report's Gantt paints each course on the weeks it really runs (start → its last day) and shows its dates.
  The report stays in color. A plan row's highlight never sticks; a location no longer in the data leaves its rule.


- The executive report's scenario line is a condition, in its own box: "Provided that this is achieved — shorter
  calls 10% · less attrition 50% — the courses need +5 (without the improvement: +14)", plus "a scenario, not a
  forecast: it holds only if the improvement really happens". It names its levers, so it stands without the
  What-If section.
- Months carry their year in the plan and the trajectory line ("Dec 2026", "for Nov 2026"); the short-months
  line keeps each number readable in Hebrew ("Oct 2026: −42").

### 🔧 The What-If levers as a scenario for "are your courses enough?"

- Move a What-If lever (shorter calls, less attrition, less shrinkage, fewer no-shows) and the plan runs on it
  when you let go: a chip names the scenario, the number says it against the real one ("+5 … (instead of +14
  without it)"), and the button says "— by this scenario". "↺ Back to current" clears it. The real plan (the
  trajectory line, the report's plan) stays the real one; the report adds the scenario in one line.
- A month's numbers carry a check by the history's productivity (the file's answered × AHT per scheduled rep, last
  8 weeks — shrinkage already inside): "~129 needed" next to Erlang's 143 (peaks need more than an average).

### 🎓 Course rules in plain words; short months explained

- "Not at the same time" = rules: a row of location chips each — the lit ones never run a course together (two,
  three, any); "+ another rule"; ✕ removes. The same rule twice, or one inside a bigger one, isn't kept (a line
  says so). Replaces the group letters; earlier settings carry over.
- The months the additions can't close: one red line with what each still lacks ("Oct −42 · Nov −32"), then why
  (full courses / the first new course's date) and what helps (shorter courses, bigger classes).
- "Work days" → "Course days" (the table, the rules, the template; the file reader knows both).

### 🎓 A forecast or a sidur dropped on the Recruitment page loads as what it is

- Fix (root cause): every file dropped on the Recruitment page went to the course reader, which finds
  "courses" in almost any table — a forecast loaded as courses. A file whose header reads as a forecast or a
  sidur (or a workbook with iron / sidur sheets) now goes to the regular import; only the rest is read as courses.

### 🎓 Courses page: fast, clearer, rules for any locations, an executive report; breaks read the matrix

- Speed: with "include attrition & courses" on, every half-hour cell re-ran the headcount projection (15k
  projections and 63k course-end dates per change) — one per date now; "are your courses enough?" is worked out
  once per change (the plan box and the trajectory line share it); the hiring search is a binary search.
  A course edit / ✕: ~370 ms → ~160 ms on the test machine.
- "Are your courses enough?" judges a month on its AVERAGE (weekly points), not a snapshot on the 15th: a course
  that graduates on the 17th now counts for the rest of the month, so a shorter course moves the plan.
- "Not at the same time" for any set of locations: a group letter (א/ב/ג) per location in ⚙ Course rules; a
  course that runs at the same time as another in its lane is marked on its row (with which one).
- Hovering a suggested addition lights up its course in the table. The rows read right in Hebrew:
  "+4 · סה״כ 12 (מלא) · בשביל דצמ׳" (no arrows between numbers).
- 📄 Executive report (in the trajectory card's title row — a click there never folds the card): tick the
  sections — the numbers, the decision, month by month (Date Trends' monthly rows: calls, answer rate, AHT, gross
  hours, days at target), the plan month by month + what to add, the courses Gantt, reaching the target (What-If,
  levers as set), the headcount outlook, the course rules — then PDF (print) or Word. RTL, tables only. Each section carries, grey in brackets, how it is
  worked out (the formula in words). The top
  line names the answering skills counted and whether forecast weeks include attrition & courses.
- Breaks: the day's answer rate starts from the matrix's own number for that day (its calibration already
  carries the usual breaks) and moves by what the planning gains ("▲ 0.2% above the forecast"); a chip shows the loaded sidur week (off its
  week: one click goes there).
- Workforce: the iron validation matrix folds to its title like "iron vs sidur — by day" (remembered; folded it
  keeps the count to check).

### ↩ Calls come back after a lost day (elections, a closure, an outage)

- New layer on top of the forecast models (they stay as they were): after a closed day or a day far under
  normal, part of its calls come back over the next working days, fading — the share and the fade learned from
  your own history (½ · ½ while it is short); a short day (Friday) takes back in its own size. On a regular
  week it adds exactly 0. The comeback days no longer teach the normal week (next Wednesday stopped inheriting
  last Wednesday's bounce), and the 📈 fast lane no longer reads a comeback as a level shift.
- Nothing to know or switch on: when it is at work, the matrix week pill says "↩ +1,335 returning calls"
  (hover: the date and the first days) and Date Trends says it in one line; one click shows the forecast
  without them (the regular model), again = back. No switch to find in Settings; the backtest (⚙ Models & checks) shows it on your own history — the
  next days' error after past lost days without / with it — with its on/off (off = the old models exactly).
  Honest note: off also puts the comeback days back into learning, so "on" is not zero on a regular week.
- Fix (root cause): the anomaly check ran on the days the PREVIOUS rebuild had excluded, so a flagged day
  (an election day) dropped out of its own check, came back un-flagged and taught the series — on every other
  rebuild. Each rebuild now measures fresh.
- The week-pill chips (📈 / ↩) take the pill's own color — they were navy on the navy "this week" pill.

### ⚙ Settings: the manual forecast calibration is retired; the model machinery folds

- The backtest's "⚙ Apply N% calibration" (a hidden multiplier on every forecast) is gone: the 📈 fast lane
  already follows a real shift in the demand level, so the two double-corrected. A saved calibration goes back
  to 100% on load. The backtest still shows the daily pace, with one line pointing at the fast lane.
- Forecasting Models card: in view = the holiday calendar, 📈 follow sudden changes, the holidays table,
  planned events. Folded under "⚙ Models & checks" = the three model picks, the interval profile window,
  war/outage detection, the backtest and the excluded days.

### 🎓 Training pipeline: the page's decision, honest, every change undoable

- Recruitment page order: trajectory insights (fold, remembered) → What-If → the training pipeline (full
  width: the courses table and "are your courses enough?" side by side) → the recruitment simulation with the
  capacity outlook beside it — the courses sit between the two charts they feed.
- ⚙ Course rules (under the plan): class size and course length per location — a shorter course applies to
  that location's upcoming courses at once (undoable) and to every course the plan suggests; "ב״ש and
  רחובות never at the same time" makes the two share one course lane.
- Fix (root cause): a course file with the app's own header "ימי עבודה" lost every course's length (all
  became 12) — the length header now matches.
- Fix (root cause): the What-If and the trajectory measured the last week in the forecast file, whose agents
  are who answered (no skill split) — the 🎧 answering scope moved nothing. They now measure the first forecast
  week with today's team from the iron, in the scope, like the matrix (with the slot anchor — the same number).
- Fix (root cause): "Include attrition & courses" changed nothing when the forecast file ends before today
  (e.g. data to June, forecast July–September): the projection counted days from today, so those months were
  "0 days ahead". It now counts from the first forecast day when that is before today (`lensFrom`).
- One undo for every change to the courses — a course file dropped (new + updated), a course removed (✕),
  the plan applied: "✓ what changed · ↶ Undo" above the table brings the courses back exactly.
- The plan says what each addition is for ("→ Dec") and, in one red line under the number, the months no
  course can reach in time with the earliest graduation date. The trajectory line no longer promises
  "every month" when some months can't be reached.

### ☕ The center's own break sheet; template or auto-assigned

- Export = the floor's format (landscape, RTL): ① the board — a row per slot, "place 1…N" columns of
  name + minutes, unused places "blocked" (grey), catch-up places yellow; date + opening / closing
  supervisor lines; ② the owed-break queue (#, name, priority 1 / 2, placed at); ③ the delayed-break
  flowchart. Word and PDF carry all three pages; Excel (.xlsx) carries the board with its colors and merges.
- The export menu splits in two: 📋 Template (places per slot, blank names — the supervisor fills them)
  and 👤 Auto-assigned (names from the sidur, short shifts first, minutes per break; shown only when the
  reps have names) — each as PDF / Word / Excel (+ text for the assigned one).
- Long + short break = 60 / 40 of the break time in 5-minute steps: 7h → 20 + 15, 8h → 25 + 15,
  10h → 30 + 20; under 6h → one break. Break time = whole working hours × 5 (clean minutes on the sheet).

### ☕ Breaks tab; course reload never doubles; an honest, modular "are your courses enough?"

- New tab "Breaks": a break plan for the day. Every rep on shift (the sidur, else today's team from the
  iron; answering skills) gets a long + a short break (5 min per working hour of their own shift — 7h →
  20 + 15), each in its own slot, 1½ h apart, inside their shift. Each break sits where it costs the
  fewest answered calls (Erlang, the matrix's math), at most 6 per slot (default slots: 20 min, 09:40 →
  15:40; Friday → 12:00), never outside the center's hours (Settings). Short shifts are placed first.
- At a glance: one tile "breaks for every rep" (a square per rep: green = placed, red = no place,
  outlined = catch-up), one tile for the day's answer rate with this plan (bar + target line, ▲ vs the
  same breaks spread evenly). When not everyone fits, option tiles (earlier first break / later last
  break / more per slot) each show their answer rate — one click applies, a clear "↶ Back to …" undoes.
- Seats: a green cup = a break place, hatched = blocked for breaks, an outlined cup = a catch-up place
  (late in the day, and inside a short shift) for whoever missed theirs; an amber edge = the breaks take
  that slot under the need (in the legend only when it happens). Hovers are one short line.
- The sheet lists who goes when (name + minutes) plus the catch-up lines — no sign-up, no queue. Export
  (one button): PDF / print, Word (.doc), Excel (.xlsx, opens cleanly in Excel 2016), copy as text.
  ⚙ (in the toolbar): first / last break, Friday's last, slot length, cap, spare % — 24-hour lists.
- The course planner's undo is the same clear button.
- Fix (root cause): a quote inside a CSV field (ב"ש, סה"כ, חו"ל) opened a quoted field and swallowed
  the row — every course named ב"ש vanished from a course file. A quote opens a field only at its start.
- Course files: the same course again is recognized (name aside from spaces / quote marks / case, or
  the same location + start + length) — re-dropping a plan says "N already loaded — updated, not
  doubled".
- "Are your courses enough?": "yes" only when EVERY month reaches the target (it said "yes" when the
  short months were simply out of reach); each suggested change has its own tick; "↶ Undo" restores
  the courses exactly; "? How it is worked out" in three steps; a month click shows its numbers
  (needed · today − leaving + graduates). The Trajectory line follows the same rule.

### Forecast weeks: today's team vs "include attrition & courses"; trainees answering; uniform toggles

- Root cause: a forecast week without a sidur showed neither the iron nor today's team — it used the
  forecast file's historical staffing, silently scaled by attrition and courses. Now one switch,
  "Include attrition & courses" (off by default), on the matrix and on Date Trends (same state, same
  place — the far end of the toolbar): off = today's team = the iron (Friday by the rotation, the 🎧
  skills; no iron → the file's history); on = the same × projected headcount (− attrition + course
  graduates). Its hover says the week's change in people. Weeks with a sidur always show the sidur.
- 🎓 Trainees answering during their course (the instructor's weekly number): a chip in the matrix week
  bar opens a small box — how many, hours, days, counted as 50% (productivity + who shows up;
  remembered). The matrix and Date Trends count them; the scheduler's suggestions and the What-If
  don't. The cell hover says "incl. 6 trainees (12 × 50%)".
- One on/off look app-wide (gray track off, navy track on — the knob vanished on white buttons); only
  the holiday paint mode stays loud. The target metric (Settings) comes first in the matrix toggle.
- Matrix: no "i" icons — each explanation is the hover of its control. The week pill reads "Next week ·
  ↩ this week" (actual / forecast per day is already in the day headers; the hover repeats it).
- Date Trends: the "hover = … · click = …" line is gone.

### Recruitment & training: course files, editable courses, "are your courses enough?"

- Fix (root cause): a hire rate typed once (or in a merged cell) reached only the first course — the
  rows below were empty and fell to 85%. It now carries down; a file with no rate uses the "hire %
  for new courses" field (remembered), not a hard-coded 85.
- Course files read in any layout: odd HE/EN headers anywhere in the first 20 rows, any column order,
  a title row above, days / weeks / an end date, Excel serials, totals rows ignored, a timeline
  Gantt (dates across the top, marked weeks), courses as columns, or no header at all (by content).
  The same course again (name + start) replaces itself. The drop box shows the file it wants (a mini
  table) + "⬇ Excel template"; a file dropped ANYWHERE on the page is a course plan.
- One place for courses: the table, edited in place (name, trainees, start, days, hire %);
  "+ Course" adds a ready row. The separate 5-field form and the per-course skill list are gone —
  every course is new hires to קו 1.
- "🎯 Are your courses enough?" — rebuilt from `RECRUIT_PLAN_SPEC.md` (the first, one-date version
  could put a whole gap into one course): every month by the forecast's demand, needed vs expected
  reps (attrition, hire rate, a month's ramp-up); short months filled from the earliest course up to
  its location's class size (ב"ש 12 · רחובות 7 · בית 12, editable), then an extra course at the
  earliest free slot of a location. "Trajectory insights" shows the same answer.
- Course length = working days (Sun–Thu); closed holidays — the Hebrew calendar and your own dates —
  push the floor date. Saved courses convert once from calendar days. Location (בית / ב"ש / רחובות)
  is read from the course name, changeable in the table. Files: "weeks" = 5 working days.
- 🎓 Trainees answering: a number per day (a day left empty = none); hours by preset (08–13 /
  12–17 / 08–17) or your own.
- Monthly attrition sits next to the courses too — the same setting as Advanced Settings. Hebrew:
  staff who leave = "עזיבה" everywhere (was "נטישה", the word for abandoned calls).
- Fix (root cause): Date Trends showed a forecast day's answer rate as the historical rate carried
  forward — staffing (courses, a sidur, what-ifs) never moved it, and it disagreed with the matrix.
  Forecast days now use the matrix's rate (verified: courses lift a future day 73% → 93% on both).

### Friday rotation, why-not-scheduled, iron by day, trend charts, own holidays, fast forecast

- Fix (root cause): each rep works **every other Friday**, but the iron lists Friday for everyone
  eligible — so every iron total counted twice the Friday that is really owed (week 27: 58 reps
  with Friday in the iron, 29 on it). One rule now feeds utilization, the impact matrix, readiness,
  the below-iron list and "generate from iron": worked last Friday → off this Friday; didn't → due;
  last Friday unknown → half. `settings.friEvery` (2 / 1) switches it per center.
  Who CAN work Friday comes from the iron only: hours in the Friday cell. Anything else in it
  (חוזה, ללא שישי, empty, any text) = doesn't work Friday — never a validation error (unit-tested).
- Friday memory: one sidur is loaded at a time, so every sidur upload keeps its Friday — names only,
  the last 12 Fridays (~1 KB, `settings.friHist`). Without last Friday the card offers last week's
  file in a small drop box (only its Friday is read; the loaded sidur stays).
- "Friday — last week vs this week": two Fridays in a row · their turn and not in the sidur (with
  the status typed in the sidur) · on as the rotation says · off (worked last week) · worked last
  Friday and no longer active (left / resigned / not in the sidur or iron). Copy any list by team.
  Lives in the Auto-Scheduler (under step ①, the scheduler's week; a week with no shifts yet shows
  "their turn this Friday" — the list to build from) and folded into the Iron validation card.
- "Below their iron — who and why" (was "Internal Roster Optimization"): each rep carries the
  sidur's own reasons (vacation, sick, typed statuses, empty cells, or "no status — shorter
  shifts"); reason chips on top filter the list; the area is no longer capped at 300px; 25 rows.
- "Iron vs sidur — by day" (Workforce, full sidur): per day in people — the iron (light), the sidur
  (navy), the forecast need (tick) — with sidur hours ÷ iron hours under each day; click a day for
  its hours. Folds to one line ("89% of the iron in the sidur"), remembered.
- Date Trends charts: small multiples of the same periods as the table (calls, answer rate, AHT,
  occupancy; + productivity, TSF 30, net hours on demand), one crosshair + tooltip across all,
  click = open the period. "How they relate": calls/net hours/AHT/occupancy vs answer rate over the
  actual periods, fit line and one plain sentence (r and "every +X ≈ Y"). 📊 toggles the strip.
- Holidays table: "your own dates" — name, from–to, level (closed / half / Chol HaMoed / regular);
  they win over the Hebrew calendar and work with the auto calendar off.
- 📈 Fast forecast for sudden demand changes (user story: *as the WFM planner, when a wave of
  claim-status / claim-closure calls hits, I want the next days' forecast to follow within days —
  including the callers who abandoned and will call again — so tomorrow's sidur is not short*).
  Root cause of the slowness: each weekday learns only from its own weekday (a Tuesday surge reaches
  Wednesday a week later), Holt smooths, and the outlier guard clips the very surge days. The fast
  lane reads the last 10 working days against the same daily model fed only earlier history (and a
  billing calendar learned before the window — a surge on billing days was being read as
  "billing"), takes out callbacks (a share of the abandons above the usual rate: ¾ next working
  day, ¼ the day after), and when the shift is clear (≥6%, last 3 days the same side) moves the
  next days to the new level, fading back by half every ~2 weeks. Calm data is untouched.
  Shown only during a real shift: "📈 +18%" in the matrix week pill and one line in Date Trends;
  details + ⚙ fine-tune in Advanced Settings → Forecasting models.
- One skill list app-wide: the Workforce page's own "Skill" filter is gone — its place holds the
  same 🎧 answering-skills list as the matrix, scheduler, recruitment and Settings (one state).
  Every Workforce number follows it, so the utilization KPI and the iron-by-day summary are the
  same number (they were 90.6% vs 89%: one followed the page filter, the other also the 🎧 list).
- 📈 short explanation ("i" by the switch, panel intro): two plain sentences.
- Perf: `wfWeek()` built a new Set per sidur row on every call.

### Empty sidur → readiness → sidur from the iron

- Fix: an empty cell parsed as 00:00 (`normTimeAny("")`, `+"" === 0`), so a sidur with no hours
  yet was rejected as "no valid rows" — iron included. A named rep with a date but no hours is
  now "not scheduled yet", not a bad row.
- Fix: the week list was built from the forecast range only — after a refresh, a sidur week past
  the forecast (or with no forecast) vanished and the week picker went blank. The list now
  always includes the sidur's own week(s), and a loaded sidur opens on its week.
- Fix: an empty sidur's skill list came only from rows with hours (none) → the answering skills
  fell back to "all"; skills now come from every sidur row.
- Empty (or <10% scheduled) sidur upload: the toast and the upload box say "week N · not
  scheduled yet"; the app opens the Workforce page, where one readiness chart replaces the
  utilization KPIs + treemap — an Over/Under chart in people: per day, the answering reps (🎧)
  in the iron vs what the forecast needs; green up = surplus, red down = short, on tinted zones.
  Everyone in the iron counts as fit to work; statuses already typed in the sidur (חופש,
  התפטרות…) are flagged in one alert line, never subtracted. No forecast → reps per day.
  Clicking a day opens it: the same chart by hour (reps at the same time) + that day's statuses.
- The scheduler starts on "generate from iron" for that week (set once at upload; a full sidur
  sets fine-tune). No forecast for the week → the sidur is built from the iron as is.
- Generating from iron places everyone in the iron (only explicit full-day constraints are
  respected), and keeps reps outside the answering skills at their iron windows (they were
  missing from the generated sidur and its export).
- "Generate from iron" mode marks the answering-skill choice: a short label + a quiet ring on the
  🎧 picker (two soft pulses on entering the mode); hover says only those skills are placed
  against demand.
- The generated sidur of an empty sidur's week becomes the sidur (shifts, matrix capacity,
  Workforce rows) — every page reads it as a full one; persists across refresh.
- Absences impact matrix: on an empty sidur, "actual" = iron − known absences (was: every row
  read as a full-day loss, −55%); without a forecast it says a forecast is missing (not "load iron").

### Changed (scheduler polish & scope)

- ③ offers come only from reps in the answering scope (🎧) and never from reps kept "as is" —
  a digital rep no longer shows up to close voice demand.
- Hovering an offer previews it in the gap matrix: the covered cells lift, get a green border
  and show the value they would drop to, before anything is ticked.
- "Shifts moved" KPI counts moves only (= the day switcher sum); ③ extensions are their own
  sub-line ("+n extended in ③") and their own type ("extended") in the TL list.
- KPI units: answer-rate change shows "%", shortage shows "h"; in Hebrew the arrow reads the
  same direction as the label (before ← after).
- Readiness chips (forecast days / shifts / constraints) removed — the gate notes speak only
  when something is missing. ③ context line shortened.
- Auto-Scheduler step ① reads top-down: mode · week · answering scope → optional settings →
  the run button, placed alone after the settings (same look as before).
- "How the sidur was moved": each day button carries its short date (5/7) — the forecast shown
  is the sidur week's own; the day sentence says "this day", the weekly KPI tooltip says it is
  the sum of the days.
- ③ tray totals in rep-hours (was "missing half-hours", which counted a +6 cell as 6) — the
  total now equals the weekly KPI "after" value.

### Added

- Optimizer explainability ("How the sidur was moved", Auto-Scheduler, fine-tune runs): one
  day at a time, drawn the way the algorithm works — shifts SLIDE. Identical moves are one
  lane ("×14", bar labelled with its hours); each bar starts at its old slot (dashed outline),
  slides to the new one and turns navy with its new hours. Above, a colour-only strip
  (short — darker = more / surplus / balanced) switches from before to after as the bars land.
  One sentence carries the numbers; who moved is a collapsed list; ↻ replays.
- Weekly matrix, optimized view: each cell shows ▲n / ▼n reps vs the current sidur, and a
  "↔" in the day header opens the same explanation for that day.

- "What to send to team leaders" (result card): a checklist — one row per team leader; hover
  = the exact message, click = the changes; 📋 per TL or one message for everyone; "n/N sent"
  and "changed since sent". A switch per team (and "don't move" per rep) keeps them as in the
  sidur — the optimizer re-runs without them and every number, picture and offer follows.
- Uncovered demand: a line saying what it builds on (the moves you kept; approvals add on top
  and go into the export). The gap map is live — hover = reps short + how many offers help,
  click = only those offers, ticking an offer closes its cells (✓) before anything is applied.
- Export for the analyst: "📋 Copy for the sidur" (paste-ready, tab-separated) and CSV with only
  the sidur's input columns — entry · exit · day · name by default — one row per shift, each
  rep's rows together in the original sidur's order, days א→ו. ⚙ picks/reorders columns (drag)
  and the header row; remembered. The full export moved into ⚙.

### Fixed (round 5)

- Locking a team/rep made OTHER teams jump: locked reps stopped counting toward demand (they went
  to the rules-only group), so the optimizer compensated elsewhere — and every switch re-ran the
  whole optimizer. Now locked reps still cover demand, a switch changes only what it names, and
  switching back restores exactly the previous moves (no re-run, ~50 ms, no animation replay,
  save deferred). "↻ Re-optimize with your choices" is offered after a lock, never automatic.
- Split shifts (two shifts for one rep on one day): export, extensions, locks and restores now
  match the exact shift (the export used to drop one of them).
- Every dropdown stays inside the window (the export columns menu opened off-screen in RTL).

### Changed (round 5)

- Weekly shortage tile says "weekly", with "≈x% of the hours needed · ~y a day" and a tooltip
  (a morning surplus doesn't cancel an evening shortage).
- Kept reps stay on their line and show what was given up ("kept · instead of 10:00–17:00");
  "don't move" / "allow moving" are pill buttons.
- One reorder control app-wide (`chipOrder`): pill chips on a track, click = in/out, smooth
  pointer drag (first/last included), keyboard arrows. Used by the analyst export and the share
  summary. Export menu grows with its columns; the button reads "⚙ Columns".
- Analyst export: every rep × every day א–ו (Friday included; entry/exit empty when there's no
  shift). A "⤳ skip" chip marks a formula column in the sidur — the copy then runs in steps
  ("📋 Copy 1/2" → paste → "2/2").
- ③ Uncovered demand: offers and the gap map side by side (map pinned while scrolling). A tray
  shows what the selection closes and its service gain, with "➕ Add" and requests by TL. Short
  rows (likelihood dot · name · day · "until 17:00 · +2h" · 📱), details on hover, hover a row
  → its cells light up on the map. Likelihood filter with a one-line explanation. Adding an
  extension changes only that shift (no re-run); "Added to the sidur" lists each with ✕ to undo
  one (a rep changed their mind). The card explains why stretching is separate from sliding.

### Fixed

- "Projected answer-rate change" compared measured history with a pure model and counted every
  skill on the optimized side only — inflated. Both sides now run through the same model with
  the same answering reps; only the sidur differs.
- Result KPIs: "shortage, rep-hours (before → after)" leads; the coverage-rule KPI shows only
  when rules exist (no empty "—"); "hours moved" removed.

### Changed

- Auto-Scheduler page follows the manager's journey: ① prepare & run (constraints and coverage
  rules folded into one "⚙ Before running (optional)" section whose summary shows what's set)
  → ② the result (KPIs → how it moved → coverage → changes per team leader) → ③ what's still
  missing (extension offers + gap map) → the full schedule and pool for reference. ②, ③ and the
  reference tables appear only after a run. Replay is a small round ↻ beside before/after.

## Merged in PR #17

### Fixed

- Productivity read high on ACD exports whose login column is named "שעות נטו" / "net hours":
  it wasn't recognized, so the app estimated hours from the gross schedule × availability.
  Now read as net login hours (Book1 June 2026: app = file on every day, was −21%…+20%).
- Occupancy above 100% in a 0–1 column (1.114 = 111.4%, end-of-day ACD intervals) was read
  as 1.1%. The scale is now decided once per column; a day's measured occupancy is weighted
  by net hours when the file has them (matches the file's own totals).
- Weekly matrix: switching to the optimized preview no longer pushes the toolbar around
  (the preview chip is gone; preview = the toggle + a thin frame around the grid).
- "i" tooltips are never clipped: one floating tooltip, kept inside the window.

### Added

- Weekly matrix: "Optimized ✨" appears on any week that has a sidur — the first click runs
  the fine-tune for that week and previews it in place (the sidur is untouched).
- Home: the queue file's minimum in one line (date · interval · inbound calls · AHT) and a
  row of optional-column chips — hover = what each adds; ✓ for those your file has.
- Date Trends: "Net hours (actual)" column, shown only when the file has net/login hours
  (measured days only — never a projection).
- Share summary: drag the column chips to reorder the summary's columns (remembered).

### Changed

- All "i" tooltips rewritten short and in the user's terms (−55% text, EN + HE), no internals.
- Home: the 4 step cards are gone (the portals are the steps); sidur portal trimmed to one line.
- Matrix: the data-audit chip moved off the matrix (it lives on Home, next to the file);
  the calibration chip is a 💡 recommendation instead of a ⚠ warning.

### Fixed (earlier in this cycle)

- Productivity and occupancy were inflated whenever some intervals carried answered calls but no
  login hours (e.g. evening blocks exported without login): the numerator counted every
  interval's calls, the denominator only the logged-in ones. Both now cover the same intervals
  (example: 9.6 calls/hr · 80% shown as 12.0 · 100% before). Files with login hours on every
  interval are unchanged.
- Dragging the share-summary image (or any element) inside the page no longer triggers the
  drop-a-file ingestion.

### Added

- Date Trends: Days / Weeks / Months toggle. Week and month rows aggregate correctly
  (calls-weighted rates, occupancy and productivity as Σ÷Σ) and show "days on target"
  (e.g. 14/22) plus an actual / forecast / actual+forecast tag; click a period to open its days.
  A breadcrumb ("↩ Months › August 2026", also Backspace / Alt+←) returns to the same grouped
  view and window, flashing the row you came from. The summary row shows days on target too.
- 📤 Share summary (Date Trends): monthly image (copy to clipboard or PNG) or text of how we
  did and where we're heading, with live options — months back/ahead, which columns, insights
  on/off, and a free line for the reader — remembered in settings. Columns come from one
  registry (SHARE_METRICS). Insights: month-over-month, strongest month, forecast risk,
  courses joining (already in the forecast).

### Changed

- Date Trends opens on a window around today (or the end of the data when it is older):
  days 3 weeks back / 3 ahead, weeks 12 back / 8 ahead, months 6 back / 3 ahead.
- Date Trends: the guidance line above the table is hidden behind a quiet "?" next to the title.
- `trendDayStat(ds)` extracted from `renderTrends` (one source for days, periods and the summary;
  day-row numbers verified identical to before).

## Merged in PR #15

### Added

- Matrix: cumulative "day so far" service (AR/TSF per the toggle) on every cell hover, and
  before → after in the cell editor, from the day's first interval to the hovered one.
- Settings → 🎧 Answering skills: one persisted choice shared by the matrix, recruitment and
  scheduler 🎧 buttons (all stay in sync). Every skill ever seen is remembered; a reloaded
  sidur keeps the choice instead of resetting to קו 1; a skill new to the workspace triggers
  a one-time notice. Empty state: the list arrives with the first sidur (all count until then).

- AHT forecasting: three new models in Settings → Forecasting Models, alongside the existing
  ones — calls-weighted exponential smoothing, day level × intraday shape (interval factor
  shrunk toward the day when calls are few, smoothed with neighbouring intervals), and a blend
  of the two; plus Holt damped trend. The AHT backtest is now calls-weighted (WAPE) and ranks
  AHT models by error. Default model unchanged (4-week average) until the backtest says otherwise.

### Changed

- Matrix color scale: green only at/above target, light green within 3 points of it; below
  that, the week's under-target intervals split into four equal groups (red = worst quarter;
  fixed bands when the week has too little spread to rank). The daily strip uses the same
  scale. Legend reduced to three words (on target · close · below, darker = look first);
  the exact cut-offs are on hover.
- Weekly matrix is a one-screen page: no page scroll. The grid fills the window (rows stretch
  on big screens; on smaller ones cells go to one line, then drop the small scheduled/needed
  line, which stays in the hover). Holiday/Exception control moved into the matrix toolbar.
- Cell editor opens above the cell when there is no room below and is always kept inside the
  viewport, so Apply/Cancel stay reachable on the last rows.
- Week chip on the matrix: shows an explicit "↩ this week" button part when it can jump; when
  the current week is outside the data, its hover says why and how to fix it.
- Matrix: the standing calibration sentence above the grid is gone. Problems show as a
  toolbar chip only when actionable (hover = what's wrong, click = where to fix it).
- Every dropdown (.splitbtn) opens and closes by click: a second click closes it, as do a
  click outside and Esc; checkbox lists stay open while ticking.

## Merged in PR #14

### Fixed

- Matrix cell editor showed and edited the forecast file's staffing baseline even when
  a loaded sidur drives the cell, so agent edits silently did nothing. Sidur-driven
  cells now edit a separate what-if count (see Added).
- Matrix: an understaffed dot next to an on-target % read as a contradiction. Now a
  hollow ring = "fewer than the model sizes for, yet service is on target" (solid dot =
  real shortfall); the tooltip says why (measured vs forecast, primary-metric mismatch).
- Home portals: loaded forecast/sidur status now says WHAT was loaded (forecast date
  range · days · intervals; sidur week + dates · reps · iron). Problem rows collapse to
  one amber line (hover = full reasons, click = skipped rows); first-use help hides once loaded.
- Date Trends in Hebrew: dates now line up on one edge (holiday rows were flexed to
  the opposite side), digits stay LTR, and the 🕎 badge trails the date in reading order.
- Legacy `.xls` reader: formula cells with string results (STRING records) are
  now read — Workforce filter lists (site/team/skill from cols A/J/N) populate
  from real Tikshuv workbooks.
- A loaded sidur's week now survives a later forecast upload (week selector no
  longer resets and empties the manpower pages).
- A sidur-only workspace (no forecast) is restored after refresh instead of
  being replaced by sample data.

### Added

- Auto-Scheduler shows its week at the top: Mode 1 (fine-tune) is pinned to the loaded
  sidur's week; Mode 2 (generate from iron) gets a week picker for any forecast week.
- Matrix what-if staffing on sidur cells: change the rep count to see the day/interval
  effect (sidur file and scheduler untouched, persisted); ✎ + ↺ per cell, one-line
  notice on the scheduler page, "⬇ What-if changes" CSV (sidur → what-if, service before → after).
- Date Trends: "Hours to schedule (gross)" column — the matrix's target-sized "needed"
  (incl. shrinkage + absence) × ½h per day; dates centered.
- Workforce: team/skill/site filters are multi-select checkbox menus; treemap labels
  are sized to fit their tile; drill-down rows expand to the reps behind each group;
  🏖 vacation headroom per weekday under the impact matrix; Internal Roster
  Optimization follows the filters, expands to all reps, shows iron-vs-sidur per day,
  and copies grouped by team.
- One toggle language app-wide: pill segmented controls (.seg) and switches (.sw) for on/off.

### Changed

- 📣 Planned demand events take one number (extra calls) — the customers × % helper was removed.

### Fixed (this batch)

- Trends/forecast: `requiredAgents` memoized for range sums (`requiredAgentsMemo`).

- Weekly matrix: a week-vs-today chip (📍 this week / ⏮ N weeks ago / ⏭ in N weeks,
  plus "actual through <day>, forecast after"); click it to jump back to the current
  week. Each day header is tagged actual / forecast / ● today, and today's column is framed.
- Date Trends: header and the סיכום row stay pinned while the rows scroll.
- Matrix cell editor: source chip (actual/forecast), a live "scheduled · needed · metric"
  mirror that previews the effect before Apply, and a one-line hint per field.
- 📣 Planned demand events (Settings → Forecasting Models): size a known one-off surge
  once (total extra calls, or customers × % who'll call), spread over N working days
  (front-loaded or even). It's added to the forecast, badged in Trends and the matrix,
  and those days are kept out of model learning once they become history. A one-line
  hint on Date Trends points to it.
- 📊 Intraday call weights (Settings → next to the interval-profile window): the
  weekday × half-hour share matrix, a window switch with a one-line insight on what
  changing it moves, a "change vs other window" view, and click-to-pin shares (the
  rest of the day rebalances to 100%; forecasts only).
- `data-i18n-ph` / `data-i18n-title` are now applied by `setLang`.
- TESTING.md documents the automated unit + headless-browser checks.
- Browser-tab icon (embedded data-URI favicon from `images.jpg`); same logo in the footer.
- Iron gating: SLA impact matrix, validation matrix and the auto-scheduler are
  visibly disabled (grayed + explanation) until a סידור ברזל is loaded.
- SLA impact matrix rewritten: compares Iron base staffing vs actual roster per
  skill × day, only for validated Iron agents; unvalidated agents listed under *;
  follows the primary target metric (TSF/AR) from Advanced Settings.
- Auto-scheduler builds strictly from the validated Iron base; uncovered demand
  (ביקוש לא מכוסה) renders as a classic sidur matrix (intervals × days); the
  on-screen schedule and CSV export use the exact Tikshuv sidur-avoda column
  structure (מוקד, כניסה, יציאה, תאריך, יום, שם הנציג/ה, שעות, סטאטוס, …).
- Course Gantt upload on the Recruitment page — forgiving ingestion (fuzzy HE/EN
  headers, any date format, defaults for missing duration/yield).
- Treemap drill-downs: click a tile to break it down by team / skill / site.
- Forecast data audit: flags answered>offered (impossible AR), AHT outliers and
  far-off dates; matrix shows a calibration note when AR/TSF are uncalibrated
  model estimates.

- Test suite: `tests/unit` (43 assertions over dates/times, ingestion, Erlang
  math, scheduler, real-workbook parsing — run `node --test tests/unit/*.test.js`)
  plus `tests/browser/smoke.js` E2E; tests extract the shipped functions
  directly from `index.html`. See `AUDIT_PLAN.md`.

### Changed

- Internal Roster Optimization moved from Recruitment to the Workforce & Iron page.
- Nav tab labels no longer carry emoji.
- Drag & drop audit: multi-file drops now ingest EVERY file (forecast + sidur in
  one gesture); dropzones are keyboard-accessible (Tab + Enter/Space);
  drop-anywhere overlay yields to portal highlighting; scheduler constraints
  input is now a dropzone (multi-sheet aware) instead of a bare file picker;
  home-page copy mentions Excel and the Tikshuv workbook flow.

- Initial documentation baseline:
  - DESGIN.md
  - CONTRIBUTING.md
  - TESTING.md
  - ARCHITECTURE.md
  - INGESTION_SPEC.md
  - TROUBLESHOOTING.md
  - DATA_PRIVACY.md

### Changed

- AGENTS.md refreshed to match current implementation.
- Removed outdated known-bugs section that no longer reflected the codebase.
