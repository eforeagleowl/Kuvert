// The horse notices tonight's film. While its ticket is open the horse on Tonight dresses for it: a
// cowboy hat on a western night, a space helmet for science fiction, a top hat for a musical. For a horror
// film it wears nothing at all: it hides. Fetched when a ticket first opens (js/ui/horse.js asks).
//
// Drawn like the days' outfits (./outfits.js): in the horse's own box, a hundred by ninety, on its brow.
import { s } from "./dom.js";
import { t } from "../i18n/index.js";

const BROW = { x: 15.2, y: 14.8, dx: 15.4, dy: -4.6 },
  LENGTH = Math.hypot(BROW.dx, BROW.dy);
/** A point along the brow (0 at the forehead, 1 behind the ear), raised `up` above it. */
const brow = (at, up = 0) => [BROW.x + BROW.dx * at + (BROW.dy / LENGTH) * up, BROW.y + BROW.dy * at - (BROW.dx / LENGTH) * up].map((v) => +v.toFixed(2));
const dot = (fill, [cx, cy], r) => s("circle", { fill, cx, cy, r });
const line = (d, colour, width, cap = "round") => s("path", { d, fill: "none", stroke: colour, "stroke-width": width, "stroke-linecap": cap, "stroke-linejoin": "round" });
const shape = (d, fill, edge = null, width = 0.5) => s("path", { d, fill, ...(edge ? { stroke: edge, "stroke-width": width, "stroke-linejoin": "round" } : {}) });
const larger = (...parts) => s("g", { transform: "translate(22.5 17) scale(1.32) translate(-22.5 -17)" }, parts);

const C = { tan: "#c79a5b", tanDeep: "#7d5a2b", band: "#7c2b24", black: "#1d2430", shine: "#68758c", edge: "#c9d2de", red: "#cf332c", felt: "#7a8494", feltDeep: "#3d424d", olive: "#66733f", oliveDeep: "#3f4a26", strap: "#5a4326", glass: "rgba(176, 220, 244, 0.3)", rim: "#e4eef5", night: "#34388f", nightDeep: "#1f225e", star: "#f7cf4d", white: "#fbf5e6", rose: "#d23a52", roseDeep: "#8d1f33", leaf: "#5c9c46" };

/**
 * The kinds of film the horse dresses for, most telling first: a film that is several of them gets the
 * first. `words` are a film's genres as Kuvert knows them ("Western film", "science fiction film", …).
 */
const KINDS = [
  ["horror", /horror/i],
  ["western", /western/i],
  ["scifi", /science fiction/i],
  ["fantasy", /fantasy|sword-and-sandal/i],
  ["musical", /musical/i],
  ["noir", /\bnoir\b/i],
  ["war", /\bwar film|anti-war/i],
  ["sport", /\bsports? film|boxing/i],
  ["romance", /romance film|romantic/i],
];
/** What the horse makes of a film's genres: "western", "horror", …, or null for an ordinary night. */
export function costumeFor(genres) {
  const words = Array.isArray(genres) ? genres : [];
  return KINDS.find(([, like]) => words.some((g) => like.test(g)))?.[0] ?? null;
}
/** What it says the first time it puts each one on. The horse speaks Swedish, mostly. */
export const SAYS = { horror: "Hu!", western: "Howdy!", scifi: "Pip pip!", fantasy: "Simsalabim!", musical: "Tra-la-la!", noir: "Hmm…", war: "Giv akt!", sport: "Heja!", romance: "Åh…" };
/** How its tooltip tells it. */
export const WEARS = {
  horror: () => t("Tonight it hides: the film is a horror film."),
  western: () => t("Tonight it wears a cowboy hat, for a western."),
  scifi: () => t("Tonight it wears a space helmet, for science fiction."),
  fantasy: () => t("Tonight it wears a wizard's hat, for a fantasy."),
  musical: () => t("Tonight it wears a top hat, for a musical."),
  noir: () => t("Tonight it wears a fedora, for a film noir."),
  war: () => t("Tonight it wears a helmet, for a war film."),
  sport: () => t("Tonight it wears a sweatband, for a sports film."),
  romance: () => t("Tonight it wears a rose behind its ear, for a romance."),
};

/** Each draws one thing to wear, back to front. Horror has nothing: the horse hides (css/tonight.css). */
export const COSTUMES = {
  // A cowboy hat: a wide brim curling up at both ends, a creased crown, a band.
  western: () =>
    larger(
      shape("M" + brow(-0.55, 2.6) + " Q" + brow(-0.3, -1.4) + " " + brow(0.5, -0.4) + " Q" + brow(1.3, -1.4) + " " + brow(1.55, 2.6) + " Q" + brow(0.5, 1.6) + " " + brow(-0.55, 2.6) + " Z", C.tan, C.tanDeep, 0.6),
      shape("M" + brow(0.1, 0.4) + " C" + brow(0.02, 8.2) + " " + brow(0.3, 10.2) + " " + brow(0.5, 8.2) + " C" + brow(0.7, 10.2) + " " + brow(0.98, 8.2) + " " + brow(0.9, 0.4) + " Z", C.tan, C.tanDeep, 0.6),
      line("M" + brow(0.1, 1.6) + " L" + brow(0.9, 1.6), C.band, 1.7, "butt"),
    ),
  // A space helmet: a glass bubble round the whole head, a collar, and an aerial with a light on it.
  scifi: () => [
    line("M" + [24.5, 1.5] + " L" + [28.5, -7], C.shine, 0.9),
    dot(C.red, [28.8, -7.8], 1.7),
    s("circle", { cx: 20.6, cy: 16.4, r: 15.4, fill: C.glass, stroke: C.rim, "stroke-width": 1.1 }),
    line("M9.8 8.6 C12.4 4.6 16.6 2.4 20.4 2.2", "rgba(255,255,255,0.75)", 1.3),
    line("M9.5 26.8 C15 33.4 26.5 33.6 32.2 27", C.shine, 2.4),
  ],
  // A wizard's hat: a tall cone with its tip fallen back, stars on it.
  fantasy: () => [
    shape("M" + brow(0, 0.4) + " L" + brow(0.52, 20.5) + " Q" + brow(1.0, 23.5) + " " + brow(1.22, 17) + " Q" + brow(0.96, 19) + " " + brow(0.86, 15.4) + " L" + brow(1.0, 0.4) + " Z", C.night, C.nightDeep, 0.6),
    shape("M" + brow(-0.4, 1.4) + " Q" + brow(0.5, -1.8) + " " + brow(1.4, 1.4) + " Q" + brow(0.5, 2.4) + " " + brow(-0.4, 1.4) + " Z", C.night, C.nightDeep, 0.6),
    [brow(0.36, 5), brow(0.66, 9.4), brow(0.5, 14.4)].map((at, i) => dot(C.star, at, i === 1 ? 1.25 : 0.95)),
  ],
  // A top hat, with a red band.
  musical: () =>
    larger(
      // Black silk, with a light edge: the page behind it is the dark of the room.
      line("M" + brow(-0.2, 0.5) + " L" + brow(1.2, 0.5), C.edge, 3.6),
      shape("M" + brow(0.12, 0.6) + " L" + brow(0.06, 11.6) + " L" + brow(0.94, 11.6) + " L" + brow(0.88, 0.6) + " Z", C.black, C.edge, 0.9),
      line("M" + brow(-0.2, 0.5) + " L" + brow(1.2, 0.5), C.black, 2.2),
      line("M" + brow(0.22, 4.6) + " L" + brow(0.2, 10), C.shine, 1),
      line("M" + brow(0.12, 2.9) + " L" + brow(0.88, 2.9), C.red, 1.9, "butt"),
    ),
  // A fedora: a pinched crown, the brim pulled down over the eyes.
  noir: () =>
    larger(
      shape("M" + brow(0.06, 0.6) + " C" + brow(0, 7.2) + " " + brow(0.3, 8.6) + " " + brow(0.5, 6.8) + " C" + brow(0.7, 8.6) + " " + brow(1.02, 7.2) + " " + brow(0.94, 0.6) + " Z", C.felt, C.feltDeep, 0.6),
      shape("M" + brow(-0.5, -1.6) + " Q" + brow(0.4, 2.2) + " " + brow(1.4, 1.2) + " Q" + brow(0.5, -0.8) + " " + brow(-0.5, -1.6) + " Z", C.felt, C.feltDeep, 0.6),
      line("M" + brow(0.08, 1.9) + " L" + brow(0.92, 1.9), C.black, 1.6, "butt"),
    ),
  // A steel helmet, its strap under the chin.
  war: () => [
    line("M" + brow(0.66, 0.2) + " L22.8 30", C.strap, 0.9),
    larger(shape("M" + brow(-0.2, 0.2) + " C" + brow(-0.16, 7.6) + " " + brow(0.22, 10.2) + " " + brow(0.54, 10) + " C" + brow(0.9, 9.8) + " " + brow(1.24, 6.6) + " " + brow(1.26, 0.2) + " Z", C.olive, C.oliveDeep, 0.7), line("M" + brow(-0.3, 0.1) + " L" + brow(1.34, 0.1), C.oliveDeep, 1.5)),
  ],
  // A sweatband, knotted behind the ear.
  sport: () =>
    larger(
      line("M" + brow(1.0, 0.6) + " L" + brow(1.3, -2.8) + " M" + brow(1.0, 0.6) + " L" + brow(1.42, -0.4), C.white, 1.5),
      line("M" + brow(0) + " L" + brow(1), C.white, 3.6, "butt"),
      line("M" + brow(0) + " L" + brow(1), C.red, 1.3, "butt"),
    ),
  // A rose behind the ear.
  romance: () => [
    s("ellipse", { fill: C.leaf, cx: brow(1.2, 0.4)[0], cy: brow(1.2, 0.4)[1], rx: 3.2, ry: 1.4, transform: "rotate(28 " + brow(1.2, 0.4).join(" ") + ")" }),
    dot(C.rose, brow(0.98, 2.4), 3.5),
    line("M" + brow(0.98, 4.4) + " C" + brow(0.82, 2.2) + " " + brow(1.1, 0.6) + " " + brow(1.12, 2.6) + " C" + brow(1.1, 3.6) + " " + brow(0.94, 3.4) + " " + brow(0.96, 2.4), C.roseDeep, 0.8),
  ],
};
