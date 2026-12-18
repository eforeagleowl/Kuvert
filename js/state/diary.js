// The diary: everything that has happened to your progress in a list, in the order it happened.
//
// The save (js/compat) says where things stand: which films are watched, their stars, tonight's ticket.
// It stays exactly as it was, because the original app, every backup and every code read it. The diary is
// kept beside it and says how things came to stand there: you drew a film, watched it, gave it stars, set
// one aside. With that, any change can be stepped back at any time, the app can show how things stood on
// an earlier day, and two devices can put their histories together.
//
// It is never written by the code that changes progress. After every change (and at the start, and when
// another tab, a backup or the other device changed something) the diary compares what it believes with
// what the save says, and writes down each difference. So it cannot drift from the save: whatever changed
// the save, and however, the next comparison records it. The first comparison of all finds everything
// that was there before the diary began, and files it under the evening each film was watched. What
// changed elsewhere (on the other device, in the Kuvert at the site's root) is filed film by film at the
// moment the save says each film last changed, so it stands in the diary where it happened and not where
// it arrived.
//
// An entry is one fact changing:
//   i  whose entry it is and which of theirs: "k3f9ab-1c" (a device's name, and its count in base 36)
//   t  when, in milliseconds (0: before the diary began, on no known day)
//   n  the turn it belongs to (the id of the turn's first entry): one action can change several facts
//   a  what kind of turn (ACTIONS)
//   u  the turn this one steps back, when it does
//   f  the film, or "$current" (tonight's ticket), "$ranking", "$letter:<id>"
//   k  which fact (FIELDS, "ticket", "rank", "order", "letter", "opened")
//   v  what it became, w what it was: left out when that is nothing
import { validMoment } from "../compat/validate.js";
import { emptyProgress, updateReview } from "./merge.js";

/** What can be said of one film. */
export const FIELDS = ["seen", "date", "skipped", "stars", "note", "moment", "verdict", "snub", "shelf", "moods", "lbx"];
/**
 * Kinds of turn. The first seven are the store's own (what it says when it saves); the rest are turns nobody
 * took on this device just now, and they are never stepped back: what was there before the diary, what
 * changed elsewhere (another tab, the Kuvert at the site's root, another device).
 */
export const ACTIONS = ["draw", "ticket", "progress", "rating", "ranking", "restore", "reset", "undo", "carried", "letter", "before", "elsewhere", "cross-tab", "sync"];
const PASSIVE = new Set(["before", "elsewhere", "cross-tab", "cross-tab-conflict", "sync"]);
// How much a list's diary keeps. A film watched, dated, starred, ranked and written about is ten entries or
// so, and an entry about a hundred characters: this is several hundred films' worth, in about half a
// megabyte of the browser's storage. Past it the oldest entries are folded together (compact, below).
export const MAX_ENTRIES = 5000,
  KEEP_ENTRIES = 3500;
/** How much of it travels with every sync: the latest entries, which is all a device that syncs now and then lacks. */
export const SYNC_ENTRIES = 400;
const ownLetters = (e) => e.k === "letter" || e.k === "opened";

const same = (a, b) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const copy = (value) => (value !== null && typeof value === "object" ? structuredClone(value) : value);

// ---------------------------------------------------------------- facts
export function emptyFacts() {
  return { films: new Map(), ticket: null, ranking: [], letters: new Map() };
}

/** What a save says, as the diary keeps it. */
export function factsOf(p) {
  const facts = emptyFacts();
  const film = (id) => facts.films.get(id) || (facts.films.set(id, {}), facts.films.get(id));
  for (const id of p.seen) film(id).seen = true;
  for (const [id, date] of Object.entries(p.dates)) if (date) film(id).date = date;
  for (const id of p.skipped) film(id).skipped = true;
  for (const [id, r] of Object.entries(p.reviews)) {
    if (Number.isFinite(r?.rating) && r.rating > 0) film(id).stars = r.rating;
    if (r?.note) film(id).note = r.note;
    if (r?.moment) film(id).moment = r.moment;
  }
  for (const [id, v] of Object.entries(p.verdicts)) if (v) film(id).verdict = v;
  for (const [id, v] of Object.entries(p.snubs)) if (v) film(id).snub = v;
  for (const id of p.shelf) film(id).shelf = true;
  for (const [id, tags] of Object.entries(p.moods)) if (Array.isArray(tags)) film(id).moods = [...tags];
  for (const [id, v] of Object.entries(p.lbx)) if (v) film(id).lbx = copy(v);
  for (const [id, f] of facts.films) if (!Object.keys(f).length) facts.films.delete(id);
  if (p.current && !p.seen.has(p.current)) facts.ticket = [p.current, p.drawnOn || null];
  facts.ranking = p.rankings.filter((id) => p.seen.has(id));
  return facts;
}

/** One change applied to the diary's facts. Changes it can't make sense of are passed over. */
export function applyChange(facts, { f, k, v }) {
  if (FIELDS.includes(k)) {
    const film = facts.films.get(f) || {};
    if (v === undefined || v === null || v === false || v === "") delete film[k];
    else film[k] = copy(v);
    if (Object.keys(film).length) facts.films.set(f, film);
    else facts.films.delete(f);
  } else if (k === "ticket") facts.ticket = Array.isArray(v) && v[0] ? [v[0], v[1] ?? null] : null;
  else if (k === "rank") {
    facts.ranking = facts.ranking.filter((id) => id !== f);
    if (Number.isInteger(v)) facts.ranking.splice(Math.max(0, Math.min(v, facts.ranking.length)), 0, f);
  } else if (k === "order") facts.ranking = Array.isArray(v) ? [...new Set(v)] : [];
  else if (k === "letter") {
    if (v && typeof v === "object") facts.letters.set(f, { ...copy(v), opened: facts.letters.get(f)?.opened ?? null });
    else facts.letters.delete(f);
  } else if (k === "opened") {
    const letter = facts.letters.get(f);
    if (letter) letter.opened = v || null;
  }
  return facts;
}

// The ranking is one list, and most changes to it move one film: said as that, not as the whole list again.
function rankChanges(before, after) {
  if (same(before, after)) return [];
  const without = (list, id) => list.filter((x) => x !== id);
  // The first place they differ names the two films one of which moved, came or went.
  let at = 0;
  while (at < before.length && at < after.length && before[at] === after[at]) at++;
  for (const id of [before[at], after[at]]) {
    if (id === undefined || !same(without(before, id), without(after, id))) continue;
    const from = before.indexOf(id),
      to = after.indexOf(id);
    return [{ f: id, k: "rank", ...(to >= 0 ? { v: to } : {}), ...(from >= 0 ? { w: from } : {}) }];
  }
  return [{ f: "$ranking", k: "order", v: [...after], w: [...before] }];
}

/** Every difference between two sets of facts, as changes from the first to the second. Letters are the diary's own and never differ. */
export function diff(before, after) {
  const changes = [];
  for (const id of [...new Set([...before.films.keys(), ...after.films.keys()])].sort()) {
    const a = before.films.get(id) || {},
      b = after.films.get(id) || {};
    for (const k of FIELDS) if (!same(a[k], b[k])) changes.push({ f: id, k, ...(b[k] !== undefined ? { v: copy(b[k]) } : {}), ...(a[k] !== undefined ? { w: copy(a[k]) } : {}) });
  }
  if (!same(before.ticket, after.ticket)) changes.push({ f: "$current", k: "ticket", ...(after.ticket ? { v: [...after.ticket] } : {}), ...(before.ticket ? { w: [...before.ticket] } : {}) });
  changes.push(...rankChanges(before.ranking, after.ranking));
  return changes;
}

/** The change that takes a change back. */
export const inverse = ({ f, k, v, w }) => ({ f, k, ...(w !== undefined ? { v: w } : {}), ...(v !== undefined ? { w: v } : {}) });

/** One of the diary's changes made to a save's progress (js/state/store.js: amend). */
export function setFact(p, { f, k, v }) {
  const on = !(v === undefined || v === null || v === false || v === "");
  if (k === "seen") on ? p.seen.add(f) : p.seen.delete(f);
  else if (k === "skipped") on ? p.skipped.add(f) : p.skipped.delete(f);
  else if (k === "shelf") on ? p.shelf.add(f) : p.shelf.delete(f);
  else if (k === "date") on ? (p.dates[f] = v) : delete p.dates[f];
  else if (k === "stars") updateReview(p, f, { rating: on ? v : null });
  else if (k === "note") updateReview(p, f, { note: on ? v : "" });
  else if (k === "moment") updateReview(p, f, { moment: on ? v : "" });
  else if (k === "verdict") on ? (p.verdicts[f] = v) : delete p.verdicts[f];
  else if (k === "snub") on ? (p.snubs[f] = v) : delete p.snubs[f];
  else if (k === "moods") Array.isArray(v) ? (p.moods[f] = [...v]) : delete p.moods[f];
  else if (k === "lbx") on ? (p.lbx[f] = copy(v)) : delete p.lbx[f];
  else if (k === "ticket") {
    p.current = on && v[0] ? v[0] : null;
    p.drawnOn = p.current ? (v[1] ?? null) : null;
  } else if (k === "rank") {
    p.rankings = p.rankings.filter((id) => id !== f);
    if (Number.isInteger(v)) p.rankings.splice(Math.max(0, Math.min(v, p.rankings.length)), 0, f);
  } else if (k === "order") p.rankings = Array.isArray(v) ? [...v] : [];
}

/** The diary's facts as a save's progress, for everything that reads one (js/state/stats.js). `details` lends what is known of the films themselves. */
export function progressOf(facts, details = null) {
  const p = emptyProgress();
  for (const [id, f] of facts.films) for (const k of FIELDS) if (f[k] !== undefined) setFact(p, { f: id, k, v: f[k] });
  if (facts.ticket) setFact(p, { f: "$current", k: "ticket", v: facts.ticket });
  p.rankings = facts.ranking.filter((id) => p.seen.has(id));
  if (details) for (const k of ["runtimes", "matches", "posterPaths", "moodSuggestions"]) p[k] = details[k];
  return p;
}

// ---------------------------------------------------------------- entries
const count = (id) => parseInt(String(id).split("-").pop(), 36) || 0;
const owner = (id) => String(id).slice(0, String(id).lastIndexOf("-"));
/** In the order things happened: by time, and at the same moment by whose and which. */
export const inOrder = (a, b) => a.t - b.t || (owner(a.i) < owner(b.i) ? -1 : owner(a.i) > owner(b.i) ? 1 : count(a.i) - count(b.i));

/** The facts as they stood once everything up to and including the moment `until` had happened. */
export function fold(entries, until = Infinity) {
  const facts = emptyFacts();
  for (const e of entries) if (e.t <= until) applyChange(facts, e);
  return facts;
}

/** An entry read from storage, a file or the other device: only what an entry is, or null. */
export function cleanEntry(e) {
  if (!e || typeof e !== "object" || typeof e.i !== "string" || !/^[a-z0-9]{1,16}-[a-z0-9]{1,8}$/.test(e.i)) return null;
  if (!Number.isFinite(e.t) || e.t < 0 || typeof e.f !== "string" || !e.f || e.f.length > 200 || typeof e.k !== "string" || e.k.length > 12) return null;
  const out = { i: e.i, t: Math.floor(e.t), n: typeof e.n === "string" && e.n.length <= 26 ? e.n : e.i, a: typeof e.a === "string" && e.a.length <= 20 ? e.a : "progress", f: e.f, k: e.k };
  if (typeof e.u === "string" && e.u.length <= 26) out.u = e.u;
  for (const side of ["v", "w"]) {
    const value = e[side];
    if (value == null) continue;
    if (e.k === "moment") {
      // A step back can put either side of an imported entry into the save.
      if (!validMoment(value)) return null;
      if (value.trim()) out[side] = value.trim();
    } else if (JSON.stringify(value).length <= 6000) out[side] = value;
  }
  return out;
}

/** The turns the entries make, oldest first: { id, t, a, u, entries }. */
export function turnsOf(entries) {
  const turns = new Map();
  for (const e of entries) {
    const turn = turns.get(e.n) || { id: e.n, t: e.t, a: e.a, u: e.u ?? null, entries: [] };
    turn.entries.push(e);
    turn.t = Math.max(turn.t, e.t);
    turns.set(e.n, turn);
  }
  return [...turns.values()].sort((a, b) => a.t - b.t || inOrder(a.entries[0], b.entries[0]));
}

// What the save's own record of changes (its stamps) calls the thing a change is about.
const stampKey = (change) => (change.k === "ticket" ? "$current" : change.k === "rank" || change.k === "order" ? "$ranking" : change.f);
// When something that was there before the diary began most likely happened: the evening the film was
// watched, else the last time the save says it changed, else on no known day.
function before(p, change, now) {
  const evening = (day) => (day ? new Date(day + "T20:00:00").getTime() : NaN);
  const film = change.f.startsWith("$") ? null : change.f;
  const guess = film ? (Number.isFinite(evening(p.dates[film])) ? evening(p.dates[film]) : Date.parse(p.stamps?.[film] || "") || 0) : change.k === "ticket" ? evening(p.drawnOn) || now : 0;
  return Math.max(0, Math.min(Number.isFinite(guess) ? guess : 0, now));
}

/**
 * Older entries than the diary keeps, folded into what stood when they ended: one entry for each fact, at
 * the moment it last changed. What the facts are is untouched; how they came about before then is let go.
 */
export function compact(entries, keep, mint) {
  if (entries.length <= keep) return entries;
  const old = entries.slice(0, entries.length - keep),
    rest = entries.slice(entries.length - keep);
  const ranking = (k) => k === "rank" || k === "order";
  // When each fact last changed among the entries let go; the ranking is one fact.
  const last = new Map();
  for (const e of old) last.set(ranking(e.k) ? "$ranking" : e.f + "\0" + e.k, e.t);
  // Letters are the diary's own (no save holds them): theirs are kept as they are.
  const letters = old.filter(ownLetters);
  let turn = null;
  const stood = diff(emptyFacts(), fold(old)).map(({ w, ...change }) => {
    const i = mint();
    turn ||= i;
    return { i, t: last.get(ranking(change.k) ? "$ranking" : change.f + "\0" + change.k) ?? 0, n: turn, a: "before", ...change };
  });
  return [...stood, ...letters, ...rest].sort(inOrder);
}

/** A stored diary, or one from a file: { began, entries } with only what entries are, in order. Null when it is no diary. */
export function readDiary(value) {
  let data = value;
  try {
    if (typeof value === "string") data = JSON.parse(value);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object" || !Array.isArray(data.entries)) return null;
  return { began: Number.isFinite(data.began) ? data.began : null, entries: data.entries.slice(0, 4 * MAX_ENTRIES).map(cleanEntry).filter(Boolean).sort(inOrder) };
}
/** Two copies of a list's diary as one, as text to store: every entry of both, once. For a list that isn't open (a library restore). */
export function joinDiaries(mine, theirs) {
  const a = readDiary(mine),
    b = readDiary(theirs);
  if (!a && !b) return null;
  const have = new Set((a?.entries || []).map((e) => e.i));
  const entries = [...(a?.entries || []), ...(b?.entries || []).filter((e) => !have.has(e.i))].sort(inOrder);
  return JSON.stringify({ v: 1, began: a?.began ?? b?.began ?? null, entries });
}

// ---------------------------------------------------------------- the diary of one list
export class Diary extends EventTarget {
  /**
   * @param {{ store: import("./store.js").Store, storage?: Storage|null, key: string, deviceKey?: string, now?: () => number }} o
   */
  constructor({ store, storage = null, key, deviceKey = "kuvert:device", now = () => Date.now() }) {
    super();
    this.store = store;
    this.storage = storage;
    this.key = key;
    this.deviceKey = deviceKey;
    this.now = now;
    this.entries = [];
    this.facts = emptyFacts();
    this.raw = null; // the stored text as last read or written
    this.began = null; // when the first comparison was made here: before it, everything found is "from before"
    this.device = null;
    this.next = 1;
    this.stepping = null; // the turn being taken back, while the store makes the changes
    this.turnOf = new WeakMap(); // the store's undo for an action → the turn that action was written down as
    this.broken = false; // storage refused the diary: it goes on in memory, and says so
  }

  // -------------------------------------------------------------- reading and writing
  name() {
    if (this.device) return this.device;
    let name = null;
    try {
      name = this.storage?.getItem(this.deviceKey);
    } catch {}
    if (!name || !/^[a-z0-9]{4,16}$/.test(name)) {
      name = Array.from({ length: 6 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]).join("");
      try {
        this.storage?.setItem(this.deviceKey, name);
      } catch {}
    }
    return (this.device = name);
  }
  mint = () => this.name() + "-" + (this.next++).toString(36);

  /** Takes in the stored diary if it isn't the text last seen (another tab writes it too). */
  refresh() {
    let raw = null;
    try {
      raw = this.storage?.getItem(this.key) ?? null;
    } catch {
      return;
    }
    if (raw === this.raw) return;
    this.raw = raw;
    const stored = readDiary(raw);
    if (stored?.began != null) this.began = stored.began;
    this.take(stored?.entries || []);
  }
  take(entries) {
    this.entries = entries.sort(inOrder);
    this.facts = fold(this.entries);
    const mine = this.name() + "-";
    this.next = Math.max(this.next, 1 + Math.max(0, ...this.entries.filter((e) => e.i.startsWith(mine)).map((e) => count(e.i))));
  }
  persist() {
    if (this.entries.length > MAX_ENTRIES) this.take(compact(this.entries, KEEP_ENTRIES, this.mint));
    const put = () => {
      const raw = JSON.stringify({ v: 1, began: this.began, entries: this.entries });
      this.storage?.setItem(this.key, raw);
      this.raw = raw;
      this.broken = false;
    };
    try {
      put();
    } catch {
      // The browser's storage is full. The diary gives way before anything else does: half of it is folded
      // together, and if even that won't fit it leaves storage altogether and goes on in memory for now.
      try {
        this.take(compact(this.entries, Math.floor(this.entries.length / 2), this.mint));
        put();
      } catch {
        this.release();
      }
    }
  }
  /**
   * Gives up the diary's place in storage, for the save to have (js/state/store.js asks when a save won't
   * fit). It goes on in memory until the page closes. Answers whether that freed anything.
   */
  release() {
    this.broken = true;
    try {
      if (this.storage?.getItem(this.key) == null) return false;
      this.storage.removeItem(this.key);
      this.raw = null;
      return true;
    } catch {
      return false;
    }
  }
  changed() {
    this.dispatchEvent(new Event("change"));
  }

  /**
   * Writes down every difference between what the diary believes and what the save says now, as one turn
   * of kind `action`. Returns the turn's entries (none when nothing differs).
   */
  record(action = "progress") {
    if (this.store.writeLocked) return []; // the save couldn't be read: its stand-in is not what happened
    this.refresh();
    // The store's own undo was just used (the toast's Undo): this turn takes back the one that undo belongs to.
    if (action === "undo" && !this.stepping && this.store.undone) this.stepping = this.turnOf.get(this.store.undone) ?? null;
    this.store.undone = null;
    const p = this.store.p,
      now = this.now(),
      // The first comparison ever made here: what it finds was there before the diary began.
      first = this.began === null,
      changes = diff(this.facts, factsOf(p));
    if (first) this.began = now;
    if (!changes.length) {
      // Nothing to write down. A step back that changed nothing still marks its turn as taken back, or the
      // same turn would be offered for ever: its fact stands as the turn left it, and can't be put back
      // (a film returned to tonight's ticket that has since been watched).
      if (this.stepping) this.add([{ i: this.mint(), t: Math.max(now, (this.entries.at(-1)?.t ?? 0) + 1), n: null, a: "undo", u: this.stepping, f: "$none", k: "void" }].map((e) => ({ ...e, n: e.i })));
      else if (first) this.persist();
      this.stepping = null;
      return [];
    }
    const newest = this.entries.length ? this.entries[this.entries.length - 1].t : 0,
      at = Math.max(now, newest + 1);
    // The very first comparison finds what was there before the diary: each thing goes to its own evening.
    const kind = first ? "before" : PASSIVE.has(action) || ACTIONS.includes(action) ? action : "progress";
    // What changed elsewhere, nobody did here and now: each film is a turn of its own, at the moment the
    // save says it last changed (never before what the diary already holds about that film).
    const elsewhere = !first && PASSIVE.has(kind);
    const last = new Map();
    if (elsewhere) for (const e of this.entries) last.set(stampKey(e), e.t);
    const when = (change) => {
      if (first) return before(p, change, now);
      const stamp = elsewhere ? Date.parse(p.stamps?.[stampKey(change)] || "") : NaN;
      return Number.isFinite(stamp) && stamp > 0 && stamp < at ? Math.max(stamp, (last.get(stampKey(change)) ?? -1) + 1) : at;
    };
    const turns = new Map();
    let turn = null;
    const written = changes.map((change) => {
      const i = this.mint(),
        of = elsewhere ? change.f : "";
      if (!turns.has(of)) turns.set(of, i);
      turn ||= i;
      const entry = { i, t: when(change), n: turns.get(of), a: kind, ...change };
      if (first) delete entry.w;
      if (this.stepping && kind === "undo") entry.u = this.stepping;
      return entry;
    });
    this.stepping = null;
    this.add(written);
    // Filed in the past, an entry can come before one the diary already had about the same thing, which
    // then still has the last word. Whatever the save says differently after all is written down as of now.
    const rest = elsewhere ? diff(this.facts, factsOf(p)) : [];
    if (rest.length) {
      let again = null;
      const more = rest.map((change) => {
        const i = this.mint();
        again ||= i;
        return { i, t: Math.max(at, (this.entries.at(-1)?.t ?? 0) + 1), n: again, a: kind, ...change };
      });
      this.add(more);
      written.push(...more);
    }
    // The undo the store handed out for this action (the toast offers it) takes back this turn.
    for (const snapshot of this.store.saved || []) this.turnOf.set(snapshot, turn);
    this.store.saved = [];
    return written;
  }
  // New entries: at the end when they are the latest (nearly always), sorted in when they are not.
  add(written) {
    written.sort(inOrder);
    if (!this.entries.length || inOrder(this.entries[this.entries.length - 1], written[0]) < 0) {
      for (const e of written) {
        this.entries.push(e);
        applyChange(this.facts, e);
      }
    } else this.take([...this.entries, ...written]);
    this.persist();
    this.changed();
  }

  /** Entries of the diary's own, for what no save holds: a letter written, a letter opened. */
  write(action, changes) {
    this.refresh();
    const at = Math.max(this.now(), (this.entries.at(-1)?.t ?? 0) + 1);
    let turn = null;
    const written = changes.map((change) => {
      const i = this.mint();
      turn ||= i;
      return { i, t: at, n: turn, a: action, ...change };
    });
    this.add(written);
    return written;
  }

  // -------------------------------------------------------------- stepping back
  turns() {
    return turnsOf(this.entries);
  }
  /**
   * The turn a step back would take back: the latest turn of yours that hasn't been taken back and still
   * stands, which is to say that every fact it set is still as it set it. A turn that no longer stands has
   * had what it changed changed again by something that wasn't a turn of yours (the other device, another
   * tab); stepping back goes past it to the one before.
   *
   * Taking a turn back is itself a turn, and names the one it took back. So is taking that back (the toast's
   * Undo after a step back): the first turn then counts again.
   */
  lastTurn() {
    const turns = this.turns(),
      taken = new Set();
    for (let i = turns.length - 1; i >= 0; i--) {
      const turn = turns[i];
      if (taken.has(turn.id)) continue; // taken back: it takes nothing back itself any more, and isn't offered
      if (turn.u) taken.add(turn.u);
      if (turn.a === "undo" || PASSIVE.has(turn.a) || turn.a === "letter") continue;
      if (turn.entries.every((e) => this.holds(e))) return turn;
    }
    return null;
  }
  // Whether the fact an entry set is still as it set it. (For a film's place in the ranking: whether it is
  // still in it or out of it. Its exact place moves with every film ranked after.)
  holds(e) {
    if (FIELDS.includes(e.k)) return same(this.facts.films.get(e.f)?.[e.k], e.v);
    if (e.k === "ticket") return same(this.facts.ticket, e.v ?? null);
    if (e.k === "rank") return (e.v !== undefined) === this.facts.ranking.includes(e.f);
    if (e.k === "order") return same(this.facts.ranking, e.v ?? []);
    return true;
  }
  /** Takes that turn back, through the store. Returns { turn, undo } (the store's own undo, which puts it forward again), or null. */
  stepBack() {
    this.record("elsewhere"); // anything not yet written down is, first
    const turn = this.lastTurn();
    if (!turn) return null;
    this.stepping = turn.id;
    const undo = this.store.amend([...turn.entries].reverse().map(inverse), "undo");
    // The store's change event has had the turn written down (js/main.js); without a listener, here.
    if (this.stepping) this.record("undo");
    return { turn, undo };
  }

  // -------------------------------------------------------------- looking back
  /** The moments the diary covers: its first dated entry and its last. */
  span() {
    const dated = this.entries.filter((e) => e.t > 0);
    return dated.length ? { first: dated[0].t, last: dated[dated.length - 1].t } : null;
  }
  /** Progress as it stood at the end of a moment, shaped like a save's so every count and list can read it. */
  progressAt(time) {
    return progressOf(fold(this.entries, time), this.store.p);
  }
  /** Letters to yourself: { id, text, opens, written, opened }. */
  letters() {
    return [...this.facts.letters].map(([f, letter]) => ({ id: f.slice("$letter:".length), ...letter }));
  }

  // -------------------------------------------------------------- with backups and the other device
  /**
   * The diary as it travels: all of it for a backup, or with `newest` only that many of its latest entries
   * (and every letter to yourself, which no save holds) for the file two devices pass between them.
   */
  export({ newest = Infinity } = {}) {
    this.refresh();
    const from = Math.max(0, this.entries.length - newest);
    return { v: 1, began: this.began, entries: this.entries.filter((e, i) => i >= from || ownLetters(e)).map((e) => ({ ...e })) };
  }
  /**
   * Takes in another copy of the diary (a backup's, the other device's): every entry it has that this one
   * lacks. Returns whether this diary would send entries the other lacks (of all of it, or of its `newest`),
   * so the caller knows to send them.
   */
  absorb(other, { newest = Infinity } = {}) {
    this.refresh();
    const theirs = readDiary(other)?.entries || [];
    const have = new Set(this.entries.map((e) => e.i)),
      had = new Set(theirs.map((e) => e.i));
    const fresh = theirs.filter((e) => !have.has(e.i));
    if (fresh.length) {
      this.take([...this.entries, ...fresh]);
      this.persist();
      this.changed();
    }
    const from = Math.max(0, this.entries.length - newest);
    return this.entries.some((e, i) => (i >= from || ownLetters(e)) && !had.has(e.i));
  }
  /**
   * Forgets how things came about. What stands is found again by the next comparison, as it was the first
   * time; letters to yourself are kept, for no save holds them.
   */
  erase() {
    this.refresh();
    this.take(this.entries.filter(ownLetters));
    this.began = null;
    this.record("before");
    this.persist();
    this.changed();
  }
}
