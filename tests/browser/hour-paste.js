// ⏱ By the hour — no-shows + unavailable time, typed or pasted from Excel; the committed-hours update; a full browser.
// As a planner, I want to paste my hour-by-hour table from Excel, so that the forecast uses it without retyping.
// Given a forecast file, When I paste a weekday × hour table of unavailable time, Then those hours (only) get fewer
// effective reps in the matrix, Settings shows the level, copy → paste back is the same table, and ↶ restores.
// Plus: an updated committed-hours file replaces whole days (an emptied hour doesn't keep its old value); a save that
// doesn't fit leaves no older copy to come back.  Optional: LG_SHOTS=<folder>.
const puppeteer = require("puppeteer-core");
const path = require("path");
const APP = path.join(__dirname, "..", "..", "index.html").replace(/\\/g, "/");
const SHOTS = process.env.LG_SHOTS;
const fcCSV = (() => { const rows = ["תאריך,שעה,שיחות,אורך שיחה ממוצע"];
  for (const d of ["05/07/2026","06/07/2026","07/07/2026","08/07/2026","09/07/2026"]) for (let h = 8; h < 18; h++) for (const m of ["00","30"]) rows.push(`${d},${h}:${m},${60+(h%5)*9},300`); return rows.join("\n"); })();
const cm = (C, skip) => { const r = ["תאריך,שעה,סה״כ שעות"]; for (const d of ["05/07/2026","06/07/2026"]) for (let h = 8; h < 18; h++) r.push(`${d},${String(h).padStart(2, "0")}:00,${h === skip ? "" : C}`); return r.join("\n"); };

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", defaultViewport: { width: 1400, height: 950 } });
  const errs = [], out = [], ok = (c, m) => out.push((c ? "ok   " : "not ok ") + m);
  const p = await b.newPage(); p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + APP, { waitUntil: "load" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
  const load = (txt, hint) => p.evaluate(async (c, h) => { const st = ingestRows(await bytesToGrid(new TextEncoder().encode(c).buffer), h); ingestSuccess(st, h); return st.type; }, txt, hint);
  await p.evaluate(() => { setLang("en"); state.settings.shrinkage = 10; state.settings.absence = 5; });
  await load(fcCSV, "forecast");

  // ---- ☕ unavailable time: paste a weekday table into the open window ----
  let r = await p.evaluate(() => { const a = computeDay("2026-07-05").rows.find(x => x.tm === "10:00"), c = computeDay("2026-07-05").rows.find(x => x.tm === "14:00");
    openAbs("2026-07-05", "unav"); return { a: a.eff, c: c.eff, /* eff = the share of the reps that answers (no sidur here = no reps to count) */ tab: document.querySelector("#hrKind .active").dataset.k, rows: document.querySelectorAll("#absGrid tbody tr").length, flat: document.querySelector("#absGrid td.flat").textContent }; });
  const before = r;
  ok(r.tab === "unav" && r.rows === 10 && r.flat === "10%", `the unavailable-time tab: the opening hours, every empty hour = Settings' one % (${r.flat})`);
  r = await p.evaluate(() => { hrPaste("שעה\tראשון\tשני\n10:00\t30%\t30%\n11:00\t25%\t25%"); const d = computeDay("2026-07-05").rows;
    return { a: d.find(x => x.tm === "10:00").eff, c: d.find(x => x.tm === "14:00").eff, u: d.find(x => x.tm === "10:30").unav, note: document.getElementById("hrNote").textContent,
      tp: document.querySelectorAll("#absGrid td.tp").length, set: state.settings.shrinkage, user: state.settings.shrinkUser, inp: document.getElementById("setShrink").hidden, btn: document.getElementById("setUnavBtn").textContent }; });
  ok(r.u === 0.3 && r.tp === 4 && /Read 2 days × 2 hours · every week/.test(r.note), `a pasted weekday table = every week: 10:00–11:00 marked ↻ (${r.tp} cells) — "${r.note.slice(0, 60)}"`);
  ok(r.a < before.a && r.c === before.c, `only those hours answer with fewer of their reps: 10:00 ${before.a.toFixed(3)} → ${r.a.toFixed(3)} · 14:00 stays ${r.c.toFixed(3)}`);
  ok(r.user == null && r.set === 10 && !r.inp && /27\.5% · by hour/.test(r.btn), `Settings keeps your ${r.set}% for the hours the table leaves empty, and its link shows the table's level: "${r.btn}"`);
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, "hr-unav.png") });

  // ---- 📋 copy → paste back = the same table ----
  r = await p.evaluate(async () => { let txt = ""; navigator.clipboard.writeText = async x => { txt = x; }; document.getElementById("hrCopy").click(); await new Promise(r => setTimeout(r, 50));
    const P = parseHourPaste(txt, hrShown()); const v = P.cells.find(c => c.ds === "2026-07-06" && c.h === "11:00");
    return { head: txt.split("\n")[0], mode: P.mode, v: v && v.v, n: P.cells.length }; });
  ok(r.mode === "date" && r.v === 25 && r.n === 55, /* Friday closes at 13:00 */ `📋 copy = Excel's table ("${r.head.slice(0, 32)}…") and it pastes back the same: Monday 11:00 = ${r.v}%`);

  // ---- ↶ undo ----
  r = await p.evaluate(() => { hrPaste("8\n9"); /* a bare column = the first day on screen */ const mid = unavAt("2026-07-05", "08:00");
    document.getElementById("hrUndo").click(); return { mid, after: unavAt("2026-07-05", "08:00"), kept: unavAt("2026-07-05", "10:00") }; });
  ok(r.mid === 0.08 && r.after === null && r.kept === 0.3, `↶ puts back exactly what was there (08:00: ${r.mid} → ${r.after}; the weekly table stays)`);

  // ---- ⏱ no-shows by date, without the committed hours ----
  r = await p.evaluate(() => { document.querySelector('#hrKind [data-k="abs"]').click();
    hrPaste("\t12/07/2026\n09:00\t0.2\n09:30\t0.3"); const row = computeDay("2026-07-12").rows.find(x => x.tm === "09:00"); // a day ahead of the file
    return { abs: row.abs, note: document.getElementById("hrNote").textContent, off: !!document.querySelector("#absGrid .absOff") }; });
  ok(Math.abs(r.abs - 0.25) < 1e-9 && !r.off /* no "what is missing" block — the tabs are the same */ && /half hours → hours/.test(r.note) && /0\.12 = 12%/.test(r.note), `no-shows without the committed hours: a dated paste in shares, half hours → 09:00 = ${r.abs * 100}% — "${r.note.slice(0, 70)}"`);

  // ---- the committed-hours update: an hour emptied in the new file doesn't keep its old value ----
  await load(cm(40), null); await load(cm(50, 12), null);
  r = await p.evaluate(() => ({ h12: commitAt("2026-07-05", "12:00"), h10: commitAt("2026-07-05", "10:00") }));
  ok(r.h12 === null && r.h10 === 50, `an updated committed-hours file replaces whole days: 10:00 = ${r.h10}, the emptied 12:00 = ${r.h12} (was 40)`);

  // ---- a save that doesn't fit leaves no older copy to come back ----
  r = await p.evaluate(() => { localStorage.setItem("wfmSimSrc", JSON.stringify({ fc: "old.csv|1" })); SRC.fc = "old.csv|1"; const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === "wfmSimData") throw new DOMException("full", "QuotaExceededError"); return orig.call(this, k, v); };
    saveData(); Storage.prototype.setItem = orig; return { data: localStorage.getItem("wfmSimData"), src: JSON.parse(localStorage.getItem("wfmSimSrc")).fc }; });
  ok(r.data === null && r.src === undefined, "a save that doesn't fit removes the older copy, and the folder reads the file again next time (no stale data on the next open)");

  // ---- survives a reload ----
  await p.evaluate(() => saveState()); await p.reload({ waitUntil: "load" });
  r = await p.evaluate(() => ({ u: unavAt("2026-07-12", "10:00"), a: absAt("2026-07-05", "09:00") }));
  ok(r.u === 0.3, `after a reload the weekly table still holds (next Sunday 10:00 = ${r.u * 100}%)`);

  // ---- 📂 a FILE is the whole table (a paste adds; a file replaces) — the same way its folder reads it ----
  r = await p.evaluate(async () => { await hrFile(new File(["\tראשון\n09:00\t40%"], "זמן לא זמין.csv"), "unav");
    return { a: unavAt("2026-07-12", "09:00"), old: unavAt("2026-07-12", "10:00"), kind: FD_KINDS.includes("unav") }; });
  ok(r.a === 0.4 && r.old === null && r.kind, `a file is the whole weekly table: Sunday 09:00 = ${r.a * 100}%, the pasted 10:00 is gone · unavailable time has its own folder kind`);

  ok(!errs.length, "no page errors " + errs.slice(0, 2).join(" | "));
  console.log(out.join("\n")); const bad = out.filter(x => x.startsWith("not")).length; console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  await b.close(); process.exit(bad ? 1 : 0);
})();
