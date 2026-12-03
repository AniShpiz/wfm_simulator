// Screenshots + design metrics beyond design-rules.js (sizes / weights per view, targets < 24px, numbers without
// tabular digits, inline styles), per page, HE + EN, data loaded. Usage: node tests/browser/design-shots.js <tag>
// → cook/stills/<tag>/*.png + metrics.json (git-ignored: the shots show real rep names).
const puppeteer = require("puppeteer-core");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../.."), OUT = path.join(ROOT, "cook", "stills", process.argv[2] || "now");
const APP = path.join(ROOT, "index.html").replace(/\\/g, "/");
const XLS = fs.readdirSync(ROOT).find(f => /\.xls$/i.test(f));
const FC = fs.readdirSync(ROOT).find(f => /^תחזית.*\.csv$/.test(f));
fs.mkdirSync(OUT, { recursive: true });

function metrics() {
  const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const cs = getComputedStyle(el); return cs.visibility !== "hidden" && cs.display !== "none"; };
  const page = document.querySelector(".page.active");
  const sizes = new Map(), weights = new Map(), colors = new Map(), bgs = new Set(), radii = new Set(), shadows = new Set();
  let small = [], numNoTab = 0, numTot = 0, emoji = 0, inl = 0;
  for (const el of page.querySelectorAll("*")) {
    if (!vis(el) || el.closest("svg,[hidden],.mpanel:not(.open)")) continue;
    const cs = getComputedStyle(el);
    if (el.getAttribute("style")) inl++;
    if (cs.backgroundColor !== "rgba(0, 0, 0, 0)") bgs.add(cs.backgroundColor);
    if (cs.borderRadius !== "0px") radii.add(cs.borderRadius);
    if (cs.boxShadow !== "none") shadows.add(cs.boxShadow);
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim();
    if (own) {
      sizes.set(cs.fontSize, (sizes.get(cs.fontSize) || 0) + 1);
      weights.set(cs.fontWeight, (weights.get(cs.fontWeight) || 0) + 1);
      colors.set(cs.color, (colors.get(cs.color) || 0) + 1);
      if (/^[\s\d.,:%+\-−–h׳]+$/.test(own) && /\d/.test(own)) { numTot++; if (!/tabular/.test(cs.fontVariantNumeric)) numNoTab++; }
      emoji += (own.match(/\p{Extended_Pictographic}/gu) || []).length;
    }
    if (el.matches("button,summary,[role=button],input[type=checkbox],select,a[href]") && !el.disabled) {
      const r = el.getBoundingClientRect(); if (r.width < 24 || r.height < 24) small.push((el.id ? "#" + el.id : el.className.toString().split(" ")[0] || el.tagName) + " " + Math.round(r.width) + "×" + Math.round(r.height));
    }
  }
  const btnFilled = [...page.querySelectorAll(".btn:not(.ghost):not(.sw)")].filter(vis).length;
  const btns = [...page.querySelectorAll("button")].filter(vis).length;
  const cards = [...page.querySelectorAll(".card")].filter(vis).length;
  const words = page.innerText.split(/\s+/).filter(Boolean).length;
  const top = m => [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => k + "×" + v);
  return { h: document.documentElement.scrollHeight, cards, btns, btnFilled, words, emoji, inl,
    sizes: top(sizes), weights: top(weights), colors: colors.size, bgs: bgs.size, radii: [...radii].length, shadows: shadows.size,
    numTot, numNoTab, smallN: small.length, small: [...new Set(small)].slice(0, 12) };
}

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--window-size=1440,900"] });
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + APP, { waitUntil: "load" });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
  const ing = (b64, hint) => p.evaluate(async (b64x, h) => {
    const bin = atob(b64x); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    try { ingestRows(await bytesToGrid(u.buffer), h); return true; } catch (e) { return e.message; }
  }, b64, hint);
  const pages = ["home","matrix","trends","workforce","scheduler","breaks","recruit","settings"];
  await p.evaluate(() => setLang("he"));
  for (const pg of pages) { await p.click("#tab-" + pg); await new Promise(r => setTimeout(r, 400)); await p.screenshot({ path: path.join(OUT, `empty-${pg}.png`) }); }
  console.log("fc", FC, await ing(fs.readFileSync(path.join(ROOT, FC)).toString("base64"), "forecast"));
  if (XLS) console.log("xls", await ing(fs.readFileSync(path.join(ROOT, XLS)).toString("base64"), "roster"));
  const res = {};
  for (const lang of ["he", "en"]) {
    await p.evaluate(l => setLang(l), lang);
    for (const pg of pages) {
      await p.click("#tab-" + pg); await new Promise(r => setTimeout(r, 600));
      if (lang === "he") { await p.screenshot({ path: path.join(OUT, `he-${pg}.png`) }); await p.screenshot({ path: path.join(OUT, `he-${pg}-full.png`), fullPage: true }); }
      res[lang + ":" + pg] = await p.evaluate(metrics);
    }
  }
  await p.setViewport({ width: 1024, height: 768 });
  await p.evaluate(() => setLang("he"));
  for (const pg of ["matrix", "workforce"]) { await p.click("#tab-" + pg); await new Promise(r => setTimeout(r, 500)); await p.screenshot({ path: path.join(OUT, `narrow-${pg}.png`) }); }
  fs.writeFileSync(path.join(OUT, "metrics.json"), JSON.stringify(res, null, 1));
  for (const [k, m] of Object.entries(res)) console.log(k, `h=${m.h} cards=${m.cards} btns=${m.btns} filled=${m.btnFilled} words=${m.words} emoji=${m.emoji} inlineStyle=${m.inl} sizes=${m.sizes.length}[${m.sizes.slice(0, 7).join(" ")}] weights=${m.weights.join(" ")} textColors=${m.colors} bgs=${m.bgs} radii=${m.radii} shadows=${m.shadows} nums=${m.numTot} noTab=${m.numNoTab} small<24=${m.smallN} ${m.small.slice(0, 6).join(", ")}`);
  console.log("errors", errs.slice(0, 3));
  await b.close();
})();
