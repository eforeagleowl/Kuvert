// An envelope's films can change in a later version (A Swedish Winter's version 2 swapped a film), and an
// award list grows by a winner a year. A copy installed earlier is brought up to date when Kuvert starts,
// unless its progress mentions a film that's no longer in it: then it stays as it was, so nothing
// recorded there is lost. Only someone who has installed a list ever needs this: js/main.js fetches it
// when the browser holds one.
import { CURATED_COLLECTIONS } from "../data/curated.js";
import { AWARD_LISTS } from "../data/award-lists.js";
import { buildListDefinition, readCustomLists, writeCustomLists, supersede, renameSave } from "../data/lists.js";
import { KEYS } from "../compat/keys.js";

/** Every list Kuvert ships besides its own: the envelopes and the award lists. */
export const PACKS = [...CURATED_COLLECTIONS, ...AWARD_LISTS];

export function upgradeCurated(storage, packs = PACKS) {
  let lists;
  try { lists = readCustomLists(storage); } catch { return; }
  const rebuilt = [];
  for (const pack of packs) {
    const old = lists[pack.id];
    if (!old || (old.version || 1) >= (pack.version || 1)) continue;
    const keep = new Set(pack.films.map((f) => f.id));
    const gone = (old.films || []).map((f) => f.id).filter((id) => !keep.has(id));
    // The save carries a copy of the list itself; only its progress counts here.
    let progress = "";
    try {
      const { list: _l, definition: _d, catalogue: _c, ...rest } = JSON.parse(storage.getItem(KEYS.list(pack.id)) || "{}");
      progress = JSON.stringify(rest);
    } catch { continue; }
    if (gone.some((id) => progress.includes('"' + id + '"'))) continue;
    lists[pack.id] = supersede(old, { ...buildListDefinition(pack), version: pack.version || 1 });
    rebuilt.push([old, lists[pack.id]]);
  }
  if (!rebuilt.length) return;
  try { writeCustomLists(storage, lists); } catch { return; }
  // A list that changed length has a new catalogue name: its save takes it too (js/data/lists.js).
  for (const [old, fresh] of rebuilt) renameSave(storage, old, fresh);
}
