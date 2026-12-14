// Four landscape plates for the illustrated tickets. Each print uses a single sheet
// of warm paper and its own small set of inks. All cuts are local to the 240 × 360 plate.
import { s } from "../../ui/dom.js";

const paper = "#fff1ce";
const cut = (fill, d) => s("path", { fill, d });
const rule = (stroke, width, d) => s("path", { fill: "none", stroke, "stroke-width": width, d });
const disc = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
const sheet = (ink) => cut(ink, "M0 0H240V360H0Z");
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const place = (transform, ...art) => s("g", { transform }, ...art);

// A handful of flowers in the foreground against the whole field behind them.
export function colorPurple() {
  const gold = "#f7b34c", peach = "#e77d64", lavender = "#d19add", violet = "#8841ae", plum = "#302043";
  const bloom = (x, y, size, angle, base, tip) => place(`translate(${x} ${y}) rotate(${angle}) scale(${size})`,
    cut(base, "M0 0C-14 -4 -29 -18 -23 -31Q-20 -38 -11 -36Q-8 -46 2 -45Q11 -46 13 -37Q27 -39 27 -27C26 -15 12 -3 0 0Z"),
    cut(tip, "M0 0C-30 8 -44 -4 -41 -16Q-40 -22 -33 -23Q-35 -31 -26 -31Q-13 -28 0 0M0 0Q13 -30 30 -29Q39 -28 37 -18Q46 -13 41 -4C37 4 24 6 0 0"),
    cut(base, "M0 -2Q19 -9 28 7Q35 18 23 22Q24 30 14 30Q5 26 1 18Q-8 33 -19 29Q-27 27 -25 20Q-37 18 -31 8Q-22 -6 0 -2"),
    rule(plum, 1.2, "M-24 -19L-6 -4L-31 -12M-11 -24L-3 -7L-3 -29M12 -27L4 -7L17 -20M10 -3L28 -16M15 0L32 -7M-5 5L-21 14M-16 20L-3 7V17M5 7L14 21M6 4L22 15"),
    disc(plum, 0, 0, 10), disc(gold, -1, -1, 6),
    cut(paper, "M-7 -7h3v2h-3ZM0 -9h2v3h-2ZM5 -6h3v3h-3ZM8 0h2v2H8ZM-10 -1h2v2h-2Z")
  );
  return [
    sheet(gold), disc(paper, 75, 80, 46),
    cut(peach, "M0 109Q47 95 122 110Q189 124 240 96V163H0Z"),
    rule(paper, 1.7, "M0 65H55M8 71H41M111 92H191M157 87H211M166 52H240"),
    rule(plum, 1.8, "M143 48q6 -1 10 5q1 -7 10 -9M167 35q5 -2 8 3q2 -6 8 -6"),
    cut(violet, "M0 138Q138 81 240 134V171H0Z"),
    // The tree leans in toward the white porch.
    cut(plum, "M115 146Q130 129 126 108Q102 113 106 98Q91 96 101 81Q113 76 113 70Q117 52 137 61Q155 58 159 76Q177 76 174 92Q188 108 163 109Q156 121 138 109Q134 126 139 146Z"),
    rule(gold, 1.3, "M126 128Q134 100 131 79M130 104L113 90M132 98L151 76M133 109L159 97"),
    cut(plum, "M0 134Q67 118 156 131Q203 116 240 118V195H0Z"),
    cut(plum, "M24 117L49 90H70V80H77V90H94L115 117Z"),
    cut(paper, "M29 114L49 92L69 114V144H29ZM69 118H111V142H69Z"),
    cut(peach, "M69 118H111V125H69ZM24 133L32 121H66L74 133Z"),
    cut(plum, "M46 104h6v9h-6ZM44 129h9v14h-9ZM78 125h5v10h-5ZM93 125h5v10h-5Z"),
    rule(paper, 2, "M28 133v13M38 133v13M59 133v13M70 133v13M27 133h44"),
    cut(lavender, "M0 142Q80 132 240 151V303H0Z"),
    cut(violet, "M0 148Q162 172 240 122V285H0Z"),
    cut(lavender, "M0 163Q122 179 240 139Q172 188 0 193Z"),
    cut(peach, "M22 166Q114 152 60 140Q141 151 22 166"),
    cut(violet, repeat(17, (i) => `M${88 + i * 9} ${163 - Math.round(i * i / 13) + (i * 2 % 5)}l4 -2 2 1 -3 2Z`)),
    cut(lavender, "M4 150h4v2H4ZM9 152h7v2H9ZM23 153h6v2h-6ZM117 153h7v2h-7ZM144 151h6v2h-6ZM154 150h7v2h-7ZM187 146h8v2h-8ZM198 143h6v2h-6Z"),
    cut(plum, "M0 229Q122 129 240 183V360H0Z"),
    // Receding swathes of small, bright flowers.
    cut(lavender, repeat(27, (i) => `M${i * 9} ${209 - Math.round(Math.sin(i / 11) * 29) + (i * 7 % 12)}l4 -4 5 1 -3 3Z`)),
    cut(violet, repeat(22, (i) => `M${i * 11} ${221 - Math.round(Math.sin(i / 9) * 19) + (i * 11 % 17)}q5 -10 12 -5q-2 5 -12 5`)),
    cut(gold, "M7 206l3 -2 2 4 -5 1ZM36 202l5 -3 3 3 -7 2ZM80 187l3 -2 3 3 -5 2ZM89 209l6 -4 4 4 -7 3ZM129 190l3 -4 6 2 -7 3ZM120 210l4 -5 3 3 -5 3ZM204 194l3 -4 5 3 -6 3Z"),
    rule(violet, 2.2, "M45 313L18 288M79 311L75 262M110 287L105 233M139 328L158 298M180 340L174 313M210 330L230 263"),
    cut(violet, "M18 290q-10 -1 -8 -12l6 4 3 -6q7 10 -1 14M105 234q-8 -2 -7 -13l6 5 5 -8q6 13 -4 16M158 300q-6 -6 1 -14l2 6 7 -2q0 9 -10 10M174 315q-10 -1 -9 -10l6 1 2 -7q8 8 1 16M230 266q-8 -5 0 -15l3 6 6 -2q-1 10 -9 11"),
    cut(violet, "M0 287Q17 282 51 317Q34 309 0 307ZM27 360Q84 276 151 275Q137 301 73 321L48 360ZM118 360Q116 293 104 285Q139 305 135 360ZM182 304Q174 347 239 358V323Q224 307 182 304"),
    rule(lavender, 2, "M118 360Q78 320 61 243M77 360Q121 307 169 247M194 360Q194 270 244 214M76 293Q72 273 15 257M133 291L142 265M25 360L86 314"),
    bloom(9, 255, .58, -33, violet, lavender),
    bloom(61, 237, .91, -17, lavender, violet),
    bloom(232, 216, .59, 24, violet, lavender),
    bloom(171, 246, 1.31, 19, violet, lavender),
    bloom(128, 332, .74, -28, lavender, violet),
    bloom(15, 335, .95, 15, violet, lavender),
  ];
}

// Five ruling lines of the score follow the folds of the mountain pasture.
export function soundOfMusic() {
  const sky = "#63b6c6", red = "#e45337", blue = "#26667d", lime = "#b3c956", pine = "#114443";
  const spruce = (x, y, size) => place(`translate(${x} ${y}) scale(${size})`,
    cut(pine, "M0 -39L-7 -20H-4L-11 -10H-7L-14 0H14L7 -10H11L4 -20H7Z")
  );
  const note = (x, y, angle, tail) => place(`translate(${x} ${y}) rotate(${angle})`,
    cut(paper, "M4 -5V-34H7V-2C7 5 -6 8 -8 2Q-10 -5 4 -5"),
    tail && cut(paper, "M7 -34C8 -28 23 -26 14 -12Q15 -23 5 -24Z")
  );
  return [
    sheet(sky), disc(red, 162, 69, 44),
    cut(paper, "M0 45H106L78 42Q68 36 47 39Q25 31 0 35ZM240 71H169L209 68L220 65H240ZM66 60H93L79 57ZM135 45H146L129 42H105Z"),
    cut(blue, "M0 103L18 91L27 94L67 53L106 107L127 88L155 116L188 79L207 104L221 94L240 104V214H0Z"),
    cut(paper, "M9 111L67 53L100 99L72 82L85 113L59 79L40 100L49 80ZM104 110L127 88L146 108L128 102L131 119L119 101ZM150 121L188 79L216 117L194 102L198 121L180 103L163 124L170 108Z"),
    cut(pine, "M0 136L48 98L66 126L88 112L137 158L172 128L192 140L240 100V210H0Z"),
    cut(lime, "M0 147Q65 135 190 196L240 181V360H0Z"),
    cut(sky, "M240 109Q175 164 98 174L153 200H240Z"),
    cut(lime, "M240 148Q190 166 134 176Q50 195 0 220V290H240Z"),
    cut(blue, "M0 191Q81 131 240 224V311H0Z"),
    spruce(183, 170, .52), spruce(201, 172, .91), spruce(212, 175, .49), spruce(220, 170, .79), spruce(235, 163, .56),
    // The little church on the far hill.
    cut(paper, "M135 192V170L145 158L156 170V193ZM155 194V175H188V202ZM112 185V160H124V186Z"),
    cut(red, "M129 171L144 156H178L194 175H155L144 163L137 171ZM108 161Q105 154 113 148Q118 144 118 131Q118 144 123 148Q130 154 128 161Z"),
    cut(pine, "M115 167q3 -5 6 0v7h-6ZM142 175h6v8h-6ZM162 180h4v8h-4ZM173 180h4v8h-4"),
    rule(paper, 1.5, "M118 134v-12M114 126h8"),
    cut(lime, "M0 213Q76 159 214 197L240 203V360H0Z"),
    spruce(35, 214, 1.41), spruce(11, 211, .79), spruce(57, 213, .8),
    cut(pine, "M0 185C98 287 199 152 240 171V360H0Z"),
    cut(lime, "M0 298Q70 360 208 300Q72 377 0 311ZM132 359Q190 328 240 323V360H132Z"),
    rule(paper, 1.55, repeat(5, (i) => `M-10 ${217 + i * 9}C86 ${329 + i * 9} 185 ${204 + i * 9} 251 ${205 + i * 9}`)),
    note(28, 269, 17, true),
    note(76, 287, -8), note(106, 273, -10),
    cut(paper, "M75 252L107 238V245L76 259Z"),
    note(151, 250, -9, true),
    note(193, 234, -8), note(221, 226, -7),
    cut(paper, "M192 199L222 191V197L193 205Z"),
  ];
}

// The floating quill and the empty bench. Each slat throws a shadow across the paving.
export function forrestGump() {
  const sky = "#69a9b6", blue = "#33647a", iron = "#173549", brick = "#b74532", ochre = "#eeae54";
  const end = (x, direction) => place(`translate(${x} 0) scale(${direction} 1)`,
    cut(iron, "M-3 259H10V270Q1 283 10 302H0L-2 292Q-5 298 -11 302H-17Q-2 282 -5 269Z"),
    cut(iron, "M18 232Q-9 227 -13 246Q-14 257 -3 249Q2 242 18 245L19 239Z"),
    rule(iron, 4, "M-10 249Q-8 259 7 265M-2 245Q-5 262 15 262"),
    rule(ochre, 1.5, "M-10 244Q-5 233 12 235M0 271Q-1 287 -8 296")
  );
  return [
    sheet(sky),
    disc(ochre, 166, 90, 46),
    rule(paper, 1.5, "M0 69H53M11 62H83M177 121H240M196 127H229M55 156H89"),
    // Diagonal barbs and a cream spine. The tiny cuts get wider towards the base.
    cut(paper, "M188 28C139 26 96 43 73 77L94 68L69 82Q59 94 56 110L83 99L54 116Q50 125 52 137L69 126L52 142L49 159L64 153L54 166L72 154L67 163Q100 157 124 135L93 147L131 129L147 108L107 125L154 101Q169 72 188 28"),
    cut(blue, "M188 28Q137 67 114 95L155 64L114 99L168 69Q167 76 154 101L107 125L146 111L131 129L93 147L116 140L67 163Q80 116 188 28"),
    cut(paper, "M31 185C65 171 67 117 144 63Q75 106 55 155Q48 173 30 181Z"),
    rule(sky, 1.6, "M80 128L103 82M94 110L109 74M126 73L137 51M68 146L77 122M83 90L104 79"),
    rule(paper, 1.5, "M102 108L150 78M86 128L123 108M116 101L157 80M79 141L97 132"),
    // Trees either side of the square, some of their foliage picked out in blue.
    cut(blue, "M0 194Q14 170 35 195Q46 185 61 204Q95 188 112 206Q121 190 139 193Q152 165 169 180Q174 164 184 167Q198 146 211 163Q233 149 240 169V270H0Z"),
    cut(iron, "M0 141Q20 144 14 160Q27 161 23 178Q11 186 0 181ZM240 84Q218 98 223 118Q194 127 205 148Q184 174 209 181Q227 181 226 164Q231 172 240 170ZM240 196Q222 185 206 202Q185 197 170 218H60Q49 201 33 211Q24 181 0 195V249H240Z"),
    rule(iron, 5, "M231 157L221 231M225 197L207 173M5 170L19 218"),
    rule(sky, 2, "M210 132v27M214 154v9M218 144v14M8 154v17M233 130v16"),
    cut(ochre, "M0 237H240V360H0Z"),
    rule(brick, 1.4, "M0 278H240M0 322H240M89 238L-9 350M120 238V360M151 238L248 348"),
    cut(blue, "M57 298H190L94 360H0V336ZM188 298H205L117 360H104ZM0 305L37 298H46L0 319Z"),
    rule(ochre, 3, "M0 344L72 302M18 360L107 302M57 360L140 302M0 330L53 300"),
    // Cast iron frame and red painted wood.
    cut(iron, "M43 196H53V259H43ZM187 196H197V259H187ZM37 245H203L210 262V270H30V262Z"),
    cut(brick, repeat(3, (i) => `M33 ${200 + 15 * i}H207v12H33Z`) + "M38 246H202L204 251H36ZM35 253H205L208 259H32ZM30 261H210V266H30Z"),
    rule(paper, 1.5, "M33 200H207M33 215H207M33 230H207M37 246H203M34 253H206M30 261H210"),
    cut(iron, repeat(3, (i) => `M46 ${205 + i * 15}h3v3h-3ZM191 ${205 + i * 15}h3v3h-3Z`)),
    end(40, 1), end(200, -1),
    // A small, unopened box with a ribbon.
    cut(iron, "M130 235H168L172 250H124V242Z"),
    cut(paper, "M129 235H166L170 241H124ZM124 242H170V248H124Z"),
    cut(iron, "M145 235H150V248H145ZM148 236Q135 235 137 229Q142 226 148 233Q154 226 159 229Q159 234 148 236"),
  ];
}

// The skyline under a pair of shooting stars, from a bend in the Hollywood Hills.
export function laLaLand() {
  const night = "#17173a", violet = "#49388c", lilac = "#a064a1", coral = "#ef8784", gold = "#ffbf51";
  const flare = (x, y, size) => place(`translate(${x} ${y}) scale(${size})`,
    cut(paper, "M0 -13Q1 0 10 0Q1 1 0 13Q-1 1 -10 0Q-1 0 0 -13")
  );
  const palm = (x, y, size) => place(`translate(${x} ${y}) scale(${size})`,
    cut(night, "M-9 77Q5 36 -1 -1Q-20 -1 -24 16Q-26 2 -15 -4Q-20 -6 -31 -2Q-19 -15 -5 -9Q-11 -19 -21 -20Q-8 -24 1 -11Q5 -24 22 -21Q14 -20 9 -11Q24 -16 33 -3Q22 -7 15 -4Q27 1 24 14Q18 1 9 0Q14 7 9 17L2 1Q7 39 0 77Z")
  );
  return [
    sheet(violet),
    cut(lilac, "M0 123Q105 178 240 107V270H0Z"),
    cut(coral, "M0 174Q130 150 240 134V273H0Z"),
    disc(paper, 178, 68, 25), disc(violet, 171, 61, 24),
    rule(lilac, 1, "M113 66L200 10M145 60L213 17"),
    flare(113, 66, .85), flare(145, 60, .47), flare(30, 37, .66), flare(215, 111, .62), flare(141, 114, .9),
    cut(paper, "M97 26h2v2h-2ZM57 43h2v2h-2ZM33 84h2v2h-2ZM136 37h2v2h-2ZM127 90h2v2h-2ZM116 129h2v2h-2ZM193 32h2v2h-2ZM51 145h2v2h-2ZM160 92h2v2h-2ZM220 60h2v2h-2ZM21 112h2v2h-2ZM202 97h2v2h-2Z"),
    cut(lilac, "M0 192L35 179L49 188L78 171L115 195L153 181L166 186L204 162L240 177V275H0Z"),
    cut(violet, "M0 200L61 184L128 216L190 191L240 198V275H0Z"),
    // Downtown lights and the band of windows along the ridge.
    cut(night, "M0 202L72 220H105V208H116V214H124V199H135V218H139V187H143V181H145V176H149V183H154V216H161V195H173V226H181V205H194V224H240V280H0Z"),
    rule(gold, 2, "M128 203h4M107 214h4M145 187h7M144 196h2M144 201h2M149 201h2M149 212h2M165 202h5M165 208h3M165 216h2M184 208h6"),
    cut(violet, "M0 224Q139 214 240 242V283H0Z"),
    cut(coral, repeat(28, (i) => `M${i * 9} ${224 + Math.round(i * i / 32) + (i * 9 % 12)}h4v2h-4Z`)),
    cut(night, "M0 247Q87 276 240 216V360H0Z"),
    palm(225, 153, 1.18), palm(185, 224, .59), palm(18, 193, .88),
    rule(gold, 1.8, "M101 261h4M111 260h4M121 258h4M130 256h4M139 254h4M148 251h4M156 249h3M165 246h2M172 244h2M178 242h2"),
    cut(lilac, "M0 266Q160 315 240 275V360H0Z"),
    cut(violet, "M0 266Q108 301 240 289V360H0Z"),
    rule(night, 2, "M0 292L240 327M38 360L185 289M55 283L6 300M211 360L240 338"),
    // The light and its reflection on the path.
    disc(lilac, 73, 104, 49), disc(coral, 73, 104, 38), disc(gold, 73, 104, 29),
    rule(night, 2.8, "M73 165Q70 151 59 147C43 144 47 134 51 137Q54 138 52 141M73 165Q76 151 87 147C103 144 99 134 95 137Q92 138 94 141"),
    cut(night, "M88 297L240 345V360H211L58 297Z"),
    cut(night, "M67 128H79L77 148L80 251L88 278V286H92V298H54V286H58V278L66 251L69 148ZM56 122Q39 83 70 76V65H76V76Q107 83 90 122L82 132H64Z"),
    cut(paper, "M73 79C46 83 54 121 65 124H81C92 121 100 83 73 79"),
    rule(night, 2, "M73 76Q55 98 71 127M73 76Q91 98 75 127M49 91H97M55 116H91"),
    disc(night, 73, 66, 5),
    rule(gold, 1.5, "M62 127H84M68 134H78M68 141H78M75 146L77 250L83 277M62 278H85M59 287H87"),
    rule(lilac, 1.7, "M111 327L150 336M77 323L120 335M183 304L208 308M16 315L54 325M214 338L240 345M94 353L114 359"),
    rule(coral, 1.4, "M14 288L39 293M92 296L124 301M136 284L153 284M185 318L203 321"),
    flare(28, 134, .7), flare(107, 146, 1),
  ];
}
