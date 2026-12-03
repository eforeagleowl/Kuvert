// Letters to yourself: written now, sealed, and handed over when the day comes: at the hundredth film,
// when the list is finished, or a year from today. The diary keeps them (js/state/diary.js: no save holds
// them, so they travel with the diary, in backups and between devices); this says when one may be opened.
//
// A letter is { text, opens, written, had, opened }:
//   text     what it says, sealed (below)
//   opens    when it may be opened:
//              { at: "films", n }   once so many films of the list are watched
//              { at: "finale" }     once every film is watched
//              { at: "day", day }   on a day (YYYY-MM-DD) or any day after
//   written  when it was sealed, in milliseconds; had: how many films were watched then
//   opened   when it was opened (null while sealed)

/** How long a letter may be. */
export const MAX_LETTER = 2000;
const ROUND = [5, 10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1000];
const day = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

/**
 * Sealed, not secret. A letter is kept with the diary in this browser, in backups and in the file two
 * devices sync through, so its words are put out of plain sight: nobody who opens one of those reads a
 * letter by accident, least of all its writer. It is not a lock, and Kuvert says so where letters are written.
 */
export function seal(text) {
  const bytes = new TextEncoder().encode(String(text));
  let out = "";
  for (const b of bytes) out += String.fromCharCode(b ^ 0x5a);
  return "k1:" + btoa(out);
}
export function unseal(code) {
  if (typeof code !== "string") return "";
  if (!code.startsWith("k1:")) return code; // written by something that didn't seal it: read as it is
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(code.slice(3)), (ch) => ch.charCodeAt(0) ^ 0x5a));
  } catch {
    return "";
  }
}

/** A letter as it is put in the diary. */
export function newLetter(text, opens, { now = Date.now(), seen = 0 } = {}) {
  return { text: seal(String(text).trim().slice(0, MAX_LETTER)), opens, written: now, had: seen };
}

/**
 * The times a letter can be sealed until, from where the list stands: the next round numbers of films (and
 * the halfway mark, where it is still ahead), the day the list is finished, and a year from today.
 * @param {{ seen: number, total: number, today: string }} where  today as YYYY-MM-DD
 */
export function choices({ seen, total, today }) {
  const out = ROUND.filter((n) => n > seen && n < total).slice(0, 3).map((n) => ({ at: "films", n }));
  const half = Math.ceil(total / 2);
  if (half > seen && half < total && !out.some((o) => o.n === half)) out.push({ at: "films", n: half, half: true });
  out.sort((a, b) => a.n - b.n);
  if (seen < total) out.push({ at: "finale" });
  if (day(today)) out.push({ at: "day", day: Number(today.slice(0, 4)) + 1 + today.slice(4) });
  return out;
}

/**
 * Where a letter stands: { ready, films, days }. `films` is how many are still to watch before it opens
 * (null for a letter that waits for a day), `days` how many days are still to go (null otherwise).
 * A letter whose time nobody can read (from a newer Kuvert, or damaged on the way) is ready: none is ever stuck.
 */
export function standing(letter, { seen, total, today }) {
  const opens = letter?.opens;
  if (opens?.at === "films" && Number.isFinite(opens.n)) {
    // A list that has since become shorter than the letter's number opens it with its last film.
    const left = Math.max(0, Math.min(opens.n, total) - seen);
    return { ready: left === 0, films: left, days: null };
  }
  if (opens?.at === "finale") return { ready: total > 0 && seen >= total, films: Math.max(0, total - seen), days: null };
  if (opens?.at === "day" && day(opens.day) && day(today)) {
    const days = Math.round((Date.parse(opens.day + "T12:00:00Z") - Date.parse(today + "T12:00:00Z")) / 86400000);
    return { ready: days <= 0, films: null, days: Math.max(0, days) };
  }
  return { ready: true, films: null, days: null };
}

/** The letters whose time has come and that are still sealed, the one written first leading. */
export const due = (letters, where) =>
  letters.filter((letter) => !letter.opened && typeof letter.text === "string" && standing(letter, where).ready).sort((a, b) => (a.written || 0) - (b.written || 0));
