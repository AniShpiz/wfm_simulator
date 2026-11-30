# HOLIDAY_FORECAST_SPEC.md — three holiday improvements, each measured before it ships

Status: **A shipped** (PR #55; 3 Hanukkahs a week ahead 12.9% → 6.6%). **B + C1 built** (branch `feat/holidays-bc`,
2026-11-30 — numbers in CHANGELOG: the week after 14.0% → 12.2%, holiday days 23.0% → 9.6% on the rolling bench). The
gate is the simple form (a kind's run-up on only when every past year ran under 97%); C2 (the rebound) and C3 are
still plans. PR #54 shipped Hanukkah as Chol
HaMoed (step 0). Read this before touching `HEB_HOLIDAYS`, `holidayFactor`, `rebuildLearningSeries` or `forecastDay`'s
holiday lines.

## The bar (the owner's rules for the forecast — non-negotiable)

| Rule | What it means here |
|---|---|
| A scoped change moves nothing else | Every PR lists exactly which forecast days change (a day-by-day diff vs `main`, half hour by half hour). Days outside the scope stay **identical**, or the side effect is shown to the owner and approved first. |
| Measured before claimed | On the owner's real history (2023–2026, `tests/browser/holiday-bench.js`, a week ahead — the plan's horizon) **and** on generated centers whose truth is known (`tests/browser/holiday-synth.js`, new). A component ships only if it is better on both. |
| Automatic, dynamic | The app tests each holiday component on the file's own past, every time a file loads, and switches it on **only where it lowers the error** (the pattern of `rtParam.guard`, `profBacktest`, `rankModels`). Nothing for the user to set. |
| The user stays out of the math | No new control (rule: "additions only, no new controls"). Words stay plain on screen; the numbers live in 🧪, 🧮 and 🔬. |
| Silence when all is well (DESGIN 7, 26) | A holiday whose component is off says nothing. A day with a learned effect keeps its existing 🕎 pill; the hover gains one line. |
| One concept, one place | The holidays table stays the one place a holiday is defined (one row per holiday — days in a row with the same name and level = one row). |
| Additions only | Existing levels (`closed`, `eve`, `chm`) and their learning stay as they are unless a component below replaces one **and measures better**. New models are added, never changed in place. |

## Evidence (the owner's file `2023_2026_nov.csv`: Jan-2023 → 22-Nov-2026, hourly, with the file's own forecast)

Each holiday day as a share of a usual day around it (same weekday, ±5 weeks, no holidays):

| Day | 2023 | 2024 | 2025 | 2026 | Note |
|---|---|---|---|---|---|
| Hanukkah, weekdays | 86–117% | 78–96% | 83–94% | — | ≈ 87% — Chol HaMoed's pooled ≈ 75–79% cuts it too deep |
| Hanukkah, Friday | 83–89% | 76% | 80% | — | ≈ 82% |
| Erev Rosh Hashana, weekday | — | 14% | 18% | — | **not in the calendar** → forecast as a full day (+614% / +402%) |
| Erev Sukkot, weekday | — | 25% | 28% | — | not in the calendar (+216% on 6-Oct-2025) |
| An eve on a Friday | 52–87% | 87% | — | 88% | the eve factor (≈ 24%) is learned on weekdays and applied to Fridays (31% → 68% error) |
| Chol HaMoed Sukkot | 70–79% | 64–91% | 65–95% | 59–84% | 2026 ran under every past year — nothing in the history foretold it |

The week after a holiday (the app a week ahead, signed error of the first 6 working days; 2023 Sukkot left out — the war
began 7-Oct-2023):

| After | App | The file's own forecast | First 5 working days vs the same weekday **before** the holiday | … vs **2+ weeks after** |
|---|---|---|---|---|
| Pesach | −20% | −6% | 132% | 103% |
| Yom HaAtzmaut | −12% | −5% | 117% | 106% |
| Yom Kippur | −15% | −4% | 109% | 100% |
| Sukkot | −11% | −2% | 111% | 103% |
| Rosh Hashana | −4% | +3% | — | — |

**Root cause of the week-after miss: mostly the weeks BEFORE the holiday, not a rebound.** The post-holiday week is
only 0–6% above the weeks that follow it, but 9–32% above the weeks before. The run-up to a holiday is quieter; those
weeks teach the regular model a low level, and the return to normal then reads as a miss. A small real rebound (+3–6%)
exists on top.

## The models the holiday work stands on (the app's registry — `Models` in index.html)

Every volume model forecasts a weekday's **daily total**, week by week, on the billing-normalized series that
holidays / anomalies are kept out of (`rebuildLearningSeries`). The day's total is then split by the interval shape
(`profileShares`). The model in use is picked **per horizon** (`HZ` = next week · 2–4 · 6–13 weeks) by `rankModels`:
the WAPE of the daily totals in a rolling backtest that never sees the week it scores (`backtestModel`). A model picked
by hand stays in use at every horizon.

| Kind | Model (id) | What it is |
|---|---|---|
| Calls | `ensemble5` | The 5-method ensemble of the `interval-demand-forecast-ensemble` skill, v2: EMA (α tuned) · MA(3) · expanding mean · linear trend · exponential trend, h-step with damped trends, weighted by inverse one-step MSE |
| Calls | `prophet` | Prophet-style (Taylor & Letham 2018) built for a file with no server: a piecewise-linear trend with a changepoint at mid-history (each half fitted on its own); the level = the second line's end, slope 0.3 · first + 0.7 · second, damped 0.9 per week ahead. The owner's strong performer (on the 2023–2026 file it wins 2–13 weeks ahead: WAPE 6.4% / 5.4%) |
| Calls | `holt_damped` | Holt with a damped trend (α 0.4, β 0.2, φ 0.95) |
| Calls | `theta` | The Theta method (Assimakopoulos & Nikolopoulos 2000; = SES + half the linear slope, Hyndman & Billah 2003), drift capped |
| Calls | `sqrtses` | SES on √(calls + ¼) (Brown et al. 2005; Aldor-Noiman et al. 2009), back-transformed with its variance |
| Calls | `comb` | The median of theta · √SES · 4-week weighted · damped Holt · 8-week mean (Stock & Watson 2004) |
| Calls | `wavg4` · `lastweek` | 4-week weighted mean (wins next week on the 2023–2026 file: 5.5%) · last week |
| Handle time | `ma4` · `wavg4` · `lastweek` · `ewmavw` · `hier` · `blend` · `holt` | `ewmavw` = call-weighted, decaying; `hier` = the day's AHT × the interval's shrunk factor (Brown et al. 2005: lognormal durations); `blend` = their mean |
| Patience · no-shows | `ma4` · `wavg4` · `lastweek` (MPT) · `mix3` · `fast` · … (abs) | as in AGENTS.md |
| Any kind | `custom` (🛠 my model) | Level reaction a · trend share tr, tuned in the play window (🎯 grid search on the backtest) |

**Why the models miss the week after a holiday.** The holiday days are taken out of the series, but the quieter weeks
before a holiday are not. Every model reads them as the newest level: `wavg4` / `lastweek` copy it, and `holt_damped`,
`theta` and `prophet` turn it into a downward slope. Prophet is the most exposed, because its changepoint line ends
exactly on the lull. After the holiday, demand returns to the level of the weeks before the lull, and the forecast
starts the week 10–20% short.

**How the holiday layer meets the models.**
- **Model-agnostic and multiplicative on the daily total.** It is the same place where `holidayFactor` and the billing
  factor apply today, so it works with whichever model wins each horizon.
- **The gate measures with the model actually in use** at that horizon (`modelFor`), not with one fixed model.
- **Options for C, added and never changed in place:**
  - (a) Lull days teach their own factor and stay out of the level (the layer, for every model).
  - (b) A holiday-aware Prophet variant `prophet_h` added to the registry: the changepoint fit runs on the
    lull-normalized series, like Prophet's own holiday regressors with windows. It wins only where `rankModels` says so.
- Both are tested; only what lowers the WAPE ships.

## Proof before any change (the owner's rule)

A model / factor change ships only with these numbers, on the real file, a week ahead **and** two weeks ahead (the
plan's horizons), against `main`:

| Measure | Definition | Must |
|---|---|---|
| WAPE | Σ\|F − A\| ÷ ΣA of the daily totals on the target days | lower in total and in every year with data (a year may tie within 0.5 pt) |
| Bias | ΣF ÷ ΣA − 1 | closer to 0 |
| ERR per day | F ÷ A − 1, every target day | no target day worse by > 10 pt |
| Interval WAPE | Σ\|F − A\| ÷ ΣA per half hour | not worse (the shape is not touched) |
| Everything else | `forecast-diff.js` | identical, or the listed side effect approved |

## The machinery all three reuse (nothing new where something exists)

| Need | Existing piece | Used as |
|---|---|---|
| Which days are a holiday | `HEB_HOLIDAYS` + `holidayLevel` + the holidays table, `applyCustomHol` | the definition, unchanged |
| A day's factor | `HOLIDAY_FACTORED` + `state.holidayFactor` (median ratio, ≥ 2 days, defaults) | kept for eve / chm; new groups sit beside it |
| A wave over the days after a date | 📣 `evKindFx` (median rise per working day vs `evUsual`, stops < 3%) | the post-holiday wave (C2) |
| Off when it does not help | `rtParam.guard`, `profBacktest` best-of, `rankModels` / `backtestModel`, `HZ` horizons | the gate (`holGate`, below) |
| Proof on real data | `holiday-bench.js` (built and run in the Hanukkah work; kept in the session backup, to be re-added to `tests/browser/`) | the measurement of every PR |
| Proof nothing else moved | the day-by-day diff used in PR #54 (scratch `same.js`) | becomes `tests/browser/forecast-diff.js` |
| Seeing it | 🔬 analyst mode: `state._why` ("model × billing × 🕎 = total"), `anPanel` | factor, its band, n, the gate's verdict |

From the `interval-demand-forecast-ensemble` skill:
- **Robustness by combination.** A holiday factor is never one estimate. It is the shrunk blend of the same holiday's
  past years, the same day kind (Friday / weekday) and the level's pool.
- **Recent vs full-window error.** If the last half of the occurrences scores > 10% worse than all of them, the
  effect is drifting: recent years get more weight.
- **Asymmetric bands (R_H / R_L)** from the spread of the past ratios. They are shown in 🔬; they never move the
  forecast.
- **"Provisional" until enough history.** With fewer than 2 past occurrences, the component stays off (the regular
  forecast).
- **Top-down cascade.** The daily total × the interval shares, the app's existing method. A holiday's own intraday
  shape is out of scope here (a later step, with `profHist` / `profPatterns`).

### `holGate` — the automatic test that decides, per holiday and per component

```
for each holiday kind H (Hanukkah · Erev RH · Erev Sukkot · eve-on-Friday · after-Pesach … ) and component c:
  for each past occurrence k of H in the file (oldest first, k ≥ 2):           # leave-future-out (rolling origin)
    learn c ONLY from occurrences before k and data before cut_k = start_k − 7 days
    forecast H's days (and, for C, the 6 working days after) at a week's horizon
    e_with += |F_with − A| ;  e_without += |F_without − A| ;  a += A
  c is ON for H  ⇔  n ≥ 2 tested occurrences  AND  e_with / a  <  e_without / a − 1 pt
recomputed when the file changes (memo on _serVer + the holidays table); the verdict + both errors go to 🔬 and 🧪
```

Factor estimate inside a component (empirical-Bayes shrinkage toward the pool, Efron & Morris 1975):

```
f_H = w · median(ratios of H's past days of this day kind) + (1 − w) · f_pool(level, day kind)
w   = n_H / (n_H + κ),   κ = within-year variance / between-holiday variance  (learned; floor 1, cap 6)
ratio = day total ÷ usual day  (same weekday, billing-normalized, the weeks BEFORE the stretch — the forecast's own
        vantage point; ±5 weeks only where measured better)
war / outage weeks (`anomalyDates`, low-period) never act as a usual day
```

## A · Hanukkah gets its own factor (smallest; partly measured)

*As a planner, I want Hanukkah week forecast from what Hanukkah did in past years, so that I staff it neither like a
regular week nor like Chol HaMoed.* Given a history file with ≥ 2 past Hanukkahs, When I open Hanukkah week, Then each
day = the regular forecast × Hanukkah's own learned share (weekdays ≈ 88%, Friday ≈ 82% on the 2023–2026 file), and
every other day of the year forecasts exactly as on `main`.

- **Level.** A new level `vac` ("a working holiday that learns from past years") for 25 Kislev → 2 Tevet (3 Tevet after
  a 29-day Kislev). It is one row in the holidays table. `chm` stays in the list, so the owner can still set Hanukkah back.
- **Learning.** Per day kind (`holKeys`: vac|F · vac|W · vac), against the weeks around it. Hanukkah days **keep
  teaching the regular series** (`holOdd`: vac is not a day to set aside). This is what made every other day identical
  in the measured version.
- **Leaving the Chol HaMoed pool** sends Sukkot / Pesach back to their `main` values (the +5% from PR #54 goes away).
  This is a side effect to show, not hide.
- **Gate.** No past Hanukkah → factor 1 (the regular forecast; nothing on screen). Tested occurrences ≥ 2 and better →
  on.
- **Measured (the earlier version):** 3 Hanukkahs 12.7% → 6.6% (2024: 15.4 → 8.6, 2025: 13.9 → 2.8); every
  non-Hanukkah day identical to `main` at 4 cut dates.
- **Acceptance.** Hanukkah error ≤ 7% on the real file. The synthetic test recovers a planted 0.87 / 0.82 within ±0.03.
  `forecast-diff.js` lists only Hanukkah days, plus Sukkot / Pesach returning to `main`.

## B · The missing eves + an eve on a Friday

*As a planner, I want Erev Rosh Hashana and Erev Sukkot forecast as the short days they are, so that I don't staff a
full day for 15–28% of the calls.* Given the file, When I open the week of an eve, Then the eve is forecast at its
learned share. An eve that falls on a Friday gets the Friday share (≈ 85% of a Friday, not ≈ 24%).

- **B1 · Calendar.** Add Elul 29 (ערב ראש השנה) and Tishri 14 (ערב סוכות) as `eve` rows in the holidays table. They use
  the existing eve treatment: the Friday intraday shape and the learned eve factor.
- **B2 · Day kind.** The eve factor is learned and read per Friday / weekday (`eve|F`, `eve|W`, then `eve`), with
  shrinkage when `eve|F` has few days.
- **Gate.** B1 per holiday; B2 only if `eve|F` has ≥ 2 past days and tests better.
- **Measured (earlier, together with A).** All 27 holiday stretches 25.4% → 14.6% (file's own: 25.2%).
  - Erev RH 2024: 614% → 74%; 2025: 402% → 15%.
  - Erev RH 2026 (a Friday): 31.5% → 1.6%.
  - Erev YK 2024 (a Friday): 64.7% → 15.9%.
- **Side effects to show the owner:** only eve days change. The Fridays that are eves change, and no other Friday does.
  The diff must prove it.
- **Acceptance.** Eve-day error lower on the real file in each of 2024 / 2025 / 2026. No non-eve day changes.

## C · The week after a holiday (largest; root cause first)

*As a planner, I want the week after Pesach and Sukkot forecast at its real level, so that I don't open the week 10–20%
short.* Given the file, When I open the week after a holiday, Then its forecast is within the file's own error (≈ 13%)
or better, and weeks far from holidays forecast as before.

- **C1 · The pre-holiday lull** (the main cause).
  - Learned per holiday kind: the share of the usual level on the N weeks before a stretch (N chosen by the gate from
    0 · 1 · 2 · 3).
  - Those days teach the lull factor and **do not drag the regular level**. It is the same rule factored holiday days
    already follow (`teachesNormal`); the forecast then stands on the level the lull would have shown.
  - This touches the days after, and by design only them: the diff lists the window.
  - Literature: special days have before / after windows (Barrow & Kourentzes 2018; Prophet's `lower_window` /
    `upper_window`, Taylor & Letham 2018). Holiday-adjacent days need their own handling in an Israeli call center
    (Aldor-Noiman, Feigin & Mandelbaum 2009).
- **C2 · The small rebound.** The 📣 wave learned per holiday kind (`evKindFx` with the holiday's end as its date):
  the median rise per working day vs a usual day after the stretch, stopping under 3%. Expected +3–6% over 1–3 days.
- **C3 · The fast lane after a holiday.** The fast lane must not read a holiday's own low days, or the lull before it,
  as a level drop. It takes the holiday factor (`holFactorAt`) and the lull factor out before measuring.
- **Gate.** C1 / C2 each on only where they lower the 6 post-holiday days' error out of sample. C3 is a correctness fix
  checked by the synthetic test.
- **Acceptance.**
  - Week-after error on the real file ≤ 13% (now 15.8%; the file's own is 12.6%), with no holiday kind worse by > 1 pt.
  - `forecast-bench.js` (12 generated centers, no holidays) unchanged.
  - `forecast-diff.js`: changes only inside the learned windows.

## Screens (DESGIN rules; words last)

| Where | What changes |
|---|---|
| Holidays table | Hanukkah one row ("working holiday — learns from past years"); two new eve rows. Nothing else. |
| Matrix / Date Trends | The existing 🕎 pill. Its hover gains one line: "≈ 88% of a usual day · learned from 3 past years". A component that is off → no line. No new mark. |
| 🧪 How accurate is the forecast? | One folded line "Holidays": the error with / without, per holiday kind, a week ahead. |
| 🔬 Analyst | The day's build already shows "× 🕎 f". It adds the band (R_H / R_L), n, w (shrinkage) and the gate's verdict per component. The panel gains a "Holidays" table: kind · factor · n · error with / without · on/off. |

## Tests (each PR runs all; the owner's file never enters the repo)

| Test | Kind | Pass |
|---|---|---|
| `tests/unit/holidays-hanukkah.test.js` | dates, `holKeys`, `holFactorAt` | Hanukkah 2023–2027 dates, the 29-day rule, the eves, the factor per day kind |
| `tests/unit/hol-gate.test.js` (new) | the gate on hand-made series | off with < 2 occurrences; off when worse; on when better by > 1 pt; shrinkage w as specified |
| `tests/browser/holiday-synth.js` (new) | 4 generated years with a known truth | a planted Hanukkah share (0.87 / 0.82), a planted lull (−15% for 2 weeks) and rebound (+5%, 2 days), and a planted eve on a Friday are recovered within ±0.03. The error falls vs `main`, and a center **without** effects stays identical (the gate keeps everything off). |
| `tests/browser/holiday-bench.js` | the real file, optional (path as an argument) | the tables in this spec; a PR's numbers go into CHANGELOG |
| `tests/browser/forecast-diff.js` (new) | this build vs `main`, day by day | prints exactly which days moved — the scope proof |
| `forecast-bench.js`, `design-rules.js`, the page-error sweep | as today | unchanged / pass |

## Order of work — one PR each, each approved by the owner

1. **A · Hanukkah's own factor** (½ day: the earlier version exists). Its side effect: Sukkot / Pesach return to `main`.
2. **B · the eves** (½–1 day). B1 and B2 can be approved separately.
3. **C · the week after.** First a measurement-only PR (C0: `holiday-synth.js` + the lull / rebound decomposition in
   🔬, nothing in the forecast). Then C1 + C3, then C2.

Each PR: user story in CHANGELOG · `forecast-diff.js` list of changed days · `holiday-bench` + `holiday-synth` numbers ·
all tests · design-rules · the owner's go.

## Risks and how the design meets them

| Risk | Answer |
|---|---|
| 3–4 occurrences per holiday — overfitting | Leave-future-out testing only; shrinkage toward the pool; the gate needs ≥ 2 tested occurrences and a 1-pt margin |
| A year unlike the others (Sukkot 2026) | Shown honestly in 🔬 (the band); the drift check raises recent weight; it never makes the forecast "chase" one year |
| War / outage years (Oct 2023) | `anomalyDates` low-period days never act as a usual day; that stretch is reported, not learned from |
| A holiday on a different weekday each year | Per day kind (Friday / weekday) + the base is always the same weekday |
| A change leaking into ordinary days | `forecast-diff.js` in every PR; Hanukkah keeps teaching the regular series |
| The gate's cost on load | Memoized on `_serVer` + the holidays table; computed when idle like `warmPlan` |

## References

- Aldor-Noiman, S., Feigin, P. D., & Mandelbaum, A. (2009). Workload forecasting for a call center: Methodology and a
  case study. *Annals of Applied Statistics*, 3(4), 1403–1447.
- Barrow, D., & Kourentzes, N. (2018). The impact of special days in call arrivals forecasting: A neural network
  approach to modelling special days. *European Journal of Operational Research*, 264(3), 967–977.
- Brown, L., Gans, N., Mandelbaum, A., Sakov, A., Shen, H., Zeltyn, S., & Zhao, L. (2005). Statistical analysis of a
  telephone call center: A queueing-science perspective. *JASA*, 100(469), 36–50.
- Efron, B., & Morris, C. (1975). Data analysis using Stein's estimator and its generalizations. *JASA*, 70(350), 311–319.
- Hyndman, R. J., & Athanasopoulos, G. (2021). *Forecasting: Principles and Practice* (3rd ed.), OTexts — calendar
  effects, time-series cross-validation.
- Ibrahim, R., Ye, H., L'Ecuyer, P., & Shen, H. (2016). Modeling and forecasting call center arrivals: A literature
  survey and a case study. *International Journal of Forecasting*, 32(3), 865–874.
- Tashman, L. J. (2000). Out-of-sample tests of forecasting accuracy: An analysis and review. *International Journal of
  Forecasting*, 16(4), 437–450.
- Taylor, J. W. (2008). A comparison of univariate time series methods for forecasting intraday arrivals at a call
  center. *Management Science*, 54(2), 253–265.
- Taylor, S. J., & Letham, B. (2018). Forecasting at scale. *The American Statistician*, 72(1), 37–45.
