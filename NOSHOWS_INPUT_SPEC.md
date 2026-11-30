# NOSHOWS_INPUT_SPEC.md — what the user gives for no-shows, and why (draft, 2026-11-30)

Status: **built** (branch `feat/noshows-input`, 2026-11-30 — the ladder, the states, two inputs, pasted past days teach the
model; test `tests/browser/noshows-input.js`). Q3 (the rung's name) is answered by the label "didn't reach login".
The math was already there (`absHist` · `absDay` · `Models.abs` · `hrPaste`); this spec is about what the user SEES and GIVES. Read DESGIN.md rules 7, 10, 11, 16, 23, 24, 25, 31, 32 first.

## The problem (the owner's words: "a very confusing part")

No-shows are not typed in. They are **measured**: no-shows = 1 − login ÷ committed hours, per hour, from sums.
- The **login** is already there — it comes with the history file (the "requests" file).
- The **committed hours** (שעות התחייבות = scheduled to reps + courses that answer) are the **denominator**. They come
  from their own file. With them the app measures every past hour, and the no-shows model (`Models.abs`, picked by its
  own backtest like every model) forecasts the weeks ahead.
- So what the user should load is **the committed hours, not the no-shows**. A paste of no-shows % is a second,
  narrower tool: fine-tuning a specific week.

Today the window hides this:
| What the user sees today | Why it confuses |
|---|---|
| No committed hours → a grid of the Settings % in gray and one sentence: "Hour by hour from your files (committed hours + login) — or type a number, or paste…" | The one thing that unlocks the feature is a word in parentheses. Nothing says it is missing or where to get it (rule 25). |
| One "📂 From a file" button that takes BOTH a committed-hours file (→ measured) and a no-shows table (→ typed) | One button, two meanings (rule 10). The user cannot know which one they gave. |
| A paste on a past day is refused: "no-shows of past days come from your files" | True, but the user was never told which files. |
| Nowhere does the window show that no-shows = the gap between two numbers | The relation between the two measures is the whole idea, and it is invisible. |

## User stories (rule 34)

1. *As a **planner**, I want to see that no-shows are the gap between the hours we committed and the hours that reached
   login, so that I know what to load and what the % means.*
   Given the history file is loaded, When I open ⏱ No-shows by hour, Then the top of the window shows the week as two
   bars per day: committed hours and login, with the gap marked as no-shows. Each bar says where it came from.
2. *As a **planner** without the committed-hours file, I want the window to tell me what is missing and let me load it
   right there, so that no-shows are measured and forecast, not guessed.*
   Given no committed hours, When I open the window, Then the committed bar is empty (dashed, "?"), one line says what
   it is, and the one filled button is "📂 Load committed hours" (+ ⬇ an example · 📁 its folder).
3. *As a **planner**, I want to fine-tune one specific week by pasting its no-shows, so that a week I know is different
   (a training day, a strike, a holiday week) is planned right — without breaking what the model learned.*
   Given the model's forecast for week W, When I paste a table for W, Then W shows ✎ "yours", the rest stay the model's,
   and ↶ takes it back.
4. *As a **planner**, I want to paste the no-shows of the last days the files don't hold yet, so that the model learns
   from the newest real value.* Given the login runs to yesterday at best, When I paste yesterday's no-shows, Then that
   day shows "measured · ✎ yours", next week's forecast moves (before → after in one line) and ↶ takes it back.

## The design

### Level 1 — the picture first (rules 16, 23)
The no-shows tab opens on the **ladder of the week on screen**, one row per day:

```
            committed hours ████████████████████  320 h   (from: שעות התחייבות 2026-11.xlsx · 📁)
Sun 29-Nov  login           ██████████████░░░░░░  275 h   (from: the history file — net login ⏱)
                                          └ 14% didn't reach login
```
- Two bars, the same scale, the gap hatched (the no-shows color). Numbers are hours, sums (rule 23: never a mean of %).
- The login bar names its rung through the ⏱ time base ("net login" / "gross login") — the same words as the header chip.
- Forecast days: committed hours = the file's (if it holds the future) else the sidur/iron; the login bar is lighter =
  the forecast (the model). Measured days are solid.
- Under the picture: the existing hour × day grid (unchanged), so the hour detail stays one click deep (rule 31: L2).

### The window by where the user stands (rule 15, 25)
| State | Committed bar | One line (≤ 2 sentences, rule 11) | Actions |
|---|---|---|---|
| No history file | — | "No-shows are measured from the history file's login. Load it first." | 📂 history file |
| History, **no committed hours** | dashed, "?" | "No-shows = the committed hours that didn't reach login. Load the committed hours (scheduled + courses that answer) and the app measures and forecasts them." | **📂 Load committed hours** (filled) · ⬇ example · 📁 its folder · *or paste a week's no-shows* (link) |
| Committed hours cover only some weeks | dashed on the weeks without | (silence — the dashed bar says it; hover: "no committed hours for this week") | the same 📂 in ⋯ |
| Measured + forecast (healthy) | solid | silence (rule 7) | 📋 paste a week · ⋯ (file, folder, copy) |

### Two inputs, two names (rule 10, 12)
| Input | What it is | Where it goes | Name on screen |
|---|---|---|---|
| **Committed hours** (file / folder) | the denominator; teaches the model | `ingestCommit` → `state.commit` → measured history | "📂 Load committed hours" / "📁 Where are the committed hours saved?" |
| **A week's no-shows** (paste / file) | a fine-tune of a chosen week | `settings.absEdit` (✎ yours) | "📋 Paste this week's no-shows" |

The 📂 button no longer guesses between them. The committed-hours file dropped anywhere still works (detected by
`commitHeader`, as today).

### Silence and feedback (rules 7, 26, 32)
- After loading committed hours: before → after in one line ("No-shows next week: Settings' 12% → measured 14.3%") + ↶.
- After a paste: "✓ week 49 · 6 days × 10 hours · ✎ yours" + ↶ (exists).
- Healthy: no line at all.

## Rung honesty (rule 23 — must be decided, not hidden)
The ladder says no-shows = committed → **paid** hours. The app measures committed → **login**, so what it calls no-shows
also holds disconnections (and, on net login, feedback + briefing). The label must say exactly that: "didn't reach
login", never "didn't come to work". If the owner has a paid-hours (Mekano) source later, that rung can split off.

## The owner's answers (2026-11-30)
- **Q1 · A paste = BOTH.** A week ahead → the user's numbers (✎ yours, as today). A past day → **the latest REAL value**:
  it teaches the no-shows model. The owner: "the login is known at best up to yesterday — the pasted no-shows are the
  newest true value, they help tune the model." So a pasted past day is measured data (marked "from you"); it never
  overwrites a day measured from the files (committed + login), and the model's backtest counts it like a measured day.
  This is the same idea as ✎ the typed answer % (`settings.arNote`): a recent day the file doesn't hold yet.
- **Q2 · The committed file holds at most one week ahead.** It doesn't matter for the measurement: it is the
  denominator, and the numerator (login, gross or net per ⏱) exists only up to yesterday. Weeks ahead = the model.
- **Q3 · Rung** — open: keep "no-shows" = committed → login with the honest label "didn't reach login".

## What changes in the math (Q1)
- `absHist()` gains a second source: `settings.absObs` {"ds|HH:00": %} — pasted past hours. A day with files wins; a
  pasted day enters `absSeries` with its committed hours when known, else weight 1 (a share only).
- `hrPaste` stops refusing past days (`hrPAllMeasured` goes): past cells → `absObs`, future cells → `absEdit` (as today).
- The grid marks a pasted past day "measured · yours" (solid + ✎), its hover says "from you, not from the files".
- Before → after on paste: "No-shows next week: 13.1% → 13.8% (learned from 2 days you pasted)" + ↶ (rule 32).

## Tests (when built)
- `tests/browser/hourly-absence.js` + `hour-paste.js`: the 4 states above, EN/HE; the two inputs never mix.
- `design-rules.js`: one filled button per state, contrast of the hatched gap, ≤ 4 things in the picture.
