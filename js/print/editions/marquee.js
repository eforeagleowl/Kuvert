// Cinemas, courtrooms and cities after dark, from the extended programme
// of the main collection. Drawn on the same sheet as the winners.
import { sheet, cut, line, box, disc, oval, group, pair, spark, draw, repeat } from "./press.js";

const paper = "#ffedc9";
const ink = "#142538";

export const marquee = {
  // A flag lowered above the empty track. The lane markings echo the Olympic canopy.
  "2005-munich": () => {
    const blue = "#316c87", sky = "#92c4c4", red = "#b6322c";
    return [
      sheet(sky), disc(paper, 164, 97, 56),
      cut(blue, "M0 153Q39 155 79 112Q119 169 181 138L207 101Q226 142 240 136V218H0Z"),
      line(paper, 1.4, repeat(9, i => `M${i * 31} 196L${i < 5 ? 79 : 207} ${i < 5 ? 112 : 101}`)),
      cut(ink, "M0 186L92 160L240 176V240H0Z"),
      cut(red, "M0 222Q124 168 240 204V360H0Z"),
      line(paper, 2, repeat(6, i => `M${-70 + 43 * i} 369Q${-68 + 7 * i} ${185 + i * 6} 249 ${202 + i * 10}`)),
      cut(ink, "M36 300H96L131 360H0ZM62 26H69V308H62Z"), disc(ink, 65, 24, 7),
      cut(paper, "M68 75Q101 52 151 76L137 111Q105 91 68 115Z"),
      cut(ink, "M69 80Q106 61 150 79L144 94Q104 77 69 96Z"),
    ];
  },

  // A rotary phone. Two different hands would hear the same voice.
  "2018-blackkklansman": () => {
    const black = "#252036", gold = "#ffbf42", red = "#de4b2b";
    return [
      sheet(red),
      cut(gold, repeat(8, i => `M${i * 38 - 105} 360L${i * 38 + 6} 0h15L${i * 38 - 90} 360Z`)),
      line(black, 4, "M27 72C-7 170 227 82 222 181Q221 197 196 208"),
      group("rotate(-11 120 79)",
        cut(black, "M17 81Q16 27 121 27Q221 27 225 81L222 99H164L154 72Q119 59 86 72L75 99H17Z"),
        cut(paper, "M23 87H77V94H23ZM163 87H220V94H163ZM50 53Q105 20 183 49Q114 32 50 53"),
      ),
      cut(black, "M54 119H77V144H161V119H186V153L216 256V304H24V256L54 153Z"),
      disc(gold, 120, 221, 67), disc(black, 120, 221, 37), disc(red, 120, 221, 29),
      draw(10, i => group(`rotate(${154 + i * 30} 120 221)`, disc(black, 120, 169, 10))),
      cut(paper, "M120 193A28 28 0 0 1 120 249ZM147 250L173 273L158 280Z"),
      line(black, 3, "M0 331H26" + repeat(19, () => "c24 -39 24 22 10 0") + "Q235 312 211 281"),
    ];
  },

  // Five notches for five years. The water carries away half the wedding band.
  "2014-gone-girl": () => {
    const fog = "#a7cccc", water = "#3a7788", dark = "#112f44", gold = "#f5bd65";
    return [
      sheet(fog), disc(paper, 117, 135, 90),
      cut(water, "M0 188L33 173L67 182L145 167L198 180L240 168V360H0Z"),
      cut(dark, "M0 169V109L31 85L64 109V176H75V131L102 108L129 131V173H144V102L182 73L222 102V178L240 171V197H0Z"),
      cut(fog, "M12 114H26V135H12ZM36 114H50V135H36ZM157 109H174V132H157ZM188 109H206V132H188Z"),
      cut(gold, "M91 139H109V175H91ZM35 195A85 85 0 0 1 205 195H181A61 61 0 0 0 59 195Z"),
      line(dark, 2, "M100 139V176M91 149H109M98 114L105 133M108 112L112 130M118 110V129M128 111L126 129M141 111L135 131"),
      cut(dark, "M0 191H240V216L17 210L141 228L0 236ZM0 302L206 280L240 291V360H0Z"),
      cut(gold, "M19 207H75L36 214ZM181 209H233L175 217ZM54 223H96L47 229ZM172 231H230L159 237ZM68 248L102 242L94 253ZM96 267L179 253L165 263ZM130 283L197 266L140 287Z"),
      line(fog, 2, "M16 198H209M6 243H56M118 240H165M69 282H100M43 307L176 295M130 319H240"),
    ];
  },

  // The carnival's all-seeing eye doubles as a fortune teller's globe.
  "2021-nightmare-alley": () => {
    const grape = "#312442", red = "#a92c3e", gold = "#eea844";
    return [
      sheet(grape),
      group("translate(120 141)", draw(17, i => group(`rotate(${i * 360 / 17})`,
        cut(red, "M0 0L-31 -187L0 -220L25 -173Z")))),
      disc(gold, 120, 142, 102), disc(grape, 120, 142, 94),
      cut(paper, "M33 141Q120 42 207 141Q120 236 33 141"),
      disc(red, 120, 140, 47), disc(gold, 120, 140, 37), disc(grape, 120, 140, 25), disc(paper, 130, 129, 8),
      cut(gold, spark(120, 73, 15) + spark(73, 91, 8) + spark(167, 91, 8) + spark(120, 212, 9)),
      cut(grape, "M0 273L64 235Q92 258 120 239Q149 259 176 235L240 273V360H0Z"),
      cut(gold, "M0 311Q42 299 70 258L102 309Q138 290 158 255Q180 298 240 313V318H0ZM157 235L184 242L157 249Z"),
      cut(red, "M30 312L70 258L52 312ZM76 312L70 258L94 312ZM143 313L158 255L116 313ZM178 313L158 255L203 313Z"),
      line(gold, 3, "M158 235V259M7 334H233", "4 7"),
    ];
  },

  // Two movements of a score meet at the conductor's baton.
  "2023-maestro": () => {
    const black = "#272534", coral = "#da4937", peach = "#ffb26a";
    return [
      sheet(paper), disc(coral, 120, 161, 99),
      line(black, 2, repeat(5, i => `M-8 ${43 + i * 12}C109 ${-30 + i * 11} 161 ${260 + i * 12} 256 ${114 + i * 12}`)),
      line(peach, 2, repeat(5, i => `M0 ${231 + i * 12}C95 ${279 + i * 11} 155 ${31 + i * 12} 240 ${68 + i * 12}`)),
      ...[[45, 72], [75, 117], [167, 211], [194, 182]].map(([x,y]) => group(`translate(${x} ${y}) rotate(-17)`,
        oval(black, 0, 0, 12, 8), line(black, 3.5, "M10 0V-50"))),
      cut(black, "M39 360L53 291L182 14L60 296L58 360ZM95 360L111 314L234 251L121 323L115 360Z"),
      cut(paper, "M61 281L163 54L72 277Z"),
      line(coral, 4, "M49 321L58 322M47 329L57 330M105 334L117 337"),
    ];
  },

  // Four tours. A Texas porch frames a second landscape in the distance.
  "2014-american-sniper": () => {
    const night = "#24354c", ochre = "#d28246", sand = "#f4c982", grey = "#657a82";
    return [
      sheet(sand), disc(paper, 155, 108, 55),
      cut(ochre, "M0 151H40V123H85V142H105Q105 118 124 114Q143 118 143 142H154V101H151L159 82L168 101H165V141H197V121H240V360H0Z"),
      cut(grey, "M0 181L240 148V360H0Z"),
      cut(night, "M0 0H240V32H224V360H193V31H47V360H0ZM0 253H240V360H0Z"),
      line(night, 8, "M36 94L99 26M144 26L207 89M33 203H208M64 204V268M86 204V268M108 204V268M130 204V268M152 204V268M174 204V268"),
      cut(night, "M241 22H25V128L97 111V21Z"),
      line(paper, 5, repeat(6, i => `M35 ${48 + 13 * i}l61 -14`)),
      cut(night, "M29 35L66 27V84L29 90Z"),
      cut(paper, "M48 43L53 55L65 54L55 63L59 75L48 69L37 78L40 66L30 61L43 57Z"),
      line(ochre, 4, "M85 289L76 320M107 289L98 320M129 289L120 320M151 289L142 320"),
    ];
  },

  // Strips of negative become the facets of a mirror ball.
  "1997-boogie-nights": () => {
    const plum = "#351e50", pink = "#ef507d", gold = "#ffb43e", lilac = "#9560a4";
    return [
      sheet(plum), line(gold, 2, "M120 0V50"),
      disc(lilac, 120, 136, 93),
      draw(11, j => {
        const y = (j - 5) * 16, w = Math.floor(Math.sqrt(90 ** 2 - y ** 2) / 16);
        return draw(w * 2, i => box([pink, gold, plum, lilac, paper, pink, lilac][(i * 17 + j * j) % 7], 121 - w * 16 + i * 16, 129 + y, 14, 14));
      }),
      cut(paper, spark(53, 99, 34) + spark(182, 172, 28) + spark(211, 46, 12) + spark(44, 247, 12)),
      cut(pink, "M0 287L240 232V360H0Z"),
      group("translate(-8 299) rotate(-13)", box(plum, 0, 0, 265, 56),
        line(gold, 5, "M0 6H265M0 50H265", "8 6"),
        cut(pink, repeat(5, i => `M${10 + 53 * i} 13h46v30h-46Z`))),
    ];
  },

  // The chequered flag turns into the racing line at the apex.
  "2025-f1": () => {
    const black = "#171f27", red = "#e44427", gold = "#e9ad4c";
    return [
      sheet(black),
      group("rotate(22 120 88)", draw(4, j => cut(paper, repeat(5, i => `M${-55 + i * 74 + j % 2 * 37} ${-58 + j * 37}h37v37h-37Z`)))),
      cut(red, "M0 113Q227 40 299 173V360H0Z"),
      cut(paper, "M0 131C204 43 309 196 87 360H0Z"),
      cut(black, "M0 142C187 52 289 202 60 360H0Z"),
      cut(gold, "M0 182Q151 99 163 199Q139 138 0 226Z"),
      group("translate(140 239) rotate(36)",
        cut(red, "M-5 -55H5L13 -18L26 -6L24 35L11 46V59H-11V46L-24 35L-26 -6L-13 -18ZM-30 -65H30V-54H-30Z"),
        line(paper, 4, "M-30 -60H30M-22 -32H22M-28 33H28M-29 51H29"),
        cut(paper, "M-34 -45H-17V-19H-34ZM17 -45H34V-19H17ZM-39 19H-19V47H-39ZM19 19H39V47H19Z"),
        oval(black, 0, 0, 10, 22), disc(gold, 0, -3, 7)),
      line(paper, 2, "M56 302L0 334M53 286L0 309M64 261L0 281"),
    ];
  },

  // A comic-book heart on a battered suitcase bound for California.
  "1993-true-romance": () => {
    const blue = "#288996", yellow = "#ffce59", red = "#ef4939";
    return [
      sheet(blue), disc(yellow, 138, 141, 106),
      cut(ink, "M0 262L69 228L118 240L169 207L240 235V360H0Z"),
      ...[[46, 108, 1], [186, 73, .85]].map(([x,y,k]) => group(`translate(${x} ${y}) scale(${k})`,
        cut(ink, "M-4 -1L13 144H2L-8 3Q-24 15 -43 56Q-46 21 -15 -4Q-47 -6 -64 16Q-58 -18 -14 -20Q-32 -40 -46 -41Q-23 -53 1 -22Q17 -52 46 -47Q26 -38 14 -17Q54 -19 59 12Q29 -10 13 -3Q45 14 39 39Q22 11 -4 -1"))),
      group("translate(120 220) rotate(-11)",
        box(ink,-33,-87,66,40,9), box(paper,-23,-78,46,21,4),
        box(ink,-99,-61,198,132,12), box(red,-92,-55,184,117,7),
        line(ink, 9, "M-63 -53V64M63 -53V64"),
        cut(yellow, "M-47 2L-31 -8L-45 -39L-13 -30L1 -50L15 -29L54 -35L38 0L52 24L22 29L2 56L-15 26L-54 30Z"),
        cut(ink, "M0 35C-81 -34 -9 -41 0 -14C15 -44 73 -27 0 35"),
        cut(paper, "M-16 -16L-27 -8L-18 -24ZM-80 -29H-48V-17H-80ZM47 -29H80V-17H47Z")),
    ];
  },

  // The two doors of the juke joint cast a guitar-shaped shadow.
  "2025-sinners": () => {
    const black = "#281928", red = "#b32828", orange = "#f2612e", gold = "#ffba5c";
    return [
      sheet(red), disc(orange, 120, 108, 94), disc(gold, 120, 108, 79),
      cut(black, "M0 162L120 79L240 162V360H0Z"),
      line(orange, 3, "M0 159L120 77L240 159M0 167L120 85L240 167"),
      cut(gold, "M39 160H95V236H39ZM145 160H201V236H145Z"),
      line(red, 2, "M68 159V236M173 159V236M38 184H94M146 184H201"),
      cut(orange, "M39 236L0 305V338L95 236ZM145 236L240 338V305L201 236Z"),
      cut(red, "M107 42H133L129 83H111ZM114 72H126V231H114ZM119 209C73 192 70 226 83 253C95 269 55 270 64 304C73 347 162 351 175 305C186 272 143 268 158 252C173 227 159 192 119 209Z"),
      disc(black, 120, 245, 21), disc(gold, 120, 245, 15),
      line(black, 6, "M98 294H142M100 54H139M100 66H139"),
      line(gold, 1, "M116 54V294M120 54V294M124 54V294"),
      cut(gold, "M74 276Q63 306 101 324Q56 315 74 276"),
    ];
  },

  // Three hoofprints lead into a valley at dusk.
  "1943-the-ox-bow-incident": () => {
    const clay = "#b34e2a", black = "#382635", gold = "#e8a64e";
    const hoof = (x,y,k) => group(`translate(${x} ${y}) rotate(21) scale(${k})`,
      cut(black, "M-37 34C-94 -84 96 -84 37 34L19 29C61 -55 -62 -55 -19 29Z"),
      line(gold, 5, "M-38 16C-58 -51 59 -51 38 16", "6 11"));
    return [
      sheet(gold), disc(paper, 83, 92, 62),
      cut(clay, "M0 90L21 81L35 51L45 51L50 79L81 83L139 134L214 79L240 80V185H0Z"),
      cut(black, "M0 109L154 169L240 84V190H0ZM203 144L191 106L158 82L121 74L162 73L155 41L172 75L194 89L188 36L201 65L217 15L213 65L240 39L212 84L224 124Z"),
      cut(gold, "M0 140L149 175L240 142V360H0Z"),
      cut(clay, "M0 171L111 191L0 214ZM160 201L240 163V236L46 360H0V331ZM240 288L155 360H240Z"),
      hoof(145,185,.24), hoof(127,216,.46), hoof(88,288,1.12),
    ];
  },

  // Subway lines race south to the boardwalk, long after dark.
  "1979-the-warriors": () => {
    const purple = "#322347", lilac = "#85558a", red = "#ed4a36", gold = "#ffab41";
    return [
      sheet(purple), disc(red, 140, 125, 93),
      cut(ink, "M0 64H23V106H37V78H57V128H68V92H95V61H100V41H106V14H109V41H115V61H120V116H141V80H158V66H180V116H209V93H240V360H0Z"),
      line(lilac, 4, repeat(7, i => `M${8 + 34 * i} ${111 + i % 3 * 13}v55`), "5 4"),
      line(red, 9, "M0 156H59L145 242V281L208 344V360"),
      line(gold, 9, "M240 137H169L91 215V279L34 336V360"),
      line(paper, 9, "M240 187H200L152 235V276L80 348V360"),
      ...[[59,156],[169,137],[118,215],[145,281],[152,276],[91,279],[79,303]].map(([x,y]) => [disc(purple,x,y,9),disc(paper,x,y,6)]),
      group("translate(120 171) rotate(6)",
        box(purple,-66,-54,132,104,18), box(lilac,-61,-50,122,92,15),
        box(ink,-55,-27,110,41,5), box(red,-54,20,108,11),
        line(lilac, 5, "M-17 -28V17M17 -28V17"), disc(gold,0,-39,8), disc(paper,-42,26,7),disc(paper,42,26,7)),
    ];
  },

  // The TV studio's red light and the red dress, seen through a pair of spectacles.
  "1982-tootsie": () => {
    const plum = "#37213a", pink = "#f38983", red = "#d42936", gold = "#ffcf73";
    return [
      sheet(pink), disc(paper, 120, 152, 105),
      cut(plum, "M73 0H167V40H73ZM85 38L96 55H144L155 38Z"),
      disc(red, 120, 28, 18), disc(gold, 120, 28, 9),
      pair(() => [
        cut(red, "M0 240L59 214L84 177L122 279V360H0Z"),
        cut(plum, "M58 213L122 288V302L32 249L64 238ZM6 109Q64 99 115 126Q119 201 55 184Q27 177 20 133Z"),
        cut(gold, "M26 118Q67 111 105 132Q106 183 59 175Q38 172 26 118"),
        cut(paper, "M34 123L67 120L43 149ZM48 157L76 122L84 125L55 165Z"),
        disc(paper, 24, 187, 10), disc(red, 24, 187, 6),
      ]),
      line(plum, 10, "M109 134Q120 125 131 134"),
      cut(red, "M88 211L111 201L120 205L128 201L152 211Q121 238 88 211"),
      disc(gold, 120, 328, 8),
    ];
  },

  // The base of a tumbler reflects the courthouse opposite.
  "1982-the-verdict": () => {
    const bar = "#45252d", brown = "#90412e", amber = "#e9913f";
    return [
      sheet(bar), disc(brown, 118, 143, 150),
      line(bar, 4, repeat(9, i => `M${10 + i * 28} 0V259`)),
      cut(amber, "M0 237L240 219V360H0Z"),
      cut(bar, "M30 283L175 261L240 312V360H85Z"),
      oval(paper, 108, 285, 92, 24),
      cut(ink, "M30 98H186L171 281Q104 308 45 281Z"),
      cut(amber, "M39 149H177L165 265Q102 284 51 265Z"),
      cut(brown, "M41 152H169L164 210L49 203Z"),
      line(paper, 4, "M31 97L47 279Q108 303 170 279L185 97M40 122L44 160M50 227L53 253"),
      oval(paper, 108, 97, 80, 16), oval(bar,108,97,75,12),
      cut(ink, "M51 194L108 159L165 194ZM59 252H157V259H59Z"),
      line(ink, 10, repeat(5, i => `M${67 + i * 20} 199V249`)),
      line(paper, 2, "M112 98C66 68 163 57 126 16M101 92Q66 65 117 42"),
    ];
  },

  // The bridge hangs inside a pocket watch. Its chain runs off the page.
  "1984-once-upon-a-time-in-america": () => {
    const navy = "#1a3348", brass = "#e2a153", smoke = "#62878d";
    return [
      sheet(navy),
      line(brass, 5, "M12 0Q23 74 84 25Q126 -10 123 58", "7 4"),
      disc(brass,120,68,22),disc(navy,120,68,17),box(brass,106,78,28,18,3),
      disc(brass,120,196,111), disc(paper,120,196,101),disc(smoke,120,196,87),disc(paper,119,196,53),
      group("translate(120 196)", draw(12, i=> group(`rotate(${i * 30})`,box(navy,-2,-99,4,11)))),
      cut(navy, "M77 272V140H93V132H101V140H134V132H142V140H158V273L142 278V165H94V279ZM79 226H154V239H79Z"),
      line(navy, 2, "M82 138Q62 186 32 204M152 138Q174 185 207 203M81 159L37 221M152 159L199 221"),
      line(navy, 6, "M36 222L119 235L202 222"),
      line(brass, 5, "M61 160L120 196L158 122"),disc(navy,120,196,7),
      cut(navy, "M108 232H128V210H124V205Q126 198 118 198Q110 198 112 205V210H108Z"),
      line(smoke, 2, "M38 327H139M129 335H198M111 341H162"),
    ];
  },

  // The keys of an oboe descend like a second waterfall.
  "1986-the-mission": () => {
    const forest = "#113e3a", moss = "#46826b", water = "#84ced0", gold = "#ecae47";
    return [
      sheet(gold), disc(paper, 80, 78, 53),
      cut(moss, "M0 94L21 85L36 100L54 97L60 113L123 99L167 62L204 69L240 44V360H0Z"),
      cut(forest, "M0 127L77 119L114 142L182 109L240 107V360H0Z"),
      cut(paper, "M25 140H184Q229 205 204 298H12Q37 232 25 140"),
      cut(water, "M26 140H78Q63 182 67 286H28ZM91 140H112L80 280ZM153 140H187Q217 197 198 273H162Z"),
      cut(forest, "M0 190Q34 223 52 278L71 259L86 286L155 277L169 239L199 215L240 143V360H0Z"),
      cut(forest, "M61 125V82L85 65L108 82V127ZM38 114V68L46 57L55 68V117Z"),
      line(forest, 3, "M85 50V70M77 56H93"),
      cut(paper, "M74 117V92Q84 76 94 92V117Z"),
      group("translate(149 51) rotate(12)",
        cut(ink,"M-4 0H4L12 211L25 255H-25L-12 211Z"),
        box(gold,-2,-17,4,22), line(gold,5,"M-6 40H6M-10 103H10M-14 186H14M-22 246H22"),
        draw(7, i => disc(paper, i%2?5:-4,55+i*18,3.5))),
      line(water, 2, "M0 318H102M62 329H176M130 311H240M98 338H158"),
    ];
  },

  // Three car windows against a burning horizon.
  "1988-mississippi-burning": () => {
    const black = "#231e30", rust = "#a42b28", orange = "#ed5730", gold = "#ffbf55";
    return [
      sheet(rust), disc(orange,120,148,115),disc(gold,120,154,91),
      cut(orange,"M0 192L71 126L58 156L116 65L113 111L146 85L124 129L214 52L169 135L240 95V254H0Z"),
      cut(black,"M0 170L19 157L32 61L16 18L39 40L65 0L50 61L57 132L86 156L129 162L180 144L205 113L185 80L211 89L231 10L227 123L240 118V360H0Z"),
      cut(gold, "M0 172L240 152V191L0 218Z"),
      cut(black, "M21 208L31 183L61 180L82 152H156L180 172H219L228 195Z"),
      cut(orange, "M72 179H109V158H89ZM116 158V178L144 176V158ZM151 159V175L171 174Z"),
      cut(rust, "M0 233L220 198L56 247L117 249L0 282ZM240 215L33 294L240 248Z"),
      line(gold, 2, "M0 226L101 211M94 241L219 208M55 299L148 270M7 325L76 302"),
    ];
  },

  // The tower, holiday wrapping and one displaced glass bauble.
  "1988-die-hard": () => {
    const night = "#17283d", steel = "#376681", red = "#e33932", gold = "#ffa84a";
    return [
      sheet(night), disc(gold, 102, 109, 83),disc(red, 97, 130, 67),
      cut(paper, repeat(21,i=>spark(15+i*61%208,20+i*i*19%116,i%4?2:5))),
      cut(steel, "M20 360V161L55 140V107L109 78V50L126 39L164 64V133L189 152V360Z"),
      cut(night, "M126 40L163 65V138L183 150V360H125ZM20 267L126 214V360H20Z"),
      line(paper, 2, repeat(13,i=>`M64 ${118+i*10}l52 -28`)),
      line(gold, 2, repeat(12,i=>`M134 ${75+i*10}l23 13`),"6 5"),
      cut(red, "M88 0H105V360H88ZM0 217L240 180V198L0 235Z"),
      line(gold, 2, "M194 191V247"),
      disc(red,194,274,30),box(gold,187,239,14,10,2),cut(paper,spark(182,263,10)),
      cut(steel, "M0 333L47 315V290L60 282V329L145 295V326H169V314H194V330L240 301V360H0Z"),
    ];
  },

  // Open pages lift off a school desk and turn into birds.
  "1989-dead-poets-society": () => {
    const wine = "#722331", rust = "#c35136", gold = "#e4ab50";
    return [
      sheet(wine), disc(rust,120,148,133),disc(gold,120,148,96),
      cut(ink, "M0 251L34 206L51 209V182L64 148L75 182V209H122L134 180H174V142L185 122L197 142V205L240 229V360H0Z"),
      line(gold, 4, "M63 183V199M182 154V175M190 154V175"),
      cut(wine, "M0 306V259L120 223L240 259V306Z"),
      cut(gold, "M0 295H240V308H0ZM19 308H30V360H19ZM210 308H221V360H210Z"),
      cut(paper, "M13 273L37 223Q94 208 120 251Q136 215 205 215L225 274Q153 269 119 291Q78 265 13 273Z"),
      line(wine, 1.5, repeat(5, i=>`M39 ${234+i*6}q37 -8 65 11M140 ${245+i*6}q21 -13 56 -16`)),
      cut(paper, "M117 242L79 196Q90 174 123 189L152 141Q154 183 135 205ZM67 144Q31 115 19 119Q54 113 67 123Q79 94 111 92Q84 109 67 144"),
      cut(ink, "M144 99Q128 71 91 62Q119 55 144 69Q167 39 218 47Q175 55 144 99"),
    ];
  },

  // A stained-glass rose in a bell jar, one petal falling.
  "1991-beauty-and-the-beast": () => {
    const blue = "#205482", red = "#e32d42", ruby = "#8a1838", green = "#419483", gold = "#ffbe57";
    return [
      sheet(ink),disc(blue,120,154,106),disc(gold,120,44,13),
      line(paper, 3, "M31 294Q45 287 45 268V128A75 75 0 1 1 195 128V268Q195 286 210 294"),
      line(blue, 4, "M53 251V228M56 96Q63 73 90 68"),
      line(green, 5, "M125 299Q92 225 119 152M109 216L85 202M112 243L146 221"),
      cut(green, "M108 219Q69 219 65 180Q102 182 108 219M113 242Q127 202 173 206Q150 246 113 242"),
      cut(ruby, "M119 178Q70 159 68 108L96 113Q105 78 137 96L152 89L152 109L174 99Q168 158 119 178"),
      cut(red, "M116 169L74 116Q128 122 134 158L123 142L143 153ZM94 110L119 91L142 98L121 105L132 119L147 107L167 110L133 146L119 126L108 113L97 117Z"),
      cut(red, "M166 171Q176 193 147 194L151 179ZM85 256Q63 273 67 283Q89 279 85 256"),
      cut(paper, spark(55,148,9)+spark(172,82,13)+spark(150,262,6)),
      box(gold,24,294,192,12,6),box(gold,37,311,166,7,3),
    ];
  },

  // A pair of tango shoes on a checkerboard dance floor.
  "1992-scent-of-a-woman": () => {
    const plum = "#3a2131", red = "#d33332", blush = "#f59d78";
    return [
      sheet(paper),
      group("rotate(23 120 180)",draw(7,j=>cut(blush,repeat(3,i=>`M${i*148-96+j%2*74} ${-70+j*74}h74v74h-74Z`)))),
      group("translate(73 127) rotate(-18)",
        cut(plum,"M-29 -10L-36 -170H33L23 -12Q45 71 26 105Q-2 132 -28 107C-50 77 -26 36 -29 -10"),
        cut(paper,"M-16 -155L-21 -29L-25 -53ZM-29 65Q-11 50 29 62Q-1 58 -29 65"),
        line(blush,3,"M-20 0L17 10M-19 11L17 20M-19 21L17 30M-20 31L18 40")),
      group("translate(161 223) rotate(24)",
        cut(red, "M-27 47Q-49 -41 -7 -112Q32 -118 34 -53L25 51Q23 104 0 102Q-29 99 -27 47"),
        cut(paper, "M-19 50L-17 -25Q-10 -63 23 -70L18 35Q15 74 -19 50"),
        line(red,7,"M-23 28L24 -15M-20 -13L21 30")),
      cut(plum, "M151 34Q165 22 180 38Q200 21 215 34Q226 87 181 84Q139 88 151 34"),
      line(plum, 4, "M148 40L125 29M216 41L236 30"), line(paper,3,"M182 40V79M158 52L168 41M192 59L204 45"),
    ];
  },

  // A scorpion and a frog share a river beneath a club microphone.
  "1992-the-crying-game": () => {
    const black = "#291f36", plum = "#793b5e", ruby = "#d33448", gold = "#f7b562";
    return [
      sheet(black),disc(plum,120,136,103),disc(ruby,120,136,87),
      group("translate(117 110) rotate(17)",
        cut(black,"M-25 20H25L14 150H-14Z"),disc(gold,0,-13,42),
        line(black,3,repeat(7,i=>`M${-20-Math.min(i,6-i)*5} ${-40+i*9}h${40+Math.min(i,6-i)*10}`)),
        box(gold,-26,35,52,7),line(paper, 3,"M-13 53L-8 129")),
      cut(plum, "M0 280Q44 238 117 267Q190 303 240 237V360H0Z"),
      cut(black, "M0 314Q49 277 121 308T240 283V360H0Z"),
      cut(gold, "M72 278L96 284L99 274Q127 269 142 277L143 268Q158 254 165 273L174 277L158 286H130L155 294L149 300L111 286L73 290Z"),
      disc(black,155,273,2.7),
      oval(black,118,255,15,8),line(black,5,"M105 255C68 258 74 207 100 220Q114 229 101 235M130 254L149 242M123 257L127 274M111 259L104 274"),
      cut(black, "M146 246L145 231L152 237L162 232L156 246ZM107 231L102 245L93 232Z"),
      line(gold, 2, "M9 312H63M125 313H196M72 328H139M181 330H228"),
    ];
  },

  // Two shadows lie side by side across the cell floor.
  "1993-in-the-name-of-the-father": () => {
    const blue = "#344b63", grey = "#7da4aa", yellow = "#fcbb4b";
    return [
      sheet(ink),cut(blue,"M0 0H240L204 216H0Z"),
      box(ink,37,36,165,129),box(grey,48,47,142,107),
      disc(yellow,121,106,43),
      cut(ink,"M41 127L72 108L102 125L133 103L147 114V83H155V113L181 126L192 120V157H41Z"),
      line(ink, 8, "M80 45V155M120 45V155M160 45V155M43 84H198"),
      cut(grey,"M48 165H190L240 267V360H0V249Z"),
      cut(yellow,"M74 165H153L212 360H10Z"),
      cut(blue,"M34 243H229L222 231H38ZM48 165L0 283V309L57 165ZM185 165L240 327V292L192 165Z"),
      disc(ink,84,234,17),disc(ink,148,254,15),
      cut(ink,"M13 360L40 264Q53 238 94 248L113 277L120 267Q149 260 169 270L211 360Z"),
      line(blue,3,"M101 265L92 360M151 295L178 360"),
    ];
  },

  // Twenty-one lights and an envelope under a television studio clock.
  "1994-quiz-show": () => {
    const green = "#29817e", dark = "#163e4f", gold = "#ffc442", red = "#cf402e";
    return [
      sheet(green),disc(dark,120,133,112),disc(gold,120,133,91),disc(dark,120,133,84),
      group("translate(120 133)", draw(21,i=>group(`rotate(${i*360/21})`,disc(i%3?paper:red,0,-101,5)))),
      disc(paper,120,133,72),
      cut(red,"M120 133V61A72 72 0 0 1 181 95Z"),
      line(dark,5,"M120 75V133L169 102M63 133H75M166 133H178M120 177V189"),
      disc(gold,120,133,11),disc(dark,120,133,6),
      cut(dark, "M0 240H240V360H0Z"),line(green, 2, repeat(10,i=>`M0 ${255+9*i}H240`)),
      group("translate(122 275) rotate(-9)",box(gold,-81,-49,162,98),
        cut(paper, "M-81 -49H81L0 13Z"),line(dark,3,"M-82 49L-17 1M17 0L81 50M-81 -49L0 13L81 -49"),
        disc(red,0,8,14)),
    ];
  },

  // Seven notebook spines and a metronome in a week of rain.
  "1995-se7en": () => {
    const black = "#201f25", mustard = "#cd973f", rust = "#ab3f27", grey = "#53504a";
    return [
      sheet(black),
      line(grey,1.6,repeat(50,i=>`M${i*41%294} ${i*i*7%180-30}l-44 108`)),
      draw(7,i=>group(`translate(${14+31*i} ${[115,77,99,62,83,107,91][i]})`,
        box(i===4?rust:grey,0,0,27,260,3), box(black,3,5,22,205,4),
        box(mustard,4,30,19,25),line(black,1.6,"M6 36H20M6 41H16M6 47H18"),
        line(rust,2,"M4 11H23M4 15H23M4 62H23"))),
      box(black,0,288,240,72),cut(rust,"M48 324L101 141H139L193 324Z"),
      cut(black,"M76 293L109 152H131L164 293Z"),
      line(mustard,1.7,repeat(10,i=>`M111 ${163+i*11}h18`)),
      group("rotate(-34 120 286)",line(paper,4,"M120 286V130"),box(mustard,107,163,26,21)),
      disc(mustard,120,285,9),line(black,4,"M68 311H173"),
    ];
  },

  // A neatly laid place at the diner. A paw has disturbed the symmetry.
  "1997-as-good-as-it-gets": () => {
    const blue = "#377579", gold = "#e8a647", red = "#be472c";
    return [
      sheet(blue),line(ink,3,"M0 48H240M0 164H240M0 280H240M39 0V360M157 0V360"),
      group("rotate(-9 120 164)",
        box(gold,17,46,205,234,13),box(paper,21,42,197,228,10),
        disc(blue,120,151,70),disc(paper,120,151,65),disc(gold,120,151,50),
        cut(ink,"M101 157Q120 123 136 151Q160 180 135 177Q121 170 104 180Q83 181 101 157"),
        ...[[88,143],[104,128],[125,124],[147,136]].map(([x,y])=>oval(ink,x,y,7,10)),
        line(ink, 3,"M38 94V133H48V94M43 94V214M201 214V95Q190 95 191 154H201"),
        line(red,4,"M73 235H166M85 246H157")),
      group("rotate(8 124 280)",
        box(red,75,266,97,46,4),box(paper,80,270,86,37),cut(ink,"M87 284H135V290H87ZM88 295H154V298H88Z")),
      cut(gold, "M182 332Q159 327 173 313Q167 297 186 297L207 310Q226 306 222 320Q234 342 212 338Z"),
    ];
  },

  // Three border crossings, seen in three temperatures of light.
  "2000-traffic": () => {
    const blue = "#247594", sand = "#e7af47", clay = "#bf482e", black = "#202937";
    return [
      sheet(blue),box(sand,80,0,80,360),box(clay,160,0,80,360),
      disc(paper,120,104,34),
      cut(black, "M0 157V96H13V63H27V99H34V115H43V53H71V119H80V172ZM80 165L146 119L160 131V165ZM160 151V115L169 106H186V68L200 56L214 68V106L240 115V175Z"),
      line(paper,2,"M52 63V107M60 76V100M192 70V95M207 70V95","5 5"),
      cut(black,"M0 150H240V168H0ZM0 191H240V202H0ZM0 360L108 160H132L240 360H157L127 242H113L80 360Z"),
      line(paper,2,repeat(16,i=>`M${i*16} 155v16`)),
      cut(black,"M32 258L56 227H97L107 259ZM134 254L151 217H181L203 254Z"),
      cut(clay,"M35 266H85V277H35ZM167 269H209V278H167Z"),
      cut(paper,"M48 248L60 233H91L94 248ZM148 243L156 223H177L187 243ZM106 331H133L138 351H100ZM115 292H125L128 305H112Z"),
    ];
  },

  // A roofless city and the keyboard of the last piano.
  "2002-the-pianist": () => {
    const charcoal = "#242735", dust = "#92a09c", chalk = "#e9ddbf", rust = "#944232";
    return [
      sheet(dust),disc(chalk,124,121,66),
      cut(charcoal,"M0 0H44V46H70V98L62 92V175H80V145L91 139L116 152V197L157 149V87H183V56H198V14L215 29L228 0H240V360H0Z"),
      cut(dust, "M12 54H24V83H12ZM32 66H45V83H32ZM11 101H46V132H11ZM166 105H181V134H166ZM211 54H224V90H211ZM197 113H230V152H197Z"),
      line(charcoal,2,"M28 96V140M5 118H54M210 105V156M188 130H232"),
      cut(rust, "M0 178L80 211L130 201L240 164V230H0Z"),
      cut(charcoal,"M0 210L49 233L118 210L240 192V360H0Z"),
      group("rotate(-9 120 266)",
        cut(chalk,repeat(12,i=>`M${i*21-5} ${216+(i%3)*4}h19v${i===4?61:100}h-19Z`)),
        cut(charcoal,[0,1,3,4,5,7,8,10].map(i=>`M${9+i*21} 203h12v68h-12Z`).join("")),
        box(rust,79,296,19,23)),
    ];
  },

  // A trail of cheques folds up into a paper aircraft.
  "2002-catch-me-if-you-can": () => {
    const blue = "#16689a", pool = "#63c3c5", orange = "#f38d31";
    return [
      sheet(pool),disc(orange,159,103,66),
      cut(blue, "M0 230L88 151L109 165L11 296ZM65 360L150 171L161 202L124 360Z"),
      line(paper,2.3,"M0 224L81 153M75 360L135 224","12 6"),
      group("rotate(-26 127 119)",
        cut(paper,"M18 22L238 115L13 171L69 111Z"),
        cut(ink,"M69 111L238 115L86 129L60 186Z"),
        cut(blue,"M70 111L54 66L238 115ZM86 129L60 186L123 135Z"),
        line(ink,3,"M36 158L74 147M40 151L68 143")),
      ...[[43,257,-18],[163,302,27]].map(([x,y,a])=>group(`translate(${x} ${y}) rotate(${a})`,
        box(paper,-63,-31,126,62),box(orange,29,-21,25,17),
        line(ink,2,"M-54 -20H17M-54 -15H5M-54 0H17M-56 18H56M-1 8Q24 -6 24 3T54 6"),
        line(blue,3,"M-55 23H14","4 2"))),
    ];
  },

  // A hotel window cuts Tokyo in two. One glass reflects the neon signs.
  "2003-lost-in-translation": () => {
    const midnight = "#192044", blue = "#384c85", pink = "#f278a0", cyan = "#61d7cc";
    return [
      sheet(blue),disc(pink,155,83,54),
      cut(midnight,"M0 129H17V86H50V128H68V112H94V143H130V179H179V134H209V94H240V360H0Z"),
      line(pink,3,"M121 210L151 54L182 210M126 161H175M137 113H165M151 54V26M126 165L178 202M171 164L129 202"),
      line(paper,4,"M129 153H174M138 97H164"),
      cut(blue,"M0 188L54 180V212H74V161H119V223H139V184H166V227H180V179H201V138H226V248H0Z"),
      line(cyan,3,repeat(9,i=>`M${10+i*26} ${151+i*31%58}v53`),"3 6"),
      line(pink,6,"M29 102V153M80 126V163M216 170V203M100 184V236","8 4"),
      cut(midnight,"M0 242H240V360H0ZM62 0H72V250H62ZM215 0H240V250H225Z"),
      line(blue,3,"M0 249H240M129 306H240M190 314H225M0 337H149"),
      group("translate(100 281)",
        cut(pink,"M-35 -16L33 -22L29 26Q0 35 -29 26Z"),
        line(paper,3,"M-40 -51L-29 32Q0 40 29 32L40 -51ZM-26 -35L-22 3M11 -8L24 -15L25 -1L12 4Z")),
    ];
  },

  // Three names, written in wet concrete and washed out in the river.
  "2003-mystic-river": () => {
    const blue = "#32657b", mist = "#9bb7ae", black = "#1d303a", red = "#c44d34";
    return [
      sheet(mist),disc(paper,63,90,47),
      cut(blue,"M0 110L53 85L106 115V93L137 80L175 104V64L206 40L240 62V165H0Z"),
      cut(black,"M0 161V107L55 120L112 106L183 117L240 97V158H225Q217 120 173 129Q128 134 133 168L95 169Q99 129 43 128Q7 129 9 169Z"),
      line(black,2,"M0 93Q123 113 240 82M67 122V33M49 48H81M0 59L67 36Q129 77 240 53"),
      cut(blue,"M0 163L240 151V360H0Z"),
      cut(black,"M0 176L51 188L23 201L110 217L0 228ZM240 161L142 177L177 188L132 208L240 196Z"),
      line(mist,2,"M6 168H103M51 179H162M0 199H32M153 216H240M32 234H214"),
      cut(mist,"M0 284L240 219V360H0Z"),
      line(black,3,"M19 318L38 287L44 321L57 300L68 305L83 285M93 313L114 275L110 305L125 279L148 283M153 271L169 292L186 263L194 279L216 250"),
      disc(red,164,210,11),line(black,1.6,"M156 202Q162 211 158 217M170 202Q163 210 171 217"),
    ];
  },

  // Three horses stand still on the morning hill above a lawyer's briefcase.
  "2007-michael-clayton": () => {
    const sky = "#bbd3c5", green = "#68806b", dark = "#25373c", gold = "#e7aa4c";
    return [
      sheet(sky),disc(paper,133,95,63),
      cut(green,"M0 150Q121 90 240 119V360H0Z"),
      cut(dark,"M0 125Q102 162 240 107V360H0Z"),
      ...[[48,137,.74],[120,138,.91],[182,126,.76]].map(([x,y,k],i)=>group(`translate(${x} ${y}) scale(${i===2?k:-k} ${k})`,
        cut(dark,"M-29 0L-23 -28L-28 -43L-37 -26L-32 -46L-22 -52L8 -51L20 -74L22 -83L30 -76L43 -63L39 -57L27 -61L22 -32L15 -26L15 0H11L8 -28H-12L-25 0ZM-18 0L-13 -30H-9L-14 0ZM19 0L13 -33L19 -34L23 0Z"))),
      line(green,2,"M22 158H113M99 171H229M166 151H195"),
      group("translate(119 260) rotate(-8)",box(ink,-96,-52,192,125,7),
        line(gold,6,"M-35 -54V-74H35V-54"),box(green,-89,-48,179,51,4),
        line(paper,1.5,"M-89 3H90M-85 58H82"),box(gold,-63,-7,18,21,2),box(gold,45,-7,18,21,2)),
    ];
  },

  // Two chairs face each other on opposite sides of a glowing television screen.
  "2008-frost-nixon": () => {
    const red = "#c34332", blue = "#355376", black = "#222434", gold = "#eda548";
    return [
      sheet(red),box(blue,120,0,120,360),
      line(black,5,"M51 11L121 98L178 33"),disc(black,121,86,20),
      box(black,16,76,208,178,20),box(paper,27,90,186,126,26),
      cut(blue,"M120 90H187Q213 90 213 116V190Q213 216 187 216H120Z"),
      line(black,1,repeat(19,i=>`M38 ${104+i*5.5}H202`)),
      disc(red,120,154,41),box(black,101,106,38,90,17),
      line(paper,3,repeat(8,i=>`M104 ${121+i*7}h32`)),line(gold,4,"M93 148V177Q93 207 120 205Q147 207 147 177V148M120 203V217"),
      line(gold,4,"M35 235H136","3 4"),disc(paper,165,235,9),disc(gold,195,235,9),
      pair(()=>[cut(black,"M14 257H37L51 292H94V309H25ZM34 306H41L34 342H26ZM79 305H86L96 342H87Z"),
        line(paper,2,"M45 300H85")]),
    ];
  },

  // Two city blocks make a house of cards over a night skyline.
  "2008-the-dark-knight": () => {
    const dark = "#121c30", blue = "#285176", ice = "#8acccd", orange = "#ef6734";
    return [
      sheet(dark),disc(blue,122,145,109),disc(ice,122,145,88),
      cut(orange,"M0 260L99 126L84 188L191 103L124 197L240 148L175 284Z"),
      group("translate(120 55) rotate(22)",box(dark,-52,0,58,183,4),
        cut(ice,"M-46 7H-18V32H-46ZM-38 50H-23V65H-38Z"),
        line(blue,4,repeat(8,i=>`M-46 ${81+i*11}h43`),"5 4")),
      group("translate(120 55) rotate(-22)",box(paper,0,0,57,183,5),
        cut(dark,"M28 58C64 95 51 110 33 102L40 116H18L23 101Q-5 111 11 80Z"),
        cut(orange,"M11 13L20 26L11 39L3 26Z")),
      cut(dark,"M0 129H22V177H38V260H57V203H89V258H110V228H122V204H132V163H135V204H146V225H154V267H168V192H199V237H216V175H240V360H0Z"),
      line(ice,3,repeat(12,i=>`M${15+i*19} ${260+i*17%38}v43`),"5 6"),
      line(orange,3,"M27 335L199 321M11 344L189 335"),
    ];
  },

  // Champagne spills through the rising and falling prices.
  "2013-the-wolf-of-wall-street": () => {
    const yellow = "#ffc730", green = "#176447", red = "#d34026";
    return [
      sheet(yellow),
      line(paper,1.6,repeat(9,i=>`M0 ${36+i*36}H240M${i*30} 0V360`)),
      cut(green,"M0 310L38 205L59 226L110 148L136 163L179 75L170 68L205 46L205 88L193 82L158 172L240 221V360H0Z"),
      line(ink,5,"M0 310L38 205L59 226L110 148L136 163L185 67"),
      group("translate(112 180) rotate(-24)",
        cut(ink,"M-52 -118H52L37 -20Q34 21 6 25V114L45 126V131H-45V126L-6 114V25Q-34 21 -37 -20Z"),
        cut(paper,"M-46 -112H46L31 -21Q29 13 0 18Q-28 13 -31 -21Z"),
        cut(yellow,"M-36 -69L45 -102L31 -21Q29 13 0 18Q-28 13 -31 -21Z"),
        draw(8,i=>disc(paper,i*17%39-17,-10-i*10,i%2?3:5))),
      cut(red,"M0 34L51 105L80 94L151 213L172 188L221 292L233 283L233 336L189 308L202 303L169 224L147 240L69 113L47 125L0 57Z"),
    ];
  },

  // Eight silhouettes of hats on pegs in a snowbound cabin.
  "2015-the-hateful-eight": () => {
    const black = "#242433", grey = "#8ba4ac", snow = "#f5e9d0", red = "#b02c25";
    return [
      sheet(black),box(grey,27,30,186,288),disc(snow,151,92,48),
      cut(snow,"M27 152L71 105L113 144L148 124L213 167V318H27Z"),
      line(snow,2,repeat(38,i=>`M${37+i*47%172} ${39+i*i*17%127}l-8 12`)),
      cut(red,"M79 178L120 151L160 178V207H79Z"),
      cut(black,"M67 181L120 143L173 181H159L120 157L79 181ZM111 184H126V208H111Z"),
      line(black,7,"M82 30V140M156 30V141M27 103H213M27 213H213M27 272H213"),
      draw(8,i=>group(`translate(${50+46*(i%4)} ${i<4?245:304}) rotate(${(i*13%21)-11})`,
        cut(i===4?red:black,`M-16 0L-11 -${17+i%3*4}L0 -16L12 -21L15 0Q22 0 22 -5L21 3Q0 13 -21 3L-22 -4Z`),
        line(grey,2,"M-12 -4Q0 0 12 -4"))),
    ];
  },
};
