import { test } from "node:test";
import assert from "node:assert/strict";
import { readEnvironment, resolveEnvironment, setEnvironment } from "../../js/station/environment.js";
import { MemoryStorage } from "./helpers.mjs";

test("the foyer and station use the existing device preferences and ignore unknown choices", () => {
  const storage = new MemoryStorage({ "kuvert:station:season": "winter", "kuvert:station:light": "fog", "kuvert:station:still": "true" });
  const app = { storage };
  assert.deepEqual(readEnvironment(app), { season: "winter", light: "auto", still: true });
  setEnvironment(app, "season", "spring");
  setEnvironment(app, "light", "dusk");
  setEnvironment(app, "still", false);
  setEnvironment(app, "season", "midnight");
  setEnvironment(app, "classic", true);
  assert.deepEqual(readEnvironment({ storage }), { season: "spring", light: "dusk", still: false });
  assert.equal(storage.getItem("kuvert:station:classic"), null);
  storage.setItem("kuvert:station:season", "auto");
  assert.equal(readEnvironment(app).season, "auto");
});

test("a blocked or full store keeps choices together for this visit, never for another visitor", () => {
  function denied() { throw new Error("Denied"); }
  for (const storage of [null, { getItem: denied, setItem: denied }, { getItem: () => "winter", setItem: denied }]) {
    const app = { storage };
    setEnvironment(app, "season", "autumn");
    setEnvironment(app, "light", "night");
    setEnvironment(app, "still", true);
    assert.deepEqual(readEnvironment(app), { season: "autumn", light: "night", still: true });
    assert.notEqual(readEnvironment({ storage }).season, "autumn");
  }
});

test("the two rooms follow local seasons and keep manual lighting independent of the clock", () => {
  const at = (month, hour) => new Date(2026, month - 1, 1, hour);
  const calendar = Array.from({ length: 12 }, (_, i) => resolveEnvironment({}, at(i + 1, 10)).season);
  assert.deepEqual(calendar, ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"]);
  const date = at(6, 16);
  assert.deepEqual(resolveEnvironment({}, date), { season: "summer", light: "day" });
  assert.deepEqual(resolveEnvironment({ season: "winter" }, date), { season: "winter", light: "dusk" });
  assert.deepEqual(resolveEnvironment({ light: "night" }, date), { season: "summer", light: "night" });
  assert.equal(date.getHours(), 16);
  const winter = [6, 7, 8, 14, 15, 17, 18].map(hour => resolveEnvironment({}, at(12, hour)).light);
  assert.deepEqual(winter, ["night", "dusk", "day", "day", "dusk", "dusk", "night"]);
});
