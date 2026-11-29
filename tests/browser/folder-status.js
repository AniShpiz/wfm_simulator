// 📁 Folder status, HMI style: silent when every folder is fresh; a header chip ONLY when the user can act, with a sign and
// its color (⚠ amber = allow / no file yet · ✕ red = couldn't read), one click = the fix; the folders window gives each
// kind a status with its sign and "⟳ Check now". Folders are simulated (a handle with the File System Access shape).
// As a planner, I want my files read by themselves and told only when something needs me, so that I never wonder
// whether the numbers are from the newest file. Given folders chosen, When reading needs my OK, Then one chip says so
// and one click on it reads them; When all is read, Then nothing shows.
const puppeteer = require("puppeteer-core");
const path = require("path");
const APP = path.join(__dirname, "..", "..", "index.html").replace(/\\/g, "/");

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", defaultViewport: { width: 1400, height: 900 } });
  const errs = [], out = [], ok = (c, m) => out.push((c ? "ok   " : "not ok ") + m);
  const p = await b.newPage(); p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + APP, { waitUntil: "load" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
  await p.evaluate(() => { setLang("en");
    window.mkDir = (name, files, perm) => ({ name, kind: "directory", _perm: perm, async queryPermission() { return this._perm; }, async requestPermission() { this._perm = "granted"; return "granted"; },
      async *values() { for (const f of files) yield { kind: "file", name: f.name, getFile: async () => new File([f.body], f.name, { lastModified: f.lm }) }; } });
    window.CM = { name: "התחייבות_שעתית.csv", lm: Date.now() - 3600e3, body: "תאריך,שעה,סה״כ שעות\n05/07/2026,08:00,40\n05/07/2026,09:00,42" }; });
  const chip = () => p.evaluate(() => { const c = document.getElementById("fdChip"); return { hidden: c.hidden || getComputedStyle(c).display === "none", cls: c.className, txt: c.textContent, act: c.dataset.act }; });

  // nothing chosen: silence
  let r = await chip(); ok(r.hidden, "no folders chosen: no chip (silence)");

  // a folder that needs the user's OK (as after every reopening)
  await p.evaluate(async () => { FD.dirs.commit = mkDir("מאגר", [CM], "prompt"); await fdScan(); });
  r = await chip(); ok(!r.hidden && /warn/.test(r.cls) && /⚠/.test(r.txt) && /Allow reading/.test(r.txt) && r.act === "perm", `reading needs the OK: an amber ⚠ chip — "${r.txt}"`);
  await p.evaluate(async () => { document.getElementById("fdChip").click(); await new Promise(r => setTimeout(r, 300)); while (FD.busy) await new Promise(r => setTimeout(r, 50)); });
  r = await chip(); const c1 = await p.evaluate(() => commitAt("2026-07-05", "09:00"));
  ok(r.hidden && c1 === 42, `one click on it: allowed, the newest file read (09:00 = ${c1} committed hours), the chip gone by itself`);

  // a folder with no file of its kind + a file that couldn't be read: the worst one leads, red
  await p.evaluate(async () => { FD.dirs.sidur = mkDir("סידור", [], "granted"); await fdScan(); });
  r = await chip(); ok(!r.hidden && /warn/.test(r.cls) && /No .* file in its folder/.test(r.txt) && r.act === "guide", `a folder with no file of its kind: "${r.txt}"`);
  await p.evaluate(() => { FD.st.commit = { s: "err", x: { name: "bad.xlsx", path: "2026/bad.xlsx", lm: Date.now() } }; fdSync(); });
  r = await chip(); ok(/bad/.test(r.cls) && /✕ Couldn't read bad\.xlsx/.test(r.txt) && /\+1/.test(r.txt), `a file that couldn't be read leads, red with ✕: "${r.txt}"`);

  // the folders window: each kind with its sign, ⟳ Check now
  r = await p.evaluate(async () => { document.getElementById("fdChip").click(); await new Promise(r => setTimeout(r, 200));
    const st = k => (document.querySelector(`#fdRows [data-new="${k}"]`) || {}).textContent || ""; return { c: st("commit"), s: st("sidur"), check: !!document.getElementById("fdCheck") }; });
  ok(/^✕/.test(r.c) && /^—/.test(r.s) && r.check, `the folders window: ✕ "${r.c.slice(0, 40)}…" · — "${r.s}" · ⟳ Check now`);
  r = await p.evaluate(async () => { FD.dirs.sidur = mkDir("סידור", [], "granted"); delete FD.dirs.sidur; document.getElementById("fdCheck").click(); await new Promise(r => setTimeout(r, 500));
    const c = document.getElementById("fdChip"); return { hidden: c.hidden, st: (document.querySelector('#fdRows [data-new="commit"]') || {}).textContent }; });
  ok(r.hidden && /^✓/.test(r.st || ""), `⟳ Check now reads again: ✓ "${(r.st || "").slice(0, 46)}" — everything fresh, the chip gone`);

  ok(!errs.length, "no page errors " + errs.slice(0, 2).join(" | "));
  console.log(out.join("\n")); const bad = out.filter(x => x.startsWith("not")).length; console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  await b.close(); process.exit(bad ? 1 : 0);
})();
