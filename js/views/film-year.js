// The annual pages sit above Stats' all-time totals. Only the current view is
// drawn. Switching between them never changes the active ticket or watch history.
import { $, h, icon } from "../ui/dom.js";
import { t } from "../i18n/index.js";
import { titleParts } from "../i18n/titles.js";
import { dateFull } from "../state/dates.js";
import { metadataFor } from "../state/facts.js";
import { ratingOf, stampValue } from "../state/stats.js";
import { filmYear, runtimeOf, highlights, perPage } from "../state/film-year.js";
import { iconFY } from "./film-year-art.js";
import { buttonFY, mountFY, selectFY } from "./film-year-ui.js";
import { overview } from "./film-overview.js";
import { journal, hasWriting, memory } from "./film-journal.js";
import { edition } from "./film-edition.js";

const tabs = [
  ["overview", t("Overview"), "chart"],
  ["journal", t("Journal"), "note"],
  ["calendar", t("Calendar"), "calendar"],
  ["book", t("Yearbook"), "book"],
];

export class FilmYear {
  constructor(app) {
    this.app = app;
    this.root = $("kv-year");
    this.view = "overview";
    this.hours = false;
    this.kind = "director";
    this.page = 0;
    this.root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.selected) {
        e.preventDefault();
        this.back();
      }
    });
  }

  render(year = this.data?.year) {
    const { store, catalog } = this.app;
    const data = filmYear(store.p, catalog, year);
    if (this.data?.year !== data.year || !data.films.length) {
      this.month = data.months.findLastIndex((m) => m.length);
      this.page = 0;
      this.group = this.selected = this.day = this.notesOnly = null;
      if (!data.films.length) this.view = "overview";
    }
    this.data = data;
    if (this.month < 0 && data.films.length) this.month = data.months.findLastIndex((m) => m.length);
    if (this.group) this.group = data.groups[this.kind].find((g) => g.label === this.group.label);
    // Saving a note can also change a rating or remove the last written line.
    // Keep the film open in its own month if it just left the current selection.
    if (this.selected && !this.readingList().includes(this.selected)) {
      const month = data.months.findIndex((m) => m.includes(this.selected));
      if (month < 0) this.selected = null;
      else {
        this.group = this.notesOnly = null;
        this.month = month;
        this.view = "journal";
      }
    }
    this.paint();
  }

  header() {
    const { year, years } = this.data;
    const all = buttonFY("all", "fy-all", () => {
      const heading = $("watchthroughHeading");
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start" });
    }, icon("down"), t("All time"));
    const nav = years.length > 0 && h("nav", { attrs: { "aria-label": t("My film year") } },
      tabs.map(([key, label, mark]) => {
        const button = buttonFY(key, "", () => this.open(key), mark === "book" ? iconFY(mark) : icon(mark), label);
        if (key === this.view) button.setAttribute("aria-current", "page");
        return button;
      }));
    const select = years.length > 1 && selectFY("fy-year", "fy-year", t("Viewing year"), years.map((y) => [y, String(y)]), year,
      (value) => this.render(Number(value)));
    return h("div", { class: "fy-top" }, nav, all, select);
  }

  paint(focus, scroll = false) {
    const { app, data, selected, group, month, day, page } = this;
    const active = this.root.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const onFilm = (f) => this.inspect(f);
    this.root.classList.toggle("fy-typeset", !!this.typeset);
    const typeSwitch = () => buttonFY("type", "fy-textlink", () => {
      this.typeset = !this.typeset;
      this.paint();
    }, this.typeset ? t("Use handwriting") : t("Use plain type"));
    let pane;
    if (selected) pane = this.detail(selected, typeSwitch);
    else if (this.view === "overview") pane = overview(this);
    else if (this.view === "book") {
      pane = edition({ app, data, page, onFilm, typeSwitch, plain: !!this.typeset,
        onMonth: (i) => this.openMonth(i),
        onPage: (i, jump = false) => {
          this.page = i;
          this.paint(jump ? "fy-nextpage" : null, jump);
        },
      });
    } else {
      pane = journal({
        app, data, month, day, group, calendar: this.view === "calendar", onFilm, typeSwitch,
        notes: this.notes(), notesOnly: this.notesOnly,
        onNotes: () => { this.notesOnly = !this.notesOnly; this.paint("fy-notes", true); },
        onDay: (date) => { this.day = date; },
        onMonth: (i) => { this.month = i; this.day = null; this.paint(); },
        onBack: () => { this.group = null; this.view = "overview"; this.paint(this.sourceKey); },
      });
    }
    this.root.replaceChildren(this.header(), h("div", { class: "fy-body" }, pane));
    this.root.hidden = false;
    if (scroll && this.root.getBoundingClientRect().top < 0) this.root.scrollIntoView({ block: "start" });
    const key = focus || active;
    if (!key) return;
    let target = this.root.querySelector('[data-key="' + CSS.escape(key) + '"]');
    // A reader who reaches either end can immediately turn back.
    if (target?.disabled) target = target.parentElement.querySelector("button:enabled");
    target ||= this.root.querySelector("nav [aria-current], .fy-all");
    target?.focus({ preventScroll: true });
    if (target && focus && !scroll) target.scrollIntoView({ block: "nearest" });
  }

  open(view, page = 0) {
    this.view = view;
    this.page = page;
    this.group = this.selected = this.day = this.notesOnly = null;
    this.paint("fy-" + view, true);
  }
  openMonth(index) {
    this.month = index;
    this.open("journal");
  }
  openGroup(kind, label) {
    this.sourceKey = document.activeElement?.dataset.key;
    this.kind = kind;
    this.group = this.data.groups[kind].find((g) => g.label === label);
    this.view = "journal";
    this.paint("fy-back", true);
  }
  notes() {
    const { reviews } = this.app.store.p;
    return this.data.films.filter((f) => hasWriting(reviews[f.id]));
  }
  readingList() {
    if (this.view === "overview" || this.view === "book") {
      const films = highlights(this.app.store.p, this.data).films;
      return this.view === "overview" ? films.slice(0, perPage) : films;
    }
    const list = this.notesOnly ? this.notes() : this.group?.films || this.data.months[this.month] || [];
    return this.view === "calendar" ? list : [...list].reverse();
  }
  inspect(f) {
    this.selected = f;
    this.paint("fy-return", true);
  }
  back() {
    const f = this.selected;
    this.selected = null;
    if (this.view === "calendar") this.day = this.app.store.p.dates[f.id];
    if (this.view === "book") this.page = 1 + Math.floor(this.readingList().indexOf(f) / perPage);
    this.paint("fy-film-" + f.id);
  }

  detail(f, typeSwitch) {
    const { store, stage } = this.app, p = store.p;
    const list = this.readingList(), index = list.indexOf(f);
    const step = (n, label) => {
      const btn = buttonFY("step-" + n, "fy-step", () => {
        this.selected = list[index + n];
        this.paint();
      }, iconFY("arrow", n < 0 ? "fy-rev" : ""));
      btn.setAttribute("aria-label", label);
      btn.disabled = !list[index + n];
      return btn;
    };
    const controls = h("div", { class: "fy-row" },
      buttonFY("return", "fy-textlink fy-close", () => this.back(), iconFY("arrow", "fy-rev"), tabs.find(([k]) => k === this.view)[1]),
      h("div", { class: "fy-steps" }, step(-1, t("Previous film")), (index + 1) + " / " + list.length, step(1, t("Next film"))));
    const rating = ratingOf(p, f.id), mins = runtimeOf(p, f);
    const facts = [metadataFor(f.id)?.director, f.y, mins && t("{n} min", { n: mins })].filter(Boolean);
    const alternate = this.view === "journal" ? "calendar" : "journal";
    return h("section", { class: "fy-inspect" }, controls,
      h("div", { class: "fy-ticket" }, mountFY(p, f),
        h("div", {},
          h("div", { class: "fy-kicker" }, iconFY("crowns"), t("Watched {day}", { day: dateFull(p.dates[f.id]) })),
          h("h2", { attrs: { "aria-live": "polite" } }, titleParts(f)),
          h("div", { class: "fy-entry-meta", text: facts.join(" · ") }),
          rating && h("span", { class: "fy-rating" }, h("span", { class: "fy-stars", text: "★" }), " ", stampValue(rating), " / 5"),
          h("div", { class: "fy-meta" },
            buttonFY("ticket", "fy-textlink", () => stage.openFilm(f.id), t("Open ticket")),
            buttonFY("alternate", "fy-textlink", () => {
              const date = p.dates[f.id];
              this.month = Number(date.slice(5, 7)) - 1;
              this.view = alternate;
              this.group = this.notesOnly = null;
              this.back();
            }, alternate === "calendar" ? t("Calendar") : t("Journal"), iconFY("arrow"))))),
      memory(this.app, f, typeSwitch));
  }
}
