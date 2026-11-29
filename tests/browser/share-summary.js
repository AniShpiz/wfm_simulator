// 📤 The monthly summary, simple and without duplicates.
// As a planner, I want to send the month's summary in one click, so that management reads where we stand without
// reading anything twice. Given a few months of history + the forecast, When I open the summary, Then the picture has
// the answer rate with its bar + 3 columns, the login said once, no sentence that restates a row, one primary button.
const puppeteer = require("puppeteer-core");
const path = require("path");
const APP = path.join(__dirname, "..", "..", "index.html").replace(/\\/g, "/");
const rows = ["תאריך,שעה,נכנסות,נענות,ממוצע משך שיחה,שעות שיבוץ,לוגין נטו VOICE"], d0 = new Date(2026, 6, 5);
for (let i = 0; i < 120; i++) { const d = new Date(d0.getTime() + i * 864e5); if (d.getDay() > 4) continue;
  const ds = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  for (let h = 8; h < 18; h++) for (const m of ["00", "30"]) { const v = 120 + (h % 5) * 15, a = Math.round(v * 0.86); rows.push(`${ds},${h}:${m},${v},${a},300,22,9.5`); } }

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new" });
  const errs = [], out = [], ok = (c, m) => out.push((c ? "ok   " : "not ok ") + m);
  const p = await b.newPage(); p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + APP, { waitUntil: "load" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
  const r = await p.evaluate(async txt => { setLang("en"); ingestSuccess(ingestRows(await bytesToGrid(new TextEncoder().encode(txt).buffer), "forecast"), "forecast"); renderAll();
    document.getElementById("tab-trends").click(); openShare(); const o = shareOpts(), M = shareMonths(o), txtOut = shareText(M, shareInsights(M), o), P = document.getElementById("shPanel");
    return { cols: shareMets(o).map(m => m.l()), ins: shareInsights(M), sub: shareSub(), txt: txtOut, core: document.getElementById("mCore").textContent,
      filled: [...P.querySelectorAll(".btn:not(.ghost)")].filter(x => !x.hidden).length, btns: [...P.querySelectorAll(".toolbar .btn")].map(x => x.id), insSw: !!P.querySelector("#shIns") }; }, rows.join("\n"));
  ok(r.cols.join() === "Occupancy,Productivity (calls / hour),Calls" && !r.cols.some(c => /net|gross/i.test(c)), `the answer rate + 3 columns, none repeating the login: ${r.cols.join(" · ")}`);
  ok((r.sub.match(/net login|gross login/g) || []).length === 1 && !/ – /.test(r.sub), `the login said once, under the title — no month range the rows already show: "${r.sub}"`);
  ok(!r.ins.length && !r.insSw && !/vs |below the target|reached the target/i.test(r.txt), "no sentence that restates a row (and no switch to turn them off)");
  ok(r.filled === 1 && r.btns.join() === "shCopyImg,shCopyTxt" && !r.core, `one primary action (${r.btns.join(" · ")}), no intro line`);
  ok(!errs.length, "no page errors " + errs.slice(0, 2).join(" | "));
  console.log(out.join("\n")); const bad = out.filter(x => x.startsWith("not")).length; console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  await b.close(); process.exit(bad ? 1 : 0);
})();
