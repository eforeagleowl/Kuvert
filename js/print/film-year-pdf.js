// Mitt filmår, bound as an A5 book. Use only Kuvert's own prints and type.
// One canvas is reused throughout, even for a year with hundreds of tickets.
import { LOCALE, decimal, plural, t } from "../i18n/index.js";
import { dayShort } from "../state/dates.js";
import { metadataFor } from "../state/facts.js";
import { runtimeOf, highlights, perPage } from "../state/film-year.js";
import { ratingOf, stampValue } from "../state/stats.js";
import { illustratedFilm, printImage } from "./illustrated.js";
import { pagesPDF } from "./pages-pdf.js";
import { STAR } from "./shapes.js";
import { FACES, wrap } from "./shop.js";

const W = 710, H = 1006, left = 50, right = W - left, bottom = 929;
const paper = "#f7eed8", ink = "#162f40", pine = "#244e46", gold = "#f0cf93";
const red = "#a23823", hair = "#cdbd9f", muted = "#5b6057";
const crowns = "M1 3 5.8 6 8.6 1 11.5 6 16.2 3 14.5 12H2.8ZM19.8 3 24.6 6 27.4 1 30.3 6 35 3 33.3 12H21.5ZM10.4 17 15.2 20 18 15 20.9 20 25.6 17 23.9 26H12.1Z";
const fonts = { ...FACES, hand: 'Caveat, "Familjen Grotesk", cursive' };
const font = (face, size) => ({ display: 600, body: 500, hand: 500, mono: 700 }[face] + " " + size + "px " + fonts[face]);
const duration = (m) => t("{h}h {m}m", { h: Math.floor(m / 60), m: m % 60 });
const poster = (film) => printImage(illustratedFilm(film));
const month = (i, length) => new Date(2000, i, 1).toLocaleDateString(LOCALE, { month: length });

// Break on words first. A long URL or a line without spaces still has to fit,
// and a handwritten entry can continue on the next page without losing text.
function writtenLines(ctx, value, type) {
  const rows = [];
  ctx.font = type;
  const fits = (s) => ctx.measureText(s).width <= 507;
  for (const paragraph of value.trim().split(/\r?\n+/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      if (line && !fits(line + " " + word)) {
        rows.push(line);
        line = "";
      }
      if (fits(word)) {
        line += (line ? " " : "") + word;
        continue;
      }
      const chars = typeof Intl.Segmenter === "function"
        ? Array.from(new Intl.Segmenter(LOCALE).segment(word), (s) => s.segment)
        : Array.from(word);
      for (const ch of chars) {
        if (line && !fits(line + ch)) {
          rows.push(line);
          line = "";
        }
        line += ch;
      }
    }
    if (line) rows.push(line);
  }
  return rows;
}

export async function yearbookPDF({ data, p, includeNotes = false, plain = false, onProgress, signal }) {
  signal?.throwIfAborted();
  const { films, months, year, minutes, average, missing, groups } = data;
  const picks = highlights(p, data);
  const city = new Image();
  city.src = new URL("../../assets/film-year.svg", import.meta.url).href;
  const faces = ["display", "mono", "body"];
  const face = plain ? "body" : "hand", size = plain ? 18 : 23;
  await Promise.all([city.decode(), ...faces.map((family) => document.fonts.load(font(family, 28), "ÅÄÖéč"))]);
  const pages = [], canvas = document.createElement("canvas");
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.scale(2, 2);
  let lines = [];

  function text(value, x, y, face, size, color = ink, align = "left", max = W) {
    const str = String(value);
    if (!str) return;
    ctx.font = font(face, size);
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y, max);
    const width = Math.min(max, ctx.measureText(str).width);
    if (!width) return;
    lines.push({ text: str, x: x - (align === "center" ? width / 2 : align === "right" ? width : 0), y, size, width });
  }
  function rule(y, x = left, end = right, color = hair) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, end - x, 1);
  }
  function mark(path, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
    ctx.restore();
  }
  function page(section) {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, W, H);
    text("KUVERT", left, 51, "mono", 17, red);
    mark(crowns, W / 2 - 13.5, 36, .75, red);
    text(year, right, 51, "mono", 17, red, "right");
    rule(68);
    rule(942);
    text(section.toLocaleUpperCase(LOCALE), left, 969, "mono", 15, muted);
    text(String(pages.length).padStart(2, "0"), right, 969, "mono", 15, muted, "right");
  }
  async function bind() {
    signal?.throwIfAborted();
    const image = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", .92));
    if (image?.type !== "image/jpeg") throw new Error("JPEG encoding failed");
    pages.push({ image, lines, w: canvas.width, h: canvas.height });
    lines = [];
    onProgress?.(pages.length);
    signal?.throwIfAborted();
  }

  async function cover() {
    const cloth = ctx.createLinearGradient(0, 0, W, H);
    cloth.addColorStop(0, "#173b36");
    cloth.addColorStop(.45, pine);
    cloth.addColorStop(1, "#173c36");
    ctx.fillStyle = cloth;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = gold;
    for (const n of [28, 35]) ctx.strokeRect(n, n, W - n * 2, H - n * 2);
    mark(crowns, W / 2 - 34, 90, 1.9, gold);
    text("K U V E R T", W / 2, 186, "mono", 25, gold, "center");
    text("Mitt filmår", W / 2, 314, "display", 90, gold, "center");
    text(year, W / 2, 408, "display", 71, gold, "center");
    rule(383, 143, 236, gold);
    rule(383, W - 236, W - 143, gold);
    const prints = picks.films.slice(0, 3);
    if (picks.films.length > 3) prints[2] = picks.films.at(-1);
    for (let i = 0; i < prints.length; i++) {
      const art = await poster(prints[i]);
      const position = prints.length === 3 ? [-1, 1, 0][i] : prints.length === 2 ? [-.67, .67][i] : 0;
      ctx.save();
      ctx.translate(W / 2 + 146 * position, 645 + (position ? 12 : -13));
      ctx.rotate(position * .19);
      ctx.fillStyle = paper;
      ctx.shadowColor = "#08192088";
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 7;
      ctx.fillRect(-107, -157, 214, 314);
      ctx.shadowColor = "transparent";
      ctx.drawImage(art, -100, -150, 200, 300);
      ctx.restore();
    }
    const description = [plural(films.length, "film"), !missing && minutes && duration(minutes)].filter(Boolean).join("   ·   ");
    text(description.toLocaleUpperCase(LOCALE), W / 2, 900, "mono", 23, gold, "center", W - 140);
    await bind();
  }

  async function overview() {
    page(t("Overview"));
    ctx.drawImage(city, 310, 84, 400, 107);
    text("MITT FILMLIV", left, 118, "mono", 15, red);
    text(t("My film year"), left, 169, "display", 45, ink, "left", 277);
    rule(191, 0, W);
    const nights = groups.weekday;
    const favorite = nights[0]?.films.length === nights[1]?.films.length ? t("Tie") : nights[0].label;
    const stats = [
      [films.length, t("Films watched")],
      [minutes ? duration(minutes) : "—", missing ? t("Known viewing time") : t("Viewing time")],
      [average == null ? "—" : decimal(average) + " / 5", t("Average rating")],
      [favorite, t("Favorite night")],
    ];
    stats.forEach(([value, label], i) => {
      const x = left + (right - left) * i / 4;
      if (i) {
        ctx.fillStyle = hair;
        ctx.fillRect(x, 213, 1, 55);
      }
      text(value, x + 76, 235, "display", 25, ink, "center", 136);
      text(label, x + 76, 261, "body", 15, muted, "center", 141);
    });
    rule(289);
    text(picks.title, left, 334, "display", 30);
    const mounted = picks.films.slice(0, perPage);
    for (const [i, f] of mounted.entries()) {
      const x = W / 2 + (i - (mounted.length - 1) / 2) * 124;
      const art = await poster(f);
      // Perforated paper with the rating as the denomination.
      ctx.fillStyle = "#dfcc9e";
      ctx.fillRect(x - 54, 362, 108, 163);
      ctx.fillStyle = paper;
      ctx.beginPath();
      for (let a = 4; a < 108; a += 8) {
        for (const y of [362, 525]) {
          ctx.moveTo(x - 54 + a, y);
          ctx.arc(x - 54 + a, y, 2, 0, Math.PI * 2);
        }
      }
      for (let a = 5; a < 163; a += 8) {
        for (const edge of [x - 54, x + 54]) {
          ctx.moveTo(edge, 362 + a);
          ctx.arc(edge, 362 + a, 2, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      ctx.drawImage(art, x - 45, 371, 90, 135);
      text("SVERIGE", x - 45, 519, "mono", 12);
      const rating = ratingOf(p, f.id);
      text(rating ? stampValue(rating) : "—", x + 45, 519, "body", 14, ink, "right");
      wrap(f.t, { face: "body", size: 15, weight: 500 }, 114, 2).forEach((line, n) =>
        text(line, x, 548 + 18 * n, "body", 15, ink, "center", 114));
    }
    rule(592);
    text(t("Twelve months"), left, 636, "display", 30);
    for (const [i, list] of months.entries()) {
      const x = left + (i % 6) * 103, y = 661 + Math.floor(i / 6) * 133;
      const best = list.reduce((a, f) => !a || ratingOf(p, f.id) > ratingOf(p, a.id) ? f : a, null);
      if (best) {
        const art = await poster(best);
        ctx.drawImage(art, 0, 200, 720, 626, x, y, 95, 83);
      } else {
        ctx.fillStyle = "#ede2c6";
        ctx.fillRect(x, y, 95, 83);
        text("—", x + 47, y + 46, "body", 18, muted, "center");
      }
      const name = month(i, "short").replace(".", "").toLocaleUpperCase(LOCALE);
      text(name + " · " + list.length, x + 47, y + 104, "mono", 15, ink, "center", 94);
    }
    await bind();
  }

  async function journal() {
    // The cover and monthly prints can take several seconds. Load the handwriting
    // just before it is measured and recheck after yielding to an image or page.
    const handwriting = "500 " + size + "px Caveat";
    const sample = " ÅÄÖéč";
    if (includeNotes === true && !plain) await document.fonts.load(handwriting, sample);
    let y = bottom;
    for (const [i, list] of months.entries()) {
      if (!list.length) continue;
      const monthName = month(i, "long");
      const times = list.map((f) => runtimeOf(p, f));
      const caption = [plural(list.length, "film"), times.every(Boolean) && duration(times.reduce((a, b) => a + b, 0))].filter(Boolean).join("   ·   ");
      let heading = true;
      for (const f of list) {
        signal?.throwIfAborted();
        const rating = ratingOf(p, f.id);
        const runtime = runtimeOf(p, f);
        const meta = [f.y, metadataFor(f.id)?.director, runtime && duration(runtime)].filter(Boolean).join("  ·  ");
        const title = wrap(f.t, { face: "display", size: 24, weight: 600 }, 516, 3);
        const body = [];
        if (includeNotes === true) {
          const review = p.reviews[f.id];
          if (!plain && (review?.note || review?.moment) && !document.fonts.check(handwriting, sample))
            await document.fonts.load(handwriting, sample);
          if (review?.note) for (const line of writtenLines(ctx, review.note, font(face, size))) body.push({ line });
          if (review?.moment) {
            body.push({ label: t("Favorite moment") });
            for (const line of writtenLines(ctx, review.moment, font(face, size))) body.push({ line, moment: true });
          }
        }
        const art = await poster(f);
        // Start a new page before a film if its entry will not fit. Very long
        // handwritten entries repeat the film heading on the following page.
        const base = 82 + 29 * (title.length - 1);
        const needed = (n) => Math.max(102, base + 29 * n) + 26;
        do {
          if (y + (heading ? 64 : 0) + needed(body.length) > bottom) {
            if (lines.length) await bind();
            page(t("Journal"));
            y = 87;
            heading = true;
          }
          if (heading) {
            text(monthName[0].toLocaleUpperCase(LOCALE) + monthName.slice(1), left, y + 28, "display", 34);
            text(caption, right, y + 26, "body", 16, muted, "right", 315);
            rule(y + 45, left, right, "#b5864c");
            y += 64;
            heading = false;
          }
          let n = Math.min(body.length, Math.floor((bottom - y - base - 26) / 29));
          if (body[n - 1]?.label && body[n]) n--;
          if (!plain && body.length && !document.fonts.check(handwriting, sample))
            await document.fonts.load(handwriting, sample);
          ctx.drawImage(art, left, y, 68, 102);
          const x = left + 88;
          text(dayShort(p.dates[f.id]).toLocaleUpperCase(LOCALE), x, y + 13, "mono", 15, red);
          if (rating) {
            text(stampValue(rating), right, y + 13, "body", 18, ink, "right");
            mark(STAR, right - ctx.measureText(stampValue(rating)).width - 26, y - 4, .9, "#aa641f");
          }
          title.forEach((line, j) => text(line, x, y + 46 + j * 29, "display", 24, ink, "left", 516));
          text(meta, x, y + base - 11, "body", 16, muted, "left", 516);
          let row = y + base;
          for (const item of body.splice(0, n)) {
            if (item.label) text(item.label.toLocaleUpperCase(LOCALE), x, row + 22, "mono", 14, red);
            else {
              rule(row + 26, x, right, "#e1d5bb");
              text(item.line, x, row + 20, face, size, item.moment ? red : "#23486c", "left", 515);
            }
            row += 29;
          }
          y += needed(n);
          if (y < bottom) rule(y - 13);
        } while (body.length);
      }
    }
    if (lines.length) await bind();
  }

  try {
    await cover();
    await overview();
    await journal();
    return pagesPDF(pages, W, H);
  } finally {
    // Release the backing store on phones with small canvas budgets.
    canvas.width = canvas.height = 0;
  }
}
