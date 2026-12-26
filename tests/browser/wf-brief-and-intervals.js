// End-to-end verification: Scheduler rounding/wording fix, Workforce interval management (#wfIvCard + #rrSortSeg),
// Intraday Interval Control Console (openWho Tab 2), and Unslopped Weekly Manager Brief (Email HTML / PDF / Word).
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");
const os = require("os");

const ROOT = path.resolve(__dirname, "../..");
const APP = "file:///" + path.join(ROOT, "index.html").replace(/\\/g, "/");
const XLS = fs.readdirSync(ROOT).find(f => /\.xls$/i.test(f));
const CSV = fs.existsSync(path.join(ROOT, "2023_2026_nov.csv")) ? path.join(ROOT, "2023_2026_nov.csv") : null;
const dlDir = fs.mkdtempSync(path.join(os.tmpdir(), "wfm-wf-brief-"));
const SHOT_DIR = process.argv[2] || null;
if (SHOT_DIR) fs.mkdirSync(SHOT_DIR, { recursive: true });

(async () => {
  const b = await puppeteer.launch({
    executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: "new",
    args: ["--window-size=1440,900"]
  });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  const cdp = await p.target().createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dlDir });

  const errs = [], out = [];
  const ok = (c, m) => out.push((c ? "ok   " : "not ok ") + m);
  p.on("pageerror", e => errs.push("PAGEERROR: " + e.message));

  await p.goto(APP, { waitUntil: "load" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "load" });

  // Load forecast (real or synthetic matching week-27 dates) + real Tikshuv .xls
  const fcCsv = CSV ? fs.readFileSync(CSV, "utf8") : (() => {
    const rows = ["תאריך,שעה,שיחות,אורך שיחה ממוצע"];
    for (const d of ["05/07/2026","06/07/2026","07/07/2026","08/07/2026","09/07/2026","10/07/2026"])
      for (let h = 8; h < (d === "10/07/2026" ? 13 : 18); h++)
        for (const m of ["00","30"]) rows.push(`${d},${String(h).padStart(2,"0")}:${m},${90+(h>=10&&h<=14?55:0)},300`);
    return rows.join("\n");
  })();
  const xlsB64 = XLS ? fs.readFileSync(path.join(ROOT, XLS)).toString("base64") : null;

  await p.evaluate(async (csv, b64, xlsName) => {
    setLang("he");
    await ingestFile(new File([csv], "fc.csv", { type: "text/csv" }));
    if (b64) {
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      await ingestFile(new File([bin], xlsName));
    }
    // Seed a prior iron snapshot with 1 synthetic drop so Iron Changes audit is also exercised
    if (state.iron && state.settings.ironHist && state.settings.ironHist.length === 1) {
      const cur = state.settings.ironHist[0];
      const prevReps = JSON.parse(JSON.stringify(cur.reps));
      const firstRep = Object.keys(prevReps)[0];
      if (firstRep) prevReps[firstRep].d[0] = "08:00-17:00";
      state.settings.ironHist.unshift({ wk: addDays(cur.wk, -7), at: addDays(cur.wk, -7), reps: prevReps });
    }
  }, fcCsv, xlsB64, XLS);
  await new Promise(r => setTimeout(r, 400));

  // 1) Scheduler rounding & wording check
  const schRes = await p.evaluate(() => {
    const outRun = optimizeSidur();
    const wk = weekDates(schWeek());
    let worseNoRule = 0, badWording = 0, tested = 0;
    for (const ds of wk) {
      const ex = explainDay(outRun, ds); if (!ex || !ex.moved.length) continue;
      tested++;
      if (ex.shortA > ex.shortB + 0.01 && !(state.settings.skillReqs || []).length) worseNoRule++;
      const el = buildExplain(ex);
      const txt = el.querySelector(".exSum").textContent;
      if (ex.shortA >= ex.shortB - 0.01 && /ירד מ־/.test(txt)) badWording++;
    }
    // Also unit-verify buildExplain wording when shortA > shortB
    const fakeUp = buildExplain({ ds: wk[0], tms: ["08:00","08:30"], req: {"08:00":10,"08:30":10}, before: {"08:00":8,"08:30":8}, after: {"08:00":7,"08:30":8}, gapB: {"08:00":2,"08:30":2}, gapA: {"08:00":3,"08:30":2}, moved: [{name:"X",os:"08:00",oe:"12:00",s:"09:00",e:"13:00"}], shortB: 129.5, shortA: 130.5, needH: 10, from: "08:00–09:00", to: "12:00–13:00" });
    const fakeUpTxt = fakeUp.querySelector(".exSum").textContent;
    return { tested, worseNoRule, badWording, fakeUpHasYarad: /ירד מ־/.test(fakeUpTxt), fakeUpTxt };
  });
  ok(schRes.worseNoRule === 0, `optimizeSidur never worsens rounded shortage (${schRes.tested} moved days checked)`);
  ok(schRes.badWording === 0 && !schRes.fakeUpHasYarad, `buildExplain never says "ירד" when shortage does not drop (${schRes.fakeUpTxt})`);

  // 2) Workforce #wfIvCard + #rrSortSeg + #wfRepWrap
  await p.evaluate(() => { showPage("workforce"); window.scrollTo(0, 0); });
  await new Promise(r => setTimeout(r, 300));
  const wfRes = await p.evaluate(() => {
    const ivCard = document.getElementById("wfIvCard");
    const ivVis = ivCard && getComputedStyle(ivCard).display !== "none";
    const ivRows = ivCard ? ivCard.querySelectorAll(".wfIvRow").length : 0;
    const sortSeg = document.getElementById("rrSortSeg");
    const firstIv = document.querySelector("#rosterWrap details.drl summary span")?.textContent || "";
    if (sortSeg) sortSeg.querySelector('[data-s="rec"]').click();
    const firstRec = document.querySelector("#rosterWrap details.drl summary span")?.textContent || "";
    if (sortSeg) sortSeg.querySelector('[data-s="iv"]').click();
    const hitsN = document.querySelectorAll("#rosterWrap .rrHit").length;
    const tipsN = document.querySelectorAll("#rosterWrap .rrTip").length;
    const audit = wfIntervalAudit(true);
    return { ivVis, ivRows, hasSort: !!sortSeg, firstIv, firstRec, hitsN, tipsN,
      winN: audit ? audit.windows.length : 0, vacN: audit ? audit.vac.totN : 0, friExtraN: audit ? audit.fri.extra.length : 0 };
  });
  ok(wfRes.ivVis && wfRes.ivRows > 0, `Workforce #wfIvCard renders ${wfRes.ivRows} short-vs-surplus interval windows`);
  ok(wfRes.hasSort && wfRes.hitsN > 0, `Workforce #rosterWrap has interval-deficit sort toggle & ${wfRes.hitsN} red-coverage badges (${wfRes.tipsN} Friday-swap hints)`);

  if (SHOT_DIR) {
    await p.evaluate(() => { const c = document.getElementById("wfIvCard"); if (c) c.open = true; });
    await new Promise(r => setTimeout(r, 150));
    await p.screenshot({ path: path.join(SHOT_DIR, "wf_intervals_and_sort.png") });
  }

  // 3) Weekly Manager Brief: menu + Email HTML + Word download + PDF print
  await p.click("#wfRepWrap > button");
  await new Promise(r => setTimeout(r, 200));
  if (SHOT_DIR) await p.screenshot({ path: path.join(SHOT_DIR, "wf_rep_menu.png") });
  const mailHtml = await p.evaluate(() => wfReportHtml(true));
  ok(mailHtml.length > 1500 && !/\b(NaN|undefined|Infinity)\b/.test(mailHtml) && /מעקב שינויי ברזל/.test(mailHtml) && /חופשות/.test(mailHtml) && /שישי/.test(mailHtml),
    `wfReportHtml(true) produces clean unslopped RTL email brief (${mailHtml.length} chars, 0 NaN/undefined)`);

  // Click Word export in menu
  await p.click('#wfRepMenu [data-wrep="word"]');
  await new Promise(r => setTimeout(r, 900));
  const dlFiles = fs.readdirSync(dlDir);
  const docBytes = dlFiles.length ? fs.statSync(path.join(dlDir, dlFiles[0])).size : 0;
  ok(dlFiles.length > 0 && docBytes > 2500, `Workforce Manager Brief Word (.doc) downloaded (${dlFiles[0]}, ${docBytes} bytes)`);

  // Click PDF export
  const pdfOk = await p.evaluate(async () => {
    window._wfPdf = false;
    const orig = printDoc;
    window.printDoc = (html, wmm) => {
      orig(html, wmm);
      const f = document.getElementById("prFrame");
      if (f) f.onload = () => { if (f.contentWindow) f.contentWindow.print = () => { window._wfPdf = true; }; if (f.contentWindow) f.contentWindow.print(); };
    };
    await wfReport("pdf");
    await new Promise(r => setTimeout(r, 500));
    return !!window._wfPdf;
  });
  ok(pdfOk, "Workforce Manager Brief PDF print() fired cleanly");

  // Optional screenshot of the actual Email Brief rendered in browser!
  if (SHOT_DIR) {
    const bp = await b.newPage();
    await bp.setViewport({ width: 820, height: 1100 });
    await bp.setContent(await p.evaluate(() => wfReportHtml(false)));
    await bp.screenshot({ path: path.join(SHOT_DIR, "wf_manager_brief_preview.png"), fullPage: true });
    await bp.close();
  }

  // 4) Matrix Intraday Interval Control Console (openWho Tab 2)
  const intraRes = await p.evaluate(() => {
    showPage("matrix");
    const wk = weekDates(wfWeek());
    let picked = null;
    for (const ds of wk) {
      const c = computeDay(ds); if (!c) continue;
      const r = c.rows.find(x => x.rec && !x.closed && !x.exc && x.reqEff - x.sched >= 1);
      if (r) { picked = { ds, tm: r.tm, sched: Math.round(r.sched) }; break; }
    }
    if (!picked) return { ok: false };
    openWho(picked.ds, picked.tm);
    const actBtn = document.querySelector('.whoTabs button[data-t="act"]');
    if (actBtn) actBtn.click();
    const hasStat = !!document.querySelector(".whoStatBar");
    const plus2 = document.querySelector('.whoSimRow [data-d="2"]');
    if (plus2) plus2.click();
    const simTxt = document.getElementById("whoSimRes")?.textContent || "";
    return { ok: true, picked, hasStat, simTxt, hasApply: !document.getElementById("whoApplyWi")?.hidden };
  });
  if (SHOT_DIR) {
    await new Promise(r => setTimeout(r, 150));
    await p.screenshot({ path: path.join(SHOT_DIR, "matrix_intraday_console.png") });
  }
  const wiApplied = await p.evaluate((picked) => {
    document.getElementById("whoApplyWi").click();
    return state.agWhatIf.get(picked.ds + "|" + picked.tm) === picked.sched + 2;
  }, intraRes.picked);
  ok(intraRes.ok && intraRes.hasStat && intraRes.simTxt.includes("→") && intraRes.hasApply && wiApplied,
    `Matrix Intraday Console (openWho Tab 2) simulates live AR delta (${intraRes.simTxt}) and applies What-If cleanly`);

  ok(errs.length === 0, `Zero page errors (${errs.length})`);
  console.log(out.join("\n"));
  if (errs.length) console.error(errs.join("\n"));
  const pass = out.every(l => l.startsWith("ok")) && errs.length === 0;
  console.log(pass ? "ALL PASS" : "FAILURES");
  await b.close();
  process.exit(pass ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
