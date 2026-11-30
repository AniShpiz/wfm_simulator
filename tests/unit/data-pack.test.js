// 💾 the compact save of the history file: pack → unpack = the same numbers (hourly files keep one row per hour) — shipped code
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { sandbox } = require("../extract.js");

const mk = days => sandbox(["daysPack", "daysUnpack", "addHalf", "pad"], [], { state: { days } });
const M = o => new Map(Object.entries(o));
const srt = x => x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map(k => [k, srt(x[k])])) : x;
const plain = days => srt(Object.fromEntries([...days].map(([ds, m]) => [ds, JSON.parse(JSON.stringify(Object.fromEntries(m)))])));

test("pack → unpack gives every half hour back, extras and missing fields included", () => {
  const h = { volume: 85.5, aht: 263, agents: 34, loginN: 6.97, loginG: 7.63, login: 6.97, _tb: 1, extras: { "אחוז מענה": 90.38, "ממוצע זמן המתנה": 148 } };
  const days = new Map([
    ["2026-11-22", M({ "08:00": h, "08:30": { ...h, extras: { ...h.extras } }, "09:00": { volume: 0, aht: 1, agents: 0 }, "09:30": { volume: 0, aht: 1, agents: 0 } })], // hourly
    ["2026-11-23", M({ "08:00": { volume: 12, aht: 300, agents: 3, answered: 10 }, "08:30": { volume: 14, aht: 290, agents: 3 } })] // half hours
  ]);
  const S = mk(days), p = JSON.parse(JSON.stringify(S.daysPack()));
  assert.deepStrictEqual(p.H, ["2026-11-22"], "the hourly day keeps one row per hour");
  assert.strictEqual(p.d["2026-11-22"].length, 2);
  const back = S.daysUnpack(p);
  for (const ds in back) for (const tm in back[ds]) if (back[ds][tm]._tb !== undefined) back[ds][tm].login = back[ds][tm].loginN; // applyTimeBase's job on load
  assert.deepStrictEqual(srt(back), plain(days));
  assert.notStrictEqual(back["2026-11-22"]["08:00"], back["2026-11-22"]["08:30"], "each half is its own record");
});

test("the compact save is far smaller than an object per half hour", () => {
  const days = new Map(); for (let d = 1; d <= 28; d++) { const m = new Map(); for (let hh = 8; hh < 19; hh++) { const r = { volume: 100 + d, aht: 280, agents: 20, loginN: 9.5, loginG: 10.2, login: 9.5, _tb: 1, answered: 90, extras: { "ממוצע משך שיחה כולל החזק": 300, "אחוז נענות תוך 30 שניות": 55.2 } };
    m.set(String(hh).padStart(2, "0") + ":00", r); m.set(String(hh).padStart(2, "0") + ":30", { ...r, extras: { ...r.extras } }); } days.set("2026-02-" + String(d).padStart(2, "0"), m); }
  const S = mk(days), old = JSON.stringify(Object.fromEntries([...days].map(([ds, m]) => [ds, Object.fromEntries(m)]))).length, now = JSON.stringify(S.daysPack()).length;
  assert.ok(now * 4 < old, `compact ${now} vs before ${old}`);
});
