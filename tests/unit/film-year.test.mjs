import { test } from "node:test";
import assert from "node:assert/strict";
import { learnFacts } from "../../js/state/facts.js";
import { filmYear, runtimeOf } from "../../js/state/film-year.js";

const film = (id) => ({ id, t: id.slice(5), y: Number(id.slice(0, 4)) });
const progress = (dates) => ({ dates, seen: new Set(Object.keys(dates)), rankings: [], reviews: {}, runtimes: {} });

test("film years count only dated watches on this list and follow the January retrospective", () => {
  const films = ["1970-a", "1971-b", "1972-c", "1973-d", "1974-e"].map(film);
  const p = progress({ "1970-a": "2024-02-29", "1971-b": "2025-01-01", "1972-c": "2025-02-29", "1973-d": null, "1974-e": "2023-06-01", other: "2022-12-01" });
  p.seen.delete("1974-e");
  const now = new Date(2025, 0, 10);
  const result = filmYear(p, { films }, null, now);
  assert.deepEqual(result.years, [2025, 2024]);
  assert.equal(result.undated, 2);
  assert.equal(result.year, 2024);
  assert.equal(result.months.length, 12);
  assert.deepEqual(result.months[1], [films[0]]);
  assert.equal(result.groups.weekday[0].label, "Thursday");
  assert.equal(filmYear(p, { films }, 2025, now).year, 2025);
  p.seen.delete("1970-a");
  assert.equal(filmYear(p, { films }, 2024, now).year, 2025);
  p.seen.delete("1971-b");
  const empty = filmYear(p, { films }, null, now);
  assert.equal(empty.year, 2025);
  assert.deepEqual(empty.years, []);
  assert.equal(empty.average, null);
  assert.deepEqual(empty.months.flat(), []);
  assert.deepEqual(empty.groups.director, []);
});

test("same-day films keep ticket order, missing runtimes stay missing and five-star films follow the ranking", () => {
  const films = ["2010-c", "1990-b", "1972-a", "2014-d", "2019-e"].map(film);
  const p = progress({ "2010-c": "2026-01-05", "1990-b": "2026-01-05", "1972-a": "2026-01-06", "2014-d": "2026-03-16", "2019-e": "2026-03-17" });
  p.runtimes = { "2014-d": 123, "2019-e": 89 };
  p.rankings = ["2010-c"];
  p.reviews = { "2010-c": { rating: 5 }, "1990-b": { rating: 5 }, "1972-a": { rating: 5 }, "2014-d": { rating: 3.5 } };
  const result = filmYear(p, { films });
  assert.equal(result.minutes, 212);
  assert.equal(result.missing, 3);
  assert.equal(result.average, 4.625);
  assert.equal(result.rated, 4);
  assert.deepEqual(result.favorites, [films[0], films[2], films[1]]);
  assert.deepEqual(result.months[0], [films[1], films[0], films[2]]);
  assert.deepEqual(result.months.flat(), result.films);
  assert.deepEqual(result.groups.weekday[0], { label: "Monday", films: [films[1], films[0], films[3]] });
  assert.deepEqual(result.groups.decade[0], { label: "2010s", films: [films[0], films[3], films[4]] });
  assert.deepEqual(result.groups.genre, []);
});

test("a film counts once for each credited director and genre, even with overlapping genre tags", async () => {
  await learnFacts();
  const films = ["1939-the-wizard-of-oz", "2016-la-la-land", "1923-safety-last"].map(film);
  const p = progress(Object.fromEntries(films.map((f) => [f.id, "2026-10-01"])));
  p.runtimes[films[1].id] = 135;
  const result = filmYear(p, { films });
  assert.equal(runtimeOf(p, films[1]), 135);
  assert.ok(runtimeOf(p, films[0]) > 0);
  assert.equal(result.missing, 0);
  for (const who of ["Victor Fleming", "King Vidor", "Fred Newmeyer", "Sam Taylor"]) {
    assert.equal(result.groups.director.find((g) => g.label === who).films.length, 1);
  }
  const musicals = result.groups.genre.find((g) => g.label === "Musical");
  assert.deepEqual(musicals.films, films.slice(0, 2));
  const comedy = result.groups.genre.find((g) => g.label === "Comedy");
  assert.equal(comedy.films.filter((f) => f === films[1]).length, 1);
});
