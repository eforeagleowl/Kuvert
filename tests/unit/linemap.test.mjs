// The line map (js/state/linemap.js): where every station stands, and which lines run through it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { lineMap, travelled, DECADE_INKS } from "../../js/state/linemap.js";
import { FILMS } from "../../js/data/catalogue.js";
import { BASIC_METADATA } from "../../js/data/basics.js";

const director = (id) => BASIC_METADATA[id]?.director;

test("every film is a station on its decade's line, in the order the films were made, and no two stand in one place", () => {
  const map = lineMap({ films: FILMS }, director);
  assert.equal(map.stations.length, FILMS.length);
  assert.equal(new Set(map.stations.map((s) => s.x + "," + s.y)).size, FILMS.length, "no two stations share a place");
  for (const s of map.stations) assert.ok(s.x > 0 && s.x < map.w && s.y > 0 && s.y < map.h, s.t + " is on the map");
  assert.deepEqual(map.decades.map((d) => d.key), [...new Set(FILMS.map((f) => Math.floor(f.y / 10) * 10))].sort((a, b) => a - b));
  assert.equal(map.decades.reduce((n, d) => n + d.stations.length, 0), FILMS.length);
  const byId = new Map(FILMS.map((f) => [f.id, f]));
  for (const line of map.decades) {
    const years = line.stations.map((id) => byId.get(id).y);
    assert.deepEqual(years, [...years].sort((a, b) => a - b), line.key + ": oldest first");
    assert.ok(years.every((y) => Math.floor(y / 10) * 10 === line.key));
    assert.match(line.d, /^M[\d.]+ [\d.]+/);
    // One move, then a step to every other station: straight along a row, round the end onto the next.
    assert.equal((line.d.match(/[LA]/g) || []).length, line.stations.length - 1, line.key + ": the line calls at every station");
  }
  // Lines are told apart by colour.
  assert.equal(new Set(map.decades.map((d) => d.ink)).size, Math.min(map.decades.length, DECADE_INKS.length));
});

test("a long decade turns round and goes on underneath, and the next decade starts below it", () => {
  const films = Array.from({ length: 7 }, (_, i) => ({ id: "a" + i, t: "A" + i, y: 1990 + i })).concat([{ id: "b0", t: "B0", y: 2001 }]);
  const map = lineMap({ films }, () => null, { perRow: 3, dx: 10, dy: 20 });
  const at = (id) => map.stations.find((s) => s.id === id);
  // Out, back, out again.
  assert.deepEqual(["a0", "a1", "a2"].map((id) => at(id).x - at("a0").x), [0, 10, 20]);
  assert.deepEqual(["a3", "a4", "a5"].map((id) => [at(id).x - at("a0").x, at(id).y - at("a0").y]), [[20, 20], [10, 20], [0, 20]]);
  assert.deepEqual([at("a6").x - at("a0").x, at("a6").y - at("a0").y], [0, 40]);
  assert.equal(at("b0").y - at("a0").y, 60, "the next decade stands under the three rows");
  assert.equal((map.decades[0].d.match(/A/g) || []).length, 2, "two turns");
  assert.equal(map.directors.length, 0);
});

test("a director with three films on the list has a line through them; a film two people made is on both their lines", () => {
  const films = [
    { id: "a", t: "A", y: 1950 },
    { id: "b", t: "B", y: 1951 },
    { id: "c", t: "C", y: 1962 },
    { id: "d", t: "D", y: 1963 },
    { id: "e", t: "E", y: 1975 },
  ];
  const who = { a: "Ann", b: "Ann, Bo", c: "Ann", d: "Bo", e: "Bo, Cy" };
  const map = lineMap({ films }, (id) => who[id]);
  assert.deepEqual(map.directors.map((d) => [d.key, d.name, d.stations.join("")]), [["d0", "Ann", "abc"], ["d1", "Bo", "bde"]]);
  assert.deepEqual(map.stations.map((s) => s.id + ":" + s.lines.join("+")), ["a:d0", "b:d0+d1", "c:d0", "d:d1", "e:d1"]);
  for (const line of map.directors) assert.match(line.d, /^M[\d.]+ [\d.]+([QC][\d. -]+)+$/);
  // Fewer than three is no line, unless asked for.
  assert.equal(lineMap({ films }, (id) => who[id], { least: 1 }).directors.length, 3);
  // On the list as it is: Spielberg's line is the longest.
  const real = lineMap({ films: FILMS }, director);
  assert.ok(real.directors.length >= 15, "directors' lines: " + real.directors.length);
  assert.equal(real.directors[0].name, "Steven Spielberg");
  assert.ok(real.directors.every((d) => d.stations.length >= 3));
});

test("how far along a line you are", () => {
  const line = { stations: ["a", "b", "c"] };
  assert.deepEqual(travelled(line, new Set(["b", "x"])), { seen: 1, total: 3, done: false });
  assert.deepEqual(travelled(line, new Set(["a", "b", "c"])), { seen: 3, total: 3, done: true });
});
