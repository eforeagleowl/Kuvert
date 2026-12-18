// Foajén connects existing destinations. Navigation leaves each collection's
// filters, library view, ballots and saved ticket in the care of their own pages.
import { $, h, s, icon, keepFocus } from "../ui/dom.js";
import { plural, swedish, t } from "../i18n/index.js";
import { GALA_LIST_ID } from "../data/lists.js";
import { defaultWatchDate } from "../state/dates.js";
import { academyYears, academySummary } from "../state/academy.js";
import { createHall } from "../foyer/hall.js";
import { programme, visiblePick, latestWatch } from "../foyer/programme.js";

const say = (en, sv) => swedish ? sv : en;
const routes = { collections: "journeys", letters: "diary", rematch: "tonight", draw: "tonight", journal: "stats", yearbook: "stats" };

function directory(app, go, film, recent) {
  const { store, catalog, list, stage } = app;
  const n = store.p.seen.size, votes = academySummary(academyYears(store.p, catalog));
  const sealed = app.diary.letters().filter(letter => !letter.opened).length;
  const gala = list.id === GALA_LIST_ID;
  const entries = [
    ["tonight", say("Tonight", "Ikväll"), film?.t || (stage.saved() ? say("Saved ticket", "Sparad biljett") : say("Back to the envelope", "Till kuvertet"))],
    ["collections", say("Envelopes", "Kuvertsamlingen"), say("Browse collections", "Bläddra i samlingar")],
    ["library", say("Film library", "Filmbiblioteket"), plural(catalog.films.length, "film")],
    ["album", say("Stamp album", "Frimärksalbum"), say(n === 1 ? "1 stamp" : n + " stamps", n + " frimärken")],
    ["station", gala ? "Union Station" : "Centralstation", say("See departures", "Se avgångar")],
    ["journal", say("Film journal", "Filmdagboken"), recent ? say("Latest · ", "Senast · ") + recent.t : say("Your film nights", "Dina filmkvällar")],
    ["stats", say("My film life", "Mitt filmliv"), say("Stats and yearbook", "Statistik och årsbok")],
    votes.years && ["academy", say("Your Academy", "Din akademi"), votes.open ? t("{n} waiting for your vote", { n: votes.open }) : say("Your winners", "Dina vinnare")],
    votes.years && ["rematch", say("Rematch", "Returmatch"), app.rematch.loaded?.current ? say("Continue the rematch", "Fortsätt returmatchen") : say("Draw two rivals", "Dra två rivaler")],
    ["paper", say("Kuvert on paper", "Kuvert på papper"), say("Tickets and keepsakes", "Biljetter och minnen")],
    ["horses", say("Dala horses", "Dalahästar"), say("Your painted shelf", "Dina målade hästar")],
    ["letters", say("Letters to yourself", "Brev till dig själv"), sealed ? t("{n} sealed", { n: sealed }) : say("Write a letter", "Skriv ett brev")],
  ];
  return entries.filter(Boolean).map(([key, title, subtitle]) =>
    h("button", { type: "button", class: "fj-entry", dataset: { key: "fj-to-" + key }, on: { click: () => go(key) } },
      s("svg", { class: "fj-thumb", viewBox: "0 0 160 100", "aria-hidden": "true" },
        s("use", { href: "assets/foyer/directory.svg#fjp-" + key })),
      h("span", {}, h("b", { text: title }), h("small", { text: subtitle })), icon("chevron")));
}

export class Foyer {
  constructor(app) {
    this.app = app;
    this.go = this.go.bind(this);
    this.hall = createHall(app, this.go);
    this.split = h("div", { class: "fj-split" });
    this.list = h("div", { class: "fj-list" });
    $("foyer").append(this.hall.toolbar, this.hall.greeting, this.hall.scene, this.split,
      h("section", { class: "fj-guide" }, h("h2", { text: t("Explore Kuvert") }), this.list));
    this.tick = () => {
      if (defaultWatchDate() !== this.day) this.render();
      else this.hall.update();
    };
  }

  render() {
    const { app, hall } = this;
    this.day = defaultWatchDate();
    if (!this.timer) {
      this.timer = setInterval(this.tick, 30000);
      document.addEventListener("visibilitychange", this.tick);
      window.addEventListener("storage", this.tick);
    }
    hall.update();
    // The frames show an opened ticket and a dated watch, or two house prints.
    // Keep the unopened ticket out of both frames, even for a house favourite.
    const open = visiblePick(app), last = latestWatch(app)?.film;
    const display = [open, last, ...["1942-casablanca", "1985-the-color-purple", "1960-the-apartment"].map(id => app.catalog.byId.get(id))]
      .filter(f => f && (f === open || f !== app.store.currentFilm || app.store.p.seen.has(f.id)));
    this.feature = display[0];
    hall.posters(this.feature, display.find(f => f !== this.feature));
    if ($("printViewer").open) app.library.viewer.refreshWatch();
    keepFocus(() => {
      const { program, board } = programme(app, this.go, Number(this.board?.dataset.index || 0));
      this.board = board;
      this.split.replaceChildren(program, board);
      this.list.replaceChildren(...directory(app, this.go, open, last));
    });
  }

  leave() {
    clearInterval(this.timer);
    this.timer = null;
    document.removeEventListener("visibilitychange", this.tick);
    window.removeEventListener("storage", this.tick);
    this.hall.reset();
  }

  back() {
    if (this.hall.enlarged()) this.hall.reset();
    else this.go("tonight");
  }

  async go(key) {
    const { app } = this;
    if (key === "gallery") {
      // Open the existing viewer in place, without changing the library's remembered view.
      try { await app.library.ready(); }
      catch { return app.toast.show(t("That couldn't be fetched. Check your connection and try again.")); }
      if (app.router.page !== "foyer" || $("printViewer").open) return;
      const films = app.catalog.films;
      if (!films.length) return this.go("library");
      app.library.viewer.open(films, this.feature || films.find(f => f !== app.store.currentFilm) || films[0]);
      return;
    }
    const route = routes[key] || key;
    await app.router.show(route);
    if (app.router.page !== route) return;
    if (key === "draw" && !app.stage.open && !app.stage.busy) app.stage.drawOrFinale();
    if (key === "journal" || key === "yearbook" || key === "stats") {
      const fy = app.stats.filmYear;
      if (!fy?.data.films.length) return;
      if (key === "journal") {
        const date = latestWatch(app)?.date;
        if (date) {
          fy.render(Number(date.slice(0, 4)));
          fy.openMonth(Number(date.slice(5, 7)) - 1);
        }
      } else fy.open(key === "yearbook" ? "book" : "overview");
    }
    if (key === "letters") {
      $("letterText").focus({ preventScroll: true });
      $("lettersBlock").scrollIntoView({ block: "start" });
    }
    if (key === "rematch") {
      if (app.rematch.loaded?.current) {
        app.slips.bring("rematch");
        $("rematch").querySelector("button")?.focus();
      } else await app.rematch.draw();
    }
  }
}
