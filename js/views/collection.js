// Kuvertsamlingen. The shelf, programmes and passport all read the same cross-list record.
// No stamp flags to migrate or reconcile when a watch is undone.
import { $, h, icon, mark } from "../ui/dom.js";
import { illustratedEnvelope, commemorativeStamp } from "../ui/envelopes.js";
import { t, localized, plural, LANG } from "../i18n/index.js";
import { localFilm, titleParts } from "../i18n/titles.js";
import { CURATED_COLLECTIONS } from "../data/curated.js";
import { readCustomLists } from "../data/lists.js";
import { metadataFor } from "../state/facts.js";

const crowns = () => mark("crowns", "crowns", "0 0 24 20");
const rule = (text) => h("div", { class: "col-rule" }, h("h2", { text }), h("span"), crowns());
const action = (cls, click, ...content) => h("button", { type: "button", class: cls, on: { click } }, content);
const number = (n) => String(n).padStart(2, "0");

function record(journeys, pack) {
  const seen = journeys.progress(pack.id);
  const total = pack.films.length, count = pack.films.filter(f => seen.has(f.id)).length;
  return { pack, seen, total, count, complete: count === total, title: localized(pack.title),
    status: t("{n} films · {seen} watched", { n: total, seen: count }) };
}

// An earlier edition is kept when it still has progress on a retired film
// (journeys/upgrade.js). Its programme and stamp must follow that copy too.
function edition(pack, installed) {
  const old = installed[pack.id];
  if (old?.version === pack.version || !Array.isArray(old?.films) || !old.films.length) return pack;
  if (old.films.some(f => !f?.id || typeof f.t !== "string" || !Number.isInteger(f.y))) return pack;
  return { ...pack, films: old.films };
}

export class Collection {
  constructor(journeys) {
    this.journeys = journeys;
    this.app = journeys.app;
    this.page = "discover";
    $("collectionDiscover").addEventListener("click", () => this.show("discover"));
    $("collectionMine").addEventListener("click", () => this.show("mine"));
    $("collectionPassport").addEventListener("click", () => this.show("passport"));
  }

  show(page, featured = null) {
    this.page = page;
    this.featured = featured;
    this.journeys.render();
    $("journeysHeading").focus({ preventScroll: true });
    $("page-journeys").scrollIntoView?.({ block: "start" });
  }

  render(packs, extras) {
    const discover = this.page === "discover", mine = this.page === "mine";
    const installed = readCustomLists(this.app.storage);
    const entries = packs.map(pack => record(this.journeys, edition(pack, installed)));
    const grid = $("curatedGrid"), personal = $("collectionPersonal");
    const heading = $("journeysHeading");
    heading.lang = discover ? "sv" : LANG;
    heading.textContent = discover ? "Kuvertsamlingen" : mine ? t("My envelopes") : t("Film passport");
    $("page-journeys").dataset.shelf = this.page;
    for (const [id, active] of [["collectionDiscover", discover], ["collectionMine", mine]]) {
      if (active) $(id).setAttribute("aria-current", "page");
      else $(id).removeAttribute("aria-current");
    }
    $("collectionPassport").hidden = !discover && !mine;
    grid.hidden = !discover;
    personal.hidden = discover;
    if (discover) {
      const [first, ...rest] = entries;
      grid.replaceChildren(this.cover(first, true),
        rule(t("More envelopes")), h("div", { class: "col-tiles" }, rest.map(entry => this.cover(entry))),
        rule(t("Awards")), h("div", { class: "col-awards" }, extras()));
      personal.replaceChildren();
    } else {
      grid.replaceChildren();
      personal.replaceChildren(...(mine ? this.mine(entries, installed) : this.book(entries)));
    }
  }

  // The large target looks inside. The separate shortcut goes straight to the usual random draw.
  cover(entry, hero = false) {
    const { pack, total, title, seen, count, complete, status } = entry;
    const here = this.app.list.id === pack.id;
    const run = here ? t("Back to Kuvert") : this.journeys.begun(pack.id) ? t("Continue this envelope") : t("Start this envelope");
    const direct = action("col-direct", () => here ? this.journeys.home() : this.journeys.start(pack), icon(here ? "undo" : "shuffle"), here && run);
    direct.dataset.key = "direct-" + pack.id;
    direct.title = run;
    direct.setAttribute("aria-label", run);
    const look = action("col-look", () => this.journeys.preview(pack),
      hero ? [icon("mail"), t("Open envelope"), icon("chevron")] : [h("span", { text: complete ? t("Completed") : count ? status : plural(total, "film") }), icon("chevron")]);
    look.dataset.key = "look-" + pack.id;
    look.setAttribute("aria-label", t("Open envelope") + " · " + title + " · " + status + (complete ? " · " + t("Completed") : ""));
    const contents = h("ol", { class: "collection-films sr-only", attrs: { "aria-label": t("The films in this envelope") } },
      pack.films.map(f => h("li", { class: seen.has(f.id) ? "seen" : "", text: localFilm(f).t + " (" + f.y + ")" + (seen.has(f.id) ? t(", watched") : "") })));
    return h("article", { class: "collection-card " + (hero ? "col-hero" : "col-tile"),
      dataset: { theme: pack.art || pack.palette, pack: pack.id, complete: String(complete) } },
      illustratedEnvelope(pack, hero ? "hero" : "folded"),
      h("div", { class: "col-copy" },
        hero && h("p", { class: "col-label" }, crowns(), t("Curated envelope")),
        h("h2", { text: title }),
        hero && h("p", { class: "col-caption", text: localized(pack.subtitle) + "." }),
        (hero || !count || complete) && h("span", { class: hero && count ? "col-hero-count" : "sr-only", text: status }),
        contents,
        h("div", { class: "col-controls" }, direct, look)));
  }

  mine(entries, installed) {
    const active = entries.filter(e => !e.complete && (e.count || installed[e.pack.id] || this.app.list.id === e.pack.id));
    const finished = entries.filter(e => e.complete);
    const section = (label, group) => [rule(label), h("div", { class: "col-progress" }, group.map(entry => {
      const { pack, seen, title, status, complete } = entry;
      const strip = h("span", { class: "col-stubs", attrs: { "aria-hidden": "true" } });
      // Only fetch the print catalogue if there are stamps to show.
      if (entry.count) import("../print/illustrated.js").then(({ illustratedFilm }) => {
        if (strip.isConnected) strip.replaceChildren(...pack.films.map(f => h("span", {}, seen.has(f.id) && illustratedFilm(f))));
      }).catch(() => {}); // The text and count are sufficient offline if a print didn't arrive.
      const resume = action("col-resume", () => this.journeys.preview(pack), illustratedEnvelope(pack, "small"),
        h("span", {}, h("strong", { text: title }), h("span", { class: "col-line" },
          complete ? [icon("check"), t("Completed")] : status, icon("chevron")), strip));
      resume.dataset.key = "resume-" + pack.id;
      return resume;
    }))];
    if (!active.length && !finished.length) return [h("div", { class: "col-empty" },
      icon("mail"), h("p", { text: t("Open a collection to keep its films and stamps here.") }),
      action("btn", () => this.show("discover"), t("Discover")))];
    return [...(active.length ? section(t("In progress"), active) : []), ...(finished.length ? section(t("Completed"), finished) : [])];
  }

  book(entries) {
    const earned = entries.filter(e => e.complete);
    const main = earned.find(e => e.pack.id === this.featured) || earned[0] || entries[0];
    const badge = ({ pack, complete, title, total, count }) => {
      const b = action("col-badge", () => this.journeys.preview(pack), commemorativeStamp(pack, complete),
        h("strong", { text: title }), h("span", { text: complete ? t("Collected") : count + " / " + total }));
      b.classList.toggle("is-earned", complete);
      b.dataset.key = "medal-" + pack.id;
      return b;
    };
    const intro = h("header", {}, crowns(), h("h2", { lang: "sv", text: "Filmpass" }),
      h("p", { text: t("{n} of {total} stamps collected", { n: earned.length, total: entries.length }) }));
    const book = h("div", { class: "col-book" },
      h("div", { class: "col-leaf" }, intro, badge(main)),
      h("div", { class: "col-leaf" }, entries.filter(e => e !== main).map(badge)));
    const actions = h("div", { class: "row col-print" },
      action("btn", () => this.journeys.passport.show(), icon("list"), t("Open cinema passport")));
    const result = [book, actions];
    if (main.complete && main.pack.id === this.featured) result.unshift(
      h("p", { class: "col-collect", attrs: { role: "status" } }, icon("check"), localized(main.pack.completion)));
    return result;
  }

  programme(pack) {
    const { journeys, app } = this;
    pack = edition(pack, readCustomLists(app.storage));
    const { seen, title, total, count, complete } = record(journeys, pack);
    const here = pack.id === app.list.id;
    const enter = (id) => {
      if (!here) return journeys.start(pack, id);
      journeys.dialog.close();
      if (id) app.stage.openFilm(id);
      else app.router.show("tonight");
    };
    const intro = h("div", { class: "col-intro" }, illustratedEnvelope(pack, "opening"),
      h("p", { class: "col-label" }, crowns(), "Kuvert № " + number(CURATED_COLLECTIONS.findIndex(p => p.id === pack.id) + 1)),
      h("p", { text: localized(pack.curatorNote || pack.introduction) }),
      h("p", { class: "col-sign", text: t("The projectionist") }));
    const list = h("ol", { class: "col-list" }, pack.films.map((film, i) => {
      const f = localFilm(film), done = seen.has(f.id);
      const runtime = metadataFor(f.id)?.runtime;
      const row = action("col-film", () => enter(f.id),
        done ? icon("check") : h("span", { class: "col-no", text: number(i + 1) }),
        h("span", {}, titleParts(f)), h("span", { class: "col-year" }, f.y,
          runtime && [h("i", { text: " · " }), h("span", { text: runtime + " min" })]), icon("chevron"));
      row.append(h("span", { class: "sr-only", text: done ? t(", watched") + " · " + t("Open ticket") : t("Pick for tonight") }));
      return h("li", {}, row);
    }));
    const progress = h("p", { class: "col-total", text: count ? t("{n} of {total} watched", { n: count, total }) : plural(total, "film") });
    const finish = () => {
      journeys.dialog.close();
      this.show("passport", pack.id);
    };
    const foot = complete ? [
      action("col-primary", finish, icon("check"), t("See commemorative stamp")),
      action("col-quiet", () => journeys.passport.show({ listId: pack.id, films: pack.films, seen }), t("Print your keepsake"))]
      : [action("col-primary", () => enter(null), icon("shuffle"), here || journeys.begun(pack.id) ? t("Continue this envelope") : t("Start this envelope"))];
    const paper = h("div", { class: "col-programme" }, h("h3", { text: t("Programme") }), progress, list, foot);
    journeys.open(title, h("div", { class: "col-inside" }, intro, paper));
    journeys.dialog.scrollTop = 0;
  }
}
