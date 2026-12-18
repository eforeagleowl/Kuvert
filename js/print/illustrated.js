import { s } from "../ui/dom.js";
import { seedOf, sequence } from "../ui/engraving.js";
import { KEYS } from "../compat/keys.js";
import { casablanca, grandBudapest, parasite, titanic } from "./editions/architecture.js";
import { colorPurple, forrestGump, laLaLand, soundOfMusic } from "./editions/landscapes.js";
import { godfather, oppenheimer, pulpFiction, silence } from "./editions/symbols.js";
import { early } from "./editions/early.js";
import { midcentury } from "./editions/midcentury.js";
import { modern } from "./editions/modern.js";
import { recent } from "./editions/recent.js";
import { nominees } from "./editions/nominees.js";
import { selections } from "./editions/selections.js";
import { classics } from "./editions/classics.js";
import { marquee } from "./editions/marquee.js";
import { envelopes } from "./editions/envelopes.js";

// These prints belong to one film across all lists and translations. Match the
// canonical ID only: the broad subject rules below also match sequels and remakes.
const prints = new Map([
  ...Object.entries(early),
  ...Object.entries(midcentury),
  ...Object.entries(modern),
  ...Object.entries(recent),
  ...Object.entries(nominees),
  ...Object.entries(selections),
  ...Object.entries(classics),
  ...Object.entries(marquee),
  ...Object.entries(envelopes),
  ["1942-casablanca", casablanca],
  ["1965-the-sound-of-music", soundOfMusic],
  ["1972-the-godfather", godfather],
  ["1985-the-color-purple", colorPurple],
  ["1991-the-silence-of-the-lambs", silence],
  ["1994-forrest-gump", forrestGump],
  ["1994-pulp-fiction", pulpFiction],
  ["1997-titanic", titanic],
  ["2014-the-grand-budapest-hotel", grandBudapest],
  ["2016-la-la-land", laLaLand],
  ["2019-parasite", parasite],
  ["2023-oppenheimer", oppenheimer],
]);

export const hasPrint = (film) => prints.has(film.id);

// The illustrated edition. Each film gets the same little print on every list, in either language.
// Every film in the main collection and curated envelopes has its own block. Other titles get a subject and inks
// from the film id. No fonts, poster request, shared SVG ids or outside references.
let temporary;
export function isIllustrated() {
  if (temporary != null) return temporary;
  try {
    return globalThis.localStorage?.getItem(KEYS.illustrated) === "1";
  } catch {
    return false;
  }
}
export function setIllustrated(on) {
  if (on === isIllustrated()) return;
  try {
    if (on) localStorage.setItem(KEYS.illustrated, "1");
    else localStorage.removeItem(KEYS.illustrated);
    temporary = undefined;
  } catch {
    temporary = on;
  }
  window.dispatchEvent(new Event("kuvert:illustrated"));
}

const paper = "#fff0cf", navy = "#102c43", gold = "#ffcf78", red = "#d64b34";

// A standalone copy for room lighting and the canvas that prints a shared picture.
export function printImage(svg) {
  const copy = svg.cloneNode(true);
  copy.setAttribute("width", "720");
  copy.setAttribute("height", "1080");
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  return img.decode().then(() => img);
}
const path = (fill, d) => s("path", { fill, d });
const line = (stroke, width, d, opacity) => s("path", { d, fill: "none", stroke, "stroke-width": width, opacity });
const disc = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
const ground = (fill) => s("rect", { fill, width: 240, height: 360 });
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const mirror = (draw) => [draw(), s("g", { transform: "translate(240 0) scale(-1 1)" }, draw())];
const star = (x, y, r) => `M${x} ${y - r}l${r / 5} ${r * .8} ${r * .65} ${r / 5} -${r * .65} ${r / 5} -${r / 5} ${r * .8} -${r / 5} -${r * .8} -${r * .65} -${r / 5} ${r * .65} -${r / 5}Z`;
const stars = (pick, n = 14) => path(paper, repeat(n, () => star(pick(12, 228), pick(10, 145), pick(2, 5))));

function skyline(pick, ink, y, rise) {
  let blocks = "", windows = "";
  for (let x = -5; x < 240; ) {
    const w = pick(11, 32), top = y - pick(2, rise);
    blocks += `M${x} ${y}V${top}h${w}V${y}Z`;
    for (let a = x + 3; a < x + w - 3; a += 6)
      for (let b = top + 4; b < y - 5; b += 8) if (pick(0, 5) === 1) windows += `M${a} ${b}h3v4h-3Z`;
    x += w;
  }
  return [path(ink, blocks + `M0 ${y - 1}h240V360H0Z`), path(gold, windows)];
}

// A late flight over the roofs. The tower and the propeller plane are silhouettes cut from one ink.
function flight(pick) {
  return [
    ground("#edb964"),
    disc(red, 149, 125, 75),
    line("#ffe0a0", 2, "M0 48h83M7 55h44M193 80h47M173 84h28M0 144h99M158 186h82M177 192h43M56 124h39"),
    s("g", { transform: "translate(137 121) rotate(-17)" },
      path(navy, "M-78 1L-89 -14L-79 -15L-63 -6L-12 -7L-39 -52L-27 -52L17 -8L58 -7Q74 -6 83 0Q76 6 58 7L17 8L-27 52H-39L-12 7L-63 6L-79 15L-89 14Z"),
      path(navy, "M-19 -27h18v6h-18zM-19 21h18v6h-18z"),
      line("#efbe6b", 1.4, "M18 -4h41M-48 -3h30"),
    ),
    skyline(pick, "#56706a", 269, 49),
    path(navy, "M0 269H22C22 247 30 238 46 233V227H53V233Q76 239 76 269H85V200H82V193H87V184Q88 176 93 175V163H95V175Q102 177 102 185V193H106V200H103V269H240V360H0Z"),
    path(gold, repeat(5, (i) => `M89 ${206 + i * 12}h3v6h-3zM96 ${206 + i * 12}h3v6h-3z`)),
    skyline(pick, "#173a4a", 310, 42),
    skyline(pick, "#0b2134", 354, 33),
    line(gold, 1, "M83 195h22M84 198h21M93 182v7M34 244q4 -6 11 -7"),
  ];
}

function rose() {
  return [
    ground("#17212a"),
    path("#4f8574", "M139 360Q144 257 104 168L114 168Q143 230 140 258Q148 215 220 211Q208 268 142 267Q150 312 148 360ZM134 289Q63 313 28 238Q113 231 134 289Z"),
    path("#215553", "M135 290Q74 266 28 238Q61 303 135 290M142 267Q172 235 220 211Q204 266 142 267"),
    line("#aec699", 2, "M138 292L43 244M96 273l-9 -21M80 265l-8 -15M104 277l-22 5M141 265l64 -46M163 249l5 -14M173 242l17 1"),
    path("#942636", "M48 137Q19 86 66 79Q65 48 108 49Q149 25 169 67Q203 55 200 95Q225 109 193 153Q192 195 154 187Q85 239 48 170Q15 176 22 124Z"),
    path(red, "M100 161Q58 144 50 95Q57 69 78 73Q91 45 117 56Q144 37 159 72Q200 63 193 88Q138 99 136 143Q177 123 204 95Q207 170 146 176Q98 225 45 165Q67 178 100 161Z"),
    path("#7f2634", "M69 100Q65 68 104 74Q147 46 163 87Q135 91 122 134Q108 101 69 100M31 114Q72 99 119 144Q130 161 112 179Q99 148 31 114Z"),
    path("#f67a52", "M70 90Q78 69 99 78Q121 64 146 80Q120 75 120 95Q104 82 93 89Q86 100 113 109Q85 95 70 90ZM44 127Q92 146 101 165Q61 155 44 127ZM143 154Q180 140 190 117Q184 154 143 154"),
    line(gold, 2, "M71 81Q77 67 98 69M131 58Q146 51 159 68M106 120Q84 103 54 105M133 122Q145 91 184 83M70 184Q94 194 114 181"),
    line("#72303c", 2, "M152 163l25 -13M165 162l15 -10M48 138l20 14M48 144l14 10"),
  ];
}

function sea(pick) {
  return [
    ground("#8fc8c2"),
    disc(paper, 164, 86, 49),
    line(navy, 2, "M23 48q8 -4 14 4q4 -10 13 -10M63 68q7 -5 12 2q2 -7 11 -10"),
    path(navy, "M0 152Q65 143 125 149T240 149V360H0Z"),
    path("#24748a", "M0 152Q76 147 119 151T240 149V192Q179 242 0 192Z"),
    path("#43a4ae", "M0 149Q40 144 80 150T162 150T240 149V173Q131 201 0 172Z"),
    line(paper, 1.6, "M0 152h44M8 159h38M144 154h96M154 160h33M66 153h55M61 165h21M132 173h45"),
    path(navy, "M36 134L139 135L117 147H54ZM90 43h3v94h-3Z"),
    path(paper, "M86 51L35 129H87Q75 93 86 51ZM97 61Q127 98 133 128H97Z"),
    path(red, "M87 51L87 65L61 52ZM97 89Q110 93 119 97L122 104L97 99Z"),
    line("#52999b", 1, "M0 201h46M79 176h40M153 190h75M6 217h21M139 182h-15"),
    path("#061627", "M-12 314Q39 278 103 266Q140 218 172 216Q143 247 150 265Q205 268 257 303L263 339Q181 310 120 320Q101 339 61 344L85 319Q36 325 -12 314Z"),
    line("#40869a", 2, "M25 299Q66 273 104 269Q138 228 159 223M36 299L70 284M152 269Q186 272 214 286"),
    path("#a7dbd8", repeat(23, () => `M${pick(10, 235)} ${pick(180, 253)}h${pick(2, 7)}v1h-5Z`)),
  ];
}

function liner(pick) {
  return [
    ground("#233d5d"), stars(pick, 26),
    disc(gold, 66, 100, 43),
    path("#4d7987", "M0 219L48 208L118 211L176 200L240 206V360H0Z"),
    path("#123048", "M0 239H240V360H0Z"),
    line("#6cb1af", 2, repeat(40, () => `M${pick(0, 235)} ${pick(236, 360)}h${pick(5, 33)}`)),
    line(gold, 2, repeat(22, () => `M${pick(42, 83)} ${pick(254, 360)}h${pick(3, 19)}`)),
    line("#b4d5c9", 1.4, "M0 212L35 134L110 182L181 99L234 186M35 214V119M181 192V89"),
    path("#122234", "M-2 207L198 183L198 173L234 168L210 220L22 243Z"),
    path(red, "M19 237L213 212L207 223L27 245Z"),
    path(paper, "M28 202L28 194L52 190V183L152 170V164L174 162V178L192 176V185Z"),
    path(red, repeat(4, (i) => `M${49 + i * 29} ${151 - i * 4}l14 -2 6 32 -14 2Z`)),
    path("#122234", repeat(4, (i) => `M${49 + i * 29} ${151 - i * 4}l14 -2 2 10 -14 2Z`)),
    path("#34526b", repeat(16, (i) => `M${54 + i * 7} ${190 - i}h4v4h-4Z`)),
    path(gold, repeat(23, (i) => `M${24 + i * 8} ${213 - i}h4v4h-4Z`)),
    line(paper, 2, "M0 242h115M100 232l116 -11M194 226l46 -3M161 244h47M9 250h57"),
    path(paper, star(149, 56, 11) + star(199, 119, 5)),
  ];
}

function lamp(pick) {
  return [
    ground("#343a70"), stars(pick, 18),
    path("#94618c", "M0 194Q124 124 240 145V360H0Z"),
    path("#e68773", "M0 196Q143 156 240 199V360H0Z"),
    disc(gold, 172, 211, 36),
    path("#56516d", "M0 222L50 198L95 224L122 208L159 224L240 189V360H0Z"),
    skyline(pick, navy, 269, 36),
    path("#131f39", "M0 268L240 304V360H0Z"),
    disc("#b18b69", 94, 96, 48), disc("#eda65d", 94, 96, 36),
    path(navy, "M64 75L87 59L92 47H96L101 59L124 75V80H119L109 123H99L98 243L105 271L111 281V291H77V281L83 271L90 243L89 123H79L69 80H64Z"),
    path(paper, "M74 81H90V117H82ZM95 81H114L105 117H95Z"),
    line(gold, 2, "M97 124v120M80 121h27M64 77h60M81 282h25M86 275h17"),
    path(gold, star(188, 56, 12) + star(33, 123, 8) + star(152, 92, 6)),
    line("#ad745f", 1.6, "M97 294l-38 66M106 294l20 66M118 294l91 66M17 305l38 6M8 313l53 9M124 320l80 14"),
  ];
}

function steps() {
  return [
    ground("#a5cbb8"),
    disc(paper, 157, 69, 38),
    path("#607961", "M70 193Q65 70 116 124Q144 86 172 137Q192 54 239 92V205Z"),
    path(navy, "M0 0H240V29H37V108H93V117H37V360H0Z"),
    path("#f0dfaf", "M0 28H37V105H0ZM37 29H240V40H37Z"),
    path("#366a67", "M117 40H129V166H117Z"),
    path(navy, "M39 107H90V89H240V94H94V158H90V112H39ZM207 48H214V170H207Z"),
    path("#ebd4a2", "M94 94H240V101H94ZM0 159H240V197H0Z"),
    path("#37635c", "M0 159H240V172H0Z"),
    path("#111f2b", "M0 173H240V360H0Z"),
    path("#cee3c9", "M0 173H218L0 300Z"),
    path("#52796b", "M0 189H217V173H240V360H216V215L0 342Z"),
    path("#152a32", "M0 173H214V183H0ZM0 191H184V201H0ZM0 209H154V219H0ZM0 227H124V237H0ZM0 245H94V255H0ZM0 263H64V273H0ZM0 281H34V291H0Z"),
    line(paper, 2, "M0 184H206M0 202H175M0 220H143M0 238H113M0 256H82M0 274H52M0 292H20"),
    line(navy, 4, "M0 273L214 146V178M24 257v30M80 224v30M140 190v30"),
    path("#10212a", "M0 302L240 159V360H0Z"),
    path("#294545", "M84 360V303L190 239V360Z"),
    path(gold, "M145 359V293H166V359Z"),
    path("#d97d53", "M145 293L157 303V360H145ZM166 359L207 360L155 343H146Z"),
  ];
}

function moth() {
  return [
    ground("#263143"),
    disc("#ba5234", 120, 162, 89),
    disc("#ef9d52", 120, 162, 80),
    mirror(() => [
      path("#151d2a", "M112 154Q51 53 10 69Q-6 137 49 185Q35 231 65 260Q88 278 113 209Z"),
      path("#ce6634", "M113 179Q68 162 52 194Q42 230 75 252Q98 261 112 194Z"),
      path("#f6bb68", "M106 162Q67 106 22 91Q33 143 61 164L84 155L99 173ZM20 74Q54 71 93 126Q51 85 22 84Z"),
      path("#633333", "M107 167Q75 138 41 121L77 150ZM82 219L56 204Q69 197 82 219Z"),
      disc(navy, 81, 207, 17), disc(gold, 81, 207, 11), disc(navy, 84, 204, 8),
      disc(paper, 86, 203, 3), disc("#af492e", 49, 121, 8), disc(navy, 48, 119, 5),
      line(paper, 2, "M15 99Q15 131 43 161M28 125l-7 -6M31 134l-6 -3M38 146l-6 -2M59 216q6 22 23 24M93 235l8 -13"),
      line(gold, 2, "M116 147Q111 111 75 86M112 139Q112 114 98 103"),
      path(gold, star(47, 295, 9) + star(84, 311, 5) + star(72, 46, 7)),
    ]),
    path("#1a202d", "M113 146Q120 133 127 146Q142 180 122 244H118Q98 182 113 146"),
    path(paper, "M108 170Q107 151 120 151Q136 153 132 171L127 174V180H113V174ZM110 189H130L129 194H111ZM112 203H128L127 208H113ZM115 217H125L124 222H116Z"),
    disc("#261c2c", 115, 164, 4), disc("#261c2c", 125, 164, 4),
    path(gold, star(120, 37, 14) + star(120, 290, 15)),
  ];
}

function chess() {
  const x = (i, n) => Math.round(120 + (i - 4) * (20 + n * 5)),
    y = (n) => 232 + 8 * n + 2 * n * n;
  return [
    ground("#b7bbb1"), disc(paper, 123, 126, 83),
    path("#556674", "M0 177L29 169L72 193L113 168L138 187L211 141L240 150V252H0Z"),
    path("#233749", "M0 221L37 196L52 213L127 222L177 205L215 201L240 189V360H0Z"),
    line(paper, 1.5, "M0 215h48M84 214h35M156 201h39M73 205h47M180 191h55"),
    path("#ece3cb", repeat(7, (n) => repeat(16, (j) => {
      const i = j - 4;
      return (i + n) % 2 ? `M${x(i, n)} ${y(n)}H${x(i + 1, n)}L${x(i + 1, n + 1)} ${y(n + 1)}H${x(i, n + 1)}Z` : "";
    }))),
    path("#101e2a", "M67 249V238L78 228Q93 183 82 166H76V159H81L66 113L97 121V103H85V91H97V77H108V91H120V103H108V121L139 113L124 159H129V166H123Q113 183 128 228L139 238V249Z"),
    line(paper, 2, "M80 162h45M75 239h56M83 229h41M91 173Q96 190 86 218"),
    path(paper, "M141 285V277L149 269Q166 227 153 219L151 212H179L177 219Q166 229 181 269L189 277V285Z"),
    disc(paper, 165, 196, 17),
    line(navy, 2, "M154 214h21M149 275h32M179 266l-5 -3"),
  ];
}

// Inks from light to dark: sky, sun, distance, middle ground, shadow.
const inks = [
  ["#f6c46a", "#e05131", "#d28b54", "#a54e39", "#292b3b"],
  ["#d8dec1", "#e65234", "#6e9d93", "#376471", "#1b3444"],
  ["#fcdaa9", "#e37b57", "#aa8393", "#634e70", "#2c2c49"],
  ["#a8c7bf", "#fff0c2", "#548b91", "#345c6f", "#152d46"],
  ["#e9956d", "#ffe094", "#b75954", "#634050", "#2a253b"],
  ["#e6da97", "#d95337", "#859361", "#386555", "#173c3f"],
];
function peaks(pick, [sky, sun, ridge, forest, dark], ring) {
  const trees = repeat(21, (i) => {
    const x = i * 12, y = pick(201, 236) + Math.round(52 * Math.sin(i * Math.PI / 20));
    return `M${x} ${y}l-6 28h3l-9 23h5l-13 24h16v45h7v-45h15l-12 -24h5l-9 -23h4Z`;
  });
  return [
    ground(sky), disc(sun, ring ? 120 : pick(59, 180), 111, 62),
    ring && disc(sky, 120, 111, 55),
    line(paper, 2, "M0 69h52M12 64h23M172 118h68M193 113h47M8 144h61"),
    path(ridge, "M0 115L33 157L58 134L106 196L174 119L200 147L229 101L240 110V360H0Z"),
    path(forest, "M0 205L42 163L54 169L118 78L156 157L170 146L205 195L240 169V360H0Z"),
    path(paper, "M64 155L118 78L153 152L124 123L138 164L107 119L81 148L102 115ZM171 146L193 181L167 161L155 165Z"),
    path(dark, "M120 88L166 186L141 171L181 205L148 195L176 220L122 201L140 225L105 192L115 170L98 177L109 146L124 168L116 140L145 181L132 133L151 155Z"),
    path(ridge, "M0 207Q83 224 115 250Q159 207 240 196V360H0Z"),
    path(forest, "M0 227L116 272L240 213V360H0Z"),
    path(dark, trees),
    path(dark, "M0 274L118 314L240 266V360H0Z"),
    path(gold, "M113 360Q158 332 110 317Q93 312 129 298Q116 307 129 313Q187 335 145 360Z"),
  ];
}

function orbit(pick, [,sun, ridge, middle, dark]) {
  const r = pick(55, 80);
  return [
    ground(dark), stars(pick, 31),
    disc(sun, 121, 145, r),
    s("g", { transform: "translate(121 145) rotate(-26)" },
      path(middle, `M${-r} 0H${r}A${r} ${r} 0 0 1 ${-r} 0Z`),
      line(paper, 5, "M-51 -24C-199 -14 -196 19 0 19S204 -18 60 -23"),
      line(gold, 1, "M-68 -27C-211 -18 -173 28 0 28S216 -15 68 -27"),
    ),
    disc(paper, 55, 65, 13),
    path(ridge, "M0 318Q137 217 240 259V360H0Z"),
    path(middle, "M0 340Q119 251 240 271V360H0Z"),
    path(dark, "M22 360Q138 284 240 297V360H22Z"),
    path(paper, star(190, 44, 12) + star(94, 245, 6)),
  ];
}

function road(pick, [sky, sun, ridge, fields, dark]) {
  const x = pick(78, 155), horizon = pick(180, 228);
  return [
    ground(sky), disc(sun, x, horizon - 24, 67),
    line(paper, 2, "M0 68h77M26 73h16M135 91h105M167 96h26M0 120h44"),
    path(ridge, `M0 130L41 139L53 179L93 186L133 191L156 180L192 175L210 146L240 141V${horizon}H0Z`),
    path(fields, `M0 ${horizon}H240V360H0Z`),
    path(dark, `M${x - 3} ${horizon}L-21 360H245L${x + 3} ${horizon}Z`),
    line(paper, 2, `M${x} ${horizon}L216 360M${x} ${horizon}L5 360`),
    line(gold, 3, `M${x} ${horizon}l${(110 - x) / 4} ${(360 - horizon) / 4}M${(110 + x) / 2} ${(360 + horizon) / 2}L110 360`),
    line(dark, 6, "M43 93v177M19 117h50M34 156h18"),
    line(dark, 2, `M0 88Q17 116 35 118Q48 181 76 ${horizon - 32}L${x} ${horizon}M76 ${horizon - 50}v75m-9 -65h18`),
  ];
}

function city(pick, [sky, sun, ridge, streets, dark]) {
  const x = pick(64, 176), y = pick(85, 123);
  return [
    ground(sky), disc(sun, x, y, pick(45, 68)),
    line(paper, 2, "M178 93h62M168 98h33M0 50h61M18 54h50"),
    skyline(pick, ridge, 239, 106), skyline(pick, streets, 270, 115),
    path(dark, "M0 267H240V360H0Z"),
    path(streets, "M0 281H240V360H0Z"),
    line(gold, 2, repeat(26, () => `M${pick(1, 239)} ${pick(284, 358)}h${pick(3, 31)}`)),
    path(dark, "M39 270V142H46V125H53V117H59V78H62V117H68V125H74V142H81V270Z"),
    line(gold, 2, "M49 153v79M55 134v94M61 128v93M67 134v99M73 153v74"),
    path(dark, "M0 340L240 306V360H0Z"),
  ];
}

// Canonical ids survive a change of title. A film someone brought in may have a different id, so also
// match its original title. Keep the more literal blocks (a particular plane, fin, rose…) for these.
const subjects = [
  [/casablanca|^wings$|the-aviator|catch-me-if-you-can|^airport$|top-gun|the-english-patient|the-right-stuff|hell-s-angels/, "flight"],
  [/godfather|american-beauty|beauty-and-the-beast|the-rose|phantom-thread|flower-moon|cries-and-whispers|shakespeare-in-love|scent-of-a-woman|the-color-purple|^love-story$/, "rose"],
  [/^jaws$/, "sea"],
  [/titanic|^a-night-to-remember$|^the-poseidon-adventure$|^ship-of-fools$|^the-last-voyage$|^triangle-of-sadness$/, "liner"],
  [/la-la-land|in-paris|the-artist|midnight-in-paris|my-fair-lady|^gigi$|streetcar|^singin-in-the-rain$|moonlight|sunset-boulevard|^anora$|^cabaret$|^moulin-rouge$/, "lamp"],
  [/parasite|^inception$|the-apartment|the-brutalist|the-grand-budapest-hotel|rear-window|^the-shining$|^grand-hotel$/, "steps"],
  [/silence-of-the-lambs|black-swan|^get-out$|^the-substance$|^nightmare-alley$|^the-sixth-sense$|^the-exorcist$/, "moth"],
  [/seventh-seal|beautiful-mind|the-imitation-game|^hamlet$|king-s-speech|^the-king-and-i$|^the-sting$|^the-verdict$/, "chess"],
  [/lord-of-the-rings|mountain|^the-sound-of-music$|^the-revenant$|^the-deer-hunter$|^the-gold-rush$|everest|^the-last-emperor$/, "peaks"],
  [/^star-wars|^gravity$|^arrival$|^apollo-13$|^the-martian$|^interstellar$|space-odyssey|extra-terrestrial|^avatar$|^district-9$|everything-everywhere/, "orbit"],
  [/^dune|^1917$|lawrence-of-arabia|^no-country-for-old-men$|^nomadland$|^fargo$|^the-searchers$|^f1$|^rain-man$|ford-v-ferrari|^mad-max|^easy-rider$|^green-book$/, "road"],
  [/taxi-driver|^chicago$|^the-dark-knight$|^annie-hall$|^manhattan$|^goodfellas$|new-york|^west-side-story$|translation|^the-french-connection$|^joker$/, "city"],
];
const blocks = { flight, rose, sea, liner, lamp, steps, moth, chess, peaks, orbit, road, city };
const backgrounds = ["road", "peaks", "city"];
export function illustratedFilm(film) {
  const id = film.id || `${film.y}-${film.orig || film.t}`;
  const print = prints.get(id);
  const next = sequence(seedOf(id));
  const pick = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const slug = (name) => name.toLowerCase().replace(/^\d{4}-/, "").replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  const title = slug(film.orig || film.t || "");
  const name = slug(id);
  const key = print ? id : subjects.find(([re]) => re.test(name) || re.test(title))?.[1] || backgrounds[pick(0, backgrounds.length - 1)];
  const palette = inks[pick(0, inks.length - 1)];
  // The paper shows through in a different place on every impression.
  const grain = repeat(175, () => `M${pick(2, 236)} ${pick(1, 358)}l${pick(1, 4)} -1`);
  return s(
    "svg",
    { class: "illustrated-film", "aria-hidden": "true", focusable: "false", width: "100%", height: "100%", viewBox: "0 0 240 360", preserveAspectRatio: "xMidYMid slice", "data-block": key },
    print ? print() : blocks[key](pick, palette, film.tri === "lotr" || name.includes("lord-of-the-rings")),
    line(paper, 1.5, grain, .27),
    line(paper, 1.4, "M7 7H233V353H7Z", .64),
  );
}
