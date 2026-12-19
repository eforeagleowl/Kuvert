// The workshop, cabinet and keepsakes share one carving. All strokes use the
// print shop's own units so the downloaded horse wears the same paint as the SVG.
import { seedOf } from "../ui/engraving.js";
import { PAINTS } from "../state/horse-paints.js";
import { starPattern } from "./paper.js";

export { PAINTS };
const trim = {
  // saddle, sun, porcelain, leaf, petal
  falurod:   ["#1e537c", "#ffc54e", "#fff2ce", "#23805a", "#df3b29"],
  dalabla:   ["#af3425", "#ffcd58", "#fff4d4", "#437e6f", "#d43e29"],
  skogsgron: ["#84352c", "#ecb454", "#fff0c7", "#3c8680", "#d74931"],
  solgul:    ["#1d537f", "#dc4c2f", "#fff2cd", "#2a7358", "#bb3728"],
  vintervit: ["#285688", "#e9b151", "#9ccae0", "#1f568b", "#fff3d5"],
  midnatt:   ["#182335", "#d39a49", "#f4d891", "#976435", "#edd89c"],
};

const BODY = "M7 112L73 40L86 7Q89 1 94 6L114 28Q149 25 177 52Q202 75 225 118Q262 117 312 105Q365 95 389 129Q405 154 411 197L410 207L392 215L368 188L360 351Q359 356 353 356H323Q318 356 317 351L286 234Q243 237 167 229L149 351Q148 356 143 356H113Q108 356 108 351L85 134L59 150Q54 153 45 151L23 146L5 123Q2 118 7 112Z";
const FAR = "M65 58L71 18Q72 11 78 16L95 34L142 48L201 146L303 145L354 164L326 204L290 341H259L260 217H143L99 341H66L88 127Z";
const SADDLE = "M190 96Q193 160 208 188Q227 222 273 211Q326 203 324 153Q325 120 337 100L336 92Z";
const wood = { lin: [84, 0, 176, 364], stops: [[0, "#ffdc98"], [0.48, "#dc9958"], [0.76, "#ebb678"], [1, "#c47e40"]] };
const varnish = {
  lin: [0, 0, 126, 364],
  stops: [[0, "#ffdab05e"], [0.28, "#ffb3640d"], [0.49, "#58070700"], [0.64, "#49041145"],
    [0.74, "#571c1714"], [0.88, "#8224231c"], [1, "#290e195e"]],
};
const satin = { lin: [193, 25, 185, 355], stops: [[0, "#fff1bc27"], [0.41, "#ffb27900"], [0.82, "#5f06131c"], [1, "#36071429"]] };
const metal = { lin: [-10, -5, 10, 7], stops: [[0, "#de8820"], [0.21, "#ffe19b"], [0.41, "#ebaa2c"], [0.71, "#fff8c5"], [1, "#e1a438"]] };
const shape = (fill, d) => ({ k: "path", d, fill });
const line = (stroke, lw, d, dash) => ({ k: "path", d, stroke, lw, dash, join: "round", cap: "round" });
const dot = (fill, cx, cy, r) => ({ k: "circle", cx, cy, r, fill });
const place = (marks, x, y, scale, turn = 0) => ({ k: "g", at: [x, y], scale, turn, marks });

// A slanting grain shows through the paint. The bevels along the belly,
// muzzle and legs are part of the carving even before the first coat.
const grain = {
  k: "g", turn: 16,
  marks: Array.from({ length: 6 }, (_, i) => place([
    line("#662716", 1.6, "M0 3C60 11 117 13 145 23S284-3 330 3T530 3M0 11Q41 12 111 23T215 24T330 11T530 14M0 23Q72 22 136 45T247 44T330 23T530 31M0 49Q40 14 86 40C138 72 159 93 330 49S425 54 530 42M0 58Q42 20 84 50T188 80Q280 74 330 58T530 61M0 78C72 43 68 79 130 82M150 37Q219 44 311 18M275 79L330 78Q411 60 530 82"),
    line("#662716", 3, "M36 54Q50 39 69 55T36 54M7 30Q60 16 106 39M111 49Q163 76 240 53M116 64Q169 79 272 55M348 40Q359 31 371 35T348 40"),
  ], 0, (i - 2) * 87, 1)),
};
function cut(stage) {
  return [
    shape(varnish, BODY),
    { ...grain, alpha: stage ? 0.047 : 0.29 },
    shape("#4216214a", "M0 119L32 138L50 143L94 119Q103 137 100 154L97 147L123 349L132 358L79 367L70 157L39 180ZM125 356L143 345L166 215Q241 227 299 217L332 346L356 348L370 361H303L279 242L175 243L149 358ZM350 145L394 204L412 199L421 220H387L370 204Z"),
    shape("#fff5bb3d", "M4 115L75 36L91 3L88 40L60 61L15 119ZM94 5L117 28Q171 22 204 87Q158 31 116 38ZM224 119Q272 115 322 102Q374 99 389 131Q368 104 325 112L224 125ZM369 198L353 349L346 340L353 220ZM165 226L136 344L144 344ZM110 254L128 341L123 243ZM368 150Q397 163 403 196Z"),
  ];
}

function face({ porcelain }) {
  return [
    shape(porcelain, "M61 69Q80 50 91 65Q80 82 61 69"),
    dot("#201b23", 76, 66, 8), dot("#fff5d4", 79, 63, 2.5),
    shape("#421723", "M61 66Q78 43 92 64Q79 56 61 66M27 112Q40 100 40 113Q31 121 27 112M9 124Q26 138 49 130Q32 145 9 128M91 18L100 40L83 49Z"),
    shape("#ffe6a7", "M30 109Q38 101 42 111Q36 108 30 109M64 56Q74 45 85 53Q76 51 64 56"),
  ];
}

function rosette({ porcelain, saddle, sun, petal }) {
  return [
    dot(porcelain, 0, 0, 15), dot(saddle, 0, 0, 12),
    shape(sun, "M0-11L3-4L10-6L5 0L10 6L3 5L0 11L-3 5L-10 6L-5 0L-10-6L-3-4Z"),
    dot(petal, 0, 0, 4),
  ];
}

function harness(c) {
  const { sun, saddle, porcelain, leaf, petal } = c;
  const bridle = "M108 39Q99 64 78 106Q108 90 144 74";
  const cuffs = "M102 300L156 293M299 294L373 287";
  return [
    shape(sun, "M106 24Q113 58 137 86L172 131L233 124L202 39Z"),
    shape(saddle, "M111 29Q146 39 172 67Q158 59 144 57Q185 79 201 111L175 114Q129 71 111 29"),
    shape(porcelain, "M111 25Q117 49 141 61Q161 74 179 102Q160 82 139 71Q123 65 111 25M130 34Q157 34 178 54T214 109Q194 95 179 76Q171 59 130 34"),
    shape(leaf, "M130 37Q158 39 179 62T208 102Q190 87 179 72Q170 56 130 37M123 51Q150 65 161 82Q129 63 123 51"),
    shape(saddle, "M26 85Q54 131 82 145L99 132Q58 106 42 70Z"),
    shape(sun, "M28 83Q53 121 84 143L90 139Q52 108 34 77Z"),
    shape(porcelain, "M35 76Q53 113 90 139L95 136Q64 112 41 72Z"),
    line(porcelain, 13, bridle), line(saddle, 7, bridle), line(sun, 3, bridle, [1, 7]),
    place(rosette(c), 78, 106, 0.9),
    shape(porcelain, "M85 144Q137 112 145 76Q163 76 182 106Q134 138 94 208Z"),
    shape(saddle, "M85 152Q140 115 149 74L172 99Q128 135 92 192Z"),
    shape(sun, "M86 159Q133 121 157 83L164 92Q130 128 92 179Z"),
    line(petal, 5, "M92 163Q131 126 161 87", [1, 10]),
    shape(porcelain, "M323 103Q355 111 370 144T402 187Q383 174 362 146T312 115Z"),
    shape(sun, "M330 103Q365 112 377 136T400 175Q389 142 371 124T330 103M325 118Q350 139 367 157Q348 146 324 132Z"),
    shape(leaf, "M331 110Q356 122 370 145Q355 130 331 119"),
    line(saddle, 22, cuffs),
    line(porcelain, 5, "M102 291L156 284M102 309L156 302M299 285L373 278M299 303L373 296"),
    line(sun, 6, cuffs, [1, 9]),
  ];
}

function blanket({ porcelain, sun, saddle }) {
  return [
    shape("#4f141882", "M193 102Q188 227 263 218Q323 212 325 168Q324 124 339 104L336 96Z"),
    shape(porcelain, SADDLE),
    shape(sun, "M198 102Q197 176 225 195Q248 214 288 199Q319 188 318 154Q317 127 330 101Z"),
    shape(saddle, "M205 102Q206 161 223 183Q241 207 280 194Q308 186 310 154Q310 125 323 99Z"),
    line(porcelain, 4, "M212 117Q217 171 234 182T278 186Q301 178 302 150Q304 127 313 104", [1, 7]),
    shape(porcelain, "M192 107L319 90L332 106Q267 130 197 123Z"),
    shape(sun, "M196 107L336 95Q279 124 196 119Z"),
  ];
}

// A matching sprig grows in each corner of the completion certificate.
export function tulip({ porcelain, leaf, petal, sun }) {
  return [
    shape(porcelain, "M0 3C-26 0-30-25-25-27Q-21-28-8-16Q-11-33 0-41Q10-35 8-16Q20-29 25-27C29-18 23-2 0 3Z"),
    shape(leaf, "M0 1Q-19-6-22-22Q-10-17-5-9Q-8-24 0-32Q7-26 5-9Q13-20 22-22Q20-6 0 1"),
    shape(petal, "M0 1Q-13-5-15-15Q-5-12 0-6Q-6-16 0-25Q5-18 2-7Q9-15 15-15Q13-6 0 1"),
    shape(porcelain, "M-9-1Q-11-8 0-7T9-1L0 4Z"), dot(sun, 0, 0, 4),
  ];
}

function kurbits(c) {
  const { porcelain, sun, petal, leaf } = c;
  const posy = tulip(c);
  const stem = [
    shape(leaf, "M0 0Q-25-13-26-37Q-26-52-37-61C-6-55-16-17 0 0"),
    shape(porcelain, "M0 0Q-19-9-23-36Q-21-52-35-60Q-6-56-14-29Q-14-14 0 0"),
    shape(sun, "M-3-6Q-13-18-16-36Q-17-51-30-56Q-16-56-14-40T-3-6"),
    shape(leaf, "M-13-11Q-32-20-47-16Q-39-10-29-10T-13-11M-7-20Q-12-39 1-50Q5-28-7-20"),
    shape(porcelain, "M-19-16Q-39-16-41-29Q-23-29-19-16M-7-25Q-8-37-3-42Q0-36-7-25"),
  ];
  const flower = [
    shape(porcelain, "M0-4C-15-24 15-24 0-4C13-25 27-4 4-1C30-1 16 21 3 3C12 26-12 26-3 3C-16 21-30-1-4-1C-27-4-13-25 0-4"),
    dot(sun, 0, 0, 7), dot(petal, 0, 0, 4),
  ];
  return [
    place(posy, 265, 167, 0.94, -7),
    shape(leaf, "M266 173Q219 169 223 135Q245 135 266 173M267 172Q268 151 298 131Q293 158 267 172"),
    shape(porcelain, "M264 171Q229 169 226 138Q235 140 242 156Q245 164 264 171M268 171Q280 167 285 151Q290 136 297 134Q295 160 268 171"),
    shape(sun, "M262 177Q230 177 225 155Q244 170 262 177M269 175Q293 174 297 154Q278 171 269 175"),
    place(flower, 265, 175, 0.53),
    place(stem, 149, 188, 0.93, 45), place(stem, 148, 190, [-0.87, 0.87], 49), place(stem, 147, 190, 0.58, -71),
    place(stem, 137, 203, 0.92, 204), place(stem, 137, 203, [-0.81, 0.81], 183),
    place(posy, 127, 211, 0.82, -138), place(flower, 144, 192, 1.1, -15), place(flower, 176, 124, 0.51),
    place(stem, 337, 203, 0.95, 202), place(stem, 336, 202, [-0.92, 0.92], 190), place(stem, 339, 199, 0.8, 32),
    place(posy, 327, 200, 0.72, -115), place(flower, 338, 192, 0.77),
    shape(porcelain, "M128 315Q140 315 132 341Q121 319 128 315M339 308Q352 310 342 338Q330 311 339 308M107 190Q103 161 144 144Q115 166 107 190M311 229Q317 247 330 263Q311 258 311 229M154 242Q147 272 132 274Q143 257 154 242"),
    ...[[105, 143, 3.2], [114, 134, 3], [124, 124, 2.5], [151, 109, 3.8], [355, 175, 3.8]].map(p => dot(porcelain, ...p)),
  ];
}

// The final saddle border has room for twenty hand-painted studs. Longer
// lists divide their ratings, in watch order, into contiguous groups so the
// last film contributes just as the first does. The existing starPattern
// supplies the flowers, gold hearts and dots for their average ratings.
const studs = [
  [202, 130], [203, 142], [205, 154], [208, 166], [213, 177], [220, 187], [229, 195],
  [239, 200], [251, 202], [263, 202], [275, 200], [287, 196], [298, 190], [306, 180],
  [312, 169], [315, 158], [316, 146], [317, 134], [319, 122], [322, 111],
];
const ratingsOf = one => one.stage === 5 ? (one.ratings || []).filter(r => Number.isFinite(r) && r > 0 && r <= 5) : [];

/** The id and full ordered sequence choose the hoof motif independently of paint. */
export function goldMotif(one) {
  const ratings = ratingsOf(one);
  return ratings.length ? ["rosettes", "stars", "tulips"][seedOf(one.id + ":" + ratings.join(",")) % 3] : null;
}

function inlay(one, c) {
  const ratings = ratingsOf(one);
  const count = Math.min(studs.length, ratings.length);
  const averages = Array.from({ length: count }, (_, i) => {
    const start = Math.floor(i * ratings.length / count);
    const end = Math.floor((i + 1) * ratings.length / count);
    return ratings.slice(start, end).reduce((a, b) => a + b, 0) / (end - start);
  });
  const stars = starPattern(averages, one.id, { paper: "#fff3c7", brass: "#f6ac2c", blue: c.leaf, velvet: c.saddle });
  const first = seedOf(one.id) % studs.length;
  const marks = stars.map((star, i) => ({
    k: "g", at: studs[(first + Math.floor(i * studs.length / count)) % studs.length],
    marks: [dot(c.saddle, 0, 0, 4.2), place(star.marks, 0, 0, 1.35 + averages[i] * 0.1)],
  }));
  return { k: "g", clip: SADDLE, marks };
}

function gild(one, c) {
  const star = [shape(metal, "M0-14Q2-2 11 0Q2 2 0 14Q-2 2-11 0Q-2-2 0-14Z")];
  const edging = "M190 111Q196 237 279 211Q328 197 325 148Q326 117 336 102M91 204Q147 127 183 106M85 147Q144 107 146 76M107 285L158 278M306 278L371 272";
  const marks = [
    line("#e9a433", 5, edging), line("#ffe6a1", 2, edging),
    line("#fdd477", 3.5, "M211 121Q217 216 285 187Q303 178 303 147L307 117"),
    line("#eeb54c", 6, "M108 346L151 345M312 346L370 345M116 32Q159 29 194 74M208 124Q274 126 322 107"),
    line("#fff2bd", 2.2, "M109 344L133 344M339 344L361 343M120 31Q153 33 176 54M243 121L280 116"),
    place(star, 183, 187, 0.91), place(star, 263, 144, 0.76), place(star, 337, 191, 0.8),
    ...[[144, 191, 7], [79, 106, 5], [116, 267, 4], [350, 260, 4], [173, 201, 3], [182, 211, 2.5], [196, 205, 3.5]]
      .map(([x, y, r]) => place([dot(metal, 0, 0, r)], x, y, 1)),
  ];
  const motif = goldMotif(one);
  if (motif) {
    marks.push(inlay(one, c));
    if (motif === "rosettes") marks.push(place(rosette(c), 132, 329, 0.79), place(rosette(c), 340, 324, 0.83));
    if (motif === "stars") marks.push(place(star, 131, 328, 1.1), place(star, 340, 324, 1.1));
    if (motif === "tulips") marks.push(place(tulip(c), 132, 341, 0.63), place(tulip(c), 341, 340, 0.67));
  }
  return marks;
}

/**
 * The stage override is a paint preview only. A preview can show the gold
 * edging, but the personal inlay belongs to a genuinely completed list.
 */
export function artisanHorse(one, stage = one.stage) {
  const paint = PAINTS.find(p => p.id === one.paint) || PAINTS[0];
  const [saddle, sun, porcelain, leaf, petal] = trim[paint.id];
  const c = { saddle, sun, porcelain, leaf, petal };
  const coat = stage ? paint.color : wood;
  const back = [
    shape("#35101773", FAR),
    shape("#ffd49a40", "M68 337L89 162L82 333L98 337ZM263 337L266 237L274 332L289 336ZM68 49L74 19L74 43"),
  ];
  if (stage >= 2) back.push(
    line(sun + "c2", 6, "M74 286L112 298M72 300L107 311M261 290L302 289M261 304L298 303"),
    line(porcelain + "bd", 3, "M74 293L109 305M261 297L299 296"),
  );
  const front = cut(stage);
  if (stage >= 1) front.push(...face(c));
  if (stage >= 2) front.push(...harness(c));
  if (stage >= 3) front.push(...blanket(c));
  if (stage >= 4) front.push(...kurbits(c));
  front.push(shape(satin, BODY));
  if (stage === 5) front.push(...gild(one, c));
  front.push(
    line("#ffe6ab75", 4, BODY),
    line("#fff1cf8c", 2.2, "M115 32Q144 31 165 47M319 107Q361 98 382 123M364 220L359 306M86 11L72 44L24 96"),
  );
  const marks = [
    { ...line("#431f1c", 2, FAR), fill: coat },
    { k: "g", marks: back },
    { ...line("#421316", 2.2, BODY), fill: coat },
    { k: "g", clip: BODY, marks: front },
  ];
  return { w: 420, h: 364, marks: [{ k: "g", marks }] };
}
