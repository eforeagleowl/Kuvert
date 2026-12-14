// Four full-bleed plates for Kuvert's illustrated tickets. All the shapes are local to the
// 240 by 360 sheet, including the reflected cuts in the lapels and the wings.
import { s } from "../../ui/dom.js";

const path = (fill, d) => s("path", { fill, d });
const rule = (stroke, width, d) => s("path", { fill: "none", stroke, "stroke-width": width, d });
const disc = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
const sheet = (fill) => s("rect", { width: 240, height: 360, fill });
const group = (transform, ...marks) => s("g", { transform }, ...marks);
const pair = (draw) => [draw(), group("translate(240 0) scale(-1 1)", draw())];
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const spark = (x, y, r) => `M${x} ${y - r}q0 ${r} ${r * .7} ${r}q${-r * .7} 0 ${-r * .7} ${r}q0 ${-r} ${-r * .7} ${-r}q${r * .7} 0 ${r * .7} ${-r}Z`;

// The Godfather. A buttonhole interrupts the otherwise perfect symmetry of evening dress.
export function godfather() {
  const black = "#101927", silk = "#263b49", ivory = "#f8eace", red = "#dd322a", wine = "#8a202c", coral = "#ff7951";
  return [
    sheet(black),
    path(ivory, "M28 0H212L120 263Z"),
    pair(() => [
      path(silk, "M15 0H51L120 261V322L10 85L54 97L8 61Z"),
      path(black, "M38 0H52L120 254V271Z"),
      rule(black, 1.2, "M54 97L116 244M65 96L40 21M44 119L97 229"),
      path(silk, "M51 0H86L120 46L78 91Z"),
      path(ivory, "M50 0H85L118 44L74 78Z"),
      rule(silk, 1, "M86 68L109 141M90 65L113 138M95 64L114 119M100 61L115 103"),
      path(black, "M120 39Q103 23 72 18Q67 45 74 74L119 53Z"),
      path(silk, "M110 45L76 28L82 39ZM108 49L79 58L77 66Z"),
    ]),
    path(black, "M110 33H130L132 53L111 57Z"),
    path(silk, "M114 36L127 35L124 50H117Z"),
    ...[87, 116, 145, 174].map((y) => disc(black, 120, y, 4)),
    rule(silk, 2, "M164 269L240 255M23 258L104 273M119 321V360"),
    path(ivory, "M166 262L191 237L198 243L208 230L229 251Z"),
    // Three long leaves folded into the lapel, under the mass of frilled petals.
    path(silk, "M151 191Q149 233 161 274L155 272Q143 230 151 191M149 249Q126 208 94 208Q120 228 149 249M152 232Q202 229 229 200Q190 204 152 232"),
    rule(ivory, 1.3, "M153 235Q163 216 172 196M164 227L202 213M140 234L122 218"),
    group("translate(160 155) rotate(12)",
      path(wine, "M-61 -16L-54 -18L-60 -25L-46 -30L-48 -42L-37 -42L-37 -50L-19 -48L-13 -60L-3 -55L3 -61L15 -48L26 -54L30 -47L42 -50L42 -41L53 -37L50 -29L63 -21L56 -12L65 -4L59 5L64 12L49 18L55 27L47 29L45 42L31 40L30 51L20 49L16 57L2 50L-5 60L-14 53L-24 56L-29 44L-42 45L-42 34L-54 31L-51 21L-65 12L-60 5L-67 -3Z"),
      path(red, "M-62 -15L-50 -16L-52 -28L-43 -27L-43 -44L-31 -41L-32 -49L-18 -47L-9 -60L-2 -53L5 -58L14 -46L22 -54L31 -44L43 -48L41 -39L54 -36L50 -27L61 -23L56 -14L63 -8Q39 -8 26 9Q46 0 56 1L53 11L62 15L45 23L46 34L34 33L34 42Q21 42 9 28L15 47L3 44L-6 55L-16 47L-24 50L-28 35L-41 42L-42 31L-51 28L-48 17L-57 17L-55 5L-63 4L-60 -5Q-42 -5 -23 12Q-30 -2 -62 -15"),
      path(wine, "M-45 -33Q-21 -23 -18 0Q-27 -12 -50 -17L-37 -20ZM-24 -39L-11 -30L-10 -44Q7 -29 3 -20L-9 -23L-13 -9ZM10 -27Q17 -41 36 -39L27 -31L39 -31Q23 -26 12 -8L17 -27ZM19 -8Q30 -24 51 -21L39 -14L43 -10L15 5ZM-44 7Q-21 22 -5 19L-11 34L-19 25L-31 28L-26 21L-40 20ZM0 20Q21 21 35 9L30 18L46 14Q36 27 19 29L13 23L7 31Z"),
      path(coral, "M-45 -37L-32 -33L-38 -42Q-24 -39 -21 -24ZM-2 -50L7 -45L9 -31ZM26 -32L34 -41L40 -36ZM-18 -19L-9 -12L-4 -19L4 -13L10 -17L7 -3Q-9 -6 -18 -19M14 6L33 -5L29 2L37 2L18 12ZM-53 3L-39 6L-24 17ZM-29 29L-10 41L-21 40Z"),
      path(wine, "M-20 -7L-2 1L1 -4L5 2L15 -4L9 8L-2 15L-16 8L-8 7Z"),
      rule(coral, 1.5, "M-58 -12L-43 -8M-20 -47L-14 -39M45 -34L42 -27M-5 32L-6 44M20 32L29 36M-45 16L-39 26"),
    ),
    disc(silk, 120, 316, 7),
    rule(black, 1.5, "M118 314L122 318M122 314L118 318"),
    path(red, "M113 201Q116 213 107 219L101 216L96 219L98 212ZM74 249Q66 253 60 270L49 264L52 256L46 254Q55 248 74 249M57 300Q45 322 29 313L34 308L31 304Q45 307 57 300"),
  ];
}

// Oppenheimer. Three orbits suspended over a landscape of diminishing mesas.
export function oppenheimer() {
  const black = "#221e2b", red = "#ae2921", flame = "#e85524", gold = "#ffab33", ivory = "#fff1bc";
  return [
    sheet(red),
    group("translate(120 151)",
      disc(flame, 0, 0, 137),
      ...Array.from({ length: 48 }, (_, i) => group(`rotate(${i * 7.5})`,
        path(i % 3 ? gold : flame, `M-1 -64L${i % 3 ? -2 : -7} ${-111 - (i * 41 % 67)}L2 -64Z`),
      )),
      disc(gold, 0, 0, 99),
      disc(flame, 0, 0, 83),
      disc(ivory, 0, 0, 77),
      disc(gold, 0, 0, 66),
      ...Array.from({ length: 24 }, (_, i) => group(`rotate(${i * 15})`,
        path(ivory, `M0 ${-59 - (i * 17 % 18)}L4 -18H-4Z`),
      )),
      // Three fine cuts chase each other around the nucleus.
      ...[-37, 203, 83].map((angle) => group(`rotate(${angle}) scale(.95)`,
        s("ellipse", { rx: 31, ry: 113, stroke: black, "stroke-width": 2.2, fill: "none" }),
        path(black, "M4 -112C34 -111 47 63 13 102Q34 54 28 -35Q24 -96 4 -112"),
        disc(black, 15, -99, 8),
      )),
      disc(red, 0, 0, 22),
      disc(black, 0, 0, 15),
      path(ivory, spark(0, 0, 13)),
    ),
    path(red, "M0 232L37 241L70 262L124 267L175 255L185 244L210 240L240 222V360H0Z"),
    path(gold, "M0 247L51 256L77 264L128 269L202 252L240 258V290H0Z"),
    path(flame, "M0 248L31 256L78 268L115 271L165 267L125 275L240 271V360H0Z"),
    path(red, "M0 255L91 276L0 270ZM240 287H106L156 281L93 280L213 271H240Z"),
    path(black, "M0 214L21 222L27 242L44 245L53 262L91 278H0ZM240 221L221 223L219 231L201 233L191 255L149 267L240 262ZM0 272L159 294L106 303L240 288V360H0Z"),
    path(red, "M0 260L10 249L13 229L19 241L20 260L23 248L33 262ZM205 251L210 234L216 247L218 239L222 252ZM0 317L82 305L11 323L151 309L0 347ZM240 340L141 321L240 325Z"),
    rule(gold, 1.4, "M0 282L83 291M21 290L45 292M115 285H164M173 283H207M120 303L212 295M147 306L177 304M72 319L123 314"),
    rule(red, 2.4, "M32 8L45 30M193 3L176 40M4 61L31 82M207 75L228 58"),
  ];
}


// Pulp Fiction. Only the light escapes the case.
export function pulpFiction() {
  const red = "#b53224", black = "#191b26", wine = "#59202a", gold = "#f99c25", lemon = "#ffdc58", ivory = "#fff2cc";
  return [
    sheet(red),
    path(wine, "M0 0H48L143 238L207 0H240V360H0Z"),
    path(black, "M0 251L240 206V360H0Z"),
    path(wine, "M0 324L216 249L240 246V273L0 356ZM0 306L68 294L0 316Z"),
    rule(red, 1, "M0 339L79 314M0 344L99 310M0 264L36 258"),
    group("translate(5 8) scale(.95) rotate(-9 120 207)",
      // The opened lid behind the shafts of light, then the brass rim of its lower half.
      path(black, "M54 204L34 117Q33 105 44 105H197Q208 105 207 118L188 204Z"),
      path(red, "M60 196L42 113H199L181 196Z"),
      path(wine, "M64 193L50 119H191L176 193Z"),
      rule(gold, 1.5, "M54 158L45 116H194L186 158"),
      path(black, "M52 190H189L218 232V278Q218 286 210 286H30Q22 286 22 278V232Z"),
      path(gold, "M51 191H189L218 232H22Z"),
      path(lemon, "M58 196H182L203 226H37Z"),
      path(ivory, "M64 202H176L195 222H45Z"),
      // The rays are solid inks. Their edges disappear into the open case.
      path(gold, "M49 221L-56 86L82 186L38 -60L151 183L247 12L172 193L270 126L191 221Z"),
      path(lemon, "M55 220L-36 33L101 194L75 -53L137 188L193 21L165 189L234 125L178 220Z"),
      path(ivory, "M60 221L31 164L93 205L75 118L113 196L139 -27L140 190L183 126L162 211L189 196L182 222Z"),
      path(ivory, spark(53, 64, 13) + spark(164, 92, 9) + spark(91, 151, 12) + spark(62, 142, 5) + spark(181, 172, 6) + spark(81, 184, 6)),
      rule(ivory, 1.6, "M24 103L50 151M96 59L111 147M9 154L44 195M188 110L210 58M195 163L219 138"),
      disc(lemon, 116, 55, 3), disc(gold, 191, 80, 3), disc(lemon, 207, 172, 2),
      // Leather, locks, and the hinged handle.
      path(wine, "M22 234H218V243H22ZM29 251H199L31 281Z"),
      rule(gold, 2.1, "M22 232H218M22 245H218M24 250V271M27 281H62M175 282H211V278"),
      rule(red, 1.5, "M35 278L118 263M188 250H205V268M118 279H186"),
      pair(() => [
        path(gold, "M45 234H67V256H45ZM23 264H30V279H36V285H29Q23 285 23 279ZM79 246H91V259H79Z"),
        path(black, "M48 238H64V250H48ZM81 249H89V257H81Z"),
        path(lemon, "M50 241H62V246H50ZM46 235H66V237H46Z"),
        disc(black, 56, 253, 1.5),
        rule(gold, 2, "M82 254V268M88 254V268"),
      ]),
      path(gold, "M79 265H92V283H148V265H161V292Q161 300 153 300H87Q79 300 79 292Z"),
      path(black, "M81 268H90V286H150V268H159V291Q159 297 153 297H87Q81 297 81 291Z"),
      rule(ivory, 1, "M83 270V291Q83 295 88 295H122M152 270V284"),
    ),
    path(lemon, spark(56, 91, 7) + spark(197, 27, 10)),
  ];
}


// Acherontia. The pale skull is part of the thorax, between two pairs of wings.
export function silence() {
  const paper = "#f3e5bc", soot = "#162127", rust = "#ca3f2b", gold = "#efad43", teal = "#38716b";
  return [
    sheet(paper),
    disc(rust, 120, 172, 88),
    s("circle", { cx: 120, cy: 172, r: 94, fill: "none", stroke: rust, "stroke-width": 1 }),
    pair(() => [
      path(soot, "M117 172Q60 133 34 201Q37 253 78 279L83 275L89 277L92 269L97 268L98 259L104 255L104 245L109 238Z"),
      path(gold, "M113 185Q56 155 43 202Q44 243 77 262L82 258L87 259L89 250L95 246L96 239L101 235Z"),
      path(soot, "M43 195Q66 201 75 222L84 216L96 229L104 208L98 242L85 232L76 237L68 223L63 225L51 204Z"),
      path(rust, "M85 196Q104 190 103 216L93 209L91 214Z"),
      rule(soot, 1.5, "M58 189L74 216L80 263M66 187L89 226L86 259M80 191L93 222L94 249"),
      rule(paper, 1.7, "M40 216Q48 248 74 266M48 229L55 242M54 233L63 245M58 230L67 239M65 233L71 238M74 271L79 274"),
      // Forewing, with a scalloped trailing edge and a band of cold blue scales.
      path(soot, "M113 147Q77 90 17 74Q7 113 14 146L20 151L18 158L26 166L25 173L34 179L34 187L42 190L44 196Q60 197 80 186L86 190L102 181L111 187Z"),
      path(teal, "M19 82Q49 91 78 119L65 116L74 129L58 124L62 134L44 126L46 131Q24 120 19 82M18 131L36 150L30 153L44 163L37 165L50 178L43 183L22 158Z"),
      path(gold, "M20 91Q38 135 73 140L66 130L87 140L82 130L108 152L93 149L94 155L81 149L83 156Q35 149 20 91M26 134L65 169L57 173L69 181L49 177L54 171L43 159L48 160Z"),
      path(paper, "M19 80Q46 85 81 122L49 98ZM17 121L26 137L17 133ZM36 137L51 146L48 149ZM62 162Q68 154 87 161L95 168L86 166L79 176L79 168L70 173Z"),
      disc(soot, 42, 109, 11), disc(rust, 42, 109, 7), disc(paper, 42, 109, 3),
      rule(paper, 1.4, "M23 143L24 149M28 151L30 157M33 162L37 169M41 173L45 181M49 185L56 185M62 185L70 182M52 114L64 119M51 119L55 121M91 178L102 174M93 126Q104 135 109 152"),
      // Antennae curve back towards the moon.
      rule(soot, 2, "M116 137Q109 87 81 61Q68 49 66 61Q66 66 71 65"),
      path(soot, "M95 76Q104 98 112 123Q109 94 95 76"),
      disc(soot, 71, 64, 2.6),
      path(teal, "M97 171L104 160L103 175ZM104 154L98 145L100 154Z"),
      path(rust, spark(44, 281, 6) + spark(77, 303, 4) + spark(101, 54, 4)),
    ]),
    path(soot, "M110 139Q111 124 120 124Q129 124 130 139Q147 161 133 193Q138 225 120 254Q102 225 107 193Q93 162 110 139"),
    path(gold, "M111 140Q120 132 129 140L120 137ZM108 187L120 194L132 187L131 194L120 201L109 194ZM109 202L120 208L131 202L130 209L120 215L110 209ZM111 216L120 221L129 216L128 222L120 227L112 222ZM114 230L120 234L126 230L124 236L120 239L116 236Z"),
    path(paper, "M104 160Q103 143 120 143Q137 143 136 160L134 165L136 170L129 174L127 182L120 185L113 182L111 174L104 170L106 165Z"),
    pair(() => path(soot, "M107 160Q107 154 112 156L118 159Q117 165 110 165ZM119 165L116 171L119 170ZM114 177H116V183H114Z")),
    rule(soot, 1.7, "M120 177V185M111 176Q120 179 129 176"),
    path(soot, spark(120, 49, 19) + spark(120, 300, 16)),
  ];
}
