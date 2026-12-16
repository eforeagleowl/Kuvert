// The first run of companion prints. Each film is cut on a 240 × 360 sheet.
import { sheet, cut, line, disc, oval, box, group, draw, repeat, pair, spark } from "./press.js";

const paper = "#fff0cf", navy = "#152940", gold = "#ffbb4d", red = "#df402d";
const at = (x, y, scale, angle, ...nodes) => group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`, nodes);
const flares = (ink, ...points) => cut(ink, points.map(([x, y, r]) => spark(x, y, r)).join(""));
const birds = (ink, ...points) => points.map(([x, y, k]) => at(x, y, k, -9,
  line(ink, 2, "M-12 -5Q-3 -5 0 2Q3 -6 12 -5")));

export const nominees = {
  // Searchlights over London.
  "1930-hell-s-angels": () => {
    const sky = "#365470", ice = "#99c8c9";
    return [
      sheet(sky), disc(red, 88, 105, 83),
      cut(ice, "M31 305L132 0H217ZM193 278L0 74V23Z"),
      cut(paper, "M110 179L129 209L144 180L125 146Z"),
      at(123, 125, 1, -17,
        cut(navy, "M-108 -23L-75 -15Q-19 -46 78 -25Q143 0 78 25Q-19 46 -75 15L-108 23L-97 0Z"),
        cut(sky, "M-87 -4Q5 -41 87 -16L103 -3ZM-87 3L99 3Q48 22 -87 3"),
        cut(paper, "M-39 -20Q33 -35 80 -21L56 -21Z"),
        cut(navy, "M22 29H70L63 43H31ZM-54 21H-22L-24 33H-51Z"), line(gold, 3, "M38 36H54M58 36H62M-48 28H-37")),
      cut(navy, "M0 278L20 263L46 283H57V234H69V219H76Q76 190 96 183V167H102V183Q123 189 123 219H131V234H142V263H174V244H186V263L219 245L240 258V360H0Z"),
      line(gold, 4, repeat(6, i => `M${78 + i * 9} 223v13`) + "M17 289V298M40 301V312M61 271V283M173 291V302M215 276V290"),
      line(ice, 2, "M0 319H125M154 331H240M47 343H82M85 343H159"),
    ];
  },

  // A moth perched in a moonlit wood.
  "1935-a-midsummer-night-s-dream": () => {
    const dark = "#22314b", sea = "#227875", mint = "#84d1b0", pink = "#ec7773";
    return [
      sheet(dark), disc(gold, 134, 112, 86), disc(dark, 160, 85, 76),
      flares(paper, [141, 39, 8], [172, 67, 4], [115, 95, 13], [93, 59, 5], [155, 121, 6]),
      pair(() => [
        cut(sea, "M0 0H20L29 51L62 0H72L38 62L18 142L23 286L82 360H0Z"),
        cut(mint, "M11 360Q21 287 99 265Q62 285 49 303Q47 271 17 262Q17 287 38 311Q8 318 11 360M15 223Q43 193 29 146Q6 180 15 223M16 123Q50 89 44 70Q18 82 16 123"),
        cut(pink, "M121 238Q39 215 41 145Q109 156 121 215ZM118 223Q68 198 55 264Q101 263 118 223"),
        cut(gold, "M109 218L56 161Q91 175 109 218M108 228L69 252Q76 229 108 228"),
        line(paper, 1.5, "M117 215Q115 176 93 184"), disc(paper, 94, 184, 3),
      ]),
      oval(dark, 120, 222, 6, 23),
      line(sea, 4, "M120 360V293Q124 259 152 253"),
      at(120, 304, 1, 0, draw(6, i => group(`rotate(${60 * i})`, oval(paper, 0, -19, 9, 19))), disc(pink, 0, 0, 12)),
    ];
  },

  // A single carriage crosses between London and Paris.
  "1935-a-tale-of-two-cities": () => {
    const blue = "#375777", black = "#231e32";
    return [
      sheet(blue), cut(red, "M120 0H240V360H120Z"), disc(paper, 120, 131, 97),
      cut(blue, "M0 183L25 168L49 182V121H43L54 94L65 38L76 94L87 121H81V179L103 160V236H0Z"),
      disc(paper, 65, 137, 12), line(black, 2, "M58 137H65V127M48 120H82M46 156H84"),
      cut(red, "M240 146L218 162V92H193V128H164V92H139V170L124 182V223H240Z"),
      disc(paper, 179, 150, 12), line(paper, 4, "M147 99V122M156 99V122M201 99V122M210 99V122"),
      cut(black, "M0 198L120 211L240 198V360H0Z"),
      cut(gold, "M120 170L0 230V330L120 267L240 326V230Z"),
      at(120, 250, 1, 0,
        cut(black, "M-64 -48H60L52 -38L45 -6L60 9H-62L-49 -14L-52 -39Z"),
        cut(paper, "M-44 -37H-20V-16H-40ZM-15 -37H16V-16H-15ZM21 -37H43L39 -16H21Z"),
        ...[-43, 43].map(x => at(x, 12, 1, 0, disc(black, 0, 0, 24), disc(gold, 0, 0, 20),
          draw(6, i => group(`rotate(${30 * i})`, line(black, 3, "M0 -21V21"))), disc(black, 0, 0, 5)))),
      line(paper, 2, "M12 343L65 302M222 337L174 302"),
    ];
  },

  // An eagle within the laurel wreath.
  "1953-julius-caesar": () => {
    const ink = "#28222c", clay = "#ad4431", ochre = "#f2a746";
    return [
      sheet(clay), disc(ink, 120, 131, 109),
      pair(() => [
        line(ochre, 3, "M124 223A95 95 0 0 1 70 48"),
        at(120, 128, 1, 0, draw(9, i => group(`rotate(${i * 16 - 83}) translate(-95 0)`,
          cut(ochre, "M1 0Q-17 -14 -9 -33Q0 -19 1 0M1 0Q5 -23 24 -28Q24 -9 1 0")))),
        cut(paper, "M24 360V294H16V279H40V263H70V239H121V360Z"),
        line(clay, 4, "M24 292H120M40 277H120M75 260H120"),
        line(ink, 6, "M41 304V360M57 304V360M73 304V360M89 304V360"),
      ]),
      cut(red, "M77 239Q100 231 106 218L122 224L142 213L167 239H127L138 269L115 290L134 360H103L111 304L92 258L116 240Z"),
      cut(paper, "M108 101L116 89L130 90L135 97L143 100L138 108L135 102H128L126 112L137 110L177 77L171 106L147 120L166 115L151 131L133 138L148 162L135 155L135 176L120 184L105 176L105 155L92 162L107 138L89 131L74 115L93 120L69 106L63 77L103 110L115 112L119 99Z"),
      cut(clay, "M114 140L120 153L126 140L120 178ZM76 95L103 118L77 103ZM164 95L137 118L163 103Z"),
    ];
  },

  // The only moving air in the jury room.
  "1957-12-angry-men": () => {
    const slate = "#2c5259", yellow = "#f2bc54";
    return [
      sheet(yellow), line(paper, 7, repeat(20, i => `M0 ${i * 20}h240`)),
      at(120, 181, 1, 0,
        draw(12, i => group(`rotate(${i * 30}) translate(0 -96)`,
          box(navy, -17, -16, 34, 36, 4), box(i === 7 ? red : slate, -14, -9, 28, 24, 3),
          line(i === 7 ? red : paper, 3, "M-14 -13H14"))),
        disc(navy, 0, 0, 86), disc(slate, 0, 0, 82),
        draw(3, i => group(`rotate(${120 * i})`, cut(paper, "M-7 4Q-64 -39 -20 -69Q17 -83 38 -54L10 -4Z"))),
        ...[32, 54, 72].map(r => line(navy, 1.8, `M-${r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0`)),
        draw(8, i => group(`rotate(${i * 22.5})`, line(navy, 1.6, "M0 -77V77"))),
        disc(navy, 0, 0, 19), disc(red, 0, 0, 13)),
      cut(navy, "M84 0H156V11H84ZM84 349H156V360H84Z"),
    ];
  },

  // White linen and a palm frond.
  "1959-the-nun-s-story": () => {
    const forest = "#174043", blue = "#427b73", pine = "#6fa671";
    return [
      sheet(blue), disc(gold, 120, 135, 90),
      pair(() => [
        cut(navy, "M10 360L76 82L122 118V360Z"),
        cut(paper, "M120 64L32 103L85 196L104 110L121 129Z"),
        cut(blue, "M32 103L109 102L84 165L96 114Z"),
        cut(paper, "M121 245L89 215L82 165L121 154Z"),
        line(gold, 2, "M89 181L120 237"),
      ]),
      cut(navy, "M81 112H160L149 178Q120 205 91 178Z"),
      cut(gold, "M115 234H125V280H115ZM102 245H138V254H102Z"),
      at(-31, 392, 1, 63, line(forest, 6, "M0 0V-256"),
        draw(10, i => group(`translate(0 -${27 + 22 * i}) scale(${1 - .054 * i})`,
          cut(pine, "M0 0Q-56 0 -64 -63Q-40 -54 0 0"), cut(forest, "M0 0Q64 -1 69 -69Q22 -46 0 0")))),
    ];
  },

  "1960-the-alamo": () => {
    const sky = "#e57439", brick = "#a63329", night = "#342439";
    return [
      sheet(sky), disc(gold, 120, 129, 91),
      at(120, 115, 1, 0, cut(paper, "M0 -63L14 -17L62 -18L23 10L37 56L0 27L-37 56L-23 10L-62 -18L-14 -17Z")),
      line(paper, 2, "M0 98H51M0 105H32M193 131H240M179 138H220"),
      cut(brick, "M0 186H42V145H58Q65 168 94 141Q120 107 146 141Q175 168 182 145H198V186H240V360H0Z"),
      cut(night, "M0 265H240V360H0ZM98 266V217A22 22 0 0 1 142 217V266ZM107 158H133V178H107Z"),
      cut(gold, "M11 196H32V207H11ZM208 196H229V207H208ZM48 166H59V265H48ZM181 166H192V265H181ZM87 236H94V265H87ZM146 236H153V265H146Z"),
      line(sky, 4, "M68 172H89M152 172H173M61 248H79M163 248H177M91 186H146"),
      cut(brick, "M14 350L102 265H115L53 360ZM140 265L240 301V321L125 265Z"),
      cut(night, "M0 307L38 307L19 262L43 296L34 212L56 284L72 252L62 316Z"),
    ];
  },

  "1961-the-guns-of-navarone": () => {
    const stone = "#375163", sea = "#248787", ice = "#8fcec5";
    return [
      sheet(sea), disc(paper, 72, 108, 58),
      birds(navy, [44, 90, .75], [79, 75, .6]),
      cut(ice, "M0 205L49 173L102 172L135 149V235H0Z"),
      cut(stone, "M240 36L181 44L180 93L143 116L129 164L102 204L85 265L240 291Z"),
      cut(navy, "M240 0L164 0L162 23L122 41L116 84L140 105L112 156L145 189L110 224L123 308L240 331Z"),
      cut(stone, "M240 64L207 103L228 154L204 237L212 158L189 114ZM240 169L202 296L240 274Z"),
      line(gold, 5, "M120 62L162 50C57 196 235 200 111 310C85 336 75 343 74 360"),
      line(navy, 1, "M120 62L162 50C57 196 235 200 111 310C85 336 75 343 74 360", "5 4"),
      cut(navy, "M0 225L59 230L106 220L63 252L22 247Z"),
      cut(ice, "M0 282Q72 248 152 300Q68 277 0 303M240 280Q204 279 139 332Q196 311 240 306"),
      line(paper, 2, "M1 215H45M32 219H64M0 270L78 258M138 347L240 320"),
    ];
  },

  "1962-the-longest-day": () => {
    const smoke = "#65838f", grey = "#c9d6c9", ink = "#253747";
    const chute = (x, y, k, a) => at(x, y, k, a,
      line(ink, 1.5, "M-72 0L0 95L72 0M-35 0L0 95L35 0M0 0V102"),
      cut(paper, "M-72 0A72 72 0 0 1 72 0Q54 -18 36 0Q18 -18 0 0Q-18 -18 -36 0Q-54 -18 -72 0"),
      cut(grey, "M-72 0Q-54 -18 -36 0Q-36 -43 0 -72Q-47 -62 -72 0M0 -72Q36 -43 36 0Q54 -18 72 0Q47 -62 0 -72"),
      cut(ink, "M-6 93H6L5 107L0 114L-5 107Z"));
    return [
      sheet(smoke), disc(gold, 196, 232, 99),
      chute(99, 108, 1.13, 19), chute(189, 151, .48, -19), chute(37, 202, .32, 12),
      cut(grey, "M0 290L59 274L93 285L118 265L138 282L172 271L240 288V360H0Z"),
      cut(ink, "M0 327L34 286L73 319L102 293L144 318V260H139L155 197L173 260H168V290L188 270L220 312L240 298V360H0Z"),
      line(paper, 3, "M154 235V248M150 267V276M161 267V276M29 319V329M40 319V329M87 328V338M190 304V315"),
    ];
  },

  // A kohl-lined eye above the Nile.
  "1963-cleopatra": () => {
    const black = "#1f2034", teal = "#148989";
    return [
      sheet(black),
      at(120, 136, 1, 0, draw(32, i => group(`rotate(${i * 11.25})`, cut(i % 2 ? gold : teal, "M-4 -62L-8 -179L9 -179L4 -62Z")))),
      disc(black, 120, 134, 103), disc(gold, 120, 134, 95), disc(black, 120, 134, 88),
      cut(gold, "M46 117Q96 71 154 89L197 89L176 97Q90 81 46 117M41 140Q83 94 139 119L203 113L181 129L159 128Q101 169 41 140"),
      disc(black, 103, 132, 19), disc(teal, 103, 132, 13), disc(paper, 98, 128, 4),
      cut(teal, "M75 148L86 150V199L73 183Z"),
      line(gold, 5, "M114 150C172 230 190 135 154 158Q143 167 158 168"),
      cut(black, "M0 309L49 239L114 314L166 217L240 286V360H0Z"),
      cut(gold, "M49 239L106 309H67ZM166 217L226 285H183Z"),
      line(teal, 3, "M0 318H121M76 330H240M1 343H176M180 343H210"),
      cut(red, "M119 36L137 62L120 80L103 62Z"),
    ];
  },

  "1964-dr-strangelove": () => {
    const black = "#1e2132", chalk = "#f7e3bf";
    return [
      sheet(black), line(chalk, 1, repeat(10, i => `M0 ${37 + i * 31}H240`)),
      disc(chalk, 120, 214, 104), disc(black, 120, 214, 99),
      line(chalk, 1.8, "M21 214H219M36 164Q120 191 204 164M36 264Q120 237 204 264M120 116Q21 214 120 312Q219 214 120 116V312"),
      cut(chalk, "M27 205L53 148L99 119L107 134L79 162L93 189L65 192L74 218L107 231L88 284L69 261L64 224ZM144 136L189 151L215 193L179 203L169 184L142 174L128 205L159 208L171 242L145 281L130 230L108 211L129 159Z"),
      line(red, 5, "M35 115C-4 325 208 257 200 151C193 75 52 126 77 214C93 275 181 205 128 183Q108 173 115 201L79 360"),
      at(120, 62, 1, -14,
        cut(red, "M-105 21Q-99 -29 -30 -33H30Q99 -29 105 21L60 34L50 3Q0 -11 -50 3L-60 34Z"),
        line(chalk, 4, "M-104 13L-60 25M104 13L60 25M-65 -19L-36 -26")),
    ];
  },

  "1965-doctor-zhivago": () => {
    const ice = "#9ac7d5", blue = "#456a93", ink = "#232f52";
    const dome = (x, y, k, colour) => at(x, y, k, 0,
      line(ink, 2, "M0 -67V-32M-7 -56H7"),
      cut(colour, "M-19 0C-46 -32 -4 -34 0 -51C4 -34 46 -32 19 0Z"),
      cut(paper, "M-19 0Q0 -12 0 -51Q26 -27 -19 0"),
      box(ink, -19, 0, 38, 94), line(ice, 4, "M-11 9V44M0 9V44M11 9V44"));
    return [
      sheet(ice), disc(paper, 102, 122, 83), dome(52, 175, .85, blue), dome(103, 113, 1.12, red), dome(158, 164, .81, ink),
      cut(blue, "M0 206L92 178L175 198L240 156V360H0Z"),
      cut(paper, "M0 217L240 194V360H0Z"),
      cut(ink, "M0 211L138 217L176 195L222 200L234 229L217 261L176 251L158 232L0 219Z"),
      disc(blue, 202, 223, 26), disc(ink, 202, 223, 19), disc(gold, 202, 223, 8),
      cut(ink, "M182 204L178 179H196L193 204ZM188 179Q146 126 40 139L131 163Z"),
      line(gold, 3, repeat(9, i => `M${13 + 16 * i} ${215 + i}h9`)),
      cut(red, "M240 278Q45 222 12 360H97Q49 251 240 278"),
      flares(paper, [25, 70, 6], [164, 40, 7], [205, 107, 13], [17, 160, 8], [89, 182, 5], [78, 118, 5]),
    ];
  },

  "1972-cabaret": () => {
    const black = "#251a30", rose = "#ac2446", coral = "#f1584a";
    return [
      sheet(black), cut(rose, "M0 0H105L33 309L0 360ZM137 0H240V360L210 309Z"),
      cut(coral, "M0 0H53L0 198ZM184 0H240V198Z"), disc(gold, 121, 148, 86),
      oval(paper, 120, 301, 104, 31), oval(rose, 120, 307, 79, 16),
      at(123, 159, 1, 7,
        line(black, 10, "M-47 -56L-27 52L-49 158M47 -56L27 52L49 158M-29 71L29 35M27 71L-29 35"),
        box(black, -55, -58, 109, 28, 8), box(black, -58, 25, 115, 14, 5),
        line(black, 5, "M-10 -41V29M10 -41V29M-38 112L38 112"),
        line(coral, 4, "M-37 -48H31M-44 31H37")),
      at(71, 75, 1, -26, cut(black, "M-32 7V-6A32 32 0 1 1 32 -6V7Z"), oval(black, 0, 8, 55, 7),
        cut(paper, "M-32 -6Q0 0 32 -6V1Q0 9 -32 1Z")),
      draw(9, i => disc(gold, 24 + i * 24, 343, 4)),
    ];
  },

  "1972-deliverance": () => {
    const ink = "#183b40", green = "#377464", lime = "#a3bf5c";
    return [
      sheet(lime), cut(green, "M0 14L124 105L240 28V360H0Z"),
      cut(ink, "M0 0L33 52L25 48L50 112L36 109L77 177L27 169L0 208ZM240 32L195 116L207 109L180 158L240 211Z"),
      cut(paper, "M0 197C84 186 201 63 78 104C247 66 105 185 73 211Q40 238 240 270V319Q60 290 0 323Z"),
      at(96, 246, 1, 24,
        box(ink, -9, -221, 18, 175), cut(ink, "M-9 -197L-18 -238L0 -248L18 -238L9 -197Z"),
        disc(ink, 0, 0, 91), disc(gold, 0, 0, 81), disc(ink, 0, 0, 76), disc(paper, 0, 0, 69),
        line(red, 6, "M-23 24H23M-13 61H13"),
        line(gold, 2, repeat(11, i => `M-9 ${-192 + i * 10}h18`)),
        line(ink, 1.8, repeat(4, i => `M${6 * i - 9} -226V66`)),
        cut(red, "M-67 1Q-24 -21 47 -42Q16 0 -67 1"), line(ink, 4, "M-15 -41L0 0")),
    ];
  },

  "1973-the-exorcist": () => {
    const night = "#141a2c", mist = "#538087", glass = "#dfefb9";
    return [
      sheet(night),
      cut(mist, "M64 135L240 63V227L64 173Z"),
      cut(glass, "M64 139L240 86V190L64 168Z"),
      cut(night, "M0 97H85V243H0Z"),
      box(glass, 29, 113, 38, 57), line(night, 4, "M48 112V170M29 139H67"),
      line(mist, 2, "M0 75H107M21 106H74M20 176H73M8 197H76M18 201H52"),
      cut(night, "M140 139H202L192 156V170L185 185L198 199L222 228L230 312H118L129 221L157 198L166 179L158 169V145Z"),
      cut(night, "M151 140L158 121L188 120L194 140Z"),
      cut(mist, "M157 200L133 232L125 316L161 299L137 291L142 231ZM195 208L212 237L218 290L209 262Z"),
      cut(glass, "M0 304L95 212L118 219L52 317L118 311L0 356Z"),
      line(night, 4, "M25 277H87M48 253H108M71 229H109"),
    ];
  },

  // A detective's blind spot over the Los Angeles aqueduct.
  "1974-chinatown": () => {
    const clay = "#b34930", ink = "#1d2535", sand = "#f4be74", lake = "#369b9c";
    return [
      sheet(sand), disc(clay, 141, 118, 88),
      cut(ink, "M0 187L59 133L115 188L201 139L240 166V360H0Z"),
      at(111, 98, 1, -16,
        cut(ink, "M-68 31L-44 -42Q-30 -52 10 -35L48 -40L67 31Z"),
        cut(sand, "M-60 3L61 7L65 23L-66 18Z"), oval(ink, 0, 31, 111, 12)),
      cut(lake, "M0 227L148 193L240 220V360H0Z"),
      line(paper, 2, "M0 243L96 228M122 227H154M89 279H236M183 295H240M13 316H118M53 325H178"),
      cut(ink, "M0 251L81 212L202 189L240 192V207Q207 201 203 231V243H192V231Q181 193 147 222V256H132V238Q116 203 84 250V279H65V265Q41 224 21 281V311H0Z"),
      cut(red, "M116 259C93 294 90 322 116 322C142 322 139 294 116 259"), line(paper, 3, "M107 297Q104 307 114 312"),
    ];
  },

  "1975-dog-day-afternoon": () => {
    const blue = "#286685", dark = "#172e48", sun = "#ffc14c";
    return [
      sheet(sun), disc(red, 153, 97, 77),
      cut(blue, "M0 72H39V114H67V99H84V151H131V116H149V158H183V109H201V60H240V360H0Z"),
      line(paper, 3, "M13 93V105M23 93V104M13 119V130M210 86V97M219 86V97"),
      at(120, 229, 1, 0, disc(dark, 0, 0, 107), disc(paper, 0, 0, 97), disc(blue, 0, 0, 90), disc(dark, 0, 0, 77),
        draw(12, i => group(`rotate(${30 * i})`, disc(sun, 0, -84, 4))),
        draw(4, i => group(`rotate(${45 * i + 12})`, line(blue, 8, "M0 -55V55"))),
        disc(paper, 0, 0, 22), disc(dark, 0, 0, 13),
        line(red, 6, "M-77 -10L46 -41M-59 8L41 -19"), disc(red, 0, 0, 7)),
      cut(dark, "M0 93L180 78L240 96V108L187 91L0 113Z"),
      line(dark, 3, "M28 0V149M23 19H36M30 20Q112 119 240 14"),
    ];
  },

  "1975-jaws": () => {
    const water = "#196886", sky = "#76cdc7", deep = "#112944";
    return [
      sheet(sky), disc(paper, 82, 97, 67), birds(deep, [96, 52, .7], [175, 78, 1]),
      cut(water, "M0 141Q21 154 66 143T133 148T183 144T240 147V360H0Z"),
      cut(red, "M22 133L113 129L99 149L47 148Z"),
      cut(paper, "M38 130V113H82L95 130Z"), cut(deep, "M47 116H59V126H47ZM64 116H76V126H64Z"),
      line(deep, 3, "M56 113V72M43 93H72M58 88L102 126"),
      cut(deep, "M0 321Q23 264 76 240Q146 210 123 118Q193 140 209 235L240 267V360H0Z"),
      cut(sky, "M154 143Q190 169 198 213L185 191Z"),
      line(paper, 2, "M9 160H67M82 168H136M45 179H105M15 191H61M188 161H240M99 215L157 200M166 230L240 201"),
      cut(red, "M17 336L44 287L49 326L93 264L95 314L142 258L133 315L200 263L180 316L229 288L217 337Z"),
    ];
  },

  "1975-barry-lyndon": () => {
    const ink = "#2e212c", velvet = "#762639", brass = "#c07a3a";
    const candle = (x, y, h) => group(`translate(${x} ${y})`,
      cut(gold, "M0 -54C-8 -31 -23 -30 -10 -10Q0 4 10 -11Q19 -25 0 -54"),
      cut(paper, "M2 -31Q-11 -12 0 -6Q10 -8 2 -31"),
      box(paper, -12, 0, 24, h), box(brass, 6, 0, 6, h),
      line(ink, 2, "M0 -9V3"), oval(gold, 0, h, 29, 6));
    return [
      sheet(velvet), cut(ink, "M14 360V118A106 106 0 0 1 226 118V360Z"),
      candle(120, 86, 98), candle(54, 147, 71), candle(186, 147, 71),
      line(brass, 7, "M120 187V305M52 220C56 296 186 215 186 287C159 303 153 262 183 266M188 220C184 296 54 215 54 287C81 303 87 262 57 266"),
      disc(gold, 120, 212, 14), disc(brass, 123, 210, 8),
      cut(gold, "M120 275L136 301Q145 316 178 321H62Q97 314 103 301Z"), oval(brass, 120, 324, 64, 7),
      flares(paper, [57, 66, 6], [165, 110, 4], [85, 207, 6], [196, 69, 7]),
    ];
  },

  "1976-taxi-driver": () => {
    const dark = "#191f32", glass = "#265669", peach = "#ff8340";
    return [
      sheet(glass), cut(dark, "M0 0H51V118H91V177H161V67H199V0H240V360H0Z"),
      line(red, 6, "M16 0V163M172 92V156M204 46V133M220 0V165"),
      line(gold, 4, "M19 80H48M19 89H48M59 136H84M158 102H193M158 114H193"),
      cut(gold, "M5 238V187L27 175L56 124H185L214 175L235 187V238Z"),
      cut(dark, "M39 173L62 131H178L201 173ZM53 200H187V224H53Z"),
      cut(glass, "M89 130L66 173H82L106 130ZM115 130L91 173H99L123 130Z"),
      line(gold, 2, "M60 206H180M60 212H180M60 218H180"), box(gold, 90, 108, 60, 18, 4),
      cut(dark, repeat(19, i => `M${10 + 12 * i} ${179 + (i % 2) * 6}h6v6h-6Z`)),
      ...[27, 213].map(x => [disc(dark, x, 213, 18), disc(paper, x, 213, 13)]),
      cut(peach, "M7 254L221 267L0 273ZM50 285L192 279L209 292ZM0 317L86 296L42 325ZM240 308L117 304L160 331Z"),
      line(paper, 4, "M0 261L46 257M183 259H222M0 339L61 322M220 337L172 319"),
    ];
  },

  "1976-all-the-president-s-men": () => {
    const black = "#203043", gray = "#636f76", cream = "#ede2c5";
    return [
      sheet(black), disc(red, 118, 118, 99),
      cut(cream, "M0 145H45V121L119 90L195 121V145H240V206H0Z"),
      line(black, 9, repeat(8, i => `M${53 + i * 19} 128v52`)),
      line(cream, 2, "M120 96V39"), cut(black, "M120 41H156V64H120ZM49 118L119 96L188 118Z"),
      line(red, 4, "M65 122H173"),
      cut(gray, "M0 200H240V330H0Z"),
      at(122, 250, 1, -8,
        box(cream, -94, -69, 188, 132),
        cut(black, "M-84 -55H84V-31H-84ZM-84 -22H-12V-14H-84ZM-84 -8H-12V-1H-84Z"),
        line(gray, 2, repeat(8, i => `M-84 ${7 + i * 6}h33m5 0h35m6 0h38m6 0h34`)),
        line(red, 4, "M-85 -27H84M-85 -61H84")),
      disc(red, 159, 229, 45), disc(black, 159, 229, 37), disc(cream, 159, 229, 33),
      line(black, 9, "M133 218H165M139 233H184M146 248H167"),
      line(red, 16, "M181 263L227 353"),
    ];
  },

  // Binary sunset.
  "1977-star-wars": () => {
    const violet = "#312747", plum = "#934267", pink = "#e06065";
    return [
      sheet(violet), cut(plum, "M0 103Q111 62 240 119V360H0Z"),
      cut(pink, "M0 154Q159 106 240 139V360H0Z"),
      disc(paper, 82, 155, 55), disc(gold, 171, 204, 33),
      flares(paper, [29, 50, 4], [87, 76, 6], [188, 52, 9], [128, 26, 3], [205, 79, 4], [162, 85, 4]),
      line(gold, 2, "M0 181H73M16 188H47M181 116H240M176 121H210"),
      cut(plum, "M0 228L63 197L99 211L142 242L221 212L240 216V360H0Z"),
      cut(violet, "M0 259Q157 211 240 274V360H0ZM36 249V215L30 209V205H39L44 136L49 205H57V209L51 215V249ZM70 245Q84 190 129 202Q156 204 164 246Z"),
      cut(gold, "M99 236V225A11 11 0 0 1 121 225V238ZM9 275L111 263L235 282L109 271ZM121 281L197 293L97 289Z"),
      line(pink, 2, "M14 309L131 293M81 336L195 311"),
    ];
  },

  // The turning fan and the canopy become one.
  "1979-apocalypse-now": () => {
    const ink = "#241f2b", rust = "#a62c25", orange = "#ff7b2e";
    return [
      sheet(rust), disc(orange, 120, 145, 110), disc(gold, 120, 145, 84),
      cut(orange, repeat(10, i => `M0 ${136 + i * 10}h240v${1 + .6 * i}H0Z`)),
      at(120, 145, 1, -16, draw(4, i => group(`rotate(${90 * i})`,
        cut(ink, "M-3 0L-5 -29L-12 -34L-11 -99L-2 -107H11L16 -97L10 -33L5 -29L3 0Z"),
        line(rust, 2, "M-6 -96V-57"))), disc(ink, 0, 0, 22), disc(rust, 0, 0, 13)),
      cut(ink, "M0 225Q27 233 49 284L124 263L182 277L240 235V360H0Z"),
      ...[[39, 169], [210, 192], [175, 237]].map(([x, y]) => at(x, y, y === 237 ? .64 : 1, x === 39 ? -17 : 13,
        cut(ink, "M0 0Q-24 75 -11 152H5Q-14 77 3 0Z"),
        draw(7, i => group(`rotate(${i * 43 - 45})`, cut(ink, "M0 0Q44 -31 59 13L37 -2L44 7L28 0L31 6Z"))))),
      cut(orange, "M108 267Q220 276 31 331L225 360H0V316Q182 283 108 267"),
    ];
  },

  "1980-raging-bull": () => {
    const black = "#161b25", slate = "#555765", fog = "#adacac";
    return [
      sheet(black), cut(slate, "M0 0H115L240 195V360H120L0 73Z"),
      line(paper, 13, "M0 126L240 56M0 188L240 118M0 250L240 180M0 312L240 242"),
      disc(black, 117, 164, 99), disc(fog, 117, 164, 89), disc(black, 117, 164, 80), disc(red, 117, 164, 74),
      line(paper, 4, "M55 154A64 64 0 0 1 122 100"),
      line(black, 5, "M113 228A64 64 0 0 0 176 188"),
      disc(black, 117, 164, 12), disc(paper, 120, 161, 5),
      line(black, 17, "M95 203L169 360"), line(fog, 8, "M95 203L169 360"),
      disc(black, 95, 203, 24), disc(slate, 92, 199, 17),
      cut(red, "M29 48L54 86L22 62ZM63 21L75 77L54 35ZM146 29L126 64L134 24ZM194 75L212 38L188 65Z"),
    ];
  },

  "1981-raiders-of-the-lost-ark": () => {
    const sand = "#e78335", brown = "#713326", shade = "#33202d";
    return [
      sheet(sand), disc(gold, 120, 119, 105),
      cut(brown, "M0 0H73L18 143L49 260L0 285ZM240 0H186L202 98L240 275Z"),
      cut(shade, "M109 102H130V321H109ZM0 321L87 275L164 280L240 298V360H0Z"),
      disc(shade, 120, 125, 78), disc(gold, 120, 125, 73), disc(brown, 120, 125, 62), disc(gold, 120, 125, 54),
      at(120, 125, 1, 0, draw(28, i => group(`rotate(${i * 360 / 28})`, line(brown, 2, "M0 -64V-71")))),
      cut(shade, "M76 102L120 123L164 102L154 130L131 137L143 160L120 154L97 160L109 137L86 130Z"),
      cut(red, "M104 126L120 109L136 126L120 145Z"),
      cut(paper, "M120 126L240 249V282Z"),
      cut(sand, "M0 340L49 287L86 338ZM75 312L141 261L211 315Z"),
      cut(brown, "M49 287L53 337L86 338ZM141 261L172 315H211Z"),
      flares(paper, [120, 126, 18], [75, 77, 9], [180, 168, 6]),
    ];
  },

  "1982-e-t-the-extra-terrestrial": () => {
    const sky = "#213655", light = "#6598b0", ink = "#191d39";
    return [
      sheet(sky), disc(light, 124, 116, 88), disc(paper, 124, 116, 74),
      flares(paper, [28, 45, 5], [174, 24, 4], [217, 107, 7], [64, 218, 5], [203, 202, 4]),
      cut(ink, "M0 244L22 215L44 233L64 218L88 231L144 205L164 224L196 209L240 247V360H0Z"),
      line(gold, 4, "M12 251V259M21 251V259M183 238V246M216 267V275"),
      line("#439577", 5, "M119 298Q111 152 144 115"),
      cut("#439577", "M118 265Q75 276 60 207Q100 210 117 253M118 227Q128 168 172 190Q160 225 118 227"),
      at(140, 111, 1, -12, draw(10, i => group(`rotate(${i * 36})`, oval(red, 0, -28, 10, 27))),
        disc(ink, 0, 0, 20), disc(gold, 0, 0, 14), flares(paper, [0, 0, 11])),
      cut(red, "M79 281H162L150 335H91Z"), box(gold, 73, 278, 94, 10), line(gold, 2, "M84 298H157"),
    ];
  },

  "1989-field-of-dreams": () => {
    const leaf = "#508148", dark = "#144b41", sky = "#6eb7b3";
    return [
      sheet(sky), disc(paper, 120, 118, 86),
      line(red, 3, "M74 49Q134 100 47 161M166 49Q106 100 193 161"),
      line(red, 8, "M74 49Q134 100 47 161M166 49Q106 100 193 161", "2 6"),
      cut(leaf, "M0 165Q116 132 240 165V360H0Z"),
      cut(gold, "M120 152L230 228L120 344L10 228Z"), cut(dark, "M120 168L202 230L120 310L38 230Z"),
      cut(paper, "M111 160H129V169H111ZM108 317H132V326L120 335L108 326Z"),
      oval(gold, 120, 225, 24, 12), line(paper, 3, "M111 225H129"),
      pair(() => [
        cut(dark, "M0 0L43 271L32 360H0Z"),
        at(5, 360, 1, 8, draw(6, i => group(`translate(0 -${i * 43}) rotate(${-3 * i})`,
          cut(i % 2 ? leaf : dark, "M0 0Q21 -93 78 -108Q38 -79 0 0")))),
        oval(gold, 34, 157, 10, 38),
        cut(leaf, "M37 198Q12 173 18 133L39 186Q42 138 76 124Z"),
      ]),
    ];
  },

  "1990-goodfellas": () => {
    const black = "#1f2330", wine = "#9c2832";
    return [
      sheet(wine), line(red, 16, repeat(8, i => `M${i * 34} 0v360M0 ${i * 41 + 25}h240`)),
      cut(black, "M0 0H240V62L124 146L0 94Z"), cut(paper, "M48 0H195L113 134Z"),
      cut(black, "M87 0H144L130 34L145 135L92 129L107 34Z"), line(red, 4, "M94 0L122 29M110 0L135 24"),
      disc(black, 116, 212, 107), disc(paper, 116, 210, 103), disc(gold, 116, 210, 79),
      at(116, 210, 1, 0,
        draw(8, i => group(`rotate(${45 * i})`, line(red, 5, "M7 4C97 48 68 -88 20 -52Q-12 -31 -22 12"))),
        ...[[-42, -32], [2, 47], [33, -12]].map(([x, y]) => [disc(wine, x, y, 19), disc(red, x - 3, y - 3, 15)])),
      at(117, 196, 1, 29, cut(black, "M-6 170H6L3 14L15 -3V-45H-15V-3L-3 14Z"),
        line(paper, 3, "M-8 -45V-10M0 -45V-10M8 -45V-10")),
    ];
  },

  "1990-the-godfather-part-iii": () => {
    const dark = "#231728", wine = "#772038", curtain = "#c82a31";
    return [
      sheet(dark), disc(gold, 120, 131, 86),
      cut(wine, "M0 157L97 103L132 105L140 121L240 176V219H0Z"),
      cut(dark, "M0 157H60V120H90V136H100V113Q100 92 119 92Q138 92 138 113V130H168V115H192V167H240V320H0Z"),
      line(dark, 4, "M119 100V63M108 74H130"),
      pair(() => [
        cut(wine, "M0 0H130Q94 72 45 173Q94 235 71 360H0Z"),
        cut(curtain, "M0 0H89Q79 91 33 157L46 76L18 138ZM15 176Q58 230 46 337L19 270Z"),
        line(gold, 7, "M10 166L53 152"),
        cut(paper, "M120 132L82 153H120ZM86 158H96V188H120V199H82V187H86ZM101 158H109V188H101Z"),
      ]),
      line(gold, 3, repeat(10, i => `M${82 - i * 5} ${203 + i * 13}h${76 + 10 * i}`)),
      cut(red, "M122 232Q145 217 142 244Q127 254 122 232M100 255L118 270L99 279L84 263ZM132 285L156 279L168 299L139 307ZM103 311L122 318L108 351L82 337Z"),
    ];
  },

  "1991-jfk": () => {
    const blue = "#37737d", ink = "#192739";
    return [
      sheet(blue), disc(red, 154, 105, 94),
      cut(ink, "M0 70L69 40V198L140 164V138L167 131V108L183 121V154L240 192V360H0Z"),
      line(gold, 7, repeat(4, i => `M13 ${81 + i * 23}l7 -3m8 -3l7 -3m8 -3l7 -3`)),
      at(116, 218, 1, -13,
        box(ink, -170, -76, 340, 152),
        cut(paper, repeat(15, i => `M${i * 22 - 164} -68h11v9h-11ZM${i * 22 - 164} 59h11v9h-11Z`)),
        box(gold, -102, -50, 204, 100), box(red, -145, -50, 34, 100), box(red, 111, -50, 34, 100),
        cut(ink, "M-91 25L-86 1L-38 -1L-27 -19H-25L-32 -1H42L37 -24L42 -23L56 -1L86 4L91 25Z"),
        line(paper, 3, "M-85 9H86"), ...[-55, 56].map(x => [disc(ink, x, 23, 17), disc(paper, x, 23, 9)])),
      flares(paper, [118, 53, 10], [196, 89, 8], [140, 85, 6]),
    ];
  },

  "1992-a-few-good-men": () => {
    const ink = "#172b41", blue = "#305470";
    return [
      sheet(blue), line(ink, 11, repeat(5, i => `M${24 + 48 * i} 0v250`)),
      cut(ink, "M0 201L52 173H190L240 201V360H0Z"),
      cut(paper, "M59 172H182L122 303Z"), cut(blue, "M59 174L120 221L77 276L44 246L57 240L26 217ZM181 174L120 221L163 276L196 246L183 240L214 217Z"),
      cut(ink, "M102 217H138L128 241L141 288L120 317L99 288L112 241Z"),
      cut(paper, "M14 97Q31 42 120 44Q210 42 226 97L186 147H54Z"),
      cut(ink, "M43 121Q120 94 197 121V162Q120 226 43 162Z"),
      cut(gold, "M45 135Q120 154 195 135V142Q120 165 45 142Z"),
      disc(ink, 120, 104, 31), disc(gold, 120, 87, 6),
      line(gold, 4, "M120 92V122M105 98H135M99 108Q120 137 141 108"),
      box(red, 156, 278, 56, 14), box(gold, 164, 278, 9, 14), box(paper, 190, 278, 7, 14),
    ];
  },

  "1993-the-fugitive": () => {
    const blue = "#3e6f84", gray = "#9ab5ad", black = "#192a41";
    return [
      sheet(gray), disc(paper, 85, 130, 82),
      cut(blue, "M0 143L65 104L95 120L198 72L240 90V360H0Z"),
      cut(black, "M0 77L240 151V166L76 119V219H55V110L0 93Z"),
      at(117, 103, 1, 17, cut(red, "M-155 -46H14L43 -22H89L113 6H-155Z"),
        cut(black, "M-55 -38H7L18 -25H-55Z"), line(black, 5, "M-152 -16H62"),
        line(gold, 5, "M-90 -36H-79M-72 -36H-62M86 -14H94")),
      cut(black, "M0 187L240 130V360H180L109 203L0 219Z"),
      cut(paper, "M82 189L134 187Q105 298 213 324L240 338V360H0V314Q91 300 82 189"),
      line(blue, 4, "M96 202L103 246M89 247L80 287M119 267L139 302M50 317L103 307M143 338L186 343"),
      cut(black, "M0 225L53 204L72 231L66 280L0 342ZM162 194L200 168L240 185L239 304L201 264Z"),
      birds(black, [84, 50, .8], [127, 29, .5]),
    ];
  },

  "1994-the-shawshank-redemption": () => {
    const black = "#14233a", slate = "#356274", amber = "#ee8543";
    return [
      sheet(black), cut(slate, "M0 0H139L94 263L0 320Z"),
      box(amber, 24, 33, 192, 142), disc(gold, 119, 107, 68),
      cut(paper, "M43 148V59L213 175V274L0 356V214ZM120 63H207V146Z"),
      cut(gold, "M32 175L216 165L128 360H0V289Z"),
      line(black, 11, "M31 30V175L0 304M76 32V175L0 352M121 32V175L43 365M166 32V175L90 362M211 32V175L128 367M14 78H228"),
      cut(black, "M198 307V190L205 178V122L214 108L211 65L237 44L240 221L224 283ZM0 329L119 291L232 313V360H0Z"),
      at(143, 171, 1, -26, cut(slate, "M-6 0Q-8 -44 -71 -69Q-63 -23 -40 -7L-55 -9L-30 8L-40 31L-7 18L35 12L51 2L35 -2L31 -4Q57 -31 47 -61Q27 -50 4 -12L4 -5Z"),
        disc(paper, 29, 2, 2),
        cut(amber, "M-34 17L2 8L-29 26ZM-56 -54L-23 -7L-44 -21Z")),
      line(slate, 3, "M22 337L90 323M78 344L145 330M173 332H226"),
    ];
  },

  "1995-apollo-13": () => {
    const black = "#111c31", ice = "#a2c8ce", blue = "#246181";
    return [
      sheet(black), disc(blue, 240, 16, 140),
      cut(ice, "M108 0H212L204 28L174 26L197 50L141 78L154 123L116 84Z"),
      cut(black, "M222 0Q172 97 94 75L94 0Z"),
      flares(paper, [57, 52, 7], [189, 196, 5], [42, 199, 4], [96, 222, 6]),
      disc(ice, 20, 407, 165), disc(blue, 46, 352, 18), oval(blue, 74, 285, 26, 10), oval(blue, 16, 269, 10, 4),
      line(red, 2, "M12 232C56 136 226 268 210 37", "6 5"),
      at(112, 156, 1, 43,
        cut(paper, "M0 -91L34 -48H-34ZM-44 -40H44V20H-44Z"),
        cut(blue, "M0 -91L8 -48H34ZM-44 -40H-26V20H-44ZM7 -40H24V20H7ZM-13 -64H-5V-55H-13Z"),
        cut(gold, "M-17 22H17L23 49H-23ZM-33 50L-14 42L28 45L35 69L21 84H-19L-36 71Z"),
        line(ice, 2, "M-29 59L-51 93H-65M29 59L51 93H65M-21 -40V20M31 -40V20"),
        cut(red, "M-31 -15L-70 -35L-75 -25L-33 -8Z")),
    ];
  },

  "1996-fargo": () => {
    const ice = "#c4dadd", blue = "#538797", ink = "#21354a";
    return [
      sheet(ice), disc(paper, 168, 82, 53),
      cut(paper, "M0 163Q76 139 240 176V360H0Z"),
      cut(blue, "M0 164Q68 161 104 202L127 208Q110 177 0 164ZM130 221Q231 262 80 360H150Q263 271 130 221"),
      cut(ice, "M0 187L105 207L136 193L236 203L156 202L127 219L0 210Z"),
      cut(ink, "M0 113L78 78L118 106L103 104V170H10V113Z"),
      cut(red, "M23 114L65 87L96 111V156H23Z"),
      line(paper, 5, "M3 114L68 82L109 103M47 122V149M57 122V149M77 128H86"),
      at(137, 215, 1, 11,
        cut(red, "M-38 7L-34 -9L-17 -11L-8 -21L19 -20L28 -9L37 -6L39 7Z"),
        cut(ink, "M-11 -11L-6 -18H5V-11ZM10 -18H18L23 -11H10Z"),
        disc(ink, -21, 6, 7), disc(ink, 23, 6, 7)),
      line(ink, 5, "M39 167V323M14 186H67"), line(ink, 2, "M38 186Q117 215 240 146"),
      cut(paper, repeat(53, i => spark(15 + 89 * i % 217, 20 + i * 83 % 263, i % 3 ? 2 : 5))),
    ];
  },

  "1997-good-will-hunting": () => {
    const green = "#143e38", leaf = "#b8632a", ink = "#262834";
    return [
      sheet(green),
      line(paper, 2, "M25 87L77 39L129 91L77 139ZM77 39L77 139L190 106L147 46L77 39M190 106L217 57M120 162L144 123"),
      ...[[25, 87], [77, 39], [129, 91], [77, 139], [190, 106], [147, 46], [217, 57], [120, 162], [144, 123]].map(([x, y]) => disc(gold, x, y, 6)),
      disc(leaf, 61, 234, 75), disc(gold, 180, 207, 79), disc(red, 118, 218, 47),
      cut(ink, "M0 295L31 238L13 181L39 223L94 184L43 245L20 302ZM240 296L186 219L202 149L173 196L144 157L166 218L219 303Z"),
      cut(leaf, "M0 289Q130 267 240 302V360H0Z"),
      box(ink, 40, 234, 160, 39, 6), box(ink, 34, 277, 172, 10, 3),
      line(gold, 2, "M48 247H192M48 258H192"), line(ink, 7, "M61 265V314M179 265V314"),
      cut(gold, "M73 335L92 311L102 339ZM135 324L149 295L161 312ZM196 321L229 328L210 341Z"),
    ];
  },

  "1997-l-a-confidential": () => {
    const plum = "#38213a", wine = "#773445", blush = "#e48570";
    return [
      sheet(blush), disc(gold, 143, 115, 88),
      cut(wine, "M0 122L69 158L145 132L240 174V360H0Z"),
      cut(plum, "M0 225H29V184H48V160H62V193H108V173H121V203H240V360H0ZM19 222L57 71L32 229Z"),
      at(54, 73, 1, 15, draw(7, i => group(`rotate(${i * 51})`, cut(plum, "M0 0Q35 -34 63 10L43 2L48 10L26 1L30 10Z")))),
      at(115, 238, 1, -10,
        box(plum, -94, -60, 175, 120, 7), box(paper, -88, -54, 163, 108, 6), box(wine, -83, -34, 153, 81),
        box(plum, -66, -47, 32, 9), box(plum, 7, -71, 20, 11),
        disc(plum, -10, 6, 53), disc(paper, -10, 6, 45), disc(plum, -10, 6, 37),
        disc(wine, -12, 4, 26), disc(plum, -10, 6, 19), disc(paper, 0, -9, 7),
        line(plum, 7, "M59 -25L66 -107"), disc(plum, 66, -110, 47), disc(paper, 66, -110, 41),
        disc(blush, 66, -110, 29), flares(paper, [66, -110, 68])),
    ];
  },

  "1998-saving-private-ryan": () => {
    const sea = "#426477", sand = "#cfb17c", gray = "#8eaeaa", ink = "#212e42";
    return [
      sheet(sea), disc(paper, 80, 120, 66),
      cut(gray, "M0 112H240V280H0Z"),
      line(paper, 1.5, "M0 123H152M61 130H240M78 144H110M136 144H219M57 154H86M139 160H202"),
      cut(sand, "M0 155Q111 145 240 229V360H0Z"),
      cut(paper, "M0 149Q109 140 240 218V231Q96 153 0 164Z"),
      birds(ink, [28, 63, .6], [116, 47, .8], [152, 90, .6], [194, 69, .65]),
      draw(10, i => at(46 + 17 * i, 159 + i * 15 + (i % 2 ? -10 : 7), .41 + .09 * i, -38 + i * 1.7,
        cut(ink, "M-6 0Q-14 -18 -3 -20Q8 -21 5 0ZM-6 4H5L4 11H-6Z"))),
      at(78, 289, 1, -14,
        box(ink, -48, -31, 100, 64), box(paper, -50, -34, 100, 64),
        line(sea, 2, "M-50 -34L0 3L50 -34M-50 30L-10 -4M50 30L10 -4"),
        disc(red, 0, 2, 9)), line(ink, 2, "M32 128H56L64 123H31ZM145 120H172L183 115H151Z"),
    ];
  },

  "1998-the-thin-red-line": () => {
    const mint = "#92ba83", forest = "#255449", grass = "#559568", deep = "#18363a";
    return [
      sheet(mint), disc(paper, 141, 110, 84),
      cut(grass, "M0 102Q56 81 142 157L240 118V360H0Z"),
      cut(forest, "M0 145Q110 160 170 132L213 105L240 119V360H0Z"),
      draw(19, i => at(i * 14, 244 + 32 * Math.sin(i), .75 + .05 * (i % 7), -26 + i % 5 * 5,
        cut(grass, "M0 0Q11 -74 -17 -151Q22 -108 5 -66L0 0"))),
      cut(deep, "M0 186Q114 286 240 169V360H0Z"),
      cut(grass, repeat(14, i => `M${i * 20 - 14} 360q42 -65 ${i % 2 ? 33 : 3} -${82 + i * 47 % 72}q43 47 -10 155Z`)),
      line("#f33b2c", 5, "M0 229L240 180"),
      at(108, 155, 1, -18, cut(paper, "M0 0Q-22 18 -57 13Q-31 30 0 13Q37 30 58 11Q27 15 6 1L17 -17L4 -11Z")),
      birds(forest, [174, 77, 1.2], [137, 51, .8], [197, 107, .8]),
    ];
  },

  "1999-the-sixth-sense": () => {
    const dark = "#1d1c30", blue = "#3f515f", crimson = "#981f34";
    return [
      sheet(blue),
      cut(dark, "M0 0H148V269L0 316ZM160 0H240V286H160Z"),
      cut(blue, "M21 19H127V145H21ZM21 194H127V265H21Z"),
      cut(dark, "M29 27H120V137H29ZM29 202H120V254H29Z"),
      cut(gold, "M147 0H156V269L69 360H0L147 266Z"),
      line(blue, 3, "M174 20V257H232M172 86H228M172 158H228"),
      box(blue, 90, 113, 45, 128, 12),
      cut(dark, "M101 229L109 207A9 9 0 1 1 117 207L125 229Z"),
      disc(crimson, 109, 154, 43), disc(red, 102, 150, 39),
      cut(paper, "M72 146Q76 121 104 121L99 126Q82 127 72 146Z"),
      cut(crimson, "M169 307H211V286L224 275V313L214 320H172Z"),
      line(paper, 2, "M178 286L213 301M182 281L214 296"),
    ];
  },

  "2000-crouching-tiger-hidden-dragon": () => {
    const pale = "#ede2bb", ink = "#173a38", jade = "#42856b", mist = "#91b18b";
    return [
      sheet(pale), disc(red, 154, 110, 64),
      cut(mist, "M0 259L69 153L89 187L124 146L170 255L199 164L240 212V360H0Z"),
      cut(jade, "M0 302L75 209L103 276L159 222L240 303V360H0Z"),
      line(pale, 3, "M20 261H128M153 264H240M105 274H176M104 278H127M123 149H182M145 142H199"),
      ...[[13, -11, ink], [91, 7, jade], [214, -7, ink], [212, 19, jade]].map(([x, a, c]) =>
        at(x, 360, 1, a,
          line(c, 10, "M0 0V-390", "68 3"),
          cut(c, "M0 -72Q-38 -86 -68 -168Q-16 -138 0 -72M0 -142Q46 -154 79 -202Q14 -181 0 -142M0 -215Q-61 -253 -74 -294Q-17 -261 0 -215M0 -286Q31 -274 69 -329Q19 -327 0 -286"))),
      cut(paper, "M82 100Q215 155 116 217Q205 155 98 139L111 125Z"),
      birds(ink, [99, 65, .6], [124, 53, .75]),
    ];
  },

  // Beyond the round door, nine lights on one long road.
  "2001-the-lord-of-the-rings-the-fellowship-of-the-ring": () => {
    const deep = "#163d35", fern = "#548552", meadow = "#99b750", sky = "#9bc9a1";
    return [
      sheet(deep),
      line(fern, 2, "M0 46H240M0 90H240M0 268H240M0 313H240M36 0V46M115 0V46M184 0V46M68 46V90M173 46V90M34 268V313M182 268V313M76 313V360M146 313V360"),
      disc(deep, 120, 162, 119), disc(gold, 120, 162, 109), disc(deep, 120, 162, 102),
      disc(sky, 120, 162, 94), disc(paper, 134, 115, 38),
      cut(fern, "M27 149L67 117L86 139L126 93L139 108L151 96L211 159L197 206L47 214Z"),
      cut(paper, "M89 139L126 93L139 108L151 96L178 124L150 109L139 123L127 110Z"),
      cut(meadow, "M26 158Q77 127 160 168L209 148L213 174A94 94 0 0 1 26 158"),
      cut(fern, "M30 191Q102 208 213 155A94 94 0 0 1 30 191"),
      cut(gold, "M115 152Q64 163 128 171Q199 180 135 202Q63 222 142 253Q106 261 74 244Q41 214 116 198Q186 180 114 175Q49 163 115 152"),
      cut(deep, "M54 200L37 168L49 174L39 157L50 161L54 129L64 162L74 157L63 181L76 177L58 199Z"),
      draw(9, i => group(`rotate(${(i - 4) * 14} 120 162)`, cut(paper, spark(120, 41, i === 4 ? 11 : 6)))),
      disc(gold, 120, 301, 21), disc(deep, 120, 301, 13), disc(paper, 113, 290, 3),
    ];
  },

  // The light between two different strongholds.
  "2002-the-lord-of-the-rings-the-two-towers": () => {
    const night = "#201c30", coal = "#572336", ember = "#b6372a", fire = "#f87430";
    return [
      sheet(ember), disc(fire, 137, 132, 117), disc(gold, 137, 132, 82),
      cut(coal, "M0 139L30 114L122 168L161 131L240 167V360H0Z"),
      cut(ember, "M66 201L130 146L135 158L151 137L224 203Z"),
      cut(night, "M0 244L35 197L47 101L26 48L49 61L57 22L71 67L92 33L81 98L96 222L131 263V360H0Z"),
      cut(coal, "M48 63L57 80L60 207L49 218L55 116ZM64 83L76 69L71 112V188Z"),
      cut(night, "M240 360H103L158 217L170 192L180 122L167 102L180 41L185 80L194 96L209 77L218 21L223 104L211 119L229 197L240 210Z"),
      cut(ember, "M177 174L189 117L185 191L159 231M211 111L208 153L202 123Z"),
      disc(gold, 197, 67, 14), disc(fire, 197, 67, 11), oval(night, 197, 67, 3, 9),
      cut(fire, "M101 203L134 220L127 239L181 265L120 298L221 360H92L66 297L147 266L117 243L124 222Z"),
      line(gold, 2, "M133 234L182 264L122 299L194 343M18 284L80 269M163 309L225 291"),
      birds(night, [118, 99, 1.2], [143, 73, .7], [106, 59, .6]),
    ];
  },

  // Five streets run together under a tall stovepipe hat.
  "2002-gangs-of-new-york": () => {
    const brick = "#b53932", ink = "#202336", blue = "#3c5970";
    return [
      sheet(brick), disc(paper, 123, 124, 94),
      cut(blue, "M0 118L29 103L61 119L77 85L93 114L141 113L175 126L198 66L218 104L240 97V233H0Z"),
      cut(ink, "M0 95H33V125H46V138H97V200H149V163H183V128H199V117H225V88H240V360H0Z"),
      line(gold, 5, repeat(4, i => `M14 ${134 + i * 21}h4m9 0h4m28 0h6m135 0h6m10 0h4`)),
      cut(paper, "M0 195L125 247L78 200H97L125 240L167 186H185L131 246L240 195V218L146 252L191 360H61L115 252L0 219Z"),
      line(brick, 3, "M114 346L127 264L143 346M0 207L99 245M240 204L156 243"),
      at(119, 141, 1, 10,
        cut(ink, "M-71 -89Q0 -81 71 -89L54 30H-54Z"), oval(ink, 0, 26, 98, 14),
        cut(blue, "M-61 -78L-47 0H-32L-39 -75Z"), cut(brick, "M-59 -7Q0 2 59 -7L55 17Q0 25 -55 17Z"),
        line(paper, 2, "M-70 -86Q0 -73 70 -86M-88 27Q0 40 88 27")),
      cut(brick, "M15 291L86 309L46 326L70 345L0 317ZM192 299L239 264V311L211 327Z"),
    ];
  },

  // The ship and its bearings in a single round brass case.
  "2003-master-and-commander-the-far-side-of-the-world": () => {
    const ocean = "#176579", turquoise = "#66b9b3";
    return [
      sheet(ocean), disc(gold, 120, 42, 22), disc(ocean, 120, 42, 15), box(gold, 110, 52, 20, 20),
      disc(gold, 120, 166, 111), disc(navy, 120, 166, 104),
      draw(36, i => group(`rotate(${i * 10} 120 166)`, line(paper, i % 3 ? 1.5 : 3, i % 3 ? "M120 65V69" : "M120 65V77"))),
      disc(turquoise, 120, 166, 87), disc(gold, 155, 133, 39),
      at(120, 170, 1, 6,
        line(navy, 3, "M-46 34V-46M-2 34V-82M41 34V-52M-79 4L-2 -66L76 24"),
        cut(paper, "M-68 -35H-30L-27 -14H-70ZM-70 -10H-27L-24 15H-71ZM-25 -62H20L24 -37H-27ZM-24 -33H23L27 -12H-24ZM-21 -8H24L25 19H-19ZM30 -42H55L62 -13H31ZM31 -9H61L67 15H32Z"),
        cut(navy, "M-81 17L67 23L75 13L66 43H-58Z"), line(gold, 3, "M-59 28H66", "6 5"),
        cut(red, "M-4 -83H31L16 -75L31 -68H-4Z")),
      cut(navy, "M0 271Q62 221 124 258T240 239V360H0Z"),
      line(paper, 2, "M0 292Q66 240 128 276T240 259M20 321Q65 296 115 321T240 299"),
      line(turquoise, 4, "M0 314Q66 271 128 302T240 281M60 332Q91 327 131 345"),
    ];
  },

  // A strip of cinema film wound around the hub of a racing propeller.
  "2004-the-aviator": () => {
    const metal = "#627e8b", sky = "#aecdc8", orange = "#e9542c";
    return [
      sheet(sky), disc(gold, 105, 146, 116),
      line(paper, 2, "M0 92H94M19 99H77M159 67H240M181 74H240M0 214H70M135 205H240"),
      cut(metal, "M0 334L240 218V360H0Z"),
      at(117, 160, 1, -18,
        draw(3, i => group(`rotate(${i * 120})`,
          cut(navy, "M-8 3C-12 -57 -23 -94 -6 -146Q25 -144 20 -86L7 0Z"),
          cut(orange, "M-11 -128L-6 -146Q9 -144 15 -126Z"),
          cut(metal, "M-4 -117Q14 -83 2 -19Z"))),
        disc(navy, 0, 0, 60), disc(orange, 0, 0, 53),
        draw(5, i => group(`rotate(${i * 72})`, disc(navy, 0, -35, 13), disc(sky, 2, -34, 10))),
        disc(navy, 0, 0, 20), disc(paper, 0, 0, 13), disc(metal, 3, 1, 7)),
      cut(navy, "M0 286L240 262V360H0Z"),
      at(-6, 276, 1, -6, box(navy, 0, 0, 260, 59),
        line(paper, 5, "M0 7H260M0 53H260", "7 5"),
        cut(orange, repeat(5, i => `M${6 + i * 51} 14h44v32h-44Z`))),
    ];
  },
};
