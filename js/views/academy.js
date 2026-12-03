// Your Academy's page (js/state/academy.js has the rules): a wall of the award's years. A year whose films
// you have all seen is yours to decide; a decided year shows the history you would have written, beside
// the one that was. Nothing new is kept: your vote is the verdict on the winner's stub. A page of Stats,
// fetched when first opened.
import { $, h, keepFocus } from "../ui/dom.js";
import { t, ordinal, plural } from "../i18n/index.js";
import { academyYears, academySummary } from "../state/academy.js";

const SHOWS = ["all", "vote", "decided", "watch"];

export class AcademyPage {
  constructor(app) {
    this.app = app;
    this.show = null; // which years are shown: the ones waiting for a vote, when the page opens on some
    this.changing = null; // the ceremony whose decision is being changed
    this.sharing = false;
    $("academyShare").addEventListener("click", () => this.share());
  }
  years() {
    return academyYears(this.app.store.p, this.app.catalog);
  }
  /** The prize goes to a film: the winner keeps it, or another takes it. A verdict in the save, like any other. */
  give(year, film) {
    const { store, toast } = this.app,
      keeps = film === year.winner;
    this.changing = null;
    const undo = store.judge(year.winner.id, keeps ? "yes" : "no", keeps ? null : film.id);
    this.app.play("stamp");
    toast.show(keeps ? t("{year}: {title} keeps it.", { year: year.year, title: film.t }) : t("{year}: yours goes to {title}.", { year: year.year, title: film.t }), undo);
    this.settle(year.c, "academy-change-" + year.c);
  }
  /**
   * A plaque has just changed what it holds (films to choose from, or the choice made): it is painted now,
   * and the keyboard goes to what took the place of the button that was pressed.
   */
  settle(c, key) {
    this.paint();
    const plaque = $("academyWall").querySelector('li[data-year="' + c + '"]');
    (plaque?.querySelector('[data-key="' + key + '"]') || plaque?.querySelector('[aria-pressed="true"]') || plaque?.querySelector("button"))?.focus({ preventScroll: true });
  }
  /** A decided year, undecided again. */
  clear(year) {
    const { store, toast } = this.app;
    this.changing = null;
    // The same verdict said twice is taken back (js/state/store.js), and the film that should have won with it.
    const undo = store.setVerdict(year.winner.id, store.p.verdicts[year.winner.id]);
    toast.show(t("{year} is undecided again.", { year: year.year }), undo);
    this.settle(year.c, "");
  }
  render() {
    keepFocus(() => this.paint());
  }
  paint() {
    const { catalog, stage, store } = this.app,
      years = this.years(),
      sum = academySummary(years);
    $("academyEmpty").hidden = years.length > 0;
    $("academyBody").hidden = !years.length;
    if (!years.length) return;
    $("academySummary").textContent = sum.decided
      ? t("{decided} decided · {overturned} overturned", { decided: plural(sum.decided, "year"), overturned: sum.overturned }) + (sum.open ? " · " + t("{n} waiting for your vote", { n: sum.open }) : "")
      : sum.open
        ? t("{n} waiting for your vote", { n: sum.open })
        : catalog.prize
          ? t("Watch every film of a year, and its {prize} is yours to give.", { prize: catalog.prize })
          : t("Watch every film of a year, and its prize is yours to give.");
    $("academyShare").hidden = !years.some((year) => year.state === "decided" && year.pick);
    // Which years to show.
    const counts = { all: years.length, vote: sum.open, decided: sum.decided, watch: sum.watching },
      labels = { all: t("Every year"), vote: t("To vote"), decided: t("Decided"), watch: t("Still to watch") };
    if (!counts[this.show]) this.show = this.show === null && sum.open ? "vote" : "all";
    $("academyShow").replaceChildren(
      ...SHOWS.filter((show) => show === "all" || counts[show]).map((show) =>
        h(
          "button",
          {
            type: "button",
            dataset: { key: "academy-show-" + show },
            attrs: { "aria-pressed": String(this.show === show) },
            on: {
              click: () => {
                this.show = show;
                this.render();
              },
            },
          },
          labels[show] + " ",
          h("span", { class: "n", text: String(counts[show]) }),
        ),
      ),
    );
    const film = (year, f) =>
      h(
        "button",
        {
          class: "plaque-film" + (f === year.winner ? " won" : ""),
          type: "button",
          dataset: { key: "academy-" + year.c + "-" + f.id },
          attrs: { "aria-pressed": String(year.pick === f) },
          on: { click: () => this.give(year, f) },
        },
        h("span", { text: f.t }),
        f === year.winner ? h("small", { text: t("won on the night") }) : null,
      );
    const link = (text, key, run, label = null) => h("button", { class: "link", type: "button", text, dataset: { key }, attrs: label ? { "aria-label": label } : {}, on: { click: run } });
    const plaque = (year) => {
      const head = h("header", {}, h("b", { text: String(year.year) }), h("span", { text: t("the {ord} {ceremony}", { ord: ordinal(year.c), ceremony: catalog.ceremonyName }) })),
        changing = this.changing === year.c && year.state === "decided";
      // Yours to decide: every film of the year, to give it to. (Also a decided year being changed.)
      if (year.state === "vote" || changing)
        return h(
          "li",
          { class: "plaque voting", dataset: { year: String(year.c) } },
          head,
          h("p", { class: "plaque-ask", text: t("Which gets it from you?") }),
          h("div", { class: "plaque-films", attrs: { role: "group", "aria-label": t("The films of {year}", { year: year.year }) } }, ...year.films.map((f) => film(year, f))),
          changing
            ? h(
                "p",
                { class: "plaque-links" },
                link(t("Leave it as it is"), "academy-leave-" + year.c, () => {
                  this.changing = null;
                  this.settle(year.c, "academy-change-" + year.c);
                }),
                link(t("Clear my vote"), "academy-clear-" + year.c, () => this.clear(year)),
              )
            : null,
        );
      if (year.state === "decided")
        return h(
          "li",
          { class: "plaque decided" + (year.agreed ? " agreed" : " overturned"), dataset: { year: String(year.c) } },
          head,
          h("p", { class: "plaque-yours" }, h("small", { text: year.agreed ? t("Yours, as on the night") : t("Yours") }), h("strong", { text: year.pick ? year.pick.t : t("Not {title}", { title: year.winner.t }) })),
          year.agreed ? null : h("p", { class: "plaque-theirs" }, h("small", { text: t("On the night") }), h("span", { text: year.winner.t })),
          h(
            "p",
            { class: "plaque-links" },
            link(
              t("Change"),
              "academy-change-" + year.c,
              () => {
                this.changing = year.c;
                this.settle(year.c, "");
              },
              t("Change your choice for {year}", { year: year.year }),
            ),
          ),
        );
      // Films still to watch: a dot for each, and the next one can go on tonight's ticket from here.
      const next = year.films.find((f) => !store.p.seen.has(f.id));
      return h(
        "li",
        { class: "plaque watching", dataset: { year: String(year.c) } },
        head,
        h("p", { class: "plaque-pips", attrs: { "aria-hidden": "true" } }, ...year.films.map((f) => h("i", { class: store.p.seen.has(f.id) ? "seen" : "" }))),
        h("p", { class: "plaque-left", text: t("{seen} of {films} seen", { seen: year.seen, films: plural(year.films.length, "film") }) }),
        h("p", { class: "plaque-links" }, link(t("Open {title}", { title: next.t }), "academy-open-" + year.c, () => stage.openFilm(next.id))),
      );
    };
    $("academyWall").replaceChildren(...years.filter((year) => this.show === "all" || year.state === this.show).map(plaque));
  }
  /** The history you would have written, as a picture for the group chat. */
  async share() {
    const { app } = this,
      years = this.years(),
      decided = years.filter((year) => year.state === "decided" && year.pick);
    if (this.sharing || !decided.length) return;
    this.sharing = true;
    try {
      const [{ toCanvas, inks }, { academyPicture }] = await Promise.all([import("../print/shop.js"), import("../print/pictures.js")]);
      await Promise.all(['600 60px "Playfair Display"', 'italic 500 30px "Playfair Display"', '400 28px "Familjen Grotesk"', '700 24px "Courier Prime"'].map((font) => document.fonts.load(font))).catch(() => {});
      const sum = academySummary(years);
      const drawing = academyPicture({
        c: inks(),
        name: app.list.name,
        rows: decided.map((year) => ({ year: String(year.year), yours: year.pick.t, theirs: year.agreed ? "" : year.winner.t })),
        words: { title: t("My Academy"), theirs: t("On the night: {title}"), foot: t("{decided} decided · {overturned} overturned", { decided: plural(sum.decided, "year"), overturned: sum.overturned }), more: t("and {n} more") },
      });
      const out = await app.share.deliver(toCanvas(drawing, { scale: 1 }), "kuvert-my-academy.png", t("My Academy") + " · " + app.list.name);
      if (out === "saved") app.toast.show(t("Picture saved as {file}.", { file: "kuvert-my-academy.png" }));
    } catch (e) {
      app.toast.show(t(e.message || "The image couldn't be made."));
    } finally {
      this.sharing = false;
    }
  }
}
