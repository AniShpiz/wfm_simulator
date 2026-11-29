// 📋 A pasted table → per-hour values (no-shows / unavailable time) — the shipped parseHourPaste via extract.js.
// The layouts a planner really copies out of Excel: hours down or across, with or without headers, dates or weekday
// names, half hours or hours, "12%" / "12" / "0.12" / "12,5", and a long list.
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { sandbox } = require("../extract.js");

const S = sandbox(["parseHourPaste"], []);
const scr = { dates: ["2026-07-05", "2026-07-06", "2026-07-07", "2026-07-08", "2026-07-09", "2026-07-10"], hours: ["08:00", "09:00", "10:00", "11:00"] };
const P = txt => S.parseHourPaste(txt, scr);
const at = (r, key, h) => (r.cells.find(c => (c.ds || c.di) === key && c.h === h) || {}).v;

test("hours down, weekday names across, percents — every week", () => {
  const r = P("\tראשון\tשני\tשלישי\n08:00\t12%\t10%\t9%\n09:00\t14%\t11%\t8%");
  assert.strictEqual(r.mode, "week"); assert.strictEqual(r.nd, 3); assert.strictEqual(r.nh, 2);
  assert.strictEqual(at(r, 0, "08:00"), 12); assert.strictEqual(at(r, 2, "09:00"), 8);
});

test("days down, hours across (turned), dates, shares 0.12 → 12%", () => {
  const r = P("\t08:00\t09:00\t10:00\n05/07/2026\t0.12\t0.14\t0.1\n06/07/2026\t0.2\t0.18\t0.15");
  assert.strictEqual(r.mode, "date"); assert.ok(r.frac);
  assert.strictEqual(at(r, "2026-07-05", "09:00"), 14); assert.strictEqual(at(r, "2026-07-06", "10:00"), 15);
});

test("half hours add up to their hour (the mean of the two halves); Hebrew letters as days", () => {
  const r = P("שעה\tא׳\tב׳\n08:00\t10\t20\n08:30\t14\t22\n09:00\t6\t4\n09:30\t8\t6");
  assert.ok(r.half); assert.strictEqual(r.mode, "week");
  assert.strictEqual(at(r, 0, "08:00"), 12); assert.strictEqual(at(r, 1, "08:00"), 21); assert.strictEqual(at(r, 1, "09:00"), 5);
});

test("a bare block of numbers fills the days and hours on screen, in order", () => {
  const r = P("12\t10\t9\n14\t11\t8\n7\t7\t7\n5\t5\t5");
  assert.strictEqual(r.mode, "screen"); assert.strictEqual(r.nd, 3); assert.strictEqual(r.nh, 4);
  assert.strictEqual(at(r, "2026-07-07", "08:00"), 9); assert.strictEqual(at(r, "2026-07-05", "11:00"), 5);
});

test("a bare block of 6 days × 10 hours is read the long side down (the hours)", () => {
  const row = d => Array.from({ length: 10 }, (_, i) => d * 10 + (i * 3) % 7).join("\t"); // not a run like 8 9 10… (that reads as a header of hours)
  const r = P([1, 2, 3, 4, 5].map(row).join("\n"));
  assert.strictEqual(r.nd, 5); assert.strictEqual(r.nh, 10);
  assert.strictEqual(at(r, "2026-07-06", "08:00"), 20); assert.strictEqual(at(r, "2026-07-06", "09:00"), 23);
});

test("hour ranges and decimal commas; ranges of whole hours stay hours", () => {
  const r = P("\tSun\tMon\n08:00-09:00\t12,5\t9\n09:00-10:00\t11\t7,5");
  assert.ok(!r.half); assert.strictEqual(at(r, 0, "08:00"), 12.5); assert.strictEqual(at(r, 1, "09:00"), 7.5);
});

test("a long list: date · hour · value (with a header)", () => {
  const r = P("תאריך\tשעה\tחוסרים\n05/07/2026\t08:00\t12%\n05/07/2026\t09:00\t15%\n06/07/2026\t08:00\t9%\n06/07/2026\t09:00\t8%");
  assert.strictEqual(r.mode, "date"); assert.strictEqual(at(r, "2026-07-05", "09:00"), 15); assert.strictEqual(at(r, "2026-07-06", "08:00"), 9);
});

test("what the window copies (date headers with the day's name) reads back the same", () => {
  const r = P("שעה\tראשון 05/07/2026\tשני 06/07/2026\n08:00\t12%\t\n09:00\t14%\t11%");
  assert.strictEqual(r.mode, "date"); assert.strictEqual(r.cells.length, 3, "an empty cell stays empty");
  assert.strictEqual(at(r, "2026-07-06", "09:00"), 11);
});

test("text that isn't a table says so", () => {
  assert.strictEqual(P("").err, "empty");
  assert.strictEqual(P("hello world\nnothing here").err, "nonum");
});
