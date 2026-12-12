// Headless-browser integration test for WFM_CONNECTORS across forecast, courses, constraints, custom adapter & UI modal.
const puppeteer = require("puppeteer-core");
const path = require("path");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "../..");
const APP = path.join(ROOT, "index.html").replace(/\\/g, "/");

(async () => {
  const b = await puppeteer.launch({
    executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: "new",
    args: ["--window-size=1440,900"]
  });
  const p = await b.newPage();
  const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + APP, { waitUntil: "load" });
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await p.reload({ waitUntil: "load" });

  // 1. Silence when unconfigured: #apiChip must stay hidden
  const chipHidden = await p.evaluate(() => document.getElementById("apiChip").hidden);
  assert.equal(chipHidden, true, "#apiChip must be hidden when no connector is failing");

  // 2. Programmatic ingestion of forecast JSON via WFM_CONNECTORS.ingest
  const fcRes = await p.evaluate(async () => {
    const rows = [];
    for (const d of ["2026-07-05","2026-07-06","2026-07-07","2026-07-08","2026-07-09","2026-07-10"])
      for (let h = 8; h < 18; h++) for (const m of ["00","30"])
        rows.push({ dt: d, tm: `${String(h).padStart(2,"0")}:${m}`, offered: 42 + (h % 4) * 5, handleSec: 295 });
    return await window.WFM_CONNECTORS.ingest("fc", { data: { items: rows } }, {
      cfg: { dataPath: "data.items", fieldMap: { dt: "date", tm: "interval", offered: "volume", handleSec: "aht" } }
    });
  });
  assert.equal(fcRes.ok, true);
  const daysLoaded = await p.evaluate(() => state.days.size);
  assert.equal(daysLoaded, 6, "6 forecast days ingested via API");

  // 3. Custom adapter registration + sync for training courses
  const crsRes = await p.evaluate(async () => {
    window.WFM_CONNECTORS.registerAdapter("mock-hr", async () => ([
      { name: "API Cohort Aug", site: "רחובות", start: "2026-08-02", duration: 12, req: 15, yield: 85 }
    ]));
    window.WFM_CONNECTORS.configure("courses", { adapter: "mock-hr", url: "mock://courses", token: "secret-123" });
    const out = await window.WFM_CONNECTORS.sync("courses", { silent: true });
    return {
      out,
      cohorts: state.cohorts.length,
      inTeamExport: !!teamBuild().settings.apiConnectors,
      inSession: sessionStorage.getItem("wfmSimApiSecrets") || ""
    };
  });
  assert.equal(crsRes.out.ok, true);
  assert.equal(crsRes.cohorts, 1, "course ingested through custom adapter");
  assert.equal(crsRes.inTeamExport, false, "apiConnectors must never travel in teamBuild()");
  assert.ok(crsRes.inSession.includes("secret-123"), "token stored in sessionStorage");

  // 4. API UI is consolidated strictly in Settings (zero scattered triggers on Home/Recruitment/Scheduler)
  const scattered = await p.evaluate(() => document.querySelectorAll("#page-home [data-api-open], #page-recruit [data-api-open], #page-scheduler [data-api-open]").length);
  assert.equal(scattered, 0, "API buttons must be consolidated in Settings, not scattered across Home/Recruitment/Scheduler");
  await p.evaluate(() => showPage("settings"));
  await p.click('#setApiBtn');
  await new Promise(r => setTimeout(r, 150));
  const modalInfo = await p.evaluate(() => ({
    open: document.getElementById("modalBg").classList.contains("show"),
    panelVis: !document.getElementById("apiPanel").hidden,
    cards: document.querySelectorAll("#apiList .apiCard").length
  }));
  assert.deepEqual(modalInfo, { open: true, panelVis: true, cards: 7 });

  // 5. Failing adapter surfaces #apiChip loudly (Rule 7)
  const errChip = await p.evaluate(async () => {
    window.WFM_CONNECTORS.registerAdapter("fail-mock", async () => { throw new Error("503 Unavailable"); });
    window.WFM_CONNECTORS.configure("cons", { adapter: "fail-mock", url: "mock://fail" });
    try { await window.WFM_CONNECTORS.sync("cons", { silent: true }); } catch (_) {}
    const ch = document.getElementById("apiChip");
    return { hidden: ch.hidden, txt: ch.textContent };
  });
  assert.equal(errChip.hidden, false, "#apiChip must surface when a configured connector fails");
  assert.ok(errChip.txt.includes("🔌"));

  assert.equal(errs.length, 0, "Zero page errors: " + errs.join("; "));
  console.log("PASS - api-connectors (ingest fc JSON+fieldMap, custom adapter courses, secret isolation, 7-channel modal, error chip)");
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
