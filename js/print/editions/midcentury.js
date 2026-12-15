// The middle years of the Best Picture collection. Each plate fills a 240 × 360 ticket.
// Coordinates belong to the plate so copies can sit alongside one another in the album.
import { s } from "../../ui/dom.js";

const cream = "#fff0cf";
const cut = (fill, d) => s("path", { fill, d });
const line = (stroke, width, d) => s("path", { stroke, "stroke-width": width, fill: "none", d });
const disc = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
const oval = (fill, cx, cy, rx, ry) => s("ellipse", { fill, cx, cy, rx, ry });
const sheet = (ink) => cut(ink, "M0 0H240V360H0Z");
const place = (transform, ...marks) => s("g", { transform }, ...marks);
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const turn = (n, draw) => Array.from({ length: n }, (_, i) => place(`rotate(${360 * i / n})`, draw(i)));
const pair = (draw) => [draw(), place("translate(240 0) scale(-1 1)", draw())];
const shine = (x, y, size) => `M${x} ${y - size}q0 ${size} ${size * .7} ${size}q${-size * .7} 0 ${-size * .7} ${size}q0 ${-size} ${-size * .7} ${-size}q${size * .7} 0 ${size * .7} ${-size}Z`;

// Two tags in the receding surf at Oʻahu.
function eternity() {
  const sand = "#f2b768", tide = "#43aba6", deep = "#163b52", red = "#e0492f";
  const tag = (x, y, a) => place(`translate(${x} ${y}) rotate(${a})`,
    cut(deep, "M-21 8Q-21 -8 0 -8Q21 -8 21 8V62Q21 75 8 75H-8Q-21 75 -21 62Z"),
    cut(cream, "M-17 8Q-17 -5 0 -5Q17 -5 17 8V60Q17 71 6 71H-6Q-17 71 -17 60Z"),
    disc(deep, 0, 4, 5), line(tide, 2, "M-11 20H8M-11 25H2M-11 30H10M-11 35H4M-11 52H11M-11 57H3"));
  return [
    sheet(sand),
    cut(cream, "M0 0H240V90Q215 138 191 132Q181 174 132 182Q58 191 67 220Q38 202 0 265Z"),
    cut(tide, "M0 0H240V68C215 124 193 99 175 138S48 151 0 229Z"),
    cut(deep, "M0 0H240Q209 73 154 88T0 156Z"),
    line(cream, 2, "M-7 139Q42 94 88 98T199 54M30 97Q64 78 107 82M81 71Q154 75 191 47M18 181Q52 150 82 150M175 115Q207 105 210 76"),
    cut(cream, "M48 153Q64 120 122 117Q76 128 48 153M156 108Q206 90 213 61Q218 96 156 108" + shine(55, 46, 10) + shine(74, 30, 4)),
    tag(143, 215, -29), tag(135, 211, 14),
    s("path", { d: "M147 219C227 231 220 315 120 308C8 299 30 156 133 215", stroke: deep, "stroke-width": 4, fill: "none", "stroke-dasharray": "1 5", "stroke-linecap": "round" }),
    place("translate(78 188) rotate(-22)", turn(5, () => cut(red, "M0 0Q-42 -19 -21 -37Q-7 -52 13 -39Q30 -20 0 0")),
      turn(5, () => cut(deep, "M0 4L-7 -17L-2 -11L0 -28L5 -11L11 -17Z")),
      line(cream, 3, "M0 0Q4 18 29 26"), disc(sand, 29, 26, 6)),
    line(red, 1, "M26 323l18 6M41 324l6 3M182 321l19 -13M188 323l11 -8"),
  ];
}

// Rooftop pigeon coop above the dock cranes.
function waterfront() {
  const sky = "#a9cfc6", slate = "#416878", blue = "#182c41", rust = "#bf4124";
  const crane = (x, y, k) => place(`translate(${x} ${y}) scale(${k})`,
    line(blue, 3, "M0 150L15 0L33 150M9 47L23 26L12 26L24 47L6 75L26 73L9 46M21 35L88 -21L92 -12L20 46M85 -13V36"),
    cut(blue, "M-8 28H29V49H-8ZM81 33H89V39H81Z"), line(blue, 1.5, "M-7 28L16 -4L88 -19"));
  return [
    sheet(sky), disc(rust, 149, 96, 66),
    line(cream, 2, "M19 87H117M40 81H80M135 136H233M194 141H227"),
    cut(slate, "M0 170L38 161L62 181H92V152H98V181H165V154H179L201 174H240V239H0Z"),
    crane(12, 115, .83), crane(171, 110, 1.1),
    cut(blue, "M0 224H240V360H0Z"), line(sky, 2, "M0 238H114M152 239H240M175 245H230M15 250H78M96 257H165"),
    cut(rust, "M0 280L240 263V287L0 309Z"), line(cream, 1.4, "M0 284L240 267M6 312L189 296"),
    line(rust, 4, "M116 238L102 275L88 277M132 236L130 272L118 275"),
    cut(blue, "M29 258L78 188Q85 161 131 148Q126 103 154 98Q178 93 181 116L205 126L180 129Q178 140 186 167Q209 214 142 243L98 247Z"),
    cut(cream, "M32 245L76 181Q94 155 132 148Q129 102 155 101Q176 99 179 120L171 126C169 151 222 204 141 236L95 241Z"),
    cut(slate, "M48 235Q87 180 123 171Q142 164 163 176Q161 220 48 235M133 149Q155 156 174 138L178 148L145 168Z"),
    cut(blue, "M77 198L87 189L110 224L100 227ZM95 183L104 178L124 219L115 222Z"),
    disc(rust, 163, 116, 5), disc(blue, 164, 116, 2.5),
    line(cream, 2, "M39 237L76 205M128 182L142 204M133 180L148 198M144 182L152 193"),
    line(slate, 2, "M14 332L119 320M57 333L98 327M176 314L223 310"),
  ];
}

// Two cups left on the counter after the dance.
function marty() {
  const aqua = "#64aea2", red = "#ce4f38", gold = "#ffc35c", cocoa = "#392438";
  const cup = (x, y, side) => place(`translate(${x} ${y}) scale(${side} 1)`,
    oval(cocoa, 9, 32, 57, 11), oval(cream, 0, 27, 48, 11), oval(aqua, 0, 26, 41, 8),
    line(cream, 7, "M28 -5C58 -21 56 12 25 13"),
    cut(cream, "M-33 -11Q-30 30 -13 30H12Q29 30 33 -11Z"), oval(cream, 0, -11, 33, 9),
    cut(gold, "M-30 -2Q-16 6 17 3Q-10 9 -27 5ZM-26 8Q-8 14 15 10Q-10 17 -23 13Z"),
    oval(cocoa, 0, -10, 29, 6), line(gold, 1, "M-16 -11L-4 -12"));
  return [
    sheet(cocoa), disc(red, 111, 119, 83),
    cut(aqua, "M0 180L240 139V360H0Z"),
    cut(red, "M0 296L240 258V284L0 323Z"),
    cut(cocoa, "M0 311L240 273V360H0Z"),
    cut(cream, repeat(10, (i) => `M${i * 26 - 20} ${325 - i * 4.1}l13 -2v13l-13 2zm13 11l13 -2v13l-13 2z`)),
    line(cocoa, 2, "M0 292L240 254M0 188L240 147"),
    // Shared light.
    cut(gold, "M92 65L21 256Q107 280 219 224L134 65Z"),
    line(cream, 2, "M113 0V32"), disc(cream, 113, 67, 14),
    cut(cocoa, "M61 69L103 39V29H123V39L165 69Z"), line(cream, 2, "M61 68H165M74 61H154"),
    cup(166, 190, 1), cup(80, 217, -1),
    cut(cocoa, "M82 193C44 164 118 169 85 115Q70 92 111 113Q76 100 95 121C132 167 66 166 82 193M168 167Q161 152 138 145Q122 135 147 122Q116 146 168 145Z"),
    cut(red, "M113 138Q86 111 114 117Q127 103 132 117Q134 126 113 138Z"),
    line(cream, 1.7, "M14 268L63 261M179 243L224 236M31 273L71 267"),
  ];
}

// Above the meridians. The balloon's fabric panels meet under a scalloped valance.
function eightyDays() {
  const sky = "#38849b", red = "#ca392e", gold = "#f6bb4b", navy = "#163346";
  return [
    sheet(sky), disc(gold, 35, 81, 55),
    cut(cream, "M0 127Q13 119 26 121Q33 89 66 112Q87 111 91 127ZM133 195Q152 178 163 183Q191 148 211 178Q235 170 240 195ZM0 218Q14 184 38 207Q62 203 67 218Z"),
    disc(navy, 117, 408, 167), disc(sky, 117, 408, 160),
    line(cream, 1.5, "M0 325Q117 267 240 325M11 290Q117 246 229 290M117 248V360M117 248Q27 265 26 360M117 248Q76 269 73 360M117 248Q158 269 161 360M117 248Q208 265 209 360"),
    cut(navy, "M20 280L34 252L56 244L69 215L78 231L90 241L117 242L152 263L130 266L110 259L99 271L123 285L137 301L104 312L79 346L57 296L32 303ZM163 265L204 269L232 300L212 302L192 327L169 307L161 285Z"),
    place("translate(128 108) rotate(10)",
      line(navy, 2.3, "M-60 31L-12 110M60 31L12 110M-15 68L-7 105M15 68L7 105"),
      cut(red, "M-19 81C-127 -23 -57 -73 0 -73C57 -73 127 -23 19 81Z"),
      pairBalloon(),
      cut(gold, "M-74 3Q-52 20 -31 4Q0 25 31 4Q52 20 74 3L71 14Q50 31 31 15Q0 35 -31 15Q-50 31 -71 14Z"),
      cut(navy, "M-21 75H21V86H-21ZM-16 102H16L11 123H-11Z"),
      line(gold, 2, "M-20 80H20M-14 106H14M-13 111H13M-12 116H12")),
    line(cream, 1.5, "M0 154H44M41 162H77M184 47H240M216 55H230M143 223H210"),
    line(navy, 2, "M170 212q8 -2 12 6q2 -9 12 -9M197 214q4 -1 7 4q3 -6 8 -6"),
  ];
  function pairBalloon() {
    return [1, -1].map((sign) => place(`scale(${sign} 1)`,
      cut(cream, "M0 -73Q-66 -54 -14 77H-20Q-101 -37 0 -73"),
      cut(navy, "M0 -73Q-27 -54 -7 75H0Z")));
  }
}

// The train on the timber trestle, its reflection broken into strips by the river.
function kwai() {
  const mint = "#92c5a2", green = "#277666", night = "#11383c", orange = "#ee7930";
  const span = repeat(5, i => `M${i * 54 - 11} 0l18 40h18l18 -40m-36 0v40m18 -40v40`);
  return [
    sheet(mint), disc(orange, 120, 124, 91),
    cut(cream, "M0 61H106L87 66H0ZM220 81H145L166 85H240Z"),
    cut(green, "M0 68L26 78L37 103L56 101L72 140L113 153L145 153L166 133L182 128L208 95L240 86V195H0Z"),
    cut(cream, "M150 132C152 113 125 117 109 119S82 113 78 108Q51 116 43 99Q14 102 0 85Q33 94 71 92Q85 92 98 103Q117 102 128 110Q156 108 150 132"),
    cut(night, "M0 143H82V158H86V136H110V141H139L137 130H151L149 141H155V153L163 159H0Z"),
    line(mint, 5, "M0 149H12M18 149H26M31 149H39M44 149H52M57 149H65M70 149H78M92 143H99"),
    line(night, 7, "M0 163H240M0 190H240"), line(night, 2, "M0 156H240" + repeat(40, i => `M${6 * i} 156v6`)),
    place("translate(0 164)", line(night, 4, span)),
    place("translate(0 231) scale(1 -0.6)", line(green, 4, span)),
    cut(orange, "M60 233H180L157 239H90ZM79 245H171L138 253H103ZM99 259H148L122 265Z"),
    line(cream, 2, "M0 213H79M139 211H239M13 226H99M109 222H178M114 243H220M19 246H94M68 274H142M115 298H186"),
    pair(() => cut(night, "M0 108Q21 126 21 157L33 166L51 191L0 222ZM0 360V223Q35 235 70 305L37 286Q63 311 82 345Q83 320 78 299Q102 320 106 343L120 353V360Z")),
    cut(green, "M0 282L66 348L0 303ZM240 278L180 337L240 296Z"),
  ];
}

// A scalloped parasol caught in the Paris breeze.
function gigi() {
  const pink = "#f6b9a3", red = "#c6324d", plum = "#462442", peach = "#f7856d";
  return [
    sheet(pink),
    cut(cream, "M0 188Q62 171 240 140V170L0 207ZM49 231L213 197L240 207L59 238Z"),
    cut(peach, "M0 299V268H14V260H19V270L41 282L61 270L81 279V257L91 248L110 260V283H127V260L142 246L162 267V281L208 258L216 263V249H222V267L240 278V315H0Z"),
    cut(plum, "M0 292H240V360H0ZM102 293Q134 269 151 230L156 205L164 205L169 230Q186 271 218 293H190Q161 252 131 293ZM142 261H179L160 237Z"),
    cut(pink, "M151 250L160 228L169 250Z"),
    line(plum, 4, "M123 268H197M139 250H181M160 211V196"),
    line(cream, 2, "M0 308H175M35 313H185M141 322H228M153 333H201"),
    place("translate(106 69) rotate(23)",
      line(plum, 6, "M0 -31V170q0 24 17 24q16 0 16 -16"),
      cut(red, "M-95 72Q-81 -10 0 -10Q81 -10 95 72Q73 94 53 72Q24 97 0 72Q-24 97 -53 72Q-73 94 -95 72Z"),
      [1, -1].map(sign => place(`scale(${sign} 1)`,
        cut(cream, "M0 -10Q58 -4 85 70Q71 85 53 68Q47 6 0 -10"),
        line(plum, 1.3, "M0 -10Q48 5 53 72M0 -10V72"),
        cut(plum, "M0 65Q25 87 53 65Q73 84 95 65V72Q73 94 53 72Q24 97 0 72Z"),
        cut(pink, repeat(5, i => `M${7+8*i} ${55-(i-2)**2}l3 -6l3 6l-3 5Z`)))),
      disc(plum, 0, -10, 5)),
    cut(red, "M69 326Q20 314 26 299Q29 284 70 311Q105 279 106 298Q109 309 69 326M70 322L104 342L83 339L87 346L69 329L47 345L52 334L30 338Z"),
    disc(peach, 69, 318, 9),
  ];
}

// A turning bronze wheel against the stepped arches of the circus.
function benHur() {
  const clay = "#b33425", flame = "#ed672c", gold = "#ffc857", brown = "#301f28";
  return [
    sheet(clay), disc(flame, 175, 247, 179),
    cut(gold, "M0 0H240V51Q110 86 0 49Z"),
    cut(brown, repeat(9, i => `M${27*i} ${51 + i*(8-i)}v-21a12 12 0 0 1 24 0v21Z`)),
    line(cream, 4, "M0 56Q110 92 240 56M0 67Q110 102 240 67"),
    cut(brown, "M0 107L136 128L0 118ZM0 141L117 166L0 156ZM0 183L128 210L0 198ZM0 262L144 293L0 294Z"),
    place("translate(133 202) rotate(12)",
      disc(brown, 0, 0, 102), disc(gold, 0, 0, 95), disc(brown, 0, 0, 87), disc(clay, 0, 0, 81),
      turn(10, () => cut(brown, "M-11 -84L-6 -62L-9 -27L-21 -13H21L9 -27L6 -62L11 -84Z")),
      turn(10, () => cut(flame, "M-6 -80L0 -65L-4 -29L-11 -21L-5 -37Z")),
      turn(20, () => disc(clay, 0, -91, 2.5)),
      disc(gold, 0, 0, 31), disc(brown, 0, 0, 24), disc(flame, 0, 0, 15), disc(cream, -4, -4, 9)),
    cut(gold, "M0 225L113 259L39 254L151 311L91 297L204 326L240 316V360H0Z"),
    line(cream, 3, "M0 244L77 270M19 282L125 319M72 282L98 293M168 326L222 338"),
    cut(brown, "M0 286L157 341L74 324L152 360H0Z"),
  ];
}

// A key to the only lit apartment.
function apartment() {
  const night = "#132842", steel = "#4c7e94", gold = "#ffba3f", russet = "#b9522e";
  const windows = repeat(7, row => repeat(6, col => `M${col*38+12} ${row*49+21}h24v33h-24Z`));
  return [
    sheet(steel), cut(night, windows), cut(gold, "M164 70H188V103H164Z"),
    line(steel, 1.5, repeat(7, i => `M0 ${i*49+32}h240`)),
    line(night, 2, repeat(7, i => `M0 ${i*49+13}h240`)),
    cut(cream, "M166 101L174 90V81L170 84V75H181V83L177 81V90L186 101Z"),
    place("translate(92 163) rotate(-30)",
      cut(night, "M-49 5a54 54 0 1 1 69 52V184H-17V146H-30V104H-9V57Q-49 45 -49 5Z"),
      line(cream, 2.5, "M1 -27C31 -42 36 -97 1 -89Q-24 -83 -14 -55"),
      disc(russet, 0, 0, 51), disc(gold, -3, -4, 48),
      cut(gold, "M-15 37H12V167H-13V157H-35V141H-23V132H-35V115H-14Z"),
      disc(night, -3, -24, 13),
      line(cream, 3, "M-43 -4Q-39 -39 -12 -43M-11 56V108M-2 -24Q12 -25 20 -45"),
      line(russet, 4, "M-13 48H11M-13 55H11M5 62V154M-18 124H-11M-23 149H-7")),
  ];
}

// The opposite tenements become two halves of a stave.
function westSide() {
  const black = "#201c33", red = "#d53334", gold = "#ffb73c", plum = "#752041";
  const note = (x, y, r) => place(`translate(${x} ${y}) rotate(${r})`,
    oval(cream, 0, 0, 12, 8), line(cream, 4, "M10 0V-43"), cut(cream, "M8 -43Q34 -38 25 -20Q25 -32 8 -31Z"));
  return [
    sheet(red), cut(gold, "M0 252L240 89V251L0 360Z"),
    cut(plum, "M0 251V360H240V219H205V208H197V217H179V241H151V226H127V253H107V275H82V229H73V217H64V229H37V248Z"),
    cut(black, "M0 0H43V360H0ZM240 0H201V360H240Z"),
    ...[0, 1, 2].map(i => place(`translate(0 ${47+i*115})`,
      line(black, 8, "M32 0H209M65 0L145 115M91 0L171 115"),
      line(black, 3, "M43 -32H202" + repeat(10, j => `M${64+j*8} ${j*11+4}h32`)),
      cut(black, repeat(12, j => `M${47+13*j} -32h2v30h-2Z`)))),
    cut(red, repeat(4, i => `M15 ${i*89+29}h16v42h-16Zm194 19h16v42h-16Z`)),
    note(147, 109, -12), note(72, 227, 8), note(147, 336, -9),
    line(cream, 2, "M119 94L110 87M117 101H104M100 218L111 205M106 221L119 216"),
  ];
}

// The caravan casts a single long shadow.
function lawrence() {
  const blue = "#224c6c", sand = "#ffc564", orange = "#dc6427", ink = "#452630";
  const camel = (x, y, k) => place(`translate(${x} ${y}) scale(${k})`,
    cut(ink, "M0 0L-2 -29Q-6 -40 5 -42Q8 -59 20 -51L35 -42Q43 -37 46 -40Q43 -63 53 -64L66 -59L65 -55H54Q60 -27 38 -27L35 0H31L30 -25H11L16 -1H12L6 -18L4 0ZM-2 -36L-8 -16L-6 -11L-5 -18Z"),
    cut(ink, "M9 -45L15 -65H21L29 -52L43 -50L30 -48L25 -39Z"),
    disc(ink, 18, -68, 4), cut(cream, "M14 -68Q18 -77 23 -68L19 -66L14 -55L15 -66ZM0 -32L29 -30L29 -27L5 -29Z"));
  return [
    sheet(blue), disc(cream, 129, 125, 94),
    cut(sand, "M0 103Q105 149 240 123V360H0Z"),
    cut(orange, "M0 103Q109 158 131 153L71 151L125 163Q230 197 240 176V124Q120 164 0 103Z"),
    cut(cream, "M0 208Q78 204 121 184Q184 151 240 164Q145 146 0 203Z"),
    cut(orange, "M0 278Q110 227 240 219V253Q77 300 0 326Z"),
    cut(ink, "M0 321L126 230L142 227L1 346ZM0 257L65 238L73 238L0 266Z"),
    camel(53, 241, .61), camel(109, 232, .91),
    line(ink, 1.3, "M92 208Q100 213 112 205"),
    line(cream, 2, "M150 277L203 263M182 265L230 251M7 195L64 176M135 312L239 276"),
  ];
}

// A leg of roast chicken and a very full glass at the inn.
function tomJones() {
  const red = "#b63830", dark = "#47232e", honey = "#e88c30", leaf = "#53866c";
  return [
    sheet(dark),
    cut(red, "M0 0H132Q35 53 39 149L0 201ZM240 0H182Q220 35 240 127Z"),
    line(honey, 2, "M91 0Q22 56 19 116M69 0Q30 35 22 68"),
    cut(cream, "M0 225L240 193V360H0Z"),
    cut(red, repeat(5, i => `M${i*51} ${226-i*7}l-26 153h14l26 -155Z`)),
    line(red, 9, "M0 252L240 218M0 299L240 265M0 345L240 311"),
    oval(dark, 140, 248, 116, 30), oval(honey, 128, 236, 110, 31), oval(cream, 128, 234, 101, 25),
    cut(leaf, "M41 229L27 209L59 219L56 192L103 216L170 206L190 178L191 197L223 183L199 218L221 223L176 243Z"),
    place("translate(69 103) rotate(-8)",
      cut(honey, "M-32 -24H32Q37 27 4 32V87L31 100H-31L-4 87V32Q-37 27 -32 -24Z"),
      oval(cream, 0, -24, 32, 8), oval(red, 0, -24, 28, 6),
      line(cream, 3, "M-24 -7Q-24 15 -9 21")),
    place("translate(131 175) rotate(30)",
      cut(cream, "M-8 -50V-98C-27 -102 -14 -123 0 -112C20 -128 26 -100 8 -98V-50Z"),
      cut(red, "M-23 -41Q-21 -66 0 -66T23 -41C34 -12 74 -9 63 39C53 80 -58 70 -63 36Q-68 7 -23 -41Z"),
      cut(honey, "M-21 -40Q-20 -66 1 -66Q13 -65 15 -40Q18 -20 32 -9Q63 45 6 48Q-59 52 -62 27Q-62 8 -21 -40Z"),
      cut(cream, "M-50 19Q-42 -5 -27 -8ZM-34 14L-21 -6L-27 10Z")),
    ...[[149, 289], [170, 282], [187, 296], [158, 307], [178, 316], [196, 320], [181, 333]].map(([x, y]) =>
      [disc(dark, x, y, 12), disc(red, x-2, y-2, 9), disc(cream, x-4, y-5, 2)]),
    cut(leaf, "M164 288Q150 258 120 274Q141 293 164 288Q174 260 206 259Q195 280 164 288Z"),
  ];
}

// Ascot stripes and the flower seller's roses on one spectacular hat.
function fairLady() {
  const black = "#172331", pink = "#e76972", red = "#a32b4d", green = "#3f836d";
  const rose = (x, y, k) => place(`translate(${x} ${y}) scale(${k})`,
    cut(red, "M-19 -8Q-20 -29 4 -22Q24 -22 20 -7Q35 4 20 15Q12 32 -8 22Q-30 21 -22 6Q-30 -6 -19 -8"),
    cut(pink, "M-16 -13Q2 -27 14 -14Q1 -17 -4 -6ZM6 -5Q24 -21 22 3L9 12Q15 0 6 -5M-20 12Q3 21 14 13Q9 28 -20 12"),
    cut(cream, "M-11 -3Q2 -16 6 -3Q0 -7 -2 -2L7 4L-3 9Z"));
  return [
    sheet(cream),
    cut(black, repeat(8, i => `M${16+i*29} 360L${54+i*18} 216h-11L${i*29} 360Z`)),
    cut(cream, "M58 239L120 328L182 239L138 251H100Z"),
    place("translate(121 174) rotate(-13)",
      oval(black, 0, 28, 157, 45),
      cut(black, "M-67 20V-58Q-3 -84 67 -59V20Z"), line(cream, 4, "M-65 -44Q0 -66 66 -44M-65 -35Q0 -57 66 -35M-124 29Q0 94 125 29"),
      cut(green, "M-4 16Q-42 -44 -89 -29Q-73 5 -23 7Q-69 -4 -91 24Q-61 34 -4 16Z"),
      cut(black, "M21 2C116 -58 111 -147 51 -149Q98 -109 33 -89L51 -87Q20 -74 25 -42Q2 -19 21 2"),
      line(cream, 2, "M13 14Q77 -63 77 -108M41 -25L41 -56M50 -39L67 -46M64 -69L61 -92"),
      rose(-32, 1, .93), rose(22, -18, 1.18), rose(66, 4, .7), rose(1, 16, .88), rose(38, 15, .77)),
    cut(pink, "M120 277Q98 251 62 261Q57 284 73 300L120 287Q146 309 173 294L174 255Q144 255 120 277Z"),
    disc(red, 120, 282, 11),
  ];
}

// Henry's command. The quill comes to rest without a signature.
function seasons() {
  const dark = "#133b3e", light = "#658d74", gold = "#d5a24a", red = "#b63031";
  return [
    sheet(dark),
    pair(() => [
      cut(light, "M0 0H106Q35 20 34 104V360H0Z"),
      line(gold, 2, "M120 15Q43 29 44 112V360M15 143V97Q17 32 72 10"),
    ]),
    cut(cream, "M25 164L183 215L222 338L55 311Z"),
    line(gold, 2, "M40 179L172 221L202 326L66 305Z"),
    line(light, 2, "M62 202L102 214M65 211L129 229M68 220L125 236M70 229L144 249M73 238L117 250M76 247L130 260M79 257L124 267M83 285L128 292"),
    cut(gold, "M64 283Q106 194 100 162L88 172Q88 100 125 89L118 88Q139 61 168 59L158 56Q180 38 210 34L191 98L177 105L187 108Q172 136 150 139L159 142L126 157L132 160Q128 173 96 201Z"),
    cut(cream, "M90 192L84 116L95 120Q105 87 130 80L127 89Q164 38 210 34Q140 84 90 192Z"),
    line(dark, 2.5, "M65 279Q105 130 193 49M105 152L98 120M125 119L124 99M105 155L134 136M131 113L154 101"),
    cut(red, "M168 270L186 333L166 325L152 342L139 272Z"),
    place("translate(164 274) rotate(-15)",
      turn(12, () => disc(red, 0, -26, 8)), disc(red, 0, 0, 29), disc(gold, 0, 0, 25), disc(red, 0, 0, 21),
      cut(gold, "M-13 -9L-6 -3L0 -13L6 -3L13 -9L9 6H-9ZM-9 9H9V12H-9Z")),
  ];
}

// Tracks across the lenses, with an approaching light over the station.
function heat() {
  const black = "#191a2c", red = "#bf2f31", orange = "#f07133", gold = "#ffcc54";
  const signals = pair(() => [
    line(black, 3, "M31 76V186M18 90H44M16 98H46M31 92Q70 121 96 126"),
    cut(black, "M0 69L30 110V186H0ZM40 155V136H57V123H63V137H83V166Z"),
  ]);
  return [
    sheet(red), disc(orange, 120, 162, 110), disc(gold, 120, 162, 74), disc(cream, 120, 162, 44),
    signals,
    cut(black, "M0 158H240V360H0Z"),
    cut(red, "M106 166H134L210 360H30Z"),
    line(orange, 4, repeat(8, i => `M${110-i*i*1.55} ${166+i*i*4}h${20+i*i*3.1}`)),
    pair(() => [
      cut(gold, "M115 160L68 360H82L117 160Z"),
      cut(cream, "M0 160Q37 145 99 158L120 164V177Q112 173 108 188Q99 244 45 237Q18 234 10 190L0 185Z"),
      cut(black, "M19 173Q33 158 91 167C113 171 95 234 46 226Q23 223 19 173"),
      cut(orange, "M24 172Q50 159 92 171L31 195Z"),
      line(red, 3, "M50 220L84 183M66 216L88 193"),
      line(cream, 2, "M31 176L63 167M34 181L49 177"),
    ]),
    line(gold, 2, "M96 47V70M144 47V70M116 38H124M116 59H124"),
  ];
}

// Workhouse chimneys, an empty bowl and a spoon much too large.
function oliver() {
  const fog = "#85acac", blue = "#476577", dark = "#213047", copper = "#d97639";
  return [
    sheet(fog), disc(cream, 99, 106, 80),
    cut(blue, "M0 105L29 97L47 122L48 66H62V142L86 137L91 159H110V136H124L123 83H135V135L147 142V171L176 151V123H199L207 145L240 115V247H0Z"),
    line(dark, 3, "M44 64H66M44 69H66M118 82H141M120 87H141"),
    cut(cream, "M127 74Q118 58 168 46Q204 17 240 25V56Q217 48 194 56Q173 65 163 63Q134 61 127 74M52 59Q39 49 0 50V32Q43 34 52 59"),
    cut(dark, "M0 117L52 161V175L79 172V160H86V179L116 184V210H142V158L172 137L187 143V80H206V125L240 92V360H0Z"),
    cut(copper, repeat(3, i => `M${16+i*10} ${152+i*7}h5v13h-5ZM${175+i*19} 167h8v14h-8Z`)),
    oval(blue, 124, 317, 96, 13), cut(fog, "M26 231Q32 278 75 302V316H165V302Q208 278 214 231Z"),
    cut(blue, "M152 286Q174 266 176 246L214 230Q201 280 165 302H75Q120 305 152 286Z"),
    oval(cream, 120, 229, 94, 26), oval(blue, 120, 229, 86, 22), oval(dark, 119, 236, 66, 13),
    place("translate(87 251) rotate(33)",
      cut(copper, "M-8 -21L-5 -183Q-5 -207 9 -207Q24 -207 19 -183L6 -21Z"),
      line(cream, 2, "M0 -76L1 -174Q1 -199 6 -199"),
      oval(copper, 0, -19, 24, 34), oval(cream, -6, -29, 15, 19)),
    cut(fog, "M28 236Q120 272 212 236L184 270Q120 294 44 263Z"),
    line(cream, 3, "M34 250Q111 282 198 252M76 310H165"),
  ];
}

// A boot in the lights of Times Square.
function cowboy() {
  const violet = "#3b2553", pink = "#dc4f64", blue = "#5574a3", honey = "#ffa93b";
  const star = "M0 -20L6 -7L20 -6L10 4L13 18L0 11L-13 18L-10 4L-20 -6L-6 -7Z";
  return [
    sheet(violet),
    cut(blue, "M0 143H20V107H29V69H41V108H66V160H148V129H174V80H183V61H194V80H210V107H240V298H0Z"),
    line(cream, 1.5, "M35 69V31M189 61V23M31 78H39M29 85H40"),
    cut(pink, "M0 165L64 180V237L0 214ZM0 238L67 256V360H0ZM240 138L180 165V263L240 230Z"),
    line(honey, 3, "M0 173L61 186M0 201L45 217M205 165L240 151M203 174L240 160M0 249L54 265"),
    cut(violet, "M0 290L240 249V360H0Z"),
    cut(honey, "M176 70Q128 121 87 69L105 217Q96 252 54 258Q15 263 23 287Q100 302 144 272L147 289H189L196 249Q173 222 176 70Z"),
    cut(pink, "M98 94Q130 124 169 90L168 207L137 188L114 213Z"),
    place("translate(133 148) rotate(-8)", cut(cream, star)),
    line(cream, 3, "M108 116L116 203M158 110L160 189M140 210Q109 217 125 246Q114 233 93 241M128 230L168 203M33 272L69 264"),
    cut(violet, "M25 279Q82 293 127 261L144 254H195L193 263H144Q95 302 27 286ZM96 78L89 49L100 52L106 87Z"),
    line(pink, 3, "M15 307H158M63 313H217M156 331H197"),
    cut(cream, shine(74, 55, 15)+shine(135, 34, 8)+shine(219, 198, 13)+shine(60, 225, 9)),
  ];
}

// Four stars on lacquered olive, backed by the stripes of the opening scene.
function patton() {
  const red = "#ae382c", blue = "#202f40", olive = "#647043", gold = "#e0aa55";
  const star = (x, y, k) => place(`translate(${x} ${y}) scale(${k})`,
    cut(cream, "M0 -16L5 -5L17 -4L8 4L10 15L0 10L-10 15L-8 4L-17 -4L-5 -5Z"));
  return [
    sheet(red), cut(cream, repeat(6, i => `M0 ${28+i*55}q62 17 120 0t120 0v28q-62 -17 -120 0t-120 0Z`)),
    cut(blue, "M0 0H119V195H0Z"),
    ...Array.from({length:12}, (_, i) => star(25+(i%3)*35, 25+Math.floor(i/3)*33, .56)),
    line(blue, 15, "M39 205Q120 420 201 205"),
    cut(blue, "M13 229L31 205Q31 80 120 80Q209 80 209 205L227 229Q132 262 13 229Z"),
    cut(olive, "M17 224L34 203Q34 84 120 84Q205 84 205 203L223 224Q123 206 17 224Z"),
    cut(blue, "M130 87Q190 100 191 196L50 203L205 204Q209 90 130 87Z"),
    cut(gold, "M44 170Q49 96 113 92Q62 106 44 170M25 219Q120 206 215 219Q102 210 25 219"),
    ...[68, 103, 137, 172].map(x => star(x, 165, .95)),
    cut(cream, shine(75, 116, 11)+shine(87, 109, 4)),
    line(gold, 2, "M97 301Q120 320 143 301M72 272L80 282M160 282L168 272"),
    cut(blue, "M107 299H133V321H107Z"), line(gold, 2, "M112 306H128V315H112Z"),
  ];
}

// The elevated train pulls into view just before the car below it.
function connection() {
  const sky = "#72acad", ink = "#182c43", blue = "#3f6172", gold = "#ed9533";
  return [
    sheet(sky), cut(cream, "M0 221L240 55V360H0Z"),
    cut(blue, "M0 155H24V173H37V133H47V189H68V166H93V218H131V107H146V80H160V120H197V64H240V360H0Z"),
    cut(ink, "M0 221L240 82V148L0 232ZM0 263L240 224V360H0Z"),
    cut(sky, "M38 231L62 226V250L38 253ZM87 218L142 198V238L87 245ZM177 180L207 172V230L177 234Z"),
    line(ink, 9, "M35 215V255M80 197V249M159 164V257M211 139V245"),
    line(cream, 3, "M0 226L240 103M0 231L240 132M22 269L240 231M0 293L91 266M115 358L235 302"),
    cut(ink, "M0 207L117 40Q151 11 211 23L239 98L120 155L0 222Z"),
    cut(cream, "M116 47Q150 24 206 27L229 94L127 139Z"),
    cut(blue, "M124 54L154 46L161 89L131 101ZM162 44L203 36L215 70L169 87ZM131 112L219 78L224 91L135 128Z"),
    line(sky, 3, "M6 209L110 70M15 212L115 104M30 210L115 132"),
    disc(gold, 145, 115, 7), disc(gold, 211, 88, 7),
    place("translate(135 275) rotate(-10)",
      cut(ink, "M-76 -21H-61L-42 -54H46L65 -21H76V39H52V29H-52V39H-76Z"),
      cut(gold, "M-78 -16H-62L-41 -52H41L62 -16H78V25H-78Z"),
      cut(ink, "M-53 -19L-36 -47H36L53 -19ZM-72 -6H72V14H-72Z"),
      cut(blue, "M0 -45L-30 -21H-45L-15 -45Z"),
      line(cream, 2, "M-16 -1H16M-16 4H16M-16 9H16M-78 20H78"),
      ...[-61, -43, 43, 61].map(x => disc(cream, x, 4, 7))),
  ];
}

// A horse's head in the spade on the top card.
function sting() {
  const felt = "#20544c", green = "#43846a", black = "#152632", red = "#b93325", gold = "#ebac40";
  const card = () => [
    s("rect", {x:-67, y:-98, width:134, height:196, rx:9, fill:cream, stroke:black, "stroke-width":4}),
    line(gold, 1.5, "M-56 -87H56V87H-56Z"),
  ];
  const spade = "M0 -52C-18 -19 -51 -15 -51 14Q-48 47 -8 26L-17 48H17L8 26Q48 47 51 14C51 -15 18 -19 0 -52";
  const chip = (x, y) => place(`translate(${x} ${y})`,
    disc(black, 0, 3, 29), disc(red, 0, 0, 28), turn(8, () => cut(cream, "M-4 -27H4V-19H-4Z")), disc(gold, 0, 0, 17), disc(red, 0, 0, 13));
  return [
    sheet(felt),
    line(green, 2, repeat(16, i => `M${i*34-300} 0l325 361M${i*34} 0l-325 361`)),
    line(gold, 2, "M22 340V117Q22 24 120 24Q218 24 218 117V340Z"),
    place("translate(95 145) rotate(-18)", card(),
      ...[-46, 0, 46].map(y => place(`translate(-37 ${y})`, cut(red, "M0 -24L11 0L0 24L-11 0Z")))),
    place("translate(141 185) rotate(17)", card(),
      place("translate(-44 -74) scale(.21)", cut(black, spade)),
      place("translate(44 74) scale(-.21)", cut(black, spade)),
      cut(black, spade),
      cut(cream, "M-4 -27L2 -21L9 -26L8 -18Q26 -9 24 18L-4 17Q8 10 5 -1L-18 10L-25 5L-12 -13L-1 -17Z"),
      disc(black, -7, -9, 2)),
    chip(49, 238), chip(67, 281), chip(102, 309),
    cut(gold, shine(186, 59, 15)+shine(166, 46, 5)+shine(35, 72, 6)),
  ];
}

// Two generations on different shores of the same orange.
function secondGeneration() {
  const dark = "#171e2b", blue = "#39485a", rust = "#af3e29", orange = "#e87925", green = "#679067";
  return [
    sheet(dark), disc(rust, 120, 190, 111), disc(orange, 120, 186, 103),
    cut(green, "M116 86Q96 21 34 34Q51 85 116 86M123 84Q151 25 214 39Q188 85 123 84"),
    line(orange, 2, "M120 84L59 46M134 76L190 49"),
    line(blue, 7, "M120 94Q118 51 142 22"),
    cut(cream, "M45 121Q78 76 131 94Q90 91 45 121Z"),
    cut(rust, "M23 179L73 121L136 169L185 118L226 175V193H23Z"),
    cut(dark, "M0 190H41V173L57 164L75 175V190H85V156L95 139L106 156V175L125 167L148 182V158Q164 139 180 158V184L200 170L222 184L240 174V208H0Z"),
    cut(orange, "M91 166V156Q95 150 100 156V166ZM154 171V161H158V171ZM163 171V161H167V171ZM172 171V161H176V171Z"),
    line(cream, 1.5, "M0 196H240M72 201H151"),
    cut(dark, "M45 205H208V233H196V250H177V222H161V247H149V271H140V304H136V271H125V228H113V255H98V217H84V263H69V231H45Z"),
    line(orange, 2, repeat(5, i => `M${50+i*30} 212h9M${50+i*30} 217h4`)),
    line(blue, 2, "M14 271H49M24 281H62M181 290H210M56 318H182M92 325H147"),
  ];
}

// The beat of a wing disturbs the order of the ward.
function cuckoo() {
  const paper = "#b8dcd4", teal = "#52968e", dark = "#24384a", orange = "#f25a2a";
  return [
    sheet(paper),
    line(teal, 1, repeat(15, i => `M0 ${i*24}H240M${i*24} 0V360`)),
    disc(cream, 120, 134, 94),
    cut(orange, "M27 160L96 126Q67 100 56 31L77 55L75 42L107 69L107 54Q126 77 134 108Q147 49 202 19L181 61L200 54L182 84L191 79L154 125Q169 117 179 119Q196 117 200 131L219 137L196 141Q172 148 154 156Q120 166 89 144L28 174L49 155Z"),
    cut(dark, "M61 145L97 126Q115 131 123 148L96 139L71 151ZM130 124Q137 101 119 85L108 78L112 97L88 74Z"),
    disc(dark, 189, 130, 3),
    line(cream, 2, "M149 108Q160 76 182 53M156 110L173 86M98 120L83 95M179 126L185 125"),
    cut(teal, "M0 240L240 216V360H0Z"),
    line(dark, 9, "M0 243L240 219M0 259L240 235"+repeat(9, i => `M${i*30} ${245-i*3}V360`)),
    cut(dark, "M103 310L120 280L138 310Z"),
    line(cream, 3, "M0 298H61L75 284L89 314L113 234L132 334L150 271L159 298H240"),
  ];
}

// A pair of worn gloves hanging above the museum steps.
function rocky() {
  const blue = "#395a7b", night = "#192941", red = "#d9362e", wine = "#842837";
  const glove = (x, y, sign, angle) => place(`translate(${x} ${y}) rotate(${angle}) scale(${sign} 1)`,
    cut(wine, "M-27 0H25L27 39Q60 66 41 118Q23 169 -25 144Q-59 134 -47 88Q-55 60 -27 39Z"),
    cut(red, "M-26 0L22 0L24 39Q47 66 36 110Q15 160 -27 132Q-44 119 -40 97Q-23 105 -14 88Q-24 97 -38 91Q-51 59 -23 39Z"),
    cut(wine, "M-28 68Q-21 54 -15 48Q-17 76 -12 89L-23 89Q-16 68 -28 68ZM-40 99Q-21 110 -14 93Q-17 118 -40 106Z"),
    cut(cream, "M-26 0H24V11H-26ZM-25 30H25V37H-25ZM6 134Q26 114 27 98Q29 126 6 134M-34 61L-38 77L-33 81Z"),
    line(wine, 2, "M-22 15H19M-22 26H19M-4 36L-2 50"),
    line(cream, 1.7, "M-14 13L-4 28L4 13L14 28M-14 28L-4 13L4 28L14 13"));
  return [
    sheet(blue), disc(cream, 120, 132, 101),
    cut(night, "M0 192H24V168H41V151H46V164H65V202H132V182H161V125H166V112H171V125H177V153H195V143H206V164H240V360H0Z"),
    line(cream, 3, repeat(8, i => `M${63-i*10} ${245+i*14}H${177+i*10}`)),
    line(blue, 3, "M14 204H35M17 210H39M196 217H229M208 224H232"),
    line(night, 3, "M80 70L113 0L166 89M91 73L125 0L157 96"),
    glove(82, 67, 1, 11), glove(159, 92, -1, -9),
  ];
}

// A well-worn tie, round glasses and autumn in the park.
function annie() {
  const black = "#292832", ochre = "#eba534", brown = "#8c4733", olive = "#838149";
  const leaf = (x, y, a, k, ink) => place(`translate(${x} ${y}) rotate(${a}) scale(${k})`,
    cut(ink, "M0 3L-19 5L-16 -1L-29 -14L-16 -13L-14 -24L-7 -13L-10 -27L-5 -24L0 -38L5 -24L10 -27L7 -13L14 -24L16 -13L29 -14L16 -1L19 5Z"),
    line(black, 1.2, "M0 17V-25M0 -1L19 -10M0 -1L-19 -10"));
  return [
    sheet(cream),
    place("translate(108 44) rotate(12)",
      cut(black, "M-15 28L-33 239L0 279L35 239L12 28Z"),
      cut(ochre, repeat(10, i => `M-11 ${42+i*21}h5v5h-5Zm17 0h5v5h-5Zm-9 10h5v5h-5Z`)),
      cut(brown, "M-35 0L-17 38H20L35 0Z"),
      line(ochre, 2, "M-28 8H27M-19 26H22"),
      line(olive, 3, "M-76 -33L-54 79L-21 51M75 -44L55 80L22 51")),
    place("translate(125 165) rotate(-11)",
      pairLens(),
      line(black, 7, "M-12 -10Q0 -22 12 -10")),
    leaf(170, 291, 35, 1.2, brown), leaf(213, 246, 60, .68, ochre), leaf(42, 72, -32, .8, olive), leaf(34, 262, -61, .69, ochre),
  ];
  function pairLens() {
    return [-1, 1].map(k => place(`scale(${k} 1)`,
      disc(black, 50, 0, 42), disc(cream, 50, 0, 36),
      line(ochre, 3, "M31 13L58 -16M44 13L62 -6"), line(black, 10, "M87 -14H101")));
  }
}

// A single stag on the ridge, the mill still burning down in the valley.
function deerHunter() {
  const sky = "#83adb3", blue = "#426577", dark = "#182e38", fire = "#e66c31";
  const pine = (x, y, k) => place(`translate(${x} ${y}) scale(${k})`,
    cut(dark, "M0 0L-12 31L-5 29L-21 56L-10 54L-28 82H28L10 54L21 56L5 29L12 31Z"));
  return [
    sheet(sky), disc(cream, 125, 117, 92),
    cut(blue, "M0 115L40 151L62 138L110 172L181 133L191 138L221 94L240 115V360H0Z"),
    cut(cream, "M202 123L221 94L235 118L218 109ZM14 126L43 151L39 153Z"),
    cut(dark, "M0 211Q82 188 152 202Q218 217 240 182V360H0Z"),
    pine(17, 111, 1.25), pine(42, 146, .78), pine(219, 105, 1.43), pine(193, 152, .75),
    cut(dark, "M82 202L88 164L79 146L68 133L85 137Q90 128 121 130Q147 130 147 97L137 86L152 88L160 85L172 95L187 101L185 107L166 106L155 139L141 159L149 205H143L126 160H98L91 201ZM93 148L117 199H110L87 161ZM119 153L127 204H132L130 153Z"),
    line(dark, 4, "M158 92L153 62L133 38M154 71L178 50L176 27M154 72L126 71L98 46M124 70L116 41M137 71L132 57M179 49L191 36M150 58L152 31"),
    disc(cream, 164, 96, 1.4),
    cut(fire, "M0 289Q77 238 240 280V323H0Z"),
    cut(dark, "M0 296H44V268L83 288V253H92V287H106V243H115V289L151 268V289L183 274V291H240V330H0Z"),
    line(fire, 3, "M16 315H220M44 321H76M129 327H179M59 339H122"+repeat(12, i => `M${48+i*12} 300h6`)),
    cut(sky, "M86 248Q104 232 152 237L129 232Q85 231 86 248M110 239Q119 220 186 228Q121 214 110 239"),
  ];
}

export const midcentury = {
  "1953-from-here-to-eternity": eternity,
  "1954-on-the-waterfront": waterfront,
  "1955-marty": marty,
  "1956-around-the-world-in-80-days": eightyDays,
  "1957-the-bridge-on-the-river-kwai": kwai,
  "1958-gigi": gigi,
  "1959-ben-hur": benHur,
  "1960-the-apartment": apartment,
  "1961-west-side-story": westSide,
  "1962-lawrence-of-arabia": lawrence,
  "1963-tom-jones": tomJones,
  "1964-my-fair-lady": fairLady,
  "1966-a-man-for-all-seasons": seasons,
  "1967-in-the-heat-of-the-night": heat,
  "1968-oliver": oliver,
  "1969-midnight-cowboy": cowboy,
  "1970-patton": patton,
  "1971-the-french-connection": connection,
  "1973-the-sting": sting,
  "1974-the-godfather-part-ii": secondGeneration,
  "1975-one-flew-over-the-cuckoo-s-nest": cuckoo,
  "1976-rocky": rocky,
  "1977-annie-hall": annie,
  "1978-the-deer-hunter": deerHunter,
};
