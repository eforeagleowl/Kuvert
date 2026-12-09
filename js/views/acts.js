// The evening in three acts, on the ticket and around it (js/state/showtime.js does the arithmetic).
//
//   Before   a start time on the open ticket, when it will end, and a calendar entry to send yourself
//            (those stand on the ticket from the moment it is out; js/main.js hands their taps on to here)
//   During   lights down: a dark, quiet screen that stays awake, says how long is left, and keeps a real
//            intermission (a countdown, and the film's end moves later by what the break took)
//   After    lights up: the stub, its stars, and one line to remember the film by (js/views/stage.js)
//
// Fetched when a ticket is first open, or when the browser has a moment.
import { $, h } from "../ui/dom.js";
import { t } from "../i18n/index.js";
import { KEYS } from "../compat/keys.js";
import { clockLabel } from "../state/dates.js";
import { metadataFor } from "../state/facts.js";
import { download } from "../storage/files.js";
import { readPlan, writePlan, emptyPlan, nextAt, fieldTime, timeline, begin, pause, resume, ics } from "../state/showtime.js";

const BREAKS = [5, 10, 15];
const clock = (seconds) => Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
/** "1 h 35 min", "35 min". */
const span = (minutes) => (minutes >= 60 ? t("{h} h {m} min", { h: Math.floor(minutes / 60), m: minutes % 60 }) : t("{m} min", { m: minutes }));

export class Acts {
  constructor(app) {
    this.app = app;
    this.key = KEYS.evening(app.list.id);
    this.lock = null; // the screen kept awake while the lights are down
    this.timer = 0;
    this.rang = null; // the intermission whose end has been rung
    $("lightsUp").addEventListener("click", () => this.up());
    $("lightsLeave").addEventListener("click", () => $("lightsDialog").close());
    $("lightsResume").addEventListener("click", () => this.change(resume(this.plan())));
    $("lightsBreaks").replaceChildren(...BREAKS.map((minutes) => h("button", { class: "btn btn-lights", type: "button", text: t("{m} min", { m: minutes }), on: { click: () => this.change(pause(this.plan(), minutes)) } })));
    $("lightsDialog").addEventListener("close", () => this.dark(false));
    // The screen lock is given back when the page is hidden: asked for again when it shows.
    document.addEventListener("visibilitychange", () => !document.hidden && $("lightsDialog").open && this.awake());
  }
  /** Tonight's film, when its ticket is open on the page. */
  film() {
    const { stage, store } = this.app,
      cur = store.currentFilm;
    return cur && stage.mode === "tonight" && stage.open && stage.shown === cur && cur.kind !== "album" ? cur : null;
  }
  plan(film = this.app.store.currentFilm) {
    return film ? readPlan(this.app.storage, this.key, film.id) : null;
  }
  minutes(film) {
    return this.app.store.p.runtimes[film.id] || metadataFor(film.id)?.runtime || 0;
  }
  change(plan) {
    writePlan(this.app.storage, this.key, plan);
    // The whole page: the ticket's own line about when it ends is written by Tonight first, then here.
    this.app.render();
    this.tick();
  }

  // ---------------------------------------------------------------- before
  setStart(value) {
    const film = this.film();
    if (!film) return;
    this.change({ ...this.plan(film), starts: value ? nextAt(value) : null });
  }
  /** A calendar entry for tonight's film: at its start time, or half an hour from now. */
  calendar() {
    const film = this.film();
    if (!film) return;
    const plan = this.plan(film),
      minutes = this.minutes(film),
      facts = metadataFor(film.id),
      start = plan.starts || Math.ceil((Date.now() + 30 * 60000) / 300000) * 300000;
    const about = [film.orig || film.t, film.y, facts?.director, minutes ? t("{m} min", { m: minutes }) : ""].filter(Boolean).join(" · ");
    download(ics({ title: t("Film night: {title}", { title: film.t }), start, minutes, about: about + "\n" + t("Drawn from the envelope with Kuvert."), uid: film.id + "-" + start }), "kuvert-film-night.ics", "text/calendar");
    this.app.toast.show(t("Calendar entry saved. Open it to add the evening to your calendar."));
  }
  render() {
    const film = this.film(),
      box = $("showtime");
    box.hidden = $("lightsDown").hidden = !film || this.app.seagal;
    if (box.hidden) return this.app.stage.paintMain();
    const plan = this.plan(film),
      line = timeline(plan, this.minutes(film));
    // The field is left alone while a time is being typed into it, for the film it was typed for.
    if (this.fieldFor !== film.id || document.activeElement !== $("showAt")) $("showAt").value = plan.starts ? fieldTime(plan.starts) : "";
    this.fieldFor = film.id;
    $("showClear").hidden = !plan.starts;
    $("lightsDown").textContent = t(line.act === "before" ? "Lights down" : "Back to the dark");
    // Once the film has begun, the ticket's main button is the one that marks it watched (js/views/stage.js).
    $("lightsDown").dataset.act = line.act === "before" ? "before" : "on";
    this.app.stage.paintMain();
    // The ticket's own line says when it ends: from the start time once there is one.
    if (line.act === "before" && plan.starts && line.end) {
      const tomorrow = new Date(line.end).toDateString() !== new Date().toDateString();
      $("finishEstimate").hidden = false;
      $("finishEstimate").textContent = t("Starts {start} · finishes around {end}", { start: clockLabel(new Date(plan.starts)), end: clockLabel(new Date(line.end)) }) + (tomorrow ? t(" tomorrow") : "");
    } else if (line.act !== "before") {
      $("finishEstimate").hidden = false;
      $("finishEstimate").textContent = line.end ? t("The film is on · finishes around {end}", { end: clockLabel(new Date(line.end)) }) : t("The film is on.");
    }
  }

  // ---------------------------------------------------------------- during
  /** Lights down: the film begins (or goes on), and the page goes dark. */
  down() {
    const film = this.film();
    if (!film) return;
    this.change(begin(this.plan(film)));
    $("lightsTitle").textContent = film.t;
    this.app.play("hush");
    $("lightsDialog").showModal();
    this.dark(true);
    $("lightsLeave").focus({ preventScroll: true });
  }
  dark(on) {
    clearInterval(this.timer);
    this.timer = on ? setInterval(() => this.tick(), 1000) : 0;
    if (on) {
      this.awake();
      this.tick();
    } else {
      this.lock?.release?.().catch(() => {});
      this.lock = null;
      this.app.renderSoon();
    }
  }
  async awake() {
    try {
      this.lock = (await navigator.wakeLock?.request("screen")) || null;
    } catch {
      this.lock = null; // not allowed just now (a low battery, a hidden page): the film goes on all the same
    }
    $("lightsAwake").hidden = !this.lock;
  }
  tick() {
    if (!$("lightsDialog").open) return;
    const film = this.app.store.currentFilm;
    if (!film) return $("lightsDialog").close();
    let plan = this.plan(film);
    const minutes = this.minutes(film);
    // The break is over: back to the film, with a knock.
    if (plan.pauseUntil && Date.now() >= plan.pauseUntil) {
      if (this.rang !== plan.pauseUntil) {
        this.rang = plan.pauseUntil;
        this.app.play("bell");
        this.app.announce(t("The intermission is over. The film goes on."));
      }
      plan = resume(plan);
      writePlan(this.app.storage, this.key, plan);
    }
    const line = timeline(plan, minutes),
      pausing = line.act === "pause";
    $("lightsDialog").dataset.act = line.act;
    $("lightsKicker").textContent = pausing ? "Paus" : "Ridå";
    $("lightsClock").textContent = pausing ? clock(line.pauseLeft) : line.left === null ? clockLabel(new Date()) : line.left > 0 ? span(line.left) : t("The end");
    $("lightsClock").setAttribute("aria-label", pausing ? t("Intermission: {time} left", { time: clock(line.pauseLeft) }) : line.left === null ? t("The film is on.") : line.left > 0 ? t("{time} of the film left", { time: span(line.left) }) : t("The film is over."));
    $("lightsNote").textContent = pausing
      ? t("Stretch your legs. The film's end has moved with you.")
      : line.left === null
        ? t("Kuvert doesn't know how long this film runs.")
        : line.left > 0
          ? t("left · it ends around {end}", { end: clockLabel(new Date(line.end)) })
          : t("Lights up when you are ready.");
    // Halfway through a long film, an intermission is offered a little louder.
    $("lightsHalf").hidden = pausing || !(minutes >= 150 && line.half && line.left > 20 && !plan.paused);
    $("lightsBreak").hidden = pausing;
    $("lightsResume").hidden = !pausing;
  }

  // ---------------------------------------------------------------- after
  /** Lights up: the evening's plan is done with, and the film is marked watched, on its stub. */
  up() {
    const film = this.app.store.currentFilm;
    $("lightsDialog").close();
    writePlan(this.app.storage, this.key, film ? emptyPlan(film.id) : null);
    if (film && this.film()) this.app.stage.markWatched();
    else this.app.renderSoon();
  }
}
