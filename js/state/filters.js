// Tonight's shortcuts. Ask the draw itself how many tickets each change would
// admit. Nothing here picks a film, changes a group or reveals a title.
import { finishDeadlineFor, getUnits, hasActiveFilters, validTime } from "./draw.js";
import { MOODS } from "../data/catalogue.js";
import { t } from "../i18n/index.js";

const anyLength = { timeMode: "0", runtimeLimit: 0, finishTime: "", finishDeadline: null };
const anySource = { subscriptionOnly: false, shelfOnly: false };

export function alternatives(env) {
  const s = env.settings, offers = [];
  function offer(label, changes) {
    const count = getUnits({ ...env, settings: { ...s, ...changes } }).length;
    if (count) offers.push({ label, changes, count });
    return count;
  }
  // If a small extension works, keep a time limit in place.
  const fitsTwoHours = s.runtimeLimit === 90 && offer(t("Allow up to 2 hours"), { ...anyLength, timeMode: "120", runtimeLimit: 120 });
  if (s.timeMode !== "0" && !fitsTwoHours) offer(t("Try any length"), anyLength);
  if (s.shelfOnly) offer(t("Look beyond my shelf"), anySource);
  if (s.subscriptionOnly) offer(t("Try all sources"), anySource);
  if (s.moodFilter) offer(t("Try any mood"), { moodFilter: "" });
  if (s.drawSelection) {
    if (s.query.trim()) offer(t("Leave out the search"), { query: "" });
    if (s.statusFilter) offer(t("Try any category"), { statusFilter: null });
    if (s.decadeFilter !== null) offer(t("Try any decade"), { decadeFilter: null });
  }
  if (!offers.length) offer(t("Clear tonight’s filters"), { ...anyLength, ...anySource, moodFilter: "", drawSelection: false });
  return offers;
}

// A saved combination holds only active filters, never an absolute deadline, a
// device's streaming subscriptions, or an unrelated search in the collection.
export function combination(s, catalog) {
  if (!s || !["0", "90", "120", "-120", "finish"].includes(s.timeMode)) return null;
  if (s.timeMode === "finish" && !validTime(s.finishTime)) return null;
  if (s.moodFilter !== "" && !MOODS.includes(s.moodFilter)) return null;
  const out = {
    timeMode: s.timeMode,
    finishTime: s.timeMode === "finish" ? s.finishTime : "",
    runtimeLimit: s.timeMode === "finish" ? 0 : Number(s.timeMode),
    moodFilter: s.moodFilter,
    shelfOnly: s.shelfOnly === true,
    subscriptionOnly: s.shelfOnly !== true && s.subscriptionOnly === true,
    drawSelection: false,
  };
  if (s.drawSelection === true) {
    if (typeof s.query !== "string" || (s.decadeFilter !== null && !Number.isInteger(s.decadeFilter))) return null;
    if (s.statusFilter !== null && (typeof s.statusFilter !== "string" || !Object.hasOwn(catalog.shelves, s.statusFilter))) return null;
    if (s.query.trim() || s.decadeFilter !== null || s.statusFilter)
      Object.assign(out, { drawSelection: true, query: s.query.trim(), decadeFilter: s.decadeFilter, statusFilter: s.statusFilter });
  }
  return hasActiveFilters(out) ? out : null;
}

export function recall(combination, now) {
  return { ...combination, finishDeadline: finishDeadlineFor(combination.finishTime, now) };
}
