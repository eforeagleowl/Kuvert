// Your Academy: for every year of the award whose films on this list you have seen, the prize is yours to
// give. It grows out of the verdicts the save has always held ("deserved it", or "didn't", with the film
// that should have won): giving the prize to the winner is the first, giving it to another film the
// second. So nothing new is stored, and what you decide here is what the winner's stub says.

/**
 * The years there are to decide: every ceremony with its winner and at least one film it beat on the list.
 * Each is { c, year, winner, films, seen, state, pick, agreed }:
 *   year    the year the ceremony was about: the year most of its films are from (Casablanca is a film of
 *           1942 that won among the films of 1943)
 *   films   the year's films on the list, the winner first, then as the list has them
 *   seen    how many of them are watched
 *   state   "watch" (some still to watch), "vote" (all seen, nothing decided), "decided"
 *   pick    the film you gave it to (null while undecided, or when you only said the winner didn't deserve it)
 *   agreed  whether that is the film that won
 * Oldest first. A year the prize was shared is left out: there is no one winner to uphold or overturn.
 */
export function academyYears(p, catalog) {
  // The year most of the films are from; where two years have as many, the later.
  const yearOf = (films) => {
    const count = new Map();
    for (const f of films) count.set(f.y, (count.get(f.y) || 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
  };
  const years = new Map();
  for (const f of catalog.films) {
    if (!Number.isInteger(f.c) || (f.s !== "W" && f.s !== "N")) continue;
    years.set(f.c, [...(years.get(f.c) || []), f]);
  }
  const out = [];
  for (const [c, all] of years) {
    const winners = all.filter((f) => catalog.isWinner(f));
    if (winners.length !== 1 || all.length < 2) continue;
    const winner = winners[0],
      films = [winner, ...all.filter((f) => f !== winner)],
      seen = films.filter((f) => p.seen.has(f.id)).length,
      verdict = p.verdicts[winner.id],
      snub = p.snubs[winner.id],
      decided = verdict === "yes" || verdict === "no",
      pick = verdict === "yes" ? winner : verdict === "no" ? films.find((f) => f.id === snub) || null : null;
    out.push({ c, year: yearOf(films), winner, films, seen, state: decided ? "decided" : seen === films.length ? "vote" : "watch", pick, agreed: verdict === "yes" });
  }
  return out.sort((a, b) => a.c - b.c);
}

/** The Academy in numbers: years decided, how many of those you overturned, years open for your vote, years with films to watch. */
export function academySummary(years) {
  const decided = years.filter((y) => y.state === "decided");
  return { years: years.length, decided: decided.length, overturned: decided.filter((y) => !y.agreed).length, open: years.filter((y) => y.state === "vote").length, watching: years.filter((y) => y.state === "watch").length };
}
