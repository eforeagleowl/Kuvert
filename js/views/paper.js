// Kuvert on paper: a sheet of tickets to cut out (scan a ticket's code when its film is watched and Kuvert
// marks it), a horse to fold, and the year as a book. All of it is drawn by the print shop (js/print) and
// shown here as it will print. A page of Stats, fetched when first opened.
import { $, h } from "../ui/dom.js";
import { t, plural, LOCALE } from "../i18n/index.js";
import { toSvg, inks, stockFor } from "../print/shop.js";
import { ticket } from "../print/paper.js";
import { ticketSheets, foldHorse, yearBook, PER_SHEET } from "../print/sheets.js";
import { paintStage, PAINT_NAMES } from "../state/stats.js";
import { metadataFor } from "../state/facts.js";
import { reviewYears, pickYear, yearReview } from "../state/year.js";
import { passportRecords } from "../journeys/passport.js";
import { exportLibrary } from "../storage/library-backup.js";
import { dateFull } from "../state/dates.js";
import { codeOf, watchedLink } from "../print/code.js";

const shuffled = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const capital = (s) => s.charAt(0).toLocaleUpperCase(LOCALE) + s.slice(1);

export class PaperPage {
  constructor(app) {
    this.app = app;
    this.drawn = null; // the films drawn for "at random", until others are asked for
    $("paperWhich").addEventListener("change", () => this.renderTickets());
    $("paperOthers").addEventListener("click", () => {
      this.drawn = null;
      this.renderTickets();
    });
    $("paperPrintTickets").addEventListener("click", () => this.print(this.ticketSheets()));
    $("paperPrintHorse").addEventListener("click", () => this.print([this.horseSheet()]));
    $("paperYear").addEventListener("change", () => this.renderBook());
    $("paperLines").addEventListener("change", () => this.renderBook());
    $("paperPrintBook").addEventListener("click", () => this.print(this.bookPages()));
  }
  render() {
    this.c = inks();
    this.renderTickets();
    this.renderHorse();
    this.renderBook();
  }
  get stage() {
    return this.app.seagal ? 0 : paintStage(this.app.store.p.seen.size, this.app.catalog.films.length);
  }

  // ---------------------------------------------------------------- tickets to cut out
  /** A film's printed ticket: still to be used (a code on its stub), or as its evening left it. */
  ticketOf(f, { date = "", rating = 0, line = "", list = null, code = true } = {}) {
    const { catalog } = this.app,
      own = catalog.byId.get(f.id),
      winner = !!own && catalog.isWinner(own),
      shelf = own && catalog.shelfOf(own),
      facts = metadataFor(f.id),
      stock = stockFor(f.y, winner, this.c),
      link = code ? codeOf(watchedLink(f.id, location.href)) : null;
    return ticket(f, {
      c: this.c,
      stock: stock.paper,
      band: stock.band,
      kicker: [f.y, shelf ? t(shelf.label) : list || this.app.list.name].join(" · "),
      meta: [facts?.director, facts?.runtime ? t("{n} min", { n: facts.runtime }) : ""].filter(Boolean).join(" · "),
      date,
      rating,
      line,
      no: own ? catalog.ticketNumber(own) : "",
      code: link?.d || "",
      codeSize: link?.size || 0,
    });
  }
  /** The films to print, as the choice above the preview says. */
  films() {
    const { catalog, store } = this.app,
      which = $("paperWhich").value,
      unwatched = catalog.films.filter((f) => !store.p.seen.has(f.id) && f.kind !== "album");
    if (which === "all") return unwatched;
    if (which === "winners") return unwatched.filter((f) => catalog.isWinner(f));
    // At random: drawn once and kept, so the sheet printed is the sheet shown.
    const still = this.drawn?.filter((f) => !store.p.seen.has(f.id));
    if (!still || still.length < Math.min(PER_SHEET, unwatched.length)) this.drawn = shuffled(unwatched).slice(0, PER_SHEET);
    else this.drawn = still;
    return this.drawn;
  }
  ticketSheets() {
    return ticketSheets(this.films().map((f) => this.ticketOf(f)), {
      c: this.c,
      foot: t("Kuvert · cut the tickets out · when you have watched one, scan its code"),
      label: (n, of) => t("Tickets to cut out, sheet {n} of {of}", { n, of }),
    });
  }
  renderTickets() {
    const { catalog } = this.app,
      films = this.films();
    $("paperWhich").querySelector('[value="winners"]').hidden = !catalog.hasShelves || !catalog.films.some((f) => catalog.isWinner(f));
    $("paperOthers").hidden = $("paperWhich").value !== "random" || films.length < PER_SHEET;
    $("paperPrintTickets").disabled = !films.length;
    const sheets = Math.ceil(films.length / PER_SHEET);
    $("paperTicketsNote").textContent = films.length ? t("{tickets} on {sheets}.", { tickets: plural(films.length, "ticket"), sheets: plural(sheets, "sheet") }) : t("Every film here is watched: there is no ticket left to print.");
    // The first sheet, as it will print.
    const first = films.length ? ticketSheets(films.slice(0, PER_SHEET).map((f) => this.ticketOf(f)), { c: this.c, foot: t("Kuvert · cut the tickets out · when you have watched one, scan its code"), label: () => t("Tickets to cut out, the first sheet") })[0] : null;
    $("paperTickets").replaceChildren(...(first ? [toSvg(first, { cls: "sheet" })] : []));
  }

  // ---------------------------------------------------------------- a horse to fold
  horseSheet() {
    return foldHorse({
      c: this.c,
      stage: this.stage,
      words: {
        title: t("A dala horse to fold"),
        steps: [t("Cut along the outer line."), t("Fold along the dotted line, the paint outside."), t("Stand it on its four legs.")],
        name: this.app.list.name + " · " + t(PAINT_NAMES[this.stage]),
        foot: t("Kuvert · painted as far as yours is"),
      },
    });
  }
  renderHorse() {
    $("paperHorseBlock").hidden = this.app.seagal; // at the depot there is no horse to fold
    if (this.app.seagal) return;
    $("paperHorse").replaceChildren(toSvg(this.horseSheet(), { cls: "sheet" }));
    $("paperHorseNote").textContent = t("It is painted as far as yours is: {paint}.", { paint: t(PAINT_NAMES[this.stage]) });
  }

  // ---------------------------------------------------------------- the year as a book
  records() {
    try {
      return passportRecords(exportLibrary(this.app.storage, { store: this.app.store }));
    } catch {
      return [];
    }
  }
  bookPages() {
    const records = this.records(),
      year = Number($("paperYear").value),
      review = yearReview(records, year),
      lines = $("paperLines").checked,
      films = records.filter((r) => (r.date || "").startsWith(year + "-")).sort((a, b) => a.date.localeCompare(b.date));
    const months = [];
    for (const r of films) {
      const m = Number(r.date.slice(5, 7)) - 1,
        name = capital(new Date(year, m, 1).toLocaleDateString(LOCALE, { month: "long" }));
      if (months.at(-1)?.m !== m) months.push({ m, name, tickets: [] });
      months.at(-1).tickets.push(this.ticketOf(r, { date: r.date, rating: r.rating || 0, line: lines ? r.note.split("\n")[0] : "", list: r.list, code: false }));
    }
    const hours = Math.round(review.minutes / 60);
    const facts = [
      [t("Films"), String(review.films)],
      [t("Hours"), String(hours)],
      [t("Evenings"), String(review.evenings)],
      ...(review.run > 1 ? [[t("Most evenings in a row"), String(review.run)]] : []),
      ...(review.busiest ? [[t("Busiest month"), capital(new Date(year, review.busiest.month, 1).toLocaleDateString(LOCALE, { month: "long" })) + " · " + plural(review.busiest.films, "film")]] : []),
      ...(review.oldest ? [[t("Oldest film"), review.oldest.t + " (" + review.oldest.y + ")"]] : []),
    ];
    return yearBook({
      c: this.c,
      stage: this.stage,
      year,
      name: this.app.list.name,
      months,
      best: review.top.map((f) => ({ title: f.t, rating: f.rating })),
      facts,
      words: {
        kicker: t("The film year"),
        cover: t("The film year"),
        best: t(review.rated ? "The year's best" : "The year's latest"),
        numbers: t("The year in numbers"),
        more: t("(continued)"),
        foot: t("Made from your Kuvert on {day}", { day: dateFull(new Date().toISOString().slice(0, 10)) }),
      },
    });
  }
  renderBook() {
    const records = this.records(),
      years = reviewYears(records),
      select = $("paperYear"),
      chosen = Number(select.value) || pickYear(years);
    $("paperBookEmpty").hidden = years.length > 0;
    $("paperBookControls").hidden = !years.length;
    $("paperBook").hidden = !years.length;
    if (!years.length) return;
    select.replaceChildren(...years.map((y) => new Option(String(y), String(y))));
    select.value = String(years.includes(chosen) ? chosen : years[0]);
    const pages = this.bookPages();
    $("paperBookNote").textContent = t("{pages}, A4.", { pages: plural(pages.length, "page") });
    $("paperBook").replaceChildren(...pages.map((page) => toSvg(page, { cls: "sheet" })));
  }

  // ---------------------------------------------------------------- the printer
  /** Sends sheets to the printer: they alone are on the paper (css/paper.css), each one a page. */
  print(sheets) {
    if (!sheets.length) return;
    const root = $("printRoot"),
      html = document.documentElement;
    root.replaceChildren(...sheets.map((sheet) => toSvg(sheet, { cls: "print-sheet" })));
    html.dataset.printing = "";
    const done = () => {
      delete html.dataset.printing;
      root.replaceChildren();
      removeEventListener("afterprint", done);
    };
    addEventListener("afterprint", done);
    window.print();
  }
}
