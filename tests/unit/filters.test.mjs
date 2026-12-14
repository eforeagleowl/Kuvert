import { test } from "node:test";
import assert from "node:assert/strict";
import { MemoryStorage } from "./helpers.mjs";
import { resolveList } from "../../js/data/lists.js";
import { makeCatalog } from "../../js/state/catalog.js";
import { Store } from "../../js/state/store.js";
import { alternatives, combination, recall } from "../../js/state/filters.js";
import { exportLibrary, validateLibraryBackup } from "../../js/storage/library-backup.js";

function makeStore(storage = new MemoryStorage()) {
  const list = resolveList(storage);
  const store = new Store({ list, storage, catalog: makeCatalog(list), now: () => new Date("2026-12-14T20:00:00") });
  store.load();
  return store;
}

test("the ticket count accounts for every exclusion once, including a blocked first part", () => {
  const store = makeStore();
  const initial = store.units();
  const first = initial.find((u) => u.series).film.id;
  const [a, b, c, d, e] = initial.filter((u) => !u.series).map((u) => u.film.id);
  store.exclude = new Set([first, a, b]);
  store.p.skipped.add(a);
  store.p.seen.add(b);
  store.p.runtimes = { [c]: 90, [d]: 91, [e]: 85 };
  store.p.shelf.add(c);
  store.setTimeMode("90");
  store.set({ shelfOnly: true });
  const counts = {};
  assert.deepEqual(store.units({ counts }).map((u) => u.film.id), [c]);
  assert.equal(counts.tickets, initial.length - 1);
  assert.equal(counts.skipped, 1);
  assert.equal(counts.group, 1);
  assert.equal(counts.source, 1);
  assert.equal(counts.tickets - counts.skipped - counts.group - counts.time - counts.source, 1);
});

test("empty draws show only changes that work, with exact counts, without changing a group or touching progress", () => {
  const store = makeStore();
  const [a, b, c, d] = store.units().map((u) => u.film.id);
  store.exclude = new Set([d]);
  store.p.runtimes = { [a]: 100, [b]: 90, [c]: 87, [d]: 85 };
  store.p.moods = { [a]: ["Funny"], [b]: ["Funny"], [c]: ["Dark"], [d]: ["Funny"] };
  store.p.shelf = new Set([a, c, d]);
  store.setTimeMode("90");
  store.set({ shelfOnly: true, moodFilter: "Funny" });
  const before = store.data(), original = { ...store.settings };
  assert.equal(store.units().length, 0);
  const offers = alternatives(store.env());
  assert.deepEqual(offers.map((o) => o.count), [1, 1, 1]);
  assert.deepEqual(store.settings, original);
  for (const { changes, count } of offers) {
    store.set({ ...original, ...changes });
    assert.equal(store.units().length, count);
    assert.ok(!store.units().some((u) => u.film.id === d));
  }
  assert.deepEqual(store.data(), before);
});

test("saved combinations give a finish time a fresh deadline only on explicit recall", () => {
  const store = makeStore();
  store.set({ query: "private search", selectedServices: { US: [8] } });
  store.setFinishTime("22:00");
  const saved = combination(store.settings, store.catalog);
  assert.ok(!("query" in saved) && !("selectedServices" in saved) && !("finishDeadline" in saved));
  assert.equal(recall(saved, new Date("2026-12-15T20:00:00")).finishDeadline, new Date("2026-12-15T22:00:00").getTime());
  assert.equal(combination({ ...saved, finishTime: "29:00" }, store.catalog), null);
  assert.equal(combination({ ...saved, moodFilter: "Unknown" }, store.catalog), null);
});

test("the 90-minute and shelf filters survive reloading and library backup", () => {
  const store = makeStore();
  store.setTimeMode("90");
  store.set({ shelfOnly: true });
  const loaded = makeStore(store.storage);
  assert.equal(loaded.settings.runtimeLimit, 90);
  assert.equal(loaded.settings.shelfOnly, true);
  const settings = validateLibraryBackup(exportLibrary(store.storage)).lists[0].settings;
  assert.equal(settings.timeMode, "90");
  assert.equal(settings.shelfOnly, true);
  loaded.removePreference("services");
  assert.equal(loaded.settings.shelfOnly, false);
});
