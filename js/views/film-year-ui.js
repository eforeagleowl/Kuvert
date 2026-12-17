// The overview, yearbook and film detail all use the same print and postal cancellation.
import { h } from "../ui/dom.js";
import { t } from "../i18n/index.js";
import { illustratedFilm } from "../print/illustrated.js";
import { stampValue, ratingOf } from "../state/stats.js";
import { cancellation } from "./album-art.js";
import { iconFY } from "./film-year-art.js";

export function buttonFY(key, cls, action, ...children) {
  return h("button", { type: "button", class: cls, dataset: { key: "fy-" + key }, on: { click: action } }, ...children);
}

export function selectFY(id, cls, label, choices, selected, choose) {
  return h("label", { class: "fy-choice " + cls },
    h("select", {
      id, dataset: { key: id }, attrs: { "aria-label": label },
      on: { change: (e) => choose(e.currentTarget.value) },
    }, choices.map(([value, text]) => h("option", { text, value, selected: selected === value }))),
    iconFY("down"));
}

export function mountFY(p, f) {
  const rating = ratingOf(p, f.id);
  return h("span", { class: "fy-mount", attrs: { "aria-hidden": "true" } },
    h("span", { class: "fy-stamp" }, illustratedFilm(f),
      h("span", { class: "fy-denom" }, "SVERIGE", h("b", { text: rating ? stampValue(rating) : "—" }))),
    cancellation(p.dates[f.id]));
}

export function favoritesShelf(app, films, onFilm) {
  const p = app.store.p;
  return h("div", { class: "fy-shelf", style: { "--n": films.length } }, films.map((f) => {
    const rating = ratingOf(p, f.id);
    return buttonFY("film-" + f.id, "fy-poster", () => onFilm(f), mountFY(p, f),
      h("span", {}, f.t, rating && h("span", { class: "sr-only", text: " · " + t("{n} stars", { n: stampValue(rating) }) })));
  }));
}
