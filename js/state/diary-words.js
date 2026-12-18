// The diary in words: what each turn was, as a sentence, and the turns as a list to read (js/state/diary.js
// keeps them). Fetched with the diary's page, or the first time a step back needs to say what it took back.
import { t, plural } from "../i18n/index.js";
import { starText } from "./stats.js";
import { dateFull, dayLong, defaultWatchDate } from "./dates.js";

const VERDICT = { yes: "deserved it", no: "didn't deserve it", unsure: "not sure" };

// ---------------------------------------------------------------- what a turn was, in words
/**
 * One turn of the diary as a sentence: "Watched Casablanca · ★★★★", "Set Wings aside", "From another device:
 * 3 films marked watched". Used here and by the toast after a step back (js/main.js).
 * @param {{ a: string, u: string|null, t?: number, entries: object[] }} turn
 * @param {{ catalog: object, diary: object, byId?: Map<string, object> }} with  `byId`: the diary's turns by id,
 *   when the caller has them already (a step back names the turn it took back)
 */
export function say(turn, { catalog, diary, byId = null }) {
  const title = (id) => catalog.byId.get(id)?.t ?? t("a film that has left this list");
  const es = turn.entries,
    one = (k) => es.find((e) => e.k === k),
    films = [...new Set(es.filter((e) => !e.f.startsWith("$")).map((e) => e.f))];
  if (turn.a === "undo") {
    const back = turn.u && (byId ? byId.get(turn.u) : diary.turns().find((x) => x.id === turn.u));
    return back && back.a !== "undo" ? t("Stepped back: {what}", { what: say(back, { catalog, diary, byId }) }) : t("Took a change back");
  }
  if (turn.a === "reset") return t("Cleared all progress");
  if (one("letter")) return one("letter").v ? t("Wrote a letter to yourself") : t("Tore up a letter to yourself");
  if (one("opened")) return t("Opened a letter from yourself");

  // Several films at once: a restore, the other device, films that came along from another list.
  if (films.length > 1) {
    const watched = es.filter((e) => e.k === "seen" && e.v).length,
      unwatched = es.filter((e) => e.k === "seen" && !e.v).length;
    const what = watched && !unwatched ? t("{films} marked watched", { films: plural(watched, "film") }) : unwatched && !watched ? t("{films} marked unwatched", { films: plural(unwatched, "film") }) : t("changes to {films}", { films: plural(films.length, "film") });
    if (turn.a === "restore") return t("Restored a backup: {what}", { what });
    if (turn.a === "sync") return t("From another device: {what}", { what });
    if (turn.a === "elsewhere" || turn.a.startsWith("cross-tab")) return t("Changed elsewhere: {what}", { what });
    return watched && !unwatched ? t("{films} came along from your other lists", { films: plural(watched, "film") }) : t("Changed {films}", { films: plural(films.length, "film") });
  }

  const film = films[0],
    stars = one("stars"),
    seen = one("seen"),
    skipped = one("skipped"),
    ticket = one("ticket"),
    rank = one("rank");
  let said;
  if (seen?.v) {
    // Watched that evening, on another evening than it was written down, or some time before Kuvert (no date).
    const date = one("date")?.v,
      evening = turn.t ? defaultWatchDate(new Date(turn.t)) : date;
    said = (date ? t("Watched {title}", { title: title(film) }) : t("Had already seen {title}", { title: title(film) })) + (stars?.v ? " · " + starText(stars.v) : "") + (date && date !== evening ? " (" + dayLong(date) + ")" : "");
  } else if (seen) said = t("Marked {title} unwatched", { title: title(film) });
  else if (skipped) said = skipped.v ? t("Set {title} aside", { title: title(film) }) : t("Took {title} back from the films set aside", { title: title(film) });
  else if (ticket) said = ticket.v ? (ticket.w ? t("Drew {title} instead of {other}", { title: title(ticket.v[0]), other: title(ticket.w[0]) }) : t("Drew {title}", { title: title(ticket.v[0]) })) : t("Put {title} back in the envelope", { title: title(ticket.w?.[0]) });
  else if (stars) said = stars.v ? t("Gave {title} {stars}", { title: title(film), stars: starText(stars.v) }) : t("Took the stars off {title}", { title: title(film) });
  else if (one("note")) said = one("note").v ? t("Wrote a line on {title}", { title: title(film) }) : t("Removed the line on {title}", { title: title(film) });
  else if (one("moment")) said = one("moment").v ? t("Saved a favorite moment from {title}", { title: title(film) }) : t("Removed a favorite moment from {title}", { title: title(film) });
  else if (one("date")) said = one("date").v ? t("Dated {title}: {day}", { title: title(film), day: dateFull(one("date").v) }) : t("Took the date off {title}", { title: title(film) });
  else if (one("verdict")) said = one("verdict").v ? title(film) + ": " + t(VERDICT[one("verdict").v] || "not sure") : t("{title}: verdict cleared", { title: title(film) });
  else if (one("snub")) said = one("snub").v && one("snub").v !== "other" ? t("Named {other} over {title}", { other: title(one("snub").v), title: title(film) }) : t("Changed what should have won over {title}", { title: title(film) });
  else if (one("shelf")) said = one("shelf").v ? t("Put {title} on the shelf", { title: title(film) }) : t("Took {title} off the shelf", { title: title(film) });
  else if (one("moods")) said = t("Changed the moods of {title}", { title: title(film) });
  else if (rank) said = rank.v === undefined ? t("Took {title} out of the ranking", { title: title(film) }) : rank.w === undefined ? t("Placed {title} at #{n} in the ranking", { title: title(film), n: rank.v + 1 }) : t("Moved {title} to #{n} in the ranking", { title: title(film), n: rank.v + 1 });
  else if (one("order")) said = t("Rearranged the ranking");
  else if (one("lbx")) said = t("Letterboxd details for {title}", { title: title(film) });
  else said = t("Changed something");
  if (turn.a === "sync") return t("From another device: {what}", { what: said });
  if (turn.a === "elsewhere" || turn.a.startsWith("cross-tab")) return t("Changed elsewhere: {what}", { what: said });
  if (turn.a === "restore") return t("Restored a backup: {what}", { what: said });
  return said;
}

/**
 * The diary as things to list, newest first: { t, text, time, taken }. What was there before the diary began
 * was written down in one go; here each of those films stands on its own evening.
 */
export function listed({ catalog, diary }) {
  const turns = diary.turns(),
    byId = new Map(turns.map((turn) => [turn.id, turn])),
    taken = new Set();
  for (let i = turns.length - 1; i >= 0; i--) if (!taken.has(turns[i].id) && turns[i].u) taken.add(turns[i].u);
  const items = [];
  for (const turn of turns) {
    if (turn.a !== "before") {
      // A step back that had nothing to change left only its mark: not worth a line.
      if (!turn.entries.every((e) => e.k === "void")) items.push({ t: turn.t, text: say(turn, { catalog, diary, byId }), time: true, taken: taken.has(turn.id), undo: turn.a === "undo" });
      continue;
    }
    const films = new Map();
    for (const e of turn.entries) if (!e.f.startsWith("$")) films.set(e.f, [...(films.get(e.f) || []), e]);
    for (const [id, entries] of films) {
      const seen = entries.some((e) => e.k === "seen");
      // Only what one would say of an evening: a film watched. Shelves, moods and the like stood there before, undated.
      const at = Math.max(...entries.map((e) => e.t));
      if (seen) items.push({ t: at, text: say({ a: "progress", u: null, t: at, entries: entries.filter((e) => e.k === "seen" || e.k === "stars" || e.k === "date") }, { catalog, diary }), time: false, taken: false, before: true, film: id });
    }
  }
  return items.sort((a, b) => b.t - a.t);
}
