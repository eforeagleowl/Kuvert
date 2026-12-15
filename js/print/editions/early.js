// The first twenty-five Academy evenings. Casablanca has its own plate in architecture.js.
// Each block is cut for one film. Repeat patterns stay paths so even the tiny stamps are light.
import { s } from "../../ui/dom.js";

const stock = "#fff0ce";
const cut = (fill, d) => s("path", { fill, d });
const rule = (stroke, width, d) => s("path", { d, fill: "none", stroke, "stroke-width": width });
const disk = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
const field = (fill) => s("rect", { fill, width: 240, height: 360 });
const row = (n, d) => Array.from({ length: n }, (_, i) => d(i)).join("");
const copies = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
const at = (x, y, scale, turn, ...pieces) => s("g", { transform: `translate(${x} ${y}) rotate(${turn}) scale(${scale})` }, pieces);
const mirror = draw => [draw(), s("g", { transform: "translate(240 0) scale(-1 1)" }, draw())];
const star = (fill, x, y, size) => at(x, y, size / 10, 0, cut(fill, "M0 -10L2 -2L8 0L2 2L0 10L-2 2L-8 0L-2 -2Z"));
const rays = (ink, x, y, radius, count, width) => rule(ink, width, row(count, i => {
  const angle = (2 * Math.PI * i) / count;
  return `M${x} ${y}l${Math.round(radius * Math.cos(angle))} ${Math.round(radius * Math.sin(angle))}`;
}));

// A pair of little acrobats, the world in flat panels far below them.
function wings() {
  const sky = "#428ba3", cloud = "#a9dbd5", red = "#db4230", navy = "#112f47";
  const biplane = (x, y, scale, angle, colour) => at(x, y, scale, angle,
    rule(navy, 2.4, "M-69 -20V9L-47 -20V9L-69 -20M69 -20V9L47 -20V9L69 -20M-20 -20L-9 2M20 -20L9 2M-9 6L-13 24M9 6L13 24"),
    cut(colour, "M-96 -22Q-92 -28 -81 -28H81Q92 -28 96 -22V-18H-96ZM-84 9L-78 3H78L84 9V14H-84Z"),
    cut(navy, "M-96 -18H96L90 -15H-90ZM-84 14H84L80 17H-80ZM-16 -3Q0 -30 16 -3V10L7 17H-7L-16 10Z"),
    rule(stock, 4, "M-80 -27V-18M-74 -27V-18M80 -27V-18M74 -27V-18"),
    disk(stock, 0, 0, 13), disk(navy, 0, 0, 10), disk(navy, -13, 24, 4), disk(navy, 13, 24, 4),
    cut(navy, "M-2 1Q-32 -19 -21 -19L2 -1Q32 19 21 19Z"), disk(red, 0, 0, 4),
  );
  return [
    field(sky),
    cut(cloud, "M0 72Q14 48 27 56Q44 28 70 73H98L69 78H0ZM141 172Q167 151 179 158Q209 108 240 145V180H117Z"),
    rule(stock, 4, "M-8 149C75 187 103 31 151 77M100 156C-42 241 99 324 226 241"),
    rule(cloud, 2, "M40 229C65 309 193 282 249 225M0 80H47M169 185H240"),
    cut(cloud, "M0 283L91 302L153 284L240 268V360H0Z"),
    cut(navy, "M0 301L55 312L14 342L0 339ZM60 314L147 332L124 360H80L20 344ZM240 295L165 327L113 313L240 275Z"),
    cut(red, "M80 360L153 333L240 353V360ZM0 355L0 343L38 351L30 360Z"),
    biplane(153, 76, .53, 26, navy), biplane(118, 159, 1.12, -28, red),
  ];
}

// Manhattan turns into a keyboard at the footlights.
function broadway() {
  const midnight = "#192043", lilac = "#825484", pink = "#e76066", brass = "#ffbc55";
  return [
    field(midnight),
    cut(lilac, "M0 0H44L201 242L43 93ZM240 0H190L72 234L240 57Z"),
    cut(pink, "M0 86H26V116H44V79H54V64H58V42H61V64H69V79H80V132H104V98H132V135H151V89H168V54H194V65H210V103H240V240H0Z"),
    cut(midnight, "M0 197H14V121H49V157H68V183H83V126H98V106H119V164H169V133H188V109H202V143H228V98H240V260H0Z"),
    cut(brass, row(5, j => row(4, i => `M${19 + 7 * i} ${127 + 10 * j}h3v5h-3Z`)) +
      row(5, i => `M${155 + i * 14} 163v20h4v-23Z`)),
    disk(brass, 123, 98, 68),
    at(124, 105, 1, -13,
      cut(midnight, "M-29 -46H39V26C39 48 4 46 4 31Q4 16 32 20V-23H-22V29C-22 49 -58 51 -58 33Q-58 22 -29 23Z"),
      rule(stock, 2, "M-24 -40H35"),
    ),
    star(stock, 37, 49, 10), star(stock, 155, 29, 8), star(stock, 207, 135, 14),
    cut(pink, "M0 288L240 168V270L59 360H0Z"),
    at(120, 265, 1, -27,
      cut(stock, "M-173 -41H173V39H-173Z"),
      rule(midnight, 2, row(16, i => `M${-160 + 20 * i} -41v80`)),
      cut(midnight, row(15, i => [2, 6].includes(i % 7) ? "" : `M${-166 + 20 * i} -42h12V9h-12Z`)),
      rule(brass, 3, "M-160 46H168M-160 53H168"),
    ),
  ];
}

// A moment of stillness. The stand of bare trees echoes the butterfly's veins.
function allQuiet() {
  const fog = "#b5beb0", silt = "#6c8079", charcoal = "#263335", flame = "#ea7734";
  const tree = (x, y, size) => at(x, y, size, 0,
    cut(charcoal, "M-8 0L-3 -38L-29 -66L-5 -47L-6 -91L-8 -101L-2 -94L0 -65L20 -85L1 -58L2 -28L25 -48L3 -20L7 0Z"),
  );
  return [
    field(fog),
    disk(stock, 91, 114, 59),
    cut(silt, "M0 251L55 224L99 239L168 205L240 231V360H0Z"),
    tree(182, 253, .64), tree(201, 257, .95), tree(38, 268, .89), tree(15, 276, 1.4),
    cut(charcoal, "M0 249L47 256L105 279L167 236L240 222V360H0Z"),
    rule(fog, 1.3, "M6 290L35 294M52 300L97 312M12 319L41 321M87 328L108 332M165 314L216 292M188 278L222 264M100 302L137 287"),
    at(119, 132, 1, 15, at(-120, 0, 1, 0,
      mirror(() => [
        cut(charcoal, "M119 -1Q72 -68 34 -62Q29 -31 78 3Q53 30 85 46L114 29Z"),
        cut(flame, "M110 -6Q74 -53 46 -54Q57 -14 110 5ZM111 11Q73 -7 77 27Q81 50 110 23Z"),
        rule(charcoal, 1.7, "M48 -50L109 1L74 -41M68 -16L87 -18M82 13L110 11L90 33M98 -7L99 -18M70 -42L65 -34"),
        disk(stock, 47, -44, 3), disk(stock, 56, -32, 2), disk(stock, 76, 34, 2),
        rule(charcoal, 1.3, "M120 -4Q120 -22 106 -32"),
      ]),
      cut(charcoal, "M115 -6Q120 -14 125 -6L120 45Z"),
    )),
    rule(silt, 2, "M125 350L143 287M144 285L190 259M27 312L68 318"),
    cut(flame, "M123 348Q110 337 134 331L139 323Q151 344 123 348Z"),
  ];
}

// An Oklahoma land run. The sun becomes the hub of a giant wagon wheel.
function cimarron() {
  const sand = "#edc777", burnt = "#dc6232", rust = "#994236", soil = "#372835";
  return [
    field(sand),
    disk(burnt, 176, 126, 96), disk(sand, 176, 126, 86),
    rays(burnt, 176, 126, 90, 14, 4), disk(rust, 176, 126, 22), disk(sand, 176, 126, 9),
    cut(stock, "M0 81H43L54 75H79L89 81H131L103 84H0ZM0 91H54L36 94H0ZM140 180H240V185H128Z"),
    cut(rust, "M0 154L36 144L45 120H72L82 151L114 159L131 178L240 182V360H0Z"),
    cut(burnt, "M0 181L240 189V360H0Z"), cut(sand, "M0 189L156 197L240 195V227L114 215L0 218Z"),
    cut(soil, "M0 206L94 225L240 236V360H0Z"),
    cut(sand, "M104 224L140 233L39 360H0V341ZM137 230L169 231L141 360H111Z"),
    at(116, 206, 1, 0,
      cut(stock, "M-59 0L-65 -24Q-80 -64 -45 -65H17Q47 -64 46 -26L43 -1Z"),
      rule(rust, 2, "M-36 -65Q-52 -47 -39 0M-9 -65Q-24 -52 -12 -1M18 -64Q1 -52 11 -1"),
      cut(soil, "M16 -3Q3 -53 27 -54Q46 -54 39 -4ZM-66 -7H59V9H-62Z"),
      rule(sand, 2, "M-60 -4H46"),
      copies(2, i => at(i ? 35 : -39, 13, i ? .77 : 1, 0,
        disk(soil, 0, 0, 24), disk(sand, 0, 0, 19), rays(soil, 0, 0, 20, 10, 2.6), disk(soil, 0, 0, 6),
      )),
    ),
    cut(rust, "M157 339L165 293L168 330L182 317L170 345ZM186 360L201 332L206 350L227 320L220 351L240 337V360Z"),
  ];
}

// The lift indicator and the bell on the front desk have the same brass fittings.
function hotel() {
  const port = "#772439", wine = "#ae3440", black = "#261c2c", brass = "#e2a048";
  return [
    field(port),
    mirror(() => [
      cut(black, "M0 0H15V120H43V109H63V98H120V360H0Z"),
      cut(brass, "M22 280V125H46V115H74V105H119V280Z"),
      cut(port, "M30 275V132H54V123H81V112H115V275Z"),
      cut(wine, "M34 148L100 254V276H34Z"),
      rule(brass, 2, "M36 248V148L108 205V220L36 164M108 251V135L84 153L104 171"),
      cut(brass, "M52 188L72 211L52 234L42 211Z"),
    ]),
    disk(black, 120, 119, 90), disk(brass, 120, 119, 83), disk(black, 120, 119, 78),
    cut(port, "M48 119A72 72 0 0 1 192 119Z"),
    copies(13, i => at(120, 119, 1, 15 * i - 90,
      cut(brass, "M-4 -69H4L0 -41Z"), disk(stock, 0, -74, 1.8),
    )),
    cut(stock, "M112 115L170 78L126 124Z"), disk(brass, 120, 119, 11), disk(black, 120, 119, 5),
    rule(brass, 3, "M47 124H193M72 132H168"),
    cut(brass, "M120 172L134 151H106Z"),
    cut(black, "M0 255H240V360H0Z"), cut(wine, "M0 259H240V276H0Z"),
    cut(brass, "M50 275Q54 220 116 212V201H104V193H136V201H124V212Q185 219 190 275ZM39 292V281H201V292Z"),
    cut(black, "M129 218Q178 230 181 269H153Q153 239 129 218ZM44 284H190V287H44Z"),
    cut(stock, "M64 266Q72 232 103 224Q85 237 82 266Z"),
    star(stock, 75, 240, 14), rule(brass, 2, "M0 309H240M0 315H240"),
  ];
}

// New Year's Eve over Westminster. Two terraces look onto the same clock.
function cavalcade() {
  const smoke = "#455478", ink = "#1e2842", scarlet = "#d94f43", honey = "#efb267";
  const burst = (x, y, radius, colour) => at(x, y, radius / 50, 0,
    rays(colour, 0, 0, 39, 14, 1.7),
    copies(14, i => at(0, 0, 1, i * 360 / 14, disk(colour, 0, -46, 1.7))),
    disk(stock, 0, 0, 7),
  );
  return [
    field(smoke),
    burst(69, 85, 63, honey), burst(198, 45, 30, scarlet), burst(74, 157, 33, stock),
    cut(scarlet, "M0 207L27 193H110L144 174H240V360H0Z"),
    cut(ink, "M0 260V222H13V202L21 182L28 202V209H89V191L97 171L106 191V208H127V128H121L131 102H137L149 39L161 102H167L177 128H171V222H240V270Z"),
    rule(ink, 2, "M149 54V25M129 120V90M169 120V90"),
    rule(honey, 2, "M128 127H170M129 131H169M129 175H169M129 181H168M139 107H159M139 113H159" +
      row(5, i => `M${134 + i * 7} 189v39`) + row(9, i => `M${34 + i * 6} 213v16`)),
    disk(stock, 149, 153, 17), disk(ink, 149, 153, 2.5),
    rule(ink, 2, "M141 141L149 153V139"),
    cut(honey, "M0 239H240V360H0Z"),
    cut(smoke, "M0 243H102L60 264H130L80 282H110L15 360H0ZM149 247H240V360H152L171 295H142L184 264Z"),
    mirror(() => [
      cut(ink, "M0 360V152L19 164V138H29V171L60 188V229L86 244V285L101 297V360Z"),
      rule(scarlet, 4, "M0 198L53 226M0 211L53 239M55 251L81 266"),
      cut(honey, row(3, i => `M${9 + i * 15} ${233 + i * 8}l7 4v23l-7 -4Z`) + "M65 280l10 6v17l-10 -6Z"),
    ]),
  ];
}

// Miami to New York. The coach rolls under a paper crescent.
function oneNight() {
  const dark = "#142847", blue = "#285989", jade = "#54bdb2", gold = "#ffbd54";
  const palm = (x, y, size) => at(x, y, size, 0,
    cut(dark, "M-16 160Q15 69 0 0Q27 67 3 160ZM0 0Q-37 -27 -73 13L-42 5L-48 11L-9 0Q-38 13 -36 43L-17 23L-18 32L2 5Q36 17 47 40Q46 7 19 2L57 10Q47 -5 5 -5Q29 -22 41 -27Q8 -31 0 -10Q-6 -45 -45 -40L-18 -21L-31 -24Z"),
  );
  return [
    field(dark), disk(gold, 122, 93, 63), disk(dark, 145, 74, 58),
    star(stock, 49, 43, 5), star(stock, 156, 65, 12), star(stock, 188, 112, 5), star(stock, 78, 164, 4),
    cut(blue, "M0 110L84 183L125 174L180 189L240 139V360H0Z"),
    cut(jade, "M0 186L65 219L140 198L240 221V360H0Z"),
    palm(17, 130, .95), palm(213, 165, .66),
    cut(dark, "M0 234L240 290V360H0Z"),
    cut(gold, "M198 249L240 251V278L198 256ZM69 272L143 294L121 295L54 276ZM182 307L240 322V332L163 309Z"),
    at(122, 227, 1, 13,
      cut(stock, "M-88 25V-12Q-88 -34 -66 -34H49Q71 -34 74 -11L78 2Q89 2 89 15V25Z"),
      cut(jade, "M-88 7H88V25H-88Z"),
      cut(dark, row(6, i => `M${-80 + i * 20} -20h17v19h-17Z`) + "M41 -20H64L70 0H41ZM48 3V22H65V3Z"),
      rule(gold, 3, "M-82 2H35L31 11H-82M-80 18H38"),
      copies(2, i => [disk(dark, i ? 60 : -58, 23, 14), disk(stock, i ? 60 : -58, 23, 7)]),
      disk(gold, 86, 8, 4),
    ),
  ];
}

// Full canvas before the breaking wave.
function bounty() {
  const storm = "#20536a", ink = "#122b43", jade = "#48aba4", red = "#f45e35";
  const mast = (x, y, scale) => at(x, y, scale, 0,
    rule(ink, 4, "M0 -20V155"),
    cut(red, "M0 -20L-36 -23L-22 -17L-42 -10L0 -13Z"),
    cut(stock, "M-17 0H15Q31 15 21 32H-24Q-11 18 -17 0ZM-25 37H25Q43 58 34 80H-34Q-18 60 -25 37ZM-34 85H35Q54 111 44 136H-44Q-25 106 -34 85Z"),
    rule(jade, 1.4, "M10 4Q22 20 16 29M19 41Q34 60 29 76M29 89Q47 110 37 132"),
  );
  return [
    field(jade), disk(red, 158, 111, 80),
    cut(storm, "M0 32L122 78L48 64L128 101L0 71ZM240 123L176 113L240 116ZM124 209L240 177V360H0V256Z"),
    rule(ink, 2, "M171 44Q181 39 185 46Q189 34 201 36M193 60Q199 58 205 62Q208 54 219 54"),
    at(120, 231, 1, -16,
      rule(ink, 2, "M-89 0L0 -154L114 -9M-63 -106L65 -114M55 -105L101 0M66 -25L118 -16"),
      cut(stock, "M72 -88L109 -19L81 -22Z"),
      mast(-59, -108, .65), mast(57, -118, .75), mast(0, -157, 1),
      cut(ink, "M-90 -21Q-38 -2 105 -16L78 31H-63Z"),
      rule(red, 3, "M-81 -10Q-20 5 91 -7"), cut(stock, row(10, i => `M${-62 + 14 * i} 3h6v5h-6Z`)),
    ),
    cut(stock, "M0 221Q29 235 61 223Q68 256 110 259Q170 261 206 227Q185 224 178 238Q192 195 240 203V360H0Z"),
    cut(ink, "M0 230C47 282 80 274 99 273Q234 256 210 223Q240 218 240 252V360H0Z"),
    cut(jade, "M0 273Q60 340 195 275Q125 345 0 316ZM126 360Q184 341 240 278V360Z"),
    rule(stock, 2, "M28 330Q71 346 124 329M22 272Q39 284 75 288M208 322L226 306"),
  ];
}


// A staircase of satin and ostrich plumes for Ziegfeld's revue.
function ziegfeld() {
  const violet = "#542454", blush = "#ee8d87", gold = "#ffc05b", plum = "#331e42";
  const plume = (angle, ink) => at(120, 178, .95, angle,
    cut(ink, "M0 -3Q-8 -37 -19 -69L-15 -66Q-43 -125 0 -155Q28 -135 22 -105L14 -96L22 -99Q22 -69 8 -50L15 -55Z"),
    rule(violet, 1.7, "M0 0Q6 -89 0 -143M3 -84L-11 -107M3 -99L13 -121"),
  );
  return [
    field(plum),
    cut(violet, "M0 0L88 205L50 235L0 177ZM240 0L152 205L190 235L240 177Z"),
    copies(9, i => plume((i - 4) * 18, i % 2 ? stock : blush)),
    disk(gold, 120, 180, 33), disk(plum, 120, 180, 29), star(gold, 120, 177, 23),
    copies(11, i => at(120, 210 + i * 9 + i * i * .42, 1 + i * i * .032, 0,
      cut(i % 2 ? violet : plum, "M-34 0H34V18H-34Z"), cut(stock, "M-35 0H35V5H-35Z"),
    )),
    mirror(() => [
      cut(blush, "M0 186L60 207Q9 233 77 250L64 264Q-10 244 30 215L0 203Z"),
      disk(gold, 63, 207, 6), disk(gold, 69, 257, 6),
      star(stock, 33, 45, 14), star(gold, 63, 28, 5), star(stock, 15, 239, 6),
    ]),
  ];
}

// A pen divides the newsprint. Its last drop falls like the dot of an exclamation.
function zola() {
  const red = "#bd3727", black = "#1d2e35", flax = "#dfc79f";
  return [
    field(flax),
    at(114, 176, 1, 13,
      cut(stock, "M-112 -130H122V147H-112Z"),
      cut(black, "M-101 -120H110V-116H-101ZM-101 -109H105V-87H-101ZM-101 -81H110V-78H-101Z"),
      rule(flax, 3, row(26, i => `M-95 ${-71 + 8 * i}h55m16 0h66m9 0h52`)),
    ),
    cut(red, "M0 0H240V37L0 295Z"),
    at(94, 257, 1, 22,
      cut(black, "M-36 -305H36V-123L59 -96L0 0L-59 -96L-36 -123Z"),
      rule(flax, 5, "M-36 -142H36M-36 -131H36M-15 -260V-162"),
      cut(flax, "M-32 -116H32L51 -94L0 -10L-51 -94Z"),
      cut(stock, "M-27 -108H-16L-32 -92L-9 -38L-44 -93Z"),
      disk(black, 0, -72, 9), rule(black, 3, "M0 -72V-5"),
    ),
    cut(black, "M94 266C94 273 113 289 111 298C109 322 73 315 77 296Q77 288 94 266Z"),
    rule(stock, 2, "M83 294Q81 303 88 305"),
  ];
}

// The Vanderhof house, just a little off kilter among the banks.
function takeIt() {
  const ink = "#292448", blue = "#307d9a", red = "#eb5540", yellow = "#ffca5c";
  const cracker = (x, y, radius, fill) => at(x, y, radius, 0,
    copies(12, i => at(0, 0, 1, i * 30,
      cut(fill, "M0 -20L-2 -48L0 -55L2 -48Z"), disk(fill, 0, -62, 2))),
    star(stock, 0, 0, 14),
  );
  return [
    field(ink),
    mirror(() => [
      cut(blue, "M0 96H15V135H28V161H38V195H57V349H0Z"),
      rule(ink, 4, row(5, i => `M${4 + i * 9} ${108 + i * 25}v130`)),
      cut(stock, "M0 264L53 232L64 236L0 281Z"),
    ]),
    cracker(135, 68, .94, red), cracker(60, 112, .64, yellow), cracker(195, 129, .45, stock),
    rule(yellow, 2.5, "M139 152L152 124M156 162L176 150M79 180L68 159"),
    at(123, 240, 1, -8,
      cut(red, "M-69 -33H-44V-81H-24V-46L12 -89L73 -20V85H-69Z"),
      cut(yellow, "M-58 0L13 -73L62 -5V77H-58Z"),
      cut(ink, "M-83 -17L13 -104L89 -16L77 -7L11 -79L-73 -4ZM-68 17H77V24H-68ZM-18 85V34H13V85Z"),
      disk(stock, 11, -35, 16), rule(ink, 3, "M11 -52V-16M-8 -35H30"),
      cut(red, "M-49 34H-29V62H-49ZM29 34H49V62H29Z"),
      rule(stock, 2, "M-39 34V62M29 45H49M-49 45H-29M39 34V62"), disk(yellow, 5, 60, 2),
    ),
    cut(ink, "M0 326L240 293V360H0Z"), rule(red, 4, "M0 338L240 307"),
    star(stock, 48, 35, 6), star(stock, 203, 63, 11),
  ];
}

// The last band of daylight, a long shadow across Georgia clay.
function wind() {
  const saffron = "#f5a33b", ink = "#39202b", clay = "#d44428", red = "#961e29";
  return [
    field(saffron), disk(stock, 144, 157, 77),
    cut(clay, "M0 62L79 80L240 60V95L124 104L46 87L0 90ZM240 123L149 135L240 134ZM0 148L130 156L0 165Z"),
    cut(red, "M0 195L47 176L119 212L194 191L240 207V360H0Z"),
    cut(ink, "M127 230V198H135V182H142V191L173 177L204 191V181H211V197H221V232Z"),
    cut(saffron, "M132 223V202H216V223Z"),
    cut(ink, row(6, i => `M${136 + 14 * i} 206h8v17h-8Z`) + "M146 198L173 184L201 198Z"),
    cut(clay, "M0 239L203 222L240 230V360H0Z"),
    cut(saffron, "M0 277Q92 239 240 247Q114 259 62 289Z"),
    cut(ink, "M0 0H240V34L206 29L199 62L192 41L161 51L151 42L117 51L85 45L79 78L68 38L0 65ZM0 18L32 64L42 142L0 109V133L46 175L25 269L0 285V360H240V327L84 273L66 196L89 113L130 95L152 64L133 82L91 94L109 50L121 39L98 43L59 128L48 23Z"),
    rule(red, 2, "M31 289L49 245L58 197L62 253L73 274M53 149L40 75M64 166L84 110L114 96"),
    cut(red, "M123 287L215 297L224 315ZM185 101Q201 98 211 91L188 94Z"),
    cut(ink, "M28 30L108 38L172 10L160 47L140 39L89 56L94 35L39 65ZM69 146L116 126L148 100L123 130Z"),
    rule(clay, 2, "M155 123L221 112M113 168L176 162M57 21L116 31M97 332L189 341"),
    cut(clay, "M94 319L125 325L103 327ZM140 342L151 337L162 344ZM74 314L44 304L59 315Z"),
  ];
}


// Manderley in the keyhole. The only lit window belongs to the west wing.
function rebecca() {
  const ink = "#101d31", teal = "#305662", silver = "#8dbab4", ember = "#fa753b";
  const tower = (x, y, scale) => at(x, y, scale, 0,
    cut(ink, "M-14 90V6H-17L-10 -4L0 -58L10 -4L17 6H14V90Z"),
    rule(teal, 2.2, "M-13 10H13M-13 15H13M-10 47H10"),
    cut(silver, "M-6 38V28L-3 23V38ZM2 38V28L5 23V38Z"),
  );
  return [
    field(silver), disk(stock, 148, 107, 51),
    cut(teal, "M0 93L76 86L180 101L72 101L0 107ZM215 91L126 125L240 110ZM0 163L240 149V360H0Z"),
    tower(97, 122, 1.1), tower(158, 138, .85), tower(54, 148, .7),
    cut(ink, "M49 185L77 148H106L128 119L154 148L177 154L197 183V218H47Z"),
    cut(teal, row(7, i => `M${81 + 12 * i} 186v-18l3 -5 3 5v18Z`)),
    cut(ember, "M89 163V154L95 146L100 154V163Z"), rule(ink, 1, "M95 150V163M88 157H101"),
    cut(silver, "M104 206Q102 223 145 230Q196 253 68 306L164 305Q220 244 145 224Q113 221 112 207Z"),
    s("path", { fill: ink, "fill-rule": "evenodd", d: "M0 0H240V360H0ZM87 192A78 78 0 1 1 153 192L194 303H46Z" }),
    rule(teal, 2, "M73 196A87 87 0 1 1 167 196L206 312H34Z"),
    rule(silver, 1.4, "M22 24H80L57 33H32V54ZM218 24H160L183 33H208V54ZM30 323H210M101 333H139"),
  ];
}

// The pithead above ink-green folds. The whole row of cottages is one block.
function valley() {
  const lime = "#cee279", mint = "#80b96b", green = "#277663", ink = "#17353c";
  const terrace = (x, y, angle) => at(x, y, 1, angle,
    cut(stock, "M0 1H164V25H0Z"),
    cut(ink, "M-4 2L3 -8H160L167 2Z" + row(8, i => `M${2 + 20 * i} -5v-10h5v10ZM${5 + 20 * i} 25v-14h6v14ZM${14 + 20 * i} 6h5v6h-5Z`)),
  );
  return [
    field(lime), disk(stock, 77, 79, 45),
    cut(mint, "M0 94L51 75L188 145L240 106V360H0Z"),
    cut(green, "M0 92Q82 156 240 171V360H0Z"),
    cut(mint, "M0 222Q162 161 240 114V360H0Z"),
    cut(ink, "M0 176L106 207L240 149V360H0Z"),
    cut(green, "M0 228L163 159L240 174V360H0Z"),
    terrace(102, 230, -18), terrace(-15, 190, 18),
    cut(ink, "M0 215L167 269L240 308V360H0Z"),
    cut(mint, "M0 334Q91 254 240 209V360H0Z"),
    cut(green, "M0 344Q124 256 240 242V360H0Z"),
    rule(mint, 3, "M44 349L198 268M127 349L240 283M200 351L240 318"),
    cut(ink, "M100 183V155L117 141L139 151H152L164 128H191V170L146 186Z"),
    rule(ink, 6, "M133 168L141 80H152L155 168M147 92L199 162"),
    rule(ink, 2.5, "M136 139L153 117H138L146 96L153 140ZM136 77L58 171M141 91L68 173"),
    cut(ink, "M42 190V169H91V193Z"),
    cut(lime, "M52 177H60V184H52ZM65 177H73V184H65ZM113 157H120V165H113ZM125 157H132V165H125Z"),
    disk(ink, 146, 82, 23), disk(lime, 146, 82, 18), rays(ink, 146, 82, 19, 12, 2), disk(ink, 146, 82, 5),
  ];
}

// A prize rose still growing against the broken glass.
function miniver() {
  const sky = "#83afbb", shade = "#42647a", leaf = "#153f48", rose = "#d23a44";
  return [
    field(sky),
    cut(shade, "M0 218L41 177L63 199V148H67L77 103L87 148H91V178L113 211H140L171 176L194 199V174H208V205L240 229V360H0Z"),
    rule(stock, 2, "M179 0L168 53L193 115L142 67L87 53L110 25L106 0M193 115L240 128M193 115L170 143L185 167L154 190M194 115L200 77L240 51M193 115L220 164L223 222"),
    cut(leaf, "M0 234H240V249H0ZM12 0H27V360H12ZM0 20H240V31H0ZM0 318H240V360H0Z"),
    rule(sky, 3, "M0 331H240M0 338H240"),
    cut(leaf, "M144 360Q126 234 90 158Q136 238 154 360ZM128 269Q60 301 40 225Q112 219 128 269ZM133 263Q129 203 212 189Q194 261 133 263Z"),
    rule(sky, 2, "M55 234L120 266L79 260M144 251L195 204L176 233"),
    at(98, 137, 1, -17,
      cut(rose, "M-60 -26Q-54 -60 -24 -51Q11 -79 49 -34Q72 -29 54 22Q52 51 7 59Q-22 73 -46 40Q-70 22 -60 -26Z"),
      rule(stock, 2.8, "M-57 -19Q-21 -12 7 37M0 23Q8 -8 54 -28M-32 -46Q-48 -28 -30 -8M-28 -7Q-15 20 12 -3Q35 -20 6 -36Q-19 -46 -23 -22Q-23 -11 -9 -8Q13 -5 4 -20L-8 -21M-5 51Q20 18 54 8"),
    ),
  ];
}

// Notes peal out of the little church at the foot of the city.
function goingMyWay() {
  const gold = "#eebf56", brick = "#bb4a32", sea = "#367168", ink = "#173948";
  const note = (x, y, size, angle) => at(x, y, size, angle,
    cut(ink, "M-7 0Q-9 -8 6 -10V-43H10V-4Q10 3 0 5Q-6 5 -7 0ZM9 -42Q25 -35 18 -22Q19 -30 9 -32Z"),
  );
  return [
    field(gold), disk(stock, 109, 137, 78),
    rule(brick, 1.5, row(5, i => `M0 ${97 + 10 * i}c90 85 158 -93 240 -29`)),
    note(48, 126, 1.15, 14), note(152, 74, .9, -12), note(201, 92, 1.14, 7), note(103, 118, .7, 4),
    cut(sea, "M0 166H19V185H44V217H68V265H135V196H155V167H169V118H174V167H196V185H222V130H240V360H0Z"),
    cut(ink, "M0 215H30V252H46V295H184V222H213V254H240V360H0Z"),
    cut(gold, row(8, i => `M13 ${228 + i * 13}h6v7h-6ZM194 ${232 + i * 13}h6v7h-6Z`)),
    cut(brick, "M63 360V205H54L119 151L184 205H175V360Z"),
    rule(brick, 4, "M119 168V128M108 139H130"),
    rule(stock, 3, "M67 200L119 158L171 200M75 213H163"),
    cut(ink, "M79 360V262A40 40 0 0 1 159 262V360Z"),
    at(115, 276, 1, 18,
      disk(stock, 0, 20, 8),
      cut(gold, "M-31 18Q-21 11 -21 -9Q-21 -36 0 -36Q21 -36 21 -9Q21 11 31 18Z"),
      rule(stock, 3, "M-23 10H22M-13 -5Q-13 -20 -7 -24"),
    ),
  ];
}


// A typewriter, a blank page and the bottle eating into it.
function weekend() {
  const ink = "#1b2336", rye = "#e59733", steel = "#456379", blood = "#ad3943";
  return [
    field(ink),
    cut(steel, "M0 238V73H32V121H54V144H171V107H201V147H218V42H240V259Z"),
    cut(rye, row(7, i => `M7 ${89 + 16 * i}h5v8h-5ZM20 ${89 + 16 * i}h5v8h-5ZM225 ${82 + i * 18}h6v10h-6Z`)),
    cut(stock, "M45 35H195V213H45Z"),
    cut(ink, "M107 33H133V93Q160 102 160 124V207H80V124Q80 102 107 93Z"),
    cut(rye, "M85 127L155 144V192H85ZM102 41H138V52H102Z"),
    rule(stock, 2, "M113 58V98Q87 108 88 120M92 137V178"),
    cut(ink, "M22 184H218V219L227 232V281H13V232L22 219ZM18 195H6V176H18ZM234 195H222V176H234Z"),
    cut(blood, "M19 360V280L39 220H201L221 280V360Z"),
    cut(ink, "M36 327L45 245H195L204 327Z"),
    rule(steel, 5, "M30 206H210M53 316H187M34 343H206"),
    cut(steel, "M57 214Q79 259 120 257Q161 259 183 214Z"),
    rule(ink, 2, row(11, i => `M120 245L${70 + i * 10} 217`)), disk(blood, 120, 239, 7),
    copies(3, j => copies(8 + j, i => disk(stock, 62 + 16.5 * i - 8 * j, 267 + 17 * j, 5.3))),
  ];
}

// Three bags waiting for their owners on the edge of Boone City.
function bestYears() {
  const blue = "#387e93", navy = "#142f47", pale = "#9bc7c3", orange = "#eb7136";
  const caseAt = (x, y, size, fill) => at(x, y, size, 0,
    rule(navy, 7, "M-15 1V-12H15V1"), cut(navy, "M-53 -3H53V73H-53Z"),
    cut(fill, "M-49 2H49V68H-49Z"), rule(navy, 6, "M-31 0V69M31 0V69"),
    rule(stock, 6, "M-36 14H-26M26 14H36"), rule(navy, 1.5, "M-50 10H50"),
    cut(stock, "M10 -1L21 21L12 27L3 5Z"),
  );
  return [
    field(blue), disk(stock, 89, 92, 56),
    cut(pale, "M0 87L42 83L66 94H119L97 98H0ZM128 120H196L219 106H240V128H140Z"),
    cut(orange, "M0 149L102 173L240 144V360H0Z"),
    cut(navy, "M0 131H15V147H35V166H49V143L64 125L80 143V158H100V133H121V117H125V153H161V127H174V103H180V131H191V156H221V112H240V360H0Z"),
    cut(orange, "M62 142H68V149H62ZM102 146H110V151H102ZM163 132H168V153H163Z"),
    cut(pale, "M101 172L203 360H0V266ZM124 172L240 247V360Z"),
    cut(blue, "M108 175L5 360H0V314ZM120 176L240 288V336Z"),
    rule(stock, 1.7, "M88 174L0 221M134 173L240 214"),
    cut(navy, "M18 300L0 332H138L197 336V330L106 303Z"),
    caseAt(183, 210, .72, pale), caseAt(70, 230, 1, orange), caseAt(154, 266, .93, blue),
  ];
}

// A star cut from two sets of city streets on the magazine page.
function agreement() {
  const stone = "#acbbb8", midnight = "#16344b", dusk = "#496b7b", gold = "#f3bb46";
  return [
    field(stone),
    rule(dusk, 2, row(36, i => `M19 ${29 + i * 8}h58m10 0h33m9 0h39m9 0h44`)),
    cut(midnight, "M0 87L240 26V274L0 335Z"),
    cut(dusk, "M0 123H18V98H42V155H66V116H82V207H164V146H179V109H192V75H201V115H214V165H240V274L0 335Z"),
    cut(midnight, "M0 174H27V201H53V235H94V201H122V181H153V201H169V169H219V225H240V275L0 335Z"),
    cut(stone, row(10, j => row(2, i => `M${8 + i * 9} ${189 + j * 12}h4v5h-4ZM${199 + i * 9} ${136 + j * 12}h4v5h-4Z`))),
    rule(gold, 10, "M120 80L203 224H37ZM120 272L37 128H203Z"),
    cut(gold, "M0 343L240 282V291L0 352Z"),
    rule(stock, 2.2, "M0 74L240 13M0 81L240 20"),
  ];
}

// Elsinore can be seen through the sockets of Yorick's skull.
function hamlet() {
  const ink = "#192433", vermilion = "#ca3b30", ash = "#a5b3ad", brass = "#f3bb59";
  return [
    field(vermilion), disk(ink, 120, 164, 102),
    at(115, 84, 1, -13,
      cut(brass, "M-59 2L-75 -54L-38 -26L-30 -64L0 -35L30 -64L38 -26L75 -54L59 2Z"),
      cut(ink, "M-57 -15H57V-10H-57Z"),
      copies(3, i => disk(vermilion, -30 + i * 30, -22, 5)),
    ),
    cut(stock, "M120 84C41 84 35 146 55 182Q38 213 75 218L86 229V253H154V229L165 218Q202 213 185 182C205 146 199 84 120 84Z"),
    mirror(() => [
      cut(ink, "M65 171Q65 133 111 161Q116 197 78 193Q63 191 65 171Z"),
      cut(ash, "M69 185H77V169L82 157L86 169V181H93V174H104V191H73Z"),
      rule(ink, 3, "M98 233V255M109 230V255"),
    ]),
    cut(ink, "M120 185L107 211H133Z"), rule(ink, 3, "M120 230V255M91 240H151"),
    cut(ink, "M0 264H31V284H54V264H84V284H106V264H136V284H157V264H187V284H209V264H240V360H0Z"),
    rule(ash, 2, "M17 304H223M17 312H223M20 332H77M164 332H220"), star(brass, 120, 334, 13),
  ];
}


// The statehouse hangs by a thread from a politician's hand.
function kingsMen() {
  const red = "#d24331", blue = "#45698a", ink = "#1b2840", white = "#f5deb9";
  return [
    field(white),
    cut(blue, "M0 0H240V34L0 154ZM0 222L240 102V360H0Z"),
    cut(red, "M0 23L97 26L152 38L217 69L210 82L159 66L183 98L164 111L124 75L139 117L121 125L86 78L56 74L82 108L64 121L14 84H0Z"),
    rule(ink, 3, "M96 46L149 57L159 66M82 54L124 75M31 33L31 68M86 78L56 74"),
    rule(ink, 1.8, "M64 117L34 264M122 122L120 163M170 105L150 243M205 78L207 264"),
    cut(ink, "M21 335H219V259H167V212H160Q159 183 128 178V164H112V178Q81 183 80 212H73V259H21Z"),
    rule(white, 4, "M78 213H162M78 221H162M75 251H165M27 265H213M27 319H213"),
    rule(white, 6, row(7, i => `M${84 + 12 * i} 228v16`) + row(13, i => `M${36 + i * 14} 277v34`)),
    rule(white, 2, "M96 205Q98 190 115 184M109 205L117 184M134 205L126 184"),
    cut(ink, "M0 330H240V360H0Z"), rule(red, 4, "M0 340H240"),
  ];
}

// Two stars compete for the same place on the dressing-room door.
function eve() {
  const rose = "#d84a63", plum = "#572848", black = "#251f34", gold = "#f7b657";
  const billing = (x, y, scale, colour) => at(x, y, scale, 0,
    cut(colour, "M0 -88L21 -25L86 -25L34 13L54 78L0 38L-54 78L-34 13L-86 -25L-21 -25Z"),
  );
  return [
    field(black),
    cut(plum, "M21 0H219V270H21Z"),
    cut(rose, "M35 0H205V248H35Z"),
    cut(plum, "M35 0L205 247V190L71 0ZM92 0L205 163V148L105 0Z"),
    mirror(() => [
      copies(8, i => [disk(black, 20, 24 + 30 * i, 11), disk(gold, 20, 24 + 30 * i, 7)]),
      rule(gold, 2, "M34 0V249H120M4 260H120"),
    ]),
    billing(128, 142, 1, black), billing(126, 132, 1, gold), billing(92, 168, .67, black), billing(90, 161, .67, stock),
    cut(plum, "M0 278H240V360H0Z"),
    cut(black, "M26 330L220 316V333L109 348Z"),
    at(117, 317, 1, -56,
      cut(gold, "M-12 -72H12V0H-12Z"),
      cut(rose, "M-9 -72V-112Q-9 -123 9 -102V-72Z"),
      cut(black, "M-15 -54H15V24H-15Z"), rule(gold, 3, "M-15 -41H15M-15 -47H15M-14 17H14"),
    ),
    star(stock, 175, 302, 13), star(stock, 189, 283, 6),
  ];
}

// An artist's palette rising over the zinc roofs of Paris.
function paris() {
  const blue = "#328ca3", scarlet = "#d94034", gold = "#ffbf4b", ink = "#113b58";
  return [
    field(blue),
    cut(stock, "M58 60C106 15 196 21 207 86C216 141 156 169 134 130C110 92 68 121 93 156C131 203 54 226 29 165Q6 107 58 60Z"),
    disk(blue, 160, 109, 13), disk(scarlet, 52, 136, 15), disk(gold, 70, 87, 18),
    disk(ink, 116, 61, 14), disk(blue, 162, 62, 11),
    at(127, 149, 1, 39,
      cut(ink, "M0 154L-10 -47H10ZM-10 -70Q-21 -82 5 -119Q3 -107 12 -92Q20 -79 10 -70Z"),
      cut(scarlet, "M-10 -46L0 154L10 -46ZM5 -119Q3 -107 12 -92Q4 -89 -7 -99Z"),
      cut(gold, "M-12 -70H12V-47H-12Z"), rule(ink, 2, "M-12 -65H12M-12 -60H12"),
    ),
    cut(gold, "M0 257L56 223L155 261L240 207V360H0Z"),
    cut(ink, "M126 302Q171 229 172 143H178Q181 227 226 302H205Q177 232 148 302Z"),
    rule(ink, 5, "M156 231H195M167 154H184M146 258H205M175 150V128"),
    rule(blue, 2, "M166 226L179 199L173 181M159 252L186 238M182 253L166 236"),
    cut(scarlet, "M0 238L34 230L64 249L124 266L240 276V360H0Z"),
    cut(ink, "M0 257L30 238L62 262H86V247H96V268L125 293H176V313H193V284L226 258L240 275V360H0Z"),
    cut(stock, row(2, j => row(5, i => `M${15 + i * 19} ${286 + j * 23}h7v12h-7Z`)) + "M146 325H155V336H146ZM213 297H220V309H213Z"),
  ];
}

// The train follows the rope of an empty trapeze into the next town.
function circus() {
  const sun = "#ffbf45", ink = "#1b3b56", stripe = "#e54b35", teal = "#388a88";
  return [
    field(teal), disk(sun, 126, 144, 101),
    cut(stripe, "M116 79V24L181 34L122 46V79Z"),
    cut(stock, "M0 160Q81 132 120 67Q164 130 240 160V286H0Z"),
    mirror(() => [
      cut(stripe, "M0 159Q78 133 120 67Q75 150 27 162V275H0ZM58 275V162Q101 132 120 67Q111 122 94 162V275Z"),
      copies(4, i => at(15 + i * 30, 161, 1, 0, cut(i % 2 ? stripe : stock, "M-15 0H15A15 15 0 1 1 -15 0Z"))),
      rule(ink, 3, "M0 160H120"),
      cut(ink, "M120 165Q109 222 46 262H120Z"),
    ]),
    rule(ink, 2.5, "M53 0L77 137M185 0L164 137"),
    rule(sun, 6, "M67 137H174"), disk(ink, 77, 137, 5), disk(ink, 164, 137, 5),
    star(stock, 202, 45, 11), star(stock, 33, 87, 8),
    cut(sun, "M0 253H240V360H0Z"),
    cut(ink, "M0 272H79V314H0ZM89 314V263H81V255H140V264H134V277H176L170 249H166V242H200V249H196L191 277H200V300L223 314Z"),
    cut(teal, "M99 267H121V283H99Z" + row(4, i => `M${5 + 18 * i} 280h12v14h-12Z`)),
    rule(stripe, 5, "M0 305H76M142 284H181"),
    copies(5, i => at([17, 64, 113, 161, 194][i], 316, i === 2 ? 1 : .65, 0,
      disk(ink, 0, 0, 21), disk(stripe, 0, 0, 14), disk(stock, 0, 0, 6))),
    rule(ink, 5, "M0 339H240"),
  ];
}

export const early = {
  "1927-wings": wings,
  "1929-the-broadway-melody": broadway,
  "1930-all-quiet-on-the-western-front": allQuiet,
  "1931-cimarron": cimarron,
  "1932-grand-hotel": hotel,
  "1933-cavalcade": cavalcade,
  "1934-it-happened-one-night": oneNight,
  "1935-mutiny-on-the-bounty": bounty,
  "1936-the-great-ziegfeld": ziegfeld,
  "1937-the-life-of-emile-zola": zola,
  "1938-you-can-t-take-it-with-you": takeIt,
  "1939-gone-with-the-wind": wind,
  "1940-rebecca": rebecca,
  "1941-how-green-was-my-valley": valley,
  "1942-mrs-miniver": miniver,
  "1944-going-my-way": goingMyWay,
  "1945-the-lost-weekend": weekend,
  "1946-the-best-years-of-our-lives": bestYears,
  "1947-gentleman-s-agreement": agreement,
  "1948-hamlet": hamlet,
  "1949-all-the-king-s-men": kingsMen,
  "1950-all-about-eve": eve,
  "1951-an-american-in-paris": paris,
  "1952-the-greatest-show-on-earth": circus,
};
