import { test } from "node:test";
import assert from "node:assert/strict";
import { KEYS } from "../../js/compat/keys.js";
import { buildListDefinition, resolveList, writeCustomLists } from "../../js/data/lists.js";
import { makeCatalog } from "../../js/state/catalog.js";
import { choosePaint, paintFor } from "../../js/state/horse-paints.js";
import { Store } from "../../js/state/store.js";
import { exportLibrary, restoreLibrary } from "../../js/storage/library-backup.js";
import { MemoryStorage } from "./helpers.mjs";

const main = { id: "builtin", palette: "kuvert" };
const forest = { id: "forest", palette: "skog" };
const now = () => new Date("2026-12-14T17:00:00Z");
const definition = buildListDefinition({ ...forest, name: "Forest", films: [{ title: "Persona", year: 1966 }] });

test("the original horse starts in Falu red and other horses follow their list's palette without writing a preference", () => {
  const store = { storage: new MemoryStorage() };
  assert.equal(paintFor(store, main).id, "falurod");
  const defaults = { kuvert: "dalabla", skog: "skogsgron", falu: "falurod", gala: "solgul", vinter: "vintervit", natt: "midnatt", unknown: "dalabla" };
  for (const [palette, id] of Object.entries(defaults)) {
    assert.equal(paintFor(store, { id: "custom", palette }).id, id, palette);
  }
  assert.equal(store.storage.map.size, 0);
});

test("each paint survives a reload without changing either list's save, progress code or library backup", () => {
  const storage = new MemoryStorage();
  const open = () => {
    const list = resolveList(storage);
    const store = new Store({ storage, list, catalog: makeCatalog(list), now });
    assert.equal(store.load(), null);
    return store;
  };
  const original = open();
  original.markSeen("1942-casablanca", true);
  original.recordBackup(original.data());
  writeCustomLists(storage, { forest: definition });
  storage.setItem(KEYS.activeList, forest.id);
  const custom = open();
  custom.markSeen("1966-persona", true);
  custom.rate("1966-persona", 4.5);
  const backup = exportLibrary(storage, { now });
  const codes = [original.code(), custom.code()];
  const expected = new Map(storage.map);
  assert.equal(choosePaint(custom, main.id, "vintervit"), true);
  assert.equal(choosePaint(custom, forest.id, "midnatt"), true);
  expected.set(KEYS.horsePaint(main.id), "vintervit");
  expected.set(KEYS.horsePaint(forest.id), "midnatt");
  assert.deepEqual(storage.map, expected);
  const reloaded = open();
  assert.equal(paintFor(reloaded, main).id, "vintervit");
  assert.equal(paintFor(reloaded, reloaded.list).id, "midnatt");
  assert.deepEqual([original.code(), custom.code()], codes);
  assert.deepEqual(exportLibrary(storage, { now }), backup);
});

test("replacing a library removes paint only with a deleted list, and rollback brings it back", () => {
  const storage = new MemoryStorage();
  const originalOnly = exportLibrary(storage, { now });
  writeCustomLists(storage, { forest: definition });
  choosePaint({ storage }, main.id, "midnatt");
  choosePaint({ storage }, forest.id, "vintervit");
  const before = new Map(storage.map);
  const result = restoreLibrary(storage, originalOnly, { mode: "replace" });
  assert.equal(storage.getItem(KEYS.horsePaint(main.id)), "midnatt");
  assert.equal(storage.getItem(KEYS.horsePaint(forest.id)), null);
  result.rollback();
  assert.deepEqual(storage.map, before);
});

test("invalid stored paint falls back to the list's colour and invalid input never replaces a valid choice", () => {
  const key = KEYS.horsePaint(forest.id);
  const store = { storage: new MemoryStorage({ [key]: "not-a-pigment" }) };
  assert.equal(paintFor(store, forest).id, "skogsgron");
  assert.equal(choosePaint(store, forest.id, "solgul"), true);
  assert.equal(choosePaint(store, forest.id, "gold"), false);
  assert.equal(store.storage.getItem(key), "solgul");
  assert.equal(paintFor(store, forest).id, "solgul");
});

test("a blocked or missing device store keeps colours per list only for the current visit", () => {
  function denied() { throw new Error("Denied"); }
  for (const storage of [null, { getItem: denied, setItem: denied }]) {
    const store = { storage };
    assert.equal(paintFor(store, main).id, "falurod");
    assert.equal(choosePaint(store, main.id, "skogsgron"), false);
    assert.equal(choosePaint(store, forest.id, "falurod"), false);
    assert.equal(paintFor(store, main).id, "skogsgron");
    assert.equal(paintFor(store, forest).id, "falurod");
    assert.equal(paintFor({ storage }, main).id, "falurod");
    assert.equal(paintFor({ storage }, forest).id, "skogsgron");
  }
});

test("a temporary choice supersedes the last saved one only until that list can write again", () => {
  const storage = new MemoryStorage({ [KEYS.horsePaint(main.id)]: "dalabla" });
  const store = { storage };
  storage.setItem = () => { throw new Error("Quota exceeded"); };
  assert.equal(choosePaint(store, main.id, "midnatt"), false);
  assert.equal(choosePaint(store, forest.id, "solgul"), false);
  assert.equal(paintFor(store, main).id, "midnatt");
  assert.equal(paintFor({ storage }, main).id, "dalabla");
  delete storage.setItem;
  assert.equal(choosePaint(store, main.id, "vintervit"), true);
  assert.equal(paintFor(store, main).id, "vintervit");
  assert.equal(paintFor({ storage }, main).id, "vintervit");
  assert.equal(paintFor(store, forest).id, "solgul");
});
