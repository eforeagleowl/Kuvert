// Your Academy (js/state/academy.js): the years there are to decide, and what the save's verdicts make of them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { academyYears, academySummary } from "../../js/state/academy.js";
import { Store } from "../../js/state/store.js";
import { makeCatalog } from "../../js/state/catalog.js";
import { resolveList } from "../../js/data/lists.js";
import { MemoryStorage } from "./helpers.mjs";

function setup() {
  const storage = new MemoryStorage(),
    list = resolveList(storage),
    catalog = makeCatalog(list),
    store = new Store({ list, catalog, storage });
  store.load();
  return { catalog, store };
}

test("every year with one winner and a film it beat on the list is a year to decide, oldest first, the winner leading", () => {
  const { catalog, store } = setup();
  const years = academyYears(store.p, catalog);
  assert.ok(years.length > 60, "the list has many: " + years.length);
  assert.deepEqual(years.map((y) => y.c), years.map((y) => y.c).sort((a, b) => a - b), "oldest first");
  for (const year of years) {
    assert.ok(catalog.isWinner(year.winner) && year.films[0] === year.winner, year.year + ": the winner leads");
    assert.ok(year.films.length >= 2 && year.films.slice(1).every((f) => !catalog.isWinner(f) && f.c === year.c), year.year + ": then the films it beat");
    assert.deepEqual([year.state, year.seen, year.pick, year.agreed], ["watch", 0, null, false]);
  }
  // Every film of a ceremony the catalog knows is in its year.
  const one = years.find((y) => y.winner.id === "1942-casablanca");
  assert.deepEqual(one.films.map((f) => f.id).sort(), catalog.ceremonyFilms(one.c).map((f) => f.id).sort());
  assert.deepEqual(academySummary(years), { years: years.length, decided: 0, overturned: 0, open: 0, watching: years.length });
});

test("a year is yours to vote on once every film of it is seen, and the vote is a verdict like any other", () => {
  const { catalog, store } = setup();
  const year = () => academyYears(store.p, catalog).find((y) => y.winner.id === "1942-casablanca"),
    films = year().films;
  store.markSeen(films[0].id, true);
  assert.deepEqual([year().state, year().seen], [films.length > 1 ? "watch" : "vote", 1]);
  for (const f of films) store.markSeen(f.id, true);
  assert.deepEqual([year().state, year().seen, year().pick], ["vote", films.length, null]);
  // Not sure is no decision.
  store.setVerdict(films[0].id, "unsure");
  assert.equal(year().state, "vote");
  // The winner keeps it.
  store.judge(films[0].id, "yes");
  assert.deepEqual([year().state, year().pick.id, year().agreed], ["decided", films[0].id, true]);
  // Another film takes it.
  store.judge(films[0].id, "no", films[1].id);
  assert.deepEqual([year().state, year().pick.id, year().agreed], ["decided", films[1].id, false]);
  assert.deepEqual([store.p.verdicts[films[0].id], store.p.snubs[films[0].id]], ["no", films[1].id]);
  const sum = academySummary(academyYears(store.p, catalog));
  assert.deepEqual([sum.decided, sum.overturned, sum.open], [1, 1, 0]);
});

test("a verdict given on the winner's stub decides its year too, with or without a film named", () => {
  const { catalog, store } = setup();
  const year = () => academyYears(store.p, catalog).find((y) => y.winner.id === "1976-rocky");
  store.markSeen("1976-rocky", true);
  // Said from the stub, before the other films were seen: didn't deserve it, and no film named.
  store.setVerdict("1976-rocky", "no");
  assert.deepEqual([year().state, year().pick, year().agreed], ["decided", null, false]);
  // A nominee that is not on the list: still no film of the list's to show.
  store.setSnub("1976-rocky", "other");
  assert.deepEqual([year().state, year().pick], ["decided", null]);
  store.setVerdict("1976-rocky", "yes");
  assert.deepEqual([year().state, year().pick.id, year().agreed], ["decided", "1976-rocky", true]);
});

test("a list without winners has no years, and a year whose prize was shared is left alone", () => {
  const films = [
    { id: "a", t: "A", y: 2001, c: 1, s: "W" },
    { id: "b", t: "B", y: 2001, c: 1, s: "W" },
    { id: "c", t: "C", y: 2001, c: 1, s: "N" },
    { id: "d", t: "D", y: 2002, c: 2, s: "W" },
    { id: "e", t: "E", y: 2002, c: 2, s: "N" },
    { id: "f", t: "F", y: 2003, c: 3, s: "W" },
    { id: "g", t: "G", y: 2004 },
  ];
  const catalog = { films, isWinner: (f) => f.s === "W" },
    p = { seen: new Set(), verdicts: {}, snubs: {} };
  // The first year was shared, the third has nothing the winner beat, the last film is in no ceremony.
  assert.deepEqual(academyYears(p, catalog).map((y) => [y.c, y.films.map((f) => f.id).join("")]), [[2, "de"]]);
  assert.deepEqual(academyYears(p, { films: films.map(({ s, ...f }) => f), isWinner: () => false }), []);
});
