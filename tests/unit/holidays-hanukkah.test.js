// 🕎 Hanukkah + the two missing eves in the Hebrew calendar, and how a holiday day reads its factor — shipped code
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { sandbox } = require("../extract.js");

const mk = (factor, hol, pre) => {
  const state = { settings: {}, holidayFactor: factor || {}, holidayDates: hol || new Map(), preDates: new Map(pre && pre.dates || []), preHol: new Map(pre && pre.hol || []), preFactor: pre && pre.f || {} };
  return sandbox(["holidayLevel", "hebParts", "hebMonthName", "holKeys", "holFactorAt", "preAt", "fromISO"], ["HEB_HOLIDAYS", "HOLIDAY_FACTORED"],
    { state, _hebFmt: null, _hebMonthFmt: null });
};
const lvl = (S, ds) => S.holidayLevel(new Date(ds + "T12:00:00"));

test("Hanukkah: 8 days from 25 Kislev, every year — the 8th day on 3 Tevet only after a 29-day Kislev", () => {
  const S = mk();
  for (const [first, last, after] of [["2023-12-08", "2023-12-15", "2023-12-16"], ["2024-12-26", "2025-01-02", "2025-01-03"],
    ["2025-12-15", "2025-12-22", "2025-12-23"], ["2026-12-05", "2026-12-12", "2026-12-13"]]) {
    assert.strictEqual(lvl(S, first), "vac", first); assert.strictEqual(lvl(S, last), "vac", last);
    assert.strictEqual(lvl(S, after), null, after + " is the day after Hanukkah");
    assert.strictEqual(lvl(S, new Date(Date.parse(first) - 864e5).toISOString().slice(0, 10)), null, "the day before " + first);
  }
});

test("the two missing eves: Erev Rosh Hashana (29 Elul) and Erev Sukkot (14 Tishri); the days around them as before", () => {
  const S = mk();
  for (const ds of ["2024-10-02", "2025-09-22", "2026-09-11"]) assert.strictEqual(lvl(S, ds), "eve", "Erev Rosh Hashana " + ds);
  for (const ds of ["2024-10-16", "2025-10-06", "2026-09-25"]) assert.strictEqual(lvl(S, ds), "eve", "Erev Sukkot " + ds);
  for (const ds of ["2025-09-21", "2026-09-10", "2025-10-05", "2026-09-24", "2026-12-04", "2026-12-13"]) assert.strictEqual(lvl(S, ds), null, ds);
  assert.strictEqual(lvl(S, "2026-09-20"), "eve", "Erev Yom Kippur"); assert.strictEqual(lvl(S, "2026-09-28"), "chm");
});

test("a holiday day's factor: Hanukkah by day kind, else its level; no past Hanukkah = 1; closed = 0", () => {
  const hol = new Map([["2026-12-06", "vac"], ["2026-12-11", "vac"], ["2026-09-28", "chm"], ["2026-09-26", "closed"]]);
  const S = mk({ "vac|W": 0.88, "vac|F": 0.82, vac: 0.87, chm: 0.75, eve: 0.24 }, hol);
  assert.strictEqual(S.holFactorAt("2026-12-06"), 0.88); assert.strictEqual(S.holFactorAt("2026-12-11"), 0.82, "Friday");
  assert.strictEqual(S.holFactorAt("2026-09-28"), 0.75, "Chol HaMoed reads its level, as before");
  assert.strictEqual(S.holFactorAt("2026-09-26"), 0); assert.strictEqual(S.holFactorAt("2026-12-20"), 1, "a regular day");
  assert.strictEqual(mk({ vac: 1 }, hol).holFactorAt("2026-12-06"), 1, "no past Hanukkah in the file → the regular forecast");
});

test("an eve reads its day kind: a Friday eve = the Friday share, a weekday eve = the weekday share, else the pooled eve", () => {
  const hol = new Map([["2026-09-25", "eve"], ["2026-09-20", "eve"]]);
  assert.strictEqual(mk({ "eve|F": 0.85, "eve|W": 0.22, eve: 0.24 }, hol).holFactorAt("2026-09-25"), 0.85, "Erev Sukkot 2026 is a Friday");
  assert.strictEqual(mk({ "eve|F": 0.85, "eve|W": 0.22, eve: 0.24 }, hol).holFactorAt("2026-09-20"), 0.22);
  assert.strictEqual(mk({ "eve|F": 1, eve: 0.24 }, hol).holFactorAt("2026-09-20"), 0.24, "no weekday group → the pooled eve");
});

test("the run-up: a regular day before a holiday with a steady run-up = × its share; any other regular day = 1", () => {
  const S = mk({}, new Map([["2027-04-21", "eve"]]), { dates: [["2027-04-12", "pes"], ["2027-04-13", "shav"]], f: { pes: 0.9 } });
  assert.strictEqual(S.holFactorAt("2027-04-12"), 0.9); assert.strictEqual(S.holFactorAt("2027-04-13"), 1, "a kind without a steady run-up");
  assert.strictEqual(S.holFactorAt("2027-04-14"), 1, "outside the run-up"); assert.strictEqual(S.holFactorAt("2027-04-21"), 1, "a holiday day reads its own factor, not the run-up");
});

test("a holiday day of a quiet season = its own factor × the season's share (against the corrected level); preAt(ds,1) reads it", () => {
  const S = mk({ eve: 0.24, chm: 0.75 }, new Map([["2027-04-21", "eve"], ["2027-04-23", "chm"], ["2027-06-10", "eve"]]), { hol: [["2027-04-21", "pes"], ["2027-04-23", "pes"]], f: { pes: 0.8 } });
  assert.strictEqual(S.holFactorAt("2027-04-21"), 0.24 * 0.8); assert.strictEqual(S.holFactorAt("2027-04-23"), 0.75 * 0.8);
  assert.strictEqual(S.preAt("2027-04-21", 1), 0.8); assert.strictEqual(S.preAt("2027-04-21"), 1, "a holiday day is not a run-up day");
  assert.strictEqual(S.holFactorAt("2027-06-10"), 0.24, "a holiday outside a quiet season: its own factor only");
});
