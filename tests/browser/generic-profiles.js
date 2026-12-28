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

  // 6. Create custom center via UI modal (outbound + hourly + concurrency=2 + rampDays=60)
  await p.click("#tab-settings");
  await p.click("#ctrNewBtn");
  await p.type("#ctrNameIn", "Sales North");
  await p.type("#ctrSitesIn", "Haifa, Tel Aviv");
  await p.select("#ctrQueueIn", "outbound");
  await p.select("#ctrCommIn", "hourly");
  await p.evaluate(() => {
    document.getElementById("ctrConcIn").value = "2";
    document.getElementById("ctrRampIn").value = "60";
  });
  await Promise.all([
    p.waitForNavigation({ waitUntil: "load" }),
    p.click("#ctrSaveBtn")
  ]);

  const cust = await p.evaluate(() => ({
    id: activeCenterId(),
    profile: activeProfile(),
    sites: allKnownSites(),
    chip: document.getElementById("centerChip").textContent,
    mptHidden: document.getElementById("setMpt").closest(".frow").style.display === "none",
    ramp30: cohortRamp("2026-07-01", "2026-07-31"),
    reqOut: requiredAgents(20, 2400, 90, state.settings), // u = 20*2400/(1800*2) = 13.333 -> ceil(13.333/0.85) = 16
    fri0: (() => { const prev = state.settings.friEvery; state.settings.friEvery = 0; const r = friW("Rep", "2026-07-05"); state.settings.friEvery = prev; return r; })(),
    fri3: (() => { const prev = state.settings.friEvery; state.settings.friEvery = 3; state.settings.friHist = { "2026-07-03": ["RepA"], "2026-06-26": ["RepB"] }; const r = [friW("RepA", "2026-07-05"), friW("RepB", "2026-07-05"), friW("RepC", "2026-07-05")]; state.settings.friEvery = prev; return r; })()
  }));
  assert.equal(cust.profile.nameHe, "Sales North");
  assert.equal(cust.profile.queueMode, "outbound");
  assert.equal(cust.profile.commercialMode, "hourly");
  assert.equal(cust.profile.concurrency, 2);
  assert.equal(cust.profile.rampDays, 60);
  assert.deepEqual(cust.sites, ["Haifa", "Tel Aviv"]);
  assert.ok(cust.chip.includes("Sales North"));
  assert.equal(cust.mptHidden, true, "MPT row hidden on outbound dialer profile");
  assert.equal(cust.ramp30, 0.75, "60-day ramp should be 75% at day 30");
  assert.equal(cust.reqOut, 16, "Outbound concurrency=2 occupancy-capped requiredAgents exact");
  assert.equal(cust.fri0, 0, "friEvery=0 (No Fridays) returns 0 weight");
  assert.deepEqual(cust.fri3, [0, 0, 1], "friEvery=3 (1 in 3) checks last 2 Fridays");

  // 7. Phase 1b + Phase 2: 15-min CSV + abandoned->answered + 40-min high-AHT spillover + hourly Matrix UI (no overstaffed dots!)
  const p2Res = await p.evaluate(async () => {
    const csv15 = [
      "תאריך,רבע שעה,חיוגים,משך שיחה,נטושות,נציגים",
      "2026-07-05,08:00,20,2400,2,40",
      "2026-07-05,08:15,20,2400,2,40",
      "2026-07-05,08:30,2,2400,0,40",
      "2026-07-05,08:45,2,2400,0,40"
    ].join("\n");
    await ingestFile(new File([csv15], "outbound_15m.csv", { type: "text/csv" }), "forecast");
    await new Promise(r => setTimeout(r, 150));
    state.week = "2026-07-05";
    renderMatrix();
    const rec08 = state.days.get("2026-07-05").get("08:00");
    const day = computeDay("2026-07-05");
    const r08 = day.rows.find(x => x.tm === "08:00"), r0830 = day.rows.find(x => x.tm === "08:30");
    return {
      vol08: rec08.volume,
      ans08: rec08.answered,
      ag08: rec08.agents,
      ahtWarn: state.fcAudit.aht,
      req08: r08.req,
      req0830: r0830.req,
      overDots: document.querySelectorAll("#matrixTable .overm").length,
      flagsTxt: document.getElementById("mxFlags").textContent
    };
  });
  assert.equal(p2Res.vol08, 40, "15-min rows sum volume (20+20=40)");
  assert.equal(p2Res.ans08, 36, "abandoned column derives answered (40-4=36)");
  assert.equal(p2Res.ag08, 40, "15-min rows AVERAGE agents (40, not 80)");
  assert.equal(p2Res.ahtWarn, 0, "40-min (2400s) high-AHT center must not trigger false AHT audit warnings");
  assert.ok(p2Res.req0830 > 2, `High-AHT 40-min spillover must carry load into 08:30 (req0830=${p2Res.req0830})`);
  assert.equal(p2Res.overDots, 0, "Hourly-paid mode must NEVER paint purple overstaffed (.overm) dots");
  assert.ok(p2Res.flagsTxt.includes("💰"), "Hourly-paid badge shown on Matrix");

  // 8. Phase 3: Multi-Queue / Niches (Option A unified CSV + Option B separate niche file + Cross-Skilling Swap Engine)
  const p3Res = await p.evaluate(async () => {
    const multiCsv = [
      "תאריך,שעה,נישה,שיחות,משך שיחה",
      "2026-07-05,09:00,שירות,90,300",
      "2026-07-05,09:30,שירות,90,300",
      "2026-07-05,09:00,שימור,10,300",
      "2026-07-05,09:30,שימור,10,300"
    ].join("\n");
    await ingestFile(new File([multiCsv], "multi_niche.csv", { type: "text/csv" }), "forecast");
    await new Promise(r => setTimeout(r, 150));
    const qCntA = state.queues.size;
    // Option B: append a separate 3rd niche file
    const vipCsv = "תאריך,שעה,שיחות,משך שיחה\n2026-07-05,09:00,8,300\n2026-07-05,09:30,8,300\n";
    state._addNicheName = "VIP";
    await ingestFile(new File([vipCsv], "vip.csv", { type: "text/csv" }), "forecast");
    await new Promise(r => setTimeout(r, 150));
    const qCntB = state.queues.size;
    // Load roster with surplus in שימור (including cross-skilled Rep Dual) and deficit in שירות
    const rosCsv = [
      "תאריך,כניסה,יציאה,שם הנציג/ה,מנהל צוות,מיומנות,מוקד",
      "2026-07-05,08:00,16:00,Rep Svc1,Team A,שירות,Haifa",
      "2026-07-05,08:00,16:00,Rep Dual,Team B,שימור / שירות,Haifa",
      "2026-07-05,08:00,16:00,Rep Ret1,Team B,שימור,Haifa",
      "2026-07-05,08:00,16:00,Rep Ret2,Team B,שימור,Haifa",
      "2026-07-05,08:00,16:00,Rep Ret3,Team B,שימור,Haifa",
      "2026-07-05,08:00,16:00,Rep Ret4,Team B,שימור,Haifa"
    ].join("\n");
    await ingestFile(new File([rosCsv], "niche_roster.csv", { type: "text/csv" }), "roster");
    await new Promise(r => setTimeout(r, 150));
    const swaps = computeNicheSwaps("2026-07-05");
    renderWorkforce();
    selectQueue("שימור");
    const retVol = state.days.get("2026-07-05").get("09:00").volume;
    selectQueue(null);
    const allVol = state.days.get("2026-07-05").get("09:00").volume;
    return {
      qCntA, qCntB, retVol, allVol,
      segVisible: document.getElementById("mxQueueSeg").style.display !== "none",
      swapCardVisible: document.getElementById("wfSwapCard").style.display !== "none",
      topSwap: swaps[0] ? { fromQ: swaps[0].fromQ, toQ: swaps[0].toQ, firstCand: swaps[0].cands[0] && swaps[0].cands[0].name, cross: swaps[0].cands[0] && swaps[0].cands[0].cross } : null
    };
  });
  assert.equal(p3Res.qCntA, 2, "Unified CSV splits into 2 niches automatically");
  assert.equal(p3Res.qCntB, 3, "Appending separate niche CSV grows queues to 3");
  assert.equal(p3Res.retVol, 10, "Switching to niche 'שימור' isolates its volume (10)");
  assert.equal(p3Res.allVol, 108, "Switching back to 'All niches' recombines all 3 (90+10+8=108)");
  assert.equal(p3Res.segVisible, true, "Matrix niche selector visible with 2+ niches");
  assert.equal(p3Res.swapCardVisible, true, "Workforce Cross-Niche Swaps card (#wfSwapCard) renders");
  assert.ok(p3Res.topSwap && p3Res.topSwap.fromQ === "שימור" && p3Res.topSwap.toQ === "שירות", "Swap engine pairs surplus שימור -> deficit שירות");
  assert.equal(p3Res.topSwap.firstCand, "Rep Dual", "Cross-skilled rep prioritized first for swap");
  assert.equal(p3Res.topSwap.cross, true);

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
    outboundReq: cust.reqOut,
    highAhtSpillReq0830: p2Res.req0830,
    hourlyOverDots: p2Res.overDots,
    multiNiches: p3Res.qCntB,
    topSwap: p3Res.topSwap,
    restoredClalitHc: back.hc
  });
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
