// Mitt filmliv follows the active list. A watch without a date still counts in the
// watchthrough, but has no place on a particular year's calendar.
import { LOCALE, t } from "../i18n/index.js";
import { byYear, decadeOf } from "./catalog.js";
import { isoToDate, validDate } from "./dates.js";
import { metadataFor } from "./facts.js";
import { ratingOf } from "./stats.js";
import { pickYear, reviewYears } from "./year.js";

export const perPage = 5;

// Give every five-star film a place. Before the first five, use the best ratings
// available, or show the latest watches when the reader hasn't rated a film yet.
export function highlights(p, data) {
  if (data.favorites.length) return { title: t("Five-star films"), films: data.favorites };
  const latest = [...data.films].reverse();
  const rated = latest.filter((f) => ratingOf(p, f.id) != null);
  if (!rated.length) return { title: t("Recent films"), films: latest.slice(0, perPage) };
  rated.sort((a, b) => ratingOf(p, b.id) - ratingOf(p, a.id));
  return { title: t("Top rated"), films: rated.slice(0, perPage) };
}

// The local film table has many fine-grained tags. Group them under familiar genre
// names. A romantic comedy can count in both Romance and Comedy, once in each.
const genres = [
  [t("Action"), /\baction(?!\/animated)|martial arts/i],
  [t("Adventure"), /adventure|swashbuckler|pirate/i],
  [t("Animation"), /animated|animation/i],
  [t("Biography"), /biograph/i],
  [t("Comedy"), /comedy|satire|satirical|parody|slapstick/i],
  [t("Crime"), /crime|gangster|heist|police procedural/i],
  [t("Disaster"), /disaster/i],
  [t("Documentary"), /documentary/i],
  [t("Drama"), /drama/i],
  [t("Family"), /family|children's/i],
  [t("Fantasy"), /fantasy|fairy tale/i],
  [t("Film noir"), /noir/i],
  [t("History"), /historical|medieval/i],
  [t("Horror"), /horror/i],
  [t("Musical"), /musical/i],
  [t("Mystery"), /mystery|detective/i],
  [t("Romance"), /romance|romantic/i],
  [t("Science Fiction"), /science fiction|space opera/i],
  [t("Sport"), /sport|boxing|football/i],
  [t("Thriller"), /thriller|suspense/i],
  [t("War"), /\bwar\b/i],
  [t("Western"), /western/i],
];

export function runtimeOf(p, f) {
  const saved = p.runtimes[f.id];
  return Number.isFinite(saved) && saved > 0 && saved < 1500 ? saved : metadataFor(f.id)?.runtime ?? null;
}

// Start the week on Monday, as on the Stats calendar. 1 January 2024 was a Monday.
const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(LOCALE, { weekday: "long" }));

function groupsFor(films, dates) {
  const groups = { director: new Map(), genre: new Map(), decade: new Map(), weekday: new Map() };
  function add(group, label, f) {
    if (!group.has(label)) group.set(label, []);
    group.get(label).push(f);
  }
  for (const f of films) {
    const facts = metadataFor(f.id);
    const directors = facts?.director?.split(/,\s+| and /) || [];
    for (const name of new Set(directors)) if (name) add(groups.director, name, f);
    if (facts?.genres) {
      for (const [label, pattern] of genres) if (facts.genres.some((tag) => pattern.test(tag))) add(groups.genre, label, f);
    }
    add(groups.decade, t("{decade}s", { decade: decadeOf(f) }), f);
    add(groups.weekday, weekdays[(isoToDate(dates[f.id]).getDay() + 6) % 7], f);
  }
  const result = {};
  for (const [key, map] of Object.entries(groups)) {
    result[key] = Array.from(map, ([label, films]) => ({ label, films })).sort((a, b) =>
      b.films.length - a.films.length || (key === "weekday" ? weekdays.indexOf(a.label) - weekdays.indexOf(b.label) : a.label.localeCompare(b.label, LOCALE)));
  }
  return result;
}

export function filmYear(p, catalog, requestedYear = null, now = new Date()) {
  const seen = catalog.films.filter((f) => p.seen.has(f.id));
  const dated = seen.filter((f) => validDate(p.dates[f.id]));
  const years = reviewYears(dated.map((f) => ({ date: p.dates[f.id] })));
  const year = years.includes(requestedYear) ? requestedYear : pickYear(years, now) ?? now.getFullYear();
  const films = dated.filter((f) => Number(p.dates[f.id].slice(0, 4)) === year)
    .sort((a, b) => p.dates[a.id].localeCompare(p.dates[b.id]) || byYear(a, b));
  const months = Array.from({ length: 12 }, () => []);
  let minutes = 0, missing = 0, rated = 0, stars = 0;
  for (const f of films) {
    months[Number(p.dates[f.id].slice(5, 7)) - 1].push(f);
    const runtime = runtimeOf(p, f), rating = ratingOf(p, f.id);
    if (runtime === null) missing++;
    else minutes += runtime;
    if (rating !== null) {
      stars += rating;
      rated++;
    }
  }
  const ranks = new Map(p.rankings.map((id, i) => [id, i]));
  const favorites = films.filter((f) => ratingOf(p, f.id) === 5).sort((a, b) =>
    (ranks.get(a.id) ?? ranks.size) - (ranks.get(b.id) ?? ranks.size) || p.dates[b.id].localeCompare(p.dates[a.id]));
  return {
    year, years, undated: seen.length - dated.length, films, months, minutes, missing,
    rated, average: rated ? stars / rated : null, favorites, groups: groupsFor(films, p.dates),
  };
}
