import { after, test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { resolveList } from "../../js/data/lists.js";
import { byYear, decadeOf, makeCatalog } from "../../js/state/catalog.js";
import { computeMilestones, earnedIds } from "../../js/state/stats.js";
import { albumArt } from "../../js/views/album-art.js";
import { closingAlbum } from "../../js/views/closing-album.js";
import { MemoryStorage } from "./helpers.mjs";

const catalog = makeCatalog(resolveList(new MemoryStorage()));
const { window } = new JSDOM();
Object.assign(globalThis, { document: window.document, Node: window.Node });
after(() => window.close());

function spread(previous, film) {
  const p = { seen: new Set(previous.map((f) => f.id)), reviews: {}, dates: {} };
  const before = earnedIds(p, catalog);
  p.seen.add(film.id);
  const earned = computeMilestones(p, catalog).filter((c) => c.complete && !before.has(c.id));
  const noop = () => {};
  return closingAlbum({ app: { store: { p }, catalog }, film, earned, onAlbum: noop, onBack: noop, onDone: noop });
}

test("both ends of a decade keep the new stamp on the phone page and leave undated watches unmarked", () => {
  const films = catalog.films.filter((f) => decadeOf(f) === 1940).sort(byYear).slice(0, 8);
  for (const film of [films[0], films.at(-1)]) {
    const page = spread(films.filter((f) => f !== film), film);
    assert.equal(page.querySelectorAll(".ks-frame").length, 6);
    assert.equal(page.querySelectorAll(".ks-frame:not(.ks-extra)").length, 3);
    assert.equal(page.querySelector(".ks-frame:not(.ks-extra) .ks-landing + span").textContent, film.t);
    assert.equal(page.querySelector(".ks-mark"), null);
    assert.equal(page.querySelector(".ks-special"), null);
  }
});

test("the tenth stamp and the tenth winner can coincide without colliding with the full album", () => {
  const winners = catalog.films.filter(catalog.isWinner).slice(0, 10);
  const page = spread(winners.slice(0, -1), winners.at(-1));
  document.body.replaceChildren(albumArt(), page);
  const ids = [...document.querySelectorAll("[id]")].map((node) => node.id);
  assert.equal(ids.length, new Set(ids).size);
  assert.equal(page.querySelector(".ks-award h2").textContent, "Första samlingen!");
  assert.equal(page.querySelector(".ks-award li").textContent, "Winner’s circle");
  assert.match(page.querySelector(".ks-award p").textContent, /10th film/);
});
