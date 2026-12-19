// Dalahästar. Only the colour is a preference. A preview changes the illustration
// on the bench, never the list, the saved progress or the horse in the cabinet.
import { $, h, s, keepFocus, icon } from "../ui/dom.js";
import { swedish, t, plural } from "../i18n/index.js";
import { toSvg } from "../print/shop.js";
import { artisanHorse, PAINTS } from "../print/artisan.js";
import { horseOf, shelved } from "../state/horses.js";
import { choosePaint, paintFor } from "../state/horse-paints.js";
import { listSaves } from "../state/shared.js";
import { readCustomLists, SEAGAL_LIST_ID } from "../data/lists.js";
import { KUVERT, PALETTES } from "../data/catalogue.js";
import { nextPaint } from "../state/stats.js";
import { dateFull } from "../state/dates.js";
import { KEYS } from "../compat/keys.js";
import { readEnvironment, setEnvironment, resolveEnvironment, seasons } from "../station/environment.js";
import { workshop } from "../ui/workshop.js";
import { showCabinet, showPortrait } from "./horse-cabinet.js";

const say = (en, sv) => swedish ? sv : en;
const steps = ["Wood", "Base coat", "Harness", "Saddle", "Kurbits", "Gold"];
const names = ["Trä", "Grundfärg", "Sele", "Sadel", "Kurbits", "Gulddetaljer"];
const stepName = i => say(steps[i], names[i]);
const views = {
  winter: say("Advent star, candles and a Nativity scene", "Adventsstjärna, ljus och en julkrubba"),
  spring: say("Tulips and birch twigs hung with painted eggs", "Tulpaner och påskris med målade ägg"),
  summer: say("Wildflowers and a Swedish flag by the lake", "Ängsblommor och en svensk flagga vid sjön"),
  autumn: say("Apples and a lantern in the autumn sun", "Äpplen och en lykta i höstsolen"),
};

function glyph(d) {
  return s("svg", { class: "icon", viewBox: "0 0 24 24", "aria-hidden": "true" }, s("path", { d }));
}

export class HorsesPage {
  constructor(app) {
    this.app = app;
    this.room = "work";
    this.preview = null;
    const room = (id, label, controls, d) => h("button", {
      type: "button", dataset: { room: id }, attrs: { "aria-controls": controls },
      on: { click: () => this.open(id) },
    }, glyph(d), label);
    $("horseRooms").replaceChildren(
      room("work", say("Workshop", "Verkstaden"), "horseWorkshop", "M7 14L17.5 3.4C21 .3 23 3 20.5 6.1L11.6 18M8 13L13 16M7.3 14C1.6 15 5 19 1.5 21C7.5 22 11 21 11.6 18Z"),
      room("cabinet", say("Cabinet", "Samlingen"), "horseCabinet", "M3 3H21V20H3ZM2 3H22M3 12H21M5 20V22M19 20V22M6 7V10M9 6V10M12 7V10M14 14V17M17 14V17"));
    this.onStorage = ({ key }) => {
      if (!key || key === KEYS.station("season") || key === KEYS.station("still") || key === KEYS.lists || key.startsWith(KEYS.horsePaint("")) || key.startsWith(KEYS.list("")) || key === KEYS.builtin) this.render();
    };
  }

  /** Every list's horse: the open list's from the store (it may be ahead of the save), the others from their saves. */
  horses() {
    const { storage, store, list } = this.app;
    let custom = {},
      saves = [];
    try {
      custom = storage ? readCustomLists(storage) : {};
      saves = storage ? listSaves(storage) : [];
    } catch {}
    // With no storage to read (a private window that keeps nothing) there is still the list that is open.
    if (!saves.some((one) => one.id === list.id)) saves.push({ id: list.id, name: list.name, key: null, ctx: { ids: this.app.catalog.ids } });
    const out = [];
    for (const one of saves) {
      if (one.id === SEAGAL_LIST_ID) continue; // the depot keeps no horses
      let progress = null;
      if (one.id === list.id) progress = store.p;
      else
        try {
          progress = JSON.parse(storage.getItem(one.key) || "null");
        } catch {}
      const palette = one.id === list.id ? list.palette : one.id === "builtin" ? KUVERT.palette : custom[one.id]?.palette;
      const paint = paintFor(store, { id: one.id, palette });
      out.push({ ...horseOf({ id: one.id, name: one.name, ids: one.ctx.ids }, progress),
        palette: PALETTES[palette] || null, paint: paint.id, open: one.id === list.id });
    }
    return shelved(out);
  }

  leave() {
    window.removeEventListener("storage", this.onStorage);
    this.dialog?.close();
    this.room = "work";
    this.selected = this.arrived = this.snapshot = null;
    this.preview = null;
  }

  open(room, selected = this.selected, arrived = false) {
    this.room = room;
    this.selected = selected;
    this.arrived = arrived ? selected : null;
    this.preview = null;
    this.render();
    // A click on a horse or the ceremony button replaces the focused control.
    const target = arrived ? $("horseArrival").querySelector("button") : $("horseRooms").querySelector('[data-room="' + room + '"]');
    if (target && document.activeElement !== target) target.focus();
  }

  inspect(one, certificate = false) {
    this.dialog = showPortrait(this, one, certificate);
  }

  colour(one, id) {
    const saved = choosePaint(this.app.store, one.id, id);
    if (!saved) this.app.toast.show(say("This colour will last for this visit.", "Färgen sparas bara under det här besöket."));
    // Bare wood has no pigment. Show a labelled sample of the first coat.
    if ((this.preview ?? one.stage) === 0) this.preview = 1;
    this.render();
    this.app.announce(PAINTS.find(p => p.id === id).name);
  }

  paints(one, env, season) {
    const chips = PAINTS.map(({ id, name, color }) => h("button", {
      type: "button", dataset: { key: "paint-" + id, paint: id },
      attrs: { "aria-label": name, "aria-pressed": String(id === one.paint) },
      on: { click: () => this.colour(one, id) },
    }, h("span", { class: "dh-pigment", style: { "--pigment": color } }, icon("check")), h("span", { text: name })));
    const picker = h("select", {
      id: "horseSeason", dataset: { key: "horse-season" }, attrs: { "aria-label": say("Season", "Årstid") },
      on: { change: () => { setEnvironment(this.app, "season", picker.value); this.render(); } },
    }, seasons.map(([value, en, sv]) => h("option", { value, text: say(en, sv) })));
    picker.value = env.season;
    const [, en, sv] = seasons.find(([key]) => key === season);
    return h("div", { class: "dh-controls" },
      h("strong", { class: "dh-smallname", text: PAINTS.find(p => p.id === one.paint).name }),
      h("div", { class: "dh-chips", attrs: { role: "group", "aria-label": say("Horse colour", "Hästens färg") } }, chips),
      h("label", { class: "dh-weather" }, icon("calendar"), h("span", { text: say(en, sv) }), icon("chevron"), picker));
  }

  ledger(one, shown) {
    const sample = shown !== one.stage;
    const stages = steps.map((_, i) => h("button", {
      type: "button", dataset: { key: "horse-step-" + i, step: i },
      attrs: { "aria-pressed": String(i === shown), "aria-current": one.stage === i ? "step" : null },
      on: { click: () => { this.preview = i === one.stage ? null : i; this.render(); } },
    }, h("span", { class: "dh-stud" }, toSvg(artisanHorse(one, i))), stepName(i)));
    const next = nextPaint(one.seen, one.total);
    const caption = say("Stage ", "Steg ") + (shown + 1) + " / 6 · " + names[shown];
    const milestone = next
      ? say(plural(next.need - one.seen, "film") + " until " + ["the base coat", "the harness", "the saddle", "kurbits", "the gold details"][one.stage],
          plural(next.need - one.seen, "film") + " kvar till " + stepName(one.stage + 1).toLowerCase())
      : one.since ? t("Retired {day}", { day: dateFull(one.since) }) : t("Watched to the end");
    const finish = h("button", {
      type: "button", class: "dh-primary", dataset: { key: "horse-finish" },
      on: { click: () => {
        if (!sample && one.retired) return this.open("cabinet", one.id, true);
        this.preview = sample ? null : 5;
        this.render();
      } },
    }, sample ? icon("chevron") : glyph("M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 2V8M16 5H22"),
    sample ? say("Back to my horse", "Till min häst") : one.retired ? say("Place in cabinet", "Ställ i skåpet") : say("Preview finish", "Se slutresultat"));
    return h("section", { class: "dh-book", attrs: { "aria-labelledby": "dh-list" } },
      h("header", { class: "dh-heading" },
        h("div", { class: "dh-status" }, h("h2", { id: "dh-list", text: one.name }),
          h("span", { class: "dh-ink", text: one.seen + say(" of ", " av ") + plural(one.total, "film") })),
        finish),
      h("div", { class: "dh-stages", style: { "--progress": 20 * one.stage + "%" }, attrs: { role: "group", "aria-label": say("Painting stages", "Målningssteg") } }, stages),
      h("div", { class: "dh-milestone", attrs: { role: "status" } },
        h("span", { class: "dh-caption", text: sample ? say("Preview · ", "Förhandsvisning · ") + stepName(shown) : caption }),
        h("span", { text: sample ? say("Your horse · ", "Din häst · ") + stepName(one.stage) + " · " + milestone : milestone })));
  }

  render() {
    const horses = this.horses();
    const current = horses.find(h => h.open);
    if (!current) return;
    window.addEventListener("storage", this.onStorage);
    const one = horses.find(h => h.id === this.selected) || current;
    const env = readEnvironment(this.app), { season } = resolveEnvironment(env);
    // Incidental app renders should not replay the ceremony, reset focus or reprint the whole shelf.
    const snapshot = JSON.stringify([this.room, one.id, this.arrived, this.preview, season, env.season, env.still, horses]);
    if (snapshot === this.snapshot) return;
    this.snapshot = snapshot;
    if (this.dialog?.open) this.dialog.close();
    if (this.app.horse.paint?.id !== current.paint) {
      this.app.horse.setPaint(PAINTS.find(p => p.id === current.paint));
      this.app.horse.render();
    }
    const work = this.room === "work";
    $("horseWorkshop").hidden = !work;
    $("horseCabinet").hidden = work;
    for (const b of $("horseRooms").children) b.setAttribute("aria-pressed", String(b.dataset.room === this.room));
    keepFocus(() => {
      if (!work) return showCabinet(this, horses);
      const shown = this.preview ?? one.stage;
      const label = [one.name, stepName(shown), views[season]].join(" · ");
      const mural = workshop(toSvg(artisanHorse(one, shown)), season, label, shown === 5 && !env.still);
      if (shown !== one.stage) mural.append(h("span", { class: "dh-preview", text: say("Preview", "Förhandsvisning") }));
      $("horseWorkshop").replaceChildren(mural, this.paints(one, env, season), this.ledger(one, shown));
    });
  }
}
