// Kuvert C's tickets and arrival stubs. The station owns the draw, printer,
// clock and announcements. These impressions share Tonight's film and journal.
import { h, s, icon, mark } from "../ui/dom.js";
import { decimal, swedish, t } from "../i18n/index.js";
import { titleParts } from "../i18n/titles.js";
import { illustratedFilm } from "../print/illustrated.js";
import { dateFull, isoDay } from "../state/dates.js";
import { metadataFor } from "../state/facts.js";
import { track } from "./timetable.js";
import { sign } from "./stations.js";
import { destination } from "./destinations.js";

const span = (cls, ...content) => h("span", { class: cls }, ...content);
const origin = "Stockholm C";

export function artwork(film) {
  return span("bj-print", illustratedFilm(film));
}

function byline(app, film) {
  const director = metadataFor(film.id)?.director || (app.stage.shown?.id === film.id ? app.stage.fields?.director : "");
  return span("bj-credits", [director, film.y].filter(Boolean).join(" · "));
}

function duration(minutes) {
  if (!minutes) return "—";
  return minutes < 60 ? minutes + " min" : t("{h}h {m}m", { h: Math.floor(minutes / 60), m: minutes % 60 });
}

// The winged wheel also fits on the short end of a phone ticket.
function wheel() {
  const wing = "M1 3Q11 5 20 5h19l5 7H15Q7 12 1 3Zm11 11h29v6H24q-7 0-12-6Zm12 8h17l4 5H34q-6 0-10-5Z";
  return s("svg", { class: "bj-wheel", viewBox: "0 0 116 36", fill: "currentColor", "aria-hidden": "true" },
    s("path", { d: wing }), s("path", { d: wing, transform: "translate(116) scale(-1 1)" }),
    s("circle", { cx: 58, cy: 18, r: 5 }),
    s("circle", { cx: 58, cy: 18, r: 15, fill: "none", stroke: "currentColor", "stroke-width": 4 }),
    s("path", { d: "M58 2v32M42 18h32M47 7l22 22m-22 0L69 7", stroke: "currentColor", "stroke-width": 2.5 }));
}

function seal(day, printed = false) {
  return span(printed ? "bj-seal st-stamp" : "bj-seal",
    day ? h("time", { dateTime: day, text: dateFull(day) }) : span("", swedish ? "Utan datum" : "Undated"));
}

function stub(film, number, platform, time) {
  return h("div", { class: "bj-stub", lang: "sv" },
    span("bj-one", "Enkelresa"), wheel(), span("bj-serial", "№ " + film.y + "-" + number),
    span("bj-platform", "Spår", span("", String(platform))), seal(isoDay(time), true),
    h("span", { class: "bj-holes", attrs: { "aria-hidden": "true" } }, Array.from({ length: 4 }, () => h("span"))));
}

// Use the normal closing sequence, including undo and any newly earned stamps.
// A different film may have taken its place while the envelope was opening.
async function markWatched(station, film) {
  const { stage, store, router } = station.app;
  if (store.p.current !== film.id) return;
  await station.take();
  if (router.page === "tonight" && store.p.current === film.id && stage.shown?.id === film.id) await stage.markWatched();
}

export function ticketParts(station, row) {
  const { app, st } = station, { catalog } = app, { film, time } = row;
  const number = catalog.ticketNumber(film), platform = track(film, catalog);
  const [take, sub] = sign(st, st.ticket.take);
  const minutes = app.store.p.runtimes[film.id] || metadataFor(film.id)?.runtime;
  const ticket = h("div", { class: "bj-stock" },
    artwork(film),
    h("div", { class: "bj-fare" },
      h("p", { class: "bj-rail", lang: "sv" }, mark("crowns", "crowns", "0 0 24 20"), "Kuvert Järnvägar", span("bj-class", "1 kl")),
      h("p", { class: "bj-route" }, origin, span("", "→"), span("", destination(film))),
      h("h2", { class: "st-ttitle" }, ...titleParts(film)),
      byline(app, film),
      h("dl", { class: "bj-fields" },
        st.ticket.fields({ film, time: st.time(time), track: platform }).map(([label, value]) =>
          h("div", {}, h("dt", { text: label }), h("dd", { text: String(value) }))),
        h("div", {}, h("dt", { text: swedish ? "Restid" : "Journey" }), h("dd", { text: duration(minutes) }))),
      h("p", { class: "bj-more" },
        h("span", { lang: "sv", text: st.chip(film, catalog) }),
        span("", st.ticket.number(number, catalog.films.length)))),
    stub(film, number, platform, time));
  const actions = h("div", { class: "bj-actions" },
    h("small", { id: "stWhen" }),
    h("button", { type: "button", class: "st-take", on: { click: () => station.take() } },
      h("span", { lang: st.local, text: take }), sub ? " " + sub : ""),
    h("button", { type: "button", class: "bj-watch", on: { click: () => markWatched(station, film) } }, icon("check"), t("Mark watched")));
  return [ticket, actions];
}

function stars(rating) {
  if (!rating) return span("bj-unrated", t("No rating"));
  const label = t(rating === 1 ? "1 star" : "{n} stars", { n: decimal(rating) });
  return h("span", { class: "bj-stars", role: "img", attrs: { "aria-label": label } },
    Array.from({ length: 5 }, (_, i) =>
      span(i < Math.floor(rating) ? "bj-filled" : "", icon("star"), i < rating && i + 1 > rating && icon("star"))));
}

/** Rows come from the same timetable as the mechanical arrivals board. */
export function arrivals(app, rows, journal) {
  if (!rows.length) {
    return h("div", { class: "bj-empty" }, wheel(),
      h("p", { text: swedish ? "Inga ankomster än" : "No arrivals yet" }),
      h("span", { text: swedish ? "Här sparas biljetterna till de filmer du har sett." : "Tickets for the films you watch will appear here." }));
  }
  const list = h("ol", { class: "bj-arrivals" });
  for (const { film, date, rating } of rows) {
    const summary = span("bj-film", span("bj-via", origin + " → " + destination(film)), span("bj-name", ...titleParts(film)), byline(app, film));
    const end = span("bj-end", icon("note"), span("", t("Journal")));
    const open = h("button", { type: "button", class: "bj-entry", dataset: { film: film.id }, on: { click: () => journal(film) } },
      artwork(film), summary, span("bj-check", seal(date), stars(rating)), end);
    list.append(h("li", {}, open));
  }
  return list;
}
