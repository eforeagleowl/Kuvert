// The yearbook follows the active list. Opening a month or a print lets the reader
// revisit those watches without changing the list, their ranking or tonight's pick.
import { h } from "../ui/dom.js";
import { LOCALE, plural, t } from "../i18n/index.js";
import { illustratedFilm } from "../print/illustrated.js";
import { ratingOf } from "../state/stats.js";
import { cityFY, iconFY } from "./film-year-art.js";
import { favoritesShelf } from "./film-year-ui.js";

export const perPage = 5;

// Give every five-star film a place. Before the first five, use the best ratings
// available, or show the latest watches when the reader hasn't rated a film yet.
export function highlights(p, data) {
  if (data.favorites.length) return { title: t("Five-star films"), films: data.favorites };
  const latest = [...data.films].reverse();
  const rated = latest.filter((f) => ratingOf(p, f.id) != null);
  if (!rated.length) return { title: t("Recent films"), films: latest.slice(0, perPage) };
  rated.sort((a, b) => ratingOf(p, b.id) - ratingOf(p, a.id));
  return { title: t("Top rated"), films: rated.slice(0, perPage) };
}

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

export function edition({ app, data, page, onPage, onMonth, onFilm }) {
  const p = app.store.p;
  const picks = highlights(p, data);
  const last = 1 + Math.ceil(picks.films.length / perPage);
  const current = Math.min(page, last);
  const title = current === 0 ? t("Cover") : current === last ? t("Twelve months") : picks.title;
  const tiles = picks.films.slice((current - 1) * perPage, current * perPage);
  const leaf = current === 0 ? cover(data, picks.films) : h("div", { class: "fy-page" },
    h("div", { class: "fy-book-tag", text: "Kuvert · " + data.year }),
    h("h2", { text: title }),
    current === last ? indexPage(p, data.months, onMonth) : favoritesShelf(app, tiles, onFilm),
    current !== last && tiles.length <= 3 ? cityFY() : null,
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
  return h("section", { class: "fy-book-wrap", attrs: { "aria-label": t("Yearbook") } },
    h("div", { class: "fy-book" }, leaf),
    h("div", { class: "fy-steps" }, turn(-1),
      h("span", { attrs: { role: "status" }, text: title + " · " + (current + 1) + " / " + (last + 1) }),
      turn(1)));
}
