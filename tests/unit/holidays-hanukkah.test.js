// 🕎 Hanukkah + the two missing eves in the Hebrew calendar, and how a holiday day reads its factor — shipped code
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { sandbox } = require("../extract.js");

const mk = (factor, hol) => {
  const state = { settings: {}, holidayFactor: factor || {}, holidayDates: hol || new Map() };
  return sandbox(["holidayLevel", "hebParts", "hebMonthName", "holKeys", "holFactorAt", "fromISO"], ["HEB_HOLIDAYS", "HOLIDAY_FACTORED"],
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

test("only Hanukkah was added: the days around it and the other holidays read exactly as before", () => {
  const S = mk();
  for (const ds of ["2025-09-22", "2024-10-02", "2025-10-06", "2026-09-25", "2026-12-04", "2026-12-13"]) assert.strictEqual(lvl(S, ds), null, ds);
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
