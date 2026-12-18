// Kuvert C's illustrated hall. The timetable, picks and printer all belong to Station,
// so switching boards, changing the season or putting it on the TV never draws a film.
import { $, h, icon, s } from "../ui/dom.js";
import { swedish, t } from "../i18n/index.js";
import { KEYS } from "../compat/keys.js";
import { begin, pause, resume, readPlan, writePlan } from "../state/showtime.js";
import { metadataFor } from "../state/facts.js";
import { hhmm, toFlap, track } from "./timetable.js";
import { createHall } from "./hall.js";
import { destination } from "./destinations.js";
import { arrivals, artwork, ticketParts } from "./biljetten.js";
import { renderMap } from "./linjekarta.js";

const say = (en, sv) => swedish ? sv : en;
const label = (text, cls) => h("span", { text, class: cls });
const button = (id, click, ...children) => h("button", { id, type: "button", class: "st-tog", on: { click } }, children);
const press = (el, on) => el.setAttribute("aria-pressed", String(on));
const pad = (v) => String(v).padStart(2, "0");
const automatic = ["auto", "Automatic", "Automatiskt"];
const seasons = [automatic, ["winter", "Winter", "Vinter"], ["spring", "Spring", "Vår"], ["summer", "Summer", "Sommar"], ["autumn", "Autumn", "Höst"]];
const lighting = [automatic, ["day", "Day", "Dag"], ["dusk", "Dusk", "Skymning"], ["night", "Night", "Natt"]];

function settings(station, prefs, update) {
  const { storage } = station.app;
  const key = (name) => KEYS.station(name);
  const load = (name) => {
    try { return storage?.getItem(key(name)); } catch { return null; }
  };
  const change = (name, value) => {
    prefs[name] = value;
    try { storage?.setItem(key(name), String(value)); } catch { /* Keep this visit's choice. */ }
    update();
  };
  const select = (name, title, options) => {
    const value = load(name);
    prefs[name] = options.some(([k]) => k === value) ? value : "auto";
    const picker = h("select", { id: "st-" + name, on: { change: () => change(name, picker.value) } },
      options.map(([v, en, sv]) => h("option", { value: v, text: say(en, sv) })));
    picker.value = prefs[name];
    return h("label", {}, title, picker);
  };
  const toggle = (name, title) => {
    prefs[name] = load(name) === "true";
    const input = h("input", { type: "checkbox", checked: prefs[name], on: { change: () => change(name, input.checked) } });
    return h("label", {}, input, title);
  };
  const name = say("Station settings", "Stationsinställningar");
  const trigger = button("stSettings", () => {
    panel.hidden = !panel.hidden;
    trigger.setAttribute("aria-expanded", String(!panel.hidden));
  }, icon("sliders"));
  trigger.title = name;
  trigger.setAttribute("aria-label", name);
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", "stPreferences");
  const panel = h("div", { id: "stPreferences", hidden: true },
    select("season", say("Season", "Årstid"), seasons),
    select("light", say("Lighting", "Ljus"), lighting),
    toggle("still", say("Reduce motion", "Minska rörelse")),
    toggle("classic", say("Classic board", "Klassisk tavla")),
    button("stSettingsDone", () => { trigger.click(); trigger.focus(); }, say("Done", "Klar")));
  $("stScreen").before(trigger);
  station.el.querySelector(".st-board-top").after(panel);
}

function strip(text, n, cls) {
  return h("span", { class: "cj-strip " + cls, attrs: { "aria-hidden": "true" } },
    Array.from(toFlap(text).padEnd(n).slice(0, n), (c, i) =>
      h("span", { class: "cj-flap" }, h("span", { text: c, style: { "--index": String(i) } }))));
}

function departures(station, rows, quick) {
  const board = h("div", { class: quick ? "cj-board" : "cj-board cj-turn" });
  if (!rows.length) {
    board.append(h("p", { text: say("No departures", "Inga avgångar") }));
    return board;
  }
  board.append(h("div", { class: "cj-columns", attrs: { "aria-hidden": "true" } },
    label(say("Time", "Tid")), label(say("Destination", "Till")), label(t("Film")), label(t("Track"))));
  for (const { film, hl, time } of rows) {
    const place = destination(film), line = track(film, station.app.catalog);
    const item = h("button", {
      class: "cj-train", type: "button", dataset: { film: film.id },
      on: { click: () => hl ? station.central.present() : station.draw(film, time) },
    },
    label([hl && t("Tonight's film."), hhmm(time), place].filter(Boolean).join(", ") + ", ", "sr-only"),
    strip(hhmm(time).replace(":", "."), 5, "cj-time"), strip(place, 12, "cj-dest"),
    h("span", { class: "cj-film" }, artwork(film), h("span", {}, film.t, " ", h("small", { text: String(film.y) }))),
    label(", " + t("Track") + " " + line, "sr-only"),
    strip(pad(line), Math.max(2, String(line).length), "cj-track"), icon("chevron"));
    if (hl) item.setAttribute("aria-current", "true");
    board.append(item);
  }
  return board;
}

export class Central {
  constructor(station) {
    this.station = station;
    this.app = station.app;
    this.prefs = {};
    const el = station.el, top = el.querySelector(".st-board-top"), nav = el.querySelector(".st-switch");
    this.journal = (film) => this.app.dialogs.editReview(film.id);
    this.hall = createHall($("stDraw"));
    this.drawHome = this.hall.el.querySelector(".st-hall-sign");
    $("stationTitle").remove();
    this.hall.el.querySelector(".st-hall-title").id = "stationTitle";
    $("leaveStation").before(nav);
    el.querySelector(".st-tagline").hidden = true;
    el.querySelector(".st-tagline").after(this.hall.el);
    this.hall.el.after(el.querySelector(".st-dispense"));
    const mapIcon = s("svg", { class: "icon", viewBox: "0 0 24 24", "aria-hidden": "true" },
      s("path", { d: "m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17" }));
    nav.append(button("stMap", () => this.showMap(true), mapIcon, say("Line map", "Linjekarta")));
    $("stDep").replaceChildren(icon("train"), say("Departures", "Avgångar"));
    $("stArr").replaceChildren(icon("download"), say("Arrivals", "Ankomster"));
    $("leaveStation").replaceChildren(icon("mail"), say("Tonight", "Ikväll"));
    const toggles = el.querySelector(".st-toggles");
    for (const id of ["stSound", "stVoice"]) {
      const b = $(id);
      b.title = b.textContent.trim();
      b.setAttribute("aria-label", b.title);
      b.replaceChildren(b.querySelector("svg"));
    }
    top.after(h("div", { id: "stMapPanel", hidden: true }), h("div", { id: "stArrivals", hidden: true }));
    top.prepend(h("h2", { id: "stMapTitle", class: "st-title", hidden: true }, label(say("Line map", "Linjekarta"))));
    $("stFlapwrap").append(h("div", { id: "stDepartures" }));
    top.append(toggles);
    settings(station, this.prefs, () => this.apply());
    this.apply();
    this.makeScreen();
    this.syncBoard();
  }

  apply() {
    const { station, prefs } = this;
    station.el.classList.toggle("cj-still", prefs.still);
    station.el.classList.toggle("cj-classic", prefs.classic);
    this.hall.update(prefs);
    if (station.visible) {
      station.paint({ instant: true });
      if (station.still) station.finishTicket();
    }
  }

  ticket(row) {
    return ticketParts(this.station, row);
  }

  replaceSaved(film) {
    return this.app.dialogs.confirm({
      title: say("Replace your saved ticket?", "Byt ut din sparade biljett?"),
      text: say("Your unopened ticket will be replaced with ", "Din oöppnade biljett ersätts med ") + film.t + ".",
      confirm: say("Choose this film", "Välj den här filmen"),
    });
  }

  present() {
    const ticket = $("stTicket");
    if (ticket.hidden || this.station.screen.on) return;
    ticket.focus({ preventScroll: true });
    ticket.scrollIntoView({ behavior: this.station.still ? "instant" : "smooth", block: "center" });
  }

  syncBoard() {
    const arriving = this.station.kind === "arr";
    this.turn.textContent = arriving ? say("Back to departures", "Till avgångar") : say("Arrivals", "Ankomster");
    press($("stMap"), !!this.mapping);
    press($("stDep"), !this.mapping && !arriving);
    press($("stArr"), !this.mapping && arriving);
    $("stMapPanel").hidden = !this.mapping;
    $("stMapTitle").hidden = !this.mapping;
    this.station.el.querySelector(".st-board").setAttribute("aria-labelledby", this.mapping ? "stMapTitle" : "stationHeading");
    $("stArrivals").hidden = this.mapping || !arriving;
    this.station.el.dataset.panel = this.mapping ? "map" : arriving ? "arr" : "dep";
  }

  showMap(on) {
    if (this.station.busy || !!this.mapping === on) return;
    this.mapping = on;
    this.syncBoard();
    if (on) {
      this.refreshMap();
      $("stLive").textContent = say("Line map", "Linjekarta");
    } else $("stMapPanel").replaceChildren();
  }

  refreshMap() {
    const root = $("stMapPanel");
    // Do not rebuild the map while opening a ticket or changing station settings.
    const { store } = this.app;
    const version = JSON.stringify([...store.p.seen].map(id => [id, store.p.reviews[id]?.rating]));
    if (root.firstChild && version === this.mapVersion) return;
    this.mapVersion = version;
    root.replaceChildren(renderMap(this.app, { inspect: film => this.station.draw(film), journal: this.journal }));
  }

  paint(rows, quick) {
    if (this.station.screen.on) return;
    const arr = this.station.kind === "arr";
    const target = $(arr ? "stArrivals" : "stDepartures");
    const active = target.contains(document.activeElement) ? document.activeElement.closest("button") : null;
    const at = active && Array.from(target.querySelectorAll("button")).indexOf(active);
    const content = arr ? arrivals(this.app, rows, this.journal) : departures(this.station, rows, quick);
    target.replaceChildren(content);
    if (active) (target.querySelectorAll("button")[at] || $("stationHeading")).focus({ preventScroll: true });
  }

  makeScreen() {
    const root = $("stTonight");
    const copy = h("div", { class: "cj-copy" }, ...Array.from(root.children));
    this.roomArt = h("div", { class: "cj-art" });
    this.detail = h("p", { class: "cj-detail" });
    copy.querySelector("#stTonightTitle").after(this.detail);
    this.start = button("stStart", () => this.changePlan());
    this.seconds = h("span", { class: "cj-seconds" });
    copy.append(h("div", { class: "cj-play" }, this.seconds, this.start));
    root.append(this.roomArt, copy);
    this.turn = button("stTurn", () => {
      const { station } = this;
      station.screen.turned = Date.now();
      station.setBoard(station.kind === "arr" ? "dep" : "arr");
    });
    this.turn.hidden = true;
    $("stScreenLeave").before(this.turn);
  }

  room(on) {
    if (on) {
      this.showMap(false);
      this.station.setBoard("dep", { animate: false });
      this.station.el.querySelector(".st-controls").prepend($("stDraw"));
    } else {
      this.turn.hidden = true;
      this.drawHome.append($("stDraw"));
      this.station.el.classList.remove("cj-film-up");
    }
  }

  showtime(film, line, leaves, now) {
    this.turn.hidden = !this.app.store.p.seen.size && this.station.kind === "dep";
    this.station.el.classList.toggle("cj-film-up", !!film);
    if (film !== this.feature) {
      this.feature = film;
      this.roomArt.replaceChildren();
      this.detail.textContent = "";
      if (film) {
        this.roomArt.append(artwork(film));
        const facts = metadataFor(film.id);
        const runtime = this.app.store.p.runtimes[film.id] || facts?.runtime;
        this.detail.textContent = [facts?.director, runtime && t("{m} min", { m: runtime }), destination(film)].filter(Boolean).join(" · ");
      }
    }
    this.start.hidden = !film || line?.left === 0;
    this.seconds.hidden = !(film && line.act === "before" && leaves && leaves > now);
    if (!film) return;
    if (!this.seconds.hidden) {
      const wait = Math.ceil((leaves - now) / 1000);
      this.seconds.textContent = pad(Math.floor(wait / 60)) + ":" + pad(wait % 60);
    }
    const text = line.act === "before" ? say("Start now", "Starta nu") : line.act === "pause" ? say("Resume", "Fortsätt") : say("Intermission · 10 min", "Paus · 10 min");
    if (this.start.textContent !== text) this.start.textContent = text;
  }

  changePlan() {
    const { storage, list } = this.app, film = this.station.screen.film();
    if (!film || film !== this.feature || this.station.busy) return;
    const key = KEYS.evening(list.id), plan = readPlan(storage, key, film.id);
    const next = !plan.began ? begin(plan) : plan.pauseUntil > Date.now() ? resume(plan) : pause(plan, 10);
    writePlan(storage, key, next);
    this.station.screen.tick();
  }
}
