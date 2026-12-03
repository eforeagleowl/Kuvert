// The rematch: a winner, drawn with a film it beat. Watch both, then say which should have won. The vote is
// a verdict like any other (the save has always held them): "deserved it", or "didn't", with the film that
// should have won named. Which two films are in the rematch is kept beside the save, under a key of its own.
import { validDate } from "./dates.js";

/**
 * Every rematch there is to draw: a winner on the list that has not been judged yet, with one film it
 * beat that is on the list too, and at least one of the two still to watch.
 * @returns {{ winner: object, rival: object }[]}
 */
export function pairs(p, catalog) {
  const out = [];
  for (const winner of catalog.films) {
    if (!catalog.isWinner(winner) || !Number.isInteger(winner.c) || p.verdicts[winner.id]) continue;
    for (const rival of catalog.ceremonyFilms(winner.c)) {
      if (rival === winner || catalog.isWinner(rival)) continue;
      if (p.seen.has(winner.id) && p.seen.has(rival.id)) continue;
      out.push({ winner, rival });
    }
  }
  return out;
}
/** One of them, at random: first a year, then one of the films its winner beat (so a year with a long ballot is no likelier than another). */
export function drawPair(p, catalog, random = Math.random) {
  const all = pairs(p, catalog);
  if (!all.length) return null;
  const years = [...new Set(all.map((pair) => pair.winner.id))],
    winner = years[Math.floor(random() * years.length)],
    rivals = all.filter((pair) => pair.winner.id === winner);
  return rivals[Math.floor(random() * rivals.length)];
}

/**
 * Where a rematch stands: { winner, rival, stage: "watch", next, left } while there is a film to watch,
 * { winner, rival, stage: "vote" } once both are seen, or null when it is over or can't go on (a film has
 * left the list, or the winner has been judged some other way).
 */
export function standing(p, catalog, rematch) {
  const winner = rematch && catalog.byId.get(rematch.winner),
    rival = rematch && catalog.byId.get(rematch.rival);
  if (!winner || !rival || p.verdicts[winner.id]) return null;
  const left = [winner, rival].filter((f) => !p.seen.has(f.id));
  // The older film first: the year's own order is winner then rival, but a rematch is fairest in the order they were made.
  return left.length ? { winner, rival, stage: "watch", next: left[0], left: left.length } : { winner, rival, stage: "vote" };
}

export function readRematch(storage, key) {
  try {
    const raw = JSON.parse(storage?.getItem(key) || "null");
    return raw && typeof raw.winner === "string" && typeof raw.rival === "string" ? { winner: raw.winner, rival: raw.rival, drawn: validDate(raw.drawn) ? raw.drawn : null } : null;
  } catch {
    return null;
  }
}
export function writeRematch(storage, key, rematch) {
  try {
    if (rematch) storage?.setItem(key, JSON.stringify(rematch));
    else storage?.removeItem(key);
  } catch {}
}
