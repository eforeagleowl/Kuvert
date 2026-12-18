import test from "node:test";
import assert from "node:assert/strict";
import { resolveList } from "../../js/data/lists.js";
import { makeCatalog } from "../../js/state/catalog.js";
import { Store } from "../../js/state/store.js";
import { learnFacts } from "../../js/state/facts.js";
import { visiblePick, latestWatch, notices } from "../../js/foyer/programme.js";

function setup() {
  const list = resolveList({ getItem: () => null });
  const catalog = makeCatalog(list);
  return { list, catalog, store: new Store({ list, catalog }), storage: null, stage: { mode: "tonight" } };
}

test("the foyer only advertises a fully opened ticket for the current pick", () => {
  const app = setup();
  const { stage, store, catalog } = app;
  const film = catalog.byId.get("1942-casablanca");
  store.pick(film.id);
  stage.shown = film;
  assert.equal(visiblePick(app), null);
  assert.doesNotMatch(JSON.stringify(notices(app)), /Casablanca/i);
  stage.open = true;
  assert.equal(visiblePick(app), film);
  stage.busy = true;
  assert.equal(visiblePick(app), null);
  stage.busy = false;
  stage.mode = "watched";
  assert.equal(visiblePick(app), null);
  stage.mode = "tonight";
  store.pick("1960-the-apartment");
  assert.equal(visiblePick(app), null);
});

test("a dated journal entry stays ahead of undated watches and respects the evening cutoff", () => {
  const app = setup();
  const { p } = app.store;
  const id = "1960-the-apartment";
  p.seen.add("1975-jaws");
  assert.equal(latestWatch(app), null);
  p.seen.add(id);
  p.dates[id] = "2023-12-17";
  p.reviews[id] = { rating: 4.5, note: "private" };
  p.seen.add("1985-the-color-purple");
  assert.equal(latestWatch(app).film.id, id);
  assert.equal(latestWatch(app).rating, 4.5);
  const cards = notices(app, new Date(2025, 11, 18, 2));
  assert.equal(cards[0].title, "The Apartment");
  assert.doesNotMatch(JSON.stringify(cards), /private/);
  assert.ok(!notices(app, new Date(2025, 11, 18, 4)).some(c => c.title === "The Apartment"));
});

test("notices follow the list's milestones, shared envelope progress and director credits", async () => {
  await learnFacts();
  const app = setup();
  const { p } = app.store;
  assert.deepEqual(notices(app).map(c => c.route), ["album", "station"]);
  p.seen = new Set(["1975-jaws", "1985-the-color-purple", "1960-the-apartment"]);
  const cards = notices(app);
  assert.match(cards.find(c => c.route === "album").title, /^22 films/);
  assert.equal(cards.find(c => c.route === "collections").title, "The Christmas Envelope");
  assert.equal(cards.find(c => c.route === "stats").title, "Steven Spielberg");
  p.seen.delete("1975-jaws");
  assert.ok(!notices(app).some(c => c.route === "stats"));
  p.seen = new Set(app.catalog.films.map(f => f.id));
  assert.match(notices(app)[0].title, /complete/);
});

test("blocked storage and damaged imported lists leave the current list's notices usable", () => {
  const app = setup();
  app.store.p.seen.add("1960-the-apartment");
  const expected = notices(app);
  for (const storage of [
    { getItem() { throw Error("Storage blocked"); } },
    { getItem() { return "invalid JSON"; } },
    { getItem() { return JSON.stringify({ damaged: { id: "damaged", films: [null] } }); } },
  ]) assert.deepEqual(notices({ ...app, storage }), expected);
});
