// The print shop. Every paper object Kuvert prints is drawn once, as a list of marks (a rectangle, a path,
// a line of type), and that one list goes to two presses: SVG for the screen and the printer, sharp at any
// size, and a canvas for the pictures sent to the group chat. So the ticket in the year's book, on a sheet
// to cut out and in a picture is the same ticket: one drawing.
//
//   a drawing   { w, h, marks, label? }: its size in its own units, and what is on it
//   toSvg       the screen and the printer
//   toCanvas    pictures
//
// The objects themselves (paper, perforation, engraving, postmark, stars, the ticket, the horse) are drawn
// in ./paper.js out of the marks below.
//
// Marks:
//   { k: "rect", x, y, w, h, r?, fill?, stroke?, lw?, dash? }
//   { k: "circle", cx, cy, r, fill?, stroke?, lw? }
//   { k: "line", x1, y1, x2, y2, stroke, lw?, dash?, cap? }
//   { k: "path", d, fill?, stroke?, lw?, rule?, join?, cap?, dash? }     d: SVG path data
//   { k: "text", x, y, text, size, face?, weight?, italic?, fill?, align?, track?, max?, halo?, haloWidth? }
//         face: "display" | "body" | "mono"; align: "start" | "middle" | "end"; track: letter-spacing in
//         ems; max: the widest the line may run (longer lines are set narrower, as a printer would);
//         halo: a colour round the letters, so they read on whatever is under them
//   { k: "image", x, y, w, h, href?, bitmap?, r? }    cover-fitted; `bitmap` for the canvas, `href` for SVG
//   { k: "g", at?, scale?, turn?, alpha?, clip?, marks }   at: [x, y]; turn: degrees; clip: path data
// A fill is a colour, or a wash from one colour to another: { lin: [x1, y1, x2, y2], stops: [[0, c], [1, c]] }.

import { stockOf } from "../ui/engraving.js";

const SVG_NS = "http://www.w3.org/2000/svg";
/** The three faces Kuvert prints in. */
export const FACES = {
  display: '"Playfair Display", Georgia, "Times New Roman", serif',
  body: '"Familjen Grotesk", system-ui, sans-serif',
  mono: '"Courier Prime", "Courier New", ui-monospace, monospace',
};
/** The house colours, as tokens.css has them for Kuvert's own list. */
export const INKS = { paper: "#f3ebd9", ink: "#17263a", brass: "#e3c36e", velvet: "#9a3e39", blue: "#245b8f", night: "#102136", deep: "#081320", wood: "#c9a071", grain: "#8d6843" };
/** The colours as the page has them now: a list's palette changes them (css/tokens.css). */
export function inks(root = globalThis.document?.documentElement) {
  if (!root) return { ...INKS };
  const css = getComputedStyle(root),
    v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return { ...INKS, paper: v("--paper", INKS.paper), ink: v("--ink", INKS.ink), brass: v("--brass", INKS.brass), velvet: v("--velvet", INKS.velvet), blue: v("--blue", INKS.blue), night: v("--night", INKS.night), deep: v("--deep", INKS.deep) };
}

/**
 * The paper and the band of a film's ticket, as the stylesheet has them (css/tonight.css, .ticket[data-stock]):
 * its decade's stock, and brass along the top for a winner.
 */
export function stockFor(year, winner, c = inks()) {
  if (!globalThis.document) return { paper: c.paper, band: winner ? c.brass : c.blue };
  const probe = Object.assign(document.createElement("div"), { className: "ticket" + (winner ? " win" : ""), hidden: true });
  probe.dataset.stock = stockOf(year);
  document.body.append(probe);
  const style = getComputedStyle(probe),
    stock = { paper: style.getPropertyValue("--stock").trim() || c.paper, band: style.getPropertyValue("--band").trim() || (winner ? c.brass : c.blue) };
  probe.remove();
  return stock;
}

// ---------------------------------------------------------------- type
/** A mark's type as CSS writes a font. */
export const fontOf = (mark, faces = FACES) => (mark.italic ? "italic " : "") + (mark.weight || 400) + " " + mark.size + "px " + (faces[mark.face || "body"] || mark.face);
let pen = null;
// How a canvas's type compares with the SVG press's. The stylesheet scales two of the faces (size-adjust in
// css/fonts.css), and SVG type is the page's type; a canvas sets a face at the page's scale in one browser
// and not in the next. So for each face the same words are set once as SVG and once on a canvas, and the
// canvas's size is corrected by what that shows: both presses set type at the same size everywhere.
const scales = new Map();
let watching = false;
export function canvasScale(mark, faces = FACES) {
  if (!globalThis.document?.body) return 1;
  const font = fontOf({ face: mark.face, weight: mark.weight, italic: mark.italic, size: 200 }, faces);
  if (scales.has(font)) return scales.get(font);
  // Until a face is here both are set in a stand-in: measured again once it has arrived.
  if (!watching && document.fonts?.addEventListener) {
    watching = true;
    document.fonts.addEventListener("loadingdone", () => scales.clear());
  }
  const words = "Hamburgefonstiv 1942";
  pen ||= document.createElement("canvas").getContext("2d");
  pen.font = font;
  const drawn = pen.measureText(words).width,
    line = document.createElementNS(SVG_NS, "text"),
    sheet = document.createElementNS(SVG_NS, "svg");
  for (const [k, v] of Object.entries({ x: 0, y: 200, "font-family": faces[mark.face || "body"] || mark.face, "font-size": 200, "font-weight": mark.weight || 400, "font-style": mark.italic ? "italic" : "normal" })) line.setAttribute(k, v);
  line.textContent = words;
  for (const [k, v] of Object.entries({ width: 10, height: 10, "aria-hidden": "true" })) sheet.setAttribute(k, v);
  for (const [k, v] of Object.entries({ position: "absolute", left: "-9999px", top: "0", visibility: "hidden" })) sheet.style.setProperty(k, v);
  sheet.append(line);
  document.body.append(sheet);
  const set = line.getComputedTextLength();
  sheet.remove();
  const scale = drawn > 0 && set > 0 && Math.abs(set / drawn - 1) > 0.004 ? set / drawn : 1;
  scales.set(font, scale);
  return scale;
}
/** A mark's type as a canvas is to be told it. */
function canvasFont(mark, faces) {
  const scale = canvasScale(mark, faces);
  return scale === 1 ? fontOf(mark, faces) : fontOf({ ...mark, size: Math.round(mark.size * scale * 1000) / 1000 }, faces);
}
/** How wide a line of type runs, tracking included. Measured on a canvas; estimated where there is none (the tests). */
export function widthOf(mark, faces = FACES) {
  const text = String(mark.text ?? ""),
    track = (mark.track || 0) * mark.size * Math.max(0, [...text].length - 1);
  if (!globalThis.document) return [...text].length * mark.size * (mark.face === "mono" ? 0.6 : 0.5) + track;
  pen ||= document.createElement("canvas").getContext("2d");
  pen.font = canvasFont(mark, faces);
  return pen.measureText(text).width + track;
}
/**
 * A text set in lines no wider than `width`: at most `lines` of them, the last one ending in an ellipsis
 * when there was more. Returns the lines.
 */
export function wrap(text, mark, width, lines = 2, faces = FACES) {
  const words = String(text ?? "").split(/\s+/).filter(Boolean),
    out = [];
  let line = "";
  const fits = (s) => widthOf({ ...mark, text: s }, faces) <= width;
  for (let i = 0; i < words.length; i++) {
    const next = line ? line + " " + words[i] : words[i];
    if (!line || fits(next)) {
      line = next;
      continue;
    }
    if (out.length === lines - 1) {
      // No line left for the rest: this one ends in an ellipsis, shortened until it fits.
      let last = line + "…";
      while (!fits(last) && last.length > 2) last = last.slice(0, -2).trimEnd() + "…";
      return [...out, last];
    }
    out.push(line);
    line = words[i];
  }
  if (line) out.push(line);
  return out;
}

// ---------------------------------------------------------------- the SVG press
let made = 0;
function el(tag, attrs = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) node.setAttribute(k, v);
  node.append(...children.filter(Boolean));
  return node;
}
const round = (n) => Math.round(n * 100) / 100;

/**
 * A drawing as an <svg>: for the page and for the printer. `width` sets how wide it stands (CSS can too);
 * a drawing with a `label` is a picture to read out, one without is decoration.
 */
export function toSvg(drawing, { faces = FACES, width = null, cls = "" } = {}) {
  const defs = el("defs");
  const paint = (fill) => {
    if (!fill || typeof fill === "string") return fill || "none";
    const id = "wash" + ++made;
    defs.append(el("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1: fill.lin[0], y1: fill.lin[1], x2: fill.lin[2], y2: fill.lin[3] }, ...fill.stops.map(([offset, color]) => el("stop", { offset, "stop-color": color }))));
    return "url(#" + id + ")";
  };
  const stroked = (m) => ({ stroke: m.stroke || null, "stroke-width": m.stroke ? (m.lw ?? 1) : null, "stroke-dasharray": m.dash ? m.dash.join(" ") : null, "stroke-linecap": m.cap || null, "stroke-linejoin": m.join || null });
  const press = (m) => {
    if (m.k === "rect") return el("rect", { x: m.x, y: m.y, width: m.w, height: m.h, rx: m.r || null, fill: paint(m.fill), ...stroked(m) });
    if (m.k === "circle") return el("circle", { cx: m.cx, cy: m.cy, r: m.r, fill: paint(m.fill), ...stroked(m) });
    if (m.k === "line") return el("line", { x1: m.x1, y1: m.y1, x2: m.x2, y2: m.y2, ...stroked(m) });
    if (m.k === "path") return el("path", { d: m.d, fill: paint(m.fill), "fill-rule": m.rule || null, ...stroked(m) });
    if (m.k === "text") {
      const node = el("text", { x: m.x, y: m.y, fill: m.fill || "#000", "font-family": faces[m.face || "body"] || m.face, "font-size": m.size, "font-weight": m.weight || 400, "font-style": m.italic ? "italic" : null, "text-anchor": m.align && m.align !== "start" ? m.align : null, "letter-spacing": m.track ? round(m.track * m.size) : null });
      if (m.halo) for (const [k, v] of Object.entries({ stroke: m.halo, "stroke-width": m.haloWidth ?? 1, "stroke-linejoin": "round", "paint-order": "stroke" })) node.setAttribute(k, v);
      node.textContent = m.text;
      // Longer than its room: set narrower, glyphs and spaces alike.
      if (m.max && widthOf(m, faces) > m.max) {
        node.setAttribute("textLength", m.max);
        node.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
      return node;
    }
    if (m.k === "image") {
      if (!m.href) return null;
      const image = el("image", { href: m.href, x: m.x, y: m.y, width: m.w, height: m.h, preserveAspectRatio: "xMidYMid slice" });
      if (!m.r) return image;
      const id = "cut" + ++made;
      defs.append(el("clipPath", { id }, el("rect", { x: m.x, y: m.y, width: m.w, height: m.h, rx: m.r })));
      image.setAttribute("clip-path", "url(#" + id + ")");
      return image;
    }
    if (m.k === "g") {
      const [x, y] = m.at || [0, 0],
        [sx, sy] = Array.isArray(m.scale) ? m.scale : [m.scale ?? 1, m.scale ?? 1];
      const transform = [x || y ? "translate(" + round(x) + " " + round(y) + ")" : "", m.turn ? "rotate(" + round(m.turn) + ")" : "", sx !== 1 || sy !== 1 ? "scale(" + sx + " " + sy + ")" : ""].filter(Boolean).join(" ");
      const group = el("g", { transform: transform || null, opacity: m.alpha ?? null }, ...m.marks.map(press));
      if (!m.clip) return group;
      // The clip is in the group's own units, so it goes on a group inside the one that is moved and turned.
      const id = "cut" + ++made;
      defs.append(el("clipPath", { id }, el("path", { d: m.clip })));
      const inner = el("g", { "clip-path": "url(#" + id + ")" }, ...group.childNodes);
      group.append(inner);
      return group;
    }
    return null;
  };
  const body = drawing.marks.map(press);
  const svg = el("svg", { viewBox: "0 0 " + drawing.w + " " + drawing.h, width: width || null, class: cls || null, role: drawing.label ? "img" : null, "aria-label": drawing.label || null, "aria-hidden": drawing.label ? null : "true" }, defs.childNodes.length ? defs : null, ...body);
  return svg;
}

// ---------------------------------------------------------------- the canvas press
/**
 * A drawing on a canvas, `scale` device pixels to each of its units. Images are drawn from their `bitmap`
 * (load them first: a picture is not held up by its poster).
 * @returns {HTMLCanvasElement}
 */
export function toCanvas(drawing, { faces = FACES, scale = 2, canvas = null, at = [0, 0] } = {}) {
  canvas ||= Object.assign(document.createElement("canvas"), { width: Math.round(drawing.w * scale), height: Math.round(drawing.h * scale) });
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.translate(at[0], at[1]);
  ctx.scale(scale, scale);
  inkOn(ctx, drawing.marks, faces);
  ctx.restore();
  return canvas;
}
/** Marks drawn onto a canvas that is already set up: for a picture that lays several drawings together. */
export function inkOn(ctx, marks, faces = FACES) {
  const paint = (fill) => {
    if (!fill || typeof fill === "string") return fill;
    const wash = ctx.createLinearGradient(...fill.lin);
    for (const [offset, color] of fill.stops) wash.addColorStop(offset, color);
    return wash;
  };
  const pen = (m) => {
    ctx.lineWidth = m.lw ?? 1;
    ctx.setLineDash(m.dash || []);
    ctx.lineCap = m.cap || "butt";
    ctx.lineJoin = m.join || "miter";
    ctx.strokeStyle = m.stroke;
  };
  const shape = (m, path) => {
    if (m.fill) {
      ctx.fillStyle = paint(m.fill);
      ctx.fill(path, m.rule || "nonzero");
    }
    if (m.stroke) {
      pen(m);
      ctx.stroke(path);
    }
  };
  for (const m of marks) {
    if (!m) continue;
    if (m.k === "rect") {
      const path = new Path2D();
      if (m.r) path.roundRect(m.x, m.y, m.w, m.h, m.r);
      else path.rect(m.x, m.y, m.w, m.h);
      shape(m, path);
    } else if (m.k === "circle") {
      const path = new Path2D();
      path.arc(m.cx, m.cy, m.r, 0, Math.PI * 2);
      shape(m, path);
    } else if (m.k === "line") {
      const path = new Path2D();
      path.moveTo(m.x1, m.y1);
      path.lineTo(m.x2, m.y2);
      shape({ ...m, fill: null }, path);
    } else if (m.k === "path") shape(m, new Path2D(m.d));
    else if (m.k === "text") {
      ctx.font = canvasFont(m, faces);
      ctx.fillStyle = m.fill || "#000";
      ctx.textBaseline = "alphabetic";
      const text = String(m.text ?? ""),
        natural = widthOf(m, faces),
        squeeze = m.max && natural > m.max ? m.max / natural : 1,
        wide = natural * squeeze,
        start = m.align === "middle" ? m.x - wide / 2 : m.align === "end" ? m.x - wide : m.x;
      ctx.save();
      ctx.translate(start, m.y);
      ctx.scale(squeeze, 1);
      ctx.textAlign = "left";
      // Tracked type: spaced by the canvas itself where it can (as the page spaces it, letter widths unrounded),
      // and put down letter by letter where it can't.
      const spaces = !!m.track && "letterSpacing" in ctx;
      if (spaces) ctx.letterSpacing = m.track * m.size + "px";
      const set = (put) => {
        if (!m.track || spaces) return put(text, 0);
        let x = 0;
        for (const ch of text) {
          put(ch, x);
          x += ctx.measureText(ch).width + m.track * m.size;
        }
      };
      if (m.halo) {
        ctx.lineJoin = "round";
        ctx.lineWidth = m.haloWidth ?? 1;
        ctx.strokeStyle = m.halo;
        ctx.setLineDash([]);
        set((s, x) => ctx.strokeText(s, x, 0));
      }
      set((s, x) => ctx.fillText(s, x, 0));
      ctx.restore();
    } else if (m.k === "image") {
      if (!m.bitmap) continue;
      const iw = m.bitmap.width,
        ih = m.bitmap.height,
        fit = Math.max(m.w / iw, m.h / ih);
      ctx.save();
      const frame = new Path2D();
      if (m.r) frame.roundRect(m.x, m.y, m.w, m.h, m.r);
      else frame.rect(m.x, m.y, m.w, m.h);
      ctx.clip(frame);
      ctx.drawImage(m.bitmap, m.x + (m.w - iw * fit) / 2, m.y + (m.h - ih * fit) / 2, iw * fit, ih * fit);
      ctx.restore();
    } else if (m.k === "g") {
      const [x, y] = m.at || [0, 0],
        [sx, sy] = Array.isArray(m.scale) ? m.scale : [m.scale ?? 1, m.scale ?? 1];
      ctx.save();
      ctx.translate(x, y);
      if (m.turn) ctx.rotate((m.turn * Math.PI) / 180);
      ctx.scale(sx, sy);
      if (m.alpha != null) ctx.globalAlpha *= m.alpha;
      if (m.clip) ctx.clip(new Path2D(m.clip));
      inkOn(ctx, m.marks, faces);
      ctx.restore();
    }
  }
}

/** A canvas as a PNG, for the share sheet or a download. */
export const toBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
