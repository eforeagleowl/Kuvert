// A shelf of horses: every list on this device has a horse of its own, painted
// as far as that list has been watched. A list watched to the end retires its horse to the top shelf, in
// a pattern that only that watchthrough could have made: it is drawn from the stars you gave
// (js/print/paper.js, starPattern). This says how far each horse has come; js/views/horses.js shows them.
import { paintStage } from "./stats.js";
import { validDate } from "./dates.js";

/**
 * The horse of one list: { id, name, total, seen, stage, retired, since, ratings }.
 *   stage    how far it is painted (js/state/stats.js)
 *   retired  the list is watched to the end
 *   since    the day its last film was watched (when it retired), or null
 *   ratings  the stars given, in the order the films were watched (the undated first, as the save has them)
 * @param {{ id: string, name: string, ids: Set<string> }} list
 * @param {{ seen?: string[]|Set<string>, dates?: object, reviews?: object }|null} progress  a save, or the open list's progress
 */
export function horseOf(list, progress) {
  const dates = (progress?.dates && typeof progress.dates === "object" && progress.dates) || {},
    reviews = (progress?.reviews && typeof progress.reviews === "object" && progress.reviews) || {},
    day = (id) => (validDate(dates[id]) ? dates[id] : ""),
    seen = [...new Set(Array.isArray(progress?.seen) || progress?.seen instanceof Set ? progress.seen : [])].filter((id) => list.ids.has(id)),
    order = seen.map((id, i) => [day(id), i, id]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])),
    retired = list.ids.size > 0 && seen.length >= list.ids.size,
    last = order.at(-1)?.[0] || "";
  return {
    id: list.id,
    name: list.name,
    total: list.ids.size,
    seen: seen.length,
    stage: paintStage(seen.length, list.ids.size),
    retired,
    since: retired && last ? last : null,
    ratings: order.map(([, , id]) => reviews[id]?.rating).filter((r) => Number.isFinite(r) && r > 0),
  };
}

/**
 * The shelf in order: the retired first, by the day they retired; then the ones still being painted, the
 * furthest along first.
 */
export const shelved = (horses) =>
  [...horses].sort((a, b) => Number(b.retired) - Number(a.retired) || (a.retired ? (a.since || "").localeCompare(b.since || "") : b.seen / (b.total || 1) - a.seen / (a.total || 1)) || a.name.localeCompare(b.name));
