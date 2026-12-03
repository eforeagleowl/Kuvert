// A shelf of horses (js/state/horses.js), and the pattern a retired one wears (js/print/paper.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { horseOf, shelved } from "../../js/state/horses.js";
import { starPattern, PATTERN_DOTS, horse } from "../../js/print/paper.js";
import { INKS } from "../../js/print/shop.js";

const list = (ids, id = "mine", name = "Mine") => ({ id, name, ids: new Set(ids) });

test("a list's horse is painted as far as the list is watched, and retires when it is watched to the end", () => {
  const four = list(["a", "b", "c", "d"]);
  assert.deepEqual(horseOf(four, null), { id: "mine", name: "Mine", total: 4, seen: 0, stage: 0, retired: false, since: null, ratings: [] });
  // The red coat with the first film, the harness at a quarter, the saddle at half (js/state/stats.js).
  assert.equal(horseOf(list(["a", "b", "c", "d", "e"]), { seen: ["a"] }).stage, 1);
  assert.equal(horseOf(four, { seen: ["a"] }).stage, 2);
  assert.equal(horseOf(four, { seen: ["a", "b"] }).stage, 3);
  // Films that are not on the list (a save from before the list changed) count for nothing.
  assert.deepEqual([horseOf(four, { seen: ["a", "zzz", "a"] }).seen, horseOf(four, { seen: new Set(["a", "zzz"]) }).seen], [1, 1]);
  const done = horseOf(four, { seen: ["a", "b", "c", "d"], dates: { a: "2026-01-03", b: "2026-03-01", c: "not a day", d: "2026-02-11" }, reviews: { a: { rating: 5 }, b: { rating: 3.5 }, c: { rating: 2 }, d: { note: "no stars" } } });
  assert.deepEqual([done.stage, done.retired, done.since], [5, true, "2026-03-01"]);
  // The stars in the order the films were watched: the undated first, then by day.
  assert.deepEqual(done.ratings, [2, 5, 3.5]);
  // Watched to the end with no days on record: retired, the day unknown.
  assert.deepEqual([horseOf(four, { seen: ["a", "b", "c", "d"] }).retired, horseOf(four, { seen: ["a", "b", "c", "d"] }).since], [true, null]);
  // A list with nothing on it has a bare horse and never retires.
  assert.deepEqual([horseOf(list([]), { seen: [] }).retired, horseOf(list([]), { seen: [] }).stage], [false, 0]);
});

test("the shelf: the retired first, in the order they retired, then the furthest along", () => {
  const order = shelved([
    { name: "Half", retired: false, seen: 5, total: 10 },
    { name: "Later", retired: true, since: "2026-05-01", seen: 3, total: 3 },
    { name: "Nearly", retired: false, seen: 9, total: 10 },
    { name: "First", retired: true, since: "2025-12-24", seen: 8, total: 8 },
    { name: "Bare", retired: false, seen: 0, total: 0 },
  ]).map((one) => one.name);
  assert.deepEqual(order, ["First", "Later", "Nearly", "Half", "Bare"]);
});

test("a retired horse's pattern is made of its stars: the same stars the same horse, other stars another", () => {
  const stars = [5, 4, 3.5, 2, 5, 4.5, 1, 3];
  const one = starPattern(stars, "builtin", INKS);
  assert.equal(one.length, stars.length, "a mark for each star rating");
  assert.deepEqual(starPattern(stars, "builtin", INKS), one, "the same every time");
  assert.notDeepEqual(starPattern([...stars.slice(0, -1), 5], "builtin", INKS).at(-1), one.at(-1), "other stars, another mark");
  // Another list hangs its garlands another way: across a handful of lists the places differ.
  const hung = new Set(["builtin", "noir", "mine", "summer", "gala", "short"].map((id) => JSON.stringify(starPattern(stars, id, INKS).map((mark) => mark.at))));
  assert.ok(hung.size >= 3, "ways the garlands are hung: " + hung.size);
  // Five stars are a flower with a gold heart; four and a half a cream dot with one; four a cream dot;
  // three a blue one; fewer a small one.
  const fills = (mark) => mark.marks.map((m) => m.fill),
    size = (mark) => Math.max(...mark.marks.map((m) => Math.hypot(m.cx, m.cy) + m.r));
  assert.deepEqual(one.map((mark) => mark.marks.length), [6, 1, 1, 1, 6, 2, 1, 1]);
  assert.deepEqual(fills(one[0]), [INKS.paper, INKS.paper, INKS.paper, INKS.paper, INKS.paper, INKS.brass]);
  assert.deepEqual(fills(one[5]), [INKS.paper, INKS.brass]);
  assert.deepEqual(fills(one[1]), [INKS.paper]);
  assert.ok(size(one[0]) > size(one[5]) && size(one[5]) > size(one[1]) && size(one[1]) > size(one[2]) && size(one[2]) > size(one[3]));
  assert.ok(![INKS.paper, INKS.brass].includes(fills(one[2])[0]) && fills(one[2])[0] !== fills(one[3])[0]);
  // Every mark stands on the coat: inside the horse's box, clear of its edges, and no two in one place.
  const all = starPattern(Array.from({ length: PATTERN_DOTS }, () => 5), "builtin", INKS);
  assert.equal(new Set(all.map((mark) => mark.at.join())).size, PATTERN_DOTS);
  for (const mark of all) assert.ok(mark.k === "g" && mark.at[0] > 30 && mark.at[0] < 84 && mark.at[1] > 14 && mark.at[1] < 80, JSON.stringify(mark.at));
  for (const a of all) for (const b of all) if (a !== b) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) >= 3.6, "room between " + a.at + " and " + b.at);
  // No stars given: a plain coat. A long list: never more marks than the coat holds, taken from first to last.
  assert.deepEqual(starPattern([], "builtin", INKS), []);
  assert.deepEqual(starPattern([0, NaN, null], "builtin", INKS), []);
  const long = starPattern(Array.from({ length: 300 }, (_, i) => (i === 299 ? 5 : 3)), "builtin", INKS);
  assert.equal(long.length, PATTERN_DOTS);
  // The horse wears it on its coat, clipped to its own outline, once it has a coat at all.
  const worn = JSON.stringify(horse(0, 0, 100, 5, INKS, { pattern: one })),
    bare = JSON.stringify(horse(0, 0, 100, 0, INKS, { pattern: one }));
  assert.ok(worn.includes('"clip"') && worn.includes(JSON.stringify(one[0])));
  assert.ok(!bare.includes('"clip"'));
});
