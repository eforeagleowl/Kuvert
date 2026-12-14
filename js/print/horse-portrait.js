// An enlarged commemorative stamp. The plate is shared by the on-screen proof and the PNG.
// The only personal information printed is the list name, count, marks from ratings and last watch date.
import { band, horse, mix, postmark, sheet, starPattern } from "./paper.js";
import { lake } from "./destinations.js";
import { wrap } from "./shop.js";
import { petalsOf } from "./shapes.js";

export function horsePortrait(one, c, { caption, label }) {
  const w = 480, h = 600;
  const pattern = starPattern(one.ratings, one.id, c);
  const stock = sheet(432, 552, { c, stock: c.paper, top: 27, bottom: 27, left: 35, right: 35, hole: 4.3, r: 1 });
  const type = { face: "display", weight: 600, size: 31, align: "middle", fill: c.ink, max: 356 };
  const lines = wrap(one.name, type, type.max, 2);
  const lakeView = {
    k: "g", at: [60, 87], scale: 360 / 64, clip: "M0 0h64v64H0Z",
    marks: [
      ...lake(c),
      // A low shadow, as if the horse stood on a shelf against the painted lake.
      { k: "path", d: "M13 56Q30 54 58 54Q50 57 13 56", fill: c.deep },
      ...horse(2, 5, 59, one.stage, c, { pattern }),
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
