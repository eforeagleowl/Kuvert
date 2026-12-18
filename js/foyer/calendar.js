// Foajén follows Kuvert's evening, including the first hours after midnight.
// A personal anniversary can fall on a holiday. Each gets its own layer.
import { occasion } from "../state/calendar.js";
import { defaultWatchDate, isoToDate } from "../state/dates.js";
import { ownDay } from "../state/memory.js";

const festivals = new Set(["pask", "valborg", "nationaldag", "midsommar", "lucia", "jul"]);

function festival(now) {
  const date = defaultWatchDate(now);
  const day = date.slice(5);
  if (day === "12-31") return "nyar";
  // Sweden keeps All Saints' Day on the Saturday between 31 October and 6 November.
  if (day >= "10-31" && day <= "11-06" && isoToDate(date).getDay() === 6) return "allhelgona";
  const id = occasion(now)?.id;
  return festivals.has(id) ? id : null;
}

export function celebrations(progress, now = new Date(), catalog = { films: Array.from(progress.seen, (id) => ({ id })) }) {
  return { occasion: festival(now), anniversary: ownDay(progress, catalog, now)?.years ?? 0 };
}
