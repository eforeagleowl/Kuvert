// Letters to yourself (js/state/letters.js): when one may be opened, and how the diary keeps them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { seal, unseal, newLetter, choices, standing, due, MAX_LETTER } from "../../js/state/letters.js";
import { Diary } from "../../js/state/diary.js";
import { Store } from "../../js/state/store.js";
import { makeCatalog } from "../../js/state/catalog.js";
import { resolveList } from "../../js/data/lists.js";
import { MemoryStorage } from "./helpers.mjs";

test("a letter is sealed, not secret: out of plain sight, and read back as it was written", () => {
  const text = "Kära framtida jag: har du sett Fanny och Alexander än? ★★★★★ — «ja»";
  const sealed = seal(text);
  assert.match(sealed, /^k1:[A-Za-z0-9+/=]+$/);
  assert.ok(!sealed.includes("framtida") && !sealed.includes("Fanny"));
  assert.equal(unseal(sealed), text);
  // What something else wrote unsealed is read as it is; what can't be read is nothing, never an error.
  assert.equal(unseal("plain words"), "plain words");
  assert.equal(unseal("k1:%%%"), "");
  assert.equal(unseal(null), "");
  const letter = newLetter("  " + "x".repeat(MAX_LETTER + 50) + "  ", { at: "finale" }, { now: 1234, seen: 7 });
  assert.deepEqual([letter.written, letter.had, letter.opens, unseal(letter.text).length], [1234, 7, { at: "finale" }, MAX_LETTER]);
});

test("a letter can be sealed until the next round numbers of films, the halfway mark, the last film, or a year from today", () => {
  const today = "2026-12-03";
  assert.deepEqual(choices({ seen: 41, total: 275, today }), [{ at: "films", n: 50 }, { at: "films", n: 75 }, { at: "films", n: 100 }, { at: "films", n: 138, half: true }, { at: "finale" }, { at: "day", day: "2027-12-03" }]);
  // Nothing watched on a short list: its own small numbers, and the halfway mark among them.
  assert.deepEqual(choices({ seen: 0, total: 12, today }), [{ at: "films", n: 5 }, { at: "films", n: 6, half: true }, { at: "films", n: 10 }, { at: "finale" }, { at: "day", day: "2027-12-03" }]);
  // Past halfway, near the end: what is left.
  assert.deepEqual(choices({ seen: 270, total: 275, today }), [{ at: "finale" }, { at: "day", day: "2027-12-03" }]);
  // Every film watched: only a day is left to wait for.
  assert.deepEqual(choices({ seen: 275, total: 275, today }), [{ at: "day", day: "2027-12-03" }]);
});

test("a letter opens when its time has come, and never gets stuck", () => {
  const where = (seen, today = "2026-12-03") => ({ seen, total: 275, today });
  const hundredth = { text: seal("a"), opens: { at: "films", n: 100 }, written: 1 };
  assert.deepEqual(standing(hundredth, where(41)), { ready: false, films: 59, days: null });
  assert.deepEqual(standing(hundredth, where(100)), { ready: true, films: 0, days: null });
  assert.deepEqual(standing(hundredth, where(180)), { ready: true, films: 0, days: null });
  // The list has become shorter than the letter's number: it opens with the last film.
  assert.deepEqual(standing(hundredth, { seen: 60, total: 60, today: "2026-12-03" }), { ready: true, films: 0, days: null });
  const finale = { text: seal("b"), opens: { at: "finale" }, written: 2 };
  assert.deepEqual(standing(finale, where(274)), { ready: false, films: 1, days: null });
  assert.equal(standing(finale, where(275)).ready, true);
  assert.equal(standing(finale, { seen: 0, total: 0, today: "2026-12-03" }).ready, false, "an empty list is not a finished one");
  const year = { text: seal("c"), opens: { at: "day", day: "2027-12-03" }, written: 3 };
  assert.deepEqual(standing(year, where(41)), { ready: false, films: null, days: 365 });
  assert.deepEqual(standing(year, where(41, "2027-12-02")), { ready: false, films: null, days: 1 });
  assert.equal(standing(year, where(41, "2027-12-03")).ready, true);
  assert.equal(standing(year, where(41, "2029-01-01")).ready, true);
  // A time nobody can read: ready.
  for (const opens of [undefined, null, {}, { at: "moon" }, { at: "films" }, { at: "day", day: "soon" }]) assert.equal(standing({ text: "x", opens }, where(0)).ready, true, JSON.stringify(opens));
  // Due: sealed letters whose time has come, the one written first leading; opened ones are done with.
  const letters = [{ ...year, id: "y" }, { ...finale, id: "f" }, { ...hundredth, id: "h", written: 9 }, { text: seal("d"), opens: { at: "films", n: 10 }, written: 5, id: "t" }, { text: seal("e"), opens: { at: "films", n: 10 }, written: 4, opened: 99, id: "o" }];
  assert.deepEqual(due(letters, where(41)).map((l) => l.id), ["t"]);
  assert.deepEqual(due(letters, where(275, "2028-01-01")).map((l) => l.id), ["f", "y", "t", "h"]);
});

test("the diary keeps letters: written, opened, torn up, kept when the rest is forgotten, and carried to the other device", () => {
  const setup = () => {
    const storage = new MemoryStorage(),
      list = resolveList(storage),
      catalog = makeCatalog(list),
      store = new Store({ list, catalog, storage });
    store.load();
    let clock = 1000;
    const diary = new Diary({ store, storage, key: "kuvert:diary:builtin", deviceKey: "kuvert:device", now: () => (clock += 1000) });
    return { store, diary, storage };
  };
  const { store, diary } = setup();
  diary.record("elsewhere");
  diary.write("letter", [{ f: "$letter:a1", k: "letter", v: newLetter("Hello from film 0", { at: "films", n: 2 }, { now: 5000, seen: 0 }) }]);
  diary.write("letter", [{ f: "$letter:b2", k: "letter", v: newLetter("See you at the end", { at: "finale" }, { now: 6000, seen: 0 }) }]);
  let letters = diary.letters();
  assert.deepEqual(letters.map((l) => [l.id, unseal(l.text), l.opens.at, l.written, l.opened]), [["a1", "Hello from film 0", "films", 5000, null], ["b2", "See you at the end", "finale", 6000, null]]);
  // Films watched: the first letter's time comes.
  const where = () => ({ seen: store.p.seen.size, total: store.catalog.films.length, today: "2026-12-03" });
  assert.deepEqual(due(diary.letters(), where()), []);
  store.markSeen("1942-casablanca", true);
  store.markSeen("1976-rocky", true);
  diary.record("progress");
  assert.deepEqual(due(diary.letters(), where()).map((l) => l.id), ["a1"]);
  // Opened: it says when, and is no longer due. A step back never unwrites or reseals a letter.
  diary.write("letter", [{ f: "$letter:a1", k: "opened", v: 7777 }]);
  assert.equal(diary.letters().find((l) => l.id === "a1").opened, 7777);
  assert.deepEqual(due(diary.letters(), where()), []);
  const step = diary.stepBack();
  assert.ok(step, "the latest turn of yours is the film, not the letter");
  assert.equal(store.p.seen.has("1976-rocky"), false);
  assert.equal(diary.letters().length, 2);
  assert.equal(diary.letters().find((l) => l.id === "a1").opened, 7777);
  // Forgetting how things came about keeps the letters; tearing one up removes it.
  diary.erase();
  assert.deepEqual(diary.letters().map((l) => l.id), ["a1", "b2"]);
  diary.write("letter", [{ f: "$letter:b2", k: "letter", v: null }]);
  assert.deepEqual(diary.letters().map((l) => l.id), ["a1"]);
  // The other device takes the letters in with the diary, opened or sealed as they stand.
  const other = setup();
  other.diary.record("elsewhere");
  diary.write("letter", [{ f: "$letter:c3", k: "letter", v: newLetter("For both of us", { at: "day", day: "2027-01-01" }, { now: 9000, seen: 1 }) }]);
  other.diary.absorb(diary.export({ newest: 1 }), { newest: 1 });
  assert.deepEqual(other.diary.letters().map((l) => [l.id, unseal(l.text), !!l.opened]).sort(), [["a1", "Hello from film 0", true], ["c3", "For both of us", false]]);
});
