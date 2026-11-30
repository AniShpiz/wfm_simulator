// ⏱ What the user GIVES for no-shows (NOSHOWS_INPUT_SPEC.md) — a full browser, the clock set to Sunday 05-Jul-2026 09:00.
// As a planner, I want to see that no-shows are the gap between the committed hours and the login, load the committed
// hours where the window says they are missing, and paste the no-shows of the last days the files don't hold yet,
// so that the model learns from the newest real value.
// Given a history file with login to Thu 02-Jul and no committed hours, When I open ⏱ No-shows by hour, Then one line
// says what is missing, ONE filled button loads the committed hours, and the ladder shows every day as "?". When I paste
// past days, Then they are measured "✎ yours", the model learns from them (on with 3 days), a day ahead stays my own
// number, ↶ takes it back. When the committed hours arrive, Then the files win over a pasted day, the ladder fills
// (committed vs login, hours, sums) and a paste of a measured day is refused in plain words. Plus: Settings' 🤖 list
// says the model PER HORIZON when the horizons differ. EN + HE.  Optional: LG_SHOTS=<folder>.
const puppeteer = require("puppeteer-core");
const path = require("path");
const APP = path.join(__dirname, "..", "..", "index.html").replace(/\\/g, "/");
const SHOTS = process.env.LG_SHOTS;
const d0 = new Date(2026, 5, 7); // Sundays from 07-Jun-2026 → the file ends Thursday 02-Jul-2026 (4 weeks)
const dmy = d => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
const days = []; for (let w = 0; w < 4; w++) for (let d = 0; d < 5; d++) days.push(new Date(d0.getTime() + (w * 7 + d) * 864e5));
const COMMIT = 40, ABS = 0.15; // 40 committed hours every hour, 15% don't reach login
const fcCsv = () => { const r = ["תאריך,שעה,נכנסות,נענות,ממוצע משך שיחה,לוגין נטו VOICE"];
  for (const dt of days) for (let h = 8; h < 18; h++) for (const m of ["00", "30"]) r.push([dmy(dt), `${h}:${m}`, 120, 105, 300, (COMMIT * (1 - ABS) / 2).toFixed(2)].join(","));
  return r.join("\n"); };
const cmCsv = () => { const r = ["תאריך,שעה,סה״כ שעות"]; for (const dt of days) for (let h = 8; h < 18; h++) r.push([dmy(dt), String(h).padStart(2, "0") + ":00", COMMIT].join(",")); return r.join("\n"); };

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", defaultViewport: { width: 1400, height: 950 } });
  const errs = [], out = [], ok = (c, m) => out.push((c ? "ok   " : "not ok ") + m);
  const p = await b.newPage(); p.on("pageerror", e => errs.push(e.message));
  await p.evaluateOnNewDocument(() => { window.__now = new Date(2026, 6, 5, 9, 0).getTime(); const D = Date;
    class FD extends D { constructor(...a) { super(...(a.length ? a : [window.__now])); } static now() { return window.__now; } } window.Date = FD; });
  await p.goto("file:///" + APP, { waitUntil: "load" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
  const load = (txt, name, hint) => p.evaluate(async (c, n, h) => { const f = new File([c], n, { type: "text/csv" }); const st = ingestRows(await bytesToGrid(await f.arrayBuffer()), h); ingestSuccess(st, h); return st.type; }, txt, name, hint);
  await p.evaluate(() => { setLang("en"); state.settings.autoHolidays = false; state.settings.absence = 9; });
  await load(fcCsv(), "history.csv", "forecast");

  // ---- ① no committed hours: say what is missing, one filled button, the ladder all "?" ----
  let r = await p.evaluate(() => { openAbs("2026-06-28", "abs"); const q = x => document.querySelector(x);
    return { why: absWhy(), txt: q("#mCore").textContent, fill: [...document.querySelectorAll("#absPanel .btn.navy")].map(x => x.textContent), miss: document.querySelectorAll("#absGrid .alMiss").length,
      ex: !!q("#absGrid #absEx"), file: q("#hrFileBtn").textContent, cm: q("#absCmBtn").hidden, ph: q("#hrPaste").placeholder }; });
  ok(r.why === "commit" && /committed hours/.test(r.txt) && r.fill.length === 1 && /Load committed hours/.test(r.fill[0]) && r.ex,
    `no committed hours: one line says what is missing ("${r.txt.slice(0, 60)}…") and ONE filled button loads them (${r.fill.join(" | ")}) + an example`);
  ok(r.miss === 1 /* one row for the week: "340h reached net login — out of ? committed hours" */ && /No-shows from a file/.test(r.file) && r.cm && /past days teach the model/.test(r.ph),
    `the ladder shows the ${r.miss} days as "?" · two inputs, two names: "${r.file}" + the paste line says what a past day does`);
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, "ns-missing.png") });

  // ---- ② paste past days (the newest real values) + a day ahead ----
  r = await p.evaluate(() => { const before = absOn();
    hrPaste("\t30/06/2026\t01/07/2026\n09:00\t20%\t22%\n10:00\t18%\t20%"); const two = { on: absOn(), n: absHist().size };
    hrPaste("\t02/07/2026\t03/07/2026\t07/07/2026\n09:00\t25%\t30%\t11%"); // 02 = in the file (no committed hours), 03 = after the file, 07 = ahead
    const S = state.settings, h = absHist().get("2026-07-03");
    return { before, two, on: absOn(), obs: Object.keys(S.absObs || {}).sort(), ed: Object.keys(S.absEdit || {}), a3: absAt("2026-07-03", "09:00"), a7: absAt("2026-07-07", "09:00"),
      obsDay: h && h.obs, note: document.getElementById("hrNote").textContent, mine: [...document.querySelectorAll("#absGrid td.act")].filter(td => /✎/.test(td.textContent)).length }; });
  ok(!r.before && !r.two.on && r.two.n === 2 && r.on, `pasted past days teach the model: 2 days = not yet enough, the 3rd (and 4th) day → the model is on (${r.obs.length} pasted hours)`);
  ok(r.obs.includes("2026-07-03|09:00") && r.obs.includes("2026-06-30|09:00") && r.ed.join() === "2026-07-07|09:00" && Math.abs(r.a3 - 0.3) < 1e-9 && Math.abs(r.a7 - 0.11) < 1e-9 && r.obsDay,
    `a day up to yesterday = measured (03-Jul reads ${r.a3 * 100}%), a day ahead = your own number (07-Jul ${r.a7 * 100}%)`);
  ok(/teach the model/.test(r.note) && /↶/.test(r.note), `the line after a paste says what it did: "${r.note.slice(0, 110)}"`);

  // ---- ③ ↶ takes the pasted past days back ----
  r = await p.evaluate(() => { document.getElementById("hrUndo").click(); return { obs: Object.keys(state.settings.absObs || {}).length, a7: absAt("2026-07-07", "09:00") }; });
  ok(r.obs === 4 && r.a7 === null, `↶ puts back exactly the paste before: ${r.obs} pasted hours (the first paste), 07-Jul no own number`);

  // ---- ④ the committed hours arrive: the files win, the ladder fills ----
  await load(cmCsv(), "committed hours.csv", null);
  r = await p.evaluate(() => { openAbs("2026-06-28", "abs"); const q = x => document.querySelector(x);
    const rows = [...document.querySelectorAll("#absGrid .alRow")].map(x => x.querySelector(".alN").textContent);
    return { why: absWhy(), a30: absAt("2026-06-30", "09:00"), obs30: !!(absHist().get("2026-06-30") || {}).obs, rows, txt: q("#mCore").textContent, fill: document.querySelectorAll("#absPanel .btn.navy").length,
      cm: q("#absCmBtn").hidden, keys: q("#absGrid .alKey").textContent }; });
  ok(r.why === "ok" && Math.abs(r.a30 - 0.15) < 1e-6 && !r.obs30, `the files win over a pasted day: 30-Jun 09:00 = the measured ${(r.a30 * 100).toFixed(1)}% (pasted 20%)`);
  ok(r.rows.length === 6 && r.rows.slice(0, 5).every(x => /340h of 400h · 15%/.test(x)) && /no committed hours/.test(r.rows[5]) /* the file has no Friday */ && /didn't reach login = no-shows/.test(r.keys) && /net login/.test(r.keys),
    `the ladder: each day committed vs login in hours (sums) — "${r.rows[0]}" · key "${r.keys.trim().replace(/\s+/g, " ")}"`);
  ok(/No-shows = the committed hours that didn't reach login/.test(r.txt) && r.fill === 0 && !r.cm, `healthy: no filled button, the window says what no-shows ARE; the committed hours keep their own link`);
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, "ns-ok.png") });

  // ---- ⑤ a paste of a measured day is refused in plain words ----
  r = await p.evaluate(() => { hrPaste("\t30/06/2026\n09:00\t50%"); return { note: document.getElementById("hrNote").textContent, a: absAt("2026-06-30", "09:00") }; });
  ok(/measured from your files/.test(r.note) && Math.abs(r.a - 0.15) < 1e-6, `a measured day can't be pasted over: "${r.note}"`);

  // ---- ⑥ the window's words in Hebrew ----
  r = await p.evaluate(() => { setLang("he"); openAbs("2026-06-28", "abs"); return { txt: document.getElementById("mCore").textContent, key: document.querySelector("#absGrid .alKey").textContent, file: document.getElementById("hrFileBtn").textContent }; });
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, "ns-he.png") });
  ok(/חוסרים = שעות ההתחייבות שלא הגיעו ללוגין/.test(r.txt) && /לא הגיעו ללוגין = חוסרים/.test(r.key) && /חוסרים מקובץ/.test(r.file), `Hebrew: "${r.txt.slice(0, 45)}…" · "${r.file}"`);
  await p.evaluate(() => { document.getElementById("modalBg").classList.remove("show"); setLang("en"); });

  // ---- ⑦ Settings: the 🤖 list says the model per horizon when they differ ----
  r = await p.evaluate(() => { state._modelAuto = state._modelAuto || {}; const A = state._modelAuto.volume || {};
    state._modelAuto.volume = { ...A, mid: "wavg4", by: ["wavg4", "ensemble5", "prophet"] }; delete (state.settings.modelUser || {}).modelVolume; populateModelSelects();
    const sel = document.getElementById("setModelVol"), hz = sel.parentNode.querySelector(".mdlHz"), res = { opt: sel.options[0].textContent, hz: hz.textContent, vis: !hz.hidden };
    state._modelAuto.volume = { ...A, mid: "wavg4", by: ["wavg4", "wavg4", "wavg4"] }; populateModelSelects(); res.one = sel.parentNode.querySelector(".mdlHz").hidden; return res; });
  ok(/by how far ahead/.test(r.opt) && r.vis && /Week 1: .*weeks 2–4: .*weeks 6–13: /.test(r.hz) && r.one, `Settings: "${r.opt}" + "${r.hz.slice(0, 90)}…" · one model everywhere → no line`);

  ok(!errs.length, "no page errors " + errs.slice(0, 2).join(" | "));
  console.log(out.join("\n")); const bad = out.filter(x => x.startsWith("not")).length; console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  await b.close(); process.exit(bad ? 1 : 0);
})();
