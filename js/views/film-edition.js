// The yearbook follows the active list. Opening a month or a print lets the reader
// revisit those watches without changing the list, their ranking or tonight's pick.
import { h, icon } from "../ui/dom.js";
import { dateFull } from "../state/dates.js";
import { highlights, perPage } from "../state/film-year.js";
import { LOCALE, plural, t } from "../i18n/index.js";
import { illustratedFilm } from "../print/illustrated.js";
import { ratingOf } from "../state/stats.js";
import { cityFY, iconFY } from "./film-year-art.js";
import { buttonFY, favoritesShelf } from "./film-year-ui.js";
import { downloadYear } from "./film-year-download.js";

function cover({ films, year, minutes, missing }, picks) {
  const prints = picks.length > 2 ? [picks[0], picks[1], picks.at(-1)] : picks;
  // Do not present an incomplete sum as the total viewing time on the cover.
  const time = missing || !minutes ? "" : " · " + t("{h}h {m}m", { h: Math.floor(minutes / 60), m: minutes % 60 });
  return h("div", { class: "fy-cover" },
    iconFY("crowns"),
    h("div", { class: "fy-book-tag", text: "Kuvert" }),
    h("h2", { lang: "sv", text: "Mitt filmår" }),
    h("strong", { text: year }),
    h("div", { class: "fy-cover-art" }, prints.length ? prints.map(illustratedFilm) : cityFY()),
    h("small", { text: plural(films.length, "film") + time }));
}

function indexPage(p, months, onMonth) {
  const short = new Intl.DateTimeFormat(LOCALE, { month: "short" });
  const long = new Intl.DateTimeFormat(LOCALE, { month: "long" });
  return h("div", { class: "fy-filmstrip" }, months.map((films, i) => {
    const date = new Date(2000, i, 1);
    const featured = films.reduce((best, f) =>
      !best || ratingOf(p, f.id) > ratingOf(p, best.id) ? f : best, null);
    return h("button", {
      type: "button",
      dataset: { key: "fy-month-" + i },
      on: { click: () => onMonth(i) },
    }, featured ? illustratedFilm(featured) : h("i", { attrs: { "aria-hidden": "true" }, text: "—" }),
    h("abbr", { title: long.format(date), text: short.format(date).replace(".", "") }),
    h("span", { class: "sr-only", text: ", " + plural(films.length, "film") + (featured ? ", " + featured.t : "") }));
  }));
}

function momentPage(app, film, typeSwitch) {
  const p = app.store.p;
  return h("div", { class: "fy-recollection" },
    illustratedFilm(film),
    h("h3", { text: film.t }),
    h("time", { dateTime: p.dates[film.id], text: dateFull(p.dates[film.id]) }),
    h("p", { class: "fy-ink", dir: "auto", text: p.reviews[film.id].moment }),
    h("div", { class: "fy-meta" }, typeSwitch(),
      buttonFY("edit", "fy-textlink", () => app.dialogs.editReview(film.id), t("Edit note"))));
}

export function edition({ app, data, page, onPage, onMonth, onFilm, typeSwitch, plain }) {
  const p = app.store.p;
  const picks = highlights(p, data);
  const moments = data.films.filter((f) => p.reviews[f.id]?.moment);
  const firstMoment = 1 + Math.ceil(picks.films.length / perPage);
  const last = firstMoment + moments.length;
  const current = Math.min(page, last);
  const moment = moments[current - firstMoment];
  const title = current === 0 ? t("Cover") : current === last ? t("Twelve months") : moment ? t("Favorite moment") : picks.title;
  const tiles = picks.films.slice((current - 1) * perPage, current * perPage);
  const leaf = current === 0 ? cover(data, picks.films) : h("div", { class: "fy-page" },
    h("div", { class: "fy-book-tag", text: "Kuvert · " + data.year }),
    h("h2", { text: title }),
    current === last ? indexPage(p, data.months, onMonth) : moment ? momentPage(app, moment, typeSwitch) : favoritesShelf(app, tiles, onFilm),
    current < firstMoment && tiles.length <= 3 ? cityFY() : null,
    h("div", { class: "fy-folio fy-row" },
      h("span", { lang: "sv", text: "Mitt filmår" }),
      h("span", { text: String(current).padStart(2, "0") })));

  const turn = (delta) => h("button", {
    type: "button", class: "fy-step",
    dataset: { key: delta < 0 ? "fy-prevpage" : "fy-nextpage" },
    attrs: { "aria-label": delta < 0 ? t("Previous page") : t("Next page") },
    disabled: current + delta < 0 || current + delta > last,
    on: { click: () => onPage(current + delta) },
  }, iconFY("arrow", delta < 0 ? "fy-rev" : ""));
  const chapter = (key, name, start, end = start) => {
    const btn = buttonFY("jump-" + key, "fy-chapter", () => onPage(start, true), name, iconFY("arrow"));
    if (current >= start && current <= end) btn.setAttribute("aria-current", "location");
    return btn;
  };
  return h("section", { class: "fy-book-wrap", attrs: { "aria-label": t("Yearbook") } },
    h("div", { class: "fy-reader" },
      h("div", { class: "fy-book" }, leaf),
      h("div", { class: "fy-steps" }, turn(-1),
        h("span", { attrs: { role: "status" }, text: title + " · " + (current + 1) + " / " + (last + 1) }),
        turn(1))),
    h("div", { class: "fy-contents" },
      h("div", { class: "fy-kicker", lang: "sv" }, iconFY("crowns"), "Årsbok · ", data.year),
      h("h3", { text: t("Contents") }),
      chapter("cover", t("Cover"), 0),
      chapter("picks", picks.title, 1, firstMoment - 1),
      moments.length > 0 && chapter("moments", t("Favorite moments"), firstMoment, last - 1),
      chapter("index", t("Twelve months"), last),
      buttonFY("pdf", "fy-download", () => downloadYear(data, p, plain), icon("download"), t("Download PDF"))));
}
