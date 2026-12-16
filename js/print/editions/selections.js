// Individual blocks for the illustrated collection. The sheet is always 240 by 360.
import { sheet, cut, line, disc, oval, box, group, draw, repeat, pair, spark } from "./press.js";

const paper = "#fff0ce", ink = "#162537", red = "#dc4131", gold = "#ffbb4a";
const at = (x, y, angle, k, ...shapes) => group(`translate(${x} ${y}) rotate(${angle}) scale(${k})`, shapes);
const ring = (colour, x, y, r, width) => line(colour, width, `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${r * -2} 0`);
const rays = (colour, x, y, outer, inner, count, width) => line(colour, width, repeat(count, i => {
  const angle = 2 * Math.PI * i / count;
  const point = r => [Math.round(x + r * Math.cos(angle)), Math.round(y + r * Math.sin(angle))].join(" ");
  return "M" + point(inner) + "L" + point(outer);
}));
const pine = (x, y, k, colour) => at(x, y, 0, k, cut(colour, "M0 -72L11 -44H7L16 -31H10L21 -13H3V0H-3V-13H-21L-10 -31H-16L-7 -44H-11Z"));
const star = (x, y, k, colour) => at(x, y, 0, k, cut(colour, "M0 -10L2 -3H10L4 2L6 9L0 5L-6 9L-4 2L-10 -3H-2Z"));

export const selections = {
  // Two shirt collars become the slopes of the same mountain.
  "2005-brokeback-mountain": () => {
    const sky = "#77b8bb", green = "#397069", blue = "#276087", coral = "#e48553";
    return [
      sheet(sky), disc(paper, 108, 97, 76),
      cut(blue, "M0 138L61 74L84 92L123 46L173 107L202 82L240 130V360H0Z"),
      cut(paper, "M30 107L61 74L84 93L120 48L86 112L70 99L59 122L57 89ZM123 46L173 107L134 89L108 134Z"),
      cut(green, "M0 126L80 183L240 113V260H0Z"),
      cut(ink, "M0 110L103 191L240 143V360H0Z"),
      ...[9, 32, 47, 183, 209, 229].map((x, i) => pine(x, i < 3 ? 158 : 177, [.98,.72,.57,.58,.88,1.13][i], ink)),
      cut(coral, "M68 168H172L120 270Z"),
      line(ink, 3, "M76 182H165M87 201H151M98 221H142M111 167V243M129 167V243"),
      pair(() => [
        cut(blue, "M0 214L72 165L120 259V360H0Z"),
        cut(sky, "M41 187L72 156L120 259L79 234L51 251Z"),
        line(paper, 1.8, "M45 192L54 243L78 229L108 246M11 276H91V291L52 305L11 291ZM114 269V360"),
        disc(paper, 52, 286, 3),
      ]),
      disc(gold, 120, 276, 4), disc(gold, 120, 319, 4),
    ];
  },

  "2006-letters-from-iwo-jima": () => {
    const ash = "#575659", redSun = "#c83d30", wheat = "#e2b077";
    return [
      sheet(paper), disc(redSun, 120, 124, 94),
      cut(ash, "M0 194L64 174L85 143L131 143L174 181L240 202V360H0Z"),
      cut(ink, "M0 206L89 180L112 155L152 188L240 213V360H0Z"),
      line(wheat, 2, "M0 221H108M18 228H79M158 235H240M177 243H210M75 209H147"),
      cut(paper, "M107 118L51 67L112 87L184 53L139 102L169 86L193 95L165 95L141 120L122 109L61 133Z"),
      cut(wheat, "M112 87L122 109L51 67ZM184 53L126 106L139 102L141 120L122 109Z"),
      at(124, 277, -12, 1,
        box(wheat, -81, -42, 163, 95), box(paper, -81, -48, 162, 92),
        line(ash, 2, "M-81 -47L0 10L81 -47M-81 44L-22 -6M81 44L22 -6"),
        disc(redSun, 0, 6, 12), ring(wheat, 0, 6, 8, 1.3),
      ),
    ];
  },

  "2007-there-will-be-blood": () => {
    const oil = "#251e2a", flame = "#f06b27";
    return [
      sheet(red), disc(flame, 118, 151, 114),
      cut(gold, "M59 229C8 171 78 112 53 67Q101 97 93 129Q127 84 107 8Q174 44 153 128Q185 104 185 72Q213 161 174 227Z"),
      cut(paper, "M79 210Q50 167 87 133L86 175Q136 120 121 65Q157 112 143 166L166 129Q186 186 149 209Z"),
      cut(oil, "M0 192Q104 223 240 192V360H0Z"),
      pair(() => [
        line(oil, 6, "M109 54L71 218M100 93H120M93 127H120M83 166H120"),
        line(oil, 2.8, "M77 206L156 167L94 127L139 93L109 63M93 127L10 224"),
      ]),
      box(oil, 101, 48, 38, 12),
      cut(flame, "M120 215C115 245 78 269 78 296A42 42 0 1 0 162 296C162 269 125 245 120 215"),
      cut(gold, "M90 299Q92 310 111 325Q85 322 90 286Z"),
      line(flame, 2, "M0 232H85M10 239H53M163 217H240M194 226H227"),
    ];
  },

  "2009-avatar": () => {
    const night = "#222154", blue = "#205ba3", sky = "#52d5e0", purple = "#bd75cf", green = "#12868c";
    const rock = (x, y, k) => at(x, y, 0, k,
      cut(night, "M-82 0H82L68 39L50 34L34 83L15 71L-8 122L-40 78L-47 37L-59 46Z"),
      cut(blue, "M-64 4H29L-19 21L8 42L-16 92L-37 26ZM41 8L71 9L48 30Z"),
      cut(green, "M-88 2Q-75 -35 -49 -17Q-38 -43 -10 -23Q12 -55 44 -17Q73 -31 88 2Z"),
      cut(paper, "M-43 0H-33L-36 123L-40 70ZM25 0H31L32 134Z"),
      line(green, 2, "M-80 0Q-66 91 -44 56M71 14Q80 103 33 75"));
    return [
      sheet(blue), disc(sky, 139, 128, 101), disc(paper, 173, 78, 38),
      rock(200, 191, .68), rock(68, 118, .98), rock(27, 240, .43),
      cut(night, "M0 232Q132 355 240 225V360H0Z"),
      draw(13, i => at(120, 371, (i - 6) * 12, .72 + i * 7 % 5 / 8,
        line(purple, 2, "M0 0Q-16 -52 0 -91"), disc(sky, 0, -92, 4), disc(paper, 0, -92, 2))),
      cut(paper, spark(25, 39, 9) + spark(98, 58, 6) + spark(211, 119, 8) + spark(199, 23, 5)),
    ];
  },

  // The spinning top stays upright when the streets fold over.
  "2010-inception": () => {
    const blue = "#254862", ice = "#8cbbc6";
    const street = () => [
      cut(ink, "M0 0H240V48H174V78L98 87V67H37V125H0Z"),
      cut(blue, "M240 5L169 24L134 120L151 121ZM15 0L96 38L108 113L86 124L28 87ZM0 114L39 132L17 154L0 157Z"),
      cut(ice, "M90 113L50 42L89 58L106 113ZM156 103L174 37L201 29Z"),
      line(ink, 2, "M65 52L98 113M78 54L102 114M181 35L156 112M191 28L155 118"),
      line(paper, 2, "M49 91L26 48M46 57L73 112M10 124L26 130M175 101L214 51M84 30L115 40"),
    ];
    return [
      sheet(ice), disc(paper, 120, 180, 84), street(), group("rotate(180 120 180)", street()),
      oval(blue, 127, 239, 49, 6),
      at(120, 184, 12, 1,
        cut(red, "M-8 -58Q0 -67 8 -58L9 -23L62 -7L62 3L11 40L0 56L-12 40L-62 3L-62 -7L-9 -23Z"),
        cut(ink, "M-62 3H62L11 40L0 56L4 38L25 11H-51Z"),
        line(paper, 2, "M-58 -5H61M-4 -55V-21L-27 -13")),
    ];
  },

  "2010-black-swan": () => {
    const black = "#1d1c2e", blue = "#393752", pink = "#ef9ca0";
    return [
      sheet(paper), disc(pink, 120, 159, 107),
      pair(() => [
        cut(black, "M0 17Q19 99 66 125L49 86Q111 133 107 256L120 355Q50 335 0 250L43 276L0 216L50 251L0 178L42 211L0 134Z"),
        cut(blue, "M17 100Q93 202 101 303L19 220L83 260L28 163L73 220Z"),
        line(paper, 1.5, "M17 133Q77 217 95 290M43 297L94 312M76 280L93 290"),
        line(black, 7, "M80 0Q86 31 140 59T116 137"),
      ]),
      cut(red, "M92 114Q122 99 143 119Q156 169 148 234L140 277Q119 288 100 277L92 222Z"),
      cut(black, "M99 120Q121 109 137 124L139 192Q137 221 119 223Q102 220 100 190Z"),
      line(pink, 5, "M95 136L141 174M140 136L98 173M103 258H138"),
      cut(paper, spark(79, 114, 9) + spark(165, 83, 13) + spark(52, 63, 5)),
    ];
  },

  "2010-true-grit": () => {
    const bark = "#733735", sand = "#eda256";
    return [
      sheet(sand), disc(paper, 74, 91, 49),
      cut(bark, "M0 143L19 137L27 106L43 106L56 138L82 151L160 144L187 117L211 117L224 93H240V360H0Z"),
      cut(ink, "M0 228L47 223L138 252L240 209V360H0Z"),
      at(122, 137, -12, 1,
        cut(ink, "M-122 -19Q-111 1 -70 0L-55 -76Q-47 -100 -14 -80L15 -83Q50 -102 55 -69L65 -3Q97 3 120 -22Q119 32 0 32Q-121 34 -122 -19"),
        cut(bark, "M-50 -77Q-20 -60 36 -80Q3 -51 -50 -77"),
        line(sand, 10, "M-64 -18Q-22 -6 61 -21"),
        box(paper, 25, -25, 22, 17), box(ink, 29, -21, 14, 9)),
      line(ink, 6, "M0 166L168 213L237 119"),
      cut(ink, "M117 188L184 164L202 208Q162 274 124 229Z"),
      line(sand, 2, "M122 193L180 171L195 206Q163 257 130 225Z"),
      star(83, 279, 5, paper), disc(bark, 83, 279, 18), star(83, 279, 1.3, gold),
      cut(sand, spark(173, 285, 13) + spark(194, 267, 6)),
    ];
  },

  "2011-war-horse": () => {
    const flame = "#da5328", dusk = "#862d30", sand = "#ffc254";
    return [
      sheet(flame), disc(sand, 120, 154, 105),
      line(paper, 2, "M0 80H64M0 87H48M178 56H240M153 64H221M203 154H240"),
      cut(dusk, "M0 232L45 200L104 226L187 191L240 213V360H0Z"),
      // The horse's mane catches the late sun.
      cut(ink, "M0 318Q56 257 73 186L32 207L68 163L24 172L74 132L37 140L104 89L133 80L132 47L154 73L169 57L167 92L189 118L186 131L220 184L213 210L187 211L179 194L143 172Q137 202 172 238L211 332H0Z"),
      cut(dusk, "M40 294Q115 212 100 130L118 98L114 187Q110 223 138 274ZM166 112L207 184L195 177L166 144Z"),
      cut(sand, "M155 122L173 124L161 129ZM202 193L212 188L207 197ZM81 128L118 89L95 97Z"),
      line(sand, 3, "M166 98L124 154L190 185M184 198L211 175M127 155Q90 257 172 305"),
      ring(sand, 126, 155, 7, 2),
      cut(ink, "M0 305L240 278V360H0Z"),
      line(flame, 4, "M0 331L240 304M0 346L240 319M30 289L38 360M198 281L211 360"),
    ];
  },

  "2012-zero-dark-thirty": () => {
    const night = "#0d1e2b", cyan = "#79c6ac", teal = "#256461";
    return [
      sheet(night), ring(teal, 120, 131, 99, 13), rays(cyan, 120, 131, 111, 102, 60, 2),
      rays(paper, 120, 131, 111, 94, 12, 4),
      disc(teal, 120, 131, 86), disc(night, 120, 131, 80),
      disc(cyan, 158, 102, 24), disc(night, 167, 90, 24),
      line(paper, 6, "M134 74L120 131V208"), disc(red, 120, 131, 8),
      line(red, 2, "M120 131L64 78"),
      cut(teal, "M0 249L50 200L72 233L147 213L224 180L240 197V360H0Z"),
      cut(night, "M0 286H43V256H65V243H143V216H199V279H240V360H0Z"),
      cut(cyan, "M155 230H165V243H155ZM170 230H185V243H170ZM33 295H200V297H33Z"),
      box(red, 78, 262, 46, 15), line(teal, 5, "M31 313H145M165 313H206M31 324H90M124 324H206M31 335H188"),
    ];
  },

  "2012-django-unchained": () => {
    const dark = "#2d1d29", wheat = "#ffd386";
    const link = (x, y, angle) => at(x, y, angle, 1, box(wheat, -18, -36, 36, 72, 17), box(dark, -9, -26, 18, 52, 8));
    return [
      sheet(red), disc(wheat, 120, 133, 93),
      cut(dark, "M0 0H240V35L209 92L154 47L83 73L40 104L0 46Z"),
      group("rotate(-11 120 134)",
        line(dark, 11, "M3 110L120 133L236 110"),
        ...[71, 169].map(x => [
          disc(dark, x, 133, 45), ring(red, x, 133, 38, 2),
          cut(wheat, `M${x - 33} 131q6 -25 36 -30l-18 30ZM${x - 13} 130l21 -29l6 2l-14 27Z`),
        ])),
      cut(dark, "M0 169L93 254L120 231L152 251L240 180V360H0Z"),
      link(29, 245, -45), link(211, 245, 45),
      line(wheat, 9, "M42 257L76 290M198 257L164 290M104 303Q60 248 52 290Q48 303 83 322L97 319M136 303Q180 248 188 290Q192 303 157 322L143 319"),
      cut(red, "M117 301L91 267L111 276L120 246L129 284L149 272L124 304L134 339L117 322L104 344Z"),
    ];
  },

  "1989-born-on-the-fourth-of-july": () => {
    const blue = "#245579", navy = "#182b44";
    return [
      sheet(navy),
      ...[[58, 95, 44, red], [158, 84, 68, paper], [203, 154, 30, red]].map(([x, y, r, c]) => [
        rays(c, x, y, r, 12, 17, 2), rays(c, x, y, r + 9, r + 6, 17, 3), star(x, y, 1.5, c),
      ]),
      cut(blue, "M0 173L240 96V360H0Z"),
      cut(paper, repeat(4, i => `M0 ${232 + i * 47}l240 -80v24L0 ${256 + i * 47}Z`)),
      cut(red, repeat(4, i => `M0 ${256 + i * 47}l240 -80v23L0 ${279 + i * 47}Z`)),
      disc(navy, 95, 243, 78), ring(paper, 95, 243, 64, 4),
      rays(blue, 95, 243, 61, 8, 24, 2.5), star(95, 243, 1.4, paper),
      cut(navy, "M33 119H67L95 196H160L207 260H224V273H196L159 229L69 209L54 130H33Z"),
      line(navy, 6, "M80 168H165M143 168V205M147 213L180 289"),
      disc(navy, 182, 286, 22), disc(paper, 182, 286, 11), disc(navy, 182, 286, 5),
    ];
  },

  "2014-whiplash": () => {
    const black = "#191c2a", deep = "#8d2028", amber = "#f39a2e";
    return [
      sheet(black),
      cut(deep, "M0 0H197L0 272Z"), cut(red, "M0 0H122L0 226Z"),
      line(paper, 4, "M111 101V244M97 119H125"),
      group("rotate(-18 113 106)",
        oval(amber, 113, 106, 146, 30), oval(gold, 113, 99, 140, 26),
        oval(amber, 113, 96, 99, 17), oval(gold, 113, 92, 90, 16), oval(black, 113, 89, 19, 8),
        box(black, 108, 62, 10, 30), line(paper, 3, "M26 92H71M152 85H204")),
      cut(red, "M19 243H221V329Q120 365 19 329Z"), oval(deep, 120, 243, 101, 26), oval(paper, 120, 236, 101, 24),
      line(black, 5, repeat(6, i => `M${32 + i * 35} ${256 - (i - 2) * (i - 3)}v69`)),
      line(black, 8, "M18 311Q120 345 222 311"),
      cut(amber, "M-10 113L105 225L101 230L-10 134ZM226 22L144 232L138 231L213 20Z"),
      disc(amber, 106, 230, 6), disc(amber, 141, 234, 6),
      cut(red, spark(123, 205, 14) + spark(110, 184, 7) + spark(138, 175, 5)),
    ];
  },

  "2015-the-revenant": () => {
    const ice = "#bbd8dc", glacier = "#518492";
    return [
      sheet(ice), disc(paper, 166, 98, 56),
      cut(glacier, "M0 180L64 93L95 129L173 65L240 154V360H0Z"),
      cut(paper, "M0 180L65 90L93 129L171 63L240 151L174 101L146 143L150 110L86 183L53 136Z"),
      cut(paper, "M0 235L240 141V360H0Z"),
      ...[9, 25, 42, 187, 219, 239].map((x,i) => pine(x, 284 - i * 16, [1.9,1.5,.93,1.4,2.1,1.8][i], ink)),
      // A single enormous print in the snow.
      at(116, 243, -13, .9,
        cut(ink, "M-77 9Q-63 -35 -30 -24Q-4 -46 20 -30Q68 -34 75 4Q85 39 55 34Q32 28 18 61Q-5 96 -35 62Q-41 30 -68 28Q-89 28 -77 9"),
        ...[-2,-1,0,1,2].map(i => at(i * 36, -66 + i * i * 6, i * 8, 1,
          oval(ink, 0, 0, 14, 20), cut(ink, "M-7 -29Q-5 -41 4 -49L4 -26Z"))),
        pine(0, 69, 1.3, ice), pine(-32, 30, .52, ice), pine(37, 25, .6, ice)),
      line(glacier, 2, "M0 308L49 291M168 315L240 291M0 335L72 318M84 346L229 328"),
    ];
  },

  "2015-bridge-of-spies": () => {
    const blue = "#256487", dark = "#172538", pale = "#a1cfd3";
    return [
      sheet(blue), cut(red, "M120 0H240V360H120Z"), disc(paper, 120, 104, 72),
      pair(() => [
        cut(dark, "M0 69H19V103H40V83L43 33L46 83V116H72V134H97V145H0Z"),
        line(paper, 2, "M9 82V114M27 117V129M51 122V127"),
        cut(dark, "M0 330L99 154H120V360H0Z"),
        line(dark, 6, "M0 34L99 141V164M0 181L99 141M27 74V255M62 103V211M84 124V176"),
        line(dark, 3, "M28 72L63 211L82 125M63 103L28 255M84 125L100 157"),
        line(pale, 3, "M0 322L96 160M0 244L94 156M18 310H120M38 270H120M58 230H120M82 195H120"),
      ]),
      line(paper, 2, "M120 159V360", "10 7"),
      ...[108, 132].map(x => [
        disc(dark, x, 111, 6), cut(dark, `M${x-8} 119h16v25h-2v18h-4l-2 -16l-2 16h-4v-18h-2Z`),
      ]),
      box(gold, 117, 135, 8, 6),
    ];
  },

  "2016-arrival": () => {
    const mist = "#c6cbb8", green = "#5b786a", slate = "#344f54";
    return [
      sheet(mist), disc(paper, 120, 112, 97),
      ring(ink, 120, 112, 76, 9), ring(slate, 119, 112, 70, 2),
      draw(33, i => at(120, 112, i * 137.5, 1, cut(ink, `M-1 -76l${i % 9 - 4} -${i * 37 % 18}L5 -74L0 ${-75 + i * 7 % 15}Z`))),
      cut(green, "M0 238L66 218L119 235L192 207L240 217V360H0Z"),
      cut(paper, "M0 258Q63 243 132 260L240 236V275L0 300Z"),
      cut(ink, "M79 243C-17 100 236 41 79 243"),
      cut(slate, "M79 243Q124 136 69 148Q104 105 119 147Q130 177 79 243"),
      cut(slate, "M0 301L145 269L240 281V360H0Z"),
      cut(ink, "M0 300L175 324L240 300V360H0Z"),
      line(mist, 2, "M0 244H84M23 249H103M86 232H176M146 227H240M114 273H171"),
      cut(gold, "M167 286h6l3 19h-13ZM181 291h5l3 15h-11Z"),
      disc(gold, 170, 284, 3), disc(gold, 183, 289, 2.5),
    ];
  },

  "2016-hell-or-high-water": () => {
    const sky = "#88bcc3", rust = "#ab4730", earth = "#e89d5f";
    return [
      sheet(sky), disc(paper, 148, 98, 77),
      cut(earth, "M0 165L79 158L139 174L189 133L240 122V360H0Z"),
      cut(rust, "M0 202L240 171V360H0Z"),
      cut(ink, "M0 239L240 180V188L0 276Z"),
      line(paper, 2.5, "M0 249L51 235M68 230L128 214M141 211L161 206M172 203L192 198"),
      // Wind pump above the plain.
      at(85, 101, 0, 1,
        line(ink, 6, "M-39 183L0 0L39 183"),
        line(ink, 2, "M-38 173L28 136L-19 95L17 74H-17L21 99L-30 138L36 172"),
        ring(ink, 0, 0, 42, 2),
        draw(13, i => group(`rotate(${i * 360 / 13})`, cut(ink, "M0 0L-1 -62L21 -57L6 -21Z"))),
        disc(red, 0, 0, 10)),
      cut(ink, "M0 290L240 233V360H0ZM149 232V169H145V161H211V169H206V232H195V172H159V232Z"),
      star(178, 196, 2.1, gold),
      line(earth, 2, "M15 317L218 267M106 330L200 307M157 333L231 317M14 301L55 290"),
    ];
  },

  "2016-hacksaw-ridge": () => {
    const sky = "#dfb77c", moss = "#74734d", shade = "#364a40";
    return [
      sheet(sky), disc(paper, 131, 119, 96),
      cut(moss, "M0 210L189 151L240 170V360H0Z"),
      cut(shade, "M0 86L61 100L65 122L93 130L67 185L82 235L47 243L62 294L48 312L93 360H0Z"),
      cut(ink, "M0 143L55 165L17 220L54 244L23 272L38 333L56 360H0Z"),
      line(ink, 2, "M29 97L7 27M16 53L39 23M12 38L0 41M30 78L46 69M52 109L60 65"),
      line(shade, 5, "M42 0Q115 122 157 357M92 0Q172 125 218 367"),
      line(shade, 4, repeat(12, i => `M${43 + 18 * i - .72 * i * i} ${7 + i * 29}l58 -8`)),
      at(141, 201, -16, 1,
        box(ink, -30, -56, 60, 26, 9), box(sky, -22, -48, 44, 10),
        box(ink, -62, -31, 132, 90, 9), box(paper, -68, -39, 132, 90, 9),
        line(moss, 2, "M-63 -30H59V44H-63Z", "4 3"),
        cut(red, "M-11 -24H10V-4H30V16H10V36H-11V16H-31V-4H-11Z")),
    ];
  },

  "2016-manchester-by-the-sea": () => {
    const cloud = "#dce1d7", cold = "#7895a7", harbor = "#43677b";
    return [
      sheet(cloud), disc(paper, 155, 77, 51),
      cut(cold, "M0 166L60 117L112 152L176 140L218 150L240 134V360H0Z"),
      cut(harbor, "M0 129L33 114L73 141L126 150L240 143V360H0Z"),
      cut(paper, "M40 133L53 64H69L79 138ZM88 134V110L102 96L115 110V133Z"),
      cut(red, "M50 85L72 87L75 103L47 101ZM47 46L61 34L74 46ZM82 111L102 93L121 111Z"),
      line(ink, 4, "M46 65H77M52 45V65M70 45V65M60 27V37M100 119V133"),
      cut(ink, "M0 142L33 127L123 136L178 156L0 165Z"),
      line(cloud, 2, "M0 185H100M48 193H84M148 178H240M190 186H224M0 262H65M76 275H141M120 304H240M46 326H167"),
      at(135, 236, 7, 1,
        cut(ink, "M-82 -16Q-5 -3 83 -26L57 16H-61ZM-51 -14V-56H12V-12Z"),
        box(paper, -45, -49, 20, 19), box(paper, -19, -49, 22, 19),
        line(ink, 3, "M-60 -57H18M-7 -57V-125M-25 -88H55M46 -87V-11"),
        cut(red, "M-61 14H57L51 24H-50Z"), ring(paper, 30, 0, 11, 5)),
      cut(paper, repeat(58, i => spark(12 + i * 71 % 219, 13 + i * 37 % 325, i % 4 ? 2 : 4))),
    ];
  },

  "2017-dunkirk": () => {
    const sea = "#246c7b", sand = "#efc686", blue = "#123e54";
    const boat = (x, y, k) => at(x, y, -27, k,
      cut(paper, "M0 -56Q26 -34 17 53H-17Q-26 -34 0 -56Z"),
      cut(blue, "M0 -41Q19 -25 12 46H-12Q-19 -25 0 -41Z"),
      box(sand, -9, -12, 18, 38), box(red, -6, -6, 12, 10),
      cut(paper, "M-13 59L-6 59L-44 169ZM13 59H6L46 166Z"));
    return [
      sheet(sand), cut(paper, "M0 21Q106 38 240 119V360H0Z"),
      cut(sea, "M0 36Q65 62 121 75Q199 92 240 139V360H0Z"),
      line(ink, 3, "M-9 7L121 49M63 0L178 63M133 0L214 88", "3 4"),
      cut(ink, "M0 82L144 109L140 128L0 105Z"),
      line(sand, 3, "M0 97L135 119M0 89L134 111", "3 4"),
      boat(55, 176, .6), boat(128, 207, 1.15), boat(213, 184, .4),
      line(blue, 2.4, "M37 135L57 153M76 127L107 177M83 167L95 208M182 150L226 224M0 220L42 309M0 244L16 284"),
    ];
  },

  "2017-get-out": () => {
    const night = "#141827", teal = "#257988", sky = "#6fd4d2";
    return [
      sheet(night), ring(teal, 116, 123, 101, 3), ring(teal, 116, 123, 94, 1),
      ring(paper, 201, 130, 26, 13),
      disc(paper, 111, 123, 83), disc(teal, 111, 123, 72), disc(night, 111, 123, 66),
      cut(paper, "M51 123Q110 58 170 123Q110 188 51 123"),
      disc(sky, 111, 123, 32), disc(night, 111, 123, 21), disc(paper, 119, 115, 7),
      at(95, 161, 30, 1,
        cut(sky, "M-3 9H3L7 160Q0 173 -7 160Z"), oval(sky, 0, 0, 15, 24), oval(teal, 2, 2, 10, 18)),
      // A descending rhythm below the saucer.
      cut(paper, "M66 219H111V237H137V256H162V276H182V296H207V316H225V324H196V305H173V285H152V265H127V246H99V228H66Z"),
      cut(red, "M110 177Q91 202 111 205Q129 202 110 177"),
    ];
  },

  "2019-ford-v-ferrari": () => {
    const blue = "#2274ac", tan = "#efc181";
    const car = (x, y, colour) => at(x, y, 0, .96,
      box(ink, -38, -79, 76, 155, 23),
      box(colour, -35, -87, 70, 157, 19),
      box(paper, -5, -86, 10, 153),
      cut(ink, "M-26 3L-31 -26Q0 -41 31 -26L26 3L19 -5H-19ZM-23 26L23 26L29 50H-29Z"),
      disc(paper, 0, 10, 14),
      ...[-24,24].map(a => [oval(paper, a, -65, 6, 10), box(ink, a - 6, 56, 13, 6)]));
    return [
      sheet(ink), group("rotate(19 120 180)",
        box(tan, -90, -48, 55, 470), box(tan, 275, -48, 55, 470),
        line(paper, 3, "M-26 0V400M265 0V400M121 0V368", "22 15"),
        cut(paper, repeat(27, i => `M${-55 + i % 9 * 40 + (Math.floor(i/9) % 2) * 20} ${65 + Math.floor(i/9) * 20}h20v20h-20Z`)),
        line(blue, 3, "M39 221V400M50 228V400M88 230V400"),
        line(red, 3, "M164 288V400M174 282V400M214 291V400"),
        car(67, 142, blue), car(174, 205, red)),
    ];
  },

  "2019-1917": () => {
    const fog = "#9daba0", grey = "#556669", blossom = "#f59b90";
    return [
      sheet(fog), disc(paper, 147, 110, 78),
      cut(grey, "M0 211Q116 145 240 197V360H0Z"),
      cut(ink, "M0 238L95 191L63 218L0 265ZM240 222L138 192L184 239L240 263Z"),
      cut(paper, "M139 360H0L133 287L72 253L111 198L94 251L172 286Z"),
      cut(ink, "M119 219Q164 153 139 113L59 89L103 96L37 49L103 86L85 28L117 95L150 104L159 50L166 98L197 57L215 58L166 121L153 173L169 205Z"),
      line(ink, 3, "M72 69L56 21M141 109L127 64L112 53M155 164L191 106L240 76M175 127H220M95 90L22 87M161 76L206 19"),
      ...[[46,43],[74,22],[129,46],[167,30],[203,55],[65,90],[213,110],[95,59]].map(([x,y]) => [
        disc(blossom, x, y, 16), disc(blossom, x+12, y+7, 14), disc(paper, x+3, y+6, 4),
      ]),
      cut(blossom, repeat(19, i => `M${28 + i * 37 % 190} ${105 + i * 63 % 233}q8 1 8 6q-8 3 -8 -6Z`)),
    ];
  },

  "2019-little-women": () => {
    const rose = "#b6344d", moss = "#206061", peach = "#eaa977", wine = "#5a2942";
    return [
      sheet(wine),
      line(peach, 1.5, "M18 17H222V343H18Z"),
      cut(gold, spark(37,36,8)+spark(203,36,8)+spark(37,324,8)+spark(203,324,8)),
      at(110, 156, -10, .95,
        box(ink, -87, -95, 182, 210, 8), box(peach, -87, -110, 178, 217, 8),
        box(paper, -78, -87, 172, 188, 6),
        line(peach, 2, repeat(4, i=>`M-71 ${78 + i * 6}H90`)),
        box(moss, -87, -119, 182, 196, 7),
        line(gold, 2, "M-61 -108H83V63H-61ZM-72 -119V77M-67 -119V77"),
        ...[rose, gold, moss, peach].map((c,i)=>cut(c,`M${-59+i*38} 95h22v${58+i%2*21}l-11 -14l-11 14Z`)),
        cut(paper, "M-25 21Q-32 -51 63 -94L53 -50L32 -37L44 -37L22 -8L3 -3L10 3Z"),
        line(gold, 2.5, "M-50 53L50 -79"),
        disc(rose, 48, 24, 21), star(48, 24, 1.3, gold)),
    ];
  },

  "2019-the-irishman": () => {
    const brick = "#a73c32", wine = "#682634", black = "#232331", yellow = "#d8a553";
    return [
      sheet(brick),
      line(wine, 4, repeat(10,i=>`M0 ${17+i*38}H240M${19+i%2*45} ${17+i*38}v38m90 -38v38`)),
      cut(black, "M0 296L82 249L81 223H159V249L240 296V360H0Z"),
      cut(paper, "M82 229L120 261L159 229L139 360H101Z"),
      cut(wine, "M104 263H136L127 285L137 360H103L113 285Z"),
      ring(black, 120, 140, 64, 31), ring(yellow, 120, 137, 62, 22), ring(paper, 120, 137, 68, 3),
      cut(yellow, "M53 63L77 35H164L187 63L181 112L158 131L75 131L58 111Z"),
      cut(black, "M65 66L84 45H156L175 66V102L154 120H85L65 103Z"),
      line(yellow, 3, "M120 55L93 81L120 109L147 81ZM93 81H147M120 55V109"),
      cut(paper, spark(67,51,17)+spark(176,105,7)),
    ];
  },

  "2019-jojo-rabbit": () => {
    const green = "#478470", pale = "#bed399", black = "#233933";
    return [
      sheet(pale), disc(gold, 120, 137, 99),
      cut(green, "M0 222L24 246L17 190L51 237L64 196L95 249L202 230L213 174L224 224L240 182V360H0Z"),
      cut(paper, "M37 301Q18 220 99 191L90 152L62 112L33 66Q68 52 116 131Q94 61 124 24Q152 59 137 132Q176 137 192 179Q177 201 147 193L163 298Z"),
      cut(red, "M108 146Q84 94 48 73Q74 111 108 146ZM127 46Q115 79 128 119Q137 83 127 46Z"),
      disc(black, 158, 158, 5), disc(black, 189, 177, 4), disc(paper, 37, 268, 19),
      cut(black, "M0 318L12 287L38 305L59 260L62 295L83 275L101 309L117 275L137 317L184 262L177 312L215 289L212 316L240 274V360H0Z"),
      at(183, 95, 28, 1,
        cut(red, "M0 0C-39 -76 -54 -12 -15 -4C-48 7 -14 42 0 3C19 42 48 6 15 -4C50 -10 43 -73 0 0"),
        line(black, 3, "M0 12V-10L-10 -21M0 -10L10 -21")),
    ];
  },

  "2019-once-upon-a-time-in-hollywood": () => {
    const plum = "#42244a", coral = "#ec6453", lilac = "#8e4e77";
    const palm = (x, y, k) => at(x, y, 0, k,
      cut(plum, "M-22 290Q4 120 -3 0H4Q17 148 -7 290Z"),
      ...[-90,-48,-11,32,74,116,151].map(a => group(`rotate(${a})`, cut(plum, "M0 0Q19 -52 66 -17Q39 -23 0 0Z"))));
    return [
      sheet(coral), disc(gold, 134, 133, 99),
      cut(lilac, "M0 205L80 149L148 161L211 119L240 140V360H0Z"),
      cut(plum, "M0 227L126 185L240 190V360H0Z"),
      palm(41, 69, 1.2), palm(206, 135, .74),
      star(151, 80, 4.6, paper), star(151, 80, 3.5, coral),
      line(coral, 4, "M111 360L132 187M179 360L137 187"),
      at(113, 266, -5, 1,
        cut(coral, "M-96 -31L-58 -12L-46 -55H45L57 -12L96 -31L84 24H-84Z"),
        cut(plum, "M-51 -19L-42 -48H41L50 -19ZM-69 21H-45V34H-69ZM45 22H69V34H45Z"),
        box(paper, -91, 11, 182, 8), box(gold, -21, -2, 42, 11),
        disc(paper, -72, -6, 9), disc(paper, 72, -6, 9)),
    ];
  },

  "2019-joker": () => {
    const wine = "#772836", green = "#23635b", suit = "#c72b32";
    return [
      sheet(green), disc(gold, 120, 93, 65),
      pair(() => [
        cut(ink, "M0 15L37 50V121L81 99V360H0Z"),
        cut(gold, "M9 65L23 74V98L9 91ZM44 135L68 123V142L44 155Z"),
      ]),
      cut(wine, "M74 121H166L240 314V360H0V314Z"),
      cut(suit, repeat(11, i => `M${74-i*8} ${121+i*20}h${92+i*16}l4 11h-${100+i*16}Z`)),
      line(paper, 4, "M0 249L76 101L84 108M240 249L164 101L156 108"),
      at(120, 92, -11, 1,
        cut(paper, "M-44 -49Q0 -72 44 -49L50 12Q34 70 0 65Q-34 70 -50 12Z"),
        cut(green, "M-36 -8L-24 -34L-11 -8ZM-34 1L-24 20L-12 1ZM12 -8L25 -34L37 -8ZM12 1L25 20L37 1Z"),
        disc(suit, 0, 10, 11),
        cut(suit, "M-32 19Q0 50 32 19Q0 73 -32 19Z")),
      cut(gold, "M110 203L159 191L161 216L109 229L99 218ZM70 250L125 240L121 266L66 276Z"),
    ];
  },

  "2020-judas-and-the-black-messiah": () => {
    const navy = "#181927", ochre = "#dc9134", orange = "#b8412a";
    return [
      sheet(ochre), disc(orange, 119, 136, 99),
      cut(navy, "M0 39L44 57L85 79Q120 66 155 79L196 48L240 38L212 150L185 210L146 226L134 254H106L94 226L55 210L28 150Z"),
      pair(() => [
        cut(orange, "M13 59L73 86L41 111Z"),
        cut(gold, "M44 115L102 142Q70 159 44 115"),
        cut(navy, "M67 122L74 144L79 128Z"),
        line(orange, 2.5, "M89 188L19 166M87 194L22 190M92 201L26 214"),
      ]),
      cut(ochre, "M98 177Q120 164 142 177L120 196Z"),
      cut(orange, "M0 250L240 229V360H0Z"),
      at(122, 272, 58, 1,
        box(navy, -40, -74, 80, 80, 20), disc(paper, 0, -51, 11),
        cut(navy, "M-14 0H14V20L8 28L19 42L10 55L17 64L0 93L-14 83Z"),
        line(ochre, 2, "M-6 11V72")),
    ];
  },

  "2022-all-quiet-on-the-western-front": () => {
    const steel = "#465a59", green = "#839788", coal = "#212f36";
    return [
      sheet(steel), cut(coal, "M0 0H240V146L162 240L0 203Z"),
      pair(() => [
        cut(green, "M0 0H51L120 90V360H0Z"),
        cut(steel, "M0 78L81 118L101 71L60 36L12 20ZM0 194H84V244H0Z"),
        line(coal, 3, "M0 186H86V292H0M7 243L41 268L85 243M9 202H71"),
        disc(coal, 44, 253, 6),
        line(paper, 1.5, "M14 69L70 93L79 76M27 41L53 56"),
      ]),
      box(steel, 104, 105, 32, 255), draw(4, i => disc(coal, 120, 132 + i * 62, 9)),
      at(115, 94, -7, 1,
        box(paper, -44, -19, 88, 38),
        line(coal, 2, repeat(9,i=>`M${-35 + i*9} -9l-2 17`)),
        line(red, 4, "M-45 13L45 -12")),
      cut(red, "M141 174Q118 132 156 127Q186 104 198 148Q225 187 184 193Q164 217 141 174"),
      disc(coal, 170, 162, 16), rays(paper, 170, 162, 10, 6, 10, 2),
    ];
  },

  "2022-top-gun-maverick": () => {
    const sky = "#498fa9", blue = "#244d69", orange = "#eb6d37";
    return [
      sheet(sky), disc(gold, 120, 157, 91),
      cut(blue, "M0 140L28 114L74 191L96 156L157 211L201 139L240 175V360H0Z"),
      cut(ink, "M0 187L98 225H142L240 185V360H0Z"),
      cut(blue, "M103 226H137L222 360H18Z"),
      cut(paper, "M118 234H122L123 249H117ZM115 263H125L127 289H113ZM110 312H130L134 360H106Z"),
      at(120, 108, -10, 1,
        line(ink, 7, "M-107 -42Q0 -50 107 -42M-26 -14Q0 -33 26 -14"),
        ...[1,-1].map(k=>group(`scale(${k} 1)`,
          cut(ink, "M17 -37Q66 -56 101 -39C119 18 71 85 30 43Q0 17 17 -37"),
          cut(orange, "M22 -31Q66 -47 94 -34Q103 5 74 30L61 6L42 23L17 7Z"),
          cut(gold, "M27 -26L80 -29L42 -19Z"),
          line(paper, 2, "M27 11L42 -5L63 8L87 -12")))),
      line(gold, 3, "M8 297L93 233M232 297L147 233", "5 11"),
    ];
  },

  "2022-elvis": () => {
    const pink = "#e7557b", pool = "#55bab6", night = "#30233e";
    return [
      sheet(night),
      cut(pool, "M0 0H173L0 302Z"), cut(pink, "M240 58L28 360H240Z"),
      star(72, 73, 5.5, gold), star(72, 73, 4.1, night),
      at(96, 227, 24, 1,
        cut(night, "M0 95Q-90 94 -77 31C-68 -3 -31 1 -56 -37Q-70 -91 0 -81Q70 -91 56 -37C31 1 68 -3 77 31Q90 94 0 95"),
        cut(gold, "M0 86Q-77 86 -67 28C-49 0 -31 6 -46 -38Q-61 -81 0 -73Q61 -81 46 -38C31 6 49 0 67 28Q77 86 0 86"),
        box(night, -12, -175, 24, 174), box(paper, -17, -209, 34, 53, 6),
        draw(3, i => line(gold, 4, `M-25 ${-196 + i * 15}h50`)),
        disc(night, 0, -13, 25), box(night, -35, 35, 70, 12),
        line(paper, 1.3, repeat(6, i => `M${i * 3 - 8} -170V42`))),
      cut(paper, spark(208,119,15)+spark(61,149,11)+spark(188,291,17)+spark(210,315,7)),
    ];
  },

  "2023-killers-of-the-flower-moon": () => {
    const black = "#201d2c", earth = "#8f4137", light = "#f6ca8a";
    const flower = (x,y,k) => at(x, y, 0, k,
      draw(8, i=> group(`rotate(${45 * i})`, oval(paper, 0, -23, 9, 19))),
      disc(red, 0, 0, 13), disc(black, 0, 0, 8));
    return [
      sheet(earth), disc(light, 117, 111, 89), disc(red, 117, 111, 61),
      ...[[71,180,.7],[165,204,1],[213,177,.5]].map(([x,y,k])=>at(x,y,0,k,
        line(black, 8, "M-38 0L-6 -155H6L38 0M-16 -121H16M-24 -76H24M-34 -30H34"),
        line(black, 3, "M-33 -31L24 -75L-15 -121L7 -158M33 -30L-24 -76L15 -121L-7 -158"))),
      cut(black, "M0 162Q127 192 240 160V360H0Z"),
      line(light, 3, "M0 341Q62 321 52 214M60 360Q43 315 175 257M66 345L211 323"),
      flower(50,219,.87), flower(103,290,.84), flower(174,245,1.48),
      cut(earth, "M63 325Q15 318 11 279Q49 286 63 325ZM135 323Q176 290 202 301Z"),
    ];
  },

  "2023-barbie": () => {
    const pink = "#f764a9", rose = "#cd226d", pale = "#ffd1df", sky = "#6dcac6";
    return [
      sheet(sky), disc(paper, 165, 82, 52),
      cut(pink, "M0 114L113 46L240 114V360H0Z"), cut(rose, "M0 111L113 42L240 111V128L113 61L0 128Z"),
      box(pale, 18, 130, 204, 117), box(rose, 31, 143, 81, 103), box(rose, 127, 143, 80, 103),
      cut(sky, "M18 316Q129 280 240 308V339Q126 321 18 336Z"),
      line(paper, 4, "M113 85V119M95 102H131M0 250H240"),
      // The shoe balances on its tip above the pool.
      at(118, 212, 14, 1,
        cut(rose, "M-83 -93Q-59 -106 -38 -92L19 12L72 7L115 35L98 49H25Q-6 49 -27 5L-54 -35L-63 66H-72L-74 -33Z"),
        cut(pink, "M-83 -93L-43 -87Q-15 36 69 9L114 34L26 42Q-5 42 -16 2Q-60 -66 -74 -42Z"),
        line(paper, 3, "M-80 -88Q-63 -100 -43 -90M38 30L71 20L93 30")),
      cut(paper, spark(62,112,16)+spark(203,157,14)+spark(123,281,10)),
    ];
  },

  "2024-dune-part-two": () => {
    const dark = "#382234", umber = "#842e2a", flame = "#eb6029";
    return [
      sheet(flame), disc(gold, 168, 58, 36), disc(umber, 171, 54, 31),
      cut(umber, "M0 185L93 132L162 142L240 101V360H0Z"),
      // Concentric rows fade into the mouth of the sandworm.
      at(106, 187, -10, 1,
        disc(dark, 0, 0, 110), disc(umber, 0, 0, 99), disc(dark, 0, 0, 88),
        rays(gold, 0, 0, 100, 80, 62, 3),
        rays(flame, 0, 0, 82, 58, 65, 2.5),
        rays(umber, 0, 0, 62, 38, 47, 3.5),
        ring(umber, 0, 0, 40, 3)),
      cut(gold, "M0 293L113 251L63 281L240 202V360H0Z"),
      cut(flame, "M0 313L240 212L109 284L240 251V360H0Z"),
      cut(dark, "M0 338L132 309L102 320L240 273V360H0Z"),
      line(gold, 1.5, "M0 82L61 59M39 59L99 38M0 71L21 63M178 321L240 303"),
    ];
  },

  "2025-marty-supreme": () => {
    const sea = "#287478", dark = "#183945", tangerine = "#fe7322";
    return [
      sheet(sea), cut(dark, "M0 0H240V77L0 185Z"),
      cut(paper, "M0 170L240 65V76L0 187Z"),
      line(paper, 4, "M0 272L240 158M0 291L240 177M155 360L240 316"),
      line(paper, 2, repeat(24, i => `M${i * 10} ${272 - i*4.75}v20`)),
      at(133, 192, 34, 1,
        box(ink, -16, 41, 32, 121, 8), box(gold, -13, 46, 26, 110, 6),
        box(dark, -6, 61, 12, 92), oval(gold, 4, 8, 77, 92), oval(ink, 0, 0, 77, 92),
        oval(red, 0, -5, 72, 78), line(paper, 3, "M-61 10Q-62 -31 -40 -52")),
      disc(tangerine, 62, 70, 43), ring(paper, 62, 70, 32, 2),
      line(paper, 2, "M30 69H94M38 50Q62 60 86 50M38 90Q62 80 86 90M62 38C40 49 40 91 62 102C84 91 84 49 62 38Z"),
      cut(paper, spark(100,48,12)+spark(163,131,8)),
    ];
  },

  "2021-dune": () => {
    const sand = "#e8ac63", stone = "#7e4433", spice = "#be5a26", sun = "#ffe6a9";
    return [
      sheet(sand), disc(sun, 123, 121, 99),
      line(stone, 2.3, "M12 51H56M187 92H240M205 98H224M0 142H34"),
      at(116, 108, 13, 1,
        cut(ink, "M0 -36L6 -17L77 -45L86 -40L12 -10L98 0L102 8L9 -2L68 37L62 40L6 8L4 34L-5 34L-7 9L-63 40L-68 37L-11 -2L-101 8L-97 0L-12 -10L-86 -40L-78 -45L-6 -18Z"),
        oval(sun, 0, -15, 3, 7)),
      cut(stone, "M0 248L22 208V181H46V161H96V189H112V204H146V190H207V177H240V360H0Z"),
      line(sun, 3, "M31 185V208M56 170V192M64 170V192M72 170V192M162 194V211M172 194V211"),
      cut(sun, "M0 208Q157 273 240 181V360H0Z"),
      cut(spice, "M0 212Q178 287 240 190V360H0Z"),
      cut(sand, "M0 317Q80 219 240 302V360H0Z"),
      cut(stone, "M0 326Q74 228 240 325V360H0Z"),
      line(sun, 2, "M48 330Q108 288 207 329", "4 6"),
    ];
  },

  "1954-seven-samurai": () => {
    const fog = "#d3d1b5", grey = "#6c7974", night = "#202d30";
    const hat = (x, y, k) => at(x, y, 0, k,
      cut(night, "M-58 0L0 -38L58 0Q0 24 -58 0"), cut(paper, "M-49 -2L0 -34L48 -2Q0 6 -49 -2"),
      line(grey, 1.8, "M-26 -4L0 -34L34 -4M-7 0L0 -34L14 -2M-20 -16H20"));
    return [
      sheet(fog), disc(red, 135, 106, 85),
      cut(grey, "M0 175L83 99L161 167L240 103V360H0Z"),
      cut(night, "M0 186L132 224L240 164V360H0Z"),
      line(night, 6, "M21 0L56 234M240 25L189 299M45 0L63 185"),
      cut(night, "M32 83L7 30L7 74ZM48 109L95 56L72 100ZM224 126L171 69L184 108ZM204 184L234 90L232 154Z"),
      line(paper, 1.6, repeat(45, i => `M${i * 53 % 257} ${i * 43 % 350}l-13 50`)),
      hat(129, 145, .48), hat(71, 191, .56), hat(183, 188, .56),
      hat(133, 228, .72), hat(48, 255, .72), hat(198, 274, .72), hat(113, 316, 1.04),
    ];
  },

  "1966-the-good-the-bad-and-the-ugly": () => {
    const clay = "#b64423", rust = "#732b27", black = "#2c2023";
    const hat = (x,y,k,a) => at(x,y,a,k,
      cut(black, "M-40 -5L-32 -44L-9 -49L16 -43L28 -44L40 -4Z"),
      line(gold, 6, "M-38 -15Q-4 -5 36 -15"), oval(black, 0, 0, 74, 12));
    return [
      sheet(gold), cut(clay, "M0 125L240 56V360H0Z"), cut(rust, "M0 264L240 188V360H0Z"),
      disc(paper, 54, 67, 41), disc(gold, 196, 158, 48), disc(clay, 53, 243, 45),
      hat(140, 67, 1.24, -9), hat(78, 169, .98, 9), hat(162, 255, .93, -11),
      cut(black, "M0 313L240 283V360H0Z"),
      cut(gold, "M42 281H51V312H42ZM33 288H60V295H33ZM205 290L210 270L217 272L213 289ZM202 272L224 277L223 282L201 277Z"),
      line(clay, 2, "M24 338L171 318M106 340L232 318M38 321L104 312"),
    ];
  },

  "1981-das-boot": () => {
    const black = "#152635", steel = "#39606c", glow = "#8abcd0";
    return [
      sheet(black), disc(steel, 120, 135, 106), disc(black, 120, 135, 95),
      disc(glow, 120, 135, 82),
      draw(16, i => group(`rotate(${22.5*i} 120 135)`, disc(paper, 120, 35, 2.5))),
      cut(steel, "M39 118Q65 134 98 117Q134 99 160 115L201 126A82 82 0 0 1 39 118Z"),
      line(paper, 3, "M44 98Q68 125 104 103M130 104Q156 91 195 109"),
      cut(black, "M54 143Q78 132 108 133V115H125V133Q175 134 186 146Q175 161 88 159L58 149Z"),
      line(black, 3, "M113 123V95H120M67 151V128"),
      line(glow, 2, "M82 145H158M65 170H146M121 181H174"),
      // Pressure dial below the rivets.
      disc(steel, 120, 343, 87), disc(black, 120, 343, 79),
      draw(21, i => group(`rotate(${i * 9 - 90} 120 343)`, line(i > 15 ? red : paper, 3, "M120 273V286"))),
      cut(red, "M113 342L171 295L126 346Z"), disc(paper, 120, 343, 7),
    ];
  },

  "1983-scarface": () => {
    const black = "#181b24", ruby = "#c61e2d";
    return [
      sheet(paper), cut(black, "M120 0H240V360H120Z"),
      disc(ruby, 120, 118, 88), ring(paper, 120, 118, 67, 2),
      line(paper, 2, "M53 118H187M65 80Q120 112 175 80M65 156Q120 124 175 156M120 51C58 76 58 161 120 185C182 161 182 76 120 51Z"),
      cut(black, "M22 360Q57 261 58 100L70 102Q76 265 56 360Z"),
      at(62, 103, 0, .98,
        ...[-110,-53,-5,39,89,134,185].map(a=>group(`rotate(${a})`,
          cut(black, "M0 0Q26 -53 84 -20L53 -18L60 -10L34 -15L42 -5L18 -10Z")))),
      cut(paper, "M120 198H143V223H164V247H185V271H206V295H240V360H120Z"),
      cut(black, "M120 198H97V223H76V247H55V271H34V295H0V360H120Z"),
      cut(ruby, "M0 347L240 243V250Z"),
    ];
  },

  "1989-do-the-right-thing": () => {
    const sky = "#62b0b8", brown = "#8e342a";
    return [
      sheet(sky), disc(gold, 120, 112, 88), rays(paper, 120, 113, 124, 94, 26, 3),
      cut(red, "M0 18L65 54V142L108 175L142 160L169 80L240 36V360H0Z"),
      pair(() => [
        cut(brown, "M0 28L35 47V185H0Z"),
        cut(ink, repeat(3,i=>`M13 ${51+i*37}l11 6v22l-11 -6ZM43 ${65+i*37}l14 7v23l-14 -7Z`)),
      ]),
      box(ink, 48, 145, 144, 80, 11), box(gold, 61, 157, 118, 34),
      box(ink, 14, 176, 212, 144, 10), box(paper, 23, 185, 194, 37),
      line(ink, 4, repeat(24,i=>`M${30+i*6} 193v${i%4?10:20}`)),
      disc(red, 196, 203, 12),
      ...[69, 171].map(x=>[
        disc(sky, x, 269, 42), disc(ink, x, 269, 38), ring(red, x, 269, 32, 5),
        ring(gold, x, 269, 24, 4), disc(paper, x, 269, 16),
      ]),
      line(gold, 4, "M20 335H220M35 344H205"),
    ];
  },

  // The ten holes in the harmonica cut across the track to Sweetwater.
  "1968-once-upon-a-time-in-the-west": () => {
    const peach = "#f6bd71", shale = "#bf522d", shade = "#4a2631";
    return [
      sheet(peach), disc(paper, 92, 104, 80),
      cut(shale, "M0 68L38 80L52 125L107 146L124 116L134 52H149L156 87H166L179 130L204 111L224 43L240 37V360H0Z"),
      cut(shade, "M0 154L103 167L240 134V173H0ZM132 118L145 59L149 102L161 136ZM213 116L233 61L240 135L197 148Z"),
      cut(shade, "M20 74L48 57L79 74V80H20ZM25 83H74V121H25Z"),
      line(shade, 4, "M31 119V166M68 119V166M31 119L68 159M68 119L31 159M76 99H96V124"),
      line(peach, 2, "M35 84V118M41 84V118M47 84V118M25 108H74"),
      cut(shade, "M93 169L0 285V329L100 169ZM104 169L229 360H240V332L110 169Z"),
      cut(paper, "M98 169L0 310V317L101 169ZM103 169L216 360H225Z"),
      line(shade, 4, "M71 183H130M63 191H140M54 203H150M41 219H165M17 244H187M0 271H213M0 316H240"),
      at(122, 257, -15, 1,
        box(shade, -111, -28, 222, 67, 6), box(paper, -111, -29, 222, 51, 6),
        box(peach, -108, -12, 216, 32),
        cut(shade, repeat(10, i => `M${i * 20 - 97} -8h14v21h-14Z`)),
        disc(shale, -100, -21, 3), disc(shale, 100, -21, 3)),
    ];
  },

  // The anklet in the strip of light above the signed policy.
  "1944-double-indemnity": () => {
    const black = "#1d2030", blue = "#4a697a", amber = "#eda54b";
    return [
      sheet(black),
      cut(blue, repeat(6, i => `M0 ${41 + i * 40}l240 -84v23L0 ${64 + i * 40}Z`)),
      line(black, 3, "M27 0V250M216 0V250"),
      at(127, 275, 14, 1,
        box(black, -96, -58, 194, 126), box(amber, -93, -62, 186, 123), box(paper, -88, -67, 180, 121),
        cut(black, "M-75 -52H70V-43H-75ZM-75 -38H0V-34H-75Z"),
        line(blue, 2, repeat(7, i => `M-75 ${i * 6 - 27}h${i % 3 ? 144 : 114}`)),
        line(black, 1.6, "M-81 40H77M15 33Q59 -2 31 30T56 22L53 35L76 17"),
        line(red, 5, "M-64 26L-46 44M-49 25L-67 42")),
      cut(paper, "M78 0H161Q120 74 171 144L120 184L48 185L103 143Q119 110 78 0Z"),
      cut(amber, "M78 0H104L127 136L103 145Q119 110 78 0Z"),
      cut(black, "M0 75L240 4V27L0 98ZM0 115L240 44V67L0 138Z"),
      line(black, 9, "M102 128L158 111"), line(amber, 4, "M102 128L158 111"),
      disc(red, 127, 123, 8), cut(paper, spark(130, 118, 6)),
      cut(red, "M24 193L90 150L117 161L159 126L181 150L177 213H170L159 159Q142 161 112 206H25Z"),
      cut(black, "M24 193L82 159L107 185L164 140L178 151Q145 149 111 202H24Z"),
    ];
  },

  // A black enamel falcon above the cables of the Golden Gate.
  "1941-the-maltese-falcon": () => {
    const black = "#101c28", steel = "#315063", jade = "#63a6a0", rust = "#bc3d28";
    return [
      sheet(jade), disc(paper, 123, 124, 103),
      cut(steel, "M0 233L74 197L115 214L186 183L240 211V360H0Z"),
      line(rust, 7, "M28 171V293M212 156V302M0 253L240 242"),
      line(rust, 3, "M0 205L28 176Q130 301 212 161L240 191"),
      line(rust, 1.5, "M37 186V252M46 196V252M55 206V252M64 214V252M176 209V245M185 198V245M194 187V245M203 174V245"),
      line(jade, 2, "M0 274H82M17 282H96M145 266H238M161 271H197M0 311H71M121 328H233"),
      cut(black, "M59 261L79 187L71 143L87 96L109 80L100 59L123 41L153 46L163 60Q186 61 176 87L158 77L136 100Q181 145 153 205L144 223L146 251L171 267V281H76V269L111 249L101 209Z"),
      cut(steel, "M76 224L94 112L120 93L137 116L91 193L102 157ZM147 120L159 157L142 209L124 199L148 170ZM107 61L127 49L145 54L130 63L115 85ZM135 250L127 218L140 229Z"),
      line(jade, 1.6, "M102 123L90 173M114 119L99 164M127 114L115 139M119 204L128 214"),
      disc(gold, 144, 61, 4), cut(paper, spark(146, 58, 6)),
      box(black, 49, 278, 142, 26, 4), box(black, 41, 308, 158, 10, 2),
      line(gold, 1.6, "M60 284H178M77 298H160"),
    ];
  },

  // A roll of film unspools over a Beverly Hills pool.
  "1950-sunset-boulevard": () => {
    const night = "#2a2039", rose = "#e7615e", blue = "#33889b", aqua = "#8fdbca";
    const palm = (x, y, a, k) => at(x, y, a, k,
      cut(night, "M-2 0Q-12 110 -4 188H9Q-5 130 3 0Z"),
      ...[-140, -90, -42, 5, 58, 105, 151].map(angle => group(`rotate(${angle})`,
        cut(night, "M0 0Q23 -32 64 -1L41 -4L43 1L29 -4L30 0L14 -2Z"))));
    return [
      sheet(rose), disc(gold, 119, 105, 85),
      cut(night, "M0 181V140L26 116L51 132V114L77 91L102 114V140H164V129L183 111L207 129V154H223V144H240V198H0Z"),
      cut(gold, "M64 120H74V141H64ZM82 120H92V141H82ZM108 147H120V171H108ZM130 147H142V171H130ZM179 137H190V162H179Z"),
      palm(15, 45, -6, .95), palm(193, 68, -14, 1.13),
      cut(blue, "M0 198H240V360H0Z"),
      cut(aqua, "M0 197H240V208H0ZM0 241L170 223L78 241ZM149 312L240 289V302ZM32 318L104 303L67 321Z"),
      cut(rose, "M66 214H175L144 218H90ZM51 228H139L74 237ZM105 250H182L142 260ZM70 268H139L96 283Z"),
      line(night, 57, "M-21 194C164 182 -34 351 254 324"),
      line(paper, 6, "M-22 173C138 162 -51 378 254 344M-22 216C157 209 13 332 254 303", "7 6"),
      line(rose, 26, "M-21 194C164 182 -34 351 254 324", "39 5"),
    ];
  },

  // The railway clock looms over a deserted street just before twelve.
  "1952-high-noon": () => {
    const charcoal = "#372733", clay = "#ba542d", warm = "#efac4c";
    return [
      sheet(warm), disc(clay, 120, 119, 104), disc(charcoal, 120, 119, 97),
      disc(paper, 120, 119, 90), rays(charcoal, 120, 119, 85, 80, 60, 1.4),
      rays(charcoal, 120, 119, 85, 68, 12, 5),
      cut(charcoal, "M115 125L119 52L127 123Z"),
      cut(red, "M117 130L104 37L124 128Z"), disc(charcoal, 120, 119, 7),
      cut(clay, "M0 203L96 237H153L240 195V360H0Z"),
      cut(paper, "M0 348L116 230H133L218 360H0Z"),
      cut(charcoal, "M0 138L41 159V182L76 194V206L99 212V237L0 306ZM240 139L197 164V186L165 202V209L146 215V239L240 304Z"),
      line(clay, 4, "M20 165V258M35 177V246M58 203V223M80 216V241M205 191V251M220 180V269M176 211V230M0 200L100 223M146 225L240 196"),
      line(charcoal, 3, "M0 195L87 215M143 220L240 188"),
      cut(clay, "M0 338L111 266L95 306L240 287L196 345L0 360Z"),
      star(117, 295, 4.9, charcoal),
      draw(5, i => group(`rotate(${i * 72} 117 295)`, disc(charcoal, 117, 245, 6))),
      ring(warm, 117, 295, 16, 2), disc(warm, 117, 295, 8),
    ];
  },
};
