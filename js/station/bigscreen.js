// The station as the big screen: the board put up for the room. The page fills the screen (the whole
// screen, where the browser lets it), stays awake, and shows what a room reads from the sofa: the sign and
// the clock, tonight's departure with the time the evening starts (set on the ticket; js/state/showtime.js)
// and how long that is from now, and the board, which turns over to the arrivals and back by itself. Once
// the lights are down it says how much of the film is left, and counts an intermission down.
//
// It is this device's own screen: put the window on the television, or cast the tab to it. Part of the
// station (js/views/station.js), and fetched with it.
import { $ } from "../ui/dom.js";
import { t } from "../i18n/index.js";
import { KEYS } from "../compat/keys.js";
import { readPlan, timeline } from "../state/showtime.js";
import { metadataFor } from "../state/facts.js";
import { sign } from "./stations.js";
import * as T from "./timetable.js";

/** How long each board stays up before it turns over. */
export const TURN = 24000;
/** How long the controls stay once nobody moves or presses anything. */
const QUIET = 4000;
const clock = (seconds) => Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
const span = (minutes) => (minutes >= 60 ? t("{h} h {m} min", { h: Math.floor(minutes / 60), m: minutes % 60 }) : t("{m} min", { m: minutes }));

export class BigScreen {
  constructor(station) {
    this.station = station;
    this.app = station.app;
    this.on = false;
    this.full = false; // the browser gave it the whole screen
    this.lock = null; // the screen kept awake
    this.turned = 0;
    this.quiet = 0;
    $("stScreen").addEventListener("click", () => (this.on ? this.leave() : this.enter()));
    $("stScreenLeave").addEventListener("click", () => this.leave());
    // Escape gives the whole screen back, and with it the big screen is over.
    document.addEventListener("fullscreenchange", () => {
      if (this.on && this.full && !document.fullscreenElement) this.leave();
    });
    // The screen lock is given back when the page is hidden: asked for again when it shows.
    document.addEventListener("visibilitychange", () => this.on && !document.hidden && this.awake());
    for (const type of ["pointermove", "pointerdown", "keydown"]) station.el.addEventListener(type, () => this.on && this.stir(), { passive: true });
  }
  /** The largest flap the board may have here: the board is about a sixth as tall as it is wide, and has half the screen's height. */
  flap() {
    return this.on ? Math.max(18, Math.min(46, (innerHeight * 0.5) / 16)) : 27;
  }
  async enter() {
    if (this.on || !this.station.visible) return;
    this.on = true;
    const root = document.documentElement;
    root.dataset.screen = "";
    this.station.central?.room(true);
    $("stTonight").hidden = false;
    $("stScreenLeave").hidden = false;
    this.turned = Date.now();
    this.tick(); // the strip says where the evening stands from the moment it shows
    this.stir();
    this.awake();
    try {
      await root.requestFullscreen?.({ navigationUI: "hide" });
    } catch {
      // Not allowed (a phone, a frame): the page fills the window instead.
    }
    this.full = !!document.fullscreenElement;
    // Left again before the browser had answered: the whole screen it has just given goes straight back.
    if (!this.on) {
      if (this.full) document.exitFullscreen?.().catch(() => {});
      this.full = false;
      return;
    }
    this.station.layoutKey = "";
    this.station.relayout();
    this.tick();
    $("stScreenLeave").focus({ preventScroll: true });
    // A ticket drawn earlier and not printed here yet goes up on the board, with the whole show.
    if (this.station.pending()) this.station.draw();
  }
  leave() {
    if (!this.on) return;
    this.on = false;
    const root = document.documentElement;
    delete root.dataset.screen;
    delete root.dataset.screenQuiet;
    this.station.central?.room(false);
    clearTimeout(this.quiet);
    $("stTonight").hidden = true;
    $("stScreenLeave").hidden = true;
    this.lock?.release?.().catch(() => {});
    this.lock = null;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    this.full = false;
    if (this.station.visible) {
      this.station.layoutKey = "";
      this.station.relayout();
      $("stScreen").focus({ preventScroll: true });
    }
  }
  async awake() {
    try {
      this.lock = (await navigator.wakeLock?.request("screen")) || null;
    } catch {
      this.lock = null; // not allowed just now: the board stays up for as long as the screen does
    }
  }
  /** Something moved or was pressed: the controls are there, and step aside again after a while. */
  stir() {
    const root = document.documentElement;
    delete root.dataset.screenQuiet;
    clearTimeout(this.quiet);
    this.quiet = setTimeout(() => this.on && (root.dataset.screenQuiet = ""), QUIET);
  }
  /** Tonight's film, while it is still to watch. */
  film() {
    const { store } = this.app,
      film = store.currentFilm;
    return film && !store.p.seen.has(film.id) ? film : null;
  }
  /** Every second while the station is up: the strip says where the evening stands, and the boards take turns. */
  tick(now = Date.now()) {
    if (!this.on) return;
    const { station, app } = this,
      { store, storage, list } = app,
      st = station.st,
      film = this.film(),
      both = (words) => sign(st, words).filter(Boolean).join(" · "),
      [kicker, under] = sign(st, st.screen.kicker);
    $("stTonightSv").textContent = kicker;
    $("stTonightSv").lang = st.local;
    $("stTonightEn").textContent = under;
    if (!film) {
      station.central?.showtime(null);
      $("stTonightTitle").textContent = t("No film drawn yet");
      $("stTonightWhen").textContent = t("Draw tonight's film, and it goes up here.");
    } else {
      const plan = readPlan(storage, KEYS.evening(list.id), film.id, now),
        line = timeline(plan, store.p.runtimes[film.id] || metadataFor(film.id)?.runtime || 0, now),
        // The time on the board: the evening's own, or the one the station printed on the ticket.
        leaves = plan.starts ?? (station.drawn?.film.id === film.id ? station.drawn.time.getTime() : null),
        minutes = leaves === null ? 0 : T.minutesUntil(new Date(leaves), new Date(now));
      station.central?.showtime(film, line, leaves, now);
      $("stTonightTitle").textContent = film.t + " (" + film.y + ")";
      $("stTonightWhen").textContent =
        line.act === "pause"
          ? t("Intermission · back in {time}", { time: clock(line.pauseLeft) })
          : line.act === "film"
            ? line.left === null
              ? t("The film is on.")
              : line.left > 0
                ? t("The film is on · {left} left · it ends around {end}", { left: span(line.left), end: st.time(new Date(line.end)) })
                : t("The film is over.")
            : leaves === null
              ? both(st.ticket.boarding)
              : st.time(new Date(leaves)) + " · " + both(minutes > 0 ? st.ticket.soon(minutes) : st.ticket.boarding);
    }
    // The boards take turns: the arrivals only once there are some, and never in the middle of a draw.
    if (now - this.turned >= TURN && !station.busy) {
      this.turned = now;
      if (station.kind === "arr" || store.p.seen.size) station.setBoard(station.kind === "dep" ? "arr" : "dep");
    }
  }
}
