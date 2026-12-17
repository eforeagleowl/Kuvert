import { test } from "node:test";
import assert from "node:assert/strict";
import { buildListDefinition, resolveList } from "../../js/data/lists.js";
import { makeCatalog } from "../../js/state/catalog.js";
import { albumMilestones, albumPages } from "../../js/state/album.js";
import { MemoryStorage } from "./helpers.mjs";

const catalog = makeCatalog(resolveList(new MemoryStorage()));
const custom = (films) => makeCatalog(buildListDefinition({ id: "album", films }));

test("the album holds every film in ticket order with each spread in a single decade", () => {
  const original = [...catalog.films];
  const pages = albumPages(catalog);
  assert.deepEqual(catalog.films, original);
  assert.equal(pages.length % 2, 0);
  for (let i = 0; i < pages.length; i += 2) {
    const left = pages[i], right = pages[i + 1];
    assert.equal(left.decade, right.decade);
    assert.ok(left.films.length > 0 && left.films.length <= 6);
    assert.ok(right.summary ? right.films.length === 0 : right.films.length > 0 && right.films.length <= 6);
    for (const f of [...left.films, ...right.films]) assert.ok(f.y >= left.decade && f.y < left.decade + 10);
  }
  const films = pages.flatMap((p) => p.films);
  assert.equal(films.length, original.length);
  films.forEach((f, i) => {
    assert.equal(f, catalog.byId.get(f.id));
    assert.equal(Number(catalog.ticketNumber(f)), i + 1);
  });
});

test("an imported list gets a summary only when the decade has a spare right page", () => {
  const films = (y, n) => Array.from({ length: n }, (_, i) => ({ t: "Film " + i, y }));
  const list = custom([...films(2020, 7), ...films(1899, 6), ...films(1974, 13)]);
  const pages = albumPages(list);
  assert.deepEqual(pages.map((p) => [p.decade, p.summary ? "summary" : p.films.length]), [
    [1890, 6], [1890, "summary"],
    [1970, 6], [1970, 6], [1970, 1], [1970, "summary"],
    [2020, 6], [2020, 1],
  ]);
});

test("milestones count watches without dates and follow changes to watched marks", () => {
  const p = { seen: new Set(catalog.films.slice(0, 99).map((f) => f.id)), skipped: new Set([catalog.films[99].id]) };
  p.seen.add("another-list");
  const before = albumMilestones(catalog, p);
  assert.deepEqual(before.map((m) => m.target), [1, 10, 25, 50, 100, catalog.films.length]);
  assert.deepEqual(before.map((m) => m.art), ["cinema-1", "cinema-10", "cinema-25", "cinema-50", "covermark", "crowns"]);
  assert.deepEqual(before.map((m) => m.remaining), [0, 0, 0, 0, 1, catalog.films.length - 99]);
  p.seen.add(catalog.films[100].id);
  assert.equal(albumMilestones(catalog, p)[4].earned, true);
  assert.equal(before[4].earned, false);
  p.seen.delete(catalog.films[100].id);
  assert.deepEqual(albumMilestones(catalog, p), before);
});

test("the full collection stamp replaces any tied milestone and fits short and long lists", () => {
  for (const n of [1, 8, 10, 25, 50, 100, 400]) {
    const list = custom(Array.from({ length: n }, (_, i) => ({ t: "Film " + i, y: 1990 })));
    const stamps = albumMilestones(list, { seen: new Set(list.ids) });
    assert.ok(stamps.every((s, i) => s.earned && s.remaining === 0 && (!i || s.target > stamps[i - 1].target)));
    assert.deepEqual(stamps.at(-1), { name: "Mästersamlingen", target: n, art: "crowns", earned: true, remaining: 0 });
  }
});
