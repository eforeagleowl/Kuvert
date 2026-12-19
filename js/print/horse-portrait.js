// The same painted horse sits for the commemorative stamp and the completion certificate.
// Each plate goes to both presses, so the PNG wears the exact pattern shown on screen.
import { decimal, swedish } from "../i18n/index.js";
import { dateFull, validDate } from "../state/dates.js";
import { artisanHorse, goldMotif, PAINTS, tulip } from "./artisan.js";
import { band, mix, postmark, sheet } from "./paper.js";
import { lake } from "./destinations.js";
import { widthOf, wrap } from "./shop.js";
import { HORSE, petalsOf } from "./shapes.js";

function painted(one, at, width) {
  const { w, marks } = artisanHorse(one);
  return { k: "g", at, scale: width / w, marks };
}

export function horsePortrait(one, c, { caption, label }) {
  const w = 480, h = 600;
  const stock = sheet(432, 552, { c, stock: c.paper, top: 27, bottom: 27, left: 35, right: 35, hole: 4.3, r: 1 });
  const type = { face: "display", weight: 600, size: 31, align: "middle", fill: c.ink, max: 356 };
  const lines = wrap(one.name, type, type.max, 2);
  const lakeView = {
    k: "g", at: [60, 87], scale: 360 / 64, clip: "M0 0h64v64H0Z",
    marks: [
      ...lake(c),
      // A low shadow, as if the horse stood on a shelf against the painted lake.
      { k: "path", d: "M13 56Q30 54 58 54Q50 57 13 56", fill: c.deep },
      painted(one, [2.5, 5.5], 59),
    ],
  };
  return {
    w, h, label,
    marks: [
      { k: "rect", x: 0, y: 0, w, h, fill: { lin: [0, 0, w, h], stops: [[0, c.blue], [1, c.deep]] } },
      { k: "g", at: [24, 24], marks: stock.marks },
      { k: "rect", x: 40, y: 40, w: 400, h: 520, stroke: c.ink, lw: 1.5 },
      { k: "rect", x: 44, y: 44, w: 392, h: 512, stroke: c.ink, lw: 0.6 },
      { k: "text", text: "KUVERT", face: "mono", size: 24, align: "middle", weight: 700, track: 0.32, fill: c.ink, x: 240, y: 73 },
      ...[74, 406].flatMap((x) => petalsOf(x, 65, 5).map(([cx, cy, r, heart]) => ({ k: "circle", cx, cy, r, fill: heart ? c.brass : c.velvet }))),
      { k: "path", d: "M90 65H143M337 65H390", stroke: c.ink, lw: 1.2 },
      { k: "rect", x: 56, y: 83, w: 368, h: 368, stroke: c.ink, lw: 1.2 },
      lakeView,
      ...band(one.id, 74, 413, 332, 23, mix(c.brass, c.ink, 0.74), 0.75),
      ...postmark(370, 137, 111, one.since, one.id, c),
      ...lines.map((text, i) => ({ k: "text", ...type, text, x: 240, y: (lines.length > 1 ? 481 : 499) + i * 33 })),
      { k: "text", text: caption, face: "mono", size: 16, x: 240, y: 540, weight: 700, align: "middle", track: 0.1, max: 350, fill: c.blue },
    ],
  };
}

const gold = "#ac7427", red = "#9d301f", pine = "#316455", cream = "#fff0c3";
const cut = (d, fill) => ({ k: "path", d, fill });

// One sprig of kurbits, mirrored into the four corners of the sheet.
const sprig = [
  { k: "path", d: "M105 16Q56 4 37 33Q10 47 16 101M14 12Q41 10 52 29M12 14Q9 45 28 52", stroke: gold, lw: 1.8, cap: "round" },
  cut("M45 26Q58 4 81 10Q69 19 45 26M25 43Q5 62 10 82Q16 74 25 43M34 34Q18 34 18 18Q34 17 34 34", pine),
  cut("M55 24Q74 7 93 26Q67 35 55 24M24 55Q7 74 26 93Q35 67 24 55M30 28Q20 27 22 21Q27 19 30 28", "#c68632"),
  cut("M65 24Q76 19 87 25Q74 26 65 24M24 65Q19 76 25 87Q25 76 24 65", cream),
  { k: "g", at: [39, 39], turn: 135, scale: 0.77, marks: tulip({ porcelain: red, leaf: pine, petal: cream, sun: gold }) },
  ...petalsOf(36, 36, 6).map(([cx, cy, r, heart]) => ({ k: "circle", cx, cy, r, fill: heart ? "#e7aa4b" : red })),
  ...[[16, 105], [105, 16]].map((at) => ({
    k: "g", at, marks: [cut("M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z", "#d9a149")],
  })),
];

const crown = cut("M0 4L10 10L16 0L22 10L32 4L28 17H4ZM4 19H28V22H4Z", gold);
const wax = "M43 4L52 7L61 6L68 12L77 15L80 24L86 31L85 40L88 49L83 57L81 66L73 71L68 79L58 80L50 86L41 84L32 85L25 79L16 76L13 68L6 60L7 51L3 41L8 32L10 24L18 19L23 11L34 10Z";
const seal = [
  { k: "g", at: [1, 2], marks: [cut(wax, "#6b1e13")] },
  cut(wax, { lin: [12, 0, 63, 90], stops: [[0, "#bd412a"], [1, "#901e13"]] }),
  { k: "circle", cx: 45, cy: 45, r: 34, stroke: "#f6b87c", lw: 1.3 },
  { k: "circle", cx: 45, cy: 45, r: 31, stroke: "#f6b87c", dash: [1, 3], lw: 2 },
  { k: "g", at: [21, 24], scale: 0.48, marks: [cut(HORSE.body, "#ffd595")] },
];

/** Shared by the cabinet and the imprint, with no named motif until the stars have earned one. */
export function motifName(one) {
  const names = {
    rosettes: swedish ? "Guldrosetter" : "Gilt rosettes",
    stars: swedish ? "Nordstjärnor" : "Northern stars",
    tulips: swedish ? "Vilda tulpaner" : "Wild tulips",
  };
  return names[goldMotif(one)] || null;
}

export function horseCertificate(one, c, { caption, label }) {
  // Trying on the final paint in the workshop cannot earn a certificate.
  if (!one.retired) return null;
  const w = 840, h = 630, x = w / 2;
  const paint = PAINTS.find((p) => p.id === one.paint) || PAINTS[0];
  const type = { k: "text", x, align: "middle", fill: c.ink };
  const imprint = { ...type, face: "mono", size: 15, weight: 700, track: 0.1, fill: red, max: 528 };
  const title = { ...type, face: "display", weight: 600, size: 50, max: 590 };
  if (widthOf({ ...title, text: one.name }) > title.max) title.size = 31;
  const lines = wrap(one.name, title, title.max, 2);

  // Older collections may have no watch dates or no stars. In either gap sign
  // with the name of the paint. With neither, the seal stands on its own.
  const dated = validDate(one.since), rated = one.ratings.length > 0;
  const sign = (cx, value, what) => [
    { ...type, x: cx, y: 522, text: value, face: 'Caveat, "Familjen Grotesk", cursive', weight: 500, size: 31, max: 193 },
    { k: "line", x1: cx - 97, x2: cx + 97, y1: 533, y2: 533, stroke: gold },
    { ...type, x: cx, y: 555, text: what, size: 15, max: 193 },
  ];
  const signatures = [];
  const pigment = (cx) => sign(cx, paint.name, swedish ? "Färg" : "Paint");
  if (dated || rated) {
    signatures.push(...(dated ? sign(260, dateFull(one.since), swedish ? "Färdig" : "Completed") : pigment(260)));
    if (rated) {
      const mean = one.ratings.reduce((sum, stars) => sum + stars, 0) / one.ratings.length;
      signatures.push(...sign(580, decimal(mean) + " / 5", swedish ? "Snittbetyg" : "Average rating"));
    } else signatures.push(...pigment(580));
  }
  const paintInSignature = dated !== rated;
  const footer = ["Dalahästar", !paintInSignature && paint.name, motifName(one)].filter(Boolean).join(" · ");

  return {
    w, h, label,
    marks: [
      { k: "rect", x: 0, y: 0, w, h, fill: { lin: [0, 0, w, h], stops: [[0, "#f8e4be"], [0.55, "#fff1d1"], [1, "#f6dfb8"]] } },
      ...[11, 14].map((inset) => ({ k: "rect", x: inset, y: inset, w: w - inset * 2, h: h - inset * 2, stroke: gold, lw: 0.9 })),
      ...[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => ({
        k: "g", at: [sx === 1 ? 14 : w - 14, sy === 1 ? 14 : h - 14], scale: [sx, sy], marks: sprig,
      })),
      ...[[x - 31, 29], [x + 8, 29], [x - 11.5, 48]].map((at) => ({ k: "g", at, scale: 0.72, marks: [crown] })),
      { ...imprint, y: 91, text: swedish ? "KUVERT · DIPLOM" : "KUVERT · CERTIFICATE OF COMPLETION" },
      ...lines.map((text, i) => ({ ...title, text, y: lines.length > 1 ? 125 + 35 * i : 150 })),
      { ...type, text: caption, y: 187, size: 20, max: 570 },
      painted(one, [x - 155, 206], 310),
      { k: "g", at: [x - 45, 484], marks: seal },
      ...signatures,
      { ...imprint, y: 599, text: footer.toUpperCase() },
    ],
  };
}
