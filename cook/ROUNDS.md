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
- Open: the ■ "over" next to 77% cells (trace which number it compares — plan Phase 5.1); `tier-flood` has no key of its own
  in the legend yet (it sits in the "under" family).
