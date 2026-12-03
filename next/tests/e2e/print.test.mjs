// The print shop's two presses (js/print/shop.js): one drawing, printed as SVG for the screen and the
// printer and on a canvas for pictures, comes out the same.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, problems } from "./helpers.mjs";

/**
 * How far apart two screenshots of the same size are: the mean difference per channel, and the share of pixels
 * that differ plainly. `where` says where they differ: the mean difference in each cell of a grid of 6 rows by 12.
 */
async function apart(page, a, b) {
  return page.evaluate(
    async ([one, two]) => {
      const pixels = async (png) => {
        const picture = new Image();
        picture.src = "data:image/png;base64," + png;
        await picture.decode();
        const canvas = Object.assign(document.createElement("canvas"), { width: picture.width, height: picture.height }),
          ctx = canvas.getContext("2d");
        ctx.drawImage(picture, 0, 0);
        return ctx.getImageData(0, 0, canvas.width, canvas.height);
      };
      const [x, y] = [await pixels(one), await pixels(two)];
      if (x.width !== y.width || x.height !== y.height) return { sizes: [x.width, x.height, y.width, y.height] };
      let sum = 0,
        plain = 0;
      const ROWS = 6,
        COLS = 12,
        cells = Array.from({ length: ROWS * COLS }, () => [0, 0]);
      for (let i = 0; i < x.data.length; i += 4) {
        const d = Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2]));
        sum += d;
        if (d > 64) plain++;
        const at = i / 4,
          cell = cells[Math.min(ROWS - 1, Math.floor((Math.floor(at / x.width) * ROWS) / x.height)) * COLS + Math.min(COLS - 1, Math.floor(((at % x.width) * COLS) / x.width))];
        cell[0] += d;
        cell[1]++;
      }
      const n = x.data.length / 4;
      return { mean: sum / n, plain: plain / n, where: Array.from({ length: ROWS }, (_, r) => cells.slice(r * COLS, (r + 1) * COLS).map(([total, count]) => Math.round(total / Math.max(1, count))).join(" ")) };
    },
    [a.toString("base64"), b.toString("base64")],
  );
}

test("one drawing, two presses: a ticket is the same ticket as SVG and on a canvas", async () => {
  const context = await newContext({ viewport: { width: 760, height: 720 } });
  const page = await openPage(context, "/");
  const made = await page.evaluate(async () => {
    const { ticket, horse } = await import("./js/print/paper.js");
    const { toSvg, toCanvas, inks, widthOf, canvasScale } = await import("./js/print/shop.js");
    await Promise.all(['600 23px "Playfair Display"', 'italic 500 11px "Playfair Display"', '400 10px "Familjen Grotesk"', '700 9px "Courier Prime"'].map((font) => document.fonts.load(font)));
    const c = inks();
    const drawing = ticket({ id: "1942-casablanca", t: "Casablanca", y: 1942 }, { c, band: c.brass, kicker: "1942 · Best Picture winner", meta: "Michael Curtiz · 102 min", date: "2026-12-02", rating: 3.5, line: "The ending.", no: "017" });
    // The horse, fully painted, on a sheet of its own: every kind of mark the shop has goes through both presses.
    const stable = { w: 344, h: 110, marks: [{ k: "rect", x: 0, y: 0, w: 344, h: 110, fill: c.paper }, ...horse(20, 10, 100, 5, c), ...horse(190, 10, 100, 2, c, { coat: c.blue })] };
    const ground = Object.assign(document.createElement("div"), { id: "press" });
    ground.style.cssText = "position:fixed;inset:0;z-index:99999;background:#102136";
    const place = (node, top) => {
      node.style.cssText = "position:absolute;left:36px;top:" + top + "px;width:688px;display:block";
      ground.append(node);
      return node;
    };
    const svg = place(toSvg(drawing), 10),
      canvas = place(toCanvas(drawing, { scale: 2 }), 310),
      horses = place(toSvg(stable), 610);
    document.body.append(ground);
    const off = toCanvas(stable, { scale: 2 });
    // Every line of type, as each press sets it: how wide the canvas makes it, and how wide the SVG does.
    const lines = [];
    (function walk(marks) {
      for (const m of marks) m.k === "text" ? lines.push(m) : m.marks && walk(m.marks);
    })(drawing.marks);
    const set = [...svg.querySelectorAll("text")];
    return {
      type: lines.map((m, i) => ({ text: m.text.slice(0, 14), face: (m.face || "body") + " " + (m.weight || 400) + (m.italic ? "i" : ""), size: m.size, canvas: +widthOf(m).toFixed(2), svg: +(set[i].getComputedTextLength() - (m.track || 0) * m.size).toFixed(2), scale: +canvasScale(m).toFixed(4) })),
      browser: navigator.userAgent.match(/Chrome\/[\d.]+/)?.[0],
      svg: { role: svg.getAttribute("role"), label: svg.getAttribute("aria-label"), viewBox: svg.getAttribute("viewBox"), texts: [...svg.querySelectorAll("text")].map((node) => node.textContent) },
      canvas: [canvas.width, canvas.height],
      decoration: horses.getAttribute("aria-hidden"),
      stable: [off.width, off.height],
      colours: { paper: c.paper, brass: c.brass },
    };
  });
  // What the SVG says of itself: a picture with a name, its type as type (so it can be read, and printed sharp).
  assert.deepEqual(made.svg, { role: "img", label: "Casablanca, 2026-12-02", viewBox: "0 0 344 144", texts: ["1942 · BEST PICTURE WINNER", "Casablanca", "Michael Curtiz · 102 min", "“The ending.”", "KUVERT", "02.12", "2026", "No 017"] });
  assert.deepEqual(made.canvas, [688, 288]);
  assert.equal(made.decoration, "true", "a drawing with no name is decoration");
  // The two presses agree: the same paper, band, type and marks in the same places.
  const shot = (top, height) => page.screenshot({ clip: { x: 36, y: top, width: 688, height } });
  const [a, b] = [await shot(10, 288), await shot(310, 288)];
  const diff = await apart(page, a, b);
  // Each line of type is as wide on a canvas as it is in the SVG, whatever the browser makes of the faces.
  const told = JSON.stringify({ diff, browser: made.browser, type: made.type });
  for (const line of made.type) assert.ok(Math.abs(line.canvas - line.svg) <= Math.max(1, line.svg * 0.02), line.text + ": " + line.canvas + " on a canvas, " + line.svg + " in the SVG. " + told);
  assert.ok(diff.mean < 3, "the mean difference between the two is small: " + told);
  assert.ok(diff.plain < 0.012, "and hardly a pixel differs plainly: " + told);
  // And they are not alike because both are blank: the ticket is on them. A blank sheet is far from either.
  await page.evaluate(() => {
    const blank = Object.assign(document.createElement("div"), { id: "blank" });
    blank.style.cssText = "position:absolute;left:36px;top:310px;width:688px;height:288px;background:#f3ebd9";
    document.getElementById("press").append(blank);
  });
  const empty = await apart(page, a, await shot(310, 288));
  assert.ok(empty.mean > 6 && empty.plain > 0.03, "a blank sheet is not the ticket: " + JSON.stringify(empty));
  assert.deepEqual(await problems(page), []);
  await context.close();
});
