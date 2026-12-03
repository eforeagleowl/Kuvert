// Whole sheets of paper, drawn with the shop's marks (./shop.js) out of its paper objects (./paper.js):
// tickets to cut out, a horse to fold, and the year as a book. A sheet is A4, in millimetres, so what the
// screen previews is what the printer prints.
import { horse, stars, starsWidth, mix, fade, TICKET } from "./paper.js";
import { wrap } from "./shop.js";

export const A4 = { w: 210, h: 297 };
/** A ticket on a sheet is 86 by 36 mm. */
const MM = 0.25,
  TW = TICKET.w * MM,
  TH = TICKET.h * MM,
  COLS = [15, 109],
  PITCH = 38.5;
export const PER_SHEET = 14;

const placed = (ticket, x, y, c) => ({
  k: "g",
  at: [x, y],
  scale: MM,
  // A hairline round each ticket: something to cut along on a printer with no colour.
  marks: [...ticket.marks, { k: "rect", x: 0, y: 0, w: TICKET.w, h: TICKET.h, r: 5, stroke: fade(c.ink, 0.35), lw: 0.7 }],
});
const footer = (text, c) => ({ k: "text", x: A4.w / 2, y: A4.h - 7, text, size: 2.6, face: "mono", fill: mix(c.ink, "#ffffff", 0.6), align: "middle", track: 0.08, max: A4.w - 30 });

// ---------------------------------------------------------------- tickets to cut out
/**
 * Tickets laid out for cutting: two across, seven down, as many sheets as it takes.
 * @param {{ w: number, h: number, marks: object[] }[]} tickets  each one a ticket from paper.js
 * @param {{ c: object, foot: string, label: (n: number, of: number) => string }} o
 */
export function ticketSheets(tickets, { c, foot, label }) {
  const sheets = [];
  for (let from = 0; from < tickets.length; from += PER_SHEET) {
    const marks = tickets.slice(from, from + PER_SHEET).map((ticket, i) => placed(ticket, COLS[i % 2], 13 + Math.floor(i / 2) * PITCH, c));
    marks.push(footer(foot, c));
    sheets.push({ ...A4, marks, label: label(sheets.length + 1, Math.ceil(tickets.length / PER_SHEET)) });
  }
  return sheets;
}

// ---------------------------------------------------------------- a horse to fold
// The horse's outline from the tip of its ear, down its face and round its legs to its tail: the half of
// the fold model's edge that is cut. (The horse's own shape, walked the other way round; js/print/shapes.js.)
const EDGE = "L20 10L12 20L8 30L14 34L24 30C26 34 28 40 33 45L38 50L38 84L49 84L46 54L71 53L73 84L84 84L79 50L87 54L92 42";
// The same edge on the other side of the fold, walked back: every point mirrored in the fold line (y = 2).
const EDGE_BACK = "L87 -50L79 -46L84 -80L73 -80L71 -49L46 -50L49 -80L38 -80L38 -46L33 -41C28 -36 26 -30 24 -26L14 -30L8 -26L12 -16L20 -6";
/** The fold model's whole edge, in the horse's own box (100 by 90), the fold along y = 2 from x = 24 to 92. */
export const FOLD_EDGE = "M24 2L24 4" + EDGE + "L92 2L92 -38" + EDGE_BACK + "L24 0Z";

/**
 * A dala horse to cut out and fold so that it stands on its four legs: two sides joined along the back,
 * painted as far as yours is. One sheet.
 * @param {{ c: object, stage: number, coat?: string, words: { title: string, steps: string[], foot: string, name: string } }} o
 */
export function foldHorse({ c, stage, coat = c.velvet, words }) {
  const S = 1.3, // millimetres to one of the horse's units: 130 mm from nose to tail
    x0 = (A4.w - 100 * S) / 2,
    fold = 160,
    paper = mix(c.paper, "#ffffff", 0.55),
    soft = mix(c.ink, "#ffffff", 0.62);
  const side = horse(0, 0, 100, stage, c, { coat });
  const lettering = (turn, y) => ({ k: "g", at: [74, y], turn, marks: [{ k: "text", x: 0, y: 0, text: "KUVERT", size: 5.2, face: "mono", weight: 700, fill: mix(c.ink, c.paper, 0.5), align: "middle", track: 0.3 }] });
  const model = {
    k: "g",
    at: [x0, fold - 2 * S],
    scale: S,
    marks: [
      // The paper inside the cut, and the line to cut along.
      { k: "path", d: FOLD_EDGE, fill: paper, stroke: c.ink, lw: 0.35, join: "round" },
      // This side, and the other: the same horse mirrored in the fold, so the two fall together when folded.
      ...side,
      { k: "g", at: [0, 4], scale: [1, -1], marks: side },
      // Lettering reads the right way up on both: turned, not mirrored, on the far side.
      lettering(0, 17),
      lettering(180, -13),
      { k: "line", x1: 24, y1: 2, x2: 92, y2: 2, stroke: c.ink, lw: 0.3, dash: [1.6, 1.4] },
    ],
  };
  const marks = [
    { k: "text", x: A4.w / 2, y: 20, text: words.title, size: 8, face: "display", weight: 600, fill: c.ink, align: "middle" },
    ...words.steps.map((text, i) => ({ k: "text", x: A4.w / 2, y: 28.5 + i * 4.6, text: i + 1 + ". " + text, size: 3.3, face: "body", fill: soft, align: "middle", max: A4.w - 40 })),
    model,
    { k: "text", x: A4.w / 2, y: A4.h - 14, text: words.name, size: 3.6, face: "display", italic: true, fill: soft, align: "middle", max: A4.w - 40 },
    footer(words.foot, c),
  ];
  return { ...A4, marks, label: words.title };
}

// ---------------------------------------------------------------- the year as a book
/**
 * A film year as a small book: a cover, the year's tickets month by month, and a last page with the
 * year's best and its numbers.
 * @param {{ c: object, stage: number, coat?: string, year: number, name: string,
 *   months: { name: string, tickets: object[] }[],
 *   best: { title: string, rating: number|null }[],
 *   facts: [string, string][],
 *   words: { kicker: string, cover: string, best: string, numbers: string, foot: string, more: string } }} o
 */
export function yearBook({ c, stage, coat = c.velvet, year, name, months, best, facts, words }) {
  const ink = c.ink,
    soft = mix(c.ink, "#ffffff", 0.6),
    rule = mix(c.brass, "#ffffff", 0.75),
    pages = [];
  const page = (marks) => pages.push({ ...A4, marks, label: words.cover + " " + year + ", " + pages.length });

  // The cover: a card with the year, the list's name, and the horse as it is painted now.
  page([
    { k: "rect", x: 14, y: 14, w: A4.w - 28, h: A4.h - 28, r: 3, fill: mix(c.paper, "#ffffff", 0.6), stroke: rule, lw: 0.6 },
    { k: "rect", x: 17, y: 17, w: A4.w - 34, h: A4.h - 34, r: 2, stroke: rule, lw: 0.25 },
    { k: "text", x: A4.w / 2, y: 62, text: words.kicker.toUpperCase(), size: 4.2, face: "mono", weight: 700, fill: c.velvet, align: "middle", track: 0.3 },
    { k: "text", x: A4.w / 2, y: 108, text: String(year), size: 46, face: "display", weight: 700, fill: ink, align: "middle" },
    { k: "text", x: A4.w / 2, y: 124, text: name, size: 7.5, face: "display", italic: true, fill: ink, align: "middle", max: A4.w - 60 },
    ...horse(A4.w / 2 - 34, 142, 68, stage, c, { coat }),
    ...facts.slice(0, 3).flatMap(([label, value], i) => {
      const x = A4.w / 2 + (i - 1) * 52;
      return [
        { k: "text", x, y: 236, text: value, size: 9, face: "display", weight: 600, fill: ink, align: "middle", max: 48 },
        { k: "text", x, y: 243, text: label.toUpperCase(), size: 2.5, face: "mono", fill: soft, align: "middle", track: 0.14, max: 48 },
      ];
    }),
    { k: "text", x: A4.w / 2, y: A4.h - 26, text: words.foot, size: 2.8, face: "mono", fill: soft, align: "middle", track: 0.08, max: A4.w - 60 },
  ]);

  // The months flow down the pages: a heading, then that month's tickets two across.
  let marks = [],
    y = 16;
  const turn = () => {
    if (marks.length) page([...marks, footer(name + " · " + year, c)]);
    marks = [];
    y = 16;
  };
  const heading = (text) => {
    marks.push({ k: "text", x: COLS[0], y: y + 7, text, size: 7, face: "display", weight: 600, fill: ink }, { k: "line", x1: COLS[0], y1: y + 10, x2: COLS[1] + TW, y2: y + 10, stroke: rule, lw: 0.4 });
    y += 14;
  };
  for (const month of months) {
    // A heading is never left alone at the foot of a page.
    if (y + 14 + TH > A4.h - 14) turn();
    heading(month.name);
    month.tickets.forEach((ticket, i) => {
      if (i % 2 === 0 && i && y + PITCH + TH > A4.h - 14) {
        turn();
        heading(month.name + " " + words.more);
      } else if (i % 2 === 0 && i) y += PITCH;
      marks.push(placed(ticket, COLS[i % 2], y, c));
    });
    y += PITCH + 4;
  }
  turn();

  // The last page: the year's best, and the year in numbers.
  const last = [{ k: "text", x: COLS[0], y: 30, text: words.best, size: 9, face: "display", weight: 600, fill: ink }, { k: "line", x1: COLS[0], y1: 34, x2: COLS[1] + TW, y2: 34, stroke: rule, lw: 0.4 }];
  best.forEach((film, i) => {
    const at = 47 + i * 13,
      title = { size: 6.4, face: "display", weight: 600 };
    last.push({ k: "text", x: COLS[0], y: at, text: String(i + 1), size: 6.4, face: "mono", weight: 700, fill: c.velvet });
    last.push({ k: "text", x: COLS[0] + 10, y: at, text: wrap(film.title, title, 120, 1)[0], ...title, fill: ink, max: 120 });
    if (film.rating) last.push(...stars(COLS[1] + TW - starsWidth(5), at - 4.6, 5, film.rating, c.velvet, fade(c.ink, 0.14)));
  });
  const top = 47 + Math.max(best.length, 1) * 13 + 16;
  last.push({ k: "text", x: COLS[0], y: top, text: words.numbers, size: 9, face: "display", weight: 600, fill: ink }, { k: "line", x1: COLS[0], y1: top + 4, x2: COLS[1] + TW, y2: top + 4, stroke: rule, lw: 0.4 });
  facts.forEach(([label, value], i) => {
    const at = top + 16 + i * 9;
    last.push({ k: "text", x: COLS[0], y: at, text: label, size: 4.2, face: "body", fill: soft, max: 90 }, { k: "text", x: COLS[1] + TW, y: at, text: value, size: 4.6, face: "body", weight: 600, fill: ink, align: "end", max: 84 });
  });
  last.push(...horse(A4.w / 2 - 14, A4.h - 60, 28, stage, c, { coat }), footer(words.foot, c));
  page(last);
  return pages;
}
