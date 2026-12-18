import { after, test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { BASIC_METADATA } from "../../js/data/basics.js";
import { resolveList } from "../../js/data/lists.js";
import { makeCatalog, decadeOf } from "../../js/state/catalog.js";
import { mapSheets, renderMap } from "../../js/station/linjekarta.js";
import { MemoryStorage } from "./helpers.mjs";
import { CURATED_COLLECTIONS } from "../../js/data/curated.js";
import { destination } from "../../js/station/destinations.js";

const list = resolveList(new MemoryStorage());
const catalog = makeCatalog(list);
const director = (id) => BASIC_METADATA[id]?.director;
const { window } = new JSDOM();
Object.assign(globalThis, { document: window.document, Node: window.Node });
after(() => window.close());

test("every film print has a station that fits twelve flaps, including the five envelopes", () => {
  for (const film of [...catalog.films, ...CURATED_COLLECTIONS.flatMap(list => list.films)]) {
    const place = destination(film);
    assert.ok(place && place.length <= 12 && !place.startsWith("Year "), film.id + ": " + place);
  }
  assert.equal(destination({ id: "imported", y: 1974 }), "Year 1974");
});

test("the station sheets call at every film once, with a real director at each change of line", () => {
  const pages = mapSheets(catalog, director, { opening: true });
  const ids = pages.flat(2).map((stop) => stop.id);
  assert.equal(ids.length, catalog.films.length);
  assert.deepEqual(new Set(ids), new Set(catalog.byId.keys()));
  assert.deepEqual(pages[0].flat().map((s) => s.to).filter(Boolean), ["Alfred Hitchcock", "Billy Wilder", "Billy Wilder", "Steven Spielberg"]);
  for (const page of pages) {
    assert.ok(page.length > 0 && page.length <= 5);
    page.forEach((row, r) => {
      assert.ok(row.length > 0 && row.length <= 3);
      row.forEach((stop, c) => {
        assert.equal(stop.decade, decadeOf(catalog.byId.get(stop.id)));
        if (!stop.to) return;
        const next = page[r + 1][c];
        assert.notEqual(stop.decade, next.decade);
        assert.equal(stop.to, next.from);
        for (const film of [stop.id, next.id]) assert.ok(director(film).split(/,\s+/).includes(stop.to));
      });
    });
  }
});

test("a one-decade import needs no facts, and no transfer is guessed for a missing credit", () => {
  const films = Array.from({ length: 31 }, (_, i) => ({ id: String(i), t: "Film " + i, y: 2000 }));
  const pages = mapSheets({ films }, () => null);
  assert.equal(pages.length, 3);
  assert.deepEqual(pages.flat(2).map((s) => s.id).sort(), films.map((f) => f.id).sort());
  assert.ok(mapSheets(catalog, () => null, { opening: true }).flat(2).every((s) => !s.from && !s.to));
});

test("browsing leaves the sealed draw alone, opens watched journals and keeps the stop across a rating change", () => {
  const p = { seen: new Set(["1985-the-color-purple"]), reviews: {}, current: "1927-wings" };
  const app = { list, catalog, store: { p } };
  const requests = [];
  const actions = { inspect: (f) => requests.push("ticket " + f.id), journal: (f) => requests.push("journal " + f.id) };
  const map = renderMap(app, actions);
  const selected = (root) => root.querySelector('.lk-stop[aria-pressed="true"]').dataset.film;
  assert.equal(selected(map), "1942-casablanca");
  map.querySelector('.lk-controls [aria-label="Next page"]').click();
  assert.notEqual(selected(map), "1942-casablanca");
  const jump = map.querySelector("select");
  jump.value = "2019-parasite";
  jump.dispatchEvent(new window.Event("change"));
  assert.equal(selected(map), "2019-parasite");
  assert.deepEqual(requests, []);
  map.querySelector(".lk-info button").click();
  jump.value = "1942-casablanca";
  jump.dispatchEvent(new window.Event("change"));
  map.querySelector('[data-film="1985-the-color-purple"]').click();
  map.querySelector(".lk-info button").click();
  assert.deepEqual(requests, ["ticket 2019-parasite", "journal 1985-the-color-purple"]);
  assert.equal(p.current, "1927-wings");
  p.reviews["1985-the-color-purple"] = { rating: 4.5 };
  const updated = renderMap(app, actions);
  assert.equal(selected(updated), "1985-the-color-purple");
  assert.equal(updated.querySelector(".lk-rating").textContent, "★★★★½");
});
