// The engraved album cover, commemoratives and film stamps. The only film art on
// these pages is the same local print that Kuvert uses on its tickets.
import { h, s } from "../ui/dom.js";
import { seedOf, strikeTurn } from "../ui/engraving.js";
import { illustratedFilm } from "../print/illustrated.js";
import { stampValue } from "../state/stats.js";
import { validDate } from "../state/dates.js";

const symbol = (name, size, ...parts) => s("symbol", { id: "ka-" + name, viewBox: "0 0 " + size }, ...parts);
const use = (name, attrs) => s("use", { href: "#ka-" + name, ...attrs });
const cut = (d, attrs) => s("path", { d, fill: "currentColor", ...attrs });
const line = (d, width, attrs) => s("path", { d, fill: "none", stroke: "currentColor", "stroke-width": width, ...attrs });
const glyph = (name, d) => symbol(name, "24 24", line(d, 1.7, { "stroke-linecap": "round", "stroke-linejoin": "round" }));

function bookplate() {
  const mirror = "translate(260 0) scale(-1 1)";
  return symbol(
    "covermark",
    "260 200",
    s("circle", { cx: 130, cy: 100, r: 89, stroke: "currentColor", fill: "none", "stroke-width": 1.3 }),
    s("circle", { cx: 130, cy: 100, r: 83, stroke: "currentColor", fill: "none", "stroke-dasharray": ".5 4", "stroke-linecap": "round", "stroke-width": 1.7 }),
    line("M125 194C76 194 36 181 26 119Q19 79 38 48M19 87Q16 79 16 58M58 170Q37 173 9 137M30 130Q17 125 8 102", 1.6, { id: "ka-twig" }),
    s(
      "g",
      { id: "ka-folk", fill: "currentColor" },
      cut("M124 194Q40 208 26 120Q35 190 124 194M24 102Q9 91 3 74Q25 83 24 102M25 81Q44 67 38 60Q29 63 25 81M27 67Q20 51 28 41Q34 57 27 67M31 61Q33 36 51 31Q52 46 31 61M20 119Q2 115 4 96Q23 104 20 119M32 141Q15 140 8 121Q29 125 32 141M42 159Q40 145 45 140Q53 150 42 159M58 175Q29 168 26 178Q45 184 58 175M79 187Q62 204 47 189Q66 183 79 187M64 175Q52 174 52 154Q67 165 64 175M91 188Q74 171 64 173Q68 185 91 188"),
      cut("M91 155Q72 155 61 119Q81 123 91 155M94 162Q91 139 101 132Q107 152 94 162M90 160Q82 151 68 154Q75 165 90 160"),
      s("circle", { cx: 16, cy: 56, r: 5 }),
      s("circle", { cx: 55, cy: 25, r: 3 }),
      s("circle", { cx: 11, cy: 143, r: 3 }),
      cut("m75 53 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm28-22 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"),
    ),
    use("folk", { transform: mirror }),
    use("twig", { transform: mirror }),
    use("horse", { x: 75, y: 53, width: 110, height: 98 }),
    line("M96 66Q110 77 103 94Q124 93 130 73M98 71Q107 78 100 92M113 86L121 114M133 82Q147 117 162 82M138 81Q147 100 157 81M164 85L155 115", 2.6, { stroke: "var(--ka-cloth)" }),
    s("circle", { cx: 97, cy: 75, r: 2.5, fill: "var(--ka-cloth)" }),
    cut("M125 92Q136 85 134 103Q122 101 125 92M129 109Q133 102 142 106Q137 115 129 109", { fill: "var(--ka-cloth)" }),
    cut("m130 24 2.6 10 9 2-9 2.5-2.6 10-2.6-10-9-2.5 9-2ZM130 148l2.5 11 9 2-9 2-2.5 10-2.5-10-9-2 9-2Z"),
  );
}

// The first four keepsakes depict the marquee, a pair of tickets, the projector and the cinema.
function commemoratives() {
  return [
    symbol(
      "cinema-1",
      "96 80",
      line("M14 74V19L48 7l34 12v55H64V49H32v25Z", 2),
      line("M22 19v28M29 17v30M74 19v28M67 17v30M37 51v23m7-23v23m8-23v23m7-23v23", 2),
      s("rect", { x: 5, y: 25, width: 86, height: 21, rx: 3, fill: "currentColor" }),
      line("M2 70h92M7 75h82", 2),
      s("text", { x: 48, y: 41, "text-anchor": "middle", "letter-spacing": 2, fill: "#953826", "font-size": 16, "font-weight": 700 }, "BIO"),
      use("star", { x: 42, y: 11, width: 12, height: 12 }),
    ),
    symbol(
      "cinema-10",
      "96 80",
      s("g", { transform: "rotate(-27 48 38)" },
        line("M11 13h74v11a7 7 0 0 0 0 14v11H11V38a7 7 0 0 0 0-14Z", 2),
        line("M19 19h58M19 43h58M66 14v34", 2, { "stroke-dasharray": "3 2" }),
      ),
      s("g", { transform: "rotate(13 48 44)" },
        line("M9 28h78v11a7 7 0 0 0 0 14v12H9V53a7 7 0 0 0 0-14Z", 2, { fill: "#315446" }),
        line("M17 34h62M17 59h62M66 29v35", 2, { "stroke-dasharray": "3 2" }),
        use("star", { x: 30, y: 38, width: 17, height: 17 }),
      ),
    ),
    symbol(
      "cinema-25",
      "96 80",
      cut("M16 34h48v25H16zM67 42l18-8v25l-18-8zm-32 19h11v9h18v4H16v-4h19z"),
      s("g", { id: "ka-reel" },
        s("circle", { cx: 24, cy: 18, r: 14, stroke: "currentColor", "stroke-width": 2.2, fill: "none" }),
        line("M24 11h.1M30.7 20h.1M17.3 20h.1M28 25h.1M20 25h.1", 5, { "stroke-linecap": "round" }),
      ),
      use("reel", { x: 31 }),
      line("M22 41h18M22 46h18M22 51h18", 2, { stroke: "#234865" }),
    ),
    symbol(
      "cinema-50",
      "96 80",
      line("M18 70V19H7v-8h82v8H78v51M25 19v43M71 19v43M32 50l16-8 16 8v19H32ZM39 54v13m9-15v15m9-13v13M7 73h82", 2.5),
      use("crowns", { x: 35, y: 21, width: 26, height: 19 }),
    ),
  ];
}

/** Mount once with the album so every copy of a stamp can use the same engraving. */
export function albumArt() {
  return s(
    "svg",
    { class: "ka-art", width: 0, height: 0, "aria-hidden": "true", focusable: "false" },
    s(
      "defs",
      {},
      symbol("horse", "92 82", cut("M5 25 18 9 21 1 28 8C40 7 48 20 51 26L70 24Q82 25 87 36L89 47 84 50 79 43 78 80H70L62 53 39 52 36 80H28L23 31 15 35 8 33 3 29Z")),
      symbol("crowns", "36 28", cut("M1 3 5.8 6 8.6 1 11.5 6 16.2 3 14.5 12H2.8ZM19.8 3 24.6 6 27.4 1 30.3 6 35 3 33.3 12H21.5ZM10.4 17 15.2 20 18 15 20.9 20 25.6 17 23.9 26H12.1Z")),
      symbol("star", "24 24", cut("m12 1 3.1 7 7.7.9-5.7 5.2 1.6 7.7L12 18l-6.7 3.8 1.6-7.7L1.2 8.9 9 8Z")),
      bookplate(),
      ...commemoratives(),
      glyph("chevron", "m9 5 7 7-7 7"),
      glyph("book", "M12 6C8 3 3 4 2 4v15q5-1.5 10 1 5-2.5 10-1V4q-6-1.5-10 2v14"),
      glyph("back", "M4 12h16M11 5l-7 7 7 7"),
      glyph("x", "m6 6 12 12M18 6 6 18"),
      symbol("single", "24 24",
        s("rect", { x: 5.5, y: 2.5, width: 13, height: 19, rx: 2, fill: "none", stroke: "currentColor", "stroke-width": 1.6 }),
        line("M10 18.5h4", 1.6, { "stroke-linecap": "round" }),
      ),
      s("path", { id: "ka-arc", d: "M10 37A27 27 0 0 1 64 37" }),
    ),
  );
}

function cancellation(date) {
  const [year, month, day] = date.split("-");
  return s(
    "svg",
    { class: "ka-cancel", viewBox: "-28 0 104 74", "text-anchor": "middle", fill: "currentColor", focusable: "false" },
    line("M-26 32q10-6 21 0l7 2m-28 6q11-6 21 0l8 2m-29 6q11-6 21 0l11 2", 1.8),
    s("circle", { cx: 37, cy: 37, r: 35, "stroke-width": 2, stroke: "currentColor", fill: "#fff6db", "fill-opacity": .28 }),
    s("circle", { cx: 37, cy: 37, r: 31.5, stroke: "currentColor", fill: "none" }),
    line("M8 28h58M8 46h58", 1.4),
    s("text", { "font-size": 9, "letter-spacing": 2.2 }, s("textPath", { href: "#ka-arc", startOffset: "50%" }, "KUVERT")),
    s("text", { x: 37, y: 41, "font-size": 12, "letter-spacing": -.55, class: "ka-strike" }, [day, month, year.slice(-2)].join(".")),
    s("text", { x: 37, y: 58, "font-size": 9, "letter-spacing": 1.4 }, "SEDD"),
  );
}

/** The parent button supplies the accessible name. An undated watch earns the stamp without a postmark. */
export function stamp(f, { seen, date, rating, winner, number }) {
  const art = illustratedFilm(f);
  art.classList.add("ka-cut");
  const face = seen ? (rating ? stampValue(rating) : "—") : String(number).padStart(2, "0");
  const style = {
    "--ka-angle": ((seedOf(f.id) % 11) - 5) * .15 + "deg",
    "--ka-turn": Math.round(strikeTurn(f.id) / 3 - 16) + "deg",
  };
  return h(
    "span",
    { class: "ka-mount " + (seen ? "ka-earned" : "ka-blank") + (seen && rating === 5 ? " ka-perfect" : ""), style, attrs: { "aria-hidden": "true" } },
    h(
      "span",
      { class: "ka-print" },
      art,
      h("span", { class: "ka-denom" }, h("span", { class: "ka-national", text: "SVERIGE" }), h("span", { class: "ka-value", text: face })),
    ),
    seen && validDate(date) ? cancellation(date) : null,
    seen && winner ? s("svg", { class: "ka-wreath", viewBox: "0 0 36 28", focusable: "false" }, use("crowns")) : null,
  );
}
