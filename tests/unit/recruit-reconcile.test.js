"use strict";
const { test } = require("node:test");
const assert = require("node:assert");
const { sandbox } = require("../extract.js");

const S = sandbox(
  ["pad", "iso", "fromISO", "addDays", "sundayOf", "cohortRamp", "ahtSlot", "ahtVols", "ahtEwmaVW", "ahtHier"],
  ["AHT_DECAY"]
);

test("cohortRamp: 0 before floor date, 50% on floor day, 75% at +15d, 100% at +30d+", () => {
  assert.equal(S.cohortRamp("2026-12-29", "2026-12-28"), 0);
  assert.equal(S.cohortRamp("2026-12-29", "2026-12-29"), 0.5);
  assert.equal(S.cohortRamp("2026-12-29", "2027-01-13"), 0.75);
  assert.equal(S.cohortRamp("2026-12-29", "2027-01-28"), 1);
  assert.equal(S.cohortRamp("2026-12-29", "2027-03-15"), 1);
  assert.equal(S.cohortRamp("", "2027-01-01"), 0);
});

test("addDays & sundayOf caches return identical results across repeated calls", () => {
  assert.equal(S.addDays("2026-12-11", 0), "2026-12-11");
  assert.equal(S.addDays("2026-12-11", 7), "2026-12-18");
  assert.equal(S.addDays("2026-12-11", 7), "2026-12-18"); // cache hit
  assert.equal(S.addDays("2026-12-11", -5), "2026-12-06");
  assert.equal(S.sundayOf("2026-12-11"), "2026-12-06");
  assert.equal(S.sundayOf("2026-12-11"), "2026-12-06"); // cache hit
  assert.equal(S.sundayOf("2026-12-06"), "2026-12-06");
});

test("ahtHier WeakMap cache matches uncached computation across slots and truncated prefixes", () => {
  const allSeries = {
    0: {
      "08:00": { ahts: [280, 290, 300, 310, 295, 305], vols: [50, 60, 55, 65, 60, 70] },
      "08:30": { ahts: [310, 305, 315, 320, 310, 315], vols: [90, 95, 100, 105, 95, 110] },
      "09:00": { ahts: [330, 325, 340, 335, 330, 345], vols: [120, 130, 125, 140, 135, 145] }
    }
  };
  const r1 = S.ahtHier(allSeries[0]["08:30"].ahts, 1, { weekday: 0, interval: "08:30", allSeries });
  const r2 = S.ahtHier(allSeries[0]["08:30"].ahts, 4, { weekday: 0, interval: "08:30", allSeries });
  assert.ok(r1 > 290 && r1 < 340, "reasonable AHT value");
  assert.equal(r1, r2, "same result across cache hit & horizon");
  // prefix slice (backtest) must not collide with full length
  const rPref = S.ahtHier(allSeries[0]["08:30"].ahts.slice(0, 4), 1, { weekday: 0, interval: "08:30", allSeries });
  assert.ok(rPref > 290 && rPref < 340);
  // modified series (simAdj) must bypass exact cache
  const mod = allSeries[0]["08:30"].ahts.concat([500]);
  const rMod = S.ahtHier(mod, 1, { weekday: 0, interval: "08:30", allSeries });
  assert.ok(rMod > r1, "modified series reflects higher AHT instead of stale cache");
});
