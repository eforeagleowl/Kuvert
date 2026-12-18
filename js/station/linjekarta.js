// The pocket edition of the Stats line map. Each sheet has at most five lines of three stops.
// The first sheet of the main collection follows Hitchcock, Wilder and Spielberg through five decades.
// These are only the stops and their order. Names, connections, ratings and tickets all come from the list.
import { h, s, icon, mark } from "../ui/dom.js";
import { t, swedish, decimal } from "../i18n/index.js";
import { artwork } from "./biljetten.js";
import { metadataFor } from "../state/facts.js";
import { lineMap } from "../state/linemap.js";
import { starText, ratingOf } from "../state/stats.js";
import { destination } from "./destinations.js";

const firstSheet = [
  ["1940-rebecca", "1944-double-indemnity", "1942-casablanca"],
  ["1954-rear-window", "1950-sunset-boulevard", "1951-an-american-in-paris"],
  ["1964-mary-poppins", "1960-the-apartment", "1965-the-sound-of-music"],
  ["1972-the-godfather", "1974-chinatown", "1975-jaws"],
  ["1984-amadeus", "1985-out-of-africa", "1985-the-color-purple"],
];

// Same decade index on every page. These printing inks keep the white-on-colour labels legible on paper.
const inks = ["#a53826", "#205d77", "#336348", "#87551f", "#69466f", "#235865", "#7a3e4c", "#424d7b", "#425d26", "#6e4b39", "#37616b"];
const inkOf = (decade) => inks[((decade - 1940) / 10 + inks.length) % inks.length];

/** Lay out the entire active list, including imports with no known directors, once per film.
 * A director transfer connects two adjacent decades in the same column. On later sheets we can
 * rearrange the three stops within a row to line up a shared director. */
export function mapSheets(catalog, directorOf, { opening = false } = {}) {
  const map = lineMap(catalog, directorOf, { least: 2 });
  const stations = new Map(map.stations.map((stop) => [stop.id, stop]));
  const directors = new Map(map.directors.map((line) => [line.key, line.name]));
  const pages = [];
  const featured = new Set(firstSheet.flat());
  const include = opening && [...featured].every((id) => stations.has(id));
  const stop = (id) => ({ id, decade: stations.get(id).decade });

  if (include) pages.push(firstSheet.map((row) => row.map(stop)));
  // Take turns across decades, so a long list doesn't open with five copies of the same line.
  const queues = map.decades.map((line) => line.stations.filter((id) => !include || !featured.has(id)));
  const rows = [];
  while (queues.some((q) => q.length)) {
    for (const q of queues) if (q.length) rows.push(q.splice(0, 3).map(stop));
  }
  for (let i = 0; i < rows.length; i += 5) pages.push(rows.slice(i, i + 5));

  const inCommon = (a, b) => stations.get(a.id).lines.find((key) => stations.get(b.id).lines.includes(key));
  for (const page of pages) {
    for (let i = 1; i < page.length; i++) {
      const above = page[i - 1], below = page[i];
      if (above[0].decade === below[0].decade) continue;
      for (let j = 0; j < Math.min(above.length, below.length); j++) {
        const match = include && page === pages[0] ? j : below.findIndex((b, k) => k >= j && inCommon(above[j], b));
        if (match < 0) continue;
        const shared = inCommon(above[j], below[match]);
        if (!shared) continue;
        [below[j], below[match]] = [below[match], below[j]];
        above[j].to = below[j].from = directors.get(shared);
      }
    }
  }
  return pages;
}

function skyline() {
  return s("svg", { class: "lk-sky", viewBox: "0 0 460 88", "aria-hidden": "true" },
    s("path", { fill: "currentColor", d: "M0 88V75h14V60l12-7 11 7v9h4V46h4V20h4V9h2v11h4v26h4v20h9V44h21v22h5V53l9-10 9 10v6h8V42l4-4 2-26 3 26 4 4v8h16v20h11V48h8v-7l3-4 2-30 3 30 3 4v7h6v12h5V50l7-8 7 8v20h5V36h8v-9l6-8 6 8v9h7v26h7V47h39v20h13V58l9-8 9 8v17h10V48h4V38h3l4-30 4 30h3v10h4v16h8V43h26v24h8V57l12-9 12 9v12h8V39h12v20h4V35h3l3-29 4 29h4v25h9V49h14v16h5v13h8V88Z" }),
    s("path", { stroke: "var(--paper)", "stroke-width": 3, "stroke-dasharray": "2 3", d: "M21 65h10m12-10h14m16-6h11m-11 5h11m17 4h6m15-10h8m9 10h8m16-4h10m12 2h6m11-15h20m-20 6h20m15 6h32m-32 6h32m50-5h12m14-5h17m-17 6h17m18 5h9m16-17h8m11-4h12" }),
  );
}

function route(row, columns) {
  // The line changes height between the first and second columns, then back at the third.
  const d = ["M0 12H100", "H204L220 28H300", "H380L396 12H500"].slice(0, row.length).join("");
  return s("svg", { class: "lk-route", viewBox: "0 0 " + columns * 200 + " 40", preserveAspectRatio: "none", "aria-hidden": "true" },
    s("path", { d, stroke: "currentColor", fill: "none", "stroke-width": 5, "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }));
}

function dot(seen, transfer) {
  return h("span", { class: "lk-dot" + (transfer ? " lk-transfer" : "") + (seen ? " lk-visited" : ""), attrs: { "aria-hidden": "true" } }, seen && icon("check"));
}

const change = swedish ? "Regissörsbyte" : "Director interchange";
const decadeLabel = (decade) => t("{decade}s", { decade });

function stationButton(stop, film, seen, choose) {
  const director = stop.from || stop.to;
  const label = [film.t, film.y, seen && t("watched"), director && change + " · " + director].filter(Boolean).join(", ");
  const button = h("button", {
    class: "lk-stop", type: "button", title: label, dataset: { film: film.id },
    attrs: { "aria-label": label, "aria-pressed": "false" },
    on: { click: (event) => choose(film.id, event.detail > 0) },
  }, dot(seen, director), h("span", { class: "lk-name", text: film.t }));
  return h("div", { class: "lk-node" }, button,
    stop.to && h("span", { class: "lk-bridge", attrs: { "aria-hidden": "true" } },
      stop.to !== stop.from && h("span", { text: stop.to.split(" ").at(-1) })));
}

function selection(film, progress, { inspect, journal }) {
  const seen = progress.seen.has(film.id);
  const rating = seen && ratingOf(progress, film.id);
  const label = seen ? (swedish ? "Öppna dagbok" : "Open journal") : (swedish ? "Visa biljett" : "View ticket");
  const place = destination(film);
  const note = [metadataFor(film.id)?.director, film.y, !place.endsWith(String(film.y)) && place].filter(Boolean);
  return [
    artwork(film),
    h("div", { class: "lk-about" }, h("strong", { text: film.t }), h("span", { text: note.join(" · ") })),
    rating && h("span", { class: "lk-rating", text: starText(rating), attrs: { role: "img", "aria-label": t(rating === 1 ? "1 star" : "{n} stars", { n: decimal(rating) }) } }),
    h("button", { class: "btn btn-primary", type: "button", on: { click: () => (seen ? journal : inspect)(film) } }, label, icon("chevron")),
  ];
}

// Reopening a sheet after editing a rating keeps the same stop. Never write to the draw or its saved ticket.
const bookmarks = new WeakMap();

export function renderMap(app, actions) {
  const { catalog, store } = app;
  const pages = mapSheets(catalog, (id) => metadataFor(id)?.director, { opening: app.list.id === "builtin" });
  if (!pages.length) return h("p", { text: t("The list has no films.") });
  const index = new Map();
  pages.forEach((page, n) => page.flat().forEach(({ id }) => index.set(id, n)));
  const network = h("div", { class: "lk-lines" });
  const transfer = h("span", {}, dot(false, true), change);
  const head = h("div", { class: "lk-head" },
    h("strong", { lang: "sv" }, mark("crowns", "crowns", "0 0 24 20"), "Kuvert Järnvägar"),
    h("div", { class: "lk-key" }, h("span", {}, dot(true), swedish ? "Sedd" : "Watched"), transfer));
  const sheet = h("div", { class: "lk-sheet" }, head, network, skyline());
  const info = h("div", { class: "lk-info", attrs: { "aria-live": "polite", "aria-atomic": "true" } });
  const counter = h("span", { class: "lk-page", attrs: { "aria-live": "polite" } });
  let page = -1;

  function choose(id, reveal = false) {
    const n = index.get(id);
    if (n == null) return;
    if (page !== n) {
      page = n;
      counter.textContent = (page + 1) + " / " + pages.length;
      transfer.hidden = !pages[page].some((row) => row.some((stop) => stop.to));
      const columns = Math.max(...pages[page].map((row) => row.length));
      network.replaceChildren(...pages[page].map((row) => {
        const decade = row[0].decade;
        const count = row.length === 1 && !row[0].from && !row[0].to ? 1 : columns;
        return h("div", { class: "lk-line", style: { "--lk-ink": inkOf(decade) }, attrs: { role: "group", "aria-label": decadeLabel(decade) } },
          h("span", { class: "lk-decade", text: swedish ? String(decade) : decadeLabel(decade), attrs: { "aria-hidden": "true" } }),
          h("div", { class: "lk-tracks", style: { "--lk-columns": count } }, route(row, count), row.map((stop) => stationButton(stop, catalog.byId.get(stop.id), store.p.seen.has(stop.id), choose))));
      }));
    }
    for (const button of network.querySelectorAll(".lk-stop")) button.setAttribute("aria-pressed", String(button.dataset.film === id));
    jump.value = id;
    bookmarks.set(catalog, id);
    info.replaceChildren(...selection(catalog.byId.get(id), store.p, actions).filter(Boolean));
    // A tap near the top of a small screen can leave the ticket below the fold.
    // Keyboard focus stays on the stop, without moving it out of view.
    if (reveal) info.scrollIntoView({ block: "nearest", behavior: app.station?.still ? "instant" : "smooth" });
  }

  const jump = h("select", { attrs: { "aria-label": swedish ? "Gå till film" : "Jump to film" }, on: { change: (event) => choose(event.target.value) } },
    [...catalog.films].sort((a, b) => a.t.localeCompare(b.t) || a.y - b.y).map((film) => h("option", { value: film.id, text: film.t + " (" + film.y + ")" })));
  function turn(direction) {
    const next = (page + direction + pages.length) % pages.length;
    choose(pages[next][0][0].id);
  }
  const flip = (step, label) => h("button", { type: "button", class: "btn btn-quiet", attrs: { "aria-label": label }, on: { click: () => turn(step) } }, icon("chevron"));
  const controls = h("div", { class: "lk-controls" }, jump, h("div", {}, flip(-1, t("Previous page")), counter, flip(1, t("Next page"))));
  const previous = bookmarks.get(catalog);
  choose(index.has(previous) ? previous : pages[0][0].find((stop) => stop.id === "1942-casablanca")?.id || pages[0][0][0].id);
  return h("div", { class: "lk-atlas" }, pages.length > 1 && controls, sheet, info);
}
