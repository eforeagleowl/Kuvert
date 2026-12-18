// A small spread of the films already watched in this decade. The ticket's own
// stamp moves into the empty holder, including on the compact three-stamp page.
import { h, s } from "../ui/dom.js";
import { t, ordinal } from "../i18n/index.js";
import { byYear, decadeOf } from "../state/catalog.js";
import { albumMilestones } from "../state/album.js";
import { albumArt } from "./album-art.js";
import { filmStamp } from "./closing-stamp.js";

// The full album loads independently. Keep its engravings local to the spread
// so either view can open first and neither depends on the other's lifetime.
function engravings() {
  const art = albumArt();
  for (const node of art.querySelectorAll("[id]")) node.id = "ks-" + node.id;
  for (const node of art.querySelectorAll("use")) node.setAttribute("href", "#ks-" + node.getAttribute("href").slice(1));
  return art;
}

const symbol = (name) => s("svg", { "aria-hidden": "true" }, s("use", { href: "#ks-ka-" + name }));

function collection(app, film, onAlbum) {
  const p = app.store.p, decade = decadeOf(film);
  const films = app.catalog.films.filter((f) => p.seen.has(f.id) && decadeOf(f) === decade).sort(byYear);
  const index = films.findIndex((f) => f.id === film.id);
  const start = (size) => Math.max(0, Math.min(index - Math.floor(size / 2), films.length - size));
  const first = start(6), compact = start(3) - first;
  const frames = films.slice(first, first + 6).map((f, i) => {
    const current = f.id === film.id;
    const cls = current ? " ks-featured" : i < compact || i >= compact + 3 ? " ks-extra" : "";
    return h("div", { class: "ks-frame" + cls },
      h("div", { class: current ? "ks-holder ks-landing" : "ks-holder" }, current ? null : filmStamp(p, f)),
      h("span", { text: f.t }));
  });
  return h("div", { class: "ks-leaf ks-collection" },
    h("div", { class: "ks-kicker", lang: "sv" }, symbol("crowns"), "Frimärksalbum"),
    h("h2", { text: t("The {decade}s", { decade }) }),
    h("div", { class: "ks-grid" }, frames),
    h("div", { class: "ks-actions" },
      h("button", { type: "button", class: "ks-quiet", on: { click: onAlbum } }, symbol("book"), t("Open album"))));
}

// Cut each edge in the paper itself. Repeated CSS masks can leave seams across
// a rotated stamp in Firefox.
const paper = "M0 0" + "h4.5a3 3 0 0 0 6 0h4.5".repeat(12) + "v4.5a3 3 0 0 0 0 6v4.5".repeat(13)
  + "h-4.5a3 3 0 0 0-6 0h-4.5".repeat(12) + "v-4.5a3 3 0 0 0 0-6v-4.5".repeat(13) + "Z";

// The counting stamps share the album's names and art. Other milestones use
// their own marks from the drawing sheet, e.g. the trophy or the hourglass.
function commemorative(card, medal) {
  const art = medal
    ? s("use", { href: "#ks-ka-" + medal.art, x: 27, y: 19, width: 126, height: 94 })
    : s("use", { href: "#d-" + card.art, x: 43, y: 19, width: 94, height: 94,
        fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" });
  return s("svg", { class: "ks-special", viewBox: "0 0 180 195", "aria-hidden": "true", "text-anchor": "middle" },
    s("path", { d: paper, fill: "#f3ce84" }),
    s("path", { d: "M10 10h160v174H10z", fill: "var(--ka-cloth)" }),
    s("path", { d: "M15 15h150v164H15Z", fill: "none", stroke: "#e8c481" }),
    art,
    s("text", { x: 90, y: 141, fill: "currentColor", "font-family": "var(--ks-display)", "font-size": 36, "font-weight": 650 }, medal?.target ?? card.stamp),
    s("text", { x: 90, y: 165, fill: "currentColor", "font-family": "var(--ks-type)", "font-size": 11, "letter-spacing": 2 },
      medal ? medal.target === 1 ? "FILM" : "FILMER" : "KUVERT"));
}

export function closingAlbum({ app, film, earned, onBack, onDone, onAlbum }) {
  // Only a fresh watch opens this spread. The album commemorates the tenth
  // watch as well, and the same film may also finish a series or a decade.
  const p = app.store.p, n = app.catalog.films.filter((f) => p.seen.has(f.id)).length;
  const medal = albumMilestones(app.catalog, p).find((m) => m.target === n);
  const cards = earned.filter((c) => !c.id.startsWith("watched-"));
  const card = cards[0], more = medal ? cards : cards.slice(1);
  const progress = t("{n} of {total} collected", { n, total: app.catalog.films.length });
  const message = medal && n > 1
    ? t("{title} is the {ordinal} film in your album.", { title: film.t, ordinal: ordinal(n) })
    : t("Your {title} stamp is in the album.", { title: film.t });
  return h("section", { class: "ks-spread" },
    engravings(),
    collection(app, film, onAlbum),
    h("div", { class: "ks-leaf ks-award" },
      medal || card ? commemorative(card, medal) : h("div", { class: "ks-bookplate" }, symbol("covermark")),
      h("div", { class: "ks-kicker", text: more.length ? t("Milestones") : medal || card ? t("Milestone") : t("Stamp added") }),
      medal ? h("h2", { lang: "sv", text: medal.name + "!" }) : h("h2", { text: card?.title || progress }),
      more.length ? h("ul", {}, more.map((extra) => h("li", { text: extra.title }))) : null,
      h("p", { text: message }),
      h("div", { class: "ks-actions" },
        h("button", { class: "ks-quiet", type: "button", text: t("Back to ticket"), on: { click: onBack } }),
        h("button", { class: "ks-primary", type: "button", on: { click: onDone } }, t("Done"),
          s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
            s("path", { d: "M3 12h18m-7-7 7 7-7 7", fill: "none", stroke: "currentColor", "stroke-width": 1.7 }))))));
}
