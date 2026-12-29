// DESGIN.md rules 26–33 measured on the real page: every page, both languages, with data loaded.
//   contrast  — text vs its background ≥ 4.5:1 (≥ 3:1 for large / bold-large text); disabled controls exempt
//   size      — no text under 9px (the in-cell floor); body text ≥ 12px is reviewed by eye, not here
//   name      — every button / summary / [role=button] has a name (text, title or aria-label)
//   pointer   — every clickable shows the hand cursor
//   motion    — with prefers-reduced-motion: reduce, nothing animates for more than 0.1s
// Usage: node tests/browser/design-rules.js [--list]   (--list prints every offender, not only the counts)
const puppeteer = require("puppeteer-core");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../..");
const APP = path.join(ROOT, "index.html").replace(/\\/g, "/");
const XLS = fs.readdirSync(ROOT).find(f => /\.xls$/i.test(f));
const LIST = process.argv.includes("--list");

const fcCSV = (() => {
  const rows = ["תאריך,שעה,שיחות,אורך שיחה ממוצע"];
  for (const d of ["05/07/2026","06/07/2026","07/07/2026","08/07/2026","09/07/2026","10/07/2026"])
    for (let h = 8; h < 20; h++) for (const m of ["00","30"]) rows.push(`${d},${h}:${m},${40+(h%5)*7},295`);
  return rows.join("\n");
})();

function audit() {
  const lum = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126*v[0] + .7152*v[1] + .0722*v[2]; };
  const rgba = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const mix = (top, bot) => { const a = top[3]; return [0,1,2].map(i => top[i]*a + bot[i]*(1-a)).concat(1); };
  const bgOf = el => { // the first solid background up the tree; a gradient / image = unknown (skip)
    const stack = [], r0 = el.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (e !== el) { const r = e.getBoundingClientRect(); if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) continue; } // a label placed outside its box (above a bar) sits on what is behind it
      if (cs.backgroundImage !== "none" && !/^url/.test(cs.backgroundImage)) return null;
      const c = rgba(cs.backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; }
    }
    let b = [255,255,255,1]; for (let i = stack.length - 1; i >= 0; i--) b = mix(stack[i], b); return b;
  };
  const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const cs = getComputedStyle(el); return cs.visibility !== "hidden" && cs.display !== "none"; };
  const sig = el => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.classList.length ? "." + [...el.classList].slice(0, 2).join(".") : "");
  const page = document.querySelector(".page.active"), roots = [document.querySelector("header"), page].filter(Boolean);
  const out = { contrast: [], size: [], name: [], pointer: [] };
  const seen = new Set();
  for (const root of roots) for (const el of root.querySelectorAll("*")) {
    if (!vis(el) || el.closest("svg,[hidden],.mpanel:not(.open)")) continue;
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const cs = getComputedStyle(el);
    if (own) {
      const fs = parseFloat(cs.fontSize), txt = el.textContent.trim().slice(0, 40);
      if (fs < 9) out.size.push({ s: sig(el), v: fs.toFixed(1) + "px", t: txt });
      const dis = el.closest("button:disabled,input:disabled,select:disabled,.ironGated,[aria-disabled=true]")
        || (el.matches("label") && el.nextElementSibling && el.nextElementSibling.disabled); // the name of a control that can't be used
      let op = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) op *= +getComputedStyle(e).opacity;
      const fg = rgba(cs.color), bg = bgOf(el);
      if (!dis && fg && bg) {
        const f = mix([fg[0], fg[1], fg[2], fg[3] * op], bg), L1 = lum(f), L2 = lum(bg);
        const cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
        const big = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
        const hx = c => "#" + c.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, "0")).join("");
        if (cr < (big ? 3 : 4.5)) out.contrast.push({ s: sig(el), v: `${cr.toFixed(2)} ${hx(f)} on ${hx(bg)}`, t: txt });
      }
    }
    const lblTick = el.matches("label") && (el.querySelector("input[type=checkbox],input[type=radio]") || (el.control && /checkbox|radio/.test(el.control.type)));
    const clickable = el.matches("button,summary,a[href],select,[role=button],input[type=checkbox],input[type=radio]") || lblTick || typeof el.onclick === "function";
    if (clickable && !el.disabled) {
      const name = (el.textContent || "").trim() || el.getAttribute("title") || el.getAttribute("aria-label") || (el.labels && el.labels.length);
      if (el.matches("button,summary,[role=button]") && !name) out.name.push({ s: sig(el), v: "", t: el.outerHTML.slice(0, 60) });
      if (!/pointer|crosshair|grab|col-resize|text/.test(cs.cursor) && !el.matches("select,input")) out.pointer.push({ s: sig(el), v: cs.cursor, t: (el.textContent || "").trim().slice(0, 30) });
    }
    seen.add(el);
  }
  // rule 29: a value that can't be computed reads "—", never NaN / undefined / Infinity
  const bad = (page.innerText.match(/[^\n]{0,30}\b(NaN|undefined|Infinity)\b[^\n]{0,20}/g) || []);
  out.nan = bad.map(t => ({ s: page.id, v: "", t }));
  // rule 30: a KPI row holds ≤ 4 tiles; one filled (primary) button per card
  out.kpi = [...page.querySelectorAll(".kpis")].filter(vis).map(k => [...k.children].filter(c => c.matches(".kpi") && vis(c)).length)
    .filter(n => n > 4).map(n => ({ s: page.id + " .kpis", v: n + " tiles", t: "" }));
  out.primary = [...page.querySelectorAll(".card")].filter(vis).map(c => {
    const own = [...c.querySelectorAll(".btn:not(.ghost):not(.sw)")].filter(b => vis(b) && !b.disabled && b.closest(".card") === c);
    return own.length > 1 ? { s: sig(c), v: own.length + " filled", t: own.map(b => b.textContent.trim().slice(0, 18)).join(" | ") } : null;
  }).filter(Boolean);
  return out;
}

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--window-size=1440,900"] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + APP, { waitUntil: "load" });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "load" });
  const ing = (b64, text, hint) => p.evaluate(async (b64x, tx, h) => {
    let buf; if (tx != null) buf = new TextEncoder().encode(tx).buffer;
    else { const bin = atob(b64x); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); buf = u.buffer; }
    try { ingestRows(await bytesToGrid(buf), h); return true; } catch (e) { return e.message; }
  }, b64, text, hint);
  const pages = ["home","matrix","trends","workforce","scheduler","breaks","recruit","settings"];
  const tot = { contrast: new Map(), size: new Map(), name: new Map(), pointer: new Map(), nan: new Map(), kpi: new Map(), primary: new Map() };
  const pass = async (tag, langs) => { for (const lang of langs) {
    await p.evaluate(l => setLang(l), lang);
    for (const pg of pages) {
      await p.click("#tab-" + pg); await new Promise(r => setTimeout(r, 350));
      const r = await p.evaluate(audit);
      for (const k in r) for (const x of r[k]) { const key = x.s; const o = tot[k].get(key) || { n: 0, v: x.v, t: x.t, pg: new Set() }; o.n++; o.pg.add(tag + ":" + pg); tot[k].set(key, o); }
    }
  } };
  await pass("empty", ["he"]); // the first open: nothing loaded yet
  await ing(null, fcCSV, "forecast");
  if (XLS) await ing(fs.readFileSync(path.join(ROOT, XLS)).toString("base64"), null, "roster");
  await pass("data", ["he", "en"]);
  // Rule 43 — Additive hover: hovering an active toggle (.btn.ghost.sw.on) MUST preserve its navy border and add shadow (never downgrade to gray!)
  await p.click("#tab-matrix"); await new Promise(r => setTimeout(r, 250));
  const lensSel = "#page-matrix .lensBtn";
  await p.click(lensSel); await new Promise(r => setTimeout(r, 150));
  const restSt = await p.evaluate(s => { const el = document.querySelector(s), cs = el && getComputedStyle(el); return cs ? { on: el.classList.contains("on"), b: cs.borderTopColor } : null; }, lensSel);
  await p.hover(lensSel); await new Promise(r => setTimeout(r, 80));
  const hovSt = await p.evaluate(s => { const el = document.querySelector(s), cs = el && getComputedStyle(el); return cs ? { b: cs.borderTopColor, sh: cs.boxShadow } : null; }, lensSel);
  const hok = !!(restSt && restSt.on && hovSt && hovSt.b === restSt.b && hovSt.sh && hovSt.sh !== "none");
  // Rule 44 — All charts, graphs, bars & timelines MUST flow strictly Left-to-Right (LTR) even in Hebrew RTL
  await p.evaluate(() => setLang("he"));
  const ltrViol = [];
  for (const pg of ["trends", "workforce", "recruit", "breaks"]) {
    await p.click("#tab-" + pg); await new Promise(r => setTimeout(r, 250));
    if (pg === "workforce") await p.evaluate(() => { document.querySelectorAll("#page-workforce details").forEach(d => d.open = true); renderWorkforce(); });
    const bad = await p.evaluate((pageName) => {
      const issues = [];
      const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      document.querySelectorAll("svg, .ouWrap:not(.ouWeek), .ouWrap:not(.ouWeek) .ouCols, .goalBar .gbT, .kpibar, .brkBar, .brkCov, .brkScale, .brkSig, .whoBar, .alTr, .tbB, .lgErrT, .evFx").forEach(el => {
        if (!vis(el)) return;
        const d = getComputedStyle(el).direction;
        if (d !== "ltr") issues.push(`${pageName}:${el.tagName.toLowerCase()}.${el.className || el.id} dir=${d}`);
      });
      document.querySelectorAll(".ouWrap:not(.ouWeek) .ouCols").forEach(el => {
        if (!vis(el)) return;
        const cols = [...el.querySelectorAll(":scope > .rdyCol")];
        if (cols.length >= 2) {
          const x0 = cols[0].getBoundingClientRect().left, x1 = cols[cols.length - 1].getBoundingClientRect().left;
          if (!(x0 < x1)) issues.push(`${pageName}:.ouCols reversed (${Math.round(x0)} >= ${Math.round(x1)})`);
        }
      });
      document.querySelectorAll(".trTile svg, #wiChart svg, #coChart svg").forEach(svg => {
        if (!vis(svg)) return;
        if (!svg.querySelector(".xAxisArw")) issues.push(`${pageName}:missing xAxisArw on ${svg.parentElement.id || svg.parentElement.className}`);
      });
      return issues;
    }, pg);
    ltrViol.push(...bad);
  }
  const ltrok = ltrViol.length === 0;
  // motion: with reduced motion on, no running animation / transition lasts over 0.1s
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await p.click("#tab-home"); await new Promise(r => setTimeout(r, 200));
  const motion = await p.evaluate(() => { // a pulse that asks for a click, and a fold's transition
    const t = document.createElement("div"); t.id = "profBtn"; t.className = "pulse"; t.style.transition = "opacity .4s"; document.body.appendChild(t);
    const cs = getComputedStyle(t), sec = v => parseFloat(v) * (v.endsWith("ms") ? .001 : 1);
    const d = Math.max(sec(cs.animationDuration), sec(cs.transitionDuration)); t.remove(); return d; });

  let fail = 0;
  const show = (k, why) => {
    const m = tot[k]; const ok = m.size === 0; if (!ok) fail++;
    console.log(`${ok ? "ok" : "not ok"} - ${k}: ${why} (${m.size} kinds of element)`);
    if (!ok) [...m.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, LIST ? 999 : 12)
      .forEach(([s, o]) => console.log(`    ${s}  ${o.v}  ×${o.n}  [${[...o.pg].join(",")}]  "${o.t}"`));
  };
  show("contrast", "text ≥ 4.5:1 against its background");
  show("size", "no text under 9px");
  show("name", "every button has a name");
  show("pointer", "every clickable shows the hand");
  show("nan", "no NaN / undefined / Infinity on screen");
  show("kpi", "a KPI row holds at most 4 tiles");
  show("primary", "one filled (primary) button per card");
  const mok = motion <= .1; if (!mok) fail++;
  console.log(`${mok ? "ok" : "not ok"} - motion: reduced motion stills pulses and transitions (${motion}s)`);
  if (!hok) fail++;
  console.log(`${hok ? "ok" : "not ok"} - hover (Rule 43): active toggle keeps navy border + additive shadow on hover (${restSt && restSt.b} -> ${hovSt && hovSt.b})`);
  if (!ltrok) fail++;
  console.log(`${ltrok ? "ok" : "not ok"} - charts LTR (Rule 44): all charts, bars & time axes flow strictly left-to-right in HE RTL (${ltrViol.length} violations${ltrViol.length ? ": " + ltrViol.slice(0, 4).join(", ") : ""})`);
  const eok = !errs.length; if (!eok) fail++;
  console.log(`${eok ? "ok" : "not ok"} - no page errors ${errs.slice(0, 3).join(" | ")}`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
