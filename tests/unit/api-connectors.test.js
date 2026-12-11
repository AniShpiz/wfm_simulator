// Unit tests for WFM_CONNECTORS payload normalization, schema coverage, secret isolation, and storage reset hygiene.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { sandbox } = require("../extract");

const html = fs.readFileSync(path.join(__dirname, "../../index.html"), "utf8");
const ctx = sandbox(
  ["apiExtractPath", "apiApplyFieldMap", "apiRowsToCsv", "apiNormalizePayload"],
  ["API_KINDS", "API_SCHEMAS", "TEAM_SKIP"]
);

test("api-connectors: all 7 data input channels have canonical schemas and examples", () => {
  assert.deepEqual([...ctx.API_KINDS], ["fc", "sidur", "commit", "unav", "cons", "courses", "fri"]);
  for (const k of ctx.API_KINDS) {
    const s = ctx.API_SCHEMAS[k];
    assert.ok(s && s.format && s.description && Array.isArray(s.example) && s.example.length > 0, `schema missing for ${k}`);
  }
});

test("apiExtractPath: extracts nested dot-notation paths safely", () => {
  const payload = { meta: { ok: true }, data: { items: [{ a: 1 }, { a: 2 }] } };
  assert.equal(ctx.apiExtractPath(payload, "data.items").length, 2);
  assert.equal(ctx.apiExtractPath(payload, ""), payload);
  assert.equal(ctx.apiExtractPath(payload, "data.missing.deep"), null);
});

test("apiApplyFieldMap: remaps external vendor keys without mutating source objects", () => {
  const src = [{ offered: 55, intervalStart: "08:00", aht: 300 }];
  const out = ctx.apiApplyFieldMap(src, { offered: "volume", intervalStart: "interval" });
  assert.deepEqual(out[0], { volume: 55, interval: "08:00", aht: 300 });
  assert.equal(src[0].offered, 55, "original object must remain unmutated");
});

test("apiNormalizePayload: handles nested JSON, fieldMap, JSON string, CSV text, and binary ArrayBuffer", () => {
  const nested = { result: { rows: [{ dt: "2026-07-05", tm: "08:00", calls: 40, sec: 295 }] } };
  const r1 = ctx.apiNormalizePayload(nested, { dataPath: "result.rows", fieldMap: { dt: "date", tm: "interval", calls: "volume", sec: "aht" } });
  assert.equal(r1.mode, "rows");
  assert.equal(r1.rows.length, 1);
  assert.ok(r1.csv.includes("date,interval,volume,aht") || r1.csv.includes("volume"));

  const r2 = ctx.apiNormalizePayload(JSON.stringify([{ date: "2026-07-05", volume: 30 }]));
  assert.equal(r2.mode, "rows");
  assert.equal(r2.rows[0].volume, 30);

  const r3 = ctx.apiNormalizePayload("date,interval,volume,aht\n2026-07-05,08:00,40,295");
  assert.equal(r3.mode, "text");

  const r4 = ctx.apiNormalizePayload(new Uint8Array([80, 75, 3, 4]).buffer);
  assert.equal(r4.mode, "binary");
  assert.equal(r4.bytes.byteLength, 4);
});

test("apiRowsToCsv: escapes commas and quotes cleanly (RFC-4180)", () => {
  const csv = ctx.apiRowsToCsv([{ name: 'Team "A", North', count: 12 }]);
  assert.equal(csv, 'name,count\n"Team ""A"", North",12');
});

test("security & storage hygiene: apiConnectors excluded from team export and reset clears all 6 PERSIST keys + secrets", () => {
  assert.ok(ctx.TEAM_SKIP.test("apiConnectors"), "apiConnectors must be excluded from wfm-config.js team exports");
  const resetMatch = html.match(/getElementById\("confirmYes"\)\.addEventListener\("click",\(\)=>\{([\s\S]*?)\}\);/);
  assert.ok(resetMatch, "confirmYes handler must exist");
  const body = resetMatch[1];
  for (const key of ["PERSIST", "PERSIST_DATA", "PERSIST_NOW", "PERSIST_CM", "PERSIST_IN", "PERSIST_SRC", "wfmSimApiSecrets"]) {
    assert.ok(body.includes(key), `workspace reset must clear ${key}`);
  }
});

test("storage hygiene: in-memory performance caches never written to localStorage saveData payload", () => {
  const saveFn = html.match(/function saveData\(\)\{[\s\S]*?\n\}/);
  assert.ok(saveFn, "saveData must exist");
  for (const cacheKey of ["_fcDiC", "_wiWkC", "_hpCs", "_hpDays", "_lensC", "_ahtW"]) {
    assert.ok(!saveFn[0].includes(cacheKey), `in-memory cache ${cacheKey} must never be persisted`);
  }
});
