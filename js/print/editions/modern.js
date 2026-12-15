// Winners from 1979–2005, alongside the three earlier illustrated tickets.
// A small printing press for these plates. The outer keyline and grain are
// struck on the finished design by illustratedFilm.
import { s } from "../../ui/dom.js";

const stock = "#fff1ce";
const cut = (fill, d) => s("path", { fill, d });
const line = (stroke, width, d, dash) => s("path", { d, stroke, "stroke-width": width, "stroke-dasharray": dash, fill: "none" });
const disc = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
const oval = (fill, cx, cy, rx, ry) => s("ellipse", { fill, cx, cy, rx, ry });
const box = (fill, x, y, width, height, rx) => s("rect", { fill, x, y, width, height, rx });
const sheet = (ink) => box(ink, 0, 0, 240, 360);
const at = (transform, ...marks) => s("g", { transform }, ...marks);
const each = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const strokes = (n, make) => each(n, make).join("");
const mirror = (make) => [make(), at("translate(240 0) scale(-1 1)", make())];
const flare = (fill, x, y, r) => at(`translate(${x} ${y}) scale(${r / 10})`,
  cut(fill, "M0 -14Q2 -2 10 0Q2 2 0 14Q-2 2 -10 0Q-2 -2 0 -14Z"));

export const modern = {
  // French toast for two. The same breakfast, in two sizes.
  "1979-kramer-vs-kramer": () => {
    const red = "#ba4131", pink = "#eb9480", blue = "#244366", toast = "#e79b36", brown = "#773622";
    const plate = (x, y, scale, angle) => at(`translate(${x} ${y}) scale(${scale})`,
      disc(brown, 5, 7, 74), disc(stock, 0, 0, 74), disc(blue, 0, 0, 68), disc(stock, 0, 0, 64),
      at(`rotate(${angle})`,
        cut(brown, "M-38 -18Q-53 -35 -32 -45Q1 -55 32 -45Q53 -35 38 -18L37 35Q37 43 29 43H-29Q-37 43 -37 35Z"),
        cut(toast, "M-33 -21Q-48 -37 -25 -41Q0 -49 25 -41Q48 -37 33 -21V36H-33Z"),
        cut(brown, "M-23 26q-6 -8 3 -9l33 -7q11 -2 6 -7l-38 7q-11 1 -6 -9l48 -14q11 1 4 7L-9 3L18 -2Q34 -2 26 12Z"),
        box(stock, -10, -22, 23, 18, 2), box(pink, -10, -7, 23, 4),
        line(brown, 1.6, "M-26 -24h8M22 25h6M7 29H-4M20 -28h4M-25 -18h4M-4 -34h9"))
    );
    return [
      sheet(stock),
      cut(pink, strokes(8, i => `M${32 * i} 0h16v360h-16ZM0 ${i * 48}h240v24H0Z`)),
      at("rotate(90)", line(red, 24, strokes(8, i => `M${12 + i * 48} 0v-240`), "16 16")),
      plate(92, 97, 1, -18), plate(161, 275, .72, 21),
      // Coffee and a little glass of orange juice.
      box(blue, 49, 230, 40, 19, 9), box(stock, 52, 226, 37, 18, 8), box(red, 56, 231, 27, 8, 4),
      disc(blue, 46, 239, 34), disc(stock, 44, 235, 34), disc(brown, 44, 235, 27),
      line(toast, 3, "M23 234Q27 214 46 215M58 249l5 -5"),
      disc(blue, 200, 179, 26), disc(stock, 198, 175, 26), disc(toast, 198, 175, 21),
      cut(stock, "M191 160l10 4 -4 11 -10 -5ZM202 177l9 -4 3 9 -10 4Z"),
      cut(blue, "M186 32h3v20h4V32h4v20h4V32h3v31l-6 5 3 49q-6 7 -12 0l3 -49 -6 -5ZM87 289q-8 -5 -7 -16q3 -17 12 -17q9 1 10 18q1 11 -8 15l1 43q-4 6 -9 0Z"),
    ];
  },

  // A neat lakeside street, one lit window and the broken reflection of a sail.
  "1980-ordinary-people": () => {
    const fog = "#d0ddd9", ice = "#88acb3", dusk = "#527189", deep = "#1b344b", ember = "#ee7540";
    const home = (x, y, sc) => at(`translate(${x} ${y}) scale(${sc})`,
      cut(dusk, "M0 0V-24L20 -44H62L77 -25V0Z"),
      cut(fog, "M0 0V-24L20 -44L40 -24V0Z"),
      cut(deep, "M-5 -24L19 -48H62L82 -24H40L20 -42L2 -24ZM8 -20h6v8H8ZM24 -20h6v8h-6ZM46 -19h8v10h-8ZM59 -19h8v10h-8ZM16 0V-13H22V0Z"),
      line(stock, 2, "M-4 -25L19 -49H63L81 -26")
    );
    return [
      sheet(fog), disc(stock, 168, 96, 39),
      cut(ice, "M0 138Q27 107 63 144Q74 122 95 135Q144 119 181 138Q220 98 240 129V172H0Z"),
      home(-9, 165, .85), home(179, 168, .88), home(72, 168, 1.3),
      box(ember, 149, 143, 10, 13),
      cut(deep, "M42 178L48 130L13 78L48 120L43 45L51 99L71 71L53 109L55 134L96 95L55 143L57 178Z"),
      line(deep, 1.4, "M27 99L23 57M22 89L3 81M43 62L62 31M43 68L29 40M61 87L60 60M72 119L109 107M81 112L87 82M52 131L11 109"),
      cut(stock, "M0 169Q80 159 240 169V203H0Z"),
      cut(dusk, "M0 189Q142 162 240 183V360H0Z"),
      cut(deep, "M0 194H160L165 209L133 219L165 222L231 360H0Z"),
      cut(ice, "M38 223L146 219L120 231L59 233ZM101 238L126 237L118 310L98 314ZM100 240L33 306L91 312Z"),
      line(deep, 5, "M5 254L167 249M72 269L142 266M26 285L139 281M24 304L120 300"),
      line(stock, 1.6, "M0 203H123M140 205H192M20 216H78M60 247H92M5 264H66M86 292H159M81 326H130M18 331H90M177 258H239M205 312H240"),
      line(ember, 2.3, "M146 184h14M155 190h9M142 195h13M155 198h7"),
    ];
  },

  // A racing oval that runs out onto the strand.
  "1981-chariots-of-fire": () => {
    const rust = "#d7472e", sand = "#ffc164", sea = "#277584", jet = "#132e42";
    return [
      sheet(sand), disc(stock, 163, 111, 57),
      cut(sea, "M0 119H240V169L0 217Z"),
      cut(stock, "M0 197Q124 145 240 152V163Q123 155 0 215Z"),
      line(stock, 2, "M0 123H80M107 123H204M48 129H119M142 130H201M156 138H240M14 151H84M0 177H36"),
      // The watch stem, bow and crown.
      at("translate(87 130) rotate(-23)",
        disc(jet, 0, -84, 21), disc(sand, 0, -84, 16), box(jet, -8, -85, 16, 16),
        box(jet, -15, -87, 30, 11, 2), line(stock, 5, "M-12 -82H14", "1.5 3"),
        disc(jet, 0, 0, 74), disc(stock, 0, 0, 66),
        s("circle", { r: 57.5, fill: "none", stroke: jet, "stroke-width": 5, "stroke-dasharray": "1.5 4.521" }),
        each(12, i => at(`rotate(${i * 30})`, box(jet, -1.5, -60, 3, 12))),
        disc(sand, 0, -24, 17),
        line(jet, 2, "M0 -25L11 -32M-4 0L-30 17"),
        cut(rust, "M1 18L-5 7L25 -47L3 11Z"), disc(jet, 0, 0, 7), disc(stock, 0, 0, 3)),
      cut(rust, "M245 170Q158 163 158 194C158 226 263 225 240 360H-20C-2 264 192 254 166 219Q108 160 245 170Z"),
      line(stock, 2.5, "M42 360C63 268 222 256 169 213M113 361C124 274 226 267 171 210M185 360C204 275 209 256 172 211"),
      cut(stock, "M46 295L218 266L226 278L22 314Z"),
      line(jet, 2.1, "M192 62q8 -1 11 5q3 -9 14 -9M162 81q6 -3 12 2q4 -9 14 -8"),
    ];
  },

  // The charkha, the salt shore and the round wire spectacles.
  "1982-gandhi": () => {
    const ochre = "#ee9737", umber = "#582f23", green = "#2e7766", ink = "#162f3c";
    return [
      sheet(stock), disc(ochre, 98, 119, 106),
      cut(green, "M0 193H240V258H0Z"),
      line(stock, 2, "M0 203H72M152 201H207M178 212H240M15 218H123M12 224H56M100 231H165"),
      at("translate(95 128)",
        s("circle", { r: 81, stroke: umber, fill: "none", "stroke-width": 5 }),
        each(12, i => at(`rotate(${15 * i})`, line(umber, 2, "M0 -83V83"))),
        disc(ink, 0, 0, 15), disc(stock, 0, 0, 8)),
      cut(ink, "M13 235H226V249H13ZM83 235L91 116L99 116L107 235ZM185 240L197 190H204L214 240Z"),
      cut(umber, "M179 199L218 198L239 203L218 208L179 207Z"),
      line(ink, 5, "M95 128L68 151H55"),
      line(stock, 2, "M64 150h6l20 -17M51 58Q101 24 152 71L207 198M216 206L30 177M27 239H149M169 239H188M98 210V141"),
      at("translate(120 294) rotate(-9)",
        line(ink, 3, "M-77 -10L-103 -47Q-106 -55 -95 -57M77 -10L102 -39Q106 -50 96 -57M-13 -1Q0 -11 13 -1"),
        [-46, 46].map(cx => s("circle", { cx, r: 34, stroke: ink, "stroke-width": 4, fill: "none" })),
        line(ochre, 3, "M-70 -6Q-65 -24 -48 -25M24 -11Q30 -24 44 -25")),
    ];
  },

  // Two calls at opposite ends of a curly cord.
  "1983-terms-of-endearment": () => {
    const berry = "#a73545", peach = "#f07e64", pine = "#174555", teal = "#4ba8a0";
    const phone = (x, y, angle, ink, face) => at(`translate(${x} ${y}) rotate(${angle})`,
      cut(ink, "M-78 -6Q-79 -35 -65 -40Q-43 -50 0 -49Q54 -49 67 -40Q80 -36 78 -7L69 -2H43L40 -22Q0 -29 -40 -22L-43 -2H-69Z"),
      cut(face, "M-70 -12L-72 -30Q-47 -45 0 -42Q61 -42 71 -30V-14L47 -14Q47 -32 36 -31Q0 -36 -37 -31Q-47 -30 -47 -14Z"),
      box(ink, -82, -12, 45, 19, 6), box(ink, 37, -12, 45, 19, 6),
      line(stock, 3, "M-75 -7H-43M43 -7H75M-62 -30Q-52 -35 -18 -36"),
      line(face, 2, "M-72 0H-46M47 0H72", "2 3"));
    return [
      sheet(stock),
      cut(peach, "M0 0H240V46Q92 53 0 184Z"), cut(teal, "M0 318Q188 283 240 182V360H0Z"),
      line(pine, 2.5, "M38 123C9 196 96 259 121 169S241 167 201 231"),
      line(pine, 10, "M38 123C9 196 96 259 121 169S241 167 201 231", "2.7 4"),
      phone(106, 107, -24, berry, peach), phone(135, 251, 156, pine, teal),
      cut(berry, "M72 172C31 147 65 131 73 149C83 127 112 151 72 172"),
      line(peach, 3, "M173 89l13 15M186 80l18 10M160 93l6 20"),
      line(teal, 3, "M61 264l-14 -10M51 276l-17 -6M70 251l-9 -14"),
    ];
  },

  // The gilded mask hangs over a score opening into piano keys.
  "1984-amadeus": () => {
    const jet = "#201b2c", wine = "#7a2132", red = "#d84436", gold = "#ecb252";
    const scroll = () => s("g", {},
      cut(gold, "M120 133C81 113 81 73 23 83C34 100 24 134 56 152Q82 166 101 154L120 181Z"),
      cut(jet, "M107 142Q76 142 48 109Q93 111 107 142Z"),
      cut(gold, "M45 79Q13 51 25 27Q27 41 46 47Q32 26 46 15Q44 30 71 53Q91 69 83 94Q64 75 45 79Z"),
      line(wine, 2, "M35 94Q73 84 104 126M45 122Q62 151 86 151M42 59Q69 64 74 80"),
      disc(red, 47, 98, 4), disc(red, 99, 147, 3));
    return [
      sheet(wine), disc(red, 120, 146, 105), disc(jet, 120, 146, 97),
      ...mirror(scroll), disc(gold, 120, 84, 22), disc(jet, 120, 84, 18), flare(gold, 120, 84, 12),
      ...mirror(() => line(gold, 1.7, "M115 120Q110 83 97 76Q93 73 91 79M120 115V99M15 179L79 166M19 198L86 172M40 216L90 176")),
      cut(jet, "M0 210Q85 254 240 178V360H0Z"),
      line(gold, 1.7, strokes(5, i => `M0 ${215 + i * 7}q102 47 240 -28`)),
      cut(stock, "M51 253q1 -8 16 -10v-30l29 -4v31q-5 13 -18 8q-5 -9 14 -13v-17l-21 4v27q-4 10 -20 4M147 231q1 -8 14 -10v-36q3 7 15 11q10 6 3 15q0 -9 -14 -12v28q-6 11 -18 4"),
      ...each(13, i => at(`rotate(${(i - 6) * 7} 120 69)`,
        box(stock, 107, 274, 25, 145), ![1, 4, 8, 11].includes(i) && box(jet, 102, 273, 11, 53))),
    ];
  },

  // Above the Ngong Hills, a two-seater and its attendant birds.
  "1985-out-of-africa": () => {
    const gold = "#f3bc5b", red = "#c9482c", clay = "#9c4932", haze = "#5a7981", black = "#222737";
    return [
      sheet(gold), disc(stock, 165, 106, 68),
      line(stock, 2, "M0 50H98M13 55H80M0 89H61M84 78H190M160 126H240"),
      cut(haze, "M0 198L44 170L87 175L127 151L188 172L224 155L240 159V221H0Z"),
      cut(clay, "M0 222Q110 163 240 193V245H0Z"),
      cut(red, "M0 239Q164 184 240 226V360H0Z"),
      cut(gold, "M0 240Q107 233 240 210L240 228Q98 231 0 278Z"),
      at("translate(135 102) rotate(-13)",
        cut(red, "M-83 -20L-70 -19L-57 -7L40 -11L56 -6V6L35 15L-73 0Z"),
        line(black, 3, "M-18 -24L-8 21M23 -24L29 21M58 -30V24M5 27L9 13L22 27"),
        cut(red, "M-38 -28H47L58 -21H-41ZM-28 16H42L48 22H-34Z"),
        box(black, 42, -10, 12, 21), disc(black, 62, -2, 5), disc(black, 6, 30, 6),
        line(stock, 2, "M-49 -4H40M-65 -6L-71 -14"), disc(black, -3, -10, 5)),
      line(black, 2, "M29 155q7 -5 14 2q4 -8 14 -8M63 136q6 -4 10 0q6 -7 11 -5M68 165q7 -5 11 0q5 -8 12 -6"),
      cut(black, "M0 296Q146 301 240 255V360H0ZM53 311Q71 278 63 257L28 225L68 252L91 229L71 262L84 306Z"),
      cut(black, "M-10 217Q-4 203 17 202Q20 186 51 190Q92 176 108 198Q141 195 153 209L163 218Q135 217 119 223Q106 233 83 227Q54 239 44 226Q19 235 -10 224Z"),
      line(black, 3, "M65 264L57 225M78 248L111 220M44 238L42 213M130 286L143 263M125 286L118 271M185 283L171 251"),
      line(gold, 2, "M20 314L12 302M32 312L37 301M121 308L128 294M158 296L153 284M202 303L215 277"),
    ];
  },

  // Identification tags suspended in the jungle canopy.
  "1986-platoon": () => {
    const leaf = "#779148", green = "#204d40", black = "#122927", brass = "#f3b139", orange = "#e25b2b";
    const tag = (x, y, turn, metal, shade) => at(`translate(${x} ${y}) rotate(${turn})`,
      box(black, -30, -8, 69, 116, 18), box(metal, -34, -12, 68, 115, 16),
      box(shade, -30, -8, 60, 107, 13), box(metal, -28, -6, 56, 103, 11),
      disc(black, 0, 1, 6), line(shade, 5, "M-17 20V77M-7 20V90M3 20V60M16 20V83", "4 2 5 3 4 2"));
    const frond = (x, y, turn) => at(`translate(${x} ${y}) rotate(${turn})`,
      cut(black, "M0 0Q67 -25 153 0Q60 -9 0 11Z"),
      cut(black, strokes(9, i => `M${14 * i} -3q11 -35 36 -47q-12 25 -27 47q5 20 31 39q-30 -4 -40 -39Z`)));
    return [
      sheet(brass), disc(orange, 117, 172, 98),
      cut(leaf, "M0 27L67 295L34 360H0ZM226 0L197 165L145 349L240 360V0Z"),
      cut(green, "M0 72L22 110L47 240L123 310L218 222L240 70V360H0Z"),
      frond(-20, 50, 14), frond(268, 80, 166),
      line(black, 5, "M6 -9Q67 139 105 153Q160 138 205 -13", "4 2"),
      line(stock, 2, "M6 -9Q67 139 105 153Q160 138 205 -13", "1 5"),
      tag(124, 160, -32, leaf, black), tag(101, 153, 16, stock, green),
      line(black, 4, "M99 152L100 145L123 160"),
      frond(255, 266, 153), frond(-10, 264, 43), frond(-5, 358, -14),
      line(leaf, 2, "M0 255Q83 302 91 341M164 331Q192 290 240 270M174 344L223 324M30 324L47 344"),
    ];
  },

  // A small child between immense vermilion doors.
  "1987-the-last-emperor": () => {
    const red = "#b23422", shadow = "#621e24", black = "#2e2231", gold = "#efaa35";
    return [
      sheet(stock), disc(gold, 120, 151, 46),
      ...mirror(() => cut(red, "M10 188Q78 191 120 156V214H10ZM96 215V196H102V215ZM112 217V198H117V217Z")),
      ...mirror(() => cut(shadow, "M79 182L120 160V179Q100 187 79 190ZM96 208V194H103V208ZM109 211V194H116V211Z")),
      box(gold, 0, 184, 240, 4), box(shadow, 81, 205, 78, 8),
      box(stock, 0, 212, 240, 148),
      line(gold, 4, "M25 217H215M30 225H210M26 235H215M21 248H220M56 267H184"),
      ...mirror(() => s("g", {},
        cut(red, "M0 0H81V253L0 318Z"), cut(shadow, "M72 0H85V250L72 260ZM0 301L72 250V263L0 323Z"),
        cut(shadow, strokes(7, i => `M0 ${19 + 38 * i}l65 ${12 - i * 7}v4L0 ${24 + 38 * i}Z`)),
        each(7, i => each(3, j => disc(gold, 12 + j * 22, 12 + i * 39 + j * (3 - i * 2.4), 5 - j / 2))),
        disc(shadow, 49, 141, 20), disc(gold, 49, 151, 14), disc(shadow, 49, 151, 10), disc(gold, 49, 133, 8))),
      cut(shadow, "M0 0H240V26H0ZM0 320L85 248L34 360H0ZM240 320L155 248L206 360H240Z"),
      cut(black, "M119 211l-2 7q-8 1 -7 8h3v7l-11 6l1 10h5l-2 17h10v4h8v-4h10l-2 -17h5l1 -10l-11 -6v-7h3q1 -7 -7 -8Z"),
      cut(gold, "M119 237L125 247L119 259L113 247ZM106 265H134L123 274L179 360H74L116 274Z"),
    ];
  },

  // Twenty-one, the dropped matches and an impossibly straight road.
  "1988-rain-man": () => {
    const blue = "#126b7c", navy = "#172d43", red = "#cd3b35", gold = "#ffc467";
    const heart = (x, y) => cut(red, `M${x} ${y}c-29 -21 -9 -30 0 -20c7 -11 29 0 0 20`);
    return [
      sheet(blue),
      ...each(25, i => at(`translate(${15 + i * 69 % 207} ${21 + i * 41 % 284}) rotate(${i * 57})`,
        box(gold, -1.5, 0, 3, 52), oval(red, 0, 0, 4, 7))),
      at("translate(5 100) rotate(-12)",
        box(navy, 5, 6, 119, 161, 9), box(stock, 0, 0, 119, 161, 9),
        cut(navy, "M52 30Q56 44 86 69C108 96 77 115 57 97L68 122H32L45 97C25 115 -5 96 17 69Q43 47 52 30ZM16 11Q-1 31 15 26L12 31H21L18 26Q33 31 16 11Z")),
      at("translate(121 63) rotate(5)",
        box(navy, -3, 4, 118, 163, 9), box(stock, 0, 0, 111, 162, 9),
        each(4, i => [heart(26, 35 + i * 39), heart(84, 35 + i * 39)]), heart(55, 65), heart(55, 120)),
      cut(red, "M0 247Q79 219 121 264Q207 211 240 253V360H0Z"),
      cut(gold, "M0 283L60 267H96L180 257H240V360H0Z"),
      cut(navy, "M21 360L119 263H124L219 360Z"),
      cut(stock, "M117 360L119 326H124L126 360ZM120 311V289H123V311ZM120 282V271H122V282Z"),
      line(navy, 2.5, "M50 305V245M34 255H65M76 284V254M67 260H84M92 275V257M85 260H98"),
    ];
  },

  // The chrome grille catches the colours of an avenue of blossom.
  "1989-driving-miss-daisy": () => {
    const salmon = "#ec8764", pine = "#123f42", teal = "#38837e", gold = "#ffd368";
    const flower = (x, y, scale) => at(`translate(${x} ${y}) scale(${scale})`,
      each(9, i => at(`rotate(${40 * i})`, oval(stock, 0, -25, 7, 19))), disc(gold, 0, 0, 12));
    return [
      sheet(salmon), disc(gold, 120, 121, 76),
      cut(stock, "M0 225Q113 157 240 229V360H0Z"),
      ...mirror(() => cut(teal, "M0 279L87 202L46 234L33 108L61 74L35 90L58 12L0 0ZM55 226L66 127L76 120L68 145V224Z")),
      ...mirror(() => cut(pine, "M0 275L19 253L15 126L46 84L23 102L26 37H0ZM0 0H128Q125 34 94 27Q102 60 68 53Q72 80 41 75Q10 83 0 62Z")),
      flower(70, 48, .75), flower(33, 96, .45), flower(200, 84, 1.03), flower(157, 28, .46),
      oval(pine, 120, 304, 131, 13),
      ...mirror(() => s("g", {},
        box(pine, 36, 240, 25, 70, 7),
        cut(pine, "M20 260V219Q19 194 43 187L62 143Q66 131 120 131V287H30Z"),
        cut(teal, "M24 254V217Q24 198 50 194L67 147Q73 136 120 136V262Z"),
        cut(stock, "M54 191L71 151Q87 145 118 146V183ZM30 208Q58 196 117 193L62 200ZM22 254H120V272H19Z"),
        cut(salmon, "M64 185L78 153H98L96 183Z"),
        disc(pine, 44, 228, 20), disc(stock, 44, 228, 16), disc(gold, 44, 228, 11))),
      box(pine, 69, 212, 102, 46, 8), line(stock, 33, "M76 235H167", "3 5"),
      cut(gold, "M98 194L120 201L142 194L120 209Z"), box(pine, 93, 259, 54, 14),
      line(teal, 3, "M34 267H77M151 267H214"),
    ];
  },

  // A lone animal on the ridge above a river that crosses the prairie.
  "1990-dances-with-wolves": () => {
    const dusk = "#3f6d89", blue = "#153b58", coal = "#132034", orange = "#dc6c38", ochre = "#dda347";
    return [
      sheet(dusk), disc(stock, 152, 112, 76),
      line(stock, 1.5, "M0 124H71M25 118H51M176 88H240M211 80H239"),
      flare(stock, 39, 49, 6), flare(stock, 73, 76, 3), flare(stock, 213, 29, 4),
      cut(blue, "M0 167L41 132L66 151L132 101L166 137L185 126L240 161V205H0Z"),
      cut(dusk, "M53 164L132 101L99 151L98 136ZM163 151L185 126L208 144L187 138L189 157Z"),
      cut(ochre, "M0 162Q61 149 159 176L240 168V360H0Z"),
      cut(orange, "M0 196L149 170L240 146V360H0Z"),
      cut(stock, "M0 198Q227 138 103 187C55 212 205 166 258 174V197C152 189 45 230 69 195Q76 187 113 175Q76 179 0 201Z"),
      cut(blue, "M0 241Q97 267 240 215V360H0Z"),
      cut(coal, "M0 245L114 251L153 240L190 252L176 263L211 273L194 281L240 301V360H0Z"),
      // The brush tail and upright ears tell the silhouette at stamp size.
      cut(coal, "M36 234Q49 238 61 219Q70 196 91 196L120 193L129 181L128 163L138 170L146 154L149 174L169 181L165 189L149 190L144 204L135 216L140 247L147 251H131L123 218L116 221L107 246L113 253H100L104 220L87 218L83 230L72 235L69 249L75 252H61L66 230L70 222Q60 244 36 234Z"),
      cut(ochre, "M121 196L140 181L133 196L138 193L123 206L126 197ZM84 208L76 201L104 200Z"),
      line(orange, 3, "M22 254L17 220M28 256L41 228M51 277L104 273M115 265L154 259M24 321L84 307M104 334L165 320"),
    ];
  },

  // A hat left on the fence. One lamp on the far side of the plain.
  "1992-unforgiven": () => {
    const sky = "#cb442a", sun = "#f8ab49", dust = "#a33324", black = "#221f27", wood = "#573034";
    return [
      sheet(sky), disc(sun, 175, 168, 85),
      cut(dust, "M0 91L38 58L83 60L122 49L181 52L240 23V0H0ZM0 208L104 182L240 188V360H0Z"),
      line(sun, 1.5, "M52 37L98 26M137 37L156 33M76 52L132 40M165 46L222 31"),
      cut(wood, "M0 226L169 197L240 214V360H0ZM139 207V179L159 164H200V157H205V164L219 181V208Z"),
      cut(black, "M135 181L159 161H206L225 181H178L159 167L141 181ZM154 204V188H165V204ZM0 285L240 307V360H0Z"),
      cut(dust, "M0 252L240 214V282L0 310Z"),
      box(sun, 183, 186, 9, 11),
      // Post grain and hat band.
      at("rotate(-7 71 119)",
        box(black, 61, 137, 32, 223),
        cut(black, "M-7 119Q9 130 33 119L42 75Q50 58 69 69Q92 72 107 63Q120 62 125 77L138 114Q156 129 185 112Q175 144 123 144Q17 165 -7 119Z"),
        cut(wood, "M34 110Q73 120 133 103L139 118Q99 135 30 124ZM50 98L53 77L72 82Z"),
        box(sun, 101, 113, 10, 7),
        line(wood, 2.5, "M66 165L72 272M79 169V195M85 159V214M83 247V322")),
      line(black, 4, "M0 209L240 263M0 274L240 303"),
      line(sun, 2, "M120 252L133 255M140 256L146 257M198 276L229 282M35 290L66 296"),
      line(wood, 3, "M21 329L15 303M23 321L35 311M163 343L143 319M166 344L167 303M170 339L187 312M175 342L211 324"),
    ];
  },

  // The sheet emerges from the roller. A single red coat among the entries.
  "1993-schindler-s-list": () => {
    const ash = "#92918c", paper = "#eae9df", coal = "#222529", gray = "#52555a", red = "#b6272b";
    return [
      sheet(ash),
      cut(paper, "M30 208L26 23L210 17L216 211Z"),
      at("rotate(-2 120 114)",
        line(ash, 1, "M41 37H198M41 40H198M41 181H198"),
        line(gray, 3.6, strokes(14, i => `M43 ${49 + i * 9}h${60 + 7 * (i % 3)}m14 0h${54 - (i % 5) * 6}`), "4 2 3 2 2 2 4 5 3 2"),
        cut(paper, "M92 71H143L169 134L151 142V167H88V141L69 135Z"),
        cut(red, "M102 91Q96 69 119 69Q138 67 135 92L144 98L159 130L146 135L134 112L145 158H91L101 113L89 135L76 130L91 97Z"),
        cut("#7c2027", "M103 86L118 93L133 86L118 107ZM114 111H118V155H114Z"),
        line(paper, 3, "M123 111V135", "3 6")),
      box(coal, 12, 192, 216, 33, 4), box(gray, 23, 197, 194, 5),
      cut(coal, "M0 206H30V227H210V206H240V360H0Z"),
      cut(ash, "M70 204H94L101 217H139L146 204H170L151 240H89Z"),
      box(gray, 73, 238, 94, 7),
      each(3, i => at(`translate(${i % 2 ? 28 : 15} ${265 + 24 * i})`,
        each(i % 2 ? 8 : 9, j => [disc(ash, 26 * j, 0, 9), disc(coal, 26 * j, -1, 7)]))),
      box(ash, 53, 331, 134, 8, 2),
    ];
  },

  // A single thistle over the glen. The clouds form a saltire.
  "1995-braveheart": () => {
    const azure = "#2278a1", lilac = "#d48eb3", purple = "#8c3665", moss = "#71964c", pine = "#103c45";
    return [
      sheet(azure),
      cut(stock, "M0 0L240 126V162L0 35ZM240 0V33L0 165V126Z"),
      cut(moss, "M0 142L80 93L151 163L198 105L240 161V360H0Z"),
      cut(pine, "M0 173L80 93L47 162L50 143L15 203ZM121 161L198 105L164 160L166 148L142 185Z"),
      cut(azure, "M0 183L240 160V247H0Z"),
      line(stock, 2, "M7 188H95M48 192H122M131 177H211M162 181H240M15 213H51"),
      cut(moss, "M0 223Q97 241 240 173V360H0Z"),
      cut(pine, "M0 309Q138 355 240 265V360H0Z"),
      at("rotate(-13 135 192)",
        cut(pine, "M125 360L126 198H139L149 360ZM128 300L75 277L77 261L44 263L21 224L71 234L81 254L91 238ZM138 284L162 256L175 262L187 234L225 219L203 267L185 266L186 282Z"),
        cut(purple, "M92 167L65 113L82 121L78 91L94 105L99 76L112 91L119 70L133 86L144 72L155 96L167 78L168 109L183 98L177 126L202 109L167 167Z"),
        line(lilac, 5, strokes(8, i => `M${90 + i * 12} ${114 - (i % 4) * 6}l${18 - 5 * i} 56`)),
        cut(pine, "M127 216Q91 211 82 173L63 150L99 159L105 135L123 153L139 138L150 151L176 134L172 160L199 149Q173 211 139 216Z"),
        line(moss, 3, "M101 174L128 202M118 166L140 192L168 166M136 165L145 174M133 223V293M125 296L66 254M147 278L197 244")),
    ];
  },

  // The map bleeds into the sand. A compass rose marks the cave.
  "1996-the-english-patient": () => {
    const sand = "#ecc381", cream = "#f9e5b7", blue = "#215668", clay = "#bb6337", black = "#273742";
    return [
      sheet(sand),
      cut(cream, "M0 0H240L213 83L172 106L161 149L109 146L71 216L29 245L0 203Z"),
      line(clay, 1.3, strokes(7, i => `M0 ${53 + i * 36}L240 ${i * 36}M${i * 40} 0l51 228`)),
      cut(blue, "M0 0H240V25L222 24L214 45L130 54L86 40L63 51L21 40L0 41Z"),
      line(blue, 4, "M214 42Q203 70 227 98Q194 113 214 154L202 214M210 64L192 42"),
      line(black, 2, "M119 44C30 145 211 116 177 186S54 108 58 231", "6 5"),
      at("translate(160 128) rotate(34)",
        cut(black, "M-27 2V-10H-24L-19 -3L-8 -3L-11 -26H-4L4 -4H21Q29 0 21 4H4L-4 26H-11L-8 3H-19L-24 10H-27Z"),
        line(cream, 1.5, "M-6 -22L-4 22")),
      at("translate(80 124) rotate(22)",
        disc(blue, 0, 0, 48), disc(cream, 0, 0, 44),
        each(8, i => at(`rotate(${i * 45}) scale(${i % 2 ? .55 : 1})`,
          cut(i % 2 ? clay : blue, "M-10 -10L0 -67L10 -10L0 0Z"), cut(sand, "M0 0L-10 -10L0 -67Z"))),
        disc(blue, 0, 0, 10), disc(sand, 0, 0, 5)),
      cut(clay, "M0 200Q75 195 196 265L240 234V360H0Z"),
      cut(sand, "M0 259Q160 254 240 189V360H0Z"),
      cut(cream, "M240 190Q217 230 103 268L157 255L0 302V259Q157 255 240 190"),
      cut(blue, "M0 285L69 252L98 248L153 271L178 298L240 306V360H0Z"),
      cut(black, "M0 293L85 250L43 298L123 266L163 304L240 314V360H0Z"),
      cut(sand, "M0 330Q52 310 104 318Q127 317 130 306Q142 274 158 315Q187 330 240 322V360H0Z"),
      line(clay, 2, "M0 340Q96 315 164 332M63 345Q126 332 240 346"),
    ];
  },

  // Two pen strokes meet above the open-roofed playhouse.
  "1998-shakespeare-in-love": () => {
    const plum = "#451c39", berry = "#9e253b", red = "#de4238", amber = "#f5af40";
    return [
      sheet(berry), disc(red, 119, 124, 100),
      cut(plum, "M17 360V253L51 226L88 218H148L191 227L223 253V360Z"),
      ...mirror(() => s("g", {},
        cut(amber, "M12 261L49 223L88 212H120V231H87L53 241L25 266Z"),
        cut(stock, "M23 260L54 238L90 229H120V312H23Z"),
        line(plum, 4, "M56 238V311M91 229V308M120 229V311M23 290L119 253M56 239L91 264L120 230M56 309L119 258M23 260L56 279L91 230"))),
      cut(plum, "M0 257L44 295L94 308H148L193 295L240 257V360H0Z"),
      line(amber, 6, "M0 269L44 307L94 320H148L193 307L240 269"),
      // The pen completes the right half of a heart.
      line(stock, 5, "M118 223C82 189 9 159 35 109Q75 68 105 129"),
      cut(amber, "M111 220Q151 171 126 146Q105 93 175 41L170 65L195 33Q219 20 229 8L218 95L199 106L216 103Q194 144 150 164Q150 187 111 220Z"),
      cut(stock, "M126 192Q159 132 219 28L178 115L153 135L177 124Q162 151 147 151Z"),
      line(berry, 2, "M138 148L133 110M146 129L148 100M159 106L158 82M183 96L205 71M186 84L207 59"),
      box(plum, 95, 206, 46, 26, 5), box(plum, 88, 221, 60, 40, 10),
      line(amber, 3, "M100 212H135M96 245V233L102 230"),
      flare(amber, 56, 58, 8), flare(stock, 91, 32, 4),
    ];
  },

  // A grocery bag, rose petals and a white picket fence.
  "1999-american-beauty": () => {
    const sky = "#6bb0c7", blue = "#266688", white = "#fff7e8", red = "#c52b3d", wine = "#792538";
    const petal = (x, y, scale, turn) => at(`translate(${x} ${y}) rotate(${turn}) scale(${scale})`,
      cut(red, "M0 0Q-17 -24 -13 -31Q-9 -39 0 -34Q10 -41 15 -32Q14 -11 0 0Z"),
      cut(wine, "M0 0Q-12 -13 -14 -26Q-9 -20 5 -16Z"));
    return [
      sheet(sky),
      line(white, 1.7, "M0 89Q38 69 82 88M167 53Q200 74 240 51M0 222Q46 266 87 213M135 211Q189 236 240 196"),
      at("translate(124 151) rotate(26)",
        cut(white, "M-59 50Q-50 35 -63 0L-53 -37Q-58 -94 -39 -92L-20 -82Q-24 -35 12 -44Q16 -91 48 -83L56 -67L43 -34C74 7 62 19 68 56Q42 48 8 67L-37 64Z"),
        cut(sky, "M-47 -55Q-50 -96 -38 -78L-34 -48ZM22 -44Q33 -85 45 -72L35 -43Z"),
        cut("#c8dedb", "M-56 47L-45 -20L-39 15L-8 54L-40 33ZM54 42L29 39L37 30L40 -25L42 13L52 -3ZM-30 -25L9 -35L-10 -24L-2 -11Z")),
      petal(38, 60, 1, 31), petal(78, 79, .65, -66), petal(161, 45, .74, 109),
      petal(194, 112, .65, 64), petal(68, 163, .84, -60), petal(170, 213, 1.15, 137),
      petal(122, 237, .59, -41), petal(33, 225, .77, -130),
      cut(blue, "M0 275Q117 246 240 279V360H0Z"),
      line(white, 14, "M0 306H240M0 343H240"),
      cut(white, strokes(7, i => `M${36 * i} 360V278l12 -17 12 17v82Z`)),
      line(blue, 3.5, "M10 305H240M10 342H240", "4 32"),
      petal(209, 302, .87, -35), petal(64, 318, 1.16, -41), petal(112, 326, .69, 74),
    ];
  },

  // The rhythm of the arches continues in the ears of wheat.
  "2000-gladiator": () => {
    const red = "#aa3b2b", straw = "#e8aa4d", bronze = "#9a622c", night = "#232939";
    const wheat = (x, y, angle, scale, ink) => at(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
      line(ink, 3, "M0 0V170"),
      cut(ink, "M0 -18Q-10 0 0 7Q10 0 0 -18ZM0 121Q-17 107 -29 64Q-25 107 0 137Z"),
      cut(ink, strokes(6, i => `M0 ${13 * i + 18}q-14 -6 -18 -24q14 5 18 24q4 -18 18 -24q-4 18 -18 24`)));
    return [
      sheet(straw), disc(red, 115, 107, 86),
      line(stock, 1.5, "M0 63H88M12 57H39M159 79H240M178 84H202"),
      cut(bronze, "M0 161Q143 111 240 143V229H0Z"),
      at("rotate(-9 126 176)",
        cut(night, "M-16 113Q93 93 256 122V259H-16Z"),
        each(3, i => at(`translate(0 ${i * 41})`,
          cut(straw, strokes(10, j => `M${j * 28 - 16} ${144 + Math.round((j - 4) ** 2 / 2)}v-17a10 10 0 0 1 20 0v17Z`)),
          line(bronze, 3, "M-16 155Q117 139 257 157")))),
      cut(night, "M0 217Q82 241 240 188V360H0Z"),
      wheat(19, 236, -29, .87, bronze), wheat(93, 266, 13, .92, bronze), wheat(192, 202, 14, 1.1, bronze),
      wheat(229, 258, 17, 1, straw), wheat(45, 204, 18, 1.22, straw),
      wheat(136, 190, -21, 1.28, stock), wheat(174, 263, -5, .8, straw),
    ];
  },

  // Chalk geometry, a lit college window and constellations found in the glass.
  "2001-a-beautiful-mind": () => {
    const deep = "#122e3d", green = "#176769", slate = "#579490", gold = "#ffbc4d";
    return [
      sheet(green),
      line(slate, 1, strokes(14, i => `M0 ${i * 21}h240M${i * 21} 0v289`)),
      at("translate(118 140) rotate(-21)",
        ...each(12, i => at(`rotate(${15 * i})`,
          s("ellipse", { rx: 92, ry: 36, stroke: i % 3 ? slate : stock, "stroke-width": 1.6, fill: "none" }))),
        disc(deep, 0, 0, 27), flare(stock, 0, 0, 10)),
      cut(deep, "M0 281L46 244L82 275L176 255L212 240L240 265V360H0ZM79 307V237H75V232H81V199L89 185L96 199H143L151 185L159 199V232H166V237H160V307Z"),
      cut(slate, "M83 233V205H156V233ZM86 249H96V277H86ZM144 249H154V277H144Z"),
      cut(gold, "M105 223V210Q119 189 133 210V223ZM109 360V294Q120 274 131 294V360Z"),
      line(deep, 3, "M120 201V225M103 214H135"),
      line(slate, 16, "M14 302H77M166 302H232M14 334H77M166 334H232", "6 9"),
      line(gold, 2, "M23 173L59 49L88 98L177 69L206 146L119 138L92 184L23 173M88 98L119 138L177 69"),
      ...[[23, 173], [59, 49], [88, 98], [177, 69], [206, 146], [92, 184]].map(([x, y]) => disc(gold, x, y, 5)),
      flare(gold, 190, 35, 8), flare(stock, 35, 200, 4), flare(stock, 220, 86, 5),
    ];
  },

  // The prison bars dissolve into footlights.
  "2002-chicago": () => {
    const ink = "#24162b", scarlet = "#e54032", wine = "#801836", gold = "#ffbd5b";
    return [
      sheet(wine),
      line(ink, 16, "M0 0V330M40 0V330M80 0V330M120 0V330M160 0V330M200 0V330M240 0V330"),
      cut(scarlet, "M26 0H80L240 267L187 305H0Z"),
      cut(gold, "M188 0H228L213 288L4 276Z"),
      cut(stock, "M159 44L217 227L213 288L4 276Z"),
      at("translate(88 129) rotate(-17)",
        cut(ink, "M-52 -71Q0 -81 52 -71L44 -8H-44Z"),
        oval(ink, 0, 0, 72, 14),
        cut(scarlet, "M-46 -29Q-4 -17 46 -29L44 -11Q0 1 -44 -11Z"),
        line(gold, 2, "M-42 -65Q-26 -69 -2 -69")),
      cut(ink, "M187 254L192 210Q202 181 190 139Q162 140 139 189Q108 244 63 228Q23 230 17 249Q26 269 102 258Q117 258 151 211Q178 182 179 220L180 254Z"),
      cut(scarlet, "M113 248Q166 173 182 199Q179 184 185 155Q167 160 144 197Q127 227 91 239Z"),
      line(gold, 3, "M44 244L62 240M152 190L174 163"),
      flare(stock, 157, 117, 9), flare(gold, 185, 69, 6), flare(stock, 49, 195, 8),
      cut(ink, "M0 264Q120 280 240 264V360H0Z"),
      line(scarlet, 5, "M0 281Q120 301 240 281M0 325Q120 345 240 325"),
      ...each(8, i => disc(gold, i * 31 + 12, 312 - (i - 3.5) ** 2 * .75, 8)),
    ];
  },

  // The white city, seven terraces and one circle of fire.
  "2003-the-lord-of-the-rings-the-return-of-the-king": () => {
    const night = "#182a40", storm = "#48516f", fire = "#ec6235", gold = "#ffbb44", mist = "#93bbbe";
    return [
      sheet(night), disc(fire, 120, 118, 95), disc(gold, 120, 118, 89), disc(stock, 120, 118, 78),
      disc(night, 120, 118, 74),
      ...each(24, i => at(`rotate(${15 * i} 120 118)`, cut(fire, "M117 33L119 38L123 32L121 39H116Z"))),
      flare(stock, 120, 71, 11), flare(stock, 86, 99, 4), flare(gold, 151, 88, 5),
      cut(storm, "M0 190L36 114L54 138L69 117L119 184L153 142L165 152L208 110L240 172V360H0Z"),
      cut(mist, "M0 190L36 114L29 145L37 139L24 167ZM38 165L69 117L63 144L54 142ZM138 183L208 110L193 153L187 140Z"),
      cut(night, "M0 201L28 164L96 220L213 159L240 208V360H0Z"),
      cut(stock, "M108 171V123L120 92L132 123V171ZM81 194V153L91 131L100 153V194ZM143 182V139L151 127L159 139V182Z"),
      cut(mist, "M120 92L132 123V169H120ZM91 132L100 153V177H91ZM151 127L159 139V170H151Z"),
      line(night, 3, "M116 129V145M125 129V145M88 158V168M148 148V161"),
      ...each(7, i => at(`translate(120 ${168 + i * 23}) scale(${1 + i * .29} 1)`,
        cut(mist, "M-36 0Q0 -10 36 0V40H-36Z"),
        cut(stock, "M-36 0Q-11 -6 4 -5L-4 30H-36Z"),
        line(night, 6, "M-32 9H34", "1.5 4"))),
      cut(night, "M0 273L40 321L104 336V312Q120 286 136 312V336L190 328L240 273V360H0Z"),
      cut(gold, "M115 329V315L120 307L125 315V329Z"),
    ];
  },

  // Maggie's satin robe hanging under the lights, with a shamrock on the back.
  "2004-million-dollar-baby": () => {
    const ink = "#151f2e", blue = "#33485d", green = "#12816b", shade = "#0a514a", mint = "#68b99b", gold = "#f6bb49";
    return [
      sheet(ink), cut(blue, "M77 0H163L240 230V360H0V230Z"),
      line(stock, 10, "M0 134L240 100M0 212L240 178M0 290L240 256"),
      line(blue, 3, "M0 138L240 104M0 216L240 182M0 294L240 260"),
      line(gold, 4, "M106 38C106 11 148 19 130 43L120 51V66M120 60L54 106H186Z"),
      mirror(() => [
        cut(shade, "M121 76L89 70L50 94L12 215L52 233L70 181L51 327L121 337Z"),
        cut(green, "M121 82L81 77L42 118L15 203L46 217L75 124L76 179L63 320L121 326Z"),
        cut(mint, "M49 104L77 83L58 115L27 184ZM78 221L83 258L69 304Z"),
        cut(gold, "M16 198L56 216L51 233L11 216ZM53 313L121 322V337L51 327Z"),
        cut(shade, "M112 202L103 237L108 303L93 268L97 213Z"),
      ]),
      cut(shade, "M72 82Q120 35 168 82L154 119L120 136L83 113Z"),
      cut(mint, "M72 82Q120 44 168 82L124 77L91 93L106 116Z"),
      line(gold, 4, "M73 80Q120 48 167 80M73 80L91 111L120 127L150 109L167 80"),
      at("translate(120 168)", ...[-82, 0, 82].map(a => at(`rotate(${a})`,
        cut(gold, "M0 1C-33 -24 -9 -39 0 -25C9 -39 33 -24 0 1Z"))),
        cut(gold, "M-2 0Q0 15 -10 22L-4 25Q4 12 2 0Z")),
      cut(shade, "M71 200L167 196L174 213L65 218Z"),
      cut(gold, "M69 198L171 193L173 207L66 213Z"),
      line(stock, 2, "M74 201L142 198M20 207L46 219M61 320L103 326M133 326L175 320"),
    ];
  },

  // Two streams of headlights under snow in Los Angeles.
  "2005-crash": () => {
    const night = "#182441", violet = "#494773", cold = "#6fa9c7", red = "#e2493a", amber = "#ffb455";
    const palm = (x, y, sc) => at(`translate(${x} ${y}) scale(${sc})`,
      cut(night, "M0 0Q18 -69 1 -123Q-19 -128 -30 -95Q-35 -118 -9 -130Q-29 -138 -49 -127Q-39 -144 -7 -139Q-26 -158 -37 -161Q-9 -164 2 -142Q13 -167 31 -159L10 -137Q42 -147 47 -121Q25 -133 12 -129Q36 -114 26 -100L9 -122L14 -104L6 -107Q25 -50 11 0Z"));
    return [
      sheet(cold), disc(amber, 95, 114, 49),
      cut(violet, "M0 167L23 123L93 154L159 110L205 122L240 96V360H0Z"),
      cut(night, "M0 175H35V142H91V135H101V100H123V160H150V119H180V150H190V134H213V176H240V249H0Z"),
      line(cold, 6, "M41 155H80M104 111H122M107 123H121M155 135H172M140 163H178M27 181H98", "4 6"),
      palm(44, 181, .92), palm(198, 183, .55),
      // One flyover passes under the other.
      line(night, 56, "M260 353C134 273 148 162 -14 186"),
      line(red, 7, "M260 363C119 270 153 168 -14 191", "20 6 7 7"),
      line(amber, 7, "M260 341C151 272 144 150 -14 178", "11 5 22 12"),
      line(violet, 76, "M-24 360C90 203 193 257 261 149"),
      line(night, 62, "M-24 360C90 203 193 257 261 149"),
      line(red, 10, "M-24 342C90 185 188 252 261 128", "42 8 13 6"),
      line(stock, 10, "M-24 381C90 224 199 262 261 167", "18 9 24 8"),
      ...each(39, i => disc(stock, 12 + 113 * i % 218, 21 + i * 53 % 311, 1 + i % 3)),
      flare(stock, 22, 101, 6), flare(stock, 167, 83, 7), flare(stock, 117, 262, 8),
    ];
  },
};
