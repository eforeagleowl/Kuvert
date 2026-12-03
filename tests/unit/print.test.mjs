// The print shop (js/print): a paper object is drawn once, as a list of marks. These hold the drawings
// themselves; tests/e2e/print.test.mjs holds the two presses to printing them alike.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { INKS, FACES, fontOf, widthOf, wrap } from "../../js/print/shop.js";
import { outline, sheet, band, rosette, postmark, stars, starsWidth, horse, ticket, TICKET, mix, fade } from "../../js/print/paper.js";
import { HORSE, STAR, petalsOf } from "../../js/print/shapes.js";
import { engraving, strikeTurn } from "../../js/ui/engraving.js";

const read = (file) => readFileSync(fileURLToPath(new URL("../../" + file, import.meta.url)), "utf8");
const flat = (marks) => marks.flatMap((m) => (m.k === "g" ? [m, ...flat(m.marks)] : [m]));
const texts = (marks) => flat(marks).filter((m) => m.k === "text").map((m) => m.text);

test("paper: an outline is one closed shape, with as many bites as asked for on each edge named", () => {
  assert.equal(outline(100, 50), "M0 0L100 0L100 50L0 50L0 0Z");
  const stub = outline(100, 50, { r: 4, right: 3 });
  assert.equal((stub.match(/A2\.4 2\.4 0 0 0/g) || []).length, 3, "three holes down the right edge");
  assert.equal((stub.match(/A4 4 0 0 1/g) || []).length, 4, "four rounded corners");
  assert.ok(stub.startsWith("M4 0") && stub.endsWith("Z"));
  // Every bite is on its edge and clear of the corners.
  const bites = [...stub.matchAll(/A2\.4 2\.4 0 0 0 (-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.ok(bites.every(([x, y]) => x === 100 && y > 4 && y < 46));
  const stamp = outline(60, 90, { top: 6, right: 9, bottom: 6, left: 9 });
  assert.equal((stamp.match(/A2\.4/g) || []).length, 30);
  // A sheet is that outline, filled with its stock: lit from the top left.
  const s = sheet(100, 50, { stock: INKS.paper, c: INKS, r: 4, right: 3 });
  assert.equal(s.d, stub);
  assert.deepEqual([s.marks.length, s.marks[0].k, s.marks[0].d, s.marks[0].fill.stops.length], [1, "path", stub, 2]);
});

test("colours mix as the stylesheet mixes them", () => {
  assert.equal(mix("#000000", "#ffffff", 0.5), "#808080");
  assert.equal(mix("#fff", "#000", 1), "#ffffff");
  assert.equal(mix(INKS.ink, INKS.paper, 0), INKS.paper);
  assert.equal(fade("#102030", 0.5), "rgba(16,32,48,0.5)");
});

test("a film's engraving is laid into its place with the pen's width kept", () => {
  const e = engraving("1942-casablanca");
  const lines = band("1942-casablanca", 10, 20, 300, 6, "#123456", 0.5);
  assert.equal(lines.length, e.band.length);
  assert.ok(lines.every((m) => m.k === "path" && m.stroke === "#123456" && m.lw === 0.5 && !m.fill));
  // The box it was drawn in was 600 by 12: here it is 300 by 6, starting at 10, 20.
  const points = [...lines[0].d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(points[0][0], 10);
  assert.equal(points.at(-1)[0], 310);
  assert.ok(points.every(([x, y]) => x >= 10 && x <= 310 && y >= 20 && y <= 26));
  const ring = rosette("1942-casablanca", 0, 0, 100, "#000");
  assert.equal(ring.length, e.rosette.length);
  assert.ok(ring.every((m) => m.d.endsWith("Z")));
  // Another film, another engraving.
  assert.notEqual(band("1927-wings", 10, 20, 300, 6, "#123456")[0].d, lines[0].d);
});

test("the postmark is the day, struck at the film's own angle; no day, no mark", () => {
  const [mark] = postmark(50, 60, 46, "2026-12-02", "1942-casablanca", INKS);
  assert.deepEqual([mark.k, mark.at, mark.turn], ["g", [50, 60], strikeTurn("1942-casablanca")]);
  assert.deepEqual(texts([mark]), ["02.12", "2026"]);
  assert.equal(mark.marks.filter((m) => m.k === "circle").length, 4, "two rings, each with its pale edge");
  assert.equal(postmark(50, 60, 46, "2026-12-02", "1942-casablanca", INKS, { edge: false })[0].marks.filter((m) => m.k === "circle").length, 2);
  assert.deepEqual(postmark(50, 60, 46, "", "1942-casablanca", INKS), []);
  assert.deepEqual(postmark(50, 60, 46, "last week", "1942-casablanca", INKS), []);
});

test("stars: whole ones filled, a half cut in two, the rest left pale", () => {
  const row = stars(0, 0, 24, 3.5, "#111", "#eee");
  const filled = row.filter((g) => g.marks[0].fill === "#111"),
    pale = row.filter((g) => g.marks[0].fill === "#eee");
  assert.equal(filled.length, 4);
  assert.deepEqual(filled.map((g) => g.clip), [null, null, null, "M0 0h12v24h-12z"]);
  assert.equal(pale.length, 2, "under the half star, and the fifth");
  assert.deepEqual(row.at(-1).at, [4 * 24 * 1.12, 0]);
  assert.ok(row.every((g) => g.marks[0].d === STAR && g.scale === 1));
  assert.equal(starsWidth(24), 24 * (1 + 4 * 1.12));
  // No rating and no pale stars to show: nothing.
  assert.deepEqual(stars(0, 0, 24, 0, "#111", null), []);
});

test("the horse is painted as far as its stage says, in the coat it is given", () => {
  const layers = (stage, o) => flat(horse(0, 0, 100, stage, INKS, o));
  const kinds = (stage) => layers(stage).filter((m) => m.k !== "g").length;
  // Each stage adds to the one before: wood and grain, then the coat and eye, harness, saddle, flowers, gold.
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(kinds), [2, 5, 9, 10, 28, 31]);
  assert.equal(layers(0).find((m) => m.d === HORSE.body).fill, INKS.wood);
  assert.ok(layers(1).some((m) => m.d === HORSE.body && m.fill === INKS.velvet));
  assert.ok(layers(1, { coat: "#224466" }).some((m) => m.d === HORSE.body && m.fill === "#224466"), "each list's horse has its own coat");
  assert.equal(layers(3).find((m) => m.d === HORSE.saddle).stroke, INKS.paper);
  assert.equal(layers(5).find((m) => m.d === HORSE.saddle).stroke, INKS.brass, "gold round the saddle at the end");
  // A pattern is drawn on the coat and nowhere else.
  const patterned = horse(0, 0, 100, 5, INKS, { pattern: [{ k: "circle", cx: 50, cy: 40, r: 30, fill: "#fff" }] })[0];
  assert.equal(patterned.marks.find((m) => m.k === "g" && m.clip)?.clip, HORSE.body);
  // It stands where it is put, at the size asked.
  assert.deepEqual([horse(12, 8, 50, 2, INKS)[0].at, horse(12, 8, 50, 2, INKS)[0].scale], [[12, 8], 0.5]);
  // The page's horse is built from the same shapes.
  const page = read("js/ui/horse.js");
  for (const part of ["body", "grain", "harness", "saddle", "mane", "hooves", "tail"]) assert.ok(page.includes("HORSE." + part), part);
  assert.equal(petalsOf(60, 38, 2.4).length, 6);
  assert.deepEqual(petalsOf(60, 38, 2.4).at(-1), [60, 38, 1.32, true]);
});

test("type: a font as CSS writes it, a width, and lines that fit", () => {
  assert.equal(fontOf({ size: 12, face: "mono", weight: 700 }), "700 12px " + FACES.mono);
  assert.equal(fontOf({ size: 10, face: "display", italic: true }), "italic 400 10px " + FACES.display);
  assert.equal(fontOf({ size: 10 }, { body: "Michroma" }), "400 10px Michroma");
  // Where there is no canvas to measure on (here), widths are estimated: tracking still counts.
  assert.ok(widthOf({ text: "KUVERT", size: 10, track: 0.2 }) > widthOf({ text: "KUVERT", size: 10 }));
  assert.deepEqual(wrap("Casablanca", { size: 23, face: "display" }, 200), ["Casablanca"]);
  const long = wrap("The Lord of the Rings: The Return of the King", { size: 23, face: "display" }, 200, 2);
  assert.equal(long.length, 2);
  assert.ok(long[1].endsWith("…"), "the rest is let go with an ellipsis");
  assert.ok(long.every((line) => widthOf({ text: line, size: 23, face: "display" }) <= 200));
  assert.deepEqual(wrap("", { size: 10 }, 100), []);
  // One line only: what doesn't fit is let go, and the line still fits.
  const one = wrap("Royale with cheese, and everything after it too", { size: 10 }, 120, 1);
  assert.equal(one.length, 1);
  assert.ok(one[0].endsWith("…") && widthOf({ text: one[0], size: 10 }) <= 120);
});

test("the ticket: one drawing with everything known about the film and the evening on it", () => {
  const film = { id: "1942-casablanca", t: "Casablanca", y: 1942 };
  const used = ticket(film, { c: INKS, band: INKS.brass, kicker: "1942 · Best Picture winner", meta: "Michael Curtiz · 102 min", date: "2026-12-02", rating: 4.5, line: "The ending.", no: "017" });
  assert.deepEqual([used.w, used.h, used.label], [TICKET.w, TICKET.h, "Casablanca, 2026-12-02"]);
  assert.deepEqual(texts(used.marks), ["1942 · BEST PICTURE WINNER", "Casablanca", "Michael Curtiz · 102 min", "“The ending.”", "KUVERT", "02.12", "2026", "No 017"]);
  // Its paper first, then the band in the colour given, with the film's own weave on it.
  assert.equal(used.marks[0].k, "path");
  const top = used.marks[1];
  assert.equal(top.marks[0].fill, INKS.brass);
  assert.equal(top.marks.length, 1 + engraving(film.id).band.length);
  assert.equal(top.clip, used.marks[0].d, "the band keeps inside the paper's corners");
  // The stub tears off along a dotted line.
  assert.ok(used.marks.some((m) => m.k === "line" && m.x1 === TICKET.w - TICKET.stub && m.dash));
  // Everything keeps inside the ticket.
  for (const m of flat(used.marks).filter((x) => x.k === "text" && x.align !== "middle")) assert.ok(m.x >= 0 && m.x + (m.max || 0) <= TICKET.w, m.text);

  // A ticket still to be used: no day, no stars; a code on its stub.
  const fresh = ticket(film, { c: INKS, kicker: "1942 · Best Picture winner", no: "017", code: "M0 0h1v1h-1z", codeSize: 21 });
  assert.deepEqual(texts(fresh.marks), ["1942 · BEST PICTURE WINNER", "Casablanca", "KUVERT", "No 017"]);
  assert.ok(flat(fresh.marks).some((m) => m.d === "M0 0h1v1h-1z"));
  assert.equal(fresh.label, "Casablanca");
  // With neither, the horse keeps the stub.
  assert.ok(flat(ticket(film, { c: INKS, kicker: "1942" }).marks).some((m) => m.d === HORSE.body));
  // A long title runs to two lines, smaller.
  const long = ticket({ id: "2003-the-lord-of-the-rings-the-return-of-the-king", t: "The Lord of the Rings: The Return of the King", y: 2003 }, { c: INKS, kicker: "2003" });
  const titles = flat(long.marks).filter((m) => m.k === "text" && m.face === "display");
  assert.equal(titles.length, 2);
  assert.ok(titles.every((m) => m.size === 18));
});

// ---------------------------------------------------------------- whole sheets (js/print/sheets.js)
const { A4, PER_SHEET, ticketSheets, foldHorse, FOLD_EDGE, yearBook } = await import("../../js/print/sheets.js");
const { codeOf, watchedLink } = await import("../../js/print/code.js");
const aTicket = (n, o = {}) => ticket({ id: "film-" + n, t: "Film " + n, y: 1950 + n }, { c: INKS, kicker: String(1950 + n), no: String(n).padStart(3, "0"), ...o });

test("tickets to cut out: fourteen to a sheet, two across, each at its true size", () => {
  const sheets = ticketSheets(Array.from({ length: 31 }, (_, i) => aTicket(i)), { c: INKS, foot: "Cut them out", label: (n, of) => "Sheet " + n + " of " + of });
  assert.equal(PER_SHEET, 14);
  assert.deepEqual(sheets.map((s) => [s.w, s.h, s.label]), [[210, 297, "Sheet 1 of 3"], [210, 297, "Sheet 2 of 3"], [210, 297, "Sheet 3 of 3"]]);
  const placed = (sheet) => sheet.marks.filter((m) => m.k === "g");
  assert.deepEqual(sheets.map((s) => placed(s).length), [14, 14, 3]);
  // 86 by 36 mm each, inside the sheet, none over another.
  const boxes = placed(sheets[0]).map((g) => ({ x: g.at[0], y: g.at[1], w: TICKET.w * g.scale, h: TICKET.h * g.scale }));
  assert.ok(boxes.every((b) => b.w === 86 && b.h === 36 && b.x >= 10 && b.x + b.w <= A4.w - 10 && b.y >= 10 && b.y + b.h <= A4.h - 12));
  for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, "two tickets overlap");
  assert.deepEqual([...new Set(boxes.map((b) => b.x))].length, 2, "two columns");
  // In the order given, row by row, and each with a line to cut along.
  assert.deepEqual(texts(placed(sheets[0])[3].marks).slice(0, 2), ["1953", "Film 3"]);
  assert.ok(placed(sheets[0]).every((g) => g.marks.at(-1).k === "rect" && g.marks.at(-1).stroke && !g.marks.at(-1).fill));
  assert.ok(texts(sheets[0].marks).includes("Cut them out"));
  assert.deepEqual(ticketSheets([], { c: INKS, foot: "", label: () => "" }), []);
});

test("a ticket's code: the link that asks Kuvert to mark its film watched", () => {
  assert.equal(watchedLink("1942-casablanca", "https://example.org/film/Kuvert/#paper"), "https://example.org/film/Kuvert/#watched=1942-casablanca");
  assert.equal(watchedLink("a film/with spaces", "https://example.org/Kuvert/"), "https://example.org/Kuvert/#watched=a%20film%2Fwith%20spaces");
  const code = codeOf(watchedLink("1942-casablanca", "https://example.org/Kuvert/"));
  assert.ok(code.size >= 21 && code.size <= 57, "a code a phone can read off a stub: " + code.size);
  const squares = [...code.d.matchAll(/M(\d+) (\d+)h1v1h-1z/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(squares.length * "M0 0h1v1h-1z".length <= code.d.length, true);
  assert.ok(squares.every(([x, y]) => x < code.size && y < code.size));
  // The three corner marks every such code has: a dark square at each of three corners.
  for (const [x, y] of [[0, 0], [code.size - 1, 0], [0, code.size - 1]]) assert.ok(squares.some(([sx, sy]) => sx === x && sy === y));
  assert.notEqual(codeOf("https://example.org/#watched=a").d, codeOf("https://example.org/#watched=b").d);
  // On the ticket it stands on the stub, on white.
  const t = aTicket(1, { code: code.d, codeSize: code.size });
  assert.ok(flat(t.marks).some((m) => m.d === code.d));
});

test("the horse to fold: two sides joined along the back, the far one mirrored in the fold", () => {
  const sheet = foldHorse({ c: INKS, stage: 3, words: { title: "A horse to fold", steps: ["Cut", "Fold", "Stand"], name: "Kuvert", foot: "foot" } });
  assert.deepEqual([sheet.w, sheet.h, sheet.label], [210, 297, "A horse to fold"]);
  assert.deepEqual(texts(sheet.marks), ["A horse to fold", "1. Cut", "2. Fold", "3. Stand", "KUVERT", "KUVERT", "Kuvert", "foot"]);
  const model = sheet.marks.find((m) => m.k === "g");
  // The edge to cut passes through every corner of the horse below its back, and through their mirror
  // images in the fold line (y = 2): folded, the two sides fall together.
  const points = (d) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => m[1] + " " + m[2]);
  const edge = new Set(points(FOLD_EDGE));
  for (const corner of ["8 30", "14 34", "38 84", "49 84", "73 84", "84 84", "92 42", "24 4"]) {
    assert.ok(edge.has(corner), corner);
    const [x, y] = corner.split(" ").map(Number);
    assert.ok(edge.has(x + " " + (4 - y)), "mirrored: " + corner);
  }
  assert.ok(FOLD_EDGE.startsWith("M24 2") && FOLD_EDGE.endsWith("Z"));
  assert.equal(model.marks[0].d, FOLD_EDGE);
  // The fold itself: a dotted line along the back, from above the ear to above the tail.
  const fold = model.marks.find((m) => m.k === "line");
  assert.deepEqual([fold.x1, fold.y1, fold.x2, fold.y2, !!fold.dash], [24, 2, 92, 2, true]);
  // The near side as it is, the far side flipped over the fold; the lettering turned, not mirrored.
  const sides = model.marks.filter((m) => m.k === "g" && flat(m.marks).some((x) => x.d === HORSE.body));
  assert.deepEqual(sides.map((g) => [g.at, g.scale]), [[[0, 0], 1], [[0, 4], [1, -1]]]);
  assert.deepEqual(model.marks.filter((m) => m.turn !== undefined && m.marks[0].text === "KUVERT").map((m) => m.turn), [0, 180]);
  // It fits the sheet with room for the words above it.
  const [, y0] = model.at;
  assert.ok(y0 + -80 * model.scale > 40 && y0 + 84 * model.scale < A4.h - 20, "between the instructions and the foot");
  // Painted as far as asked: a saddle at stage three, none at one.
  assert.ok(flat(sheet.marks).some((m) => m.d === HORSE.saddle));
  assert.ok(!flat(foldHorse({ c: INKS, stage: 1, words: { title: "", steps: [], name: "", foot: "" } }).marks).some((m) => m.d === HORSE.saddle));
});

test("the year as a book: a cover, the months flowing down the pages, the year's best last", () => {
  const months = [
    { name: "January", tickets: Array.from({ length: 3 }, (_, i) => aTicket(i)) },
    { name: "March", tickets: Array.from({ length: 17 }, (_, i) => aTicket(10 + i)) },
    { name: "December", tickets: [aTicket(40)] },
  ];
  const words = { kicker: "The film year", cover: "The film year", best: "The year's best", numbers: "The year in numbers", more: "(continued)", foot: "Made today" };
  const pages = yearBook({ c: INKS, stage: 2, year: 2026, name: "Kuvert", months, best: [{ title: "Film 3", rating: 5 }, { title: "Film 9", rating: 4.5 }], facts: [["Films", "21"], ["Hours", "40"], ["Evenings", "19"], ["Oldest film", "Film 0 (1950)"]], words });
  assert.ok(pages.every((p) => p.w === 210 && p.h === 297));
  // The cover says the year, whose it is, and the first three numbers.
  const cover = texts(pages[0].marks);
  for (const text of ["THE FILM YEAR", "2026", "Kuvert", "21", "FILMS", "40", "HOURS", "19", "EVENINGS", "Made today"]) assert.ok(cover.includes(text), text);
  assert.ok(!cover.includes("Film 0 (1950)"), "the fourth number waits for the last page");
  assert.ok(flat(pages[0].marks).some((m) => m.d === HORSE.body));
  // Every ticket is in the book once, in order, each month under its name; a long month goes on overleaf.
  const inside = pages.slice(1, -1);
  const tickets = inside.flatMap((p) => p.marks.filter((m) => m.k === "g" && m.scale === 0.25));
  assert.equal(tickets.length, 21);
  assert.deepEqual(tickets.map((g) => texts(g.marks)[1]), [...months[0].tickets, ...months[1].tickets, ...months[2].tickets].map((t) => texts(t.marks)[1]));
  const headings = inside.flatMap((p) => p.marks.filter((m) => m.k === "text" && m.face === "display").map((m) => m.text));
  assert.deepEqual(headings, ["January", "March", "March (continued)", "December"]);
  assert.ok(inside.length >= 2);
  for (const p of inside) for (const g of p.marks.filter((m) => m.k === "g" && m.scale === 0.25)) assert.ok(g.at[1] >= 14 && g.at[1] + 36 <= A4.h - 14, "a ticket keeps inside its page");
  // The last page: the best with their stars, then every number.
  const last = texts(pages.at(-1).marks);
  for (const text of ["The year's best", "1", "Film 3", "2", "Film 9", "The year in numbers", "Films", "21", "Oldest film", "Film 0 (1950)"]) assert.ok(last.includes(text), text);
  // A year of one film is still a book: cover, a page, the last page.
  assert.equal(yearBook({ c: INKS, stage: 0, year: 2026, name: "Kuvert", months: [months[2]], best: [], facts: [], words }).length, 3);
});
