# cook/ROUNDS.md — the ledger

## Inbox (owner's words)
- "רוצה הרצה מלא בענף חדש" · "לשעה" (2026-12-03 20:45)

## r00 · baseline (main @ 0d86d4b) · 20:45
- Measured (design-shots metrics, HE): font sizes per view home 7 · matrix 12 · trends 13 · workforce 17 · scheduler 11 · breaks 8 ·
  recruit 17 · settings 13; targets < 24px trends 50 · workforce 37 · recruit 21 · settings 14 · scheduler 5; numbers without tabular
  digits workforce 22 · breaks 20 · recruit 9 · settings 3; design-rules.js 9/9 ok.
- Critics (fresh, images + rubric only; A = Opus, B = Sonnet), median per page (layout · type · salience · load · polish):
  home 55·68·72·72·66 · matrix 77·70·43·52·73 · trends 71·70·53·53·70 · workforce 70·72·64·63·70 · scheduler 48·69·74·77·65 ·
  breaks 66·72·59·64·69 · recruit 59·64·55·52·64 · settings 68·70·73·62·65 · narrow 73·64·43·50·70. Bar 85 → all below.
  Weakest (both): **matrix salience** — the whole grid peach + a dot in every cell, the eye finds nothing.

## r01–r03 · 20:46–20:51 · focus: the measured floor + matrix salience
- r01: `body{tabular-nums}` (root, not per class); summary / button.linklike / .trChip / .btn / .seg button ≥ 24px; rem font sizes
  collapsed to a scale (.62 · .72 · .8 · .86 · .95rem, 167 declarations), weights 800/900 → 700, 500 → 400; a switch that is
  ON fills its track (`--sw-on`) — both critics could not tell on from off.
- r02: Home — a loaded drop box becomes a solid status card, the hero shrinks to one line once data is in. Breaks — places are
  navy (normal), red stays for a missing place; the healthy tile is white. Matrix — on-target cells white (green in the text).
  Tried: rank an alarm flood into quartiles → a checkerboard of red frames on a 2-point spread = noise. **Reverted.**
- r03: matrix alarm flood (≥ 3 of 4 open cells under, spread too narrow to rank) → the moderate cells share ONE quiet shade
  (`tier-flood`), only ≥ 18 points under stays loud; the daily row stays red = the state said once (ISA-101).
- Measured (HE): font sizes per view home 7→5 · matrix 12→6 · trends 13→6 · workforce 17→11 · scheduler 11→5 · breaks 8→6 ·
  recruit 17→10 · settings 13→6; targets < 24px trends 50→0 · workforce 37→0 · recruit 21→8 · settings 14→8 · scheduler 5→0;
  numbers without tabular digits → 0 everywhere. design-rules.js 9/9 ok · unit 126/126 · no page errors.
- Critics on r03 (median A/B): matrix salience 47 (from 43), trends salience 57, settings 75·73·75·68·68, recruit load 56.
- Open (then): the ■ "over" next to 77% cells (trace which number it compares — plan Phase 5.1); `tier-flood` has no key of its own
  in the legend yet (it sits in the "under" family).

## r04–r07 · 20:52–20:59 · focus: trends salience, the matrix contradiction, the journey's ends
- r04: Date Trends gets the same flood rule (`trFlood` → `tier-flood`, `.goalBar.fl`; the summary row stays red). Matrix ■ "over"
  traced: `sched > reqEff` (the Erlang model) vs a MEASURED % → on a cell under the target it is now hollow (`overm soft`, key
  `legOverSoft` EN + HE) — the mirror of the existing hollow ● `short soft`. Legend "on target" swatch = white like the cells.
- r05: Home with data ends on ONE filled step "Open the weekly matrix" (`#homeNext`, Peak-End); the breaks strip shows only when
  someone is missing; validation to-do rows lose the amber fill (every row is "to check" — the title's count says it).
  Critics r05 were told the data is a genuinely bad week (factual, no opinion) — scores from r05 on are not strictly comparable.
- r06: Recruitment trajectory = ONE boxed line (the decision), the rest plain; Scheduler run row at the reading start; switches
  42 × 24 (rule 28) with the ON track filled; flood cells regular weight (bold stays for the far-off).
- r07: Date Trends time zone = one heading row (בפועל · תחזית) where it starts (rule 22), not "(תחזית)" on every date; the CSV keeps
  the mark via `tr.dataset.fc`. Home's button navy like every page.
- Critics r05 (median A/B): home 57·69·60·72·65 · matrix 78·70·55·61·75 · trends 71·67·62·54·70 · workforce 71·73·67·66·74 ·
  scheduler 50·71·56·74·68 · breaks 66·71·70·64·69 · recruit 63·68·63·56·68 · settings 71·73·73·67·69 · narrow 75·64·54·58·72.
- Gates every round: design-rules 9/9 · unit 126/126 · page-error sweep clean · r07 also forecast-logic 15/15 · smoke · share-summary.
- Critics r07 (median A/B; A and B differ > 10 on several pages — a third critic was NOT run, logged instead):
  home 63·74·76·78·73 · matrix 80·75·60·62·77 · trends 74·72·68·60·73 · workforce 75·75·70·70·74 · scheduler 56·73·76·76·70 ·
  breaks 68·73·74·68·73 · recruit 69·69·66·58·70 · settings 76·76·81·71·74 · narrow 76·71·60·60·74.
  vs r00: salience matrix 43→60 · trends 53→68 · breaks 59→74 · recruit 55→66 · home 72→76; load recruit 52→58 · trends 53→60.
  **Bar 85 not met on any page** — no calibration from the owner yet (cook: the owner's estimate is the truth; send one).
- Stopped 21:02 (cap 21:45): context budget, not the clock — reported plainly.
- Not a bug: the blue ring on "⚙ Models & checks" = `askPulse` caught mid-animation (0.6s after open; it runs twice, then stops).
- Next focus (critics agree): **Scheduler shows no before-state** (layout ~50: show the week's shortage by day above the run) ·
  Home's empty lower 70% (the week's status: answer rate vs target, the shortage, the sidur's age) · matrix cell density
  (% only under 1200px, counts on hover) · Trends: charts + chip row above the table (fold) · Recruitment's "—" tile says why ·
  narrow header on one row.
