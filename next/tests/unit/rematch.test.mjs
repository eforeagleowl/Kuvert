// The rematch (js/state/rematch.js): which pairs there are to draw, the draw, and where one stands.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pairs, drawPair, standing, readRematch, writeRematch } from "../../js/state/rematch.js";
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
  return { storage, catalog, store };
}

test("a rematch is a winner nobody has judged and a film it beat, with at least one of them still to watch", () => {
  const { catalog, store } = setup();
  const all = pairs(store.p, catalog);
  assert.ok(all.length > 50, "the list has many: " + all.length);
  for (const { winner, rival } of all) {
    assert.ok(catalog.isWinner(winner) && !catalog.isWinner(rival), winner.t + " / " + rival.t);
    assert.equal(winner.c, rival.c, "the same ceremony");
    assert.notEqual(winner.id, rival.id);
  }
  // Casablanca won at the 16th: every film it beat that is on the list is a rematch with it.
  const casablanca = all.filter((pair) => pair.winner.id === "1942-casablanca");
  assert.ok(casablanca.length >= 1);
  const rival = casablanca[0].rival;
  // Both watched: nothing left to watch, so it is no longer a rematch to draw (the vote alone is Stats' business).
  store.markSeen("1942-casablanca", true);
  assert.ok(pairs(store.p, catalog).some((pair) => pair.winner.id === "1942-casablanca"), "one watched: still on");
  store.markSeen(rival.id, true);
  assert.ok(!pairs(store.p, catalog).some((pair) => pair.winner.id === "1942-casablanca" && pair.rival.id === rival.id));
  // Judged already: never drawn.
  const other = all.find((pair) => pair.winner.id !== "1942-casablanca").winner;
  store.setVerdict(other.id, "yes");
  assert.ok(!pairs(store.p, catalog).some((pair) => pair.winner.id === other.id));
});

test("the draw: a year first, then one of the films its winner beat; nothing when there is nothing", () => {
  const { catalog, store } = setup();
  const all = pairs(store.p, catalog),
    years = [...new Set(all.map((pair) => pair.winner.id))];
  const first = drawPair(store.p, catalog, () => 0),
    last = drawPair(store.p, catalog, () => 0.9999);
  assert.equal(first.winner.id, years[0]);
  assert.equal(last.winner.id, years.at(-1));
  assert.equal(first.rival.id, all.find((pair) => pair.winner.id === years[0]).rival.id);
  // Every year is as likely as another, however long its ballot.
  const seen = new Map();
  let seed = 11;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  for (let i = 0; i < 4000; i++) {
    const id = drawPair(store.p, catalog, rnd).winner.id;
    seen.set(id, (seen.get(id) || 0) + 1);
  }
  assert.equal(seen.size, years.length, "every year comes up");
  const share = 4000 / years.length;
  assert.ok([...seen.values()].every((n) => n > share * 0.4 && n < share * 2), "none far more often than another");
  // Every winner judged: no rematch.
  for (const f of catalog.films) if (catalog.isWinner(f)) store.p.verdicts[f.id] = "yes";
  assert.equal(drawPair(store.p, catalog, rnd), null);
  assert.deepEqual(pairs(store.p, catalog), []);
});

test("where a rematch stands: two to watch, one to watch, the vote, over", () => {
  const { catalog, store, storage } = setup();
  const pair = drawPair(store.p, catalog, () => 0),
    rematch = { winner: pair.winner.id, rival: pair.rival.id, drawn: "2026-11-17" };
  let state = standing(store.p, catalog, rematch);
  assert.deepEqual([state.stage, state.left, state.next.id], ["watch", 2, pair.winner.id]);
  store.markSeen(pair.winner.id, true);
  state = standing(store.p, catalog, rematch);
  assert.deepEqual([state.stage, state.left, state.next.id], ["watch", 1, pair.rival.id]);
  store.markSeen(pair.rival.id, true);
  assert.equal(standing(store.p, catalog, rematch).stage, "vote");
  // The vote is a verdict in the save, as the original app keeps them: one change, one undo.
  const undo = store.judge(pair.winner.id, "no", pair.rival.id);
  assert.deepEqual([store.p.verdicts[pair.winner.id], store.p.snubs[pair.winner.id]], ["no", pair.rival.id]);
  assert.equal(standing(store.p, catalog, rematch), null, "judged: over");
  store.undo(undo);
  assert.deepEqual([store.p.verdicts[pair.winner.id], store.p.snubs[pair.winner.id]], [undefined, undefined]);
  store.judge(pair.winner.id, "yes");
  assert.deepEqual([store.p.verdicts[pair.winner.id], store.p.snubs[pair.winner.id]], ["yes", undefined]);
  store.judge(pair.winner.id, "no", pair.rival.id);
  store.judge(pair.winner.id, "yes", pair.rival.id);
  assert.equal(store.p.snubs[pair.winner.id], undefined, "a winner that deserved it has nothing that should have won instead");
  // A rematch whose film is not on the list (another list's, an old one) stands nowhere.
  assert.equal(standing(store.p, catalog, { winner: "1900-gone", rival: pair.rival.id }), null);
  assert.equal(standing(store.p, catalog, null), null);
  // Kept beside the save, and only as what it is.
  const key = "kuvert:rematch:builtin";
  writeRematch(storage, key, rematch);
  assert.deepEqual(readRematch(storage, key), rematch);
  writeRematch(storage, key, null);
  assert.equal(readRematch(storage, key), null);
  for (const bad of ["{", "[]", '{"winner":1,"rival":"x"}', '"x"']) {
    storage.setItem(key, bad);
    assert.equal(readRematch(storage, key), null, bad);
  }
  storage.setItem(key, JSON.stringify({ winner: "a", rival: "b", drawn: "yesterday", extra: 1 }));
  assert.deepEqual(readRematch(storage, key), { winner: "a", rival: "b", drawn: null });
});
