// The masthead horse and workshop share the same six pigments.
import { KEYS } from "../compat/keys.js";

export const PAINTS = [
  { id: "falurod", name: "Faluröd", color: "#d64124" },
  { id: "dalabla", name: "Dalablå", color: "#225891" },
  { id: "skogsgron", name: "Skogsgrön", color: "#24604a" },
  { id: "solgul", name: "Solgul", color: "#edae30" },
  { id: "vintervit", name: "Vintervit", color: "#fff4d6" },
  { id: "midnatt", name: "Midnatt", color: "#182333" },
];

const suggestions = { kuvert: "dalabla", skog: "skogsgron", falu: "falurod", gala: "solgul", vinter: "vintervit", natt: "midnatt" };
const temporary = new WeakMap();
const find = id => PAINTS.find(paint => paint.id === id);

/** A collection on this device has its own pigment. The original horse starts in Falu red. */
export function paintFor(store, list) {
  let value = temporary.get(store)?.get(list.id);
  if (!value) {
    try { value = store.storage?.getItem(KEYS.horsePaint(list.id)); } catch { /* Use the house colour. */ }
  }
  return find(value) || (list.id === "builtin" ? PAINTS[0] : find(suggestions[list.palette]) || PAINTS[1]);
}

/** Like the shared season, a paint choice survives a full or unavailable store for this visit. */
export function choosePaint(store, listId, id) {
  if (!find(id)) return false;
  if (store.storage) {
    try {
      store.storage.setItem(KEYS.horsePaint(listId), id);
      temporary.get(store)?.delete(listId);
      return true;
    } catch { /* Keep progress and backup formats independent of colour preferences. */ }
  }
  if (!temporary.has(store)) temporary.set(store, new Map());
  temporary.get(store).set(listId, id);
  return false;
}
