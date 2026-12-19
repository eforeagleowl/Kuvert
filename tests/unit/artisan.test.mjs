import { test } from "node:test";
import assert from "node:assert/strict";
import { artisanHorse, goldMotif, PAINTS } from "../../js/print/artisan.js";

const horse = { id: "builtin", stage: 5, paint: "falurod", ratings: [5, 3, 4.5, 2, 4, 1.5] };
const face = drawing => drawing.marks[0].marks.find(mark => mark.clip).marks;
const border = drawing => face(drawing).find(mark => mark.clip)?.marks;

test("one unpainted carving, six distinct coats, and a new layer at each milestone", () => {
  assert.deepEqual(PAINTS.map(p => p.name), ["Faluröd", "Dalablå", "Skogsgrön", "Solgul", "Vintervit", "Midnatt"]);
  const bare = artisanHorse(horse, 0);
  assert.deepEqual([bare.w, bare.h], [420, 364]);
  for (const { id, color } of PAINTS) {
    const one = { ...horse, paint: id };
    assert.deepEqual(artisanHorse(one, 0), bare, "no pigment before the first watch");
    let previous = face(bare);
    for (let stage = 1; stage <= 5; stage++) {
      const drawing = artisanHorse(one, stage);
      assert.ok(drawing.marks[0].marks.some(mark => mark.fill === color), id);
      const layers = face(drawing);
      assert.ok(layers.length > previous.length, id + " stage " + stage);
      previous = layers;
    }
  }
  assert.deepEqual(artisanHorse({ ...horse, paint: "unknown" }), artisanHorse(horse));
});

test("previews leave earned progress intact and keep the personal inlay for completion", () => {
  const active = Object.freeze({ ...horse, stage: 4, ratings: Object.freeze([...horse.ratings]) });
  const earned = artisanHorse(active);
  const preview = artisanHorse(active, 5);
  assert.equal(goldMotif(active), null);
  assert.equal(border(preview), undefined);
  assert.deepEqual(preview, artisanHorse({ ...horse, ratings: [] }));
  assert.notDeepEqual(preview, earned, "plain gold is visible in preview");
  assert.deepEqual(artisanHorse(active), earned);
  assert.deepEqual(artisanHorse(horse, 4), earned);
});

test("the finished border follows the list and its ordered ratings, independently of the chosen pigment", () => {
  const result = artisanHorse(horse);
  assert.deepEqual(artisanHorse(horse), result);
  assert.equal(border(result).length, horse.ratings.length);
  assert.ok(["rosettes", "stars", "tulips"].includes(goldMotif(horse)));
  assert.notDeepEqual(border(artisanHorse({ ...horse, ratings: [...horse.ratings].reverse() })), border(result));
  assert.notDeepEqual(border(artisanHorse({ ...horse, id: "noir" })), border(result));
  const blue = { ...horse, paint: "dalabla" };
  assert.equal(goldMotif(blue), goldMotif(horse));
  assert.deepEqual(border(artisanHorse(blue)).map(mark => mark.at), border(result).map(mark => mark.at));
  assert.deepEqual(artisanHorse({ ...horse, ratings: [null, NaN, 0, ...horse.ratings] }), result);
});

test("long lists keep the border bounded and include even the final rating", () => {
  const ratings = Array(621).fill(4);
  const full = border(artisanHorse({ ...horse, ratings }));
  assert.equal(full.length, 20);
  assert.equal(new Set(full.map(mark => mark.at.join())).size, full.length);
  ratings[620] = 5;
  const changed = border(artisanHorse({ ...horse, ratings }));
  assert.deepEqual(changed.slice(0, -1), full.slice(0, -1));
  assert.notDeepEqual(changed.at(-1), full.at(-1));
});
