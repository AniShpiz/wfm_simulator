// E2E verification for Phase 0 (WFM_PROFILE multi-center registry, isolated storage, generic statusCol, dynamic sites)
// and Phase 1 (2-pass Auto-DOM: no hardcoded billing dates).
const puppeteer = require("puppeteer-core");
const path = require("path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..", "..");
const APP = path.join(ROOT, "index.html").replace(/\\/g, "/");

function synthHistoryCsv(billDays, uplift) {
  const rows = ["date,interval,volume,aht"];
  const start = new Date(2026, 0, 4); // Sunday Jan 4, 2026
  const billSet = new Set(billDays || []);
  for (let i = 0; i < 240; i++) { // ~8 months
    const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const dow = dt.getDay();
    if (dow === 6) continue; // Saturday closed
    const y = dt.getFullYear(), m = String(dt.getMonth() + 1).padStart(2, "0"), d = String(dt.getDate()).padStart(2, "0");
    const ds = `${y}-${m}-${d}`;
    const mult = billSet.has(dt.getDate()) ? uplift : 1;
    const base = dow === 5 ? 30 : 60;
    const endH = dow === 5 ? 13 : 17;
    for (let h = 8; h < endH; h++) {
      for (const mm of ["00", "30"]) {
        rows.push(`${ds},${String(h).padStart(2, "0")}:${mm},${Math.round(base * mult)},300`);
      }
    }
  }
  return rows.join("\n");
}

(async () => {
  const b = await puppeteer.launch({
    executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: "new"
  });
  const p = await b.newPage();
  const errs = [];
  p.on("pageerror", e => errs.push("PAGEERROR: " + e.message));

  await p.goto("file:///" + APP, { waitUntil: "load" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "load" });

  // 1. Default clalit_mushlam: exact legacy storage keys, hidden #centerChip, Clalit presets preserved
  const def = await p.evaluate(() => ({
    id: activeCenterId(),
    persist: PERSIST,
    persistData: PERSIST_DATA,
    chipHidden: document.getElementById("centerChip").hidden,
    mailVisible: document.getElementById("footerMail").style.display !== "none",
    outageDec22: isKnownOutage("2026-12-22"),
    sites: allKnownSites()
  }));
  assert.equal(def.id, "clalit_mushlam");
  assert.equal(def.persist, "wfmSimWorkspace");
  assert.equal(def.persistData, "wfmSimData");
  assert.equal(def.chipHidden, true, "#centerChip must stay silent on default single center");
  assert.equal(def.mailVisible, true, "Clalit attribution email stays intact on default profile");
  assert.equal(def.outageDec22, true, "Clalit Dec 22 outage stays active on clalit_mushlam");
  assert.ok(def.sites.includes("רחובות"), "Clalit sites preserved");

  // Save a distinctive marker on clalit_mushlam workspace
  await p.evaluate(() => { state.settings.headcount = 77; saveState(); });

  // 2. Switch to generic_il via Settings UI dropdown
  await p.click("#tab-settings");
  await Promise.all([
    p.waitForNavigation({ waitUntil: "load" }),
    p.select("#setCenterSel", "generic_il")
  ]);

  const gen = await p.evaluate(() => ({
    id: activeCenterId(),
    persist: PERSIST,
    persistData: PERSIST_DATA,
    hc: state.settings.headcount,
    chipHidden: document.getElementById("centerChip").hidden,
    mailVisible: document.getElementById("footerMail").style.display !== "none",
    outageDec22: isKnownOutage("2026-12-22"),
    sites: allKnownSites()
  }));
  assert.equal(gen.id, "generic_il");
  assert.equal(gen.persist, "wfmSim_generic_ilWorkspace");
  assert.equal(gen.persistData, "wfmSim_generic_ilData");
  assert.equal(gen.hc, 60, "generic_il must have isolated headcount (not 77 from Clalit)");
  assert.equal(gen.chipHidden, false, "#centerChip visible when switched off default");
  assert.equal(gen.mailVisible, false, "Clalit email hidden on generic_il");
  assert.equal(gen.outageDec22, false, "Clalit Dec 22 outage must NOT fire on generic_il");
  assert.deepEqual(gen.sites, [], "generic_il starts with zero hardcoded Clalit sites");

  // Verify seedLtcEvents does NOT fire on generic_il even when maxDate is Dec 2026
  const ltcOnGen = await p.evaluate(() => {
    state.maxDate = "2026-12-20";
    seedLtcEvents();
    return (state.settings.evKinds || []).length + (state.settings.demandEvents || []).length;
  });
  assert.equal(ltcOnGen, 0, "seedLtcEvents must stay disabled on generic_il");

  // 3. Verify walkRosterExtras handles generic statusCol = "חופשה" AND still ignores Tikshuv "פעיל"
  const rosterRes = await p.evaluate(async () => {
    const csv = [
      "תאריך,כניסה,יציאה,שם הנציג/ה,מנהל צוות,מיומנות,מוקד,סטטוס",
      "2026-07-05,08:00,16:00,Rep Active,Team A,VIP,חיפה,פעיל",
      "2026-07-05,,,Rep OnLeave,Team A,VIP,חיפה,חופשה",
      "2026-07-05,,,Rep EmptyActive,Team A,VIP,חיפה,פעיל",
      "2026-07-05,מחלה,,Rep TikshuvCell,Team A,VIP,עכו,פעיל"
    ].join("\n");
    const file = new File([csv], "generic_roster.csv", { type: "text/csv" });
    await ingestFile(file, "roster");
    await new Promise(r => setTimeout(r, 150));
    return {
      vacs: state.vacations.map(v => ({ name: v.name, type: v.type })),
      unalloc: state.unallocRows.map(u => ({ name: u.name, status: u.status })),
      sites: allKnownSites(),
      capSkills: state.capSkills
    };
  });
  assert.ok(rosterRes.vacs.some(v => v.name === "Rep OnLeave" && v.type === "vacation"), "generic statusCol 'חופשה' must register as vacation");
  assert.ok(rosterRes.vacs.some(v => v.name === "Rep TikshuvCell" && v.type === "medical"), "Tikshuv entry-cell 'מחלה' must still register as medical");
  assert.ok(rosterRes.unalloc.some(u => u.name === "Rep EmptyActive" && u.status === ""), "blank entry + 'פעיל' stays empty unalloc (Tikshuv compat)");
  assert.ok(rosterRes.sites.includes("חיפה") && rosterRes.sites.includes("עכו"), "dynamic site auto-discovery from roster");
  assert.equal(rosterRes.capSkills, null, "generic_il defaults to ALL skills (null)");

  // 4. Auto-DOM test A: Center with NO billing days → all domFactor ~ 1.00
  const domFlat = await p.evaluate(async (csv) => {
    await ingestFile(new File([csv], "flat.csv", { type: "text/csv" }), "forecast");
    await new Promise(r => setTimeout(r, 200));
    const maxDev = Math.max(...state.domFactor.slice(1).map(v => Math.abs(v - 1)));
    return { maxDev, d1: state.domFactor[1], d11: state.domFactor[11] };
  }, synthHistoryCsv([], 1.0));
  assert.ok(domFlat.maxDev < 0.04, `Flat center DOM should stay ~1.00, got maxDev=${domFlat.maxDev.toFixed(3)}`);

  // 5. Auto-DOM test B: Center with 1st-of-month billing (+35%) → discovers day 1 peak, day 11 stays ~1.00
  const domFirst = await p.evaluate(async (csv) => {
    await ingestFile(new File([csv], "first_of_month.csv", { type: "text/csv" }), "forecast");
    await new Promise(r => setTimeout(r, 200));
    return { d1: state.domFactor[1], d11: state.domFactor[11] };
  }, synthHistoryCsv([1], 1.35));
  assert.ok(domFirst.d1 >= 1.25, `1st-of-month billing should be auto-detected (>=1.25), got ${domFirst.d1.toFixed(3)}`);
  assert.ok(Math.abs(domFirst.d11 - 1) < 0.05, `Day 11 should stay ~1.00 when billing is on the 1st, got ${domFirst.d11.toFixed(3)}`);

  // 6. Create custom center via UI modal, verify switch + persistence + clean delete back to clalit_mushlam
  await p.click("#tab-settings");
  await p.click("#ctrNewBtn");
  await p.type("#ctrNameIn", "Sales North");
  await p.type("#ctrSitesIn", "Haifa, Tel Aviv");
  await p.select("#ctrQueueIn", "outbound");
  await p.select("#ctrCommIn", "hourly");
  await Promise.all([
    p.waitForNavigation({ waitUntil: "load" }),
    p.click("#ctrSaveBtn")
  ]);

  const cust = await p.evaluate(() => ({
    id: activeCenterId(),
    profile: activeProfile(),
    sites: allKnownSites(),
    chip: document.getElementById("centerChip").textContent
  }));
  assert.equal(cust.profile.nameHe, "Sales North");
  assert.equal(cust.profile.queueMode, "outbound");
  assert.equal(cust.profile.commercialMode, "hourly");
  assert.deepEqual(cust.sites, ["Haifa", "Tel Aviv"]);
  assert.ok(cust.chip.includes("Sales North"));

  // Delete custom center → returns cleanly to clalit_mushlam with headcount 77 still intact!
  await p.click("#tab-settings");
  await p.click("#ctrEditBtn");
  await Promise.all([
    p.waitForNavigation({ waitUntil: "load" }),
    p.click("#ctrDelBtn")
  ]);
  const back = await p.evaluate(() => ({
    id: activeCenterId(),
    hc: state.settings.headcount,
    chipHidden: document.getElementById("centerChip").hidden
  }));
  assert.equal(back.id, "clalit_mushlam");
  assert.equal(back.hc, 77, "clalit_mushlam workspace must remain 100% intact after creating/deleting other centers");
  assert.equal(back.chipHidden, true);

  assert.deepEqual(errs, [], "Zero page errors expected");
  console.log("PASS generic-profiles.js", {
    clalitKey: def.persist,
    genericKey: gen.persist,
    domFlatMaxDev: +domFlat.maxDev.toFixed(4),
    domFirstD1: +domFirst.d1.toFixed(3),
    domFirstD11: +domFirst.d11.toFixed(3),
    customId: cust.id,
    restoredClalitHc: back.hc
  });
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
