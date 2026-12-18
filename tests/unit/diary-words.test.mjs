// The diary in words (js/state/diary-words.js): each turn as a sentence, and the turns as the list the
// diary's page shows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Store } from "../../js/state/store.js";
import { makeCatalog } from "../../js/state/catalog.js";
import { resolveList } from "../../js/data/lists.js";
import { KEYS } from "../../js/compat/keys.js";
import { Diary } from "../../js/state/diary.js";
import { say, listed } from "../../js/state/diary-words.js";
import { MemoryStorage } from "./helpers.mjs";

const golden = JSON.parse(readFileSync(new URL("../fixtures/golden.json", import.meta.url), "utf8"));

function device(storage = new MemoryStorage(), at = "2026-11-20T20:00:00") {
  const clock = { t: new Date(at).getTime() };
  const list = resolveList(storage),
    catalog = makeCatalog(list),
    store = new Store({ list, catalog, storage, now: () => new Date(clock.t) });
  store.load();
  const diary = new Diary({ store, storage, key: KEYS.diary(list.id), deviceKey: KEYS.device, now: () => clock.t });
  diary.record("elsewhere");
  store.addEventListener("change", (e) => e.detail.saved && diary.record(e.detail.kind));
  return { storage, store, catalog, diary, clock, later: (minutes = 1) => (clock.t += minutes * 60000) };
}
const A = "1942-casablanca",
  B = "1927-wings",
  C = "1972-the-godfather";

test("each turn says what it was", () => {
  const d = device();
  const does = [
    [() => d.store.pick(A), "Drew Casablanca"],
    [() => d.store.pick(B), "Drew Wings instead of Casablanca"],
    [() => d.store.putBack(), "Put Wings back in the envelope"],
    [() => d.store.pick(A), "Drew Casablanca"],
    [() => d.store.skipCurrent(), "Set Casablanca aside"],
    [() => d.store.markSeen(A, true), "Watched Casablanca"],
    [() => d.store.rate(A, 4.5), "Gave Casablanca ★★★★½"],
    [() => d.store.rate(A, null), "Took the stars off Casablanca"],
    [() => d.store.saveReview(A, { note: "The ending.", rating: null }), "Wrote a line on Casablanca"],
    [() => d.store.saveReview(A, { note: "", rating: null }), "Removed the line on Casablanca"],
    [() => d.store.saveReview(A, { moment: "The fog." }), "Saved a favorite moment from Casablanca"],
    [() => d.store.saveReview(A, { moment: "" }), "Removed a favorite moment from Casablanca"],
    [() => d.store.setDate(A, "2026-11-01"), "Dated Casablanca: 1 Nov 2026"],
    [() => d.store.setVerdict(A, "no"), "Casablanca: didn't deserve it"],
    [() => d.store.setVerdict(A, ""), "Casablanca: verdict cleared"],
    [() => d.store.toggleShelf(A), "Put Casablanca on the shelf"],
    [() => d.store.toggleShelf(A), "Took Casablanca off the shelf"],
    [() => d.store.setMoods(A, ["cozy"]), "Changed the moods of Casablanca"],
    [() => d.store.markSeen(B, true, { date: "2026-10-31" }), "Watched Wings (Sat, 31 Oct 2026)"],
    [() => d.store.markSeen(C, true, { date: null }), "Had already seen The Godfather"],
    [() => d.store.placeInRanking(B), /^(Placed|Moved) Wings (at|to) #\d in the ranking$/],
    [() => d.store.markSeen(B, false), "Marked Wings unwatched"],
  ];
  for (const [act, expected] of does) {
    d.later();
    const before = d.diary.entries.length;
    act();
    assert.ok(d.diary.entries.length > before, "something was written down for: " + expected);
    const said = say(d.diary.turns().at(-1), d);
    if (expected instanceof RegExp) assert.match(said, expected);
    else assert.equal(said, expected);
  }
  // A step back names what it took back; so does the list, which also marks the turn as taken back.
  d.later();
  const step = d.diary.stepBack();
  assert.equal(say(step.turn, d), "Marked Wings unwatched");
  const items = listed(d);
  assert.equal(items[0].text, "Stepped back: Marked Wings unwatched");
  assert.equal(items[0].undo, true);
  assert.deepEqual([items[1].text, items[1].taken], ["Marked Wings unwatched", true]);
  assert.ok(items.slice(2).every((item) => !item.taken));
  // Newest first, each with its moment.
  assert.deepEqual(items.map((item) => item.t), [...items.map((item) => item.t)].sort((a, b) => b - a));
});

test("several films at once, and what nobody did here: a restore, the other device, another tab", () => {
  const d = device();
  d.store.markSeen(A, true);
  d.later();
  const backup = d.store.data();
  d.store.reset();
  assert.equal(say(d.diary.turns().at(-1), d), "Cleared all progress");
  d.later();
  d.store.markSeen(B, true);
  d.store.markSeen(C, true);
  d.later();
  d.store.restore({ ...backup }, "replace");
  assert.equal(say(d.diary.turns().at(-1), d), "Restored a backup: changes to 3 films");
  // The other device's progress arrives: each film is a line of its own.
  d.later();
  const remote = JSON.parse(JSON.stringify(d.store.data()));
  remote.seen.push("1976-rocky", "1994-forrest-gump");
  remote.dates["1976-rocky"] = "2026-11-19";
  remote.dates["1994-forrest-gump"] = "2026-11-20";
  remote.stamps["1976-rocky"] = "2026-11-19T21:00:00.000Z";
  remote.stamps["1994-forrest-gump"] = "2026-11-20T19:00:00.000Z";
  d.store.applyRemote(remote, "replace");
  const sync = d.diary.turns().filter((turn) => turn.a === "sync");
  assert.deepEqual(sync.map((turn) => say(turn, d)).sort(), ["From another device: Watched Forrest Gump", "From another device: Watched Rocky"]);
  // Something this Kuvert only finds out about: the Kuvert at the site's root rated a film.
  const other = new Store({ list: d.store.list, catalog: d.catalog, storage: d.storage, now: () => new Date(d.clock.t) });
  other.load();
  d.later();
  other.rate(A, 5);
  d.store.reconcileStorage();
  d.diary.record("elsewhere");
  assert.equal(say(d.diary.turns().at(-1), d), "Changed elsewhere: Gave Casablanca ★★★★★");
  // A film that has since left the list still has its line.
  assert.equal(say({ a: "progress", u: null, t: d.clock.t, entries: [{ f: "1900-gone", k: "skipped", v: true }] }, d), "Set a film that has left this list aside");
  // Letters are the diary's own.
  d.diary.write("letter", [{ f: "$letter:a", k: "letter", v: { text: "Dear me" } }]);
  assert.equal(say(d.diary.turns().at(-1), d), "Wrote a letter to yourself");
});

test("what was there before the diary began is listed film by film, on the evening each was watched", () => {
  const d = device(new MemoryStorage({ "kuvert:v4": golden.builtin.full.browser }), "2026-12-02T20:00:00");
  const items = listed(d);
  const watched = [...d.store.p.seen].filter((id) => d.catalog.byId.has(id));
  assert.equal(items.length, watched.length, "one line for each film watched: nothing for a shelf, a mood or the ticket");
  assert.ok(items.every((item) => item.before && !item.time && !item.taken));
  const sunset = items.find((item) => item.film === "1950-sunset-boulevard");
  assert.match(sunset.text, /^Watched Sunset Boulevard/);
  assert.equal(new Date(sunset.t).toISOString().slice(0, 10), "2026-01-01");
  // A film with no date had been seen already: it has no evening.
  const undated = items.filter((item) => !d.store.p.dates[item.film]);
  assert.ok(undated.length > 0);
  assert.ok(undated.every((item) => /^Had already seen /.test(item.text)));
});
