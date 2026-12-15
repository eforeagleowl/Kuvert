// The contemporary winners. Cut each scene on the same 240 × 360 sheet.
// The shared border and grain are applied in illustratedFilm.
import { s } from "../../ui/dom.js";

const cut = (fill, d) => s("path", { fill, d });
const line = (stroke, width, d) => s("path", { fill: "none", d, stroke, "stroke-width": width });
const sheet = (fill) => s("rect", { fill, width: 240, height: 360 });
const disc = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
const oval = (fill, cx, cy, rx, ry) => s("ellipse", { fill, cx, cy, rx, ry });
const group = (transform, ...marks) => s("g", { transform }, ...marks);
const draw = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const repeat = (n, fn) => draw(n, fn).join("");
const spark = (x, y, r) => `M${x} ${y - r}q0 ${r} ${r * .7} ${r}q${-r * .7} 0 ${-r * .7} ${r}q0 ${-r} ${-r * .7} ${-r}q${r * .7} 0 ${r * .7} ${-r}Z`;

// The two sides of Boston share a single red moon. Turn the sheet upside down.
function departed() {
  const black = "#12232f", chalk = "#ffe5bc", red = "#ea422c";
  const bank = (ink, light) => [
    cut(ink, "M0 0H240V51H213V79H195V58H182V99H160V66H151V55H130V77H123V91L119 113L115 91V77H108V49H84V88H74V122L70 129H58V71H42V45H26V86H0Z"),
    line(light, 1.7, "M14 44V79M19 55V79M65 82V123M70 103V115M116 62V70M165 49V95M171 63V95M178 76V95M207 45V68"),
    line(red, 2, "M93 66V21M148 33V47M153 33V42M33 43V26"),
    line(ink, 3, "M72 165C27 166 10 113 56 105C80 101 93 140 56 140C28 140 43 86 0 93"),
    cut(ink, "M40 179C51 127 103 117 143 142L156 145Q150 124 167 131Q176 133 175 145L194 155L219 175L198 179L170 174L180 179H149L137 168L97 175L109 180H56Z"),
    cut(light, "M65 175L88 152L82 169L101 172L69 176M159 137Q171 131 168 147ZM199 170L224 159L204 171ZM198 172L230 169L204 174Z"),
    disc(red, 186, 157, 3.1),
  ];
  return [
    sheet(chalk), cut(black, "M0 180H240V360H0Z"), disc(red, 120, 180, 100),
    bank(black, chalk), group("rotate(180 120 180)", bank(chalk, black)),
  ];
}

// A coin caught on its edge above the empty filling station.
function noCountry() {
  const ink = "#342435", clay = "#c14d2d", gold = "#eda442", sand = "#ffe3a2";
  return [
    sheet(gold), line(sand, 1.5, "M0 94H80M12 100H61M147 139H240M174 145H213M180 39H240"),
    group("translate(119 110) rotate(31)",
      oval(ink, 5, 0, 53, 85), oval(sand, -4, 0, 53, 85),
      oval(clay, -4, 0, 48, 78), oval(gold, -4, 0, 46, 75),
      cut(clay, "M-29 52L-18 20L-28 9L-26 -3L-34 -6L-26 -26Q-30 -57 3 -59Q32 -56 29 -20L23 -6L27 10L15 18L27 42L14 53L-5 44Z"),
      cut(ink, "M-24 51L-7 17L-19 12L-4 13L14 4L9 22L22 43L12 48L-5 39ZM-26 -47Q20 -80 26 -23L15 -27L10 -9L4 -27L-24 -35Z"),
      cut(sand, "M-26 -28L-11 -26L-22 -23ZM-29 -6L-24 -17L-23 -5M13 -17Q23 -23 16 -6Z"),
      line(sand, 1.5, repeat(19, i => `M${Math.round(53 * Math.sqrt(1 - ((i - 9) / 10) ** 2)) - 2} ${(i - 9) * 8.5}h7`)),
    ),
    cut(clay, "M0 225L21 222L28 191L55 191L68 220L107 234L186 221L240 193V360H0Z"),
    cut(ink, "M0 271L240 242V360H0ZM0 231H71V266H0ZM54 216H148V224H54ZM60 220H65V272H60ZM135 220H139V270H135Z"),
    cut(sand, "M0 238H44V260H0ZM50 238H63V269H50ZM53 212H148V216H53Z"),
    line(ink, 2, "M20 237V262M193 280V166M178 180H209M240 180Q205 188 193 180Q165 210 0 198"),
    cut(clay, "M94 265V237L98 232H109L113 237V265Z"), cut(sand, "M97 237H110V247H97ZM0 294L240 270V274ZM210 328L240 322V325ZM61 360L167 337L98 360Z"),
  ];
}

// The halo of the quiz show and a suburban train coming through it.
function slumdog() {
  const violet = "#3b224f", pink = "#dd3861", mango = "#ffa32c", lemon = "#ffec9a", teal = "#13757b";
  return [
    sheet(pink),
    group("translate(121 136)",
      draw(22, i => group(`rotate(${i * 360 / 22})`, cut(mango, "M0 0L-26 -280H15Z"))),
      disc(violet, 0, 0, 103), disc(mango, 0, 0, 97), disc(violet, 0, 0, 89),
      draw(24, i => group(`rotate(${15 * i})`, cut(lemon, "M0 -102L3 -93L0 -86L-3 -93Z"))),
      cut(lemon, "M-55 -33C-54 -95 58 -96 57 -33C56 5 12 5 12 27H-16C-16 -11 23 -7 23 -35C23 -58 -20 -60 -23 -29Z"),
      disc(mango, -2, 50, 14),
    ),
    cut(teal, "M0 172L16 181V202L39 185L63 204V218L103 225L180 211V181L197 190V147H210V190L240 169V360H0Z"),
    line(violet, 2, "M15 120V262M0 135H35M0 142H35M15 135Q99 227 240 106M15 142Q89 232 240 130"),
    cut(violet, "M0 281L240 219V360H0Z"),
    cut(lemon, "M37 360L146 277L60 360ZM240 351L191 276L240 331ZM11 265L115 203Q120 199 136 199H185Q210 200 210 222V280H109L10 285Z"),
    cut(violet, "M10 266L112 207V280L10 286ZM120 217H199V249H120Z"),
    cut(pink, "M114 254H210V273H114ZM10 277L112 256V271L10 283Z"),
    cut(lemon, repeat(7, i => `M${101 - i * 14} ${220 + i * 7}l-8 4v${27 - i * 3}l8 -2Z`) + "M158 217H162V250H158Z"),
    disc(violet, 160, 209, 6), disc(mango, 160, 209, 4),
    disc(lemon, 128, 264, 6), disc(lemon, 196, 264, 6),
    line(teal, 3, "M105 348L213 323M132 320L200 307M149 302L189 294"),
  ];
}

// Baghdad held inside an hourglass. The last grains fall into an empty street.
function hurtLocker() {
  const night = "#173439", shadow = "#3c645e", sand = "#eab363", ivory = "#fff1c5", orange = "#e5662c";
  return [
    sheet(night),
    cut(shadow, "M0 0H22L86 360H0ZM220 0H240V360H153Z"),
    cut(ivory, "M35 37H205Q205 129 126 179Q205 232 205 323H35Q35 231 114 179Q35 123 35 37"),
    cut(sand, "M41 69H199Q190 131 120 175Q54 129 41 69"),
    disc(orange, 121, 108, 36),
    cut(night, "M57 110H73V91H89V111H95V79L99 61L103 79V114H111Q111 94 127 88Q143 94 143 114H150V97H167V106H186Q158 149 120 173Q86 151 57 110"),
    line(sand, 2, "M81 100V107M99 85V98M118 109V118M124 109V118M130 109V118M159 111V121"),
    cut(sand, "M41 283Q84 280 120 246Q159 282 199 283L204 321H36Z"),
    cut(orange, "M120 245L119 261L158 292L135 287L175 309L204 321H188L103 276Z"),
    cut(night, "M40 276L69 265V251H80V288H97V300L188 316H50ZM168 262H199V312H168Z"),
    line(orange, 3, "M120 176V204M120 209V220M120 227V231M120 237V240"),
    line(night, 1.6, "M70 263V217M63 228H77M70 228Q106 278 170 236M170 213V279M163 231H177"),
    cut(sand, "M21 23H219V37H21ZM21 323H219V337H21ZM35 14H205V20H35ZM35 340H205V346H35Z"),
    line(ivory, 1.5, "M28 45Q28 123 102 179Q29 239 28 314M212 45Q212 123 138 179Q211 239 212 314"),
  ];
}

// A crown hovers just out of reach of the BBC microphone.
function kingsSpeech() {
  const blue = "#23486a", ink = "#12263b", cream = "#ffe9bd", gold = "#eeb34b", red = "#d44432";
  return [
    sheet(blue), disc(ink, 120, 166, 102),
    line(gold, 1.3, "M0 165H240M0 173H240M0 181H240M0 189H240"),
    cut(gold, "M72 44L96 61L103 36L120 56L138 36L144 61L168 44L158 82H82Z"),
    draw(5, i => disc(cream, [72, 103, 120, 138, 168][i], [41, 33, 23, 33, 41][i], 4)),
    cut(gold, "M109 56L120 27L131 56ZM83 86H157V91H83Z"),
    cut(red, "M111 69L120 60L129 69L120 78ZM92 65L101 69L98 75L91 73ZM149 65L139 69L142 75L149 73Z"),
    line(cream, 8, "M55 151V205C55 283 185 283 185 205V151M120 264V330"),
    cut(gold, "M68 153A52 52 0 0 1 172 153V196A52 52 0 0 1 68 196ZM71 326H169V335H71ZM59 339H181V346H59Z"),
    cut(cream, "M76 153A44 44 0 0 1 164 153V196A44 44 0 0 1 76 196Z"),
    line(ink, 6, repeat(10, i => {
      const w = i === 0 || i === 9 ? 21 : i === 1 || i === 8 ? 33 : 38;
      return `M${120 - w} ${125 + 11 * i}h${2 * w}`;
    })),
    cut(gold, "M115 105H125V241H115Z"), disc(ink, 120, 176, 17), disc(red, 120, 176, 11),
    disc(gold, 55, 178, 9), disc(gold, 185, 178, 9),
    line(ink, 2.5, "M51 178H59M181 178H189M129 275V320M111 275V320"),
  ];
}

// Silent cinema. A terrier waits for his partner in the pool of light.
function artist() {
  const black = "#171b26", shadow = "#4b5059", grey = "#aea99f", white = "#fff1d8";
  return [
    sheet(black), cut(shadow, "M165 0H221L240 286L0 278Z"), cut(grey, "M180 0H212L226 282H5Z"),
    oval(white, 119, 283, 117, 39), oval(grey, 127, 293, 96, 14),
    group("rotate(-17 129 110)",
      cut(black, "M40 43Q120 27 200 43L182 150H58Z"),
      oval(shadow, 120, 43, 80, 11), oval(black, 120, 47, 76, 9),
      cut(shadow, "M60 57H78L85 126L73 128Z"),
      cut(white, "M54 123Q120 137 186 123L183 140Q120 153 57 140Z"),
      oval(black, 120, 149, 109, 13), line(shadow, 2, "M24 151Q101 164 209 151"),
    ),
    cut(black, "M65 251Q43 248 32 217Q47 232 80 237Q94 232 119 239L136 219L131 195L140 201L147 189L169 190L183 202H205L198 221L173 228L164 242L159 281L171 286V292H146L141 263H117Q103 265 87 259L75 280L83 287V292H52L62 273Z"),
    cut(white, "M73 249Q93 233 119 243L138 228L161 238L155 283L163 288H150L142 257Q108 267 96 251L78 256L71 279L75 288H59L68 275ZM152 194L167 195L180 207H200L194 218L170 224L164 232L142 224L159 214Z"),
    cut(black, "M132 192L159 193L145 218L135 210ZM194 202H207L201 213H196ZM115 260L108 282L116 288H95L100 260ZM137 262L134 281L141 286H123L124 262Z"),
    disc(black, 169, 205, 3), line(black, 1.6, "M181 217H196"),
  ];
}

// A science-fiction location scout. Six stars above Tehran's Azadi Tower.
function argo() {
  const plum = "#382844", vermilion = "#ce382f", orange = "#f58039", sand = "#ffdfa0", chalk = "#fff1cc";
  return [
    sheet(plum), disc(vermilion, 149, 97, 76),
    group("rotate(-24 149 97)",
      oval(sand, 149, 97, 137, 23), oval(plum, 149, 97, 118, 17),
      cut(orange, "M73 97A76 76 0 0 1 225 97Q156 120 73 97"),
      cut(vermilion, "M78 71Q144 94 218 65L223 80Q139 102 75 82Z"),
    ),
    cut(chalk, spark(34, 44, 12) + spark(59, 22, 5) + spark(58, 68, 7) + spark(191, 161, 9) + spark(215, 128, 6) + spark(32, 175, 7)),
    cut(orange, "M0 218L61 159L90 187L143 143L184 199L203 185L240 207V360H0Z"),
    cut(vermilion, "M0 219L85 188L131 218L203 185L240 211V360H0Z"),
    cut(chalk, "M33 279Q95 223 84 131H156Q145 220 207 279H150Q137 216 120 207Q103 216 90 279Z"),
    cut(sand, "M84 131L107 134Q118 226 73 271L34 280Q96 216 84 131M120 207L138 183Q144 238 183 275H149Q137 220 120 207"),
    line(plum, 1.4, "M84 138H156M87 144H153M103 172Q120 182 137 172M99 183Q120 204 141 183"),
    cut(plum, "M0 271H240V360H0Z"),
    ...[0, 1].map(i => group(i ? "translate(0 272)" : "translate(0 253) rotate(-10)",
      cut(plum, "M0 0H250V25H0Z"),
      cut(chalk, repeat(7, j => `M${j * 39} 3h19l${i ? -15 : 15} 19h-19Z`)),
    )),
    line(sand, 2, "M16 311H224M16 334H224M69 311V334M153 311V334"),
  ];
}

// A fiddle shaped by the cypresses and their reflections in the bayou.
function twelveYears() {
  const ink = "#193f40", green = "#527466", pale = "#f8ddaa", copper = "#bc5d34", gold = "#f1a453";
  return [
    sheet(pale), disc(gold, 120, 136, 97),
    cut(green, "M0 54Q24 105 17 197L35 184L23 153L39 161L54 76L68 149L61 158L75 165L83 206L180 218L191 125L200 179L212 160L228 87L240 128V360H0Z"),
    cut(ink, "M0 0H19L22 29L74 0H85L28 50L22 145L49 211H0ZM240 48L213 84L216 177L196 219H240ZM0 244L240 229V360H0Z"),
    line(ink, 2, "M36 37V93M43 32V112M50 28V69M57 22V58M63 18V77M205 67V120M210 45V103"),
    line(pale, 1.5, "M0 221H81M24 229H66M162 221H227M204 227H240M18 254H93M146 259H206M21 291H61M54 306H106M165 306H232M194 266H212M16 272H32"),
    ...[0, 1].map(i => group(i ? "translate(240 0) scale(-1 1)" : "translate(0)",
      cut(ink, "M121 116C91 112 59 128 80 169L72 177C99 167 94 221 66 206L73 217C30 275 78 314 121 302Z"),
      cut(i ? copper : gold, "M121 121Q64 123 85 173C109 184 93 222 75 216C35 276 90 304 121 295Z"),
      line(ink, 3, "M98 181C82 186 106 226 86 231M87 207H99"),
      disc(ink, 98, 181, 3.8), disc(ink, 86, 231, 3.8),
    )),
    cut(ink, "M112 53H128L134 188H106ZM105 236H135L125 294H115Z"),
    cut(copper, "M112 69L104 22L136 22L128 69Z"), disc(ink, 120, 33, 11), disc(gold, 120, 33, 5),
    line(ink, 5, "M98 46H142M101 58H139"), line(pale, 1.1, repeat(4, i => `M${115 + i * 3} 51L${111 + i * 6} 238`)),
    line(pale, 3, "M100 222H140"), line(gold, 2, "M18 320Q94 308 132 320T236 316M76 334H167"),
  ];
}

// A single blue feather drifts into the footlights.
function birdman() {
  const red = "#dd3a30", burgundy = "#811c35", night = "#181f3a", blue = "#287fc0", sky = "#72d8df", lamp = "#ffdf82";
  return [
    sheet(night),
    ...[0, 1].map(i => group(i ? "translate(240 0) scale(-1 1)" : "translate(0)",
      cut(burgundy, "M0 0H119Q97 143 21 207Q57 239 65 360H0Z"),
      cut(red, "M0 0H81Q73 106 18 194Q43 129 45 0H30Q39 123 0 188ZM17 222Q44 265 48 360H30ZM99 0Q81 112 39 148Q82 61 84 0Z"),
      cut(lamp, "M0 197L27 204L24 216L0 209Z"),
    )),
    cut(blue, "M49 247C122 187 59 115 195 24Q192 66 164 105L185 83Q179 119 146 142L169 134Q153 170 124 181L143 180Q118 209 78 217Z"),
    cut(sky, "M67 227Q96 185 101 138L108 149L106 113Q132 65 195 24Q118 110 121 150L145 129L114 172Z"),
    line(lamp, 2.5, "M44 255C112 203 111 127 175 55"),
    cut(lamp, "M0 281L120 227L240 281V324H0Z"), cut(red, "M0 290L120 237L240 290V316H0Z"),
    cut(night, "M9 297L120 247L231 297V307H9Z"),
    cut(lamp, repeat(23, i => `M${9 + 10 * i} ${249 + Math.abs(i - 11) * 4.45}h3v4h-3Z`) + spark(120, 278, 21)),
    draw(13, i => disc(lamp, 12 + i * 18, 333, 3)),
    line(red, 3, "M0 344H240"),
  ];
}

// The spire is knocked out of a newspaper folded under a desk lamp.
function spotlight() {
  const black = "#162738", slate = "#455464", white = "#f7ebd0", yellow = "#ffc33f", red = "#cf4131";
  return [
    sheet(black), cut(yellow, "M205 0H240V77L0 357V171Z"),
    group("rotate(7 120 180)",
      cut(slate, "M29 52H215V325H29Z"), cut(white, "M24 43H210V320H24Z"),
      cut(black, "M35 58H196V77H35ZM35 95H118V102H35ZM138 95H199V102H138Z"),
      line(black, 1.3, "M35 53H199M35 83H199M35 88H199"),
      line(slate, 2, repeat(29, i => `M35 ${112 + i * 6}h${i % 5 ? 46 : 33}m${i % 5 ? 11 : 24} 0h48m10 0h${i % 6 ? 47 : 27}`)),
      cut(red, "M35 291H82V307H35ZM91 291H197V295H91ZM91 301H166V305H91Z"),
    ),
    cut(black, "M86 360V251H79L93 229V170H87L113 103L139 170H133V229L150 251H141V360Z"),
    line(black, 4, "M113 77V114M101 89H125"),
    cut(yellow, "M103 214V193Q113 173 123 193V214ZM98 222H128V225H98Z"),
    line(black, 3, "M113 186V217"), disc(red, 113, 254, 12),
    line(white, 2, "M113 245V255H120M100 284H127M100 292H127"),
  ];
}

// Three panels of sea. The same moonlight crosses all three tides.
function moonlight() {
  const ink = "#101d43", blue = "#1850a2", cyan = "#39cece", lilac = "#a080c2", pink = "#f0888f", pearl = "#fff0c0";
  return [
    sheet(blue), cut(cyan, "M0 0H80V360H0Z"), cut(lilac, "M160 0H240V360H160Z"),
    disc(pink, 137, 129, 79), disc(pearl, 121, 106, 62),
    cut(blue, "M0 192L80 203V360H0Z"), cut(ink, "M80 203L160 193V360H80Z"), cut("#553b81", "M160 193L240 177V360H160Z"),
    cut(ink, "M0 191Q69 180 95 193L149 189L191 179L221 183L240 175V191L79 206L0 202Z"),
    line(cyan, 2, repeat(15, i => `M${i * 37 % 75} ${208 + i * 9}h${7 + i * 13 % 42}`)),
    line(pink, 2, repeat(14, i => `M${160 + i * 39 % 61} ${202 + i * 9}h${9 + i * 7 % 40}`)),
    cut(pearl, repeat(17, i => `M${91 - i + i * 31 % 34} ${197 + i * 8}l${37 + i * 3 % 29} -2l-20 ${3 + i % 5}Z`)),
    cut(ink, "M0 360V258Q8 121 58 76Q11 144 19 331L103 360ZM240 293Q216 301 208 327L204 315L193 343L167 333L177 360H240Z"),
    group("translate(57 78) rotate(-16)",
      ...[-149, -103, -54, -14, 30, 64, 102].map(a => group(`rotate(${a})`,
        cut(ink, "M-7 3Q47 -40 73 11L48 -1L50 6L31 -4L37 5L22 -1L25 5Z"))),
    ),
    line(ink, 2, "M143 80Q151 77 155 85Q158 77 166 75M175 57Q181 54 185 60Q188 53 194 53"),
  ];
}

// A lost red shoe suspended in the flooded bathroom.
function shapeOfWater() {
  const deep = "#10333e", green = "#116064", jade = "#278a84", light = "#94d5ac", red = "#ec4232", dark = "#852037";
  return [
    sheet(green), cut(jade, "M0 0H167L0 310ZM184 0H212L48 295Z"),
    cut(light, "M29 0H62L0 146V83ZM137 0H151L54 144Z"),
    cut(deep, "M0 0H240V360H0V312H204V122A84 84 0 0 0 36 122V313H0Z"),
    line(green, 2, "M26 312V122A94 94 0 0 1 214 122V312M0 326H240M0 334H240M0 345H240M61 313L22 360M97 313L83 360M143 313L157 360M179 313L218 360"),
    line(deep, 5, "M120 36V111M32 112H208M60 63L120 112L180 63"),
    group("translate(119 207) rotate(-24)",
      cut(dark, "M-70 -46Q-38 -20 -27 -22Q-11 15 56 26Q74 34 72 42Q4 58 -15 29L-48 -3L-59 38H-66L-62 -11Q-75 -23 -70 -46Z"),
      cut(red, "M-70 -46L-31 -29C-14 -9 -18 10 8 16L32 8Q79 22 72 39C-33 65 -18 -10 -67 -12Z"),
      cut(dark, "M-64 -41L-36 -28L-22 -5L-51 -23ZM14 18L32 11L50 18Q29 17 23 23Z"),
      line(light, 2, "M-64 -17Q-44 -18 -29 1M54 24L65 30"),
    ),
    ...[[87, 138, 6], [93, 109, 10], [80, 82, 4], [161, 160, 14], [181, 126, 5], [147, 89, 7], [139, 185, 4], [61, 244, 7]].map(([x, y, r]) =>
      group(`translate(${x} ${y})`, disc(light, 0, 0, r), disc(green, .7, .7, r - 1.5), disc(light, -r / 3, -r / 3, r / 5))),
    cut(deep, "M38 318Q72 299 57 266Q78 285 70 300L96 273L84 313M134 318Q166 306 167 268L173 295Q194 274 187 255Q208 286 181 315"),
  ];
}

// The keyboard bends into a highway behind the sea-green Cadillac.
function greenBook() {
  const ink = "#123a3d", mint = "#65bba3", forest = "#207668", paper = "#f9ebc6", gold = "#fbb552";
  return [
    sheet(mint), disc(gold, 73, 86, 62),
    cut(forest, "M0 153Q50 106 103 145Q191 181 240 96V360H0Z"),
    cut(ink, "M0 211Q39 197 85 202L151 173L190 190L240 166V360H0Z"),
    ...[[25, 125, .8], [5, 94, 1.2], [223, 40, 1.35], [194, 89, .8], [169, 111, .58]].map(([x, y, k]) =>
      group(`translate(${x} ${y}) scale(${k})`, cut(ink, "M0 0L14 39L8 36L18 70L11 65L23 100L3 96V130H-3V96L-23 100L-11 65L-18 70L-8 36L-14 39Z"))),
    cut(paper, "M79 137Q282 158 90 241Q-9 289 82 360H240Q65 302 147 246Q281 149 79 137"),
    line(ink, 2, "M119 144L123 141M141 150L150 145M155 155L168 150M164 162L184 157M166 172L196 166M162 185L199 177M151 198L196 192M130 217L184 211M104 235L158 236M72 251L137 256M46 274L120 283M38 300L124 313M49 328L173 339"),
    cut(ink, "M171 158L189 153L192 156L176 160ZM183 174L201 170V175L181 179ZM163 192L197 185L198 191L163 197ZM139 236L169 230L165 236L137 243ZM101 253L144 249L137 259L98 261ZM76 303L120 304L127 317L74 316ZM100 329L156 325L186 343L104 342Z"),
    group("translate(81 221) rotate(-10)",
      oval(ink, 0, 2, 71, 9),
      cut(ink, "M-56 0V-24L-42 -31L-30 -54L19 -57L40 -36L70 -29L72 -4Z"),
      cut(mint, "M-68 -40L-45 -35L-30 -53H20L39 -34L68 -29L71 -6H-62Z"),
      cut(ink, "M-38 -34L-26 -49H-9L-12 -34ZM-7 -34L-4 -49H17L31 -34Z"),
      cut(paper, "M-66 -35L55 -23L-45 -25ZM-64 -12H73V-7H-64Z"),
      ...[-34, 40].map(x => [disc(ink, x, -7, 14), disc(paper, x, -7, 9), disc(forest, x, -7, 5)]),
      disc(gold, 63, -22, 5),
    ),
  ];
}

// The van, a folding chair and the last light on the badlands.
function nomadland() {
  const night = "#19374c", sky = "#466887", lilac = "#a57989", peach = "#f29a73", sun = "#ffdb91", white = "#f9e9ca";
  return [
    sheet(night), cut(sky, "M0 95Q144 12 240 79V360H0Z"),
    cut(lilac, "M0 127Q150 72 240 125V360H0Z"), cut(peach, "M0 174Q140 124 240 151V360H0Z"),
    cut(white, repeat(39, i => spark(13 + i * 83 % 218, 12 + (i * i * 37 + i * 29) % 91, i % 5 ? 1.6 : 4))),
    disc(sun, 169, 203, 45), line(sun, 2, "M26 158H102M75 163H109M165 135H240M138 140H190M0 180H57"),
    cut(lilac, "M0 157L20 166L35 209L65 213L70 191H85L90 211L120 221L171 216L201 206L218 178H240V360H0Z"),
    cut(night, "M0 204L69 230L135 222L175 230L240 200V360H0Z"),
    cut(sky, "M0 258L240 240V305H0Z"),
    cut(night, "M27 287L31 230L46 219H117L136 249L156 256V285Z"),
    cut(white, "M30 275L34 231L46 223H115L132 251L152 257V277H30Z"),
    cut(peach, "M30 263H152V269H30Z"), cut(night, "M40 234H84V251H40ZM90 234H109V251H90ZM112 234L126 251H112Z"),
    cut(sun, "M43 236H78V249H43Z"), line(night, 2, "M62 233V252M87 229V273M110 230V273M94 256H101M141 254V219"),
    ...[54, 129].map(x => [disc(night, x, 279, 13), disc(lilac, x, 279, 6)]),
    cut(peach, "M170 257H194L192 272H172ZM172 278H199V282H172Z"),
    line(night, 2.8, "M172 298L198 280M194 298L170 258M167 275H200"),
    cut(night, "M0 282Q58 314 240 281V360H0Z"),
    line(sky, 1.4, "M0 320H92M64 328H110M151 313H240M137 319H177M107 339H213"),
  ];
}

// A Gloucester boat under a musical staff. Notes break loose into gulls.
function coda() {
  const sea = "#147693", ink = "#173951", aqua = "#7bc6c3", chalk = "#ffefc9", red = "#d54c33";
  return [
    sheet(aqua), disc(chalk, 84, 115, 66),
    line(ink, 2, repeat(5, i => `M-3 ${78 + 15 * i}C82 ${187 + 15 * i} 155 ${12 + 15 * i} 244 ${37 + 15 * i}`)),
    ...[[31, 126], [79, 155], [104, 131], [151, 91]].map(([x, y]) =>
      group(`translate(${x} ${y})`, oval(ink, 0, 0, 9, 6), line(ink, 3, "M7 0V-38"))),
    line(ink, 3, "M86 118L111 93M86 124L111 99M161 54Q170 47 182 60Q183 46 198 43M168 33Q177 29 184 38Q186 26 199 27M103 66Q119 63 127 77Q135 58 147 61"),
    cut(sea, "M0 227Q19 235 49 220T120 223T191 220T250 212V360H0Z"),
    line(ink, 3, "M114 238V115M77 215V161M142 141V211M99 148H140M213 185L113 192"),
    line(ink, 1.5, "M30 218L112 124L187 229M115 148L221 217M79 173L140 142"),
    cut(red, "M116 119L157 128L116 137ZM55 243H147V175H55Z"),
    cut(chalk, "M46 174H155V181H46ZM57 184H144V232H57Z"),
    cut(ink, "M65 191H83V210H65ZM90 191H109V210H90ZM116 191H138V210H116ZM12 213L123 227L226 209L202 262H53Z"),
    cut(red, "M25 234L139 244L216 231L198 258H52Z"),
    disc(chalk, 166, 236, 13), disc(red, 166, 236, 8),
    cut(ink, "M0 252Q23 270 60 256T133 256T204 253L240 246V360H0Z"),
    line(aqua, 2.4, "M0 281Q29 292 68 277T149 283M116 301Q147 316 197 291L240 279M9 318Q36 328 89 309M61 339Q110 317 159 337T240 313"),
    line(red, 3, "M67 263H106M105 268H166M144 273H178M73 292H110"),
  ];
}

// An everything bagel eclipses the receipts. One eye looks back.
function everything() {
  const red = "#d63229", dark = "#191d2e", cyan = "#4db9bc", yellow = "#ffb731", ivory = "#fff1d4";
  const receipt = (x, y, a) => group(`translate(${x} ${y}) rotate(${a})`,
    cut(ivory, "M-28 0H28V96L22 91L16 96L10 91L4 96L-2 91L-8 96L-14 91L-20 96L-28 91Z"),
    line(dark, 2, repeat(12, i => `M-21 ${12 + i * 6}h${21 + i * 7 % 11}M13 ${12 + i * 6}h8`)),
    cut(red, "M-21 4H5V9H-21ZM6 83H21V87H6Z"));
  return [
    sheet(red), group("translate(120 172)",
      draw(23, i => group(`rotate(${i * 360 / 23})`, cut(i % 3 ? yellow : cyan, `M0 0L-22 ${-107 - i * 89 % 122}L7 -145L19 -168Z`)))),
    receipt(29, 19, -28), receipt(195, -12, 26), receipt(49, 250, 18), receipt(174, 250, -30),
    disc(cyan, 122, 178, 109), disc(ivory, 115, 166, 109), disc(dark, 119, 171, 103),
    group("translate(119 171)",
      draw(87, i => group(`rotate(${i * 137.5}) translate(0 -${52 + i * 23 % 45}) rotate(${i * 37 % 180})`,
        cut([ivory, cyan, yellow, red][i % 4], "M-1 -5Q4 -1 0 5Q-4 1 -1 -5"))),
    ),
    disc(red, 120, 171, 46), disc(ivory, 120, 171, 37), disc(dark, 127, 185, 21), disc(ivory, 133, 176, 5),
    cut(ivory, spark(49, 116, 17) + spark(188, 218, 15) + spark(143, 39, 10) + spark(109, 307, 16)),
  ];
}

// A diamond over Coney Island. The ring becomes the Wonder Wheel.
function anora() {
  const ink = "#281936", plum = "#693467", pink = "#ed5690", blue = "#5fbac4", cream = "#ffedc4";
  return [
    sheet(ink), disc(plum, 120, 203, 104), disc(pink, 120, 203, 97), disc(ink, 120, 203, 90),
    group("translate(120 203)",
      draw(16, i => group(`rotate(${i * 22.5})`,
        line(plum, 2, "M0 0V-87L34 -83L0 -43L-34 -83"), cut(blue, "M-6 -88H6V-80H-6Z")))),
    disc(plum, 120, 203, 53), disc(ink, 120, 203, 48),
    cut(pink, "M60 58L86 28H154L180 58L120 122Z"),
    cut(cream, "M60 58L88 28L103 58ZM105 58L120 28L140 58ZM143 58L154 28L180 58ZM105 61H141L120 108Z"),
    cut(blue, "M63 61H101L115 108ZM155 60H178L126 108ZM90 30H117L104 54Z"),
    cut(cream, spark(177, 56, 31) + spark(51, 107, 16) + spark(203, 129, 9)),
    line(blue, 6, "M58 316L120 197L182 316"), disc(pink, 120, 203, 24), disc(cream, 120, 203, 14),
    line(plum, 3, repeat(19, i => `M${i * 13} ${296 - Math.round(32 * Math.cos(i / 2.63))}V338`)),
    line(pink, 6, "M0 261C46 261 51 330 109 330S177 217 240 250"),
    cut(ink, "M0 301L65 324L168 311L240 276V360H0Z"),
    cut(cream, repeat(83, i => spark(10 + i * 89 % 220, 17 + i * 51 % 329, i % 4 ? 1.7 : 3.4))),
    line(blue, 2, "M0 336H240M32 342H93M145 342H215"),
  ];
}

// A sliver of each car is visible before the next hill swallows it.
function oneBattle() {
  const gold = "#f3bc43", lemon = "#fff2ad", olive = "#978b38", green = "#485b39", night = "#202d30", red = "#c63721";
  const car = (x, y, scale, color) => group(`translate(${x} ${y}) scale(${scale})`,
    cut(night, "M-31 0V-16L-23 -20L-15 -32H16L24 -20L31 -16V0Z"),
    cut(color, "M-31 -17L-24 -21L-17 -32H17L24 -21L31 -17V-5H-31Z"),
    cut(night, "M-20 -20L-14 -29H14L20 -20ZM-17 -13H17V-6H-17Z"),
    cut(lemon, "M-29 -16H-18V-10H-29ZM18 -16H29V-10H18Z"));
  return [
    sheet(gold), disc(lemon, 159, 91, 64),
    cut(olive, "M0 95L56 124L121 84L200 126L240 108V360H0Z"),
    cut(green, "M0 157Q113 96 240 140V360H0Z"),
    cut(night, "M99 125Q125 122 142 125L225 216H37Z"),
    cut(olive, "M0 198Q135 124 240 163V360H0Z"),
    cut(night, "M66 171Q111 151 161 154L240 306H0V294Z"),
    line(lemon, 1.6, "M119 160L120 172M120 179L121 197M122 206L122 236M66 176L41 229M162 160L200 237"),
    line(night, 3.5, "M27 39V244M9 57H45M9 67H45M207 101V215M195 112H219"),
    line(night, 1.4, "M0 49L27 57Q132 135 207 112L240 98M0 59L27 67Q135 149 207 119L240 106"),
    car(126, 125, .45, lemon), car(100, 240, 1.25, red),
    cut(green, "M0 249Q133 200 240 256V360H0Z"),
    cut(night, "M0 306L39 238Q129 211 202 241L240 308V360H0Z"),
    cut(gold, "M112 229H117L116 252H109ZM108 271H116L114 311H102ZM97 338H113V360H92ZM122 230H125L130 360H122Z"),
    line(lemon, 3, "M42 241L0 319M199 244L240 322"),
  ];
}

export const recent = {
  "2006-the-departed": departed,
  "2007-no-country-for-old-men": noCountry,
  "2008-slumdog-millionaire": slumdog,
  "2009-the-hurt-locker": hurtLocker,
  "2010-the-king-s-speech": kingsSpeech,
  "2011-the-artist": artist,
  "2012-argo": argo,
  "2013-12-years-a-slave": twelveYears,
  "2014-birdman-or-the-unexpected-virtue-of-ignorance": birdman,
  "2015-spotlight": spotlight,
  "2016-moonlight": moonlight,
  "2017-the-shape-of-water": shapeOfWater,
  "2018-green-book": greenBook,
  "2020-nomadland": nomadland,
  "2021-coda": coda,
  "2022-everything-everywhere-all-at-once": everything,
  "2024-anora": anora,
  "2025-one-battle-after-another": oneBattle,
};
