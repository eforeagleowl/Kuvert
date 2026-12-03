// The evening in three acts, as arithmetic (js/state/showtime.js), and what the horse makes of a film
// (js/ui/costumes.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readPlan, writePlan, emptyPlan, nextAt, fieldTime, timeline, begin, pause, resume, ics, icsLocal, PLAN_LASTS } from "../../js/state/showtime.js";
import { costumeFor, COSTUMES, SAYS, WEARS } from "../../js/ui/costumes.js";
import { onThisDay } from "../../js/state/memory.js";
import { emptyProgress } from "../../js/state/merge.js";
import { MemoryStorage } from "./helpers.mjs";

const at = (text) => new Date(text).getTime();
const MIN = 60000;

test("a start time is the next time the clock says so: tonight, or tomorrow once it is well past", () => {
  const now = at("2026-11-17T19:40:00");
  assert.equal(nextAt("20:30", now), at("2026-11-17T20:30:00"));
  assert.equal(nextAt("19:30", now), at("2026-11-17T19:30:00"), "ten minutes ago is still tonight's");
  assert.equal(nextAt("18:00", now), at("2026-11-18T18:00:00"), "long past: tomorrow");
  assert.equal(nextAt("00:15", at("2026-11-17T23:50:00")), at("2026-11-18T00:15:00"));
  assert.equal(nextAt("9:05", at("2026-11-17T08:00:00")), at("2026-11-17T09:05:00"));
  for (const bad of ["", "25:00", "20:61", "soon", null]) assert.equal(nextAt(bad, now), null);
  assert.equal(fieldTime(at("2026-11-17T20:30:00")), "20:30");
  assert.equal(fieldTime(at("2026-11-17T07:05:00")), "07:05");
});

test("the evening's timeline: before, the film, an intermission that moves the end, the end", () => {
  const start = at("2026-11-17T20:30:00");
  let plan = { ...emptyPlan("film"), starts: start };
  // Before: it ends a running time after it starts.
  assert.deepEqual(timeline(plan, 131, at("2026-11-17T19:40:00")), { act: "before", start, end: start + 131 * MIN, watched: 0, left: 131, half: false, pauseLeft: 0 });
  assert.deepEqual(timeline(emptyPlan("film"), 131, start), { act: "before", start: null, end: null, watched: 0, left: 131, half: false, pauseLeft: 0 });
  assert.equal(timeline(plan, 0, start).end, null, "no running time, no end");
  // Lights down, five minutes late.
  const began = start + 5 * MIN;
  plan = begin(plan, began);
  assert.equal(begin(plan, began + 99 * MIN).began, began, "begun once");
  let line = timeline(plan, 131, began + 40 * MIN);
  assert.deepEqual([line.act, line.watched, line.left, line.end, line.half], ["film", 40, 91, began + 131 * MIN, false]);
  assert.equal(timeline(plan, 131, began + 66 * MIN).half, true, "past the middle");
  // An intermission of ten minutes, forty minutes in.
  const pausedAt = began + 40 * MIN;
  plan = pause(plan, 10, pausedAt);
  line = timeline(plan, 131, pausedAt + 3 * MIN + 20000);
  assert.deepEqual([line.act, line.pauseLeft, line.watched, line.left], ["pause", 400, 40, 91], "the film stands still");
  assert.equal(line.end, began + 141 * MIN, "and its end has moved by the whole break");
  // Back after six minutes: the break counts for what it took.
  plan = resume(plan, pausedAt + 6 * MIN);
  assert.deepEqual([plan.paused, plan.pauseFrom, plan.pauseUntil], [6 * MIN, null, null]);
  line = timeline(plan, 131, pausedAt + 16 * MIN);
  assert.deepEqual([line.act, line.watched, line.left, line.end], ["film", 50, 81, began + 137 * MIN]);
  // A break left to run out counts for its full length, however late anyone looks.
  const whole = resume(pause(begin(emptyPlan("film"), began), 10, pausedAt), pausedAt + 45 * MIN);
  assert.equal(whole.paused, 10 * MIN);
  // The end: nothing left, and no negative minutes.
  assert.equal(timeline(plan, 131, began + 300 * MIN).left, 0);
  // A film of unknown length still runs.
  assert.deepEqual([timeline(plan, 0, pausedAt + 16 * MIN).left, timeline(plan, 0, pausedAt + 16 * MIN).end], [null, null]);
});

test("tonight's plan is kept for tonight's film, and let go with the evening", () => {
  const storage = new MemoryStorage(),
    key = "kuvert:evening:builtin",
    now = at("2026-11-17T21:00:00");
  assert.deepEqual(readPlan(storage, key, "a", now), emptyPlan("a"));
  assert.equal(readPlan(storage, key, null, now), null);
  const plan = pause(begin({ ...emptyPlan("a"), starts: now - 30 * MIN }, now - 25 * MIN), 10, now - 2 * MIN);
  writePlan(storage, key, plan);
  assert.deepEqual(readPlan(storage, key, "a", now), plan);
  assert.deepEqual(readPlan(storage, key, "b", now), emptyPlan("b"), "another film's plan is nobody's");
  assert.deepEqual(readPlan(storage, key, "a", now + PLAN_LASTS + MIN), emptyPlan("a"), "another evening's too");
  // Nothing worth keeping is not kept; rubbish is read as nothing.
  writePlan(storage, key, emptyPlan("a"));
  assert.equal(storage.getItem(key), null);
  storage.setItem(key, "{not json");
  assert.deepEqual(readPlan(storage, key, "a", now), emptyPlan("a"));
  storage.setItem(key, JSON.stringify({ film: "a", starts: "soon", began: -4, paused: "x", pauseFrom: now, pauseUntil: now + MIN }));
  assert.deepEqual(readPlan(storage, key, "a", now), emptyPlan("a"), "a break needs a film that has begun");
});

test("the calendar entry: any calendar's format, the hour as the clock on the wall has it", () => {
  const start = at("2026-11-17T20:30:00");
  const text = ics({ title: "Film night: Crouching Tiger, Hidden Dragon", start, minutes: 120, about: "2000 · Ang Lee; 120 min\nDrawn from the envelope with Kuvert.", uid: "2000-crouching-tiger-" + start, now: at("2026-11-17T18:00:00Z") });
  const lines = text.split("\r\n");
  assert.equal(lines.at(-1), "", "every line ends in CR LF");
  assert.deepEqual([lines[0], lines[1], lines.at(-2)], ["BEGIN:VCALENDAR", "VERSION:2.0", "END:VCALENDAR"]);
  assert.ok(lines.includes("DTSTART:20261117T203000"), "a local time: no zone, so it is 20:30 on whoever's clock opens it");
  assert.ok(lines.includes("DTEND:20261117T223000"));
  assert.ok(lines.includes("DTSTAMP:20261117T180000Z"));
  assert.ok(lines.includes("SUMMARY:Film night: Crouching Tiger\\, Hidden Dragon"), "commas are escaped");
  assert.ok(lines.includes("DESCRIPTION:2000 · Ang Lee\; 120 min\\nDrawn from the envelope with Kuvert."));
  assert.ok(lines.some((l) => l.startsWith("UID:2000-crouching-tiger-") && l.endsWith("@kuvert")));
  assert.equal(lines.filter((l) => l === "BEGIN:VEVENT").length, 1);
  assert.ok(!/VALARM|ATTENDEE|ORGANIZER|LOCATION/.test(text), "no alarm, nobody invited, no address");
  // A long line is folded at 75 bytes, and unfolds to what it was.
  const long = ics({ title: "Film night: " + "Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb ".repeat(2).trim(), start, minutes: 95, uid: "x" });
  const bytes = (s) => new TextEncoder().encode(s).length;
  assert.ok(long.split("\r\n").every((l) => bytes(l) <= 75));
  assert.ok(long.replace(/\r\n /g, "").includes("SUMMARY:Film night: Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb Dr. Strangelove"));
  // No running time known: two hours are kept free.
  assert.ok(ics({ title: "x", start, minutes: 0, uid: "x" }).includes("DTEND:20261117T223000"));
  assert.equal(icsLocal(at("2026-01-02T03:04:00")), "20260102T030400");
});

test("the horse dresses for the kind of film it is: the most telling kind first, and nothing on an ordinary night", () => {
  assert.equal(costumeFor(["Western film", "drama film"]), "western");
  assert.equal(costumeFor(["drama film", "revisionist Western"]), "western");
  assert.equal(costumeFor(["science fiction film", "horror film"]), "horror", "it hides before it dresses up");
  assert.equal(costumeFor(["psychological horror film"]), "horror");
  assert.equal(costumeFor(["musical film", "romance film"]), "musical");
  assert.equal(costumeFor(["romance film", "war film", "drama film", "film noir"]), "noir", "Casablanca gets the fedora");
  assert.equal(costumeFor(["neo-noir", "crime film"]), "noir");
  assert.equal(costumeFor(["war film", "epic film"]), "war");
  assert.equal(costumeFor(["anti-war film"]), "war");
  assert.equal(costumeFor(["sport film", "boxing film"]), "sport");
  assert.equal(costumeFor(["romantic comedy film"]), "romance");
  assert.equal(costumeFor(["fantasy film", "adventure film"]), "fantasy");
  for (const none of [["drama film"], ["biographical film", "historical film"], [], null, undefined, "Western film"]) assert.equal(costumeFor(none), null);
  // Every kind has its word and its line; every kind but hiding has something to wear.
  const kinds = Object.keys(SAYS);
  assert.deepEqual(kinds.sort(), ["fantasy", "horror", "musical", "noir", "romance", "scifi", "sport", "war", "western"]);
  assert.deepEqual(Object.keys(WEARS).sort(), kinds);
  assert.deepEqual(Object.keys(COSTUMES).sort(), kinds.filter((k) => k !== "horror"));
  for (const kind of kinds) assert.match(WEARS[kind](), /^Tonight it /);
});

test("on this day brings back the line you wrote that night", () => {
  const films = [{ id: "a", t: "A" }, { id: "b", t: "B" }];
  const catalog = { films };
  const p = emptyProgress();
  for (const f of films) p.seen.add(f.id);
  p.dates = { a: "2025-11-17", b: "2025-11-17" };
  p.reviews = { a: { note: "The ending.\nAnd more, written later.", rating: 5 }, b: { note: "", rating: 3 } };
  const memory = onThisDay(p, catalog, new Date("2026-11-17T20:00:00"));
  assert.deepEqual([memory.film.id, memory.years, memory.rating, memory.line, memory.more], ["a", 1, 5, "The ending.", 1]);
  p.reviews.a.note = "";
  assert.equal(onThisDay(p, catalog, new Date("2026-11-17T20:00:00")).line, "");
  delete p.reviews.a;
  assert.equal(onThisDay(p, catalog, new Date("2026-11-17T20:00:00")).line, "", "a film with no note has no line");
});
