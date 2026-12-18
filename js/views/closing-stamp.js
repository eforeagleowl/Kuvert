import { illustratedFilm } from "../print/illustrated.js";
import { validDate } from "../state/dates.js";
import { ratingOf, stampValue } from "../state/stats.js";
import { h, s } from "../ui/dom.js";

const crowns = (attrs) => s("use", { href: "assets/film-year-icons.svg#crowns", ...attrs });
let serial = 0;

function postmark(date) {
  // Each stamp can travel from the ticket to the album without a shared SVG sprite.
  const arc = "ks-arc-" + ++serial;
  return s("svg", { class: "ks-mark", viewBox: "0 0 116 116", "aria-hidden": "true", focusable: "false", fill: "currentColor" },
    s("defs", {},
      s("path", { id: arc, d: "M16 58a42 42 0 0 1 84 0" }),
      s("path", { id: arc + "-date", d: "M10 58a48 48 0 0 0 96 0" }),
    ),
    s("g", { fill: "none", stroke: "currentColor" },
      s("circle", { cx: 58, cy: 58, r: 55, "stroke-width": 2.7 }),
      s("circle", { cx: 58, cy: 58, r: 50, "stroke-width": 1.2 }),
      s("path", { d: "M7 43H109M7 73H109", "stroke-width": 2.4 }),
      s("path", { d: "M27 37Q58 2 89 37M28 79Q58 114 88 79", "stroke-width": 1.45 }),
    ),
    s("g", { "font-weight": 700, "text-anchor": "middle" },
      s("text", { "font-size": 14, "letter-spacing": 2.5 }, s("textPath", { href: "#" + arc, startOffset: "50%" }, "KUVERT")),
      s("text", { x: 59, y: 66, "font-size": 25, "letter-spacing": 1.6 }, "SEDD"),
      s("text", { "font-size": 12.5, "letter-spacing": 1.4 },
        s("textPath", { class: "ks-date", href: "#" + arc + "-date", startOffset: "50%" }, date)),
      s("circle", { cx: 18, cy: 58, r: 2.1 }),
      s("circle", { cx: 98, cy: 58, r: 2.1 }),
    ),
    crowns({ x: 48, y: 25, width: 20, height: 15 }),
    s("path", { d: "m58 77 2 4 5 .8-3.7 3.3L62 90l-4-2.4-4 2.4.7-4.9-3.7-3.3 5-.8Z" }),
  );
}

export function filmStamp(p, f) {
  const mount = h("div", { class: "ks-mount", attrs: { "aria-hidden": "true" } },
    h("div", { class: "ks-perf" },
      h("div", { class: "ks-print" }, illustratedFilm(f)),
      h("div", { class: "ks-value" },
        h("span", { text: "SVERIGE" }),
        s("svg", { viewBox: "0 0 36 28", focusable: "false" }, crowns()),
        h("b"),
      ),
    ),
  );
  updateStamp(mount, p, f);
  return mount;
}

// Preserve the print and its animation when a review or watch date changes.
export function updateStamp(el, p, f) {
  const rating = ratingOf(p, f.id);
  const face = rating ? stampValue(rating) : "—";
  const value = el.querySelector(".ks-value b");
  if (value.textContent !== face) value.textContent = face;
  el.classList.toggle("ks-gilded", rating === 5);

  const date = p.dates[f.id];
  const mark = el.querySelector(".ks-mark");
  if (!validDate(date)) return mark?.remove();
  const [year, month, day] = date.split("-");
  const label = [day, month, year.slice(-2)].join(".");
  if (!mark) return el.append(postmark(label));
  const strike = mark.querySelector(".ks-date");
  if (strike.textContent !== label) strike.textContent = label;
}

export function theatre() {
  const drape = (side) => h("img", { class: "ks-drape " + side, src: "assets/closing-curtain.svg", alt: "" });
  const dust = h("div", { class: "ks-dust" });
  for (let i = 1; i <= 58; i++) {
    const size = 1 + (i % 2) + "px";
    dust.append(h("i", { style: {
      width: size, height: size, left: (i * 37.31) % 99 + "%", top: (i * 52.7) % 88 + "%", opacity: (i % 8 + 1) * .051,
    } }));
  }
  return h("div", { class: "ks-atmos", attrs: { "aria-hidden": "true" } },
    drape("ks-left"), drape("ks-right"), dust,
    h("img", { class: "ks-seats", src: "assets/closing-seats.svg", alt: "" }),
  );
}

export function envelope() {
  return h("img", { src: "assets/closing-envelope.svg", width: 400, height: 225, alt: "" });
}
