// 📏 Holiday benchmark — how good is the forecast on holiday weeks (and the week after)? Not pass / fail: it prints a table.
// For every holiday stretch in a REAL history file (the app's own calendar: closed / eve / Chol HaMoed / Hanukkah …), the
// app gets only the rows dated before a cut and forecasts the stretch + the 7 days after it — as the planner saw it then.
// Cuts: a week ahead (the plan) and the day before. Error = Σ|F − A| ÷ ΣA on the daily totals. When the file has its own
// forecast column ("חיזוי נכנסות" / "forecast"), it is printed beside the app's as "file".
//   node tests/browser/holiday-bench.js <history file> [other.html …]   → this index.html vs any other builds (e.g. git main)
//   HB_APP=<the build to test, default this index.html> · HB_ONLY=<regex on the holiday names> · HB_LEADS=7,1 (days ahead of each cut) · HB_FROM=<yyyy-mm-dd>
const puppeteer = require("puppeteer-core");
const path = require("path"), fs = require("fs");
const ROOT = path.join(__dirname, "..", "..");
const FILE = process.argv[2], APPS = [process.env.HB_APP || path.join(ROOT, "index.html")].concat(process.argv.slice(3));
if (!FILE) { console.log("usage: node tests/browser/holiday-bench.js <history file> [other.html]"); process.exit(1); }
const BYTES = [...fs.readFileSync(FILE)], ONLY = process.env.HB_ONLY ? new RegExp(process.env.HB_ONLY) : null;
const LEADS = (process.env.HB_LEADS || "7,1").split(",").map(Number), FROM = process.env.HB_FROM || "";
const LBL = APPS.map((a, i) => i ? path.basename(a).replace(/\.html$/, "") : "this");
// the file's own forecast per day (CSV only): the column named like a forecast of incoming calls
const FILEFC = new Map(); if (/\.csv$/i.test(FILE)) { const L = fs.readFileSync(FILE, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/), H = L[0].split(",");
  const c = H.findIndex(h => /חיזוי נכנסות|^forecast/i.test(h.trim())), dc = H.findIndex(h => /תאריך|date/i.test(h));
  if (c >= 0 && dc >= 0) for (const ln of L.slice(1)) { const x = ln.split(","), m = (x[dc] || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) continue;
    const ds = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; FILEFC.set(ds, (FILEFC.get(ds) || 0) + (+x[c] || 0)); } }

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", protocolTimeout: 6e5 });
  const run = async (app, cut) => { const p = await b.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto("file:///" + path.resolve(app).replace(/\\/g, "/"), { waitUntil: "load" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
    const r = await p.evaluate(async (bytes, cut) => {
      // only the rows dated before the cut reach the app (every sheet) — the file as it looked then, models picked on it
      const res = await bytesToGrid(new Uint8Array(bytes).buffer), cutG = g => !cut ? g : g.filter(row => { const d = (row || []).map(v => normDateAny(v)).find(Boolean); return !d || d < cut; });
      if (res.grid) res.grid = cutG(res.grid); if (res.grids) res.grids = res.grids.map(s => Array.isArray(s) ? cutG(s) : { ...s, grid: cutG(s.grid || []) });
      ingestSuccess(ingestRows(res, "forecast"), "forecast"); renderAll();
      if (!cut) { const A = new Map(); for (const [ds, d] of state.days) { let v = 0; for (const x of d.values()) v += x.volume || 0; A.set(ds, v); }
        return { A: [...A], hol: [...state.holidayDates].map(([d, l]) => [d, l, holidayName(d)]), min: state.minDate, max: state.maxDate }; }
      const F = {}; for (let ds = cut, g = 0; g < 40; g++, ds = addDays(ds, 1)) { const m = forecastDay(ds); if (!m) continue; let v = 0; for (const x of m.values()) v += x.volume || 0; F[ds] = v; }
      const hf = {}; for (const k in state.holidayFactor) hf[k] = Math.round(state.holidayFactor[k] * 100) + "%" + (state.holidayFactorN && state.holidayFactorN[k] ? "·" + state.holidayFactorN[k] : "");
      return { F, hf }; }, BYTES, cut);
    await p.close(); if (errs.length) throw new Error(errs[0]); return r; };
  const base = await run(APPS[0], null), A = new Map(base.A), hol = new Map(base.hol.map(x => [x[0], x])), dayMs = 864e5;
  const iso = d => new Date(d).toISOString().slice(0, 10), add = (ds, n) => iso(Date.parse(ds) + n * dayMs);
  // stretches: holiday days ≤ 3 days apart join one stretch
  const hd = [...hol.keys()].filter(d => d >= base.min && d <= base.max).sort(), S = [];
  for (const d of hd) { const s = S[S.length - 1]; if (s && Date.parse(d) - Date.parse(s.to) <= 3 * dayMs) s.to = d; else S.push({ from: d, to: d }); }
  S.forEach(s => s.names = [...new Set(hd.filter(d => d >= s.from && d <= s.to).map(d => hol.get(d)[2]).filter(Boolean))].join(" · "));
  const usable = S.filter(s => Date.parse(s.from) - Date.parse(base.min) >= 42 * dayMs && add(s.to, 7) <= base.max && s.from >= FROM && (!ONLY || ONLY.test(s.names)));
  console.log(`${path.basename(FILE)}: ${base.min} … ${base.max} · holiday stretches ${S.length}, measured ${usable.length} · builds: ${LBL.join(", ")}${FILEFC.size ? " + the file's own forecast" : ""}`);
  const fmt = v => (v == null ? "—" : Math.round(v).toString()).padStart(6), pc = v => v == null ? "    —" : ((v > 0 ? "+" : "") + Math.round(v) + "%").padStart(5);
  const SUM = [], T0 = Date.now(), N = usable.length * LEADS.length * APPS.length; let done = 0;
  const mm = x => Math.floor(x / 60) + ":" + String(Math.round(x % 60)).padStart(2, "0");
  const bar = () => { const s = (Date.now() - T0) / 1e3, k = Math.round(done / N * 30); // 📊 progress on stderr: [███░░░] runs · elapsed · left
    process.stderr.write(`\r[${"█".repeat(k)}${"░".repeat(30 - k)}] ${done}/${N} runs · ${mm(s)} · ~${mm(done ? s / done * (N - done) : 0)} left ` + (done === N ? "\n" : "")); };
  bar();
  for (const s of usable) {
    console.log(`\n■ ${s.from} … ${s.to}  ${s.names}`);
    for (const lead of LEADS) { const cut = add(s.from, -lead), days = []; for (let d = cut; d <= add(s.to, 7); d = add(d, 1)) if (A.get(d) > 0 || hol.has(d)) days.push(d);
      const res = []; for (const app of APPS) { res.push(await run(app, cut)); done++; bar(); }
      const cols = res.map((r, i) => ({ n: LBL[i], F: r.F })).concat(FILEFC.size ? [{ n: "file", F: Object.fromEntries(days.map(d => [d, FILEFC.get(d)])) }] : []);
      console.log(`  cut ${cut} (${lead === 7 ? "a week ahead" : lead === 1 ? "the day before" : lead + " days ahead"})   factors: ${res.map((r, i) => LBL[i] + " " + JSON.stringify(r.hf)).join(" | ")}`);
      console.log("    date        d  level     actual" + cols.map(c => ("  " + c.n).padEnd(8) + "   err").join(""));
      const T = cols.map(() => ({ eh: 0, ah: 0, ea: 0, aa: 0, fh: 0, eb: 0, ab: 0 }));
      for (const d of days) { const a = A.get(d) || 0, h = hol.get(d), wd = "SMTWTFS"[new Date(d).getUTCDay()], inH = d >= s.from && d <= s.to;
        let row = `    ${d}  ${wd}  ${(h ? h[1] : inH ? "·" : d > s.to ? "after" : "before").padEnd(7)} ${fmt(a)}`;
        cols.forEach((c, i) => { const f = c.F[d]; row += `  ${fmt(f)} ${pc(f != null && a ? (f / a - 1) * 100 : null)}`;
          if (f != null && (a > 0 || f > 0) && d < s.from && d >= cut) { T[i].eb += Math.abs(f - a); T[i].ab += a; }
          if (f != null && (a > 0 || f > 0) && d >= s.from) { if (inH) { T[i].eh += Math.abs(f - a); T[i].ah += a; T[i].fh += f; } else if (d > s.to) { T[i].ea += Math.abs(f - a); T[i].aa += a; } } });
        console.log(row); }
      const e = (x, y) => y ? x / y * 100 : NaN;
      console.log("    error — holiday days: " + cols.map((c, i) => `${c.n} ${e(T[i].eh, T[i].ah).toFixed(1)}%`).join(" · ") + "   |   the week after: " + cols.map((c, i) => `${c.n} ${e(T[i].ea, T[i].aa).toFixed(1)}%`).join(" · "));
      SUM.push({ s, lead, cols: cols.map(c => c.n), T }); }
  }
  await b.close();
  console.log("\n=== summary (error % on the holiday days · the week after) ===");
  for (const lead of LEADS) { console.log(`cut ${lead} day(s) ahead:`); const tot = {};
    for (const x of SUM.filter(x => x.lead === lead)) { console.log(`  ${x.s.from}  ${x.s.names.slice(0, 40).padEnd(40)} ` + x.cols.map((n, i) => `${n} ${(x.T[i].eh / x.T[i].ah * 100 || 0).toFixed(1).padStart(5)} (bias ${((x.T[i].fh / x.T[i].ah - 1) * 100).toFixed(1)}) · ${(x.T[i].ea / x.T[i].aa * 100 || 0).toFixed(1).padStart(5)}`).join("   "));
      x.cols.forEach((n, i) => { const t = tot[n] = tot[n] || { eh: 0, ah: 0, ea: 0, aa: 0, fh: 0, eb: 0, ab: 0 }; for (const k in t) t[k] += x.T[i][k]; }); }
    console.log("  ALL" + "".padEnd(49) + Object.entries(tot).map(([n, t]) => `${n} ${(t.eh / t.ah * 100).toFixed(1).padStart(5)} (bias ${((t.fh / t.ah - 1) * 100).toFixed(1)}) · ${(t.ea / t.aa * 100).toFixed(1).padStart(5)} · before ${(t.eb / t.ab * 100).toFixed(1)}`).join("   ")); }
})();
