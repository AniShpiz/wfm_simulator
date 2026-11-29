// ⚙ Settings by the user's questions + 👥 "who should be on" (DESGIN 13, 16, 26, 29, 30).
// Given the week-27 workbook + a forecast, When the planner opens Settings / a shift manager clicks the reps in a cell,
// Then: a pick-one is a .seg that sets the setting and survives a reload; units sit at the number, not in the label;
// the reset is quiet; the who window ticks a whole team at once, finds a rep by name, and its gap line turns red only
// when the half hour drops under the target.
const puppeteer = require("puppeteer-core");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../..");
const APP = path.join(ROOT, "index.html").replace(/\\/g, "/");
const XLS = fs.readdirSync(ROOT).find(f => /\.xls$/i.test(f));
const fcCSV = (() => { const rows = ["תאריך,שעה,שיחות,אורך שיחה ממוצע"];
  for (const d of ["05/07/2026","06/07/2026","07/07/2026","08/07/2026","09/07/2026","10/07/2026"]) for (let h = 8; h < 20; h++) for (const m of ["00","30"]) rows.push(`${d},${h}:${m},${40+(h%5)*7},295`); return rows.join("\n"); })();
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log(`${c ? "ok  " : "not ok"} ${m}`); };

(async () => {
  if (!XLS) { console.log("skip — the week-27 workbook is not in the repo root"); return; }
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new" });
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + APP, { waitUntil: "load" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
  await p.evaluate(async (tx, b64) => { ingestRows(await bytesToGrid(new TextEncoder().encode(tx).buffer), "forecast");
    const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ingestRows(await bytesToGrid(u.buffer), "roster"); },
    fcCSV, fs.readFileSync(path.join(ROOT, XLS)).toString("base64"));

  // ⚙ Settings
  await p.click("#tab-settings"); await new Promise(r => setTimeout(r, 300));
  let s = await p.evaluate(() => ({ act: document.querySelector('.selSeg[data-sel="setPrimary"] .active').dataset.v, m: state.settings.primaryMetric,
    cards: document.querySelectorAll("#page-settings .setCol > .card").length,
    unitsInLabels: [...document.querySelectorAll("#page-settings .setCard .frow > label")].filter(l => /\(%\)|\((שעה|hour)\)/.test(l.textContent)).length,
    resetBorder: getComputedStyle(document.querySelector("#page-settings details.danger")).borderTopStyle }));
  ok(s.act === s.m && s.cards === 6, `the metric's .seg shows the setting (${s.act}) · 6 cards in 3 columns`);
  ok(s.unitsInLabels === 0, "no unit in a label — the % / hour sits at the number");
  ok(s.resetBorder === "none", "the reset is quiet (no red frame on a healthy page)");
  const other = s.act === "ar" ? "tsf" : "ar";
  await p.click(`.selSeg[data-sel="setPrimary"] button[data-v="${other}"]`);
  s = await p.evaluate(() => ({ m: state.settings.primaryMetric, sel: document.getElementById("setPrimary").value }));
  ok(s.m === other && s.sel === other, `one click on the .seg sets the metric (${s.m})`);
  await p.evaluate(() => saveState()); await p.reload({ waitUntil: "load" }); await p.click("#tab-settings");
  s = await p.evaluate(() => document.querySelector('.selSeg[data-sel="setPrimary"] .active').dataset.v);
  ok(s === other, `after a reload the .seg still shows it (${s})`);
  await p.click(`.selSeg[data-sel="setPrimary"] button[data-v="ar"]`); // back to the default for the rest

  // 👥 who should be on
  await p.evaluate(async (tx, b64) => { ingestRows(await bytesToGrid(new TextEncoder().encode(tx).buffer), "forecast");
    const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ingestRows(await bytesToGrid(u.buffer), "roster"); },
    fcCSV, fs.readFileSync(path.join(ROOT, XLS)).toString("base64"));
  await p.click("#tab-matrix"); await new Promise(r => setTimeout(r, 300));
  s = await p.evaluate(() => { openWho("2026-07-07", "10:00"); const g = document.querySelector(".whoGap");
    return { n: document.querySelectorAll(".whoRep").length, bars: document.querySelectorAll(".whoRep .whoBar b").length, gapHidden: g.hidden,
      find: !!document.querySelector(".whoFind"), sticky: getComputedStyle(document.getElementById("mMsg")).position }; });
  ok(s.n > 20 && s.bars === s.n, `${s.n} reps, each with the shift bar and this half hour marked`);
  ok(s.gapHidden && s.sticky === "sticky", "nothing ticked = no gap line (silence) · the top line is pinned");
  ok(s.find, "a long list has the name search");
  s = await p.evaluate(() => { const th = document.querySelector(".whoTH input"); th.checked = true; th.dispatchEvent(new Event("change"));
    const li = th.closest(".whoTeam"), reps = li.querySelectorAll(".whoRep input"), on = [...reps].filter(c => c.checked).length;
    const g = document.querySelector(".whoGap"); return { reps: reps.length, on, tm: li.querySelector(".whoTM").textContent, gap: g.textContent, bad: g.classList.contains("bad") }; });
  ok(s.on === s.reps && s.tm === "−" + s.reps, `the team tick ticks all ${s.reps} (${s.tm})`);
  ok(!/▼/.test(s.gap) === !s.bad, `red + ▼ only under the target: "${s.gap}"`);
  s = await p.evaluate(() => { const f = document.querySelector(".whoFind"), nm = document.querySelector(".whoRep .whoNm").textContent.slice(0, 3);
    f.value = nm; f.dispatchEvent(new Event("input")); const shown = [...document.querySelectorAll(".whoRep")].filter(l => !l.hidden);
    return { nm, shown: shown.length, all: shown.every(l => l.dataset.q.includes(nm.toLowerCase())) }; });
  ok(s.shown >= 1 && s.all, `typing "${s.nm}" leaves only the matching reps (${s.shown})`);
  s = await p.evaluate(() => { document.querySelectorAll(".whoTH input").forEach(th => { th.checked = true; th.dispatchEvent(new Event("change")); });
    const g = document.querySelector(".whoGap"); return { gap: g.textContent, bad: g.classList.contains("bad"), col: getComputedStyle(g).color }; });
  ok(s.bad && /^▼/.test(s.gap), `everyone missing → under the target: red with ▼ "${s.gap}"`);

  ok(!errs.length, "no page errors " + errs.slice(0, 2).join(" | "));
  await b.close(); console.log(fail ? `\n${fail} failed` : "\nall passed"); process.exit(fail ? 1 : 0);
})();
