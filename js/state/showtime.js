// The evening in three acts, as arithmetic: when tonight's film starts, when it will end (an intermission
// pushes that later), where its middle is, and the calendar entry for it. js/views/acts.js puts it on the
// ticket and on the lights-down screen.
//
// The plan for tonight is kept beside the save, under a key of its own that the original app never reads:
//   { film, starts, began, paused, pauseUntil }
//   film        the film it is for (a plan for another film is nobody's)
//   starts      when it is to start, in ms (null: no time set)
//   began       when the lights went down, in ms (null: not yet)
//   paused      how long intermissions have taken so far, in ms
//   pauseUntil  when the intermission now running ends, in ms (null: the film is running)

const MINUTE = 60000;
/** A plan older than this is another evening's. */
export const PLAN_LASTS = 18 * 60 * MINUTE;

export const emptyPlan = (film) => ({ film, starts: null, began: null, paused: 0, pauseFrom: null, pauseUntil: null });

/** The stored plan for tonight's film, or a blank one: a plan for another film, or from another evening, is let go. */
export function readPlan(storage, key, film, now = Date.now()) {
  if (!film) return null;
  try {
    const raw = JSON.parse(storage?.getItem(key) || "null");
    if (!raw || raw.film !== film) return emptyPlan(film);
    const time = (v) => (Number.isFinite(v) && v > 0 ? v : null);
    const plan = { film, starts: time(raw.starts), began: time(raw.began), paused: Number.isFinite(raw.paused) && raw.paused > 0 ? raw.paused : 0, pauseFrom: time(raw.pauseFrom), pauseUntil: time(raw.pauseUntil) };
    const anchor = plan.began ?? plan.starts;
    if (anchor && Math.abs(now - anchor) > PLAN_LASTS) return emptyPlan(film);
    if (!plan.began) plan.pauseFrom = plan.pauseUntil = null;
    return plan;
  } catch {
    return emptyPlan(film);
  }
}
export function writePlan(storage, key, plan) {
  try {
    if (!plan || (!plan.starts && !plan.began)) storage?.removeItem(key);
    else storage?.setItem(key, JSON.stringify(plan));
  } catch {}
}

/**
 * A time of day ("20:30") as the next moment it comes: today, or tomorrow when it has already been and gone
 * (more than `grace` minutes ago: a film set for 20:30 at 20:40 is still tonight's).
 */
export function nextAt(hhmm, now = Date.now(), grace = 60) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || "");
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  const at = new Date(now);
  at.setHours(+m[1], +m[2], 0, 0);
  if (at.getTime() < now - grace * MINUTE) at.setDate(at.getDate() + 1);
  return at.getTime();
}
/** A moment as a time-of-day field wants it: "20:30". */
export const fieldTime = (ms) => {
  const d = new Date(ms);
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
};

/**
 * Where the evening stands. `minutes` is the film's running time (0 when unknown).
 *   act       "before" (not started), "film" (the lights are down), "pause" (intermission)
 *   start     when the film starts or started (null: no time set and not begun)
 *   end       when it will be over (null when the running time or the start is unknown)
 *   watched   minutes of film seen so far; left: minutes of film to go (null when unknown)
 *   half      whether the middle of the film has been reached
 *   pauseLeft seconds of intermission to go
 */
export function timeline(plan, minutes = 0, now = Date.now()) {
  const run = minutes > 0 ? minutes * MINUTE : 0;
  if (!plan?.began) {
    const start = plan?.starts ?? null;
    return { act: "before", start, end: start && run ? start + run : null, watched: 0, left: run ? minutes : null, half: false, pauseLeft: 0 };
  }
  const pausing = plan.pauseUntil && plan.pauseFrom && now < plan.pauseUntil,
    // Time spent in intermissions: the ones over, and what has passed of the one running.
    paused = plan.paused + (pausing ? now - plan.pauseFrom : 0),
    seen = Math.max(0, now - plan.began - paused),
    end = run ? plan.began + run + plan.paused + (pausing ? plan.pauseUntil - plan.pauseFrom : 0) : null;
  return {
    act: pausing ? "pause" : "film",
    start: plan.began,
    end,
    watched: Math.floor(seen / MINUTE),
    left: run ? Math.max(0, Math.ceil((run - seen) / MINUTE)) : null,
    half: run > 0 && seen >= run / 2,
    pauseLeft: pausing ? Math.max(0, Math.ceil((plan.pauseUntil - now) / 1000)) : 0,
  };
}
/** The lights go down: the film begins now (a plan already begun stays as it is). */
export const begin = (plan, now = Date.now()) => (plan.began ? plan : { ...plan, began: now, paused: 0, pauseFrom: null, pauseUntil: null });
/** An intermission of so many minutes from now. One already running is replaced. */
export function pause(plan, minutes, now = Date.now()) {
  const settled = resume(plan, now);
  return { ...settled, pauseFrom: now, pauseUntil: now + minutes * MINUTE };
}
/** Back to the film: the intermission ends now (or ended when its time was up), and counts for what it took. */
export function resume(plan, now = Date.now()) {
  if (!plan.pauseFrom || !plan.pauseUntil) return { ...plan, pauseFrom: null, pauseUntil: null };
  return { ...plan, paused: plan.paused + Math.max(0, Math.min(now, plan.pauseUntil) - plan.pauseFrom), pauseFrom: null, pauseUntil: null };
}

// ---------------------------------------------------------------- the calendar entry
const two = (n) => String(n).padStart(2, "0");
/** A moment as an .ics local ("floating") time: the hour it says is the hour on whoever's clock opens it. */
export const icsLocal = (ms) => {
  const d = new Date(ms);
  return d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + "T" + two(d.getHours()) + two(d.getMinutes()) + "00";
};
const icsUtc = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
// Lines longer than 75 octets are folded: the rest goes on a new line that starts with a space.
function fold(line) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out = [];
  let chunk = "",
    size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) {
      out.push(chunk);
      chunk = "";
      size = 0;
    }
    chunk += ch;
    size += n;
  }
  out.push(chunk);
  return out.join("\r\n ");
}
/**
 * A film night as a calendar entry (.ics) any calendar can take in. No address, no alarm, nobody invited:
 * a title, a start, an end, and a line about the film.
 */
export function ics({ title, start, minutes, about = "", uid, now = Date.now() }) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kuvert//Film night//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:" + icsText(uid) + "@kuvert",
    "DTSTAMP:" + icsUtc(now),
    "DTSTART:" + icsLocal(start),
    "DTEND:" + icsLocal(start + Math.max(1, minutes || 120) * MINUTE),
    "SUMMARY:" + icsText(title),
    ...(about ? ["DESCRIPTION:" + icsText(about)] : []),
    "TRANSP:OPAQUE",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
