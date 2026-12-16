// The wider collection. The original ink blocks are drawn at ticket size,
// with enough detail to hold up when a stamp is opened on its own.
import { sheet, cut, line, disc, oval, box, group, draw, repeat, pair, spark } from "./press.js";

const ivory = "#fff0ce";

export const classics = {
  // The balls and their long shadows are cut by the cone of the billiard light.
  "1961-the-hustler": () => {
    const night = "#142632", felt = "#198472", red = "#da4938", gold = "#e8b555";
    return [
      sheet(night), cut(felt, "M67 71H173L240 186V360H0V186Z"),
      line(ivory, 3, "M120 0V45"), cut(red, "M64 74Q80 41 111 41V31H129V41Q160 41 176 74Z"),
      oval(ivory, 120, 74, 56, 7), cut(night, "M0 275L240 327V360H0Z"),
      line(gold, 6, "M0 283L240 335"),
      group("rotate(12 115 236)",
        cut(night, "M-5 297L73 193L122 245L69 300ZM195 175L152 226L144 153L156 142Z"),
        disc(night, 107, 221, 66), disc(ivory, 107, 221, 33),
        disc(night, 107, 208, 14), disc(night, 107, 232, 16),
        disc(ivory, 107, 208, 6), disc(ivory, 107, 233, 7),
        cut(felt, "M60 192Q73 165 102 165L84 172ZM146 247L160 225Q158 245 133 265Z"),
        disc(red, 182, 143, 32), disc(ivory, 174, 131, 11),
        disc(ivory, 67, 124, 18),
      ),
      cut(gold, "M11 360L172 202L175 205L32 360Z"),
      line(ivory, 4, "M157 218L174 203"),
    ];
  },

  // A mortarboard drifts away from the ladder.
  "1967-the-graduate": () => {
    const water = "#27aead", blue = "#186285", ink = "#172b45", peach = "#f59b70", lemon = "#ffcf57";
    return [
      sheet(water), cut(peach, "M0 0H240V53L0 137Z"),
      cut(ivory, "M0 105L240 22V65L0 148Z"),
      line(blue, 3, "M0 152L240 69M0 159L240 76"),
      group("rotate(-19 61 113)",
        line(blue, 8, "M22 107V77Q39 45 51 77V157M97 107V77Q114 45 126 77V157"),
        line(ivory, 7, "M18 105V74Q35 42 47 74V154M93 105V74Q110 42 122 74V154M47 130H122"),
      ),
      line(ivory, 2, "M0 183L37 172L52 177L85 162M142 130L168 121L179 125L222 106M39 315L70 304L90 309L121 297M165 334L210 321L223 324L240 317"),
      cut(blue, "M21 280L107 211L221 239L145 316L106 306L99 312ZM0 222L55 198L46 214ZM128 195L240 141V145Z"),
      cut(ink, "M79 229L169 203L178 246Q153 278 91 274ZM17 231L105 160L224 186L135 257Z"),
      line(lemon, 3, "M119 209L203 193L211 263"),
      disc(lemon, 119, 209, 6), disc(peach, 211, 261, 6),
      cut(lemon, "M208 267L215 266L227 298L205 304Z"),
    ];
  },

  // Seven stars for Mercury. The desert turns to the curve of the earth.
  "1983-the-right-stuff": () => {
    const sky = "#15263e", red = "#ef512c", gold = "#ffb33e", sea = "#398ba7";
    return [
      sheet(sky),
      cut(ivory, repeat(7, i => spark(24 + i * 32, 22 + (i - 3) ** 2 * 3, 7))),
      disc(red, 125, 303, 84), disc(gold, 125, 303, 75),
      cut(sea, "M0 270Q120 202 240 270V360H0Z"),
      line(ivory, 5, "M0 270Q120 202 240 270"),
      cut(sky, "M0 312L35 299H72L86 278L105 282L118 302L170 294L180 308L229 315L240 310V360H0Z"),
      line(gold, 2, "M0 334H63M88 330H212M199 339H240"),
      group("rotate(12 120 139)",
        line(ivory, 1.6, repeat(7, i => `M${30 + i * 30} 127L120 190`)),
        cut(ivory, "M30 132A90 78 0 0 1 210 132Q120 108 30 132"),
        cut(red, "M30 132A90 78 0 0 1 120 54Q73 58 71 125ZM98 121Q99 68 120 54Q141 68 142 121ZM169 125Q167 58 120 54A90 78 0 0 1 210 132Z"),
        cut(ivory, "M95 224L107 195H115V181H125V195H133L145 224Z"),
        cut(sky, "M102 220L111 198H129L138 220Z"), disc(gold, 120, 209, 5),
      ),
    ];
  },

  // Monument Valley seen from the dark interior of a homestead.
  "1956-the-searchers": () => {
    const dark = "#291f2a", rust = "#a33f2e", sand = "#f6ab4a", red = "#e46334";
    return [
      sheet(dark), box(sand, 41, 34, 158, 259),
      disc(ivory, 129, 137, 56),
      line(ivory, 2, "M41 86H81M41 92H66M164 71H199M183 76H199"),
      cut(red, "M41 171L81 156L89 124H106L110 149L130 165L170 177L199 154V256H41Z"),
      cut(rust, "M41 121L61 133L66 167L79 174L82 185L136 190L148 168L157 106H178L179 132L185 134L187 109H192L199 200V232H41Z"),
      cut(dark, "M162 108L171 149L176 143L173 172L181 184L153 174ZM41 212L74 203L102 213H150L199 189V225L41 265Z"),
      cut(sand, "M41 223L144 214L199 206V292H41Z"),
      cut(red, "M72 292Q192 267 113 246Q59 228 125 222Q85 230 133 239Q231 261 131 292Z"),
      cut(rust, "M41 292H199L240 360H0Z"),
      line(dark, 2, "M20 332H221M28 315H213M36 302H204M121 292L146 360M73 292L51 360"),
      line(rust, 2, "M25 285V21H212V282M31 272V27H206"),
      cut(dark, "M41 34H55L48 77V290H41ZM199 34H187L194 281L199 294Z"),
    ];
  },

  // Two streams of city lights behind the wheel of a vault.
  "1995-heat": () => {
    const ink = "#111d36", blue = "#2f607b", steel = "#69b7c7", hot = "#f26033";
    return [
      sheet(ink),
      group("translate(120 142)",
        disc(blue, 0, 0, 112), disc(ink, 0, 0, 104),
        draw(24, i => group(`rotate(${i * 15})`, line(steel, 2, "M0 -109V-101"))),
        disc(steel, 0, 0, 88), disc(ink, 0, 0, 78),
        draw(5, i => group(`rotate(${i * 72 + 23})`,
          cut(steel, "M-5 -20L-7 -80H7L5 -20Z"),
          cut(blue, "M2 -22L3 -78L7 -80L5 -22Z"))),
        disc(blue, 0, 0, 32), disc(steel, 0, 0, 25), disc(ink, 0, 0, 20), disc(hot, 0, 0, 7),
      ),
      cut(blue, "M0 227H41V190H52V168H55V190H68V249H93V218H116V230H147V185L172 174V212H204V152H222V191H240V316H0Z"),
      cut(ink, "M0 246H32V221H50V280H76V243H99V260H140V215H167V279H183V200H212V243H240V360H0Z"),
      line(steel, 3, "M48 197V216M60 198V230M160 190V208M218 166V201M38 228V254M83 250V269M192 215V245M199 227V255", "4 4"),
      cut(hot, "M0 348L133 279L0 332ZM240 360L123 279L191 360Z"),
      line(ivory, 2, "M16 360L135 278L218 359M155 226V245M32 282H88"),
    ];
  },

  // A watchful rabbit, a little skiff and the moonlit Ohio.
  "1955-the-night-of-the-hunter": () => {
    const sky = "#243c5b", deep = "#141c33", river = "#5697a2", moon = "#ffe09c";
    return [
      sheet(sky), disc(moon, 145, 117, 87),
      cut(deep, "M0 10Q38 71 70 0H54L19 19L8 0ZM0 151L73 139V120H66L90 96L114 120H109V132H133V97L142 60L151 97V139L240 119V360H0Z"),
      line(moon, 3, "M87 119V129M94 119V129M142 101V117"),
      cut(river, "M0 176Q130 138 240 182V294L0 320Z"),
      cut(moon, "M131 162H163L145 167H181L126 173L153 176L112 180L175 184L106 189L168 197H93L136 190H75L112 183L78 179Z"),
      line(moon, 2, "M99 216H181M145 224H199M110 242H158M166 233H190M92 259H119"),
      cut(deep, "M105 191Q170 204 212 188L195 210H132ZM0 227L88 296L240 252V360H0Z"),
      cut(deep, "M9 274Q2 235 38 217Q18 154 29 157Q41 158 50 205Q56 144 71 148Q78 150 59 202Q101 218 65 229Q72 250 64 271Z"),
      disc(moon, 69, 216, 2.6),
      cut(deep, "M240 18Q183 4 152 22Q197 14 216 34L197 92L206 83L208 114L221 72L230 158H240Z"),
      line(river, 2, "M30 344Q26 302 19 296M33 344L38 311M203 341L225 274M209 341L228 302"),
    ];
  },

  // A telephoto lens turned towards the light across the courtyard.
  "1954-rear-window": () => {
    const brick = "#b84b33", shadow = "#6a3040", black = "#192536", blue = "#548889", gold = "#ffce62";
    return [
      sheet(brick),
      draw(3, i => draw(3, j => group(`translate(${16 + i * 77} ${19 + j * 91})`,
        box(shadow, -5, -3, 62, 72), box((i + j) % 2 ? gold : blue, 0, 0, 52, 63),
        cut(black, "M0 30H52V34H0ZM24 0H28V63H24Z"),
        box(black, 0, 0, 52, [21, 8, 34][(i * 2 + j) % 3]),
        box(ivory, -5, 63, 62, 4),
      ))),
      line(black, 3, "M0 101H84L159 193H240M0 111H79L154 203H240M33 90V111M46 90V111M59 90V111"),
      box(black, 0, 253, 240, 107), box(black, 14, 239, 24, 19), box(black, 178, 234, 37, 24),
      disc(black, 109, 258, 94), disc(ivory, 109, 258, 82), disc(black, 109, 258, 78),
      disc(blue, 109, 258, 65), disc(black, 112, 263, 56),
      cut(gold, "M86 224H134V292H86Z"),
      cut(black, "M86 224Q87 251 105 251L91 292H86ZM134 224Q132 249 117 251L128 292H134ZM108 224H111V292H108Z"),
      cut(ivory, spark(57, 223, 12)), line(ivory, 2, "M214 264V321M222 264V321M18 289V325"),
    ];
  },

  // A loop of tape slips off its reel and tumbles over the bridge.
  "1981-blow-out": () => {
    const ink = "#142441", blue = "#307195", scarlet = "#dc3a35";
    return [
      sheet(ink), disc(scarlet, 102, 124, 94), disc(ink, 102, 124, 83),
      disc(ivory, 102, 124, 76), disc(ink, 102, 124, 26), disc(scarlet, 102, 124, 13),
      group("translate(102 124)",
        draw(5, i => group(`rotate(${i * 72 + 21})`, disc(ink, 0, -49, 19), disc(scarlet, 0, -70, 2)))),
      draw(2, i => group(i ? "translate(36 226) scale(.75)" : "translate(203 48)",
        draw(11, j => group(`rotate(${j * 33})`, line(i ? ivory : scarlet, 2, "M0 -10V-28M0 -34V-39"))))),
      cut(blue, "M0 293Q143 269 240 302V360H0Z"),
      line(ivory, 8, "M0 265L240 229M33 255V360M201 235V360"),
      line(ivory, 3, "M0 343Q101 177 240 305"),
      line(scarlet, 8, "M189 89C267 247 26 218 135 297Q179 324 145 364"),
      line(ink, 2, "M72 316H111M119 327H183M134 340H174"),
      group("translate(115 239) rotate(-9)",
        cut(scarlet, "M-38 0V-14L-22 -17L-13 -30H11L21 -17L40 -13V0Z"),
        cut(ink, "M-15 -17L-8 -26H9L16 -17Z"), disc(ink, -24, 0, 7), disc(ink, 23, 0, 7)),
    ];
  },

  // Five columns, five branches of the family bank. Coins catch the light.
  "1934-the-house-of-rothschild": () => {
    const night = "#192e39", jade = "#40756a", gold = "#efb853", bronze = "#b96231";
    return [
      sheet(jade), disc(gold, 120, 118, 91),
      line(night, 1.8, "M0 81H49M0 89H37M169 57H240M208 65H240"),
      cut(night, "M0 135L120 61L240 135V151H0ZM0 274H240V360H0Z"),
      cut(ivory, "M32 128L120 75L208 128ZM10 138H230V142H10Z"),
      cut(night, "M55 122L120 84L185 122Z"),
      draw(5, i => group(`translate(${13 + i * 45} 151)`,
        cut(night, "M0 0H34V10H28V111H34V126H0V111H6V10H0Z"),
        line(gold, 2.5, "M9 15V108M15 15V108M1 6H33M1 115H33"))),
      line(ivory, 2, "M0 284H240M0 292H240"),
      draw(3, i => group(`translate(${59 + i * 64} ${i === 1 ? 250 : 278})`,
        box(bronze, -38, 0, 76, 331 - (i === 1 ? 250 : 278)),
        draw(i === 1 ? 7 : 5, j => oval(gold, 0, j * 13, 38, 10)),
        oval(bronze, 0, 0, 27, 6), line(ivory, 3, "M-23 11V45M-16 12V48"),
      )),
    ];
  },

  // A barber pole supports an errant globe.
  "1940-the-great-dictator": () => {
    const red = "#d33b32", black = "#191e2b", blue = "#408098";
    return [
      sheet(red), cut(black, "M0 340L240 301V360H0Z"),
      disc(black, 113, 131, 99), disc(blue, 108, 123, 98),
      group("rotate(20 108 123)",
        cut(ivory, "M94 29L121 35L108 55L119 68L99 83L95 106L68 123L80 134L108 138L135 166L104 197L105 216L88 205L92 182L74 164L69 136L37 125L26 91L46 73L69 70L63 51ZM142 66L173 52L193 79L182 108L160 112L174 127L198 132L193 163L162 195L151 164L130 151L119 132L142 114L156 112L151 98L128 97Z"),
        line(black, 1.3, "M10 123H206M27 69Q108 85 189 69M27 178Q108 162 189 178M108 25C48 78 48 168 108 221M108 25C168 78 168 168 108 221"),
      ),
      group("translate(136 225) rotate(-12)",
        box(black, -32, -1, 64, 108, 13), box(ivory, -24, 9, 48, 83),
        cut(red, "M-24 28L12 9H24V19L-24 44ZM-24 60L24 35V51L-24 76ZM-24 92L24 67V83L7 92Z"),
        line(blue, 3, "M-15 5V95"), disc(black, 0, -7, 16), disc(ivory, -5, -12, 4)),
    ];
  },

  // Dust sweeps over a westbound truck piled high with belongings.
  "1940-the-grapes-of-wrath": () => {
    const sand = "#eaa558", brown = "#8c3930", deep = "#302635", gold = "#ffd37a";
    return [
      sheet(sand), disc(gold, 130, 138, 97),
      cut(brown, "M0 94Q32 64 65 100Q149 48 199 100Q87 75 0 151ZM240 104Q168 83 98 145Q45 113 0 171V360H240Z"),
      line(gold, 2, "M0 202Q49 164 125 183T240 177M81 162Q186 119 240 150M41 197Q67 186 89 190"),
      cut(deep, "M0 270L240 241V360H0Z"),
      group("translate(123 260) rotate(-7)",
        cut(deep, "M-85 2V-35L-54 -43L-44 -69H-2V-41H68L82 -34V0Z"),
        cut(gold, "M-44 -41L-38 -62H-12V-41ZM4 -36H71V-31H4Z"),
        box(deep, 0, -70, 62, 28), box(deep, 11, -89, 35, 16),
        line(deep, 4, "M62 -30V-99M54 -50H83V-30M57 -73H90"),
        line(sand, 2, "M17 -68V-48M46 -69V-48M21 -84V-76M4 -25H71"),
        ...[-52, 51].map(x => [disc(deep, x, 0, 23), disc(sand, x, 0, 13), disc(deep, x, 0, 8)])),
      cut(gold, "M0 340L240 270L0 327ZM88 360L222 301L142 360Z"),
    ];
  },

  // A snow globe sits on the columns of a daily paper.
  "1941-citizen-kane": () => {
    const ink = "#182639", sky = "#4c7c8c", rust = "#ce4635";
    return [
      sheet(ink), disc(ivory, 120, 130, 102), disc(sky, 120, 130, 98),
      cut(ivory, "M24 155Q103 104 209 169Q180 225 119 228Q49 225 24 155Z"),
      cut(ink, "M70 153V122L91 101H143V88H155V112L173 130H161V155Z"),
      cut(ivory, "M56 124L88 94H144V103H92L64 131ZM97 106H152L176 129H119Z"),
      cut(rust, "M87 135H103V155H87Z"), line(ivory, 9, "M121 136V144M141 136V144"),
      cut(sky, "M67 155L162 154L99 186L117 195L72 215L91 196L60 190L119 160Z"),
      line(ink, 3, "M52 143V93M51 120L34 106M52 115L70 83M191 153V98M191 134L174 116"),
      cut(ivory, repeat(26, i => spark(65 + i * 59 % 113, 57 + i * 17 % 48, i % 4 ? 2 : 4))),
      cut(rust, "M60 215Q120 239 180 215L196 256H44Z"),
      line(ivory, 2, "M51 248H189"),
      cut(ivory, "M0 266H240V360H0Z"),
      line(ink, 3, repeat(10, i => `M12 ${277 + i * 7}h59m12 0h${i === 9 ? 43 : 68}M164 ${277 + i * 7}h64`)),
    ];
  },

  // A tiny atoll under dark clouds. The surf turns in a long white ring.
  "1942-wake-island": () => {
    const sea = "#1f7185", deep = "#17354a", reef = "#78c8b3", red = "#eb6241";
    return [
      sheet(sea), disc(red, 89, 98, 60),
      cut(deep, "M0 0H240V69L213 57Q176 76 137 38Q112 60 70 33Q36 65 0 58ZM240 215Q169 171 121 190Q101 153 68 146Q13 156 0 175V130H240Z"),
      cut(reef, "M0 125H240V142H0Z"),
      line(ivory, 2, "M0 132H240M37 115H78M96 109H181M139 102H213M27 192H82M168 211H223"),
      cut(ivory, "M22 294Q24 204 128 195L93 216L50 261Q87 256 142 270L194 266L162 221Q207 233 222 282L154 301L94 291Z"),
      cut(reef, "M25 292Q43 214 117 201L49 264L134 275L197 267L174 233Q200 248 217 279L151 295L106 286Z"),
      cut(deep, "M32 281L48 248L93 213L60 247L47 273ZM59 275L145 281L198 271L154 288ZM199 266L186 246L205 264Z"),
      line(reef, 2, "M0 306L58 302M132 319L240 303M99 332L208 318M12 341L79 335"),
      line(ivory, 2, "M118 243H156M99 250H138M88 256H109"),
    ];
  },

  // The radial lines of a buggy wheel complete the frame of a new barn.
  "1985-witness": () => {
    const wheat = "#f2c16b", sky = "#90b8b0", red = "#b54129", ink = "#252b35";
    return [
      sheet(sky), disc(ivory, 169, 94, 56),
      cut(wheat, "M0 155Q82 89 141 149Q198 136 240 153V360H0Z"),
      cut(red, "M63 204V114L97 73L147 57L199 83L218 128V205Z"),
      cut(ink, "M49 127L90 67L147 47L203 76L230 128L202 114L191 86L146 60L100 78L73 119Z"),
      line(ivory, 3, "M98 78L144 121L190 86M147 60V119M70 120H215M77 120L107 155M204 120L174 151"),
      box(ink, 115, 143, 63, 62), box(ink, 33, 103, 20, 97),
      cut(ivory, "M29 104Q43 81 57 104Z"),
      cut(ink, "M0 212L240 191V204L0 226ZM0 329L240 280V360H0Z"),
      group("translate(99 252) rotate(8)",
        disc(ink, 0, 0, 87), disc(wheat, 0, 0, 77),
        draw(16, i => group(`rotate(${22.5 * i})`, cut(ink, "M-2 -81H2L4 0H-4Z"))),
        disc(ink, 0, 0, 19), disc(red, 0, 0, 9)),
      line(ink, 2.5, "M181 249L240 225M192 261L240 242M195 272L240 259"),
    ];
  },

  // The fawn stands motionless between stands of pine.
  "1946-the-yearling": () => {
    const leaf = "#538575", shadow = "#173c3c", amber = "#d87936", sun = "#f8ce78";
    return [
      sheet(leaf), disc(sun, 125, 144, 99),
      cut(shadow, "M0 0H27L39 99L93 38L144 0H159L98 55L45 136L60 296H0ZM240 0H213L198 82L148 24L194 111L177 317H240Z"),
      line(shadow, 4, "M199 103L122 77L100 55M67 95L77 32M43 191L65 161L78 155M194 173L167 129L143 119"),
      cut(leaf, "M31 233L70 197L88 227L105 205L132 223L168 199L207 243V313H31Z"),
      cut(amber, "M58 183L75 191Q90 169 128 192L148 148L144 122L122 91Q147 95 154 120L173 90Q175 118 162 125L165 139L188 149L179 159L158 154L147 211L156 278H151L131 218L124 271H120L123 216L95 210L84 263L75 282H70L76 219Z"),
      cut(ivory, "M144 211L153 151L161 154ZM62 189L76 194L80 214Z"),
      disc(shadow, 161, 136, 2.4), disc(shadow, 184, 150, 4),
      cut(ivory, repeat(8, i => `M${82 + 6 * i} ${192 + i % 2 * 7}l4 -2v4l-4 1Z`)),
      cut(shadow, "M0 244L60 271L54 243L80 276L107 280L133 264L171 275L198 231L240 253V360H0Z"),
      line(leaf, 2, "M32 337L66 294M42 339L72 315M142 327L169 289M156 329L177 313"),
    ];
  },

  // The crown floats down to the stage of the Globe.
  "1944-henry-v": () => {
    const ink = "#22243a", wine = "#82273d", red = "#dc3e31", gold = "#f7b645";
    return [
      sheet(ink), oval(wine, 120, 239, 175, 89), oval(ink, 120, 223, 159, 70),
      pair(() => [
        cut(red, "M0 0H121Q90 60 27 119Q75 164 30 262L0 234Z"),
        cut(wine, "M28 0H44L18 94ZM76 0H93L22 110ZM26 131Q53 177 29 232L35 186Z"),
        cut(gold, "M0 102L35 114L32 125L0 113Z"),
      ]),
      cut(gold, "M50 124L90 153L120 90L150 153L190 124L173 202H67Z"),
      cut(wine, "M71 184L167 184V192H71ZM106 159L120 133L134 159L120 176Z"),
      disc(ivory, 120, 86, 7), disc(ivory, 49, 121, 6), disc(ivory, 191, 121, 6),
      line(ivory, 3, "M76 170L83 171M157 171L164 170"),
      cut(red, "M68 213H172L212 266H28Z"),
      line(gold, 2.5, "M0 269Q110 340 240 269M0 298Q110 369 240 298M0 316Q110 385 240 316"),
      line(gold, 24, "M0 284Q110 355 240 284", "3 15"),
    ];
  },

  // Three prospectors' fortunes rest in one tilted pan.
  "1948-the-treasure-of-the-sierra-madre": () => {
    const ink = "#30252e", plum = "#7c3741", red = "#d95533", gold = "#ffbc39";
    return [
      sheet(gold), disc(red, 101, 116, 89), disc(ivory, 101, 116, 63),
      cut(plum, "M0 112L51 63L58 90L80 87L88 146L135 103L155 53L193 101L207 86L240 111V360H0Z"),
      cut(ink, "M0 183L71 95L56 145L81 136L105 167L167 80L143 145L193 110L183 146L240 174V360H0Z"),
      cut(red, "M0 195L75 131L51 162L159 198L240 160V239H0Z"),
      group("translate(121 238) rotate(-20)",
        oval(ink, 0, 13, 112, 78), oval(ivory, 0, 0, 111, 73),
        oval(ink, 0, 0, 106, 68), oval(plum, 0, 7, 79, 48), oval(ink, 0, 11, 72, 43),
        cut(gold, "M-58 19L-52 3L-34 -1L-28 16L-37 30ZM-25 24L-13 -5L11 4L17 28L-16 37ZM20 15L28 -3L50 -2L61 21L43 33Z"),
        cut(ivory, spark(-34, -12, 14) + spark(16, 2, 18) + spark(43, -13, 8)),
        line(red, 2, "M-47 5L-36 17L-42 25M-13 -3L0 15L15 17M29 3L49 18L46 31")),
    ];
  },

  // Ironwork above a New Orleans streetcar.
  "1951-a-streetcar-named-desire": () => {
    const dark = "#153b43", green = "#267965", peach = "#ffa577", plum = "#aa4145";
    return [
      sheet(peach), disc(ivory, 131, 158, 82),
      draw(4, i => group(`translate(${i * 64 - 8} 0)`,
        line(dark, 4, "M0 0V73M32 0V73M64 0V73M0 16Q32 12 32 42Q32 66 13 55Q3 43 18 39M64 16Q32 12 32 42Q32 66 51 55Q61 43 46 39"))),
      cut(dark, "M0 0H240V14H0ZM0 68H240V77H0ZM0 290L240 247V360H0Z"),
      line(dark, 4, "M36 69L100 142M120 69L155 136"),
      cut(ivory, "M0 360L71 271L36 360ZM177 360L151 260L208 360Z"),
      group("rotate(-7 121 210)",
        box(dark, 40, 117, 160, 163, 22), box(green, 46, 136, 148, 127, 13),
        cut(plum, "M38 130Q46 104 69 104H171Q194 104 202 130Z"),
        box(ivory, 86, 111, 68, 13), box(ivory, 54, 148, 132, 53),
        line(dark, 5, "M94 146V205M148 146V205M52 173H188M47 256H194"),
        line(peach, 4, "M47 213H194M47 247H194"),
        disc(dark, 119, 230, 21), disc(ivory, 119, 230, 15)),
    ];
  },

  // A horse in profile emblazoned on a baron's banner.
  "1952-ivanhoe": () => {
    const navy = "#1c3150", blue = "#497897", red = "#c53034", gold = "#f3ba58";
    return [
      sheet(navy), cut(blue, "M0 202L57 143L96 179L153 107L240 153V360H0Z"),
      cut(navy, "M0 231H23V207H49V231H73V207H98V231H125V207H149V231H174V207H198V231H221V207H240V360H0Z"),
      line(blue, 2, "M0 268H240M0 302H240M0 336H240M34 268V302M198 302V336"),
      box(gold, 15, 28, 210, 8), disc(gold, 17, 32, 9), disc(gold, 223, 32, 9),
      cut(red, "M43 20H197V252L120 315L43 252Z"),
      cut(ivory, "M43 20H197V53H43ZM43 211L197 57V118L55 261L43 252Z"),
      line(gold, 3, "M50 25H190V248L120 307L50 248Z"),
      cut(navy, "M65 215Q75 166 118 146L98 139L73 151L61 133L92 94L91 72L111 88L115 66L127 90L151 100L140 105L167 122L153 125L178 150L166 151L177 178L162 175L171 216Z"),
      cut(gold, "M117 97Q154 116 150 174L141 151ZM88 121L99 113L106 119Z"),
      cut(ivory, spark(120, 255, 20)),
    ];
  },

  // The pages of an open schoolbook fold into the eaves of a palace.
  "1956-the-king-and-i": () => {
    const sky = "#183748", pink = "#dc4d4f", gold = "#f2b751", jade = "#4c9d91";
    return [
      sheet(sky), disc(pink, 120, 165, 103),
      cut(gold, "M94 113L110 79L120 14L130 79L146 113Z"),
      line(ivory, 2, "M106 83H134M109 75H131M111 68H129M113 60H127"),
      box(gold, 52, 181, 136, 79),
      line(sky, 9, repeat(6, i => `M${67 + i * 21} 186V251`)),
      draw(3, i => group(`translate(120 ${81 + 29 * i}) scale(${.65 + i * .2})`,
        cut(gold, "M0 0Q-72 77 -92 36L-82 66H82L92 36Q72 77 0 0Z"),
        cut(sky, "M0 14L-53 58H53Z"), cut(jade, "M0 24L-31 50H31Z"))),
      cut(jade, "M17 241Q75 224 120 256Q171 226 223 241V322Q158 303 120 341Q81 303 17 322Z"),
      cut(ivory, "M23 224Q65 215 117 246V328Q80 293 23 306ZM217 224Q175 215 123 246V328Q160 293 217 306Z"),
      pair(() => line(gold, 2.5, repeat(5, i => `M33 ${242 + i * 11}q38 -2 72 16`))),
      cut(ivory, spark(53, 53, 10) + spark(188, 43, 7) + spark(210, 83, 11)),
    ];
  },

  // A long shadow on the corrugated roof.
  "1958-cat-on-a-hot-tin-roof": () => {
    const ink = "#251f33", red = "#d3372b", gold = "#ffb240", rust = "#922f31";
    return [
      sheet(red), disc(gold, 121, 127, 98),
      line(ivory, 2, "M0 100H56M15 107H51M158 71H240M203 77H240"),
      cut(ink, "M0 224L240 155V360H0Z"),
      cut(rust, "M0 231L240 162V360H0Z"),
      cut(red, repeat(13, i => `M${i * 22 - 26} ${245 - i * 6.5}l65 181h8Z`)),
      cut(ink, "M56 213L53 160Q72 131 92 140Q119 115 150 149L162 137L158 108L175 117L196 95L197 133L179 153L166 182H155L151 169L147 192H135L131 161L88 171L91 202H78L73 174L65 184L68 213Z"),
      line(ink, 11, "M69 156C16 145 31 90 63 97Q80 106 60 116"),
      cut(ivory, "M165 137L178 129L167 129ZM184 127L194 120L184 120Z"),
      cut(ink, "M65 212L155 304L88 203L75 203L103 247ZM136 192L212 273L164 182L152 185L166 209Z"),
    ];
  },

  // Sheep like little clouds descend through a eucalyptus grove.
  "1960-the-sundowners": () => {
    const amber = "#f9b354", clay = "#d76639", plum = "#643441", ink = "#24353d";
    const sheep = (x, y, k) => group(`translate(${x} ${y}) scale(${k})`,
      line(ink, 5, "M-17 10V30M13 10V30"), oval(ivory, 0, 0, 31, 19),
      disc(ivory, -10, -9, 16), disc(ivory, 9, -11, 14),
      oval(ink, 28, 2, 9, 13), oval(ink, 27, -6, 17, 4));
    return [
      sheet(amber), disc(ivory, 128, 111, 79),
      cut(clay, "M0 106Q116 105 240 177V360H0Z"),
      cut(plum, "M0 230Q111 146 240 149V360H0Z"),
      cut(ink, "M12 280L44 147L41 55L18 18L59 46L55 71L113 46L63 89L58 124L87 110L56 137L40 263ZM0 268L240 304V360H0Z"),
      cut(ink, "M0 0H120L118 23L64 43L7 31L0 49ZM43 60L127 26L181 50L153 56L87 68ZM43 123L93 94L146 117L119 115L62 131Z"),
      sheep(200, 181, .47), sheep(148, 201, .64), sheep(97, 236, .9), sheep(180, 270, 1.12), sheep(57, 300, 1.27),
    ];
  },

  // Rails, a river and a plume of steam cross the plains.
  "1962-how-the-west-was-won": () => {
    const sky = "#749eaa", sand = "#ffbd65", red = "#b9442f", ink = "#273041";
    return [
      sheet(sky), disc(sand, 49, 118, 67),
      cut(red, "M0 180L31 105L59 132L91 111L112 158L156 150L205 81L240 123V360H0Z"),
      cut(sand, "M0 206L96 185L240 194V360H0Z"),
      cut(sky, "M240 334Q119 311 179 270T132 203Q226 215 210 269Q201 287 240 288Z"),
      cut(ivory, "M117 122Q76 84 103 61Q86 36 127 34Q142 6 174 23Q204 5 240 15V74Q224 82 209 68Q196 87 169 80Q137 120 130 87L121 122Z"),
      cut(ink, "M101 164V121L93 98H135L127 124V163H148V130H193V204H174L195 228H44L75 191H51V145H87V164Z"),
      disc(ink, 114, 179, 40), disc(red, 114, 179, 34), disc(ink, 114, 179, 26), disc(ivory, 114, 171, 12),
      box(sand, 156, 137, 22, 21),
      cut(ink, "M66 223L0 330V356L76 223ZM170 223L220 360H240L177 223Z"),
      line(ink, 6, "M41 241H197M29 256H204M14 278H216M0 308H240M0 344H240"),
    ];
  },

  // A travelling bag rides the east wind over London.
  "1964-mary-poppins": () => {
    const sky = "#6097b1", ink = "#273250", red = "#c33648", pink = "#f38479", gold = "#ffcf66";
    return [
      sheet(sky), disc(ivory, 109, 133, 97),
      cut(ink, "M0 243L49 269V227H62V252L109 280L167 242V198H183V232L202 220L240 238V360H0Z"),
      line(gold, 8, "M18 277V312M32 284V320M74 297V330M153 282V310M168 275V304M207 252V283", "11 6"),
      group("rotate(15 128 151)",
        line(ink, 5, "M112 21V180Q103 204 89 182"),
        cut(red, "M11 128Q30 36 112 36Q199 36 216 128Q190 108 164 128Q139 105 112 128Q88 105 57 128Q34 108 11 128Z"),
        cut(pink, "M57 127Q49 65 112 36Q173 62 164 127Q130 105 112 128Q88 105 57 127Z"),
        line(ink, 2, "M112 36V128"),
        line(ink, 6, "M134 204Q155 156 175 204"),
        cut(red, "M115 199H192L208 251H99Z"),
        cut(gold, repeat(4, i => spark(121 + i * 22, 219 + i % 2 * 14, 8)))),
      cut(ivory, spark(30, 186, 8) + spark(197, 41, 6) + spark(226, 160, 13)),
    ];
  },

  // Two hats above a single bicycle on a stretch of open land.
  "1969-butch-cassidy-and-the-sundance-kid": () => {
    const blue = "#477789", sun = "#ffcf71", earth = "#bc5634", ink = "#252437";
    return [
      sheet(blue), disc(sun, 120, 146, 100),
      cut(earth, "M0 169L62 191L152 163L192 131L221 121L240 154V360H0Z"),
      group("rotate(-19 71 93)", oval(ink, 71, 104, 54, 10),
        cut(ink, "M45 104L42 69L54 58L82 61L99 53L100 104Z"), box(ivory, 45, 88, 54, 6)),
      group("rotate(11 163 122)", oval(ink, 163, 123, 51, 8),
        cut(ink, "M134 123V87Q164 65 189 90V123Z"), box(earth, 134, 109, 55, 6)),
      cut(ink, "M0 295H240V360H0Z"),
      ...[63, 180].map(x => group(`translate(${x} 254)`,
        disc(ink, 0, 0, 45), disc(earth, 0, 0, 39),
        draw(13, i => group(`rotate(${i * 360 / 13})`, line(sun, 1.3, "M0 0V-40"))))),
      line(ink, 5, "M63 254L99 207L115 254H63ZM95 196L99 207H151L115 254M180 254L142 186L159 176M75 195H108"),
      disc(ink, 115, 254, 11), line(sun, 2, "M0 316H145M28 326H87M170 333H240"),
    ];
  },

  // The beams of the tower cut through a snowstorm.
  "1970-airport": () => {
    const sky = "#36547a", navy = "#13283f", ice = "#8dbcca", gold = "#ffc464";
    return [
      sheet(sky), cut(ice, "M240 0L63 170L240 85ZM0 226L240 210V360H0Z"),
      cut(ivory, repeat(48, i => spark(10 + i * 63 % 223, 13 + i * 77 % 206, i % 3 ? 2 : 4))),
      group("translate(123 80) rotate(-21)",
        cut(ivory, "M-90 -30L-77 -30L-59 -7H-5L-35 -53H-22L29 -7H68Q85 -6 93 5L62 9H-60L-92 1Z"),
        cut(navy, "M-84 -25L-68 -4L-80 -5ZM-58 5L71 -1L77 5ZM35 4L-20 29H-43L-9 3Z")),
      cut(navy, "M0 217H43L47 190H35L19 145H55V106H59V145H93L79 190H67L72 217H104V251H0ZM38 360L151 225H182L236 360Z"),
      cut(gold, "M28 155H84L76 177H36Z"), line(navy, 3, "M43 150L47 180M68 150L64 180"),
      line(gold, 3, "M151 237L64 357M182 239L223 357", "6 7"),
      cut(ivory, "M141 350L151 305H159L154 350ZM155 286L160 260H166L163 286Z"),
    ];
  },

  // A slice of orange with a clockwork heart.
  "1971-a-clockwork-orange": () => {
    const ink = "#231c2b", fruit = "#f4641c", gold = "#ffbd43";
    return [
      sheet(fruit), cut(ink, "M0 328L120 20L240 328Z"), disc(ivory, 120, 208, 101),
      group("translate(120 208)",
        draw(10, i => group(`rotate(${i * 36})`, cut(fruit, "M0 0L-24 -89Q0 -96 24 -89Z"))),
        draw(14, i => group(`rotate(${i * 360 / 14})`, box(ink, -7, -71, 14, 22))),
        disc(ink, 0, 0, 62), disc(gold, 0, 0, 49),
        draw(6, i => group(`rotate(${i * 60})`, line(ink, 8, "M0 -54V0"))),
        cut(ivory, "M-82 0Q0 -64 82 0Q0 64 -82 0Z"),
        disc(ink, 0, 0, 32), disc(fruit, -10, -6, 16), disc(ivory, -13, -13, 6)),
      cut(ink, "M138 237L159 278L151 230ZM155 231L193 257L165 227ZM166 225L211 234L180 215Z"),
      disc(fruit, 120, 77, 11), disc(ink, 120, 77, 5),
    ];
  },

  // A fiddle forms the ridge of the village rooftops.
  "1971-fiddler-on-the-roof": () => {
    const sky = "#384961", red = "#b83b32", orange = "#ed8a39", ink = "#182336";
    return [
      sheet(sky), disc(ivory, 120, 150, 102),
      cut(ink, "M0 280L43 231L56 246L121 195L172 226V183H189V239L215 248L240 215V360H0Z"),
      cut(red, "M0 292L44 242L79 264L56 259V306H0ZM57 256L121 205L213 258L129 219L73 273ZM185 287L240 228V271Z"),
      line(orange, 9, "M24 271V289M39 271V289M99 260V278M114 260V278M174 271V289M189 271V289M218 292V311"),
      group("translate(113 145) rotate(35)",
        cut(red, "M-7 -68Q-49 -78 -39 -43Q-21 -27 -49 -10Q-68 50 0 56Q68 50 49 -10Q21 -27 39 -43Q49 -78 7 -68Z"),
        cut(ink, "M-5 -139H5L10 -16H-10ZM-8 51L-12 10H12L8 51Z"),
        line(ink, 4, "M-18 -21Q-32 -22 -28 -3T-35 18M18 -21Q32 -22 28 -3T35 18M-14 -122H14M-14 -111H14"),
        disc(orange, 0, -132, 9), line(orange, 2, "M-3 -128V25M3 -128V25M-17 -5H17")),
      line(ink, 4, "M21 75L212 174"),
      cut(orange, spark(57, 49, 15) + spark(40, 117, 7) + spark(196, 62, 9)),
    ];
  },

  // Radio waves, a record and a last cruise down the strip.
  "1973-american-graffiti": () => {
    const sky = "#df6150", night = "#22223a", aqua = "#61c8c1", yellow = "#ffcd45";
    return [
      sheet(sky), disc(night, 120, 126, 106), disc(aqua, 120, 126, 47), disc(night, 120, 126, 8),
      line(ivory, 2, "M35 100Q43 64 84 45M43 102Q53 67 86 53M50 108Q57 77 85 62M197 145Q177 198 138 201M207 148Q194 202 142 212"),
      cut(night, "M0 247L240 207V360H0Z"),
      line(aqua, 3, "M0 288L240 246M0 295L240 253M0 343L240 301"),
      group("translate(115 251) rotate(-10)",
        cut(yellow, "M-100 7L-98 -31L-77 -70L-13 -70L2 -34L73 -29L79 -12H102V6Z"),
        cut(night, "M-78 -34L-71 -61H-21L-12 -34Z"),
        line(night, 3, "M15 -26V-8M22 -26V-8M29 -26V-8"),
        ...[-68, 71].map(x => [disc(night, x, 4, 28), disc(ivory, x, 4, 20), disc(sky, x, 4, 13)]),
        disc(ivory, 83, -21, 7)),
      cut(yellow, spark(34, 50, 17) + spark(201, 84, 9) + spark(193, 303, 13)),
    ];
  },

  // A heart beats behind two strips of film on a Broadway stage.
  "1979-all-that-jazz": () => {
    const night = "#251d36", red = "#ea393e", plum = "#90214a", gold = "#ffc354";
    return [
      sheet(night), cut(plum, "M190 0H225L173 302H0ZM0 0H40L240 305H90Z"),
      oval(gold, 120, 304, 109, 15), oval(plum, 120, 304, 77, 10),
      pair(() => group("rotate(-12 120 176)",
        cut(night, "M76 -30H115V317H76Z"),
        cut(ivory, repeat(25, i => `M79 ${i * 13 - 26}h5v7h-5ZM107 ${i * 13 - 26}h5v7h-5Z`)),
        line(plum, 16, "M95 -15V308", "15 4"))),
      cut(red, "M120 239C-32 139 52 52 120 112C188 52 272 139 120 239Z"),
      line(ivory, 5, "M17 164H83L94 145L108 187L127 129L145 164H223"),
      draw(11, i => disc(gold, 20 + i * 20, 336, 5)),
      cut(ivory, spark(52, 40, 9) + spark(166, 79, 13) + spark(205, 243, 16) + spark(61, 222, 8)),
    ];
  },

  // A model cathedral in the light of the hospital window.
  "1980-the-elephant-man": () => {
    const night = "#202331", grey = "#66717c", sky = "#c6caca", ochre = "#c89d68";
    return [
      sheet(night), cut(sky, "M29 258V109A91 91 0 1 1 211 109V258Z"), disc(ivory, 139, 97, 51),
      line(grey, 5, "M29 111H211M120 19V249M57 46L120 111L184 46"),
      cut(grey, "M29 153H39V91H49V145H58V170H87L123 137L190 168V128H210V253H29Z"),
      cut(night, "M0 8L56 17Q12 124 60 175L35 259H0ZM240 8L177 17Q238 131 188 167L211 256H240Z"),
      cut(ochre, "M19 279H221V285H19ZM34 290H206V298H34Z"),
      cut(ochre, "M47 258V196L65 167L86 183V133L113 83L135 131V169L161 146L190 193V258Z"),
      cut(ivory, "M49 253V198L66 171L78 194V253ZM89 253V136L107 104V253ZM146 253V193L161 148L172 193V253Z"),
      cut(night, "M54 253V221Q65 202 73 221V253ZM58 194L65 183L71 194ZM94 155L98 142L102 155V177H94ZM153 251V208Q160 187 166 208V251Z"),
      line(night, 3, "M95 241V186M102 241V186M121 150V174M128 150V174M113 96V71M106 78H120"),
      line(grey, 2, "M32 328L64 305L93 331H30ZM120 307L184 338L211 312Z"),
    ];
  },

  // The winding road out of the mining hollow becomes a guitar string.
  "1980-coal-miner-s-daughter": () => {
    const ink = "#2d2433", burgundy = "#923044", peach = "#f4835a", gold = "#ffc360";
    return [
      sheet(peach), disc(gold, 158, 111, 86),
      cut(burgundy, "M0 55L93 97L177 176L240 134V360H0Z"),
      cut(ink, "M0 210L55 180L122 228L240 173V360H0ZM16 180V142L36 83H44L68 185Z"),
      line(ink, 3, "M35 87L95 148H130M35 79V60M45 86V58M25 72H56"),
      cut(peach, "M26 166L40 112L54 166ZM39 211L63 196L77 209V228H39Z"),
      line(gold, 4, "M0 332Q155 304 95 289T126 246"),
      group("translate(146 211) rotate(22)",
        cut(gold, "M-7 -51C-40 -71 -58 -46 -47 -22Q-29 -3 -52 16C-91 78 54 119 63 48C68 2 30 8 47 -24Q58 -73 7 -51Z"),
        cut(ink, "M-7 -128H7L12 -6H-12ZM-27 42H27V54H-27ZM-14 -174H14L10 -131H-10Z"),
        line(ivory, 3, "M-19 -165H20M-18 -153H19M-17 -141H18"),
        disc(burgundy, 0, 11, 28), disc(ink, 0, 11, 22),
        line(ivory, 1.3, "M-4 -142V46M0 -142V46M4 -142V46")),
      cut(ivory, spark(88, 44, 12) + spark(117, 83, 5) + spark(221, 157, 9)),
    ];
  },

  // Palms on the edge of a camera lens, with a torn strip of negatives below.
  "1984-the-killing-fields": () => {
    const black = "#22272e", rust = "#af3d25", red = "#e4602b", gold = "#f5bf69";
    return [
      sheet(gold), disc(red, 120, 128, 106),
      cut(black, "M0 74H62L83 48H151L167 74H240V233H0ZM12 57H48V69H12ZM180 62H209V71H180Z"),
      box(ivory, 17, 85, 21, 13), disc(rust, 213, 92, 8),
      disc(ivory, 120, 164, 90), disc(black, 120, 164, 85), disc(red, 120, 164, 75),
      disc(gold, 143, 153, 46), cut(rust, "M48 181L90 153L161 174L191 162L186 194L67 215Z"),
      cut(black, "M47 194L189 179Q178 246 122 243Q74 246 47 194ZM94 196L89 129L85 119L92 125L103 189Z"),
      ...[[90, 124, 1], [125, 160, .58]].map(([x, y, k]) => group(`translate(${x} ${y}) scale(${k})`,
        cut(black, "M0 0Q-24 -23 -33 5Q-19 -4 -6 4Q-26 7 -24 25Q-7 9 0 10L5 62H10L6 9Q24 12 27 28Q33 11 11 3Q28 -1 35 5Q26 -20 6 -2Q1 -34 -8 -28Z"))),
      line(gold, 1.7, "M54 199H77M96 212H163M80 221H123M144 198H174"),
      group("rotate(-12 120 304)", box(black, -26, 274, 310, 57),
        line(gold, 5, "M-30 281H270M-30 323H270", "7 6"),
        line(rust, 29, "M-14 302H270", "37 9"),
        cut(gold, "M107 270L123 299L107 337H126L139 305L119 269Z")),
    ];
  },

  // One red lip print on a white shirt collar. New York glows along the hem.
  "1987-fatal-attraction": () => {
    const red = "#da3436", black = "#251d30", wine = "#832037", peach = "#ff936f";
    return [
      sheet(black), cut(red, "M0 59L67 0H175L240 59V360H0Z"),
      cut(ivory, "M35 0H203L218 59L154 245L80 265L22 68Z"),
      cut(wine, "M68 0H177L123 106ZM107 110H134L151 212L120 288L86 241Z"),
      cut(black, "M80 0H161L121 77ZM99 98L121 74L147 98L129 124H112ZM116 120H129L146 221L122 269L93 222Z"),
      line(wine, 2, "M60 3L120 76L79 151L20 65M182 4L122 76L164 151L219 62"),
      group("translate(175 78) rotate(-24)",
        cut(red, "M-35 -4L-9 -14L2 -9L11 -14L39 0L11 -2L0 1ZM-34 0L2 4L37 2Q4 36 -34 0"),
        line(peach, 2, "M-8 9L4 12M12 -9L18 -6")),
      cut(black, "M0 202H29V267H43V214H68V239H98V289H144V240H163V222H170V190H175V222H182V239H194V275H210V186H240V360H0Z"),
      line(red, 5, repeat(7, i => `M${15 + i * 34} ${270 + i * 17 % 35}v43`), "6 5"),
      line(peach, 2, "M12 340H141M120 333H210M188 343H238"),
    ];
  },

  // A five-point star and the one football left on the agent's desk.
  "1996-jerry-maguire": () => {
    const jade = "#157261", navy = "#19344a", scarlet = "#d84a30", yellow = "#ffbe49";
    return [
      sheet(jade),
      line(ivory, 2, "M0 33H240M0 79H240M0 125H240M0 171H240M0 217H240M0 263H240M0 309H240"),
      line(ivory, 6, "M35 9V350M205 9V350", "2 9"),
      cut(yellow, "M120 28L150 112L240 114L169 168L193 255L120 202L48 255L73 168L0 114L90 112Z"),
      oval(navy, 119, 303, 101, 15),
      group("translate(120 196) rotate(-37)",
        cut(navy, "M-128 0Q0 -144 128 0Q0 144 -128 0"),
        cut(scarlet, "M-120 0Q0 -129 120 0Q0 129 -120 0"),
        cut(ivory, "M-90 -25Q-77 0 -90 25L-72 36Q-55 0 -72 -36ZM90 -25Q77 0 90 25L72 36Q55 0 72 -36Z"),
        line(navy, 2, "M-120 0Q6 -22 120 0"),
        line(ivory, 5, "M-42 -10H42" + repeat(7, i => `M${i * 12 - 36} -20v20`))),
      cut(ivory, spark(43, 74, 12) + spark(173, 39, 5) + spark(207, 226, 9)),
    ];
  },

  // A tiny visitor at the end of a long green corridor.
  "1999-the-green-mile": () => {
    const night = "#172d33", green = "#1c7560", mint = "#79bc90", gold = "#ffca61";
    return [
      sheet(night), cut(green, "M98 157H142L227 360H13Z"),
      box(mint, 99, 87, 42, 75), box(gold, 104, 92, 32, 67),
      line(night, 3, "M114 90V161M126 90V161M101 122H140"),
      cut(mint, "M106 162H132L174 360H69Z"),
      pair(() => [
        cut(green, "M0 36L90 95V159L0 232Z"),
        line(mint, 2, "M0 27L97 92M0 249L96 161"),
        line(night, 5, "M17 43V224M38 52V215M54 67V194M68 76V193M80 80V173M0 129H94"),
        line(green, 3, "M120 0L70 13M120 40L83 46M120 62L96 65"),
      ]),
      oval(ivory, 120, 14, 34, 6), oval(ivory, 120, 47, 21, 4), oval(ivory, 120, 65, 11, 2),
      line(night, 1.5, "M80 180H160M67 207H173M50 254H190M21 321H219"),
      line(night, 4, "M100 290C42 250 33 324 73 310S125 321 104 347"),
      cut(night, "M80 294Q87 263 131 269L170 293Z"),
      disc(night, 131, 262, 13), disc(gold, 146, 280, 2.6),
      cut(ivory, spark(146, 239, 9) + spark(109, 216, 5)),
    ];
  },

  // The uprights frame a single lit door, the yard lines lead home.
  "2009-the-blind-side": () => {
    const navy = "#233656", sky = "#4e8faa", gold = "#ffc24f", coral = "#dc5945";
    return [
      sheet(sky), disc(gold, 120, 117, 88),
      cut(ivory, "M0 87H76L35 95H0ZM124 59H240V65H172ZM144 77H210L201 80H144Z"),
      cut(coral, "M0 145L22 127L65 165L120 107L176 159L205 132L240 157V231H0Z"),
      cut(navy, "M0 175L40 145L76 175V145L120 107L168 146V175L203 153L240 179V360H0Z"),
      cut(gold, "M105 201V157H135V201L205 360H29ZM23 175H36V188H23ZM188 180H200V193H188Z"),
      line(ivory, 3, repeat(6, i => `M${85 - i * 14} ${229 + i * 17 + i * i}H${155 + i * 14}`)),
      line(coral, 2, "M109 160V200L41 360M131 160V200L193 360"),
      line(ivory, 9, "M50 14V219H190V14M120 218V360"),
      cut(ivory, "M72 148L120 102L169 148H158L120 114L83 148Z"),
      disc(coral, 129, 182, 2),
    ];
  },

  // A vast saucer over a patchwork city of corrugated tin.
  "2009-district-9": () => {
    const ink = "#272a32", sand = "#ebbd79", orange = "#dd6332", grey = "#5a6968";
    return [
      sheet(sand), disc(orange, 120, 127, 104),
      cut(ivory, "M121 118L201 276H27Z"),
      cut(ink, "M-30 69L32 62L45 51H69L82 42H117L128 26H156L170 45H207L218 61L270 67L234 100H189L175 119L152 115L141 129H93L82 117H55L49 102H18Z"),
      line(grey, 5, "M0 77H240M19 90H96M115 90H225M73 104H172M52 62H127"),
      line(orange, 4, "M26 95H190M93 110H147", "8 10"),
      line(ink, 2, "M54 144V105M178 111V157M98 113V165M134 119V150M22 261V155M12 172H37M22 178Q178 228 240 146"),
      cut(grey, "M0 253V201L30 191L82 206V225H101V183H115V222L144 210L173 220V206L216 193L240 202V360H0Z"),
      cut(ink, "M0 304V241L75 224L113 248L185 230V255L240 240V360H0Z"),
      cut(orange, "M0 263L47 252V330H0ZM106 272L149 261V282L106 289ZM152 298L213 287V360H152Z"),
      line(grey, 3, "M54 293L54 246L109 259M158 263L228 253M0 341L115 310", "3 4"),
      line(sand, 1.5, repeat(7, i => `M${159 + i * 8} 299v61`)),
    ];
  },

  // A narrow cut of Utah sky, a sun and the boulder hanging between walls.
  "2010-127-hours": () => {
    const blue = "#3a97af", rust = "#a73f29", shade = "#572933", orange = "#ef8037";
    return [
      sheet(blue), disc(ivory, 124, 65, 35),
      line(shade, 2, "M98 67Q111 61 120 73Q124 55 144 55"),
      cut(orange, "M0 0H73L94 102L78 111L97 143L85 188L133 360H0ZM240 0H172L156 109L173 128L149 191L132 357H240Z"),
      cut(ivory, "M105 164L129 128L121 290L141 360H102Z"),
      cut(rust, "M0 34L42 4L81 92L50 76L94 147L71 163L125 360H0ZM240 0L201 43L164 103L202 73L160 150L190 133L143 231L128 360H240Z"),
      cut(shade, "M0 84L62 126L15 115L73 165L35 165L97 247L64 224L121 360H0ZM240 124L165 200L213 184L149 249L178 240L134 360H240Z"),
      cut(shade, "M77 176L97 144L139 138L165 160L153 198L124 221L92 208Z"),
      cut(orange, "M80 177L100 146L139 138L165 160L119 166L92 196Z"),
      cut(rust, "M94 198L121 168L162 162L134 192L121 213Z"),
      line(orange, 2, "M13 202L68 258M23 224L45 247M185 290L240 208M177 314L204 272"),
    ];
  },

  // The points of a network extend from a laptop through dormitory windows.
  "2010-the-social-network": () => {
    const ink = "#14243e", blue = "#2b5895", cyan = "#6bb3c2", gold = "#ffb55a";
    const people = [[40, 49], [119, 83], [194, 38], [62, 147], [188, 160]];
    return [
      sheet(ink), cut(blue, "M0 273V102L43 66V30H64V83L100 106L155 68V43H169V61H213V91H240V272Z"),
      line(ink, 16, repeat(8, i => `M${14 + i * 30} 115V304`), "18 12"),
      line(cyan, 2.5, "M40 49L119 83L194 38L188 160L40 49L62 147L119 83L188 160L62 147L120 237L188 160M119 83V223"),
      ...people.map(([x, y], i) => group(`translate(${x} ${y})`,
        disc(i === 1 ? gold : ivory, 0, 0, 22), disc(ink, 0, -5, 7),
        cut(ink, "M-13 11Q0 -3 13 11Q0 21 -13 11"))),
      box(ink, 36, 195, 168, 117, 5), box(cyan, 43, 202, 154, 102),
      box(blue, 43, 202, 154, 16), disc(gold, 54, 210, 3),
      line(blue, 7, "M59 234H134M59 248H175M59 263H91M59 277H148"),
      cut(ivory, "M15 312H225L209 329H32ZM150 247L191 268L175 273L182 288L174 292L167 276L155 289Z"),
      line(ink, 4, "M98 318H142"),
    ];
  },

  // Cigarette smoke drifts across the face of the broadcast stopwatch.
  "1999-the-insider": () => {
    const ink = "#222532", red = "#bf3736", sky = "#80a7ac", grey = "#576a78";
    return [
      sheet(grey), cut(ink, "M0 165L240 220V360H0Z"),
      box(ink, 105, 17, 30, 50), box(red, 94, 12, 52, 20, 5),
      disc(ink, 120, 146, 104), disc(ivory, 120, 146, 95),
      group("translate(120 146)", draw(60, i => group(`rotate(${i * 6})`,
        box(i % 5 ? grey : ink, -1.5, -90, 3, i % 5 ? 6 : 16)))),
      cut(red, "M120 146V75Q150 75 170 95Z"),
      line(ink, 4, "M99 176L165 85"), disc(ink, 120, 146, 7),
      cut(sky, "M164 299C192 252 24 239 69 146Q39 239 168 210C100 253 219 253 164 299Z"),
      cut(grey, "M151 292C146 262 6 245 55 198Q52 225 112 251Q172 274 151 292"),
      group("translate(76 303) rotate(-10)",
        box(ivory, -103, 0, 181, 25), box(red, 78, 0, 11, 25),
        cut(grey, "M88 0H97L107 6L102 13L112 18L105 25H88Z"),
        line(ink, 2, "M-39 1V24M-32 1V24")),
      line(red, 3, "M17 336L176 308M174 321L209 315"),
    ];
  },

  // A scorebook diamond, columns of data and the red stitching of the ball.
  "2011-moneyball": () => {
    const green = "#165947", lime = "#78a045", gold = "#f7b62e", red = "#c03630";
    return [
      sheet(green),
      cut(lime, "M0 308L0 180L120 62L240 180V304L120 350Z"),
      cut(gold, "M11 219L120 116L229 219L120 327Z"),
      cut(green, "M31 219L120 135L209 219L120 306Z"),
      line(ivory, 11, "M10 212L24 225M216 225L230 212M111 309L120 318L129 309"),
      group("rotate(-18 120 111)",
        disc(ivory, 120, 111, 93),
        pair(() => [
          line(red, 2, "M65 40Q148 105 65 183"),
          line(red, 12, "M64 43Q146 106 65 179", "3 5"),
        ])),
      line(lime, 1.5, repeat(4, i => `M${81 + i * 26} 212v36`)),
      line(gold, 14, "M79 248V236M106 248V229M133 248V221M160 248V208"),
      line(ivory, 3, "M65 229L106 217L134 215L177 173M164 175L178 172L177 186"),
    ];
  },

  // A cowboy hat on the cap of an amber prescription bottle.
  "2013-dallas-buyers-club": () => {
    const sky = "#368c98", navy = "#18334a", amber = "#e87726", gold = "#ffc454";
    return [
      sheet(sky), disc(gold, 110, 129, 103),
      cut(navy, "M0 243H22V182H36V197H47V157H72V249H164V172H182V208H200V164H205V206H226V225H240V360H0Z"),
      disc(navy, 203, 164, 15), line(gold, 3, "M11 319H236M63 336H190"),
      box(amber, 62, 140, 116, 154, 13), box(gold, 69, 153, 11, 129, 5),
      box(ivory, 56, 127, 128, 31, 6), line(amber, 3, repeat(15, i => `M${64 + i * 8} 134v19`)),
      box(ivory, 62, 178, 116, 86),
      cut(sky, "M110 191H130V211H150V231H130V251H110V231H90V211H110Z"),
      group("rotate(-8 120 104)",
        cut(navy, "M17 79Q39 102 62 97L74 36Q83 20 120 43Q164 25 170 46L179 94Q194 101 221 72Q227 145 135 139Q17 141 17 79"),
        cut(amber, "M65 79Q114 94 176 77L179 91Q127 110 62 93"),
        line(gold, 2, "M87 47Q103 50 114 61M28 104Q58 126 100 120")),
    ];
  },

  // A voice in one ear and an unsent letter on a city windowsill.
  "2013-her": () => {
    const rose = "#dd4042", peach = "#f78973", wine = "#792638";
    return [
      sheet(rose), disc(peach, 104, 106, 88),
      cut(wine, "M0 296V175H20V197H43V122H56V168H84V211H126V173H149V84H173V156H199V116H222V186H240V360H0Z"),
      line(peach, 4, repeat(9, i => `M${14 + i * 27} ${203 + i % 4 * 11}v76`), "5 6"),
      line(ivory, 6, "M95 113C99 168 245 169 187 244Q165 280 97 263"),
      group("translate(79 87) rotate(-28)",
        cut(ivory, "M-25 -37Q23 -53 54 -25Q70 -5 49 16L12 25V71H-10L-15 25Q-43 22 -46 -1Q-48 -27 -25 -37"),
        oval(wine, -17, -6, 18, 24), oval(rose, -22, -9, 9, 19),
        line(rose, 4, "M17 -31Q38 -29 44 -16M-5 48H5")),
      group("translate(105 267) rotate(8)",
        box(peach, -79, -52, 158, 104),
        cut(ivory, "M-79 -52H79L0 8Z"),
        line(wine, 2, "M-79 52L-11 -2M10 -2L79 52"),
        cut(rose, "M0 21C-40 -5 -12 -18 0 -5C14 -18 40 -5 0 21")),
    ];
  },

  // A lifeboat in the wake of a container ship, viewed from high above.
  "2013-captain-phillips": () => {
    const teal = "#147786", navy = "#163b52", foam = "#7bc8bc", orange = "#ed5929", yellow = "#ffc54a";
    return [
      sheet(teal),
      group("rotate(17 119 184)",
        cut(foam, "M120 2Q41 48 6 395H232Q193 61 120 2Z"),
        cut(teal, "M120 129L211 408H29Z"),
        cut(ivory, "M120 7Q51 35 28 241Q50 158 91 87ZM120 7Q189 35 212 241Q190 158 149 87Z"),
        cut(navy, "M120 8Q66 38 66 105V234H174V105Q174 38 120 8"),
        cut(foam, "M120 26L89 61H151Z"),
        draw(6, j => draw(5, i => box([orange, ivory, teal, yellow][(i * 3 + j * j + j) % 4], 75 + i * 18, 68 + j * 19, 15, 17))),
        box(ivory, 59, 187, 122, 19), box(foam, 84, 208, 72, 16),
        line(navy, 4, "M70 196H170", "7 4"),
        line(ivory, 2, "M56 212L24 354M187 225L216 353M67 236L45 347M167 260L184 338")),
      group("translate(167 283) rotate(-27)",
        cut(ivory, "M-31 84L-21 -7H21L31 84L0 25Z"), box(orange, -19, -37, 38, 69, 16),
        box(navy, -11, -21, 22, 14), line(yellow, 3, "M-10 3H10M-10 12H10")),
    ];
  },
};
