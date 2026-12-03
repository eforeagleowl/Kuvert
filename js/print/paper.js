// The paper objects, each drawn once: paper with its perforation, a film's engraving, the postmark of the
// day it was watched, stars, the dala horse, and the ticket they make together. Each is a list of marks
// (js/print/shop.js), so the same object goes to the screen, to the printer and into a picture.
//
// Colours come in as `c` (shop.js: inks), type is set in the shop's three faces.
import { engraving, strikeTurn, seedOf, sequence } from "../ui/engraving.js";
import { HORSE, STAR, petalsOf } from "./shapes.js";
import { wrap } from "./shop.js";

const n2 = (v) => Math.round(v * 100) / 100;
const rgb = (hex) => {
  let x = String(hex).trim().replace("#", "");
  if (x.length === 3) x = [...x].map((ch) => ch + ch).join("");
  return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) || 0);
};
/** One colour mixed into another, as CSS color-mix(in srgb) would: `weight` of the first. */
export function mix(a, b, weight) {
  const [x, y] = [rgb(a), rgb(b)];
  return "#" + x.map((v, i) => Math.round(v * weight + y[i] * (1 - weight)).toString(16).padStart(2, "0")).join("");
}
/** A colour let through: `alpha` of it. */
export const fade = (hex, alpha) => "rgba(" + rgb(hex).join(",") + "," + alpha + ")";

// ---------------------------------------------------------------- paper
/**
 * The outline of a piece of paper, w by h, as path data: corners rounded by `r`, and a row of holes bitten
 * out of each edge named (how many; they stand clear of the corners). A stamp is bitten on all four sides,
 * a ticket where its stub tears off.
 */
export function outline(w, h, { r = 0, hole = 2.4, top = 0, right = 0, bottom = 0, left = 0 } = {}) {
  // Each edge is walked clockwise: from, the direction of travel, its length, and how many bites.
  const edges = [
    [r, 0, 1, 0, w - 2 * r, top],
    [w, r, 0, 1, h - 2 * r, right],
    [w - r, h, -1, 0, w - 2 * r, bottom],
    [0, h - r, 0, -1, h - 2 * r, left],
  ];
  let d = "M" + n2(r) + " 0";
  for (const [x, y, dx, dy, length, bites] of edges) {
    for (let i = 0; i < bites; i++) {
      const at = ((i + 0.5) * length) / bites;
      d += "L" + n2(x + dx * (at - hole)) + " " + n2(y + dy * (at - hole));
      // Into the paper: the arc turns against the way the edge is walked.
      d += "A" + hole + " " + hole + " 0 0 0 " + n2(x + dx * (at + hole)) + " " + n2(y + dy * (at + hole));
    }
    const ex = x + dx * length,
      ey = y + dy * length;
    d += "L" + n2(ex) + " " + n2(ey);
    // Round the corner into the next edge.
    if (r) d += "A" + r + " " + r + " 0 0 1 " + n2(ex + (dx - dy) * r) + " " + n2(ey + (dy + dx) * r);
  }
  return d + "Z";
}
/** A sheet of paper: its outline filled with the stock, lit from the top left as paper is. */
export function sheet(w, h, { stock, c, ...edges }) {
  const d = outline(w, h, edges);
  return { d, marks: [{ k: "path", d, fill: { lin: [0, 0, w * 0.18, h], stops: [[0, mix(stock, "#ffffff", 0.94)], [1, mix(stock, c.ink, 0.93)]] } }] };
}
/** Where paper tears: a row of dots down a line. */
export const tear = (x, y1, y2, c) => ({ k: "line", x1: x, y1, x2: x, y2, stroke: mix(c.ink, c.paper, 0.45), lw: 1.1, dash: [0.1, 3.4], cap: "round" });

// ---------------------------------------------------------------- engraving
// The engraving's lines are drawn in boxes of their own (js/ui/engraving.js); here they are laid into a
// place on the paper. Their path data is moves and lines only, so placing them is arithmetic and the pen
// keeps its width.
function placed(d, x, y, sx, sy) {
  return d.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, (m, op, px, py) => op + n2(x + px * sx) + " " + n2(y + py * sy));
}
/** The woven band along a ticket's edge: w wide, h tall. */
export const band = (id, x, y, w, h, stroke, lw = 0.5) => engraving(id).band.map((d) => ({ k: "path", d: placed(d, x, y, w / 600, h / 12), stroke, lw }));
/** The rosette in the paper: `size` across, with its corner at x, y. */
export const rosette = (id, x, y, size, stroke, lw = 0.45) => engraving(id).rosette.map((d) => ({ k: "path", d: placed(d, x, y, size / 200, size / 200), stroke, lw }));

// ---------------------------------------------------------------- the postmark
/**
 * The day a film was watched, struck by hand: two rings and the date, turned a little, the same way every
 * time for the same film. `d` is the mark's width; the pale edge lets it read on a poster as on paper.
 */
export function postmark(cx, cy, d, date, id, c, { edge = true } = {}) {
  const [year, month, day] = /^\d{4}-\d\d-\d\d$/.test(date || "") ? date.split("-") : [];
  if (!year) return [];
  const k = d / 46,
    ink = c.postmark || c.deep,
    marks = [];
  for (const [radius, width] of [
    [d / 2 - 0.65 * k, 1.3 * k],
    [d / 2 - 5.7 * k, 0.8 * k],
  ]) {
    if (edge) marks.push({ k: "circle", cx: 0, cy: 0, r: radius, stroke: fade(c.paper, 0.5), lw: width + 1.6 * k });
    marks.push({ k: "circle", cx: 0, cy: 0, r: radius, stroke: ink, lw: width });
  }
  for (const [text, y] of [
    [day + "." + month, -1.9 * k],
    [year, 7.9 * k],
  ])
    marks.push({ k: "text", x: 0, y, text, size: n2(8.4 * k), face: "mono", weight: 700, fill: ink, align: "middle", ...(edge ? { halo: fade(c.paper, 0.9), haloWidth: 2.2 * k } : {}) });
  return [{ k: "g", at: [cx, cy], turn: strikeTurn(id), marks }];
}

// ---------------------------------------------------------------- stars
/** Stars up to five, halves too: `size` is one star's width. Left end at x, top at y. */
export function stars(x, y, size, rating, fill, empty, count = 5) {
  const marks = [];
  for (let i = 0; i < count; i++) {
    const part = Math.max(0, Math.min(1, (rating || 0) - i)),
      star = { k: "path", d: STAR };
    const at = [x + i * size * 1.12, y];
    if (empty && part < 1) marks.push({ k: "g", at, scale: size / 24, marks: [{ ...star, fill: empty }] });
    if (part > 0) marks.push({ k: "g", at, scale: size / 24, clip: part < 1 ? "M0 0h" + n2(24 * part) + "v24h-" + n2(24 * part) + "z" : null, marks: [{ ...star, fill }] });
  }
  return marks;
}
/** How wide a row of stars stands. */
export const starsWidth = (size, count = 5) => size * (1 + (count - 1) * 1.12);

// ---------------------------------------------------------------- the dala horse
/**
 * The horse, painted as far as `stage` says (0 bare wood … 5 gold details; js/state/stats.js), in a box 100
 * by 90 at x, y, `size` wide. `coat` gives it another colour than the house red (each list's horse has its
 * own); `pattern` is drawn on the coat (a horse retired to the shelf wears what its stars made).
 */
export function horse(x, y, size, stage, c, { coat = c.velvet, pattern = [] } = {}) {
  const marks = [
    { k: "path", d: HORSE.body, fill: c.wood },
    { k: "g", alpha: 0.55, marks: [{ k: "path", d: HORSE.grain, stroke: c.grain, lw: 0.6, cap: "round" }] },
  ];
  if (stage >= 1) {
    const [ex, ey, rx, ry] = HORSE.eye.white,
      [px, py, pr] = HORSE.eye.pupil;
    marks.push({ k: "path", d: HORSE.body, fill: coat }, ...(pattern.length ? [{ k: "g", clip: HORSE.body, marks: pattern }] : []));
    marks.push({ k: "path", d: "M" + (ex - rx) + " " + ey + "a" + rx + " " + ry + " 0 1 0 " + 2 * rx + " 0a" + rx + " " + ry + " 0 1 0 " + -2 * rx + " 0Z", fill: c.paper }, { k: "circle", cx: px, cy: py, r: pr, fill: c.ink });
  }
  if (stage >= 2) marks.push({ k: "path", d: HORSE.harness, stroke: c.paper, lw: 1.6, cap: "round" }, ...HORSE.studs.map(([cx, cy]) => ({ k: "circle", cx, cy, r: 0.9, fill: c.brass })));
  if (stage >= 3) marks.push({ k: "path", d: HORSE.saddle, fill: c.blue, stroke: stage >= 5 ? c.brass : c.paper, lw: 0.9 });
  if (stage >= 4) for (const [fx, fy, fr] of HORSE.flowers) for (const [cx, cy, r, heart] of petalsOf(fx, fy, fr)) marks.push({ k: "circle", cx, cy, r, fill: heart ? c.velvet : c.paper });
  if (stage >= 5)
    marks.push(
      { k: "path", d: HORSE.mane, stroke: c.brass, lw: 2.2, dash: [0.1, 3.2], cap: "round" },
      { k: "path", d: HORSE.hooves, fill: c.brass, stroke: c.brass, lw: 1.3, join: "round" },
      { k: "path", d: HORSE.tail, stroke: c.brass, lw: 1.3, cap: "round", join: "round" },
    );
  return [{ k: "g", at: [x, y], scale: size / 100, marks }];
}

/** The most films a retired horse wears on its coat: a longer list's stars are taken evenly from the first watched to the last. */
export const PATTERN_DOTS = 36;
// Where the pattern goes, in the horse's own box: garlands, clear of the saddle and the harness. Each is
// a chain of places, hung in this order: the first four are the long ones.
const GARLANDS = [
  [[39.5, 17.2], [42.6, 20.4], [45, 24.2], [46.6, 28.4], [47.2, 32.9], [47, 37.4], [46.4, 41.9], [45.8, 46.4]], // down the neck, inside the mane
  [[71.6, 31.4], [75.6, 32.2], [79.2, 34.4], [81.4, 38], [81.6, 42.4], [79.6, 46.2]], // round the rump
  [[75.8, 55.5], [76.3, 60], [76.8, 64.5], [77.3, 69], [77.8, 73.5], [78.2, 77.4]], // down the hind leg
  [[42.1, 56], [42.3, 60.4], [42.5, 64.8], [42.8, 69.2], [43, 73.6], [43.2, 77.6]], // down the front leg
  [[39.7, 23.4], [40.2, 27.7], [40, 32], [39.6, 36.3], [39.5, 40.6], [40.4, 44.9]], // a second row on the neck
  [[72.4, 36.2], [76.2, 37.8], [77.4, 42], [74.6, 45.6]], // and one inside the rump's
];
/**
 * The pattern a retired horse wears, for `horse` above to draw on its coat: garlands made of the stars you
 * gave, a mark for each film in the order you watched them. Five stars are a flower with a gold heart; four
 * and a half a cream dot with one; four a cream dot; three a blue one; fewer a small one close to the
 * coat's own colour. The list's id says which garland is hung first and from which end. So the same
 * watchthrough always makes the same horse, and no two make the same one.
 * @param {number[]} ratings  stars in watch order (1 to 5, halves too)
 * @param {string} id  the list's id
 * @returns {object[]}  a group of marks for each rating worn
 */
export function starPattern(ratings, id, c, coat = c.velvet) {
  const stars = ratings.filter((r) => Number.isFinite(r) && r > 0);
  if (!stars.length) return [];
  const step = Math.max(1, stars.length / PATTERN_DOTS),
    picked = Array.from({ length: Math.min(PATTERN_DOTS, stars.length) }, (_, i) => stars[Math.floor(i * step)]),
    seed = seedOf(id),
    hung = [...GARLANDS.slice(0, 4).map((_, i) => GARLANDS[(seed + i) % 4]), ...GARLANDS.slice(4)],
    places = hung.flatMap((chain, i) => ((seed >>> (i + 2)) & 1 ? [...chain].reverse() : chain)),
    dot = (r, fill) => ({ k: "circle", cx: 0, cy: 0, r, fill }),
    soft = mix(c.paper, coat, 0.45),
    sky = mix(c.blue, c.paper, 0.55);
  return picked.map((rating, i) => ({
    k: "g",
    at: places[i],
    marks:
      rating >= 5
        ? petalsOf(0, 0, 1.25).map(([cx, cy, r, heart]) => ({ k: "circle", cx, cy, r, fill: heart ? c.brass : c.paper }))
        : rating >= 4.5
          ? [dot(1.7, c.paper), dot(0.7, c.brass)]
          : rating >= 4
            ? [dot(1.55, c.paper)]
            : rating >= 3
              ? [dot(1.35, sky)]
              : [dot(1, soft)],
  }));
}

// ---------------------------------------------------------------- the ticket
/** A ticket's size, in its own units: about 86 by 36 mm on paper. */
export const TICKET = { w: 344, h: 144, stub: 84 };
/**
 * A printed ticket for one film: its decade's paper, the film's own engraving along the top, what it is
 * and when, and a stub that tears off. What is known about the evening goes on it: the day (a postmark),
 * your stars, the line you wrote. A ticket still to be used carries a code on its stub instead (`code`:
 * path data in a box `codeSize` across) and its number.
 *
 * @param {{ id: string, t: string, y: number }} film
 * @param {{ c: object, stock: string, band: string, kicker: string, meta?: string, date?: string, rating?: number,
 *   line?: string, no?: string, code?: string, codeSize?: number, stubWord?: string }} o
 * @returns {{ w: number, h: number, marks: object[], label: string }}
 */
export function ticket(film, { c, stock = c.paper, band: bandInk = c.blue, kicker, meta = "", date = "", rating = 0, line = "", no = "", code = "", codeSize = 0, stubWord = "KUVERT" }) {
  const { w, h, stub } = TICKET,
    body = w - stub,
    pad = 14,
    ink = c.ink,
    soft = mix(c.ink, stock, 0.62),
    paper = sheet(w, h, { stock, c, r: 5 }),
    marks = [...paper.marks];
  // The band along the top: the film's own weave, on the band's colour.
  marks.push({ k: "g", clip: paper.d, marks: [{ k: "rect", x: 0, y: 0, w, h: 15, fill: bandInk }, ...band(film.id, 0, 1.5, w, 12, mix(stock, bandInk, 0.78), 0.55)] });
  // The rosette sits in the paper, under the type.
  marks.push({ k: "g", clip: paper.d, alpha: 0.5, marks: rosette(film.id, body - 96, 30, 118, mix(c.ink, stock, 0.22)) });
  // What it is.
  marks.push({ k: "text", x: pad, y: 34, text: kicker.toUpperCase(), size: 7.6, face: "mono", weight: 700, fill: soft, track: 0.14, max: body - 2 * pad });
  const title = { size: 23, face: "display", weight: 600 },
    lines = wrap(film.t, title, body - 2 * pad, 2);
  // A long title runs to two lines, set a little smaller.
  if (lines.length > 1) title.size = 18;
  const set = lines.length > 1 ? wrap(film.t, title, body - 2 * pad, 2) : lines;
  set.forEach((text, i) => marks.push({ k: "text", x: pad, y: (set.length > 1 ? 54 : 62) + i * 20, text, ...title, fill: ink, max: body - 2 * pad }));
  if (meta) marks.push({ k: "text", x: pad, y: 96, text: meta, size: 9.4, face: "body", fill: soft, max: body - 2 * pad });
  // The evening: stars, and the line to remember it by.
  if (rating) marks.push(...stars(pad, 107, 12, rating, ink, mix(c.ink, stock, 0.2)));
  if (line) {
    const said = { size: 10.5, face: "display", italic: true, weight: 500 },
      room = body - 2 * pad - (rating ? starsWidth(12) + 10 : 0);
    marks.push({ k: "text", x: pad + (rating ? starsWidth(12) + 10 : 0), y: 117, text: "“" + wrap(line, said, room - 8, 1)[0] + "”", ...said, fill: ink, max: room });
  }
  // The stub: what tears off. Its number, and the day's postmark or the code that marks it watched.
  marks.push(tear(body, 15, h, c));
  const mid = body + stub / 2;
  marks.push({ k: "text", x: mid, y: 34, text: stubWord, size: 7.6, face: "mono", weight: 700, fill: soft, track: 0.2, align: "middle" });
  if (code && codeSize) {
    const side = 58;
    marks.push({ k: "rect", x: mid - side / 2 - 3, y: 42, w: side + 6, h: side + 6, r: 2, fill: "#ffffff" }, { k: "g", at: [mid - side / 2, 45], scale: side / codeSize, marks: [{ k: "path", d: code, fill: c.ink }] });
  } else if (date) marks.push(...postmark(mid, 78, 52, date, film.id, { ...c, postmark: mix(c.ink, c.velvet, 0.45) }, { edge: false }));
  else marks.push(...horse(mid - 21, 54, 42, 1, c, { coat: mix(c.ink, stock, 0.16) }).map((g) => ({ ...g, alpha: 0.9 })));
  if (no) marks.push({ k: "text", x: mid, y: h - 12, text: "No " + no, size: 9, face: "mono", weight: 700, fill: ink, align: "middle" });
  return { w, h, marks, label: film.t + (date ? ", " + date : "") };
}
