import { test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { CURATED_COLLECTIONS } from "../../js/data/curated.js";
import { FILMS } from "../../js/data/catalogue.js";
import { envelopes } from "../../js/print/editions/envelopes.js";
import { hasPrint, illustratedFilm } from "../../js/print/illustrated.js";

test("each curated film has one standalone print that follows it across lists and languages", (t) => {
  const { window } = new JSDOM();
  Object.assign(globalThis, { document: window.document, Node: window.Node });
  t.after(() => window.close());

  const films = CURATED_COLLECTIONS.flatMap((pack) => pack.films);
  const main = new Set(FILMS.map((film) => film.id));
  const plates = new Set();
  for (const film of films) {
    assert.equal(hasPrint(film), true, film.t);
    assert.equal(Object.hasOwn(envelopes, film.id), !main.has(film.id), film.t);
    const art = illustratedFilm(film);
    assert.equal(art.dataset.block, film.id);
    assert.equal(art.querySelector("[id], [href], use, image, text"), null, film.t);
    assert.equal(art.outerHTML, illustratedFilm({ id: film.id, t: "En annan titel" }).outerHTML);
    // Compare the actual design, excluding the grain and frame common to all prints.
    plates.add([...art.children].slice(0, -2).map((node) => node.outerHTML).join(""));
  }
  assert.equal(plates.size, films.length);
});
