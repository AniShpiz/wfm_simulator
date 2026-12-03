# DESIGN_UPGRADE_PLAN.md

A cook-ready plan to raise the app's visual design: phases you can run one at a time, each with its story, its
steps, the functions it touches, and the check that says it is done. It serves `DESGIN.md` (the bar, rules 1–35) and
never replaces it. Written 2026-12-03 against `main` @ 0d86d4b.

## Where we stand (measured, not guessed)

`tests/browser/design-rules.js --list` passes all 9 checks: contrast, the 9px floor, names, the hand, NaN, ≤ 4 KPIs,
one filled button, reduced motion, no page errors. The gaps are in what it does **not** measure yet. Measured at
1440 × 900 with `תחזית לדוגמה.csv` + the week-27 `.xls` loaded, every page, HE and EN:

| Page | Font sizes in view (rule 27: ≤ 4) | Weights (≤ 2) | Targets < 24px (rule 28) | Numbers without tabular digits (rule 29) | Elements with inline `style` | Height |
|---|---|---|---|---|---|---|
| Home | 7 | 3 | 1 | — | 2 | 900 |
| Matrix | 12 | 4 | 0 | 0 / 252 | 15 | 900 |
| Date Trends | 13 | 4 | **50** (`.trChip` 22px, `#trHelpBtn` 20px) | 0 / 388 | **177** | 1014 |
| Workforce | **17** | 4 | **37** (fold `summary` 19–20px, `.btn` 23px) | **22 / 43** (EN 48 / 70) | **224** | **1883** |
| Scheduler | 11 | 3 | 5 | 1 / 1 | 21 | 900 |
| Breaks | 8 | 4 | 0 | **20 / 39** | 46 | 900 |
| Recruitment | **17** | **5** | **21** (16px buttons) | 9 / 20 | 46 | **1732** |
| Settings | 13 | 4 | 14 (13px checkbox, 12–16px links) | 3 / 3 | 12 | 900 |

In the source (`index.html`, CSS = lines 8–955, ~98k characters):

- **232 distinct hex colors** (176 inside the CSS, 337 hex uses inside JS) against 16 tokens in `:root`.
- **40 font-size values** (`.8rem` ×54, `.78rem` ×35, `.72rem` ×25 … `7pt`, `10.5px`, `1.6rem`).
- 5 font weights (400 · 500 · 600 · 700 · 800, plus 900 on Recruitment).
- **20 border-radius values**, **56 distinct box-shadows**, 92 paddings, 95 margins, 18 ad-hoc z-index values.
- **347 inline `style="…"`** in the source, 36 `!important`.
- **42 `.info` "i" icons**: about 10 on one Settings screen (rule 14 asks for the hover of the control instead).

Seen on the screenshots (to judge by eye, then root-cause):

1. **Home after the files are in** still opens on "Welcome to the WFM simulator" and the two upload boxes. It does not
   answer stage ① of the week ("is my data in, and what next?").
2. **Matrix marks that argue with the %:** from 12:00 on, cells at 76–78% under a 90% target carry the purple ■ "more
   than needed", while the morning cells at the same % carry the red ● "under". Same %, opposite verdicts. And when a whole
   week is under target the entire grid turns peach, so being loud tells the user nothing (rule 26: the further off,
   the louder).
3. **Recruitment stacks notices** (an amber banner, a blue banner, then a fold) above its first chart, plus big
   empty chart areas.
4. **Workforce is 1883px tall.** The "iron base fix matrix" paints every row amber.
5. **At 1024px the header wraps to two rows** (brand above the nav). With the fixed footer (name, email, language)
   and `body{padding-bottom:78px}`, about 130px of every screen is app frame, not data.
6. **Date Trends shows 53 emoji in one view** (a 📈 on every date row), so the icon stops meaning anything.

## How each phase is cooked (the loop)

1. Branch `feat/design-<phase>` from `main`. Write the user story + Given/When/Then (rule 34) in CHANGELOG first.
2. **Before shots:** `node tests/browser/design-shots.js before` (Phase 0 adds it; it saves PNGs + `metrics.json`).
3. Edit in small batches. After **every** batch, run the page-error sweep (reload with data, click all 8 tabs). A `//`
   comment mid-line once blanked the matrix, and the owner opens `index.html` mid-session.
4. **After shots** + `node tests/browser/design-shots.js after --diff before`: the metric budget may only go down.
5. Gate: `node --test tests/unit/*.test.js` · `design-rules.js` · the area's own browser test · HE + EN.
6. Owner eye check on the before/after PNGs (the browser lies about Word; the eye is the final judge of looks).
7. One PR per phase. Update `DESGIN.md` (tokens table) and `AGENTS.md` only where the phase changes a rule or a name.

Never in this plan: a dependency, a build step, a dark theme, a new page, or a change to any number the app computes.
The design changes; the math doesn't. Every phase is "read only" for the forecast and the scheduler.

---

## Wave A — the foundation (low risk, high reach)

### Phase 0 · Measure what the eye catches (S)

*As the owner, I want the design gaps counted on every build, so that the look can only get better, never drift.*
*Given a build, When I run `design-rules.js`, Then it prints sizes / weights per view, targets < 24px, numbers without
tabular digits and inline styles, each against a budget.*

- `tests/browser/design-shots.js <tag> [--diff <tag>]`: the 8 pages × HE (+ EN metrics) with data, viewport shots + full
  page + 1024px shots of Matrix and Workforce → `tests/browser/shots/<tag>/` (git-ignored). The prototype is in this
  session's scratchpad `shots.js`. Move it in and reuse `design-rules.js`'s loader.
- `design-rules.js` gets 4 new checks, as **budgets** (a ratchet), not pass/fail on day one:
  `sizes` (≤ 4 per view; the matrix grid exempt as its own view), `weights` (≤ 2), `target` (≥ 24 × 24 for every enabled
  control), `tabular` (every all-digits text node). The budget file `tests/browser/design-budget.json` holds today's
  numbers. A build over budget fails; a build under it prints "lower the budget to N".
- `tests/unit/css-budget.test.js` (static, Node): distinct hex outside `:root`, font-size values, radii, shadows, z-index,
  inline `style="` count, against the same budget file.
- Done when: both tests pass on `main` unchanged, and the budget file equals the table above.

### Phase 1 · Tabular digits everywhere (XS — one line)

*As a planner, I want every number column to line up, so that I compare days at a glance.*

- Root fix, not per element: `body{font-variant-numeric:tabular-nums}` (Segoe UI and Arial both have `tnum`). Then delete
  the scattered per-class `tabular-nums` rules.
- Check: `tabular` budget → 0 on all pages; Breaks and Workforce shots don't shift; print and Word exports still look right
  (`report-format.js`, `breaks-print.js`).

### Phase 2 · Design tokens: type, weight, space, radius, shadow, layer, color (L)

*As the owner, I want every page drawn from one small set of sizes and colors, so that the app reads as one product.*
*Given any page, When it renders, Then it uses ≤ 4 sizes and 2 weights, and every color comes from `:root`.*

Add to `:root`, and to `DESGIN.md`'s token table **first** (rule 27):

| Family | Tokens | Replaces |
|---|---|---|
| Type | `--t-cell` 10px (dense grid only) · `--t-sm` 12px · `--t-md` 14px (body) · `--t-lg` 16px (card title) · `--t-xl` 22px (KPI) | 40 values |
| Weight | `--w-reg` 400 · `--w-bold` 700 | 500 / 600 / 800 / 900 |
| Space | `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s6` 24 | 92 paddings / 95 margins |
| Radius | `--r-sm` 4 · `--r` 8 · `--r-pill` 999 | 20 values |
| Shadow | `--sh-card` · `--sh-pop` · `--sh-modal` | 56 values |
| Layer | `--z-sticky` 10 · `--z-pop` 100 · `--z-modal` 200 · `--z-toast` 300 · `--z-top` 1000 | 18 values |
| Neutrals | `--n-0` #fff … `--n-900` (7 steps around `--bg`, `--border`, `--muted`, `--ink`) | ~60 grays/blue-grays |
| Data | `--c-1…--c-7` (= `QPAL`) · `--c-fc` (forecast) · `--c-need` (required line) | chart hexes |

Steps:
1. Migrate the CSS block (lines 8–955) **mechanically**: each value goes to its nearest token. A visible change larger
   than one step goes on a list for the owner, and is not forced.
2. **Weights:** 600 and 800 map to 700, and 500 to 400. Check the Hebrew headers (Segoe UI 700 in Hebrew is heavier than
   600). If it reads too heavy, the token is 600, not 700; the owner decides on the shots.
3. Print (`@media print`), Word (`wordMarks`, inline styles that Word needs) and the break sheets keep their own sizes.
   Paper is exempt and stays as it is.
4. Done when: the `css-budget` numbers fall to about 25 hex outside `:root` (skill/print exceptions listed), 6 font sizes,
   3 radii, 3 shadows, 5 z-index values. `sizes` ≤ 4 on Home, Scheduler, Breaks and Settings.

### Phase 3 · The hand: every target ≥ 24px (S)

*As a planner on a laptop, I want every chip, fold and small button easy to hit, so that I never miss-click a filter.*

- One rule per family, not per element: `.btn.mini`, `summary`, `.trChip`, `.linklike` used as a button, `input[type=checkbox]`
  (its `label` becomes the target), and the `.info` icon (until Phase 7 removes most of them). Use `min-height:24px` + padding
  from `--s1`. A tight row keeps its look; the hit box grows with padding, not with a visible size.
- Done when: `target` budget → 0 on all 8 pages; the matrix toolbar still fits one row at 1280px (rule 22).

---

## Wave B — the journey (the user feels it)

### Phase 4 · Home = "Is my week in?" (M)

*As a planner on Sunday, I want Home to tell me what is loaded and what to do next, so that I start the week in one click.*
*Given the history file and a sidur are loaded, When I open the app, Then Home shows one row per kind with ✓ + its date
range vs today, and ONE filled button to the next stage.*

- Empty state (nothing loaded) stays as it is today: the hero plus the two drop boxes. That is the right first-open screen.
- With data: the hero and the drop boxes fold into one quiet line, "Replace a file" (dropping anywhere still works,
  rule 24). In their place, a **status list** built from what already exists: history (`maxDate`, days, `fcX_*` chips), sidur
  (`sidurWeek()`, the 📅 chip's words), committed hours (`state.commit`), courses, the 📁 folders (`FD.st`). Each row: ✓ or
  "—" + the time zone in words ("through 28-Oct · 5 weeks before today"). Nothing red unless a kind is broken (`FD.st` err).
- ONE primary action = the next stage of the week (stage ② "Next week's demand" → the matrix on the first forecast week).
- Reuses `renderSidurChip`, `fdSync`, the `fcX_` chips. No new data, no new settings.
- Test: extend `smoke.js` (or a new `home-status.js`): empty → hero; loaded → 1 filled button, rows = kinds loaded.

### Phase 5 · Quiet normal, loud abnormal, re-tuned (M, root cause first)

*As a shift manager, I want the loudest thing on screen to be the one that's most wrong, so that my eye goes there first.*

Each item starts with a trace (rule 8), not a restyle:
1. **Matrix ● and ■ on cells that both read 77%:** find which number each mark compares (`evalInterval` on scheduled vs
   required, or measured AR on history days?). One cell should carry one verdict, from the same source as its %. If
   history days use measured AR while the marks use the model, the history cell drops the model mark (or the hover
   says it). Test in `forecast-logic.js` / `matrix-time.js`.
2. **Saturation:** today the tint is binary below target. Grade it by distance (`tier-*` classes: within 3 pts = tint,
   3–10 = the tier color, > 10 = bold + ▼). A week that is all 2 points under then reads calm-amber, not alarm. Contrast must
   still pass on faded forecast rows.
3. **Recruitment's stacked notices** become one decision line ("39 reps short by 28-Jun-2027 — 4 more courses close
   it") inside the card. The rest goes into the existing "more detail" fold (rules 7, 30).
4. **Workforce "iron base fix" table:** amber on every row means nothing. Color only the cell that is off; the row stays white.
5. **Red KPI numbers** (Recruitment "−19", "79 → 75"): red only when it is past the target AND the user can act. Otherwise
   navy plus the sign.
- Done when: the **one-glance test** passes on the shots (the owner names the worst thing on each page in 3 seconds),
  and the **grayscale test** passes (screenshots in grayscale still show the order of importance).

### Phase 6 · Fewer words, fewer icons (M)

*As a planner, I want each screen to carry only what I can't see in its numbers, so that I read less and decide faster.*

- **The 42 `.info` icons:** the explanation moves into the hover of the label it explains (rule 14, now app-wide).
  An "i" stays only where the label is a number or a chart title.
- **Emoji:** one per concept per view (rule list in DESGIN "Deliberately not adopted"). The 📈 on each Trends date row goes
  into the column header. Rows keep only the marks that differ between days (↩ ▲ 📣?).
- **Words diet:** per page, cut every sentence that restates a number beside it (rule 30). Baseline word counts (HE):
  Trends 705 · Workforce 596 · Recruitment 429 · Settings 191. Target: −25% without losing a decision.
- Every cut string is removed from BOTH EN and HE in `I18N` (no orphan keys; `page-integrity.test.js`).

---

## Wave C — deeper (higher risk, page by page)

### Phase 7 · Styles out of the renderers (L, one page per PR)

*As the owner, I want a page's look to live in the CSS, so that a token change reaches every chart and table.*

- 347 inline `style=` and 337 hex in JS: Workforce (224 visible), Trends (177), Breaks (46), Recruitment (46) first.
- A layout value becomes a class. A color for canvas / SVG reads the token once: `TOK = getComputedStyle(document.documentElement)`
  → `tok('--c-fc')`, cached and refreshed by `setLang` / `renderAll`. One `chartTheme` (axis font `--t-sm`, grid `--n-200`,
  forecast = lighter + dashed per DESGIN › Charts) used by `renderTrendDash`, `renderIronDays`, `renderTreemap`, the
  Recruitment trajectory, `spark`, `shareCanvas` (the PNG keeps exact values; it is an export).
- **Exempt:** Word / print HTML (`rcReportHtml`, `brkSheetHtml`), because Word drops most selectors. Inline styles stay there.
- Done when: the `inline style` budget per page ≤ 20, and each page's shots match its before set except the listed fixes.

### Phase 8 · Long pages fold to their answer (M)

*As a planner, I want Workforce and Recruitment to fit their answer in one screen, so that I scroll only for detail.*

- Workforce 1883px → KPI row + "Below their iron" open; "Iron vs sidur by day", "Where do the iron hours go?", "Fix matrix",
  "Friday" folded with their one-line summaries (rule 9; the fold state is already remembered).
- Recruitment 1732px → trajectory + the plan's answer; What-If and the course table one click down. Empty chart areas
  shrink to their content (reserve height only for data that is coming, rule 33).
- Done when: both pages show L1 + L2 inside 900px with default folds (rule 31), and nothing is more than 2 clicks deep.

### Phase 9 · The frame: header, nav, footer (S, owner decision)

*As a planner on a 1024px laptop, I want the app's frame to take one thin row, so that the data gets the screen.*

- **Header:** under 1280px the brand shortens to the icon + "WFM" (full name on hover). Nav and chips stay on one row.
- **Footer** (name, email, language): today it is fixed and takes about 40px plus 78px of body padding on every page.
  Options for the owner: (a) static at the end of each page, (b) the language into the header beside the chips and the
  attribution into Settings › ✉, (c) keep it fixed. **Recommended: (b).** The owner's name and role stay visible where
  feedback is sent.
- Done when: at 1024 × 768 the matrix's whole day + its key fit without scrolling (today the key sits behind the footer).

### Phase 10 · Narrow, print, both directions (S, closing pass)

- 1024px: every page, HE + EN, no horizontal scroll outside the matrix grid; the toolbar rule 22 holds.
- Print / PDF / Word untouched by the tokens (Phase 2 step 3): `report-format.js`, `breaks-print.js`, `share-summary.js`.
- RTL/LTR: all new text through `t()` + `data-i18n`; isolates for numbers and dates (`fmtD`, `.num`).
- Update `DESGIN.md` (the token table, rule 27's "4 sizes / 2 weights" now measured) and `TESTING.md` (the new checks).

---

## Order, size, risk

| # | Phase | Size | Risk | Why this order |
|---|---|---|---|---|
| 0 | Measure | S | none | Without it, "better" is an opinion (rule 35) |
| 1 | Tabular digits | XS | very low | One line, every page gains |
| 2 | Tokens | L | medium (look) | Everything after it reads tokens |
| 3 | Targets ≥ 24px | S | low | Rides on the space tokens |
| 4 | Home status | M | low | The first screen of every week |
| 5 | Salience | M | medium (meaning) | Root-cause items; may touch mark logic |
| 6 | Words & icons | M | low | Needs owner review of each cut |
| 7 | Styles out of JS | L | medium–high | Many renderers; one page per PR |
| 8 | Long pages fold | M | low | After 7, the cards are clean to fold |
| 9 | Frame | S | low | Owner's call on the footer |
| 10 | Closing pass | S | low | Proves nothing broke on paper or at 1024px |

Suggested PRs: **#1 = 0 + 1** · **#2 = 2 + 3** · **#3 = 4** · **#4 = 5** · **#5 = 6** · **#6–#9 = 7 per page** · **#10 = 8 + 9 + 10**.

## Decisions only the owner can make

1. Bold = 700 or 600 (Phase 2, on the shots).
2. The footer: (a) / (b) / (c) (Phase 9).
3. Home with data: the status list replaces the welcome hero (Phase 4)?
4. The matrix marks: one verdict per cell from the same source as its % (Phase 5.1)?
5. Each words-diet cut (Phase 6), approved page by page on the before/after shots.
