// The scene on the envelope becomes the stamp in the film passport. Stick to these
// local printing plates, including when the stationery choices came from a link.
import { h, s } from "./dom.js";
import { outline } from "../print/paper.js";
import { FACES } from "../print/shop.js";

const issues = {
  "curated-swedish-winter": { scene: "winter", ink: "#b13b28", value: 10, motif: "horse" },
  "curated-noir": { scene: "noir", ink: "#305b75", value: 25, motif: "moon", dark: true },
  "curated-hitchcock": { scene: "hitchcock", ink: "#1b5651", value: 35, motif: "eye" },
  "curated-silent": { scene: "silent", ink: "#a24c26", value: 15, motif: "crowns" },
  "curated-christmas": { scene: "christmas", ink: "#2e5942", value: 20, motif: "fir", dark: true },
};
const stamps = [issues["curated-swedish-winter"], issues["curated-noir"], issues["curated-christmas"]];
const waxes = ["#ae3223", "#225c46", "#214568"];
const smallDie = outline(80, 98, { top: 10, bottom: 10, left: 12, right: 12, hole: 1.8 });
const largeDie = outline(200, 154, { top: 20, bottom: 20, left: 15, right: 15 });
const sceneURL = (issue) => "assets/post/" + issue.scene + ".svg";
const plate = (pack) => issues[pack.id ?? pack];
const art = (cls, ...children) => h("span", { class: cls, attrs: { "aria-hidden": "true" } }, ...children);
const sheet = (cls, size, ...children) => s("svg", { class: cls, viewBox: "0 0 " + size }, ...children);
const crowns = (x, y, width, height) => s("use", { href: "#crowns", x, y, width, height });
let serial = 0; // A gradient or text path belongs to just one impression, even with two dialogs open.

function motif(name) {
  switch (name) {
    case "horse": return s("use", { href: "#dala-mark", x: 14, y: 24, width: 52, height: 46 });
    case "crowns": return crowns(16, 27, 48, 40);
    case "fir": return s("path", { transform: "translate(20 25) scale(.85)", d: "M24 1 12 19h6L7 33h8L4 45h17v6h6v-6h17L33 33h8L30 19h6Z" });
    case "moon": return s("path", { transform: "translate(18 26) scale(.9)", d: "M30 2a22 22 0 1 0 16 30A20 20 0 0 1 30 2ZM35 5l2.6 7 7 2.5-7 2.6-2.6 7-2.5-7-7-2.6 7-2.5Z" });
    case "eye": return s("path", { transform: "translate(13 23)", "fill-rule": "evenodd", d: "M1 24Q27-10 53 24 27 58 1 24M5 24q22 26 44 0-22-26-44 0M27 13a11 11 0 1 1-.01 0M24 17a3 3 0 1 0 .01 0" });
  }
}

function postage(issue) {
  return sheet("post-label", "80 98",
    s("path", { d: smallDie, fill: "#fffbec" }),
    s("rect", { x: 6.5, y: 6.5, width: 67, height: 85, fill: issue.ink }),
    s("rect", { x: 9.5, y: 9.5, width: 61, height: 79, fill: "none", stroke: "#ffefd2", "stroke-width": .8 }),
    s("g", { fill: "#fff3d4", "font-weight": 600 },
      s("text", { x: 40, y: 22, "text-anchor": "middle", "font-family": FACES.body, "font-size": 10, "letter-spacing": 1.4 }, "SVERIGE"),
      motif(issue.motif),
      s("text", { x: 14, y: 83, "font-family": FACES.display, "font-size": 14 }, issue.value),
      crowns(52, 71, 14, 12),
      s("path", { d: "M35 78h13", stroke: "#fff3d4" })));
}

function cancel() {
  const id = "stockholm-arc-" + ++serial;
  return sheet("post-cancel", "216 112",
    s("g", { transform: "rotate(-13 133 56)", fill: "none", stroke: "currentColor" },
      s("circle", { cx: 133, cy: 56, r: 51, "stroke-width": 2.5 }),
      s("circle", { cx: 133, cy: 56, r: 46 }),
      s("path", { id, d: "M94 55a39 39 0 0 1 78 0", stroke: "none" }),
      s("path", { d: "M87 40h92M87 71h92", "stroke-width": 1.8 }),
      s("g", { fill: "currentColor", stroke: "none", "text-anchor": "middle", "font-family": FACES.mono },
        s("text", { "font-size": 14, "letter-spacing": 2.1 },
          s("textPath", { href: "#" + id, startOffset: "50%" }, "STOCKHOLM")),
        s("text", { x: 133, y: 62, "font-size": 19, "letter-spacing": 1 }, "KUVERT"),
        crowns(119, 75, 28, 22))),
    s("path", { d: [30, 41, 52, 63, 74].map(y => "M0 " + y + "q18-10 37 0t42 0").join(""), fill: "none", stroke: "currentColor", "stroke-width": 2.2 }));
}

function seal(wax) {
  const id = "post-wax-" + ++serial;
  return sheet("post-wax", "100 100",
    s("radialGradient", { id, cx: .38, cy: .25, r: .84 },
      s("stop", { "stop-color": "#fff9da", "stop-opacity": .29 }),
      s("stop", { offset: .48, "stop-color": "#210515", "stop-opacity": .04 }),
      s("stop", { offset: 1, "stop-color": "#16070b", "stop-opacity": .36 })),
    s("path", { fill: wax, d: "M48 3Q67-1 77 10C90 14 90 28 95 39Q103 58 93 71Q85 89 71 92Q57 101 42 96Q19 94 12 82Q-2 63 4 46Q3 28 16 16Q29 1 48 3Z" }),
    s("circle", { cx: 50, cy: 50, r: 44, fill: "url(#" + id + ")" }),
    s("circle", { cx: 50, cy: 50, r: 39, fill: wax, stroke: "#340812", "stroke-opacity": .54, "stroke-width": 3 }),
    s("circle", { cx: 50, cy: 50, r: 36, fill: "url(#" + id + ")", stroke: "#fff2b6", "stroke-opacity": .39, "stroke-width": 1.6 }),
    s("g", { fill: "#ffdc89" }, crowns(26, 33, 48, 38)));
}

function folds() {
  return s("svg", { class: "post-folds", viewBox: "0 0 600 336", preserveAspectRatio: "none" },
    s("path", { d: "M0 0v336h600V0L311 199q-11 7-22 0Z", fill: "#0d171f", opacity: .1 }),
    s("path", { d: "m0 335 229-170m142 0 229 170M0 2l289 196q11 8 22 0L600 2", stroke: "#0c161f", opacity: .29, "stroke-width": 3, fill: "none" }),
    s("path", { d: "m0 336 229-168m142 0 229 168M0 0l289 195q11 8 22 0L600 0", stroke: "#fff6d8", opacity: .31, "stroke-width": 2.4, fill: "none" }));
}

/** The featured cover, a folded envelope, its opening on the programme, or just the miniature print. */
export function illustratedEnvelope(pack, face = "hero") {
  const issue = plate(pack);
  const sealed = face === "folded" || face === "opening";
  const front = face === "hero" || face === "opening";
  return art("post-art post-" + face + (issue.dark ? " post-dark" : ""),
    h("img", { class: "post-scene", alt: "", src: sceneURL(issue) }),
    front && [postage(issue), cancel()],
    sealed && [folds(), seal(issue.motif === "fir" ? waxes[1] : waxes[0])]);
}

function completionMark() {
  return sheet("post-klar", "100 100",
    s("g", { fill: "none", stroke: "currentColor" },
      s("circle", { cx: 50, cy: 50, r: 48, "stroke-width": 2.7 }),
      s("circle", { cx: 50, cy: 50, r: 44, "stroke-width": 1.2 }),
      s("path", { d: "M5 35h90M5 64h90M40 76h20M44 81h12", "stroke-width": 2 })),
    s("g", { fill: "currentColor" },
      s("text", { x: 50, y: 57, "text-anchor": "middle", "font-family": FACES.mono, "font-size": 21, "font-weight": 700 }, "KLAR"),
      crowns(38, 12, 24, 19)));
}

export function commemorativeStamp(pack, earned = false) {
  const issue = plate(pack);
  return art("post-medal",
    sheet("post-commemorative", "200 154",
      s("path", { d: largeDie, fill: "#fffbec" }),
      s("rect", { x: 8, y: 8, width: 184, height: 138, fill: issue.ink }),
      s("image", { x: 11, y: 11, width: 178, height: 100, href: sceneURL(issue) }),
      s("rect", { x: 11, y: 11, width: 178, height: 132, fill: "none", stroke: "#ffeabd" }),
      s("g", { fill: "#fff2d7", "font-weight": 600 },
        s("text", { x: 18, y: 133, "font-family": FACES.mono, "font-size": 15, "letter-spacing": 1.3 }, "SVERIGE"),
        crowns(104, 120, 18, 14),
        s("text", { x: 182, y: 133, "text-anchor": "end", "font-family": FACES.display, "font-size": 20 }, issue.value))),
    earned ? completionMark() : null);
}

// Older letters and damaged saves get the first choice on each row.
const choice = (n) => n === 1 || n === 2 ? n : 0;

/** A letter by post shares the printing plates with the choices on the writing desk. */
export function mailpiece(options) {
  const { paper, wax, stamp, animate } = options ?? {};
  return art("post-art post-letter post-paper-" + choice(paper) + (animate ? " post-press" : ""),
    folds(), postage(stamps[choice(stamp)]), cancel(), seal(waxes[choice(wax)]));
}

export function swatch(kind, index) {
  const n = choice(index);
  if (kind === "paper") return art("post-swatch", art("post-stock post-paper-" + n));
  return art("post-swatch", kind === "wax" ? seal(waxes[n]) : postage(stamps[n]));
}
