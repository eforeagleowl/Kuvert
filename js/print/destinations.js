// Five small woodcuts for the doors on Stats. Each picture fits on a 64 × 64 plate.
// The horse on the last stamp stands by the same lake as the horses on the top shelf.
import { horse, mix, sheet, stars } from "./paper.js";

const paper = "#fff2d4", red = "#bb4633", gold = "#efb54c", ink = "#192e40";
const rect = (x, y, w, h, fill) => ({ k: "rect", x, y, w, h, fill });
const disc = (cx, cy, r, fill) => ({ k: "circle", cx, cy, r, fill });
const cut = (d, fill) => ({ k: "path", d, fill });
const stroke = (d, color, lw = 1) => ({ k: "path", d, stroke: color, lw });

// A cloth-bound journal. The ticket left between its pages marks the last evening.
function diary() {
  return [
    rect(0, 0, 64, 64, "#91b7bc"),
    disc(44, 20, 15, gold),
    { k: "g", at: [6, 12], turn: -9, marks: [
      cut("M0 3h40l6 5v43H3Q0 51 0 47Z", ink),
      cut("M4 5h41v43H4Q2 48 2 45V8Z", paper),
      stroke("M6 45h35M43 10v33", "#b49470"),
      cut("M2 0h39v42H3Q0 42 0 45V3Z", red),
      rect(3, 0, 2, 42, "#822c23"),
      stroke("M8 3h30v36H8Z", gold),
      ...stars(14, 8, 18, 1, paper, null, 1),
      stroke("M14 28h18M17 32h12", gold, 1.6),
      cut("M26 43h8v12l-4-4-4 4Z", "#28627a"),
    ] },
  ];
}

function paperTickets() {
  const admission = (at, turn, stock, color) => ({
    k: "g", at, turn, marks: [
      cut("M0 0h52v9a3 3 0 0 0 0 6v9H0v-9a3 3 0 0 0 0-6Z", stock),
      stroke("M4 3h30v18H4Z", color, 1.2),
      { ...stroke("M38 0v24", color), dash: [2, 2] },
      ...stars(5, 5, 14, 1, color, null, 1),
      stroke("M20 8h10M20 12h10M20 16h6M43 5v14M46 5v14", color, 1.5),
    ],
  });
  return [rect(0, 0, 64, 64, "#28627a"), admission([11, 6], 13, gold, ink), admission([3, 36], -16, paper, red)];
}

function academy() {
  const leaf = [
    stroke("M32 58Q7 49 10 24", gold, 1.2),
    cut("M10 30Q3 22 11 15Q14 21 10 30M11 37Q4 35 3 26Q10 31 11 37M14 42Q11 36 17 30Q18 36 14 42M18 48Q9 47 6 38Q14 40 18 48M22 51Q17 44 22 39Q25 44 22 51M29 57Q21 59 15 52Q22 50 29 57", gold),
  ];
  return [
    rect(0, 0, 64, 64, "#923629"),
    ...Array.from({ length: 18 }, (_, i) => ({ k: "g", at: [32, 25], turn: i * 20, marks: [cut("M0 0L-2 -34H2Z", "#ab4533")] })),
    ...leaf, { k: "g", at: [64, 0], scale: [-1, 1], marks: leaf },
    ...stars(13, 7, 38, 1, paper, null, 1),
    cut("M32 11L32 25L17.3 21.7L27.6 20.5ZM32 25L39 38.8L32 34ZM32 25L36.5 20.5L46.7 21.7Z", gold),
    disc(32, 48, 2, paper),
  ];
}

function railway() {
  return [
    rect(0, 0, 64, 64, "#c2d7cb"),
    disc(51, 12, 9, gold),
    cut("M0 30L12 18L30 27L43 21L64 30V52H0Z", "#66928a"),
    cut("M0 38L12 28L32 34L53 27L64 33V52H0Z", "#315b61"),
    cut("M0 64L28 42H36L64 64Z", ink),
    stroke("M15 64L31 42M49 64L33 42M17 59h30M22 54h20", paper, 1.6),
    cut("M13 42V22Q13 10 24 10H40Q51 10 51 22V42L44 50H20Z", red),
    rect(25, 12, 14, 3, paper),
    cut("M16 29V21Q16 18 19 18H45Q48 18 48 21V29Z", ink),
    stroke("M32 18v11M13 33h38", paper, 2),
    disc(20, 40, 3.2, paper), disc(44, 40, 3.2, paper),
    stroke("M26 38h12M26 41h12M26 44h12", ink, 1.6),
    rect(19, 48, 26, 4, ink),
  ];
}

// The lake is drawn in layers so the tree line and its reflection share one horizon.
export function lake(c) {
  const land = mix(c.blue, c.ink, 0.65),
    sky = mix(c.blue, c.paper, 0.38);
  return [
    rect(0, 0, 64, 64, { lin: [0, 0, 0, 41], stops: [[0, sky], [1, c.paper]] }),
    disc(46, 12, 8, c.brass),
    stroke("M36 10h12M45 13h15M38 17h13", c.paper, 0.46),
    cut("M0 25L9 24L15 27L30 22L43 25L54 21L64 24V41H0Z", mix(c.blue, c.paper, 0.54)),
    cut("M0 32L12 29L32 34L45 32L53 29L64 27V41H0Z", mix(c.blue, c.paper, 0.77)),
    rect(0, 40, 64, 19, sky),
    stroke("M0 41h44M48 41h16M21 44h14M42 44h9M18 46h9M46 47h16M0 49h52M29 52h12", c.paper, 0.55),
    ...[[2, 28], [7, 32], [11, 22], [15, 29], [18, 32], [55, 32], [59, 28], [63, 18]].map(([x, y]) => ({
      k: "g", at: [x, y], scale: (41 - y) / 20,
      marks: [cut("M0 0L-3 8H-1.5L-4 13H-2L-5 19H-1V21H1V19H5L2 13H4L1.5 8H3Z", land)],
    })),
    cut("M0 37L15 39L23 42H0ZM64 38L54 40L50 42H64Z", land),
    cut("M0 53L12 55L29 53L43 54L64 52V64H0Z", c.ink),
  ];
}

export function destination(route, c) {
  const plate = {
    diary, paper: paperTickets, academy, map: railway,
    horses: () => [...lake(c), ...horse(1, 3, 62, 5, c)],
  }[route];
  if (!plate) return null;
  const stock = sheet(80, 96, { c, stock: paper, top: 12, bottom: 12, left: 14, right: 14, hole: 2, r: 1 });
  return { w: 80, h: 96, marks: [
    ...stock.marks,
    stroke("M6 6h68v84H6Z", ink, 0.85),
    { k: "g", at: [8, 24], clip: "M0 0h64v64H0Z", marks: plate() },
    { k: "text", text: "KUVERT", x: 40, y: 19, face: "mono", size: 12, weight: 700, track: 0.16, align: "middle", fill: ink },
    disc(12, 14.5, 1.6, red), disc(68, 14.5, 1.6, red),
  ] };
}
