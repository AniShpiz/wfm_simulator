// Research-backed additive forecasting models & localized calendar layer — shipped code
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { sandbox } = require("../extract.js");

const mkCal = (extF, hol, pre, settings) => {
  const state = {
    settings: settings || {},
    holidayFactor: { eve: 0.24, chm: 0.72 },
    holidayDates: hol || new Map(),
    preDates: new Map((pre && pre.dates) || []),
    preHol: new Map((pre && pre.hol) || []),
    preFactor: (pre && pre.f) || {},
    extFactor: extF || {}
  };
  return sandbox(
    ["fromISO", "hebParts", "hebMonthName", "hijriParts", "extCalTag", "extAt", "calExtFactor", "holKeys", "holFactorAt", "preAt"],
    ["HEB_HOLIDAYS", "HOLIDAY_FACTORED"],
    { state, _hebFmt: null, _hebMonthFmt: null, _hijFmt: null }
  );
};

const mkModels = (stateObj) => {
  const state = stateObj || { settings: {}, learnDates: {} };
  return sandbox(
    [
      "fromISO", "addDays", "doyOf", "solveSmallLin", "sesFit",
      "holtForecast", "weightedMA4", "prophetLike", "thetaForecast", "sqrtForecast", "combForecast",
      "mixedForecast", "ens3Forecast", "seasonalForecast", "enhancedProphet",
      "ahtVols", "ahtEwmaVW", "ahtHier", "ahtVolCoup"
    ],
    ["AHT_DECAY"],
    { state }
  );
};

test("mixedForecast: strictly causal (future weekday observations never leak) and tracks shared cross-weekday jump", () => {
  const pad = n => String(n).padStart(2, "0");
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const d0 = new Date(2025, 0, 5); // Sunday
  const buildSeries = (futureBoost) => {
    const ser = {}, ld = {};
    for (let d = 0; d < 6; d++) {
      ser[d] = { "09:00": { vols: [], ahts: [] } };
      ld[d] = [];
      for (let w = 0; w < 18; w++) {
        const dt = new Date(d0.getTime() + (w * 7 + d) * 864e5);
        ld[d].push(iso(dt));
        // Weeks 0..11 steady at 1000; on week 12 Mon..Fri jump to 1300; weeks 13..17 are FUTURE after cut w=11 (Sun)
        let v = 1000;
        if (w === 11 && d >= 1 && d <= 4) v = 1300;
        if (w >= 12) v = futureBoost ? 2500 : 1000;
        ser[d]["09:00"].vols.push(v);
        ser[d]["09:00"].ahts.push(300);
      }
    }
    return { ser, ld };
  };
  const A = buildSeries(false), B = buildSeries(true);
  const SA = mkModels({ settings: {}, learnDates: A.ld });
  const SB = mkModels({ settings: {}, learnDates: B.ld });
  const ySun12 = A.ser[0]["09:00"].vols.slice(0, 12); // Sun up to week 11 (cutDs = Sun of week 11, BEFORE Mon..Thu of week 11)
  const pA = SA.mixedForecast(ySun12, 1, { weekday: 0, allSeries: A.ser });
  const pB = SB.mixedForecast(ySun12, 1, { weekday: 0, allSeries: B.ser });
  assert.strictEqual(pA, pB, "future weeks after cutDs must not affect forecast (strictly causal)");
  // Now check Friday of week 11 (after Mon..Thu of week 11 jumped to 1300)
  const yFri12 = A.ser[5]["09:00"].vols.slice(0, 12);
  const pFriMixed = SA.mixedForecast(yFri12, 1, { weekday: 5, allSeries: A.ser });
  const pFriComb = SA.combForecast(yFri12, 1);
  assert.ok(pFriMixed > pFriComb + 15, `mixedForecast (${pFriMixed.toFixed(1)}) should lift above single-weekday comb (${pFriComb.toFixed(1)}) after cross-weekday jump`);
});

test("ens3Forecast: finite adaptive blend that tracks trend vs flat regimes", () => {
  const S = mkModels();
  const shortY = [100, 105, 102, 98, 101];
  assert.strictEqual(S.ens3Forecast(shortY, 1), S.combForecast(shortY, 1), "short series falls back to comb");
  const trendY = Array.from({ length: 24 }, (_, i) => 1000 + i * 40);
  const pTrend = S.ens3Forecast(trendY, 2);
  assert.ok(pTrend > 1920 && pTrend < 2100, `ens3 on linear trend should follow upward slope, got ${pTrend}`);
});

test("seasonalForecast: gated to h >= 3 and n >= 52; captures multi-year annual wave at h = 4", () => {
  const pad = n => String(n).padStart(2, "0");
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const d0 = new Date(2024, 0, 7); // Sunday
  const ld = { 0: [] }, y = [];
  for (let w = 0; w < 104; w++) {
    const dt = new Date(d0.getTime() + w * 7 * 864e5);
    const ds = iso(dt);
    ld[0].push(ds);
    const doy = Math.floor((dt - new Date(dt.getFullYear(), 0, 1)) / 864e5);
    // +15% peak in January (cos ~ +1), -15% trough in July (cos ~ -1)
    y.push(Math.round(4000 * (1 + 0.15 * Math.cos(2 * Math.PI * doy / 365.25))));
  }
  const ser = { 0: { "09:00": { vols: y, ahts: y.map(() => 300) } } };
  const S = mkModels({ settings: {}, learnDates: ld });
  // At h = 1 and h = 2, seasonalForecast MUST return exact thetaForecast (gated so it never interferes with short-term run-up)
  assert.strictEqual(S.seasonalForecast(y, 1, { weekday: 0, allSeries: ser, ds: "2026-01-11" }), S.thetaForecast(y, 1));
  assert.strictEqual(S.seasonalForecast(y, 2, { weekday: 0, allSeries: ser, ds: "2026-01-18" }), S.thetaForecast(y, 2));
  // Short series (< 52 weeks) falls back to thetaForecast even at h = 4
  assert.strictEqual(S.seasonalForecast(y.slice(0, 30), 4, { weekday: 0, allSeries: ser, ds: "2024-09-01" }), S.thetaForecast(y.slice(0, 30), 4));
  // At h = 4 on 104-week series: January peak forecast > July trough forecast
  const pJan = S.seasonalForecast(y, 4, { weekday: 0, allSeries: ser, ds: "2026-01-18" });
  const pJul = S.seasonalForecast(y, 4, { weekday: 0, allSeries: ser, ds: "2026-07-12" });
  assert.ok(pJan > pJul * 1.15, `expected Jan seasonal (${pJan.toFixed(0)}) > 1.15 × Jul (${pJul.toFixed(0)})`);
});

test("ahtVolCoup: gently increases AHT on volume surges when historical volume-AHT coupling is positive", () => {
  const vols = [], ahts = [];
  for (let w = 0; w < 24; w++) {
    const v = 1000 + (w % 2 ? 250 : -150);
    const a = Math.round(300 * (1 + 0.25 * (v / 1000 - 1)));
    vols.push(v); ahts.push(a);
  }
  const ser = { 0: { "09:00": { vols, ahts } } };
  const S = mkModels();
  const base = S.ahtHier(ahts, 1, { weekday: 0, interval: "09:00", allSeries: ser });
  const surge = S.ahtVolCoup(ahts, 1, { weekday: 0, interval: "09:00", allSeries: ser, fcDayVol: 1350 });
  const quiet = S.ahtVolCoup(ahts, 1, { weekday: 0, interval: "09:00", allSeries: ser, fcDayVol: 800 });
  assert.ok(surge > base, `surge AHT (${surge.toFixed(1)}) should exceed base (${base.toFixed(1)})`);
  assert.ok(quiet < base, `quiet AHT (${quiet.toFixed(1)}) should be below base (${base.toFixed(1)})`);
});

test("extCalTag, extAt & calExtFactor: detects localized minor/Islamic holidays and never conflicts with run-up or official holidays", () => {
  const S = mkCal(
    { purim: 0.79, tisha: 0.87, lag: 0.92, sep1: 0.96, eidFitr: 0.91, eidAdha: 0.90 },
    new Map([["2025-04-14", "chm"]]),
    { dates: [["2025-03-31", "pes"]], f: { pes: 0.85 } }
  );
  assert.strictEqual(S.extCalTag("2025-03-14"), "purim");
  assert.strictEqual(S.extCalTag("2025-03-15"), "shushan");
  assert.strictEqual(S.extCalTag("2025-08-03"), "tisha");
  assert.strictEqual(S.extCalTag("2025-05-16"), "lag");
  assert.strictEqual(S.extCalTag("2025-09-01"), "sep1");
  assert.strictEqual(S.extCalTag("2025-03-31"), "eidFitr");
  assert.strictEqual(S.extCalTag("2025-06-07"), "eidAdha");
  // Active on regular Purim & Tisha B'Av
  assert.strictEqual(S.extAt("2025-03-14"), 0.79);
  assert.strictEqual(S.calExtFactor("2025-03-14"), 0.79);
  assert.strictEqual(S.calExtFactor("2025-08-03"), 0.87);
  // On preDates (2025-03-31 is BOTH Pesach run-up and Eid al-Fitr): extAt steps aside (1) so NO double-dipping!
  assert.strictEqual(S.extAt("2025-03-31"), 1, "extAt must return 1 inside preDates");
  assert.strictEqual(S.calExtFactor("2025-03-31"), 0.85, "calExtFactor keeps pure run-up factor (no double-dip)");
  // When autoHolidays is disabled, extAt returns 1
  const SOff = mkCal({ purim: 0.79 }, new Map(), null, { autoHolidays: false });
  assert.strictEqual(SOff.extAt("2025-03-14"), 1);
});

test("enhancedProphet: continuous changepoints (bend), Huber outlier resistance, joint annual seasonality & speed", () => {
  const pad = n => String(n).padStart(2, "0");
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const S0 = mkModels();
  // Short series (< 8) falls back cleanly to prophetLike
  const shortY = [100, 105, 110, 108, 112, 115];
  assert.strictEqual(S0.enhancedProphet(shortY, 2), S0.prophetLike(shortY, 2), "short series falls back to prophetLike");
  // Bend regime: rises 1000 -> 1600 over 16 weeks, then flat at 1600 for 16 weeks
  const bendY = Array.from({ length: 32 }, (_, i) => i < 16 ? 1000 + i * 40 : 1600);
  const pBend = S0.enhancedProphet(bendY, 6, { weekday: 0 });
  assert.ok(pBend > 1480 && pBend < 1720, `bend forecast should flatten near 1600, got ${pBend.toFixed(1)}`);
  // Huber outlier resistance: a single 3x spike in the middle must not blow up the forecast
  const cleanY = Array.from({ length: 24 }, () => 1000);
  const spikeY = cleanY.slice(); spikeY[20] = 3000;
  const pClean = S0.enhancedProphet(cleanY, 2, { weekday: 0 });
  const pSpike = S0.enhancedProphet(spikeY, 2, { weekday: 0 });
  assert.ok(Math.abs(pSpike - pClean) / pClean < 0.08, `Huber IRLS should keep single 3x spike impact < 8%, got ${((pSpike/pClean - 1)*100).toFixed(1)}%`);
  // Multi-year joint seasonality (104 weeks, Jan +15% peak vs Jul -15% trough) + speed < 25ms
  const d0 = new Date(2024, 0, 7), ld = { 0: [] }, y = [];
  for (let w = 0; w < 104; w++) {
    const dt = new Date(d0.getTime() + w * 7 * 864e5), ds = iso(dt);
    ld[0].push(ds);
    const doy = Math.floor((dt - new Date(dt.getFullYear(), 0, 1)) / 864e5);
    y.push(Math.round(4000 * (1 + 0.15 * Math.cos(2 * Math.PI * doy / 365.25))));
  }
  const ser = { 0: { "09:00": { vols: y, ahts: y.map(() => 300) } } };
  const S = mkModels({ settings: {}, learnDates: ld });
  const t0 = Date.now();
  const pJan = S.enhancedProphet(y, 4, { weekday: 0, allSeries: ser, ds: "2026-01-18" });
  const pJul = S.enhancedProphet(y, 4, { weekday: 0, allSeries: ser, ds: "2026-07-12" });
  const ms = Date.now() - t0;
  assert.ok(pJan > pJul * 1.15, `joint seasonality: Jan (${pJan.toFixed(0)}) should exceed 1.15 × Jul (${pJul.toFixed(0)})`);
  assert.ok(ms < 250, `enhancedProphet fit + cached eval should be fast (< 250ms), took ${ms}ms`);
});

test("domFactorAt: applies Friday-specific billing uplift only on Fridays when diverged, else falls back to pooled domFactor", () => {
  const dom = new Array(32).fill(1); dom[11] = 1.29; dom[15] = 1.02;
  const domFri = dom.slice(); domFri[11] = 1.68;
  const S = sandbox(["fromISO", "domFactorAt"], [], { state: { domFactor: dom, domFactorFri: domFri, domFactorPre: dom, domFactorFriPre: domFri } });
  // 2026-12-11 is a Friday (di === 5) on day 11 → gets 1.68
  assert.strictEqual(S.domFactorAt("2026-12-11", false), 1.68);
  // 2026-11-11 is a Wednesday (di === 3) on day 11 → gets pooled 1.29
  assert.strictEqual(S.domFactorAt("2026-11-11", false), 1.29);
  // 2026-05-15 is a Friday on non-diverged day 15 → gets pooled 1.02
  assert.strictEqual(S.domFactorAt("2026-05-15", false), 1.02);
});

test("model registry & bilingual I18N parity: existing models untouched, 5 new additive models registered in EN and HE", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "..", "index.html"), "utf8");
  for (const id of ["ensemble5", "prophet", "holt_damped", "wavg4", "ma4", "lastweek", "theta", "sqrtses", "comb", "mixed", "ens3", "seasonal", "prophet2"]) {
    assert.ok(new RegExp(`(Models\\.volume\\.${id}\\b|\\b${id}\\s*:\\s*\\{label:)`).test(html), `volume model ${id} registered`);
  }
  for (const id of ["ewmavw", "hier", "blend", "volcoup", "holt"]) {
    assert.ok(html.includes(`Models.aht.${id}`), `aht model ${id} registered`);
  }
  for (const key of ["mMixed", "mEns3", "mSeasonal", "mProphet2", "mAhtVol", "lgM_prophet2_h", "lgM_prophet2_g", "lgM_prophet2_b", "fcWhyT", "fcWhyCopy", "fcWhyBrief1", "fcWhyBillFri"]) {
    const matches = html.match(new RegExp(`\\b${key}:`, "g")) || [];
    assert.ok(matches.length >= 2, `I18N key ${key} must exist in both EN and HE (found ${matches.length})`);
  }
});
