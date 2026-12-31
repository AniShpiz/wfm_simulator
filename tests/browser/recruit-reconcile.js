// 🎯 Cross-page reconciliation, active courses, ramp-up parity, Executive Brief vs Full Report, and silent validation strip.
// Pinned "today" = Fri 11-Dec-2026 so fixtures are 100% deterministic.
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const APP = path.join(ROOT, "index.html").replace(/\\/g, "/");
const XLS = path.join(ROOT, "סידור עבודה מושלם שירות שבוע 27 עדכני.xls");
const pad = n => String(n).padStart(2, "0");

// Synthetic 25-month history ending 22-Nov-2026 (unlocks 12-month horizon through Nov-2027, gap to today = 19 days)
const fcCSV = (() => {
  const rows = ["תאריך,שעה,שיחות,אורך שיחה ממוצע,נציגים,שיחות נענות"];
  const d = new Date(2024, 10, 1);
  for (; d <= new Date(2026, 10, 22); d.setDate(d.getDate() + 1)) {
    const di = d.getDay(); if (di === 6) continue;
    for (let h = 8; h < (di === 5 ? 13 : 18); h++) for (const m of ["00", "30"]) {
      const peak = (h >= 10 && h <= 14) ? 1.25 : 0.85;
      const v = Math.round(95 * peak + (h % 3) * 8);
      rows.push(`${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()},${h}:${m},${v},300,32,${Math.round(v * 0.86)}`);
    }
  }
  return rows.join("\n");
})();

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new" });
  const p = await b.newPage();
  await p.setViewport({ width: 1400, height: 900 });
  const errs = [], out = [];
  const ok = (c, m) => out.push((c ? "ok   " : "not ok ") + m);
  p.on("pageerror", e => errs.push("PAGEERROR: " + e.message));

  await p.evaluateOnNewDocument(() => {
    const FIX = new Date(2026, 11, 11, 11, 0).getTime(), D = Date; // 2026-12-11
    class FD extends D { constructor(...a) { super(...(a.length ? a : [FIX])); } static now() { return FIX; } }
    window.Date = FD;
  });

  await p.goto("file:///" + APP, { waitUntil: "load" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "load" });
  await p.evaluate(() => setLang("he"));

  await p.evaluate(async csv => {
    const f = new File([csv], "fc.csv");
    ingestSuccess(ingestRows(await bytesToGrid(await f.arrayBuffer()), "forecast"), "forecast");
  }, fcCSV);

  const b64 = fs.readFileSync(XLS).toString("base64");
  await p.evaluate(async b64 => {
    const buf = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
    const res = await bytesToGrid(buf);
    ingestSuccess(ingestRows(res, "roster"), "roster");
  }, b64);

  const r = await p.evaluate(() => {
    state.settings.attrition = 4;
    state.settings.capLens = "real";
    state.settings.planTo = "2027-03-31";
    // Mix of: (1) already graduated between maxDate & today (MUST NOT be double-counted!),
    // (2) ACTIVE course started before today, graduating after today (MUST be counted in hirePlan!),
    // (3) future course
    state.cohorts = [
      { name: "קורס שהסתיים", site: "ב\"ש", count: 12, start: "2026-11-16", duration: 12, yield: 85, skill: "", wd: true }, // floor ~03-Dec (<= today!)
      { name: "קורס פעיל כעת", site: "בית", count: 10, start: "2026-12-07", duration: 12, yield: 85, skill: "", wd: true }, // active! floor ~23-Dec (> today!)
      { name: "קורס עתידי", site: "ב\"ש", req: 12, start: "2027-01-11", duration: 12, yield: 85, skill: "", wd: true }
    ];
    cohortsChanged();
    document.getElementById("tab-recruit").click();

    const sh = scopeHc(), today = iso(new Date());
    const hp = hirePlan(null);
    const feb = hp.months.find(m => m.m === "2027-02");
    const febMidDay = Math.round((fromISO("2027-02-15") - fromISO(today)) / 86400000);
    const outFeb = hcAtDay(febMidDay, false, sh.hc, sh.skillF, today);
    const lsFeb = lensScale("2027-02-15");

    // Verify no double counting of already-graduated course:
    // without the active/future courses, lensScale on 2026-12-12 must be ~1.0 (not inflated by the 12-rep course that ended 03-Dec!)
    const lsTomorrow = lensScale("2026-12-12");

    // Verify active course is counted in hirePlan: compare E0 in Feb with vs without active course
    const E0WithActive = feb.E0;
    const saved = JSON.stringify(state.cohorts);
    state.cohorts = state.cohorts.filter(c => c.name !== "קורס פעיל כעת");
    cohortsChanged();
    const febNoActive = hirePlan(null).months.find(m => m.m === "2027-02");
    const E0WithoutActive = febNoActive.E0;
    state.cohorts = JSON.parse(saved);
    cohortsChanged();

    // Check Executive Brief vs Full Report
    state.settings.repPreset = "brief"; state.settings.repSec = {};
    const t0 = performance.now();
    const brief = rcReportHtml();
    const briefMs = Math.round(performance.now() - t0);
    state.settings.repPreset = "full"; state.settings.repSec = {};
    const full = rcReportHtml();
    state.settings.repPreset = "brief";

    // Check mon table ends at planTo's month (2027-03), NOT beyond it, includes Answered calls + Total summary row matching AR%, and wi uses concise snapshot header (no verbose prose!)
    const monSec = brief.slice(brief.indexOf(">חודש אחרי חודש"), brief.indexOf("<h3", brief.indexOf(">חודש אחרי חודש") + 10));
    const hasAprInMon = /אפריל 2027/.test(monSec);
    const hasMarInMon = /מרץ 2027/.test(monSec);
    const monHasAnsCol = />שיחות נענות</.test(monSec) && /<b>סה״כ<\/b>/.test(monSec);
    // Verify arithmetic proof in mon table: every row (including Total summary row!) satisfies Answered ÷ Inbound === AR% (within 0.15%)
    const monRows = [...monSec.matchAll(/<tr><td[^>]*>[\s\S]*?<\/td><td[^>]*>(?:<b>)?([\d,]+)(?:<\/b>)?<\/td><td[^>]*>(?:<b>)?([\d,]+)(?:<\/b>)?<\/td><td[^>]*>(?:<b>)?([\d.]+)%/g)];
    const monArExact = monRows.length >= 3 && monRows.every(([, v, a, p]) => {
      const vn = +v.replace(/,/g, ""), an = +a.replace(/,/g, ""), pn = +p;
      return vn > 0 && Math.abs((an / vn) * 100 - pn) <= 0.15;
    });
    const wiIdx = full.indexOf(">הגעה ליעד");
    const wiSec = wiIdx >= 0 ? full.slice(wiIdx, full.indexOf("<h3", wiIdx + 10)) : "";
    const wiHasSnapNote = />שבוע \(נקודת זמן\)</.test(wiSec);
    // Exact 3-table monthly AR reconciliation for the plan's final month (Mar 2027):
    // Month-by-Month === Are Your Courses Enough? === Reaching-the-Target final-month summary row!
    const monMarMatch = monSec.match(/מרץ 2027[\s\S]*?<\/td><td[^>]*>[\d,]+<\/td><td[^>]*>[\d,]+<\/td><td[^>]*>([\d.]+)%/);
    const planSec = brief.slice(brief.indexOf(">הקורסים מספיקים?"), brief.indexOf("<h3", brief.indexOf(">הקורסים מספיקים?") + 10));
    const planMarMatch = planSec.match(/מרץ 2027<\/td>(?:<td[^>]*>[^<]*<\/td>){3}<td[^>]*>([\d.]+)%/);
    const wiMarMatch = wiSec.match(/סיכום מרץ 2027 \(חודש מלא\)<\/b><\/td><td[^>]*><b>([\d.]+)%/);
    const threeTablesExactAr = !!(monMarMatch && planMarMatch && wiMarMatch
      && monMarMatch[1] === planMarMatch[1] && monMarMatch[1] === wiMarMatch[1]);

    // Check course site limits never leak raw Tikshuv roster operational site names ("מושלם באר שבע" etc.) with default class size 20
    state.rosterMeta.set("__probe1", { site: "מושלם באר שבע", team: "", skill: "" });
    state.rosterMeta.set("__probe2", { site: "מושלם רחובות", team: "", skill: "" });
    state.rosterMeta.set("__probe3", { site: "תקשוב מהבית כללית מושלם", team: "", skill: "" });
    const sitesAfterRawRoster = allKnownSites();
    const fullAfterRaw = rcReportHtml();
    const rulesIdx = fullAfterRaw.indexOf(">מגבלות קורסים");
    const rulesSec = rulesIdx >= 0 ? fullAfterRaw.slice(rulesIdx, fullAfterRaw.indexOf("<h3", rulesIdx + 10)) : "";
    const rulesClean = sitesAfterRawRoster.join(",") === "ב\"ש,רחובות,בית"
      && !/מושלם באר שבע|מושלם רחובות|תקשוב מהבית כללית מושלם/.test(rulesSec);
    state.rosterMeta.delete("__probe1"); state.rosterMeta.delete("__probe2"); state.rosterMeta.delete("__probe3");

    // Check KPI reconciliation: shows today hc, month 1 need, and exact diff
    const kpiSec = brief.slice(brief.indexOf(">המספרים"), brief.indexOf("<h3", brief.indexOf(">המספרים") + 10));
    const mo0 = hp.months[0];
    const gap0 = Math.ceil(mo0.N - mo0.H0 - 0.05);

    // Check silent validation strip: clean when no overlaps, appears when overlap is added
    const cleanValidN = document.getElementById("rcValid").children.length;
    state.cohorts.push({ name: "קורס חופף ב\"ש", site: "ב\"ש", req: 8, start: "2027-01-12", duration: 12, yield: 85, skill: "", wd: true });
    cohortsChanged();
    document.getElementById("tab-recruit").click();
    const ovlValidN = document.getElementById("rcValid").children.length;
    state.cohorts.pop();
    cohortsChanged();

    // 1) Zero "?" marks in exported Executive Report even when a started course has no actual count typed;
    //    AND entering actual reps on an upcoming course (incl. explicit 0) is enabled & pulls into report + exact totals arithmetic;
    //    AND older historical courses (beyond latest 1 per site) are trimmed from BOTH Gantt & bottom course list.
    state.cohorts.push({ name: "קורס עבר ללא בפועל", site: "רחובות", req: 12, start: "2026-11-01", duration: 12, yield: 85, skill: "", wd: true });
    state.cohorts.push({ name: "קורס ישן מאוד ב\"ש", site: "ב\"ש", count: 10, start: "2026-08-02", duration: 12, yield: 85, skill: "", wd: true }); // older than 2026-11-16 at same site → must be hidden from Gantt & clist!
    state.cohorts[2].count = 7; // upcoming course (start 2027-01-11, req 12) with 7 already recruited!
    cohortsChanged();
    const futInp = document.querySelector('.cohT tr[data-i="2"] input[data-k="count"]');
    const futEditable = !!(futInp && !futInp.disabled && futInp.value === "7");
    const noActChip = [...document.querySelectorAll("#rcValid .rcVChip")].some(b => /לא הוזנו נציגים בפועל/.test(b.textContent));
    const repWithUnk = rcReportHtml();
    const ganttWithOld = repWithUnk.slice(repWithUnk.indexOf('<table class="gantt"'), repWithUnk.indexOf("</table>", repWithUnk.indexOf('<table class="gantt"')) + 8);
    const clistUnk = repWithUnk.slice(repWithUnk.indexOf('<table class="clist"'), repWithUnk.indexOf("</table>", repWithUnk.indexOf('<table class="clist"')) + 8);
    const oldHistTrimmed = !ganttWithOld.includes("קורס ישן מאוד") && !clistUnk.includes("קורס ישן מאוד")
      && ganttWithOld.includes("קורס שהסתיים") && clistUnk.includes("קורס שהסתיים")
      && ganttWithOld.includes("קורס עבר ללא בפועל") && clistUnk.includes("קורס עבר ללא בפועל")
      && /היסטורי אחרון למיקום/.test(repWithUnk);
    const hasQMark = />[ \t]*\?[ \t]*</.test(clistUnk);
    const hasUnkNote = /לא הוזן מספר נציגים בפועל/.test(repWithUnk);
    // Fill actual = 0 on that started course → chip disappears, 0 pulls into report, Totals row satisfies q + add - a === g!
    state.cohorts[3].count = 0;
    cohortsChanged();
    const repAllKnown = rcReportHtml();
    const clistKnown = repAllKnown.slice(repAllKnown.indexOf('<table class="clist"'), repAllKnown.indexOf("</table>", repAllKnown.indexOf('<table class="clist"')) + 8);
    const pulledFut7 = /קורס עתידי<\/td>(?:<td[^>]*>[^<]*<\/td>){2,3}<td[^>]*>7<\/td>/.test(clistKnown) || />קורס עתידי<[\s\S]*?<td[^>]*>7<\/td>/.test(clistKnown);
    const pulledZero = />קורס עבר ללא בפועל<[\s\S]*?<td[^>]*>0<\/td>/.test(clistKnown);
    // Verify Excel-native numeric cells in bottom course table: zero empty cells, zero dashes (—), zero Unicode minus (\u2212), zero RLM (\u200f), ASCII negative "-N" for over-recruited courses
    state.cohorts.push({ name: "קורס עודף גיוס", site: "בית", req: 8, count: 10, start: "2027-02-01", duration: 12, yield: 85, skill: "", wd: true }); // gap = 8 - 10 = -2
    cohortsChanged();
    const repExcel = rcReportHtml();
    const clistExcel = repExcel.slice(repExcel.indexOf('<table class="clist"'), repExcel.indexOf("</table>", repExcel.indexOf('<table class="clist"')) + 8);
    const excelCellsClean = !/<td[^>]*>[ \t]*(?:—|\?|\u2014)?[ \t]*<\/td>/.test(clistExcel)
      && !/[\u2212\u200f]/.test(clistExcel)
      && /<span dir="ltr">-2<\/span>/.test(clistExcel);
    state.cohorts.pop();
    state.cohorts.pop();
    state.cohorts.pop();
    delete state.cohorts[2].count;
    cohortsChanged();

    // 2) Report scenario checkboxes: baseline-only, improved-only, and both (with What-If sliders moved)
    document.getElementById("wiAht").value = 15;
    document.getElementById("wiAttr").value = 50;
    const scObj = wiScenario();
    const pBase = hirePlan(null), pImp = hirePlan(scObj);

    state.settings.repScen = { base: true, imp: false };
    const rBaseOnly = rcReportHtml();
    state.settings.repScen = { base: false, imp: true };
    const rImpOnly = rcReportHtml();
    state.settings.repScen = { base: true, imp: true };
    const rBoth = rcReportHtml();
    document.getElementById("wiAht").value = 0;
    document.getElementById("wiAttr").value = 0;

    // 3) Manual actual current headcount on Recruitment (#kpiHc / hcOverride):
    //    lowers today's team by 5 reps → N stays invariant, Gap increases by exact 5, pulls into Executive Summary!
    const baseHc = sh.hc, baseNeed0 = mo0.N, baseGap0 = Math.ceil(mo0.N - mo0.H0 - 0.05);
    const hc0 = state.settings.headcount, rp0 = recruitPlan(); // the stored headcount is the FULL team; typed in-scope reps convert like openHcInlineEdit
    state.settings.headcount = (rp0.fileHc && rp0.fullN > 0 && rp0.sel.length) ? Math.round((baseHc - 5) * rp0.fullN / rp0.fileHc) : baseHc - 5;
    state.settings.hcOverride = true;
    state.fcCache.clear(); memo.clear(); renderRecruit();
    const hpOvr = hirePlan(null), moOvr = hpOvr.months[0];
    const gapOvr = Math.ceil(moOvr.N - moOvr.H0 - 0.05);
    const repOvr = rcReportHtml();
    const kpiOvrSec = repOvr.slice(repOvr.indexOf(">המספרים"), repOvr.indexOf("<h3", repOvr.indexOf(">המספרים") + 10));
    const ovrPulled = document.getElementById("kpiHc").textContent === String(baseHc - 5)
      && kpiOvrSec.includes(String(baseHc - 5))
      && kpiOvrSec.includes("בפועל ידני");
    state.settings.hcOverride = false;
    state.settings.headcount = hc0;
    state.fcCache.clear(); memo.clear();

    // 4) Clean report header (skills + plan date, zero clutter), repInCourse exclusion (both HC & ironCapAt), and <5-day end-of-month stub skip
    const scopeLine = (brief.match(/<p class="scope">[\s\S]*?<\/p>/) || [""])[0];
    const cleanScopeHdr = scopeLine.includes("מיומנויות:") && !scopeLine.includes("בסיס שעות") && !scopeLine.includes("המספרים לפי הקורסים");

    // Add 10 synthetic reps with status="קורס" to BOTH rosterMeta and iron.emps:
    // they must NOT inflate recruitPlan().hc OR ironCapAt() OR distort needed N!
    const hcBeforeCrs = recruitPlan().hc, needBeforeCrs = hirePlan(null).months[0].N, capBeforeCrs = ironCapAt("2027-01-11", 1, "10:00");
    for (let k = 0; k < 10; k++) {
      const nm = "__trainee_" + k;
      state.rosterMeta.set(nm, { team: "T", skill: "", site: "", status: "קורס" });
      state.iron.emps.set(nm, { days: { 0: { s: "08:00", e: "16:00", h: 8 }, 1: { s: "08:00", e: "16:00", h: 8 }, 2: { s: "08:00", e: "16:00", h: 8 }, 3: { s: "08:00", e: "16:00", h: 8 }, 4: { s: "08:00", e: "16:00", h: 8 } }, team: "T", skill: "", site: "" });
    }
    state._ironCapW = null; state._hpCs = null; state._hpDays = null;
    const hcWithCrs = recruitPlan().hc, capWithCrs = ironCapAt("2027-01-11", 1, "10:00"), needWithCrs = hirePlan(null).months[0].N;
    const courseStatusExcluded = hcWithCrs === hcBeforeCrs && capWithCrs === capBeforeCrs && needWithCrs === needBeforeCrs && recruitPlan().inCourse >= 10;
    for (let k = 0; k < 10; k++) { state.rosterMeta.delete("__trainee_" + k); state.iron.emps.delete("__trainee_" + k); }
    state._ironCapW = null; state._hpCs = null; state._hpDays = null;

    // Simulate Dec 30 (only 2 working days left in Dec): hirePlan().months[0] must skip the 2-day Dec stub and start at 2027-01!
    const OrigDate = window.Date;
    const FIX30 = new OrigDate(2026, 11, 30, 11, 0).getTime();
    window.Date = class extends OrigDate { constructor(...a) { super(...(a.length ? a : [FIX30])); } static now() { return FIX30; } };
    state._hpCs = null; state._hpDays = null;
    const dec30FirstMo = (hirePlan(null)?.months?.[0]?.m) || "";
    window.Date = OrigDate;
    state._hpCs = null; state._hpDays = null;

    // 5) Actual certification (cert1 + cert2 + floorActual), Apple-grade Yield KPI card, chronological table + Today divider,
    //    1-click learned-yield apply to upcoming courses, AND historical overlap silence!
    // Add two overlapping HISTORICAL courses at the same site → courseOverlaps() must stay EMPTY (never nag on past history!)
    state.cohorts.push({ name: "קורס עבר א", site: "ב\"ש", count: 10, start: "2026-09-06", duration: 12, yield: 85, cert1: 6, cert2: 1, floorActual: "2026-09-25", skill: "", wd: true }); // 7/10 = 70%
    state.cohorts.push({ name: "קורס עבר ב", site: "ב\"ש", count: 10, start: "2026-09-07", duration: 12, yield: 85, cert1: 8, cert2: 1, skill: "", wd: true }); // 9/10 = 90%, overlaps עבר א in the PAST!
    cohortsChanged();
    const histOvlCount = Object.keys(courseOverlaps()).length;
    const ys = learnedYieldStats();
    const yKpiVal = document.getElementById("spark2v").textContent;
    const yKpiNoDelta = !document.getElementById("spark2d");
    const yKpiSub = document.getElementById("spark2s").textContent;
    const yKpiCap = document.getElementById("spark2c").textContent;
    const yKpiDots = document.querySelectorAll("#spark2 svg circle").length;
    const yKpiHasAxis = !!document.querySelector("#spark2 svg line");
    const hasTodayDiv = !!document.querySelector(".cohT .cohTodayDiv");
    const hasPastRow = !!document.querySelector(".cohT tr.cohPast .cohSt.past");
    // Compact single-line row density (<= 44px), frozen sticky thead inside .cohWrap, and All / Active & upcoming filter
    const rowH = Math.round(document.querySelector(".cohT tbody tr[data-i]").getBoundingClientRect().height);
    const thCs = getComputedStyle(document.querySelector(".cohT thead th"));
    const wrapCs = getComputedStyle(document.querySelector(".cohWrap"));
    const stickyFrozenOk = thCs.position === "sticky" && thCs.top === "0px" && wrapCs.overflowY === "auto" && rowH <= 44;
    const filtActBtn = document.querySelector('#cohFilt button[data-f="active"]');
    let filtWorks = false;
    if (filtActBtn) {
      filtActBtn.click();
      const pastWhileFiltered = document.querySelectorAll(".cohT tr.cohPast").length;
      const filtAllBtn = document.querySelector('#cohFilt button[data-f="all"]');
      if (filtAllBtn) filtAllBtn.click();
      const pastRestored = document.querySelectorAll(".cohT tr.cohPast").length;
      filtWorks = pastWhileFiltered === 0 && pastRestored >= 2;
    }
    const learnBtn = document.getElementById("crsLearnBtn");
    const hasLearnBtn = !!learnBtn;
    const floorOverrideOk = cohortFloorDate(state.cohorts[state.cohorts.length - 2]) === "2026-09-25";
    // Real DOM hit-test on Certification modal: #cpC1 & #cpC2 identical geometry AND #dpPop opens ON TOP of .certPopBack and is clickable!
    const certBtn = document.querySelector(`.cohT tr[data-i="${state.cohorts.length - 2}"] .certBtn`);
    let certPopEqual = false, certDpOnTop = false, certDpPickWorks = false;
    if (certBtn) {
      certBtn.click();
      const b1 = document.getElementById("cpC1").getBoundingClientRect();
      const b2 = document.getElementById("cpC2").getBoundingClientRect();
      certPopEqual = b1.width > 60 && Math.abs(b1.width - b2.width) <= 1 && Math.abs(b1.height - b2.height) <= 1 && Math.abs(b1.top - b2.top) <= 1;
      const dpBtn = document.querySelector("#certPopBack .dpBtn");
      if (dpBtn) {
        dpBtn.click();
        const dpPop = document.getElementById("dpPop");
        const dayBtn = dpPop && dpPop.querySelector(".dpD:not(:disabled)");
        if (dayBtn) {
          const dr = dayBtn.getBoundingClientRect();
          const hit = document.elementFromPoint(dr.left + dr.width / 2, dr.top + dr.height / 2);
          certDpOnTop = !!(hit && dpPop.contains(hit)) && (+getComputedStyle(dpPop).zIndex > +getComputedStyle(document.getElementById("certPopBack")).zIndex);
          dayBtn.click();
          certDpPickWorks = /^\d{4}-\d{2}-\d{2}$/.test(document.getElementById("cpFl").value);
        }
      }
      const clBtn = document.getElementById("cpClose"); if (clBtn) clBtn.click();
    }
    // Click 1-click "apply past yield to upcoming" → upcoming ב"ש course (index 2) gets learned 80% (16/20)
    if (learnBtn) learnBtn.click();
    const futYieldLearned = state.cohorts[2].yield;
    // Cleanup
    state.cohorts.pop(); state.cohorts.pop(); state.cohorts[2].yield = 85;
    cohortsChanged();

    // 6) Course cut floor = 0 (noCutCourses default true) + Indestructible Iron Vault + McKinsey Waterfall Bridge BI + Word/PDF Retina PNG export
    const noCutDef = state.settings.noCutCourses === true;
    const origCoh = state.cohorts.slice();
    state.cohorts.push({ name: "קורס עודף לבדיקה", site: "ב\"ש", count: 80, start: "2027-01-10", duration: 10, yield: 100, skill: "", wd: true });
    state._hpCs = null; state._hpDays = null;
    const hpNoCut = hirePlan(null);
    const noCutZeroCuts = hpNoCut.cut.size === 0;
    state.settings.noCutCourses = false; state._hpCs = null; state._hpDays = null;
    const hpWithCut = hirePlan(null);
    const canCutWhenOff = hpWithCut.cut.size > 0;
    state.settings.noCutCourses = true; state.cohorts = origCoh; state._hpCs = null; state._hpDays = null;

    // Seed 2 clean synthetic weekly Iron snapshots into PERSIST_VAULT to test exact Waterfall conservation, names & hours drilldown, interval series, and Retina PNG Word/PDF export
    const prevVault = localStorage.getItem(PERSIST_VAULT);
    localStorage.removeItem(PERSIST_VAULT); _vaultCache = null;
    const V0 = vaultEmpty();
    const mkRow = (nm, tm, sh) => [vaultIntern(V0.N, nm), vaultIntern(V0.T, tm), 0, 0,
      vaultIntern(V0.P, sh), vaultIntern(V0.P, sh), vaultIntern(V0.P, sh), vaultIntern(V0.P, sh), vaultIntern(V0.P, sh), 0];
    V0.W["2026-10-04"] = [
      mkRow("Rep Stay", "Team A", "08:00-16:00"),  // 40h -> 40h
      mkRow("Rep Drop", "Team A", "08:00-16:00"),  // 40h -> 30h (-10h)
      mkRow("Rep Raise", "Team B", "08:00-14:00"), // 30h -> 40h (+10h)
      mkRow("Rep Left", "Team B", "08:00-16:00")   // 40h -> gone (-40h)
    ];
    V0.W["2026-11-01"] = [
      mkRow("Rep Stay", "Team A", "08:00-16:00"),  // 40h
      mkRow("Rep Drop", "Team A", "08:00-14:00"),  // 30h (-10h)
      mkRow("Rep Raise", "Team B", "08:00-16:00"), // 40h (+10h)
      mkRow("Rep New", "Team A", "09:00-17:00")    // +40h joined
    ];
    vaultSave(V0);
    const wfHrs = vaultWaterfall("hrs");
    const wfConserved = !!wfHrs && wfHrs.open === 150 && wfHrs.close === 150 && wfHrs.net === 0
      && wfHrs.joined.length === 1 && wfHrs.joined[0].name === "Rep New" && wfHrs.joined[0].dh === 40
      && wfHrs.left.length === 1 && wfHrs.left[0].name === "Rep Left" && wfHrs.left[0].dh === -40
      && wfHrs.down.length === 1 && wfHrs.down[0].name === "Rep Drop" && wfHrs.down[0].dh === -10
      && wfHrs.up.length === 1 && wfHrs.up[0].name === "Rep Raise" && wfHrs.up[0].dh === 10;
    const vSer = vaultIronSeries();
    const vSerOk = vSer.length === 2 && vSer[0].hours === 150 && vSer[1].hours === 150 && vSer[1].ivAvg["16:00"] === 1 && vSer[0].ivAvg["16:00"] === undefined;
    // Render Recruitment BI Studio & generate Word/PDF report → must embed crisp 2x Retina PNG data URI + full drilldown (incl. Rep Raise!)
    renderRcBi();
    const biCv = document.getElementById("rcBiCv");
    const biCanvasOk = !!biCv && biCv.width === 1760 && biCv.height === 780 && !!document.querySelector("#rcBiBody .biDrillWrap");
    const repWithBi = rcReportHtml();
    const biInReportOk = /data:image\/png;base64,/.test(repWithBi) && repWithBi.includes("Rep Left") && repWithBi.includes("Rep Drop") && repWithBi.includes("Rep Raise");
    // Hardening checks: prototype/XSS keys rejected in vaultNormalize, Rule 32 undo on #biApplyBtn
    const badNorm = vaultNormalize({ N: ["A"], W: { "__proto__": [], "2026-10-04": [[0,0,0,0,0,0,0,0,0,0]] }, attrManual: { "bad<script>": { left: 9 }, "2026-10": { left: "NaN" } } });
    const vaultSafeOk = !Object.prototype.hasOwnProperty.call(badNorm.W, "__proto__") && Object.keys(badNorm.attrManual).length === 0;
    // Restore clean vault state
    if (prevVault != null) localStorage.setItem(PERSIST_VAULT, prevVault); else localStorage.removeItem(PERSIST_VAULT);
    _vaultCache = null; renderRcBi();

    return {
      shHc: sh.hc,
      lensFromVal: lensFrom(),
      lsTomorrow: +lsTomorrow.toFixed(4),
      lsFeb: +lsFeb.toFixed(4),
      lsFebHc: +(sh.hc * lsFeb).toFixed(1),
      hpFebE0: +E0WithActive.toFixed(1),
      outFeb: +outFeb.toFixed(1),
      activeGain: +(E0WithActive - E0WithoutActive).toFixed(1),
      activeGradCount: hp.activeGrad.length,
      briefHasHow: /class="how"/.test(brief),
      briefHasShadow: /תוכנית עבודה לשיפור מדדים/.test(brief),
      briefHasOut: /כמה נציגים יהיו לנו\?/.test(brief),
      briefHasRules: /מגבלות קורסים/.test(brief),
      briefHasExpAr: /צפוי/.test(brief.slice(brief.indexOf(">הקורסים מספיקים?"))),
      fullHasHow: /class="how"/.test(full),
      fullHasOut: /כמה נציגים יהיו לנו\?/.test(full),
      hasMarInMon, hasAprInMon, monHasAnsCol, monArExact, wiHasSnapNote, threeTablesExactAr, marArVal: monMarMatch ? monMarMatch[1] : null, rulesClean, sitesAfterRawRoster,
      kpiHasBoth: kpiSec.includes(String(sh.hc)) && kpiSec.includes(String(mo0.N)) && (gap0 <= 0 ? kpiSec.includes("✓") : kpiSec.includes("−" + gap0)),
      cleanValidN, ovlValidN, briefMs,
      futEditable, noActChip, hasQMark, hasUnkNote, pulledFut7, pulledZero, oldHistTrimmed, excelCellsClean,
      baseOnlyClean: !/עם שיפור המדדים/.test(rBaseOnly) && !/class="scenBox"/.test(rBaseOnly),
      impOnlyClean: /עם שיפור המדדים/.test(rImpOnly) && !/בלי שיפור במוקד/.test(rImpOnly) && !/class="scenBox"/.test(rImpOnly) && rImpOnly.includes(String(pImp.months[0].N)),
      bothHasBoth: /בלי שיפור במוקד/.test(rBoth) && /עם שיפור המדדים/.test(rBoth) && /class="scenBox"/.test(rBoth) && rBoth.includes(String(pBase.months[0].N)) && rBoth.includes(String(pImp.months[0].N)),
      ovrHc: moOvr.H0, ovrNeed: moOvr.N, baseNeed0, baseGap0, gapOvr, ovrPulled,
      cleanScopeHdr, courseStatusExcluded, dec30FirstMo,
      histOvlCount, ysOverallPct: ys.overall ? ys.overall.pct : null, yKpiVal, yKpiNoDelta, yKpiSub, yKpiCap, yKpiDots, yKpiHasAxis,
      hasTodayDiv, hasPastRow, hasLearnBtn, floorOverrideOk, futYieldLearned, certPopEqual, certDpOnTop, certDpPickWorks, rowH, stickyFrozenOk, filtWorks,
      noCutDef, noCutZeroCuts, canCutWhenOff, wfConserved, vSerOk, biCanvasOk, biInReportOk, vaultSafeOk
    };
  });

  ok(r.lensFromVal === "2026-12-11", "lensFrom anchors to today when Iron is loaded (" + r.lensFromVal + ")");
  ok(r.lsTomorrow <= 1.005 && r.lsTomorrow >= 0.99, "already-graduated course is NOT double-counted in lensScale (" + r.lsTomorrow + ")");
  ok(r.activeGradCount === 1 && r.activeGain >= 7 && r.activeGain <= 9, "active course (start < today < floor) IS counted in hirePlan (+" + r.activeGain + " eff reps)");
  ok(Math.abs(r.hpFebE0 - r.outFeb) <= 1.5 && Math.abs(r.lsFebHc - r.outFeb) <= 0.5, `headcount parity across hirePlan (${r.hpFebE0}), Outlook (${r.outFeb}) and Trends lens (${r.lsFebHc})`);
  ok(!r.briefHasHow && !r.briefHasShadow && !r.briefHasOut && !r.briefHasRules, "Executive Brief strips internal formulas, shadow price, redundant outlook & rules");
  ok(r.fullHasHow && r.fullHasOut, "Full Analysis mode keeps all technical sections & notes");
  ok(r.hasMarInMon && !r.hasAprInMon, "Month-by-month table stops cleanly at planTo's month (Mar 2027, no Apr 2027)");
  ok(r.monHasAnsCol && r.monArExact, "Month-by-month table includes Answered calls + Total summary row where Answered ÷ Inbound matches AR% on every row");
  ok(r.wiHasSnapNote, "Reaching-the-target table uses concise 'Week (snapshot)' column header (zero verbose prose)");
  ok(r.threeTablesExactAr, `100% 3-table monthly AR reconciliation: Month-by-Month === Courses-Enough === Reaching-Target summary row (${r.marArVal}%)`);
  ok(r.rulesClean, "Course site limits stay clean on clalit_mushlam (no raw roster operational sites leaking with default 20: " + r.sitesAfterRawRoster.join(", ") + ")");
  ok(r.kpiHasBoth, "Report KPI section reconciles today's team, Month 1 needed, and exact gap");
  ok(r.briefHasExpAr, "Report 'Are your courses enough?' table includes Expected AR column matching Month-by-month");
  ok(r.cleanValidN === 0 && r.ovlValidN >= 1, `Validation strip is silent when healthy (${r.cleanValidN}) and flags real overlaps (${r.ovlValidN})`);
  ok(!r.hasQMark && r.hasUnkNote && r.noActChip, "Zero '?' in exported report table (shows 0 + footnote + validation chip for started course missing actuals)");
  ok(r.oldHistTrimmed, "Colored Gantt & bottom course table show ONLY the latest historical course per site (older historical hidden + note)");
  ok(r.excelCellsClean, "Bottom course table cells are 100% Excel-summable (0 instead of blank/dash, ASCII -N for negatives, zero Unicode minus or RLM)");
  ok(r.futEditable && r.pulledFut7 && r.pulledZero, "Upcoming course actual reps (incl. 0 on started course) are editable on Recruitment and pull into Executive Report");
  ok(r.baseOnlyClean && r.impOnlyClean && r.bothHasBoth, "Executive Report scenario checkboxes honor baseline-only, improved-only, and both across all sections");
  ok(r.ovrPulled && Math.abs(r.ovrNeed - r.baseNeed0) <= 1 && (r.gapOvr - r.baseGap0) >= 4 && (r.gapOvr - r.baseGap0) <= 6, `Manual actual headcount (${r.ovrHc}) keeps needed invariant (${r.baseNeed0} → ${r.ovrNeed}), widens gap (${r.baseGap0} → ${r.gapOvr}) and pulls into report`);
  ok(r.cleanScopeHdr, "Report header bar is clean (shows included skills + plan date, no clutter)");
  ok(r.courseStatusExcluded, "Reps with status='קורס' are excluded from active HC, ironCapAt & needed-N calculation");
  ok(r.dec30FirstMo === "2027-01", "End-of-month <5-day stub (Dec 30) is skipped so planning & KPI start at full next month (" + r.dec30FirstMo + ")");
  ok(r.histOvlCount === 0, "Finished historical courses NEVER trigger false overlap warnings (" + r.histOvlCount + ")");
  ok(r.ysOverallPct === 80 && r.yKpiVal === "80%" && r.yKpiNoDelta && /משוקלל/.test(r.yKpiSub) && r.yKpiDots === 2 && r.yKpiHasAxis && /70%/.test(r.yKpiCap) && /90%/.test(r.yKpiCap), `Actual certification KPI card shows weighted sum-over-sum (${r.yKpiVal}), clean X-axis + ${r.yKpiDots} course dots, no confusing delta chip, and dated start/end captions (${r.yKpiCap})`);
  ok(r.hasTodayDiv && r.hasPastRow && r.floorOverrideOk, "Chronological cohort table renders Today divider, clear Past status badges & actual floor-date override");
  ok(r.stickyFrozenOk && r.filtWorks, `Compact 1-line rows (${r.rowH}px <= 44px), frozen sticky thead in .cohWrap & All/Active filter works`);
  ok(r.certPopEqual && r.certDpOnTop && r.certDpPickWorks, "Certification modal has pixel-identical R1/R2 fields & date picker opens ON TOP (hit-tested) and sets date cleanly");
  ok(r.hasLearnBtn && r.futYieldLearned === 80, `1-click learned past yield applies per-site actual rate (${r.futYieldLearned}%) to upcoming courses`);
  ok(r.noCutDef && r.noCutZeroCuts && r.canCutWhenOff, "Course cut floor = 0 (noCutCourses default true) prevents canceling courses while toggle restores cuts");
  ok(r.wfConserved && r.vSerOk, "Indestructible Iron Vault conserves exact weekly Iron pool (150h +40 -40 +10 -10 = 150h), tracks rep names/hours & weekday interval shifts");
  ok(r.biCanvasOk && r.biInReportOk && r.vaultSafeOk, "Recruitment BI Studio renders 2x Retina Waterfall canvas + Names drilldown, rejects malformed/XSS vault keys & embeds PNG + full drilldown into Word/PDF report");
  ok(r.briefMs < 600, `Executive Brief generates fast (${r.briefMs} ms < 600 ms)`);

  console.log(out.join("\n"));
  if (errs.length) console.log(errs.join("\n"));
  const pass = out.every(x => x.startsWith("ok")) && !errs.length;
  console.log(pass ? "ALL PASS" : "FAILURES");
  await b.close();
  process.exit(pass ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
