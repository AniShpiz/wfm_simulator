# cook/BRIEF.md — design cook run

- **Target:** raise the app's visual design along `DESIGN_UPGRADE_PLAN.md` + `DESGIN.md` rules 1–35, with the lenses the owner
  named: ISA-101 HMI (situation awareness, alarm color only for real risk, visible transition / failure states), Sweller's
  cognitive load (≤ 4 chunks, cut extraneous load, progressive disclosure), Peak-End (the end of each flow feels done),
  Cohn user stories + Gherkin, journey mapping, Apple HIG type hierarchy (clean, modern; frosted glass only where it
  doesn't cost contrast), GUIDE loop (clarify → estimate → design → trade-offs → stress-test failure modes), connection
  states (the 📁 folders: connected / disconnected / failed, shown honestly).
  Not adopted here: 44px thumb targets / mobile ergonomics (a desktop tool, DESGIN keeps 24px).
- **References:** none external — the bar is the app's own DESGIN rules + zero-context critics on real renders.
- **Bar:** critic median ≥ 85 on every dimension (layout · type · salience · load · polish) per page; measured metrics only go down
  (`tests/browser/design-shots.js`); `design-rules.js` + unit tests + page-error sweep stay green.
- **Rules:** single file, no dependencies, offline, EN + HE for every string, no number the app computes changes, never commit
  the shots (real rep names) or the `.xls`.
- **Time:** start 2026-12-03 20:45 · **hard cap 1h → 21:45** (owner: "לשעה"). Capped job = no floor.
- **Deliverable:** branch `feat/design-cook`, a local commit per round, no push / PR unless asked.
- **Harness:** `node tests/browser/design-shots.js rNN` (NODE_PATH = puppeteer-core) → `cook/stills/rNN/` (8 pages HE + 1024px).
  Critics: 2 fresh subagents per round (one on another model), images + rubric only, median per dimension, self-scores never stop the run.
