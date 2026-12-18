import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { celebrations } from "../../js/foyer/calendar.js";

const empty = { seen: new Set(), dates: {} };
const at = (iso) => celebrations(empty, new Date(iso)).occasion;

test("the foyer keeps the holiday displays on Kuvert's calendar until four in the morning", () => {
  const art = readFileSync(new URL("../../assets/foyer/occasions.svg", import.meta.url), "utf8");
  for (const [day, id] of [
    ["2026-04-05", "pask"], ["2026-04-30", "valborg"], ["2026-06-06", "nationaldag"],
    ["2026-06-19", "midsommar"], ["2027-06-26", "midsommar"], ["2026-10-31", "allhelgona"],
    ["2026-12-13", "lucia"], ["2026-12-24", "jul"], ["2026-12-31", "nyar"],
  ]) {
    assert.equal(at(day + "T19:00:00"), id, day);
    assert.ok(art.includes('id="' + id + '"'), id);
  }
  assert.ok(art.includes('id="anniversary"'));
  assert.equal(at("2027-01-01T03:59:00"), "nyar");
  assert.equal(at("2027-01-01T04:00:00"), null);
  assert.equal(at("2026-10-04T18:30:00"), null, "the horse keeps some days of its own");
});

test("All Saints' Day falls on Saturday, including both ends of its date range", () => {
  assert.equal(at("2026-10-31T03:59:00"), null);
  assert.equal(at("2026-11-01T01:30:00"), "allhelgona");
  assert.equal(at("2026-11-01T04:00:00"), null);
  assert.equal(at("2027-10-31T19:00:00"), null);
  assert.equal(at("2027-11-06T21:00:00"), "allhelgona");
});

test("the first dated watch can share a holiday, including a leap-day anniversary", () => {
  const progress = { seen: new Set(["undated", "later", "first"]), dates: { foreign: "2016-05-01", later: "2025-02-28", first: "2022-12-13" } };
  assert.deepEqual(celebrations(progress, new Date("2026-12-14T00:05:00")), { occasion: "lucia", anniversary: 4 });
  assert.equal(celebrations(progress, new Date("2022-12-13T20:30:00")).anniversary, 0);
  progress.dates.first = "2024-02-29";
  assert.equal(celebrations(progress, new Date("2026-02-28T20:30:00")).anniversary, 2);
  const catalog = { films: [{ id: "later" }] };
  assert.equal(celebrations(progress, new Date("2026-02-28T20:30:00"), catalog).anniversary, 1);
});
