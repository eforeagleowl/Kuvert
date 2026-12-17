// A spread travels as one collection sheet. Kuvert's two presses use the same artwork and type.
import { t } from "../i18n/index.js";
import { illustratedFilm, printImage } from "../print/illustrated.js";
import { horse, outline, postmark } from "../print/paper.js";
import { INKS, toBlob, toCanvas, toSvg, wrap } from "../print/shop.js";
import { decadeOf } from "../state/catalog.js";
import { dateFull } from "../state/dates.js";
import { ratingOf, stampValue } from "../state/stats.js";
import { download } from "../storage/files.js";
import { $, s } from "../ui/dom.js";

const c = { ...INKS, ink: "#20384a", paper: "#f4ead2", velvet: "#993f2e", rule: "#b6a37f" };
const perforations = outline(192, 275, { top: 13, bottom: 13, left: 19, right: 19, hole: 4.35 });
const foil = { lin: [0, 0, 205, 90], stops: [[0, "#d6a344"], [0.35, "#fff1b5"], [0.7, "#d5a751"], [1, "#ffe9a1"]] };
const mono = { face: "mono", weight: 700, track: 0.09, size: 18, fill: c.ink };
const crowns = (x, y, fill) => ({
  k: "g", at: [x, y],
  marks: [{ k: "path", fill, d: "M1 3 6 6 9 1 12 6 16 3 15 12H3ZM20 3 25 6 28 1 31 6 35 3 34 12H22ZM10 17 15 20 18 15 21 20 26 17 24 26H12Z" }],
});

// Keep the engraved placeholder even on a printer that doesn't support CSS filters.
async function plate(f, seen) {
  const svg = illustratedFilm(f);
  if (!seen) {
    const art = s("g", { filter: "url(#grey)" }, ...svg.childNodes);
    svg.replaceChildren(s("defs", {}, s("filter", { id: "grey" }, s("feColorMatrix", { type: "saturate", values: 0 }))), art);
    const lines = Array.from({ length: 90 }, (_, i) => "M" + (i * 7 - 360) + " 360l360 -360").join("");
    svg.append(s("path", { d: lines, stroke: c.paper, "stroke-width": 2.6 }));
  }
  return printImage(svg);
}

function stamp({ f, seen, date, rating, winner, number }, bitmap) {
  const art = { k: "image", bitmap, href: bitmap.src, x: 11, y: 11, w: 170, h: 228 };
  const stock = rating === 5 ? foil : "#fff9e8";
  const value = seen ? (rating ? stampValue(rating) : "—") : number;
  const caption = { size: 21, weight: 600, fill: c.ink, align: "middle", max: 242 };
  let lines = wrap(f.t, caption, caption.max, 3);
  if (lines.length > 2) {
    caption.size = 17;
    lines = wrap(f.t, caption, caption.max, 3);
  }
  const leading = caption.size + 1;
  return [
    seen
      ? { k: "path", d: perforations, stroke: "#bfae89", fill: stock, lw: 0.9 }
      : { k: "rect", x: 0, y: 0, w: 192, h: 275, fill: "#ecdfc5", stroke: c.rule },
    { k: "g", alpha: seen ? 1 : 0.36, marks: [
      art,
      { k: "text", text: "SVERIGE", x: 11, y: 263, size: 17, weight: 700, track: 0.12, fill: c.ink },
      { k: "text", text: value, x: 181, y: 265, align: "end", face: seen ? "display" : "mono", weight: 700, size: seen ? 28 : 21, max: 74, fill: c.ink },
    ] },
    ...(seen && winner ? [crowns(17, 207, "#ffdf90")] : []),
    ...postmark(166, 29, 88, date, f.id, c),
    ...lines.map((text, i) => ({ k: "text", ...caption, text, x: 96, y: 303 + i * leading })),
    { k: "text", ...mono, text: String(f.y), align: "middle", x: 96, y: 305 + lines.length * leading, size: 16, fill: "#58636a" },
  ];
}

// A partial spread keeps the stamps centered. A single film or a pair gets an enlarged plate.
function arrange(entries, plates) {
  const n = entries.length;
  const cols = n <= 2 ? n : n === 4 ? 2 : n <= 9 ? 3 : 4;
  const rows = Math.ceil(n / cols), across = 1072 / cols, down = 1152 / rows;
  const scale = Math.min(2.5, across / 268, down / 384);
  return entries.map((entry, i) => {
    const row = Math.floor(i / cols), count = Math.min(cols, n - row * cols);
    const x = 600 + (i % cols - (count - 1) / 2) * across;
    const y = 224 + down * (row + 0.5);
    return { k: "g", at: [x - 96 * scale, y - 167 * scale], scale, marks: stamp(entry, plates[i]) };
  });
}

async function sheet({ catalog, store, share }, { films, decade, page, totalPages, owner }) {
  if (!films.length || films.length > 12) throw Error(t("The image couldn't be made."));
  const p = store.p;
  const entries = films.map((f) => {
    const seen = p.seen.has(f.id);
    return { f, seen, date: seen && p.dates[f.id], rating: seen && ratingOf(p, f.id), winner: catalog.isWinner(f), number: catalog.ticketNumber(f) };
  });
  const group = catalog.films.filter((f) => decadeOf(f) === decade);
  const finished = group.length && group.every((f) => p.seen.has(f.id) && p.dates[f.id]);
  const last = finished && group.map((f) => p.dates[f.id]).sort().at(-1);
  const [plates] = await Promise.all([
    Promise.all(entries.map(({ f, seen }) => plate(f, seen))),
    share.ready().then((images) => images.ensureFonts()),
  ]);
  const year = t("{decade}s", { decade });
  const heading = t("Collector’s album");
  const count = t("Sheet {n} of {total}", { n: page, total: totalPages });
  const serial = "Nº " + decade + "." + String(page).padStart(2, "0");
  return {
    w: 1200, h: 1500, label: [heading, year, count].join(" · "),
    marks: [
      { k: "rect", x: 0, y: 0, w: 1200, h: 1500, fill: c.paper },
      { k: "rect", x: 30, y: 30, w: 1140, h: 1440, stroke: c.rule, lw: 1.5 },
      { k: "path", d: "M1065 0h68v119l-34-19-34 19Z", fill: c.velvet },
      crowns(1081, 47, c.brass),
      ...horse(78, 53, 54, 5, c),
      { k: "text", face: "display", weight: 700, text: "KUVERT", size: 35, x: 146, y: 92, track: 0.13, fill: c.ink },
      { k: "text", ...mono, text: heading.toUpperCase(), x: 1027, y: 86, align: "end", fill: c.velvet, max: 610 },
      { k: "text", face: "display", weight: 600, text: year, x: 78, y: 182, size: 78, fill: c.ink },
      { k: "text", ...mono, text: count, x: 1122, y: 180, align: "end", max: 420 },
      { k: "path", d: "M78 207H1122M78 1389H1122", stroke: c.rule, lw: 1.6 },
      ...arrange(entries, plates),
      { k: "text", ...mono, text: serial, x: 78, y: 1439, fill: c.velvet },
      ...(owner ? [{ k: "text", text: "Ex libris · " + owner, face: "display", italic: true, weight: 500, size: 25, x: 600, y: 1439, align: "middle", max: 410, fill: c.ink }] : []),
      ...(last ? [{ k: "text", ...mono, text: t("Completed {day}", { day: dateFull(last) }), x: 1122, y: 1439, align: "end", max: 290 }] : []),
    ],
  };
}

/** Explicitly saving always downloads, even on a phone with a native share sheet. */
export async function shareAlbumSheet(app, options) {
  const drawing = await sheet(app, options);
  const canvas = toCanvas(drawing, { scale: 2 });
  const file = "kuvert-album-" + options.decade + "-" + options.page + ".png";
  if (options.share) return app.share.deliver(canvas, file, drawing.label);
  const blob = await toBlob(canvas);
  if (!blob) throw Error(t("The image couldn't be made."));
  download(blob, file, "image/png");
  return "saved";
}

/** The album's named page takes its size from the system print dialog (A4 or US Letter). */
export async function printAlbumSheet(app, options) {
  const drawing = await sheet(app, options);
  const root = $("printRoot"), html = document.documentElement;
  const svg = toSvg(drawing, { cls: "print-sheet" });
  root.replaceChildren(svg);
  html.dataset.printing = "album";
  const done = () => {
    if (root.firstChild === svg) {
      delete html.dataset.printing;
      root.replaceChildren();
    }
    removeEventListener("afterprint", done);
  };
  addEventListener("afterprint", done);
  try {
    window.print();
  } catch (error) {
    done();
    throw error;
  }
}
