// 📏 Rolling benchmark on a REAL history file — is a change better on EVERY kind of day, not only the one it targets?
// Cuts the file every 4 weeks (Sundays), forecasts the next 14 days from the rows before the cut, and scores each build:
// WAPE (Σ|F − A| ÷ ΣA) and bias (ΣF ÷ ΣA − 1) of the daily totals, split by kind of day (by the calendar of the first build):
// regular · holiday · the run-up (14 days before a holiday stretch) · the week after (7 days after one).
//   node tests/browser/rolling-bench.js <history file> <build.html> [other.html …]      RB_FROM=2024-01-07 RB_TO=2026-11-01 RB_STEP=28
//   RB_DUMP=holiday|runup|after|regular prints every day of that kind, per build
const puppeteer = require("puppeteer-core");
const path = require("path"), fs = require("fs");
const [FILE, ...APPS] = process.argv.slice(2);
if (!FILE || !APPS.length) { console.log("usage: node tests/browser/rolling-bench.js <history file> <build.html> [other.html …]"); process.exit(1); }
const BYTES = [...fs.readFileSync(FILE)], FROM = process.env.RB_FROM || "2024-01-07", TO = process.env.RB_TO || "2026-11-01", STEP = +(process.env.RB_STEP || 28);
const iso = t => new Date(t).toISOString().slice(0, 10), add = (ds, n) => iso(Date.parse(ds) + n * 864e5);
(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", protocolTimeout: 9e5 });
  const run = async (app, cut) => { const p = await b.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto("file:///" + path.resolve(app).replace(/\\/g, "/"), { waitUntil: "load" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
    const r = await p.evaluate(async (bytes, cut) => { const res = await bytesToGrid(new Uint8Array(bytes).buffer);
      if (cut) res.grid = res.grid.filter(row => { const d = (row || []).map(v => normDateAny(v)).find(Boolean); return !d || d < cut; });
      ingestSuccess(ingestRows(res, "forecast"), "forecast"); renderAll();
      if (!cut) { const A = {}; for (const [ds, d] of state.days) { let v = 0; for (const x of d.values()) v += x.volume || 0; A[ds] = v; } return { A, hol: Object.fromEntries(state.holidayDates) }; }
      const F = {}; for (let ds = cut, g = 0; g < 14; g++, ds = addDays(ds, 1)) { const m = forecastDay(ds); if (!m) continue; let v = 0; for (const x of m.values()) v += x.volume || 0; F[ds] = v; } return { F }; }, BYTES, cut);
    await p.close(); if (errs.length) throw new Error(app + ": " + errs[0]); return r; };
  const base = await run(APPS[0], null), A = base.A, hol = base.hol;
  // kind of day: holiday stretches (holiday days ≤ 8 apart), their run-up (14 days before) and the week after (7 days)
  const hd = Object.keys(hol).filter(d => hol[d] !== "vac").sort(), S = [];
  for (const d of hd) { const x = S[S.length - 1]; if (x && (Date.parse(d) - Date.parse(x.to)) / 864e5 <= 8) x.to = d; else S.push({ from: d, to: d }); }
  const kind = {}; for (const x of S) { for (let d = add(x.from, -14); d < x.from; d = add(d, 1)) kind[d] = kind[d] || "runup"; for (let d = add(x.to, 1); d <= add(x.to, 7); d = add(d, 1)) kind[d] = "after"; }
  for (const d in hol) kind[d] = "holiday";
  const K = ["regular", "holiday", "runup", "after", "all"], T = APPS.map(() => Object.fromEntries(K.map(k => [k, { e: 0, a: 0, f: 0, n: 0 }])));
  let cuts = 0;
  const CUTS = []; for (let c = FROM; c <= TO; c = add(c, STEP)) CUTS.push(c);
  const ONLY = process.env.RB_DUMP ? CUTS.filter(c => { for (let g = 0; g < 14; g++) if ((kind[add(c, g)] || "regular") === process.env.RB_DUMP) return true; return false; }) : CUTS; // dumping one kind: only the cuts that hold it
  const T0 = Date.now(), N = ONLY.length * APPS.length, mm = x => Math.floor(x / 60) + ":" + String(Math.round(x % 60)).padStart(2, "0"); let done = 0;
  const bar = () => { const s = (Date.now() - T0) / 1e3, k = Math.round(done / N * 30); // 📊 progress on stderr: [███░░░] runs · elapsed · left
    process.stderr.write(`\r[${"█".repeat(k)}${"░".repeat(30 - k)}] ${done}/${N} runs · ${mm(s)} · ~${mm(done ? s / done * (N - done) : 0)} left ` + (done === N ? "\n" : "")); };
  bar();
  for (const cut of ONLY) { const rs = []; for (const app of APPS) { rs.push(await run(app, cut)); done++; bar(); } cuts++;
    for (const ds of Object.keys(rs[0].F)) { const a = A[ds]; if (a == null) continue; const k = kind[ds] || "regular";
      if (process.env.RB_DUMP && k === process.env.RB_DUMP) console.log(`  ${cut} ${ds} ${hol[ds] || ""} actual ${Math.round(a)} · ` + rs.map((r, i) => `${path.basename(APPS[i]).replace(/.html$/, "")} ${r.F[ds] == null ? "—" : Math.round(r.F[ds]) + " (" + ((r.F[ds] / a - 1) * 100).toFixed(0) + "%)"}`).join(" · "));
      rs.forEach((r, i) => { const f = r.F[ds]; if (f == null) return; for (const kk of [k, "all"]) { const t = T[i][kk]; t.e += Math.abs(f - a); t.a += a; t.f += f; t.n++; } }); } }
  await b.close();
  console.log(`\n${path.basename(FILE)} · ${cuts} cuts every ${STEP} days (${FROM} … ${TO}) · the next 14 days · WAPE% (bias%) [days]`);
  console.log("kind".padEnd(9) + APPS.map(a => path.basename(a).replace(/\.html$/, "").padStart(22)).join(""));
  for (const k of K) console.log(k.padEnd(9) + T.map(t => { const x = t[k]; return x.a ? `${(x.e / x.a * 100).toFixed(2)} (${((x.f / x.a - 1) * 100).toFixed(1)}) [${x.n}]`.padStart(22) : "—".padStart(22); }).join(""));
})();
