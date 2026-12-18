// Pictures for the group chat that are drawn with the shop's marks (./shop.js prints them on a canvas):
// Your Academy's history, and a horse off the shelf. Each is a drawing 1080 wide.
import { horse, mix, fade } from "./paper.js";
import { wrap } from "./shop.js";

const W = 1080;
const ground = (h, c) => [{ k: "rect", x: 0, y: 0, w: W, h, fill: { lin: [0, 0, 0, h], stops: [[0, c.night], [1, c.deep]] } }];
const brand = (h, c) => [...horse(W / 2 - 150, h - 96, 54, 5, c, { coat: c.brass }), { k: "text", x: W / 2 - 84, y: h - 58, text: "KUVERT", size: 30, face: "body", weight: 600, fill: c.paper, track: 0.22 }];

/**
 * The history you would have written: each year you have decided, the film you gave it to, and under it
 * the film the Academy gave it to where the two differ.
 * @param {{ c: object, name: string, rows: { year: string, yours: string, theirs: string }[], words: { title: string, theirs: string, foot: string, more: string } }} o
 */
export function academyPicture({ c, name, rows, words }) {
  const room = 12,
    shown = rows.length > room ? rows.slice(-room + 1) : rows,
    left = rows.length - shown.length,
    pitch = 96,
    top = 300,
    H = top + shown.length * pitch + (left ? 70 : 0) + 230,
    muted = mix(c.paper, c.night, 0.6),
    marks = ground(H, c);
  marks.push({ k: "text", x: W / 2, y: 132, text: words.title, size: 84, face: "display", weight: 600, fill: c.paper, align: "middle", max: W - 160 });
  marks.push({ k: "text", x: W / 2, y: 186, text: name.toUpperCase(), size: 24, face: "mono", weight: 700, fill: c.brass, align: "middle", track: 0.24, max: W - 200 });
  marks.push({ k: "line", x1: 120, y1: 228, x2: W - 120, y2: 228, stroke: fade(c.brass, 0.5), lw: 2 });
  shown.forEach((row, i) => {
    const y = top + i * pitch,
      title = { size: 40, face: "display", weight: 600 };
    marks.push({ k: "text", x: 120, y, text: row.year, size: 30, face: "mono", weight: 700, fill: c.brass });
    marks.push({ k: "text", x: 250, y, text: wrap(row.yours, title, W - 370, 1)[0], ...title, fill: c.paper, max: W - 370 });
    if (row.theirs) marks.push({ k: "text", x: 250, y: y + 36, text: words.theirs.replace("{title}", row.theirs), size: 24, face: "body", fill: muted, max: W - 370 });
    else marks.push({ k: "circle", cx: 222, cy: y - 13, r: 7, fill: c.brass });
  });
  if (left) marks.push({ k: "text", x: 250, y: top + shown.length * pitch, text: words.more.replace("{n}", String(left)), size: 26, face: "display", italic: true, fill: muted });
  marks.push({ k: "text", x: W / 2, y: H - 150, text: words.foot, size: 28, face: "display", italic: true, fill: c.paper, align: "middle", max: W - 200 });
  marks.push(...brand(H, c));
  return { w: W, h: H, marks, label: words.title + ", " + name };
}
