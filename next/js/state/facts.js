// What Kuvert knows about each film beyond the list it is on: its running time, director and moods (the
// film table's facts, js/data/basics.js), an envelope's own note on it (js/data/curated.js), and the list's
// posters (js/data/posters.js). A sealed envelope shows none of it, so none of it is on the way to the
// first screen: learnFacts() fetches it as soon as the app is up, and whatever shows a film waits for it.

let known = null,
  pending = null;

/** A film's facts (an envelope's own note on it leads), or null: for a film without any, and for every film until they are learnt. */
export const metadataFor = (id) => (known && Object.hasOwn(known, id) ? known[id] : null);
/** Whether the facts are in. */
export const factsKnown = () => !!known;

/**
 * Fetches the facts and the posters, once.
 * @returns {Promise<{ posters: Record<string, [number, string]>, postersAt: string|null }>}
 */
export function learnFacts() {
  return (pending ||= Promise.all([import("../data/basics.js"), import("../data/posters.js")]).then(
    ([basics, posters]) => {
      // basics.js has already laid the envelopes' notes over the film table's facts.
      known = basics.BASIC_METADATA;
      return { posters: posters.POSTERS, postersAt: posters.POSTERS_AT };
    },
    (error) => {
      pending = null; // couldn't be fetched just now: the next film asks again
      throw error;
    },
  ));
}

/**
 * Running times and suggested moods for the films a save has none for yet, so the time and mood filters
 * work without TMDB. Once the facts are learnt.
 */
export function seedBasics(store) {
  let changed = false;
  for (const f of store.catalog.films) {
    const data = metadataFor(f.id);
    if (!data) continue;
    if (!store.p.runtimes[f.id] && Number.isFinite(data.runtime)) { store.p.runtimes[f.id] = data.runtime; changed = true; }
    if (!Object.hasOwn(store.p.moodSuggestions, f.id) && data.moods?.length) { store.p.moodSuggestions[f.id] = [...data.moods]; changed = true; }
  }
  // Metadata is not a watched mark and must not cause sync, milestones, or backup reminders.
  if (changed && !store.writeLocked) store.persist();
  return changed;
}
