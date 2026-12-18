// The diary (js/state/diary.js): everything that happens to a list's progress, written down by comparing
// what it believes with what the save says. These hold it to the one thing it must always be: a history
// that, played back, gives exactly the save.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Store } from "../../js/state/store.js";
import { makeCatalog } from "../../js/state/catalog.js";
import { resolveList } from "../../js/data/lists.js";
import { KEYS } from "../../js/compat/keys.js";
import { Diary, factsOf, diff, fold, emptyFacts, applyChange, inverse, progressOf, turnsOf, compact, cleanEntry, inOrder } from "../../js/state/diary.js";
import { MemoryStorage } from "./helpers.mjs";

const golden = JSON.parse(readFileSync(new URL("../fixtures/golden.json", import.meta.url), "utf8"));

/** A browser: one storage, a clock that can be set, a store and the diary beside it, wired as js/main.js wires them. */
function device(storage = new MemoryStorage(), { at = "2026-11-20T20:00:00", name = null } = {}) {
  const clock = { t: new Date(at).getTime() };
  if (name) storage.setItem(KEYS.device, name);
  const list = resolveList(storage),
    store = new Store({ list, catalog: makeCatalog(list), storage, now: () => new Date(clock.t) });
  assert.equal(store.load(), null);
  const diary = new Diary({ store, storage, key: KEYS.diary(list.id), deviceKey: KEYS.device, now: () => clock.t });
  diary.refresh();
  diary.record("elsewhere");
  store.addEventListener("change", (e) => e.detail.saved && diary.record(e.detail.kind));
  return { storage, store, diary, clock, later: (minutes = 1) => (clock.t += minutes * 60000) };
}
const plain = (facts) => ({ films: Object.fromEntries([...facts.films].sort(([a], [b]) => a.localeCompare(b))), ticket: facts.ticket, ranking: facts.ranking });
/** The one thing that must always hold: the diary, played back, is the save. */
function agrees({ store, diary }, note = "") {
  assert.deepEqual(plain(fold(diary.entries)), plain(factsOf(store.p)), "the diary played back is the save " + note);
  assert.deepEqual(plain(diary.facts), plain(factsOf(store.p)), "and what it believes is the same " + note);
}
const FILMS = ["1942-casablanca", "1927-wings", "1972-the-godfather", "1976-rocky", "1939-gone-with-the-wind", "1994-forrest-gump", "1950-all-about-eve", "1962-lawrence-of-arabia"];

test("the diary restores the favorite moment independently of a note and rating", () => {
  const id = FILMS[0], d = device();
  d.store.markSeen(id, true);
  d.later();
  d.store.saveReview(id, { moment: "The fog." });
  const first = d.clock.t;
  d.later();
  d.store.saveReview(id, { note: "Play it again.", rating: 4.5 });
  d.later();
  d.store.saveReview(id, { moment: "" });
  const again = device(d.storage);
  assert.deepEqual(again.diary.progressAt(first).reviews[id], { note: "", rating: null, moment: "The fog." });
  assert.deepEqual(again.store.p.reviews[id], { note: "Play it again.", rating: 4.5 });
  for (const expected of [{ note: "Play it again.", rating: 4.5, moment: "The fog." }, { note: "", rating: null, moment: "The fog." }, undefined]) {
    again.later();
    assert.ok(again.diary.stepBack());
    assert.deepEqual(again.store.p.reviews[id], expected);
    agrees(again);
  }
  const entry = { i: "aa-1", t: 5, f: id, k: "moment" };
  assert.equal(cleanEntry({ ...entry, w: " The fog. " }).w, "The fog.");
  assert.equal(cleanEntry({ ...entry, v: {} }), null);
  assert.equal(cleanEntry({ ...entry, w: "a".repeat(241) }), null);
});

test("every action is written down as it happens: drew, watched, starred, set aside", () => {
  const d = device();
  assert.deepEqual(d.diary.entries, [], "an empty save has nothing from before");
  const drawn = d.store.draw(() => 0.3).film.id;
  d.later();
  d.store.markSeen(drawn, true);
  d.later();
  d.store.rate(drawn, 4.5);
  d.later();
  const next = d.store.draw(() => 0.6).film.id;
  d.store.skipCurrent();
  const said = turnsOf(d.diary.entries).map((turn) => turn.a + ": " + turn.entries.map((e) => e.k + (e.v === undefined ? "-" : "+")).join(" "));
  assert.deepEqual(said, ["draw: ticket+", "progress: seen+ date+ ticket-", "rating: stars+ rank+", "draw: ticket+", "progress: skipped+ ticket-"]);
  assert.equal(d.diary.entries.find((e) => e.k === "seen").f, drawn);
  assert.equal(d.diary.entries.find((e) => e.k === "skipped").f, next);
  // In order, each a minute after the one before, and signed by this browser.
  assert.deepEqual([...d.diary.entries].sort(inOrder), d.diary.entries);
  assert.ok(d.diary.entries.every((e) => e.i.startsWith(d.diary.name() + "-")));
  agrees(d);
  // And it is kept: another visit reads the same diary.
  const again = device(d.storage);
  assert.equal(again.diary.entries.length, d.diary.entries.length);
  agrees(again, "after a reload");
});

test("what was there before the diary began is filed under the evening each film was watched", () => {
  const storage = new MemoryStorage({ "kuvert:v4": golden.builtin.full.browser });
  const d = device(storage);
  agrees(d, "on the first comparison");
  const p = d.store.p;
  assert.ok(p.seen.size > 3, "the save has films in it");
  assert.ok(d.diary.entries.every((e) => e.a === "before" && e.w === undefined));
  for (const e of d.diary.entries.filter((x) => x.k === "seen")) {
    const day = p.dates[e.f];
    if (day) assert.equal(e.t, new Date(day + "T20:00:00").getTime(), e.f + " on its evening");
    else assert.ok(e.t === 0 || e.t === Date.parse(p.stamps[e.f]), e.f + " on no known day, or when the save says it last changed");
  }
  assert.ok(d.diary.entries.every((e) => e.t <= d.clock.t), "nothing is filed in the future");
  // The save itself was not touched by any of it.
  assert.equal(storage.getItem("kuvert:v4"), golden.builtin.full.browser);
  // Looking back: on an evening halfway through, only the films watched by then.
  const days = Object.values(p.dates).sort(),
    middle = days[Math.floor(days.length / 2)],
    then = d.diary.progressAt(new Date(middle + "T23:59:59").getTime());
  const by = [...p.seen].filter((id) => !p.dates[id] || p.dates[id] <= middle);
  assert.deepEqual([...then.seen].sort(), by.sort());
  assert.ok(then.seen.size < p.seen.size);
});

test("whatever changes the save, and however, the next comparison writes it down", () => {
  const d = device();
  d.store.markSeen(FILMS[0], true);
  // Another tab (or the Kuvert at the site's root) writes the save without knowing of any diary.
  const other = new Store({ list: d.store.list, catalog: d.store.catalog, storage: d.storage, now: () => new Date(d.clock.t) });
  other.load();
  other.markSeen(FILMS[1], true);
  other.rate(FILMS[0], 3);
  d.later(5);
  d.store.reconcileStorage();
  d.diary.record("elsewhere");
  agrees(d, "after another tab's changes");
  assert.deepEqual(d.diary.entries.filter((e) => e.a === "elsewhere").map((e) => e.f + " " + e.k).sort(), [FILMS[0] + " rank", FILMS[0] + " stars", FILMS[1] + " date", FILMS[1] + " seen"].sort());
  // A restore, a reset, a Letterboxd import: all of them only ever change the save.
  d.later();
  const backup = d.store.data();
  d.store.reset();
  agrees(d, "after clearing everything");
  d.later();
  d.store.restore({ ...backup, seen: backup.seen, dates: backup.dates }, "replace");
  agrees(d, "after restoring a backup");
  d.later();
  d.store.applyLetterboxd({ ratings: [[FILMS[1], 4]], dates: [[FILMS[0], "2026-01-05"]], prefill: [[FILMS[2], { rating: 5, date: "2025-12-31" }]] });
  agrees(d, "after a Letterboxd import");
  assert.equal(d.diary.facts.films.get(FILMS[2]).lbx.rating, 5);
});

test("a thousand things done at random: the diary played back is always the save, and so is every step back", () => {
  let seed = 20261202;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const d = device();
  const ids = d.store.catalog.films.slice(0, 40).map((f) => f.id);
  const things = [
    () => d.store.draw(rnd),
    () => d.store.markSeen(pick(ids), true),
    () => d.store.markSeen(pick(ids), true, { date: "2026-0" + (1 + Math.floor(rnd() * 9)) + "-1" + Math.floor(rnd() * 9) }),
    () => d.store.markSeen(pick(ids), true, { date: null }),
    () => d.store.markSeen(pick(ids), false),
    () => d.store.rate(pick(ids), pick([null, 0.5, 2, 3.5, 4, 5])),
    () => d.store.saveReview(pick(ids), { note: pick(["", "Loved it.", "Too long"]), rating: pick([null, 3, 4.5]), verdict: pick([undefined, "yes", "no", "unsure", ""]), snub: pick(["", ids[3]]) }),
    () => d.store.setVerdict(pick(ids), pick(["yes", "no", "unsure"])),
    () => d.store.toggleShelf(pick(ids)),
    () => d.store.setMoods(pick(ids), pick([[], ["Funny"], ["Tense", "Dark"]])),
    () => d.store.skipCurrent(),
    () => d.store.putBack(),
    () => d.store.pick(pick(ids)),
    () => d.store.setDate(pick(ids), pick([null, "2026-03-03", "2025-12-24"])),
    () => d.store.moveRank(pick(ids), pick([-1, 1, 3])),
    () => d.store.rankByStars(),
    () => d.store.removeFromRanking(pick(ids)),
    () => d.store.placeInRanking(pick([...d.store.p.seen]) || ids[0]),
    () => d.diary.stepBack(),
    () => d.diary.stepBack(),
  ];
  for (let n = 0; n < 1000; n++) {
    d.later(Math.floor(rnd() * 3));
    try {
      pick(things)();
    } catch (e) {
      if (!/placeInRanking|undefined/.test(String(e.stack))) throw e;
    }
    if (n % 25 === 0 || n > 985) agrees(d, "after " + (n + 1) + " things");
  }
  agrees(d, "at the end");
  // Read again from storage, it is the same diary.
  agrees(device(d.storage), "read back");
  // And stepping all the way back, turn by turn, ends where it began: nothing.
  let steps = 0;
  while (d.diary.stepBack()) {
    if (++steps % 40 === 0) agrees(d, "stepping back, " + steps);
    assert.ok(steps < 5000, "stepping back ends");
  }
  agrees(d, "with every turn stepped back");
  assert.equal(d.store.p.seen.size, 0);
  assert.deepEqual(plain(factsOf(d.store.p)), plain(emptyFacts()));
});

test("stepping back takes back one whole turn, the latest that still stands, any time later", () => {
  const d = device();
  d.store.pick(FILMS[0]);
  d.later();
  d.store.markSeen(FILMS[0], true);
  d.later();
  d.store.rate(FILMS[0], 4);
  d.later();
  d.store.rate(FILMS[0], 5);
  // Days later, in another visit.
  const next = device(d.storage, { at: "2026-12-24T18:00:00" });
  assert.equal(next.diary.lastTurn().a, "rating");
  let step = next.diary.stepBack();
  assert.equal(next.store.p.reviews[FILMS[0]].rating, 4, "the stars it had before");
  assert.equal(step.turn.entries[0].v, 5);
  // The step itself is in the diary, and names the turn it took back.
  const undo = next.diary.turns().at(-1);
  assert.equal(undo.a, "undo");
  assert.equal(undo.u, step.turn.id);
  // The store's own undo puts it forward again; the turn stands once more, and can be stepped back again.
  next.store.undo(step.undo);
  assert.equal(next.store.p.reviews[FILMS[0]].rating, 5);
  agrees(next);
  step = next.diary.stepBack();
  assert.equal(next.store.p.reviews[FILMS[0]].rating, 4);
  // On back: the first stars (and the place in the ranking they gave), then the watching, then the draw.
  next.diary.stepBack();
  assert.equal(next.store.p.reviews[FILMS[0]], undefined);
  assert.deepEqual(next.store.p.rankings, []);
  next.diary.stepBack();
  assert.equal(next.store.p.seen.has(FILMS[0]), false);
  assert.equal(next.store.p.current, FILMS[0], "back on tonight's ticket, where it was");
  next.diary.stepBack();
  assert.equal(next.store.p.current, null);
  assert.equal(next.diary.stepBack(), null, "nothing left to take back");
  agrees(next);
});

test("a turn that something later has changed is passed over; what the other device did is never stepped back", () => {
  const d = device();
  d.store.markSeen(FILMS[0], true);
  d.later();
  d.store.toggleShelf(FILMS[1]);
  d.later();
  d.store.toggleShelf(FILMS[1]);
  d.later();
  // A change taken back at once with the toast's Undo is not offered again: verdict, then Undo.
  const toast = d.store.setVerdict(FILMS[0], "yes");
  d.store.undo(toast);
  assert.equal(d.store.p.verdicts[FILMS[0]], undefined);
  d.later();
  // And the other device watched a film: not a turn of yours.
  const other = new Store({ list: d.store.list, catalog: d.store.catalog, storage: d.storage, now: () => new Date(d.clock.t) });
  other.load();
  other.markSeen(FILMS[2], true);
  d.store.reconcileStorage();
  d.diary.record("sync");
  const turn = d.diary.lastTurn();
  assert.deepEqual([turn.a, turn.entries[0].f, turn.entries[0].k, turn.entries[0].v], ["progress", FILMS[1], "shelf", undefined], "the latest turn of yours that stands: taking it off the shelf");
  d.diary.stepBack();
  assert.equal(d.store.p.shelf.has(FILMS[1]), true);
  d.diary.stepBack();
  assert.equal(d.store.p.shelf.has(FILMS[1]), false);
  d.diary.stepBack();
  assert.deepEqual([...d.store.p.seen], [FILMS[2]], "your own watch is taken back; the other device's stays");
  assert.equal(d.diary.stepBack(), null);
  agrees(d);
});

test("two devices put their diaries together: each ends with every entry of both, in the same order", () => {
  const a = device(new MemoryStorage(), { name: "aaaaaa" }),
    b = device(new MemoryStorage(), { name: "bbbbbb", at: "2026-11-20T20:00:30" });
  a.store.markSeen(FILMS[0], true);
  a.later();
  a.store.rate(FILMS[0], 4);
  b.store.markSeen(FILMS[1], true);
  b.later(3);
  b.store.rate(FILMS[1], 2.5);
  // B takes A's copy as sync does: the other diary first, then the other progress, merged film by film.
  const lacking = b.diary.absorb(a.diary.export());
  assert.equal(lacking, true, "B holds entries A lacks, so B's copy is to be sent");
  b.store.applyRemote(structuredCloneData(a.store), "merge");
  agrees(b, "on B after the merge");
  assert.deepEqual([...b.store.p.seen].sort(), [FILMS[0], FILMS[1]].sort());
  // A's own entries already said what A did. All that is left to write down is what the merge itself decided:
  // the ranking is one choice, the newer one wins, and B's was newer (js/state/merge.js).
  assert.deepEqual(b.diary.entries.filter((e) => e.a === "sync").map((e) => e.k), ["rank"]);
  assert.deepEqual(b.store.p.rankings, [FILMS[1]]);
  // And A takes B's.
  assert.equal(a.diary.absorb(b.diary.export()), false, "A has nothing B lacks now");
  a.store.applyRemote(structuredCloneData(b.store), "merge");
  agrees(a, "on A after the merge");
  assert.deepEqual(a.diary.entries, b.diary.entries, "one diary on both");
  assert.deepEqual([...new Set(a.diary.entries.map((e) => e.i.split("-")[0]))].sort(), ["aaaaaa", "bbbbbb"]);
  // Taking in the same copy again changes nothing.
  const before = JSON.stringify(a.diary.entries);
  a.diary.absorb(b.diary.export());
  assert.equal(JSON.stringify(a.diary.entries), before);
});
const structuredCloneData = (store) => JSON.parse(JSON.stringify(store.data()));

test("two devices change the same film: the save decides as it always did, and the diary says what it decided", () => {
  const a = device(new MemoryStorage(), { name: "aaaaaa" }),
    b = device(new MemoryStorage(), { name: "bbbbbb" });
  a.store.markSeen(FILMS[0], true);
  b.diary.absorb(a.diary.export());
  b.store.applyRemote(structuredCloneData(a.store), "replace");
  // Both rate it; B later, so B's stars win film by film.
  a.later(1);
  a.store.rate(FILMS[0], 2);
  b.later(2);
  b.store.rate(FILMS[0], 5);
  a.diary.absorb(b.diary.export());
  a.store.applyRemote(structuredCloneData(b.store), "merge");
  assert.equal(a.store.p.reviews[FILMS[0]].rating, 5);
  agrees(a, "on A");
  b.diary.absorb(a.diary.export());
  b.store.applyRemote(structuredCloneData(a.store), "merge");
  agrees(b, "on B");
  assert.equal(b.store.p.reviews[FILMS[0]].rating, 5);
});

test("the pieces: a change and its inverse, facts and progress, an order that never depends on who sorts", () => {
  const facts = emptyFacts();
  const changes = [
    { f: "a", k: "seen", v: true },
    { f: "a", k: "stars", v: 4.5 },
    { f: "a", k: "rank", v: 0 },
    { f: "b", k: "seen", v: true },
    { f: "b", k: "rank", v: 0 },
    { f: "$current", k: "ticket", v: ["c", "2026-11-20"] },
    { f: "a", k: "moods", v: ["Funny"] },
  ];
  for (const change of changes) applyChange(facts, change);
  assert.deepEqual(plain(facts), { films: { a: { seen: true, stars: 4.5, moods: ["Funny"] }, b: { seen: true } }, ticket: ["c", "2026-11-20"], ranking: ["b", "a"] });
  // Facts → progress → facts.
  assert.deepEqual(plain(factsOf(progressOf(facts))), plain(facts));
  // diff() finds exactly what differs, and its inverses lead back.
  const later = structuredClone({ ...plain(facts) });
  const next = fold(changes.map((c, i) => ({ i: "x-" + (i + 1).toString(36), t: i, ...c })));
  applyChange(next, { f: "a", k: "stars", v: 2 });
  applyChange(next, { f: "b", k: "rank" });
  applyChange(next, { f: "$current", k: "ticket" });
  const found = diff(facts, next);
  assert.deepEqual(found, [{ f: "a", k: "stars", v: 2, w: 4.5 }, { f: "$current", k: "ticket", w: ["c", "2026-11-20"] }, { f: "b", k: "rank", w: 0 }]);
  for (const change of [...found].reverse()) applyChange(next, inverse(change));
  assert.deepEqual(plain(next), later);
  // One film moved in a long ranking is one small change; a reshuffle is the whole order.
  const order = (list) => ({ ...emptyFacts(), ranking: list });
  assert.deepEqual(diff(order(["a", "b", "c", "d"]), order(["a", "d", "b", "c"])), [{ f: "d", k: "rank", v: 1, w: 3 }]);
  assert.deepEqual(diff(order(["a", "b", "c"]), order(["c", "b", "a"])), [{ f: "$ranking", k: "order", v: ["c", "b", "a"], w: ["a", "b", "c"] }]);
  // Entries sort the same whoever sorts them: by time, then by whose, then by which (10 after 9, not before).
  const mixed = [{ i: "bb-2", t: 5 }, { i: "aa-a", t: 5 }, { i: "aa-9", t: 5 }, { i: "zz-1", t: 1 }];
  assert.deepEqual([...mixed].sort(inOrder).map((e) => e.i), ["zz-1", "aa-9", "aa-a", "bb-2"]);
  assert.deepEqual([...mixed].reverse().sort(inOrder).map((e) => e.i), ["zz-1", "aa-9", "aa-a", "bb-2"]);
});

test("what comes from a file or another device is read as entries and nothing else", () => {
  assert.equal(cleanEntry(null), null);
  assert.equal(cleanEntry({ i: "no id", t: 1, f: "a", k: "seen" }), null);
  assert.equal(cleanEntry({ i: "aa-1", t: -5, f: "a", k: "seen" }), null);
  assert.equal(cleanEntry({ i: "aa-1", t: 5, f: "", k: "seen" }), null);
  assert.deepEqual(cleanEntry({ i: "aa-1", t: 5.9, f: "a", k: "seen", v: true, extra: "<script>", n: "aa-1", a: "progress" }), { i: "aa-1", t: 5, n: "aa-1", a: "progress", f: "a", k: "seen", v: true });
  assert.equal(cleanEntry({ i: "aa-1", t: 5, f: "a", k: "note", v: "x".repeat(7000) }).v, undefined, "a value too long to be one is dropped");
  const d = device();
  d.diary.absorb({ entries: [{ i: "zz-1", t: 10, f: FILMS[0], k: "seen", v: true }, "junk", { i: "bad" }, null] });
  assert.equal(d.diary.entries.length, 1);
  // The save doesn't have that film watched: the next comparison says so, as something that changed elsewhere.
  d.diary.record("sync");
  agrees(d);
});

test("a very long diary lets go of how its oldest part came about, and keeps where it stood", () => {
  let n = 0;
  const mint = () => "cc-" + (++n).toString(36);
  const entries = [];
  for (let i = 0; i < 60; i++) {
    const f = "film-" + (i % 12);
    entries.push({ i: mint(), t: 1000 + i * 10, n: "x", a: "progress", f, k: "seen", v: i % 24 < 12 ? true : undefined });
    entries.push({ i: mint(), t: 1005 + i * 10, n: "x", a: "rating", f, k: "stars", v: (i % 9) / 2 + 0.5 });
  }
  entries.push({ i: mint(), t: 1001, n: "l", a: "letter", f: "$letter:one", k: "letter", v: { text: "Hello", opens: { films: 10 } } });
  entries.sort(inOrder);
  const small = compact(entries, 30, mint);
  assert.ok(small.length < entries.length);
  assert.deepEqual(plain(fold(small)), plain(fold(entries)), "the facts are the same");
  assert.deepEqual([...fold(small).letters.keys()], ["$letter:one"], "a letter is never let go");
  assert.deepEqual(small.slice(-30), entries.slice(-30), "the latest entries are untouched");
  assert.ok(small.slice(0, -30).every((e) => e.a === "before" || e.k === "letter"));
});

test("letters to yourself are the diary's own: written, kept through an erase, opened", () => {
  const d = device();
  d.store.markSeen(FILMS[0], true);
  d.later();
  d.diary.write("letter", [{ f: "$letter:abc", k: "letter", v: { text: "Dear me", opens: { films: 10 }, written: "2026-11-20" } }]);
  assert.deepEqual(d.diary.letters(), [{ id: "abc", text: "Dear me", opens: { films: 10 }, written: "2026-11-20", opened: null }]);
  agrees(d, "with a letter in the diary");
  d.later();
  d.diary.erase();
  assert.equal(d.diary.letters().length, 1);
  assert.ok(d.diary.entries.filter((e) => e.k !== "letter").every((e) => e.a === "before"), "what stands is found again as it was the first time");
  agrees(d, "after an erase");
  d.diary.write("letter", [{ f: "$letter:abc", k: "opened", v: "2027-01-01" }]);
  assert.equal(d.diary.letters()[0].opened, "2027-01-01");
  // A letter is not a turn to step back.
  assert.equal(d.diary.lastTurn(), null);
});

test("a save that couldn't be read is not what happened: nothing is written down until it is restored", () => {
  const storage = new MemoryStorage({ "kuvert:v4": "{ not json" });
  const list = resolveList(storage),
    store = new Store({ list, catalog: makeCatalog(list), storage });
  assert.ok(store.load());
  const diary = new Diary({ store, storage, key: KEYS.diary(list.id) });
  diary.refresh();
  assert.deepEqual(diary.record("elsewhere"), []);
  assert.equal(storage.getItem(KEYS.diary(list.id)), null);
});

test("what changed elsewhere is filed film by film, at the moment the save says each film changed", () => {
  const d = device();
  d.store.markSeen(FILMS[0], true);
  // The Kuvert at the site's root keeps no diary. Over the next days, while this one is closed, it is used.
  const other = new Store({ list: d.store.list, catalog: d.store.catalog, storage: d.storage, now: () => new Date(d.clock.t) });
  other.load();
  d.later(24 * 60);
  const monday = d.clock.t;
  other.markSeen(FILMS[1], true);
  d.later(48 * 60);
  const wednesday = d.clock.t;
  other.markSeen(FILMS[2], true);
  other.rate(FILMS[0], 3);
  // Three days on, this Kuvert opens again.
  d.later(72 * 60);
  const again = device(d.storage, { at: new Date(d.clock.t).toISOString() });
  agrees(again, "after the days away");
  const elsewhere = turnsOf(again.diary.entries).filter((turn) => turn.a === "elsewhere");
  assert.deepEqual(
    elsewhere.map((turn) => [turn.entries[0].f, turn.entries.map((e) => e.k).join(" ")]),
    [
      [FILMS[1], "seen date"],
      [FILMS[2], "seen date"],
      [FILMS[0], "stars rank"],
    ],
    "a turn for each film, in the order they happened",
  );
  assert.equal(elsewhere[0].t, monday, "on the day it was watched, not the day this Kuvert heard of it");
  assert.ok(elsewhere[1].t >= wednesday && elsewhere[1].t < wednesday + 10 && elsewhere[2].t < wednesday + 10);
  // Looking back at Tuesday shows Monday's film and not Wednesday's.
  assert.deepEqual([...again.diary.progressAt(monday + 24 * 3600e3).seen].sort(), [FILMS[0], FILMS[1]].sort());
  // None of it is a turn of yours to step back: the latest of those is still the first film.
  assert.equal(again.diary.lastTurn().entries[0].f, FILMS[0]);

  // A save whose own record runs behind the diary (a clock set back, an old copy put in place): what it says
  // is never filed before what the diary already holds about that film, and the diary still ends as the save.
  again.later();
  again.store.markSeen(FILMS[3], true);
  const marked = again.diary.entries.at(-1).t;
  const raw = JSON.parse(again.storage.getItem("kuvert:v4"));
  raw.seen = raw.seen.filter((id) => id !== FILMS[3]);
  delete raw.dates[FILMS[3]];
  raw.stamps[FILMS[3]] = "2026-01-01T00:00:00.000Z";
  again.storage.setItem("kuvert:v4", JSON.stringify(raw));
  const third = device(again.storage, { at: new Date(again.clock.t + 60000).toISOString() });
  agrees(third, "after a save that runs behind");
  const unmarked = third.diary.entries.filter((e) => e.f === FILMS[3] && e.k === "seen").at(-1);
  assert.ok(unmarked.v === undefined && unmarked.t > marked);
});

test("with sync only the latest entries travel, and every letter; a backup carries the whole diary", () => {
  const a = device(new MemoryStorage(), { name: "aaaaaa" });
  a.diary.write("letter", [{ f: "$letter:one", k: "letter", v: { text: "Dear me", opens: { films: 100 }, written: "2026-11-20" } }]);
  for (const id of FILMS) {
    a.later();
    a.store.markSeen(id, true);
  }
  const all = a.diary.export(),
    tail = a.diary.export({ newest: 4 });
  assert.equal(all.entries.length, a.diary.entries.length);
  assert.deepEqual(tail.entries.map((e) => e.k), ["letter", "seen", "date", "seen", "date"], "the letter, and the four latest");
  // A device that has all of it lacks nothing of the tail, and a device sent the tail has what was sent.
  const b = device(new MemoryStorage(), { name: "bbbbbb" });
  assert.equal(b.diary.absorb(tail, { newest: 4 }), false, "B has nothing of its own to send");
  assert.equal(b.diary.letters().length, 1);
  assert.equal(a.diary.absorb(b.diary.export({ newest: 4 }), { newest: 4 }), false, "A's latest four are all on B: nothing to send");
  // One more thing done on A: now its tail holds what B lacks.
  a.later();
  a.store.rate(FILMS[0], 5);
  assert.equal(a.diary.absorb(b.diary.export({ newest: 4 }), { newest: 4 }), true);
  // B takes A's progress as sync does. What the tail didn't tell, the comparison does, film by film.
  b.diary.absorb(a.diary.export({ newest: 4 }), { newest: 4 });
  b.store.applyRemote(structuredCloneData(a.store), "replace");
  agrees(b, "on B, sent only the tail");
  assert.deepEqual([...b.store.p.seen].sort(), [...FILMS].sort());
  assert.ok(b.diary.entries.some((e) => e.a === "sync"), "the films the tail left out were written down from the progress itself");
});

test("when the browser's storage is full it is the diary that gives way, never the save", () => {
  // A storage that holds so many characters and no more.
  class Small extends MemoryStorage {
    limit = Infinity;
    setItem(k, v) {
      const size = [...this.map].reduce((n, [key, value]) => n + (key === k ? 0 : key.length + value.length), 0) + k.length + String(v).length;
      if (size > this.limit) throw Object.assign(new Error("full"), { name: "QuotaExceededError" });
      super.setItem(k, v);
    }
  }
  const storage = new Small();
  const d = device(storage);
  d.store.makeRoom = () => d.diary.release(); // as js/main.js wires it
  const ids = d.store.catalog.films.slice(0, 60).map((f) => f.id);
  // An evening of drawing again and again: a long diary, most of it tickets that were replaced.
  let seed = 7;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  for (let i = 0; i < 200; i++) {
    d.later();
    d.store.draw(rnd);
  }
  const key = KEYS.diary(d.store.list.id);
  const used = () => [...storage.map].reduce((n, [k, v]) => n + k.length + v.length, 0);
  assert.equal(d.diary.broken, false);
  assert.ok(d.diary.entries.length >= 190);
  // Room for a little more, and then none: the diary folds its older half together, and fits again.
  storage.limit = used() + 300;
  for (let i = 0; i < 10; i++) {
    d.later();
    d.store.draw(rnd);
  }
  assert.ok(d.diary.entries.length < 150, "the older half is folded together");
  assert.equal(d.diary.broken, false);
  assert.equal(storage.getItem(key), d.diary.raw, "and it is in storage still");
  assert.equal(d.store.storageOK, true, "the save went on being written");
  agrees(d, "after folding to fit");
  // No room even for that, and the save itself needs some: the diary gives up its place for it, and goes on
  // in memory until the page closes.
  storage.limit = used() - storage.getItem(key).length + 600;
  d.later();
  d.store.markSeen(ids[0], true);
  assert.equal(d.store.storageOK, true, "the save was not refused");
  assert.equal(d.store.dirty, false);
  assert.ok(JSON.parse(storage.getItem("kuvert:v4")).seen.includes(ids[0]));
  assert.equal(d.diary.broken, true);
  assert.equal(storage.getItem(key), null, "the diary gave up its place");
  agrees(d, "in memory");
  d.later();
  d.store.rate(ids[0], 4);
  assert.equal(d.store.storageOK, true);
  agrees(d, "and it goes on there");
  assert.equal(d.diary.stepBack().turn.a, "rating", "stepping back still works");
  // Next visit: the diary starts again from how things stand, as it did the first time.
  storage.limit = Infinity;
  const again = device(storage);
  agrees(again, "starting again");
  assert.equal(again.diary.broken, false);
});
