// Original plates for the five curated envelopes. Films also on the main list
// use their original editions, so a ticket keeps its print across lists.
import { s } from "../../ui/dom.js";
import { sheet, cut, line, box, disc, oval, group, pair, spark, draw, repeat } from "./press.js";

const paper = "#fff1cc";

export const envelopes = {
  // Twin headlamps, branch roads and a sun about to disappear.
  "1945-detour": () => {
    const black = "#17202b", teal = "#3d686b", orange = "#e04b2d", gold = "#f9be51";
    return [
      sheet(gold), disc(orange, 143, 111, 86),
      line(paper, 2, "M0 63H78M55 69H101M162 90H240M208 96H240M40 122H93"),
      cut(teal, "M0 113L43 139L89 124L145 171L181 150L240 115V360H0Z"),
      cut(black, "M0 131L88 163L93 172H150L240 127V185H0Z"),
      cut(black, "M116 171L0 203V237L90 212L0 277V360H240V273L126 171Z"),
      line(gold, 2, "M0 184H240M0 234L124 175L240 312"),
      cut(black, "M38 42H45V192H38ZM25 42H58V47H25ZM32 56H51V60H32ZM206 93H211V172H206ZM197 94H220V99H197Z"),
      line(black, 2, "M0 19Q26 45 42 44Q129 136 210 95Q228 99 240 98"),
      cut(black, "M49 280V227Q49 211 66 211L75 196Q80 183 120 183T165 196L174 211Q191 211 191 227V280H168V264H72V280Z"),
      cut(teal, "M74 210L81 195Q119 182 159 195L166 210ZM100 220H140V250H100Z"),
      line(paper, 2, "M81 210L100 192M118 189V210M55 254H184M59 260H180" + repeat(7, i => "M" + (105 + i * 5) + " 221v26")),
      pair(() => [
        cut(gold, "M69 225L0 314V360H34L87 235Z"),
        cut(paper, "M67 234L0 334V350L79 238Z"), disc(gold, 76, 231, 16), disc(paper, 76, 231, 12),
      ]),
      cut(paper, "M111 292H129L131 314H109ZM104 338H136L139 360H101Z"),
    ];
  },

  // The spokes of the Ferris wheel and a long shadow in Vienna.
  "1949-the-third-man": () => [
    sheet("#506775"),
    cut("#9dafa6", "M0 117L240 42V360H0Z"),
    disc("#f6dfab", 133, 118, 77),
    s("circle", { stroke: "#152637", fill: "none", cx: 133, cy: 118, r: 76, "stroke-width": 6 }),
    s("circle", { stroke: "#152637", fill: "none", cx: 133, cy: 118, r: 66, "stroke-width": 2 }),
    line("#152637", 2, "M57 118H209M133 42V194M80 65L186 171M80 171L186 65M63 89L203 147M63 147L203 89M104 48L162 188M104 188L162 48"),
    line("#152637", 7, "M91 227L133 118L163 224"),
    cut("#a63f34", "M123 35H143V52H123ZM177 60H197V77H177ZM199 113H219V130H199ZM177 166H197V183H177ZM70 60H90V77H70ZM47 113H67V130H47ZM70 166H90V183H70Z"),
    disc("#172631", 133, 118, 9),
    cut("#162433", "M0 0H37L88 224L0 295ZM240 82L186 139L168 228L240 254ZM70 208L87 173L105 178L104 164L110 164L113 180L145 183L158 204L179 200V230H76Z"),
    cut("#0c1825", "M0 55L54 94L77 193L0 153ZM240 58L175 143V150L240 99ZM0 245L92 212L240 228V360H0Z"),
    cut("#607786", "M5 7L34 32L41 76L12 54ZM32 104L53 114L59 144L39 135ZM211 144L240 127V187L205 189ZM0 300L95 235L15 319ZM151 241L240 262V278Z"),
    cut("#f9da91", "M90 196H96V207H90ZM113 194H119V205H113ZM131 194H137V205H131ZM215 153L232 146V168L214 172ZM102 225L134 223L240 294V360H0V325Z"),
    cut("#a67448", "M49 279L121 254L60 269ZM155 271L215 277L203 268ZM18 336L126 302L0 351ZM240 329L134 319L240 353Z"),
    cut("#f9da91", "M95 234V210A22 22 0 0 1 139 210V233Z"),
    cut("#101d2c", "M109 207L111 199H122L125 207L131 209L123 211L122 216L128 220L133 237L128 238L137 254L127 257L130 267L150 302L168 342L191 350V360H43L65 336L99 274L106 256L99 255L106 231L103 237L100 234L106 220L112 217V211L101 209Z"),
    cut("#f9da91", "M114 255L117 254L142 315L113 302Z"),
  ],

  // The page waits on the typewriter. Two blinds cast the same slant of light.
  "1950-in-a-lonely-place": () => {
    const black = "#1c1c2e", purple = "#504466", coral = "#f0644b", peach = "#ffb17a";
    return [
      sheet(black),
      cut(purple, repeat(8, i => "M0 " + (i * 36 + 27) + "l240 -86v23L0 " + (i * 36 + 50) + "Z")),
      group("rotate(-9 120 180)",
        box(black, 61, 61, 142, 171), box(paper, 51, 50, 142, 170),
        cut(peach, "M51 69L193 40V65L51 94ZM51 111L193 82V107L51 136ZM51 153L193 124V149L51 178Z"),
        line(black, 3, "M101 75H153M72 99H166M72 108H140M72 117H177M72 126H147M72 135H97", "4 2"),
        box(black, 18, 152, 205, 28, 5), box(coral, 13, 138, 29, 25, 3), box(coral, 203, 145, 25, 17, 4),
        cut(black, "M36 165H204V194L223 261V291H17V261L36 194Z"),
        box(coral, 32, 171, 176, 45, 5),
        cut(black, "M86 172H154A34 34 0 0 1 86 172Z"),
        line(peach, 1.5, repeat(11, i => "M120 177L" + (92 + i * 5.6) + " " + (179 + i * (10 - i)))),
        box(purple, 24, 221, 192, 64, 5),
        draw(3, row => draw(10, col => disc((row === 1 && col === 7) ? coral : paper, 39 + row * 2 + col * 17.5, 233 + row * 16, 5.5))),
        box(paper, 69, 275, 105, 5), line(coral, 4, "M24 293H214"),
      ),
      line(peach, 2, "M27 337L156 311M56 337L121 324"),
    ];
  },

  // A gossip column and a pair of dark glasses. Manhattan glints in both lenses.
  "1957-sweet-smell-of-success": () => {
    const sky = "#26516b", night = "#101a2c", gold = "#ffc647", red = "#d6362b";
    const street = (x, y, n) => group("translate(" + x + " " + y + ")",
      cut(night, repeat(n, i => "M" + i * 12 + " 0v-" + (12 + i * 17 % 29) + "h13V0Z")),
      line(gold, 2, repeat(n, i => "M" + (4 + i * 12) + " -9v7m5 -6v5"), "3 2"),
    );
    return [
      sheet(sky), disc(gold, 74, 84, 48),
      cut(paper, spark(211, 49, 13) + spark(162, 84, 6) + spark(132, 47, 4)),
      cut(night, "M154 123V60H162V48H168V18H172V48H178V60H186V123ZM0 145H240V360H0Z"),
      street(0, 147, 20), line(gold, 2, "M162 71V104M169 60V104M177 71V104"),
      group("rotate(14 120 240)",
        box(paper, 24, 116, 194, 260), box(red, 33, 125, 176, 26),
        line(night, 3, "M32 158H209M32 165H209"),
        draw(3, c => line(night, 3, repeat(20, i => "M" + (33 + 61 * c) + " " + (176 + i * 9) + "h" + (50 - c * i % 9)))),
        cut(red, "M34 264H85V306H34Z"),
      ),
      group("rotate(-11 120 190)",
        cut(night, "M7 159Q62 144 120 160Q174 144 233 159V176L224 183Q221 244 174 244Q139 244 130 196Q120 181 110 196Q102 244 66 244Q17 244 16 183L7 176Z"),
        draw(2, i => group("translate(" + (i * 107) + " 0)",
          disc(sky, 67, 196, 34), street(38, 221, 5),
          line(paper, 4, "M40 189Q46 168 69 168"), cut(paper, spark(88, 179, 9)),
        )),
      ),
    ];
  },

  // A knight and the sea. The board falls away towards the horizon.
  "1957-the-seventh-seal": () => {
    const sky = "#8eb9b6", stone = "#447582", dark = "#12263a";
    const edge = (i, row) => 120 + (i - 4) * [21, 26, 32, 41, 57][row];
    const y = [225, 241, 267, 305, 360];
    return [
      sheet(sky), disc(paper, 139, 110, 83),
      line(dark, 2, "M14 79Q26 74 31 83Q35 74 45 73M181 54Q190 52 198 58Q203 49 217 51"),
      box(stone, 0, 146, 240, 96),
      cut(dark, "M0 104L30 125L49 163H0ZM240 95L217 125L205 132L193 160H240ZM0 225H240V360H0Z"),
      line(sky, 2.5, repeat(10, i => "M" + i * 53 % 200 + " " + (152 + i * 7) + "h" + (19 + i * 31 % 73))),
      cut(paper, repeat(4, row => repeat(5, col => {
        const i = col * 2 - 1 + row % 2;
        return "M" + edge(i, row) + " " + y[row] + "H" + edge(i + 1, row) + "L" + edge(i + 1, row + 1) + " " + y[row + 1] + "H" + edge(i, row + 1) + "Z";
      }))),
      cut(stone, "M61 273H177L236 341H147Z"),
      cut(dark, "M59 271V259L69 247H79V230H85Q125 186 107 148L80 172L53 164L48 142L94 88L92 62L111 76Q147 67 166 99Q195 135 164 187L153 229H161V246H171L182 259V271Z"),
      cut(stone, "M117 82Q176 78 178 149L164 136L167 159L150 148Q153 105 117 82M110 152Q136 176 97 226H130Q139 175 110 152Z"),
      disc(paper, 101, 109, 4), line(sky, 3.5, "M58 152L72 157M84 235H155M70 250H167M66 262H174"),
    ];
  },

  // A watch without hands in a bed of wild strawberries.
  "1957-wild-strawberries": () => {
    const spruce = "#163e3d", leaf = "#48805b", green = "#aac269", red = "#ce3729", gold = "#ecb651";
    const berry = (x, y, a, scale) => group("translate(" + x + " " + y + ") rotate(" + a + ") scale(" + scale + ")",
      cut(red, "M0 38Q-18 34 -30 5Q-39 -34 0 -30Q39 -34 30 5Q18 34 0 38Z"),
      cut(green, "M-7 -30L-4 -49H3L2 -31L24 -35L10 -26L25 -18L5 -22L-1 -10L-10 -24L-25 -19L-18 -30Z"),
      cut(gold, repeat(3, r => repeat(4 - r, c => spark(-19 + 13 * c + 6 * r, -9 + r * 14, 3)))),
    );
    return [
      sheet(spruce),
      draw(4, i => group("rotate(" + 90 * i + " 120 180)",
        cut(leaf, "M120 121Q38 133 32 37Q117 43 120 121ZM126 102Q189 92 184 22Q117 45 126 102Z"),
        line(green, 2, "M120 122L45 52M125 105L174 40M70 76L71 48M86 91H59M149 75V51"),
      )),
      disc(gold, 120, 97, 23), disc(spruce, 120, 97, 16),
      disc(gold, 120, 190, 83), disc(spruce, 120, 190, 77), disc(paper, 120, 190, 74),
      draw(12, i => group("rotate(" + i * 30 + " 120 190)", box(spruce, 118, 121, 4, i % 3 === 0 ? 15 : 10))),
      disc(spruce, 120, 190, 5), disc(gold, 120, 190, 2),
      berry(49, 89, -30, .9), berry(82, 49, 17, .68), berry(178, 266, -23, 1.1), berry(126, 307, 20, .89),
      draw(2, j => group(j ? "translate(55 285)" : "translate(195 72)",
        draw(5, i => group("rotate(" + i * 72 + ")", oval(paper, 0, -16, 10, 14))), disc(gold, 0, 0, 9),
      )),
    ];
  },

  // A steeple and a distant winter sun.
  "1963-winter-light": () => [
    sheet("#49799c"),
    cut("#3a5b7c", "M0 0H162L0 197Z"),
    disc("#f4cd73", 174, 120, 48),
    cut("#93b8c5", "M0 180L80 157L141 191L240 134V344H0Z"),
    cut("#2b4e64", "M0 233L21 179L23 207L44 171L47 220L83 208L147 236L170 194L176 217L183 202L188 216L204 179L217 215L229 166L240 200V300H0Z"),
    cut("#f6eed1", "M0 249Q110 233 240 254V360H0Z"),
    cut("#142c43", "M92 23H96V55H92ZM83 33H105V37H83ZM94 45L128 147H62ZM102 156L207 154L231 205H109Z"),
    cut("#faf3d9", "M67 142H120V274H67ZM120 205H222V257L120 271Z"),
    cut("#92b8c4", "M101 142H120V270L101 274ZM123 205H222V257L123 270ZM94 52L102 135L122 142ZM0 274L67 264V274L111 279L240 256V286L150 280L67 289Z"),
    cut("#faf3d9", "M94 50L62 147L70 144ZM59 141H126V145H59ZM120 155L208 152L227 192L207 162H124Z"),
    cut("#162c41", "M79 174V159Q85 147 91 159V174ZM106 172V159Q110 151 114 159V172ZM77 272V245Q85 227 94 245V272ZM136 245V225Q141 211 147 225V245ZM166 241V223Q171 211 176 223V241ZM195 238V222Q200 211 205 222V238Z"),
    disc("#223e53", 85, 197, 10),
    line("#faeec8", 2, "M85 190V197L90 201"),
    cut("#7c9ab6", "M67 277L104 273L120 315L240 337V360H198L92 319Z"),
    cut("#49799c", "M0 297L95 296L78 301ZM107 333L0 322V325ZM140 312L240 292V300Z"),
    cut("#152c42", "M0 195L21 216L33 175L45 132L42 178L26 227L32 294L20 296L15 234L0 220ZM21 238L47 200L57 175L52 202L27 249ZM26 293L103 344L35 292Z"),
    cut("#152c42", "M144 98Q152 98 156 106Q158 98 168 97L156 110ZM178 90Q186 91 189 95Q195 88 201 88L189 100Z"),
  ],

  // A candlelit miniature theatre with curtains in two inks.
  "1982-fanny-and-alexander": () => [
    sheet("#651b2c"),
    cut("#dda04a", "M0 0H240V303H0Z"),
    cut("#812137", "M9 12H231V296H9Z"),
    cut("#edbb67", "M18 19H222V284H18Z"),
    cut("#15384c", "M30 32H210V274H30Z"),
    disc("#fff0c5", 141, 143, 49),
    cut("#69928d", "M25 209L43 206L61 188L83 201L114 191L135 198L155 187L189 202L214 195V273H25Z"),
    cut("#e4a24f", "M39 230H79V178H93V193H123V158H153V187H165V211H208V272H39Z"),
    cut("#b03b2b", "M68 183L87 153L103 183ZM107 160L138 125L167 160ZM102 196L123 166L143 196ZM134 196L153 161L171 196Z"),
    cut("#b03b2b", "M84 152V136L105 143ZM137 125V108L158 115Z"),
    cut("#172e43", "M83 202V190H88V202ZM130 174V164H135V174ZM142 174V164H147V174Z"),
    cut("#15384c", "M36 262V238H57V219H82L94 204L100 210H119V225H139V199H154L169 183L184 199H202V262Z"),
    cut("#f9ce79", "M65 240V226H71V240ZM88 235V219H95V235ZM106 235V219H111V235ZM154 224V207H161V224ZM172 224V207H179V224Z"),
    cut("#f8d482", "M100 102L102 112L110 114L102 116L100 126L98 116L90 114L98 112ZM162 77L164 87L172 89L164 91L162 101L160 91L152 89L160 87ZM82 129L85 135L82 140L79 135ZM117 81L120 86L117 92L114 86Z"),
    pair(() => [
      cut("#8e2334", "M10 29H115Q108 123 55 170Q74 201 82 262L15 266Z"),
      cut("#c94637", "M25 36L91 41Q89 121 42 168Q65 207 56 264H25Z"),
      cut("#a62c2d", "M72 44Q77 110 37 161Q55 116 47 38ZM35 176Q40 221 32 261H47Q48 207 35 176Z"),
      cut("#efbe66", "M12 157L57 166L55 178L12 172ZM56 171L61 183L71 210L54 213L53 186Z"),
      cut("#f8dfa0", "M12 161L56 169V172L12 165Z"),
      cut("#cb4832", "M11 22L121 39Q119 98 52 76Q15 67 11 22Z"),
      cut("#f2b95a", "M12 37Q35 78 76 76Q110 75 120 43Q117 87 77 86Q29 83 12 37Z"),
    ]),
    cut("#93202c", "M0 0H240V32H0Z"),
    cut("#f5c36a", "M0 9H240V12H0ZM0 23H240V27H0ZM8 265H232L240 273H0ZM0 282H240V290H0Z"),
    disc("#e9ae4b", 120, 28, 27),
    disc("#902638", 120, 28, 21),
    cut("#ffdfa0", "M120 10L124 22L138 22L127 30L132 43L120 35L108 43L113 30L102 22L116 22Z"),
    cut("#a74230", "M15 305H225L240 314H0ZM15 325H225L240 334H0ZM15 345H225L240 354H0Z"),
    cut("#161e32", "M18 360V338Q31 332 43 330C29 307 66 298 66 317L76 323L67 324L66 332Q85 338 89 360ZM145 360Q147 340 165 335L165 327L156 325L163 318Q168 298 186 309Q201 318 193 334Q217 339 220 360Z"),
    cut("#161e32", "M187 321Q218 318 218 341Q193 342 183 336Z"),
  ],

  // A street at a standstill, receding ranks of cars in a sea of municipal green.
  "2000-songs-from-the-second-floor": () => {
    const ink = "#244040", moss = "#70968a", plaster = "#c9cfac", red = "#ce5533";
    return [
      sheet(plaster), disc(paper, 153, 67, 39),
      pair(() => [
        cut(moss, "M0 0L83 64V174L0 214ZM86 80L103 92V168L86 174Z"),
        cut(ink, "M0 0L83 60V69L0 15ZM0 173L83 157V173L0 203Z"),
        draw(4, row => draw(4, col => {
          const y = 32 + row * 38 + col * (11 - 4 * row);
          return box(ink, 5 + col * 20, y, 14 - col, 21 - 3 * col);
        })),
      ]),
      box(red, 25, 84, 13, 15),
      cut(ink, "M0 203L110 160H130L240 203V360H0Z"),
      line(plaster, 2, "M118 160L12 360M122 160L228 360"),
      draw(7, i => {
        const size = Math.pow(1.57, i);
        return group("translate(120 " + (157 + 10 * size) + ") scale(" + (size / 13) + ")",
          draw(3, j => group("translate(" + ((j - 1) * 104) + " 0)",
            cut(i === 5 && j === 1 ? red : moss, "M-46 4V-18L-38 -25L-28 -51H28L38 -25L46 -18V4Z"),
            cut(ink, "M-30 -25L-24 -46H24L30 -25Z"),
            box(plaster, -8, -15, 16, 7), box(red, -42, -14, 13, 6), box(red, 29, -14, 13, 6),
            line(paper, 2.5, "M-44 -2H44M-38 -22H38"),
          )),
        );
      }),
    ];
  },

  // A scarf on an empty swing beneath the apartment windows.
  "2008-let-the-right-one-in": () => [
    sheet("#173246"),
    disc("#47798a", 103, 103, 73),
    disc("#92bfc1", 103, 103, 52),
    cut("#0a2235", "M0 75L71 93V114L158 99V65L240 40V243H0Z"),
    cut("#45778b", "M13 97H26V116H13ZM37 103H49V121H37ZM13 132H26V151H13ZM37 136H49V154H37ZM13 167H26V186H13ZM37 170H49V188H37ZM175 80H190V103H175ZM205 72H221V95H205ZM175 117H190V140H175ZM205 110H221V133H205ZM175 155H190V178H175ZM205 148H221V171H205ZM78 129H88V143H78ZM109 127H119V141H109ZM136 125H146V139H136Z"),
    cut("#fac276", "M37 103H49V121H37ZM205 110H221V133H205ZM109 127H119V141H109Z"),
    cut("#85b6bc", "M0 225Q46 208 97 224T240 205V360H0Z"),
    cut("#d8e9df", "M0 272L240 222V360H0Z"),
    cut("#6b9ba7", "M0 303L202 253L230 260L59 314L61 321L240 283V297L0 350ZM0 266L208 228L90 257L0 274Z"),
    cut("#356273", "M128 245L25 274L77 267L169 247Z"),
    line("#091e32", 10, "M63 93L6 286M63 93L100 270M188 97L151 259M188 97L229 244M45 104L203 105"),
    line("#d8eee6", 3, "M46 99L204 100M60 92L3 283M185 93L149 257"),
    line("#071a2b", 4, "M90 107V220M150 107V223"),
    cut("#b72734", "M85 217H157L161 223V230H82V222Z"),
    cut("#f77044", "M84 217H153L156 220H86Z"),
    cut("#ca2536", "M106 219L124 218L123 247L133 278L122 290L108 254Z"),
    cut("#f66b53", "M108 229L124 226V231L109 233ZM120 272L129 268L131 273L121 278Z"),
    disc("#fcf6db", 22, 21, 2),
    disc("#fcf6db", 150, 54, 3),
    disc("#fcf6db", 208, 24, 2.4),
    disc("#fcf6db", 198, 189, 3),
    disc("#fcf6db", 114, 185, 1.7),
    disc("#fcf6db", 58, 52, 2.2),
    disc("#fcf6db", 174, 29, 1.5),
    disc("#fcf6db", 91, 32, 2.1),
    disc("#fcf6db", 227, 90, 2.3),
    disc("#fcf6db", 55, 145, 2),
    disc("#fcf6db", 208, 210, 2),
    disc("#fcf6db", 83, 167, 3),
    disc("#fcf6db", 116, 17, 1),
    disc("#fcf6db", 35, 72, 1.8),
    disc("#fcf6db", 7, 119, 2.2),
    disc("#fcf6db", 12, 204, 2.7),
    disc("#fcf6db", 15, 56, 1.4),
    disc("#fcf6db", 137, 79, 2.6),
    disc("#fcf6db", 174, 123, 1.8),
    disc("#fcf6db", 133, 159, 1.9),
    disc("#fcf6db", 185, 232, 1.3),
    disc("#fcf6db", 224, 177, 1.7),
    disc("#fcf6db", 52, 222, 2.2),
    disc("#fcf6db", 156, 194, 2.5),
  ],

  // A magnifying glass on a strip of film.
  "1924-sherlock-jr": () => [
    sheet("#ae3925"),
    cut("#d3542b", "M0 0H240V73L0 240ZM0 298L240 147V219L0 358Z"),
    cut("#772b25", "M0 310L238 177L240 295L143 360H0Z"),
    group("rotate(-31 120 180)",
      cut("#112b39", "M-120 118H360V242H-120Z"),
      line("#f4d59b", 8, "M-120 128H360M-120 232H360", "7 9"),
      cut("#f2c782", "M-42 139H71V221H-42ZM166 139H279V221H166Z"),
      cut("#ae3925", "M-20 163H23V221H-20ZM17 189H60V221H17ZM195 139H215V221H195ZM231 170H248V221H231Z"),
      line("#102a37", 4, "M4 153V221M48 177V221M185 186H229M187 194H223M215 206V221"),
    ),
    group("rotate(-35 105 143)",
      cut("#102936", "M94 204H116V249H122L126 353Q105 363 84 353L88 249H94Z"),
      cut("#d89d4e", "M89 221H121V238H89ZM86 246H124V257H86ZM95 264H100V349H91Z"),
      disc("#102936", 105, 143, 81),
      s("circle", { cx: 105, cy: 143, r: 74, fill: "none", stroke: "#ecc97c", "stroke-width": 2 }),
      disc("#72a69e", 105, 143, 66),
      cut("#b5d2b8", "M40 147A66 66 0 0 1 168 122L49 174Z"),
      line("#283c42", 5, "M50 108Q61 86 75 102T99 94Q109 85 118 91"),
      s("circle", { fill: "none", stroke: "#283c42", "stroke-width": 5, cx: 103, cy: 98, r: 11 }),
      cut("#102936", "M95 101H111V115H95Z"),
      s("circle", { cx: 103, cy: 153, r: 46, fill: "#e8a537", stroke: "#102936", "stroke-width": 5 }),
      s("circle", { cx: 103, cy: 153, r: 37, fill: "#fff1ca", stroke: "#102936", "stroke-width": 2 }),
      s("circle", { cx: 103, cy: 153, r: 31, fill: "none", stroke: "#102936", "stroke-width": 6, "stroke-dasharray": "2 14.23" }),
      line("#102936", 5, "M101 134L103 153L125 143"),
      disc("#ae3925", 103, 153, 4),
      s("path", { fill: "#fff7d4", opacity: ".58", d: "M43 157Q36 116 66 94L66 194Q51 185 43 157ZM72 90L82 86V204L72 199Z" }),
    ),
    cut("#fff2bf", "M197 26L201 45L215 48L201 51L197 70L193 51L179 48L193 45ZM28 275L31 287L39 290L31 293L28 305L25 293L17 290L25 287Z"),
  ],

  // Clock hands swing out over the vanishing point of the street.
  "1923-safety-last": () => {
    const red = "#c03626", blue = "#16667a", dark = "#122b40", gold = "#ffb945";
    return [
      sheet(gold),
      pair(() => [
        cut(blue, "M0 0L62 0L120 360H0Z"),
        cut(dark, "M0 0L29 0L120 360H0Z"),
        line(paper, 4, "M55 0L120 360M33 0L120 360"),
        line(gold, 7, "M44 0L119 360M17 0L116 360M0 78L111 360M0 192L104 360", "18 8"),
      ]),
      group("rotate(-12 120 124)",
        disc(dark, 120, 126, 105), disc(red, 120, 120, 103), disc(paper, 120, 120, 96),
        draw(12, i => group("rotate(" + i * 30 + " 120 120)",
          box(dark, 116, 29, 8, 21),
          line(blue, 2, "M129 31L128 38M138 32L136 39M147 34L144 41M156 37L153 44"),
        )),
        cut(dark, "M125 112L177 80L164 98L127 127L96 123L98 114ZM122 118L56 89L65 103L119 127L149 139L152 133Z"),
        disc(gold, 120, 120, 12), disc(dark, 120, 120, 6),
      ),
      cut(red, "M174 88Q184 85 183 98L173 240L165 259L154 240L174 103L156 116L147 109Z"),
      line(paper, 2, "M173 153L162 237"),
    ];
  },

  // A boot served for dinner high in the mountains.
  "1925-the-gold-rush": () => [
    sheet("#e4a032"),
    disc("#ffedb3", 121, 94, 64),
    cut("#4c8995", "M0 117L30 72L52 85L92 38L142 113L175 77L198 98L222 45L240 58V250H0Z"),
    cut("#fff1d1", "M0 117L30 72L21 112L53 85L92 38L83 87L104 116L76 105L57 143L40 134L15 166L0 161ZM105 153L175 77L162 120L180 113L222 45L204 122L232 145L190 138L172 151Z"),
    cut("#21495b", "M0 154L25 145L49 168L92 149L171 175L216 135L240 155V280H0Z"),
    cut("#9fbcb7", "M0 176L73 193L240 163V259H0Z"),
    cut("#b74427", "M0 213L240 197V360H0Z"),
    cut("#8b3024", "M0 265L240 250V264L0 281ZM0 316L240 299V320L0 334ZM0 349L240 335V360H0Z"),
    oval("#602922", 130, 275, 108, 34),
    oval("#fff2cf", 120, 263, 110, 35),
    s("ellipse", { cx: 120, cy: 264, rx: 90, ry: 25, stroke: "#336476", "stroke-width": 3, fill: "#e5bc76" }),
    cut("#112c39", "M53 132L108 124L117 143L112 160L119 192Q145 219 178 220Q204 221 208 246L207 254Q166 281 119 265L89 250L90 260L48 258L45 244L47 218L56 195L46 152L43 140Z"),
    cut("#365460", "M60 143L91 138L94 184L81 189L68 168L68 203L53 227L62 194ZM54 230L99 232L120 249L150 256L122 255L87 239L52 237ZM149 224Q193 222 198 240Q178 234 149 237Z"),
    line("#e6b469", 3, "M46 242L86 245Q148 283 206 248M87 152L114 147L90 163L113 160L94 177L115 174L99 190L122 187L110 203L133 199L121 215L147 209M98 151Q116 104 134 149T172 179Q182 171 179 155L176 99"),
    cut("#fff1ca", "M164 84H173V142Q161 136 158 124L152 80L162 126L161 79L169 124ZM176 82L183 126L183 79L189 123L194 78L194 126Q193 138 181 144L194 207L180 206L173 141Z"),
    line("#e9ab45", 4, "M158 112Q171 118 194 108M161 122Q172 127 192 118M166 132Q178 136 192 127"),
    cut("#ffedb3", "M46 18L49 32L61 35L49 38L46 52L43 38L31 35L43 32ZM190 33L192 40L199 42L192 44L190 51L188 44L181 42L188 40Z"),
  ],

  // A carriage on a moonlit path, with the trees pulling in on both sides.
  "1921-the-phantom-carriage": () => [
    sheet("#16394a"),
    disc("#9bcec0", 134, 141, 90),
    disc("#f4edcb", 134, 141, 80),
    cut("#6faaa8", "M0 168L57 152L112 154L190 164L240 156V278H0Z"),
    cut("#9bcec0", "M0 118L82 116L102 119L152 121L0 125ZM240 138L116 142L191 146L240 144ZM0 192Q68 167 146 185L240 160V216H0Z"),
    cut("#112737", "M0 0H33L25 84L42 64L57 17L52 60L86 40L48 76L23 109L29 133L59 107L94 102L57 115L31 150L38 212H0Z"),
    cut("#112737", "M240 31L227 91L219 84L182 53L207 80L195 80L172 72L197 86L217 94L227 113L223 157L213 148L196 113L203 142L165 127L196 146L220 171L214 202L240 211Z"),
    cut("#112737", "M0 231L82 218L160 212L240 207V360H0Z"),
    cut("#112737", "M42 189H47V151L41 147L45 137H99L103 148L97 152V188L104 191L99 197H44Z"),
    cut("#112737", "M100 180H114V166Q114 160 109 159L104 150L108 145L113 146L117 156L126 163L121 170V187H106L111 194H120V199H106Z"),
    cut("#112737", "M138 184Q145 165 158 168L172 167L184 152L193 148L197 141L199 150L210 161L205 166L193 161L185 176L183 188L202 183L211 196L207 198L199 190L182 195L176 190L159 193L151 188L133 211L126 211L132 206L138 191L131 186L119 187L126 178Z"),
    cut("#112737", "M154 190L153 198L164 213L158 214L146 198L149 185ZM175 189L183 211H190L188 207L185 207L181 189ZM42 138L52 131L61 137L66 129L78 129L85 137L89 133L99 138Z"),
    line("#112737", 2, "M113 164Q157 179 193 158M103 188L151 192"),
    cut("#efb953", "M52 154H68V179H52ZM75 154H91V179H75Z"),
    cut("#fff2cb", "M55 155V176L65 163ZM77 155V176L88 163Z"),
    s("circle", { fill: "none", stroke: "#112737", cx: 56, cy: 208, r: 16, "stroke-width": 5 }),
    s("circle", { fill: "none", stroke: "#112737", cx: 96, cy: 205, r: 13, "stroke-width": 5 }),
    line("#112737", 2, "M40 208H72M56 192V224M45 197L67 219M45 219L67 197M83 205H109M96 192V218M87 196L105 214M87 214L105 196"),
    cut("#3e7378", "M240 220Q101 229 117 247C136 268 231 281 193 313L144 360H24L103 319Q153 298 103 279C31 250 69 226 240 220Z"),
    cut("#a4c9ac", "M185 225Q47 240 136 273Q232 307 119 346Q202 310 127 274Q43 236 185 225Z"),
    cut("#f4edcb", "M35 238L127 234L88 240ZM176 258L229 252L167 255ZM85 310L11 312L87 314ZM113 29L116 34L113 41L110 34ZM175 14L177 21L175 23L173 21Z"),
  ],

  // The sun and its reflection straddle two very different shores.
  "1927-sunrise-a-song-of-two-humans": () => {
    const dark = "#162b46", gold = "#ffbe56", coral = "#ed6a42", purple = "#654461";
    return [
      sheet(coral),
      draw(15, i => group("rotate(" + (i * 12) + " 120 165)", cut(gold, "M120 165L-115 145V172Z"))),
      disc(gold, 120, 166, 87), disc(paper, 120, 166, 72),
      cut(purple, "M0 162Q14 111 43 119L57 133L86 138L110 173H138L184 130L240 122V360H0Z"),
      box(dark, 0, 174, 240, 186),
      cut(dark, "M0 105L47 83L82 104H73V163L105 173V177H0ZM159 175V129H177V97H193V64H198V49H200V64H211V100H218V118H229V94H240V177Z"),
      cut(gold, "M31 116H52V137H31Z" + repeat(5, i => "M183 " + (108 + 11 * i) + "h4v7h-4Zm13 -17h5v7h-5Zm12 34h5v7h-5Z")),
      draw(18, i => box(i % 3 ? gold : coral, 59 + i * 3 - i * 11 % 17, 176 + i * 8, 122 - i * 5, 5)),
      line(purple, 3, repeat(17, i => "M" + (i * 163 % 235) + " " + (189 + i * 9) + "h32")),
      cut(coral, "M46 217Q107 226 199 207L177 241H74Z"),
      cut(dark, "M66 225Q113 229 189 213L174 236H76Z"),
      cut(paper, "M46 216Q118 226 199 206L196 211Q98 233 50 220Z"),
      cut(gold, "M79 220L179 262L194 259L180 251L167 252L82 216Z"),
      line(coral, 3, "M10 360Q30 321 18 266M23 360Q27 304 50 275M36 360L62 310M206 360Q175 319 207 258M222 360L230 305"),
    ];
  },

  // One tear, the edge of a rose window and a flame.
  "1928-the-passion-of-joan-of-arc": () => {
    const black = "#2d2035", gold = "#e8af4e", scarlet = "#c93126";
    return [
      sheet(black), disc(scarlet, 120, 77, 108), disc(gold, 120, 77, 100),
      draw(16, i => group("rotate(" + 22.5 * i + " 120 77)",
        cut(black, "M120 -18Q147 2 120 46Q93 2 120 -18Z"), disc(paper, 120, 1, 4),
      )),
      disc(black, 120, 77, 50), disc(scarlet, 120, 77, 38),
      cut(black, "M0 132L82 97L107 206L0 300ZM240 100L158 105L144 208L240 294Z"),
      cut(paper, "M24 147Q89 42 216 140Q136 59 24 147ZM26 167Q111 77 214 151Q148 246 26 167Z"),
      disc(black, 121, 148, 39), disc(gold, 121, 148, 18), disc(black, 121, 148, 14), disc(paper, 106, 135, 7),
      cut(scarlet, "M0 360V264Q23 301 56 308Q21 250 53 216Q47 276 106 286Q151 307 156 344Q180 292 151 231Q208 253 205 301Q240 280 240 234V360Z"),
      cut(gold, "M36 360Q35 327 25 311Q65 336 85 334L66 285Q104 302 134 349Q179 330 179 291Q198 328 176 360Z"),
      cut(paper, "M97 200C95 224 72 237 72 252A23 23 0 0 0 118 252C118 236 103 221 97 200Z"),
      line(gold, 3, "M82 243Q70 261 95 267"),
    ];
  },

  // The key to a cellar, struck in gold over the bottles.
  "1946-notorious": () => [
    sheet("#aa2535"),
    cut("#ed5542", "M0 7L240 82V300L0 254Z"),
    cut("#721d31", "M0 0H240V57L59 4L240 68V84L0 17ZM0 166L240 266V301L0 246Z"),
    cut("#231c2a", "M0 45H19V58H15V126C15 150 47 141 47 178V296H0ZM70 84H93V96H90V144C90 163 115 163 115 191V308H49V191C49 162 73 163 73 144V96H70ZM163 92H193V106H189V165C189 184 221 185 221 219V337H135V219C135 185 167 184 167 165V106H163ZM0 269L240 300V360H0Z"),
    cut("#b7393c", "M12 128Q14 145 38 157L28 155L33 195L23 204L21 158ZM60 199Q55 177 74 168L67 183V211ZM144 236V213Q145 194 168 185L156 203V240Z"),
    cut("#fa9871", "M0 56H15V62H0ZM73 97H90V100H73ZM167 106H189V113H167ZM1 212L46 217V251L1 246ZM151 247L215 254V277L151 272Z"),
    cut("#a32439", "M7 220L39 223V227L7 224ZM177 259L208 261V265L171 262Z"),
    group("rotate(29 120 180)",
      s("path", { fill: "#261a29", "fill-rule": "evenodd", d: "M104 124A50 50 0 1 1 139 124L139 254H165V276H155V268H150V280H138V304H111V143H101V130H104ZM121 54A23 23 0 1 0 121 100A23 23 0 1 0 121 54Z" }),
      s("path", { fill: "#f6b947", "fill-rule": "evenodd", d: "M111 113A47 47 0 1 1 129 113V124H138V136H129V237H162V268H151V255H144V268H129V286H111V136H102V124H111ZM120 43A24 24 0 1 0 120 91A24 24 0 1 0 120 43Z" }),
      cut("#fff2cb", "M78 75A43 43 0 0 1 154 42Q98 6 78 75ZM114 140H120V282H114ZM104 126H135V130H104ZM129 239H160V244H129Z"),
    ),
  ],

  // Each turn of the stairs gets steeper.
  "1958-vertigo": () => [
    sheet("#e85731"),
    cut("#973332", "M0 0H176L240 96V188L125 17L0 114ZM0 183L110 360H0ZM240 230V360H111Z"),
    cut("#162d31", "M0 80L192 0H240V205L190 345L0 312Z"),
    cut("#608b7a", "M0 91L189 21L224 245L47 299Z"),
    cut("#152933", "M13 107L176 40L210 239L54 283Z"),
    cut("#f7d49a", "M0 91L189 21L180 46L13 107ZM47 299L224 245L210 239L54 283Z"),
    cut("#f17c3d", "M27 109L160 66L197 230L64 269Z"),
    cut("#162d31", "M44 117L150 81L183 223L69 253Z"),
    cut("#65a08a", "M60 126L140 95L168 214L79 238Z"),
    cut("#152933", "M71 132L134 109L157 207L86 225Z"),
    cut("#f8d596", "M60 126L140 95L134 109L71 132ZM79 238L168 214L157 207L86 225Z"),
    cut("#e85731", "M81 138L129 120L145 202L92 214Z"),
    cut("#162d31", "M90 145L126 130L138 195L97 206Z"),
    cut("#9dc5a0", "M98 149L122 141L131 191L102 197Z"),
    cut("#14232c", "M106 156L119 151L124 186L106 189Z"),
    line("#1c252c", 4, "M4 73L19 94M34 58L48 84M63 47L75 72M94 33L104 61M125 20L130 49M158 8L160 40M80 285L84 296M111 273L114 287M143 264L146 275M173 254L178 266M203 246L206 258"),
    cut("#0d1922", "M0 360V207L45 236L48 211L61 219V247L102 272L132 360ZM114 360L146 252L174 234L169 217Q160 211 168 204L168 187L141 187V184L167 181L171 154L174 181L196 184V187H174V204Q181 209 175 215L183 230L224 214L240 216V360Z"),
    cut("#ec6637", "M146 252L183 230L160 264L131 360H114ZM0 207L103 271L90 272L0 220ZM193 300Q186 251 207 246Q223 247 222 290Z"),
    cut("#121a24", "M201 295V272L205 267V258H211V267L216 272V284L221 295Z"),
  ],

  // A low-flying plane and the road to the horizon.
  "1959-north-by-northwest": () => [
    sheet("#398390"),
    disc("#fae6b5", 153, 128, 84),
    cut("#95c3b7", "M0 57L98 65L0 69ZM240 37L135 42L199 44ZM0 173L131 190L0 188ZM0 214L57 209L240 199V265H0Z"),
    cut("#cb7d32", "M0 222L240 206V360H0Z"),
    cut("#efb547", "M0 224L156 219L0 293ZM240 217L173 219L240 288ZM0 330L147 236L106 360H0ZM240 330L178 236L228 360H240Z"),
    cut("#fff0c7", "M154 218L166 217L225 360H24Z"),
    cut("#354449", "M158 218L164 217L205 360H52Z"),
    cut("#fff0c7", "M157 231L154 246H157ZM152 255L145 276H149L154 255ZM138 300L121 360H135L144 300Z"),
    cut("#654238", "M0 226L46 218L0 232ZM0 249L95 223L0 259ZM240 249L191 220L240 239ZM0 315L132 233L0 326Z"),
    group("rotate(-22 117 132)",
      cut("#142938", "M-22 116L87 99L108 100L115 81H138L145 100L265 108V124L145 135L134 160H112L100 134L-22 131ZM59 162L108 146L149 147L184 155L182 160L140 164H109L62 169Z"),
      cut("#e6532b", "M-15 120L105 107V118L-15 126ZM139 109L255 113V120L139 122ZM104 101H149L154 126L135 155H114L95 125Z"),
      cut("#9bc1bb", "M116 88H124V99H111ZM128 88H135L140 99H128Z"),
      line("#142938", 4, "M101 164L38 125M151 162L211 121M118 147L98 175M129 147L146 175"),
      cut("#142938", "M92 171H102V185H92ZM141 171H151V185H141Z"),
      disc("#152534", 124, 124, 22),
      s("circle", { cx: 124, cy: 124, r: 38, fill: "none", stroke: "#f6ce83", "stroke-width": 2, "stroke-dasharray": "79 41" }),
      cut("#f7d690", "M117 128L99 70L109 79L131 120L148 178L138 166Z"),
      disc("#e6532b", 124, 124, 8),
    ),
    cut("#192c39", "M0 324L62 302L101 292L120 277L131 277L137 283L240 251V264L133 306L133 315L93 325L101 316L0 354Z"),
  ],

  // A motel in the rain.
  "1960-psycho": () => [
    sheet("#40546b"),
    cut("#89a3af", "M0 0H240V76L32 179L143 105L0 149Z"),
    cut("#d8dfd7", "M0 0H240V15L104 61L139 40L0 94Z"),
    disc("#f7eccc", 92, 115, 69),
    cut("#141d2a", "M0 221L41 198L77 189L157 194L240 242V360H0ZM42 196V126L32 120L47 103L58 60L103 71V53L117 58V74L160 85L169 122L181 133L174 136V211Z"),
    cut("#607a8a", "M47 122L77 105L163 126V207L77 193L47 196ZM48 108L60 66L72 69L73 98ZM82 73L156 89L161 111Z"),
    cut("#111924", "M64 201V101L53 104L82 57L116 116L104 111V202ZM113 128L134 105L161 138ZM35 150L74 140L184 157L174 169L77 161L35 164ZM39 164H45V200H39ZM118 158H124V200H118ZM164 164H171V207H164Z"),
    cut("#182131", "M51 126L59 122V142L51 144ZM114 134L126 136V147L114 146ZM142 137L154 139V151L142 149ZM134 173H149V199H134ZM51 169H60V188H51Z"),
    cut("#f4c657", "M73 111Q82 98 92 111V137H73ZM82 80L88 92H76ZM73 176H91V195H73Z"),
    cut("#1a222e", "M81 104H84V141H81ZM70 118H98V121H70ZM80 174H84V195H80ZM69 181H94V184H69Z"),
    cut("#0b151f", "M240 14L216 50L206 39L205 0H199L198 59L219 87L210 128L176 81L183 55L171 78L145 43L171 93L207 149L197 216L151 234L240 256V190L223 169L240 140V121L220 152L228 74L240 43Z"),
    cut("#748797", "M49 197L87 194L163 213L67 214L148 236L0 302V265L95 234L24 213L108 209Z"),
    cut("#dcded3", "M53 197L87 194L163 213L124 211ZM43 215L74 215L151 236L120 237ZM116 242L0 286V295L137 239Z"),
    cut("#a63632", "M240 230L0 335V349L240 244ZM240 251L0 359V360H37L240 258Z"),
  ],

  // A gathering flock.
  "1963-the-birds": () => [
    sheet("#e8ce92"),
    disc("#db573a", 145, 117, 85),
    cut("#fff2c9", "M0 76L110 89L0 87ZM240 117L102 137L240 129ZM0 194L125 180L240 165V216H0Z"),
    cut("#568481", "M0 210L240 171V304H0Z"),
    cut("#245056", "M0 200L53 171L92 199L32 210L53 214L0 233ZM240 191L153 226H240ZM0 251L124 225L240 210V360H0Z"),
    cut("#f9e8bd", "M79 266V212L115 178L193 195V240ZM102 196V163H126V194Z"),
    cut("#af4831", "M115 178L148 207V252L193 241V195ZM114 162H126V185H114Z"),
    cut("#132830", "M69 215L114 174L182 172L207 198L149 211L113 184ZM96 165L114 143L131 164ZM106 175V168Q109 164 112 168V175ZM96 257V229L115 225V253ZM124 217L134 215V230L124 232ZM84 222L91 221V235L84 237ZM156 216L164 214V229L156 230ZM170 213L179 211V225L170 227Z"),
    cut("#111e29", "M0 250L75 258L175 243L240 262V360H0Z"),
    cut("#bf623c", "M94 252L112 250L73 278L190 360H81L51 279Z"),
    line("#15202b", 3, "M-8 43Q98 119 250 77M-8 62Q120 141 254 97"),
    cut("#101e28", "M35 67L27 41Q40 31 42 45L56 53Q65 52 67 62L73 66L65 66L59 77L44 73L29 90ZM83 85L75 63L86 67L93 57Q106 54 106 69L110 82L126 99L104 89L93 90ZM150 93L141 74L130 73L141 68Q150 56 155 70L167 77L183 67L167 92ZM196 90L198 68L190 61L198 60Q206 45 214 60L221 80L231 90Z"),
    cut("#101e28", "M0 92L23 101L36 118L61 150L99 143L114 135Q121 121 137 120L151 110L187 108L168 118L220 120L185 133L239 138L195 146L231 156L151 145L111 169Q87 186 66 177L41 194L47 174L12 166L0 178V145L41 151L11 132L29 133L0 117Z"),
    cut("#f0c37a", "M76 163L103 150L93 162Z"),
    cut("#0e1921", "M240 214L223 218L208 261L136 304L97 288L120 314L109 335L78 360H240ZM0 233L24 217L38 218L59 211L39 227L28 249L22 285L0 299Z"),
    disc("#ffcf7d", 28, 224, 3),
  ],

  // An envelope in the window of a Budapest shop.
  "1940-the-shop-around-the-corner": () => [
    sheet("#204345"),
    cut("#a3c4a8", "M7 77H233V280H7Z"),
    cut("#d3e0bc", "M7 77H233V117L7 233ZM101 226 233 151V170Z"),
    cut("#173435", "M0 0H240V51H0ZM0 90H240V105H0ZM0 197H240V205H0ZM48 104H56V265H48ZM191 104H199V265H191ZM119 104H126V265H119Z"),
    cut("#477364", "M0 0H240V37H0ZM13 289H227V347H13Z"),
    cut("#fee09c", "M0 38H240V91H0Z"),
    cut("#be3b28", "M12 38H36L30 91H0ZM60 38H84L90 91H60ZM108 38H132L150 91H120ZM156 38H180L210 91H180ZM204 38H228L240 64V91Z"),
    line("#efb560", 3, "M0 36H240M0 83H240M17 295H223V342H17Z"),
    cut("#f4c36d", "M0 252H240V267H0Z"),
    cut("#fff1c7", "M0 244H240V253H0Z"),
    line("#163c3a", 3, "M72 105V135M169 105V135"),
    cut("#99422a", "M53 145Q72 109 92 145ZM149 145Q169 109 188 145Z"),
    disc("#fff6c0", 72, 149, 7),
    disc("#fff6c0", 169, 149, 7),
    group("rotate(-13 122 234)",
      cut("#173435", "M42 190H209V302H42Z"),
      cut("#eac07d", "M36 183H203V293H36Z"),
      cut("#ffdda0", "M36 293 121 219 203 293Z"),
      cut("#c58847", "M36 183 124 264 203 183Z"),
      cut("#fff1c9", "M36 183 121 253 203 183Z"),
      cut("#c43a27", "M120 214C96 193 83 225 120 242C155 222 144 194 120 214Z"),
    ),
    line("#fad48d", 3, "M30 12V27M23 20H37M119 6V32M106 19H132M111 11L127 27M111 27L127 11M210 12V27M203 20H217"),
  ],

  // A red trolley with its wires stretched across a golden sky.
  "1944-meet-me-in-st-louis": () => {
    const red = "#c13428", plum = "#452632", orange = "#ed7a36", gold = "#ffc05d";
    return [
      sheet(gold), disc(paper, 162, 96, 74),
      cut(orange, "M0 67L17 50L49 89V195H185V120L214 83L240 111V360H0Z"),
      line(plum, 4, "M0 38L240 18M63 32L120 100M0 50L240 124"),
      cut(plum, "M0 210H240V230H0ZM0 265H240V360H0Z"),
      line(gold, 4, "M94 267L40 360M146 267L200 360"),
      line(orange, 4, "M104 267L73 360M136 267L167 360"),
      box(plum, 42, 96, 156, 175, 18), box(plum, 28, 95, 184, 20, 8),
      box(plum, 61, 73, 118, 30, 7), box(paper, 67, 79, 106, 17),
      box(red, 50, 112, 140, 143, 8),
      draw(3, i => group("translate(" + (59 + 42 * i) + " 122)",
        box(plum, 0, 0, 38, 60, 6), cut(gold, "M5 6H33V17H5ZM5 22H33V30L5 54Z"),
      )),
      line(gold, 3, "M50 190H190M50 239H190M49 246H190M32 106H207"),
      disc(plum, 120, 217, 26), disc(gold, 120, 217, 20), disc(paper, 120, 217, 16),
      pair(() => [
        line(plum, 4, "M44 143H32V260H54"), line(paper, 3, "M23 224H31V164H23"),
        disc(gold, 72, 215, 7), cut(gold, spark(19, 125, 16)),
      ]),
      line(paper, 3, "M53 262H187"),
    ];
  },

  // A bell for the tree.
  "1946-it-s-a-wonderful-life": () => [
    sheet("#112d42"),
    disc("#54938f", 119, 190, 104),
    cut("#315e66", "M0 265 43 232 57 241 151 186 167 200 214 180 240 201V360H0Z"),
    cut("#102c3f", "M0 227 18 209 35 227V245H52V218H62V202L78 213 87 231H122V223H155V233H182V190H187L194 153 200 190H208V217L228 209 240 216V290H0Z"),
    cut("#f5bd5e", "M10 230H23V240H10ZM69 219H79V230H69ZM189 193H198V211H189ZM198 226H209V236H198ZM223 218H234V232H223Z"),
    cut("#407d85", "M0 280H240V360H0Z"),
    cut("#a8cbba", "M21 323H85L58 328 94 333 31 338ZM112 352 192 340 225 343ZM142 309H196L167 312Z"),
    cut("#10283c", "M0 259H240V316H213C206 253 48 251 31 316H0Z"),
    line("#e9e8c9", 3, "M0 259H240M0 246H240M10 246V259M34 246V259M58 246V259M82 246V259M106 246V259M130 246V259M154 246V259M178 246V259M202 246V259M226 246V259"),
    cut("#a92d28", "M108 0H131V72H108Z"),
    group("rotate(-14 120 134)",
      s("circle", { cx: 120, cy: 77, r: 15, stroke: "#f6c655", "stroke-width": 9, fill: "none" }),
      cut("#f5bf4e", "M45 182C89 149 49 84 120 84C192 84 155 143 194 182L194 190H45Z"),
      cut("#fff2ad", "M58 175C96 146 60 95 120 90C90 111 113 145 86 175Z"),
      cut("#c37932", "M141 91Q166 101 168 137L181 174H156Q161 116 141 91Z"),
      oval("#ffde85", 120, 188, 75, 21),
      oval("#924125", 120, 188, 66, 14),
      disc("#f8be47", 120, 198, 14),
      cut("#d4422d", "M119 67Q43 17 68 84L114 75 83 112 97 110 103 123 121 76 152 112 158 96 176 95 129 71 175 75Q190 11 119 67Z"),
      disc("#8f2526", 120, 69, 11),
    ),
    cut("#fff1bf", "M34 38 38 52 54 56 38 60 34 75 30 60 16 56 30 52ZM196 24 199 35 212 38 199 41 196 53 193 41 181 38 193 35ZM40 126 43 137 55 140 43 143 40 154 37 143 26 140 37 137Z"),
  ],

  // Post for the department store.
  "1947-miracle-on-34th-street": () => [
    sheet("#80b5b1"),
    disc("#ffeab1", 105, 118, 88),
    cut("#48868b", "M0 103H16V91H42V104H55V147H80V103H98V115H111V135H136V100H155V79H168V149H219V111H240V302H0Z"),
    cut("#17394c", "M0 171H22V125H29V112H43V126H57V183H140V135H159V76H168V60H174V44H179V12H183V44H188V60H195V75H202V185H214V153H240V360H0Z"),
    line("#efb76a", 3, "M165 82V150M172 66V150M180 48V150M188 67V149M195 80V141M31 133V164M43 133V164M223 160V200"),
    disc("#ffffda", 22, 36, 4),
    disc("#ffffda", 90, 13, 3),
    disc("#ffffda", 51, 78, 3),
    disc("#ffffda", 145, 60, 5),
    disc("#ffffda", 114, 92, 3),
    disc("#ffffda", 12, 135, 5),
    disc("#ffffda", 216, 40, 3),
    disc("#ffffda", 229, 90, 5),
    disc("#ffffda", 207, 135, 3),
    disc("#ffffda", 78, 123, 5),
    disc("#ffffda", 45, 182, 3),
    group("rotate(14 123 216)",
      cut("#fff1cf", "M34 149H212V268H34Z"),
      line("#bf3726", 7, "M34 150H212M34 267H212", "14 12"),
      cut("#427169", "M166 167H200V208H166Z"),
      cut("#ffdf87", "M183 171 187 182 198 183 190 190 193 201 183 195 173 201 176 190 168 183 179 182Z"),
      s("circle", { cx: 168, cy: 198, r: 20, stroke: "#17394c", "stroke-width": 2, fill: "none" }),
      line("#17394c", 3, "M64 210H127M64 224H148M64 238H131M114 184Q126 190 139 184T162 186M114 190Q126 196 139 190T162 192"),
    ),
    cut("#882632", "M0 222Q41 228 56 266L90 279Q110 308 49 327H0ZM240 257Q191 235 164 258Q141 286 188 310L240 315Z"),
    cut("#d33824", "M0 292Q30 261 75 266Q107 266 128 293Q109 327 89 312L99 360H0ZM240 282Q184 274 172 310L157 360H240Z"),
    cut("#fff1ce", "M7 360Q-4 339 14 332Q10 311 33 314Q46 291 62 310Q83 289 95 314Q118 301 123 322L133 360ZM136 360Q134 329 158 323Q157 299 185 304Q203 287 216 303Q231 288 240 306V360Z"),
  ],

  // Two gloves left on a counter. The tracks of a toy railway bend past them.
  "2015-carol": () => {
    const jade = "#437973", dark = "#183d42", russet = "#8e2530", red = "#cc3e33";
    const glove = (fill, edge) => [
      cut(fill, "M-30 91L-23 40Q-42 20 -38 -21L-32 -70Q-24 -79 -19 -68L-20 -19L-15 -92Q-5 -106 0 -91L-1 -26L5 -102Q15 -114 19 -99L17 -20L25 -84Q36 -95 39 -79L34 -7L52 -31Q68 -35 62 -17L49 13Q42 29 27 42L32 91Z"),
      line(edge, 2.5, "M-28 76H30M-27 82H30M-23 -12L-15 30M-5 -15L-4 34M16 -12L8 30"),
      disc(edge, 0, 63, 4),
    ];
    return [
      sheet(jade),
      cut("#7cb29a", "M0 84L240 16V45L0 138ZM0 149L240 60V65L0 165ZM0 271L240 158V214L0 301Z"),
      line(paper, 2, repeat(40, i => "M" + (i * 83 % 232 + 7) + " " + (i * 53 % 340 + 5) + "l-3 8")),
      line(dark, 32, "M-30 252C155 456 328 175 166 -26", "6 10"),
      line(paper, 4, "M-26 242C149 443 319 174 155 -25M-35 262C161 470 337 174 177 -27"),
      group("translate(137 137) rotate(26)", glove(dark, jade)),
      group("translate(86 193) rotate(-22)", glove(russet, "#df6751")),
      group("translate(94 188) rotate(-22)", glove(red, "#fdc692")),
      cut(paper, spark(189, 47, 9) + spark(42, 246, 13) + spark(172, 254, 7)),
    ];
  },

  // Winter break. Three lights in the dormitory above the snow.
  "2023-the-holdovers": () => {
    const blue = "#44546a", dark = "#182d43", brick = "#9c4032", orange = "#fdb44e", snow = "#ffefca";
    const tree = (x, y, scale) => group("translate(" + x + " " + y + ") scale(" + scale + ")",
      cut(dark, "M0 -148L-19 -86H-10L-31 -42H-19L-41 0H41L22 -42H31L11 -86H19Z"),
      cut(snow, "M0 -148L-15 -101L-3 -115L8 -111ZM-11 -84L-29 -47L-14 -58L-6 -58Z"),
    );
    return [
      sheet(blue), disc(orange, 75, 80, 47),
      cut(snow, repeat(50, i => "M" + (i * 97 % 226 + 7) + " " + (i * 41 % 115 + 7) + "h3v3h-3Z")),
      cut(dark, "M14 119H27V90H42V119H91L120 95L148 119H198V85H214V119H229L240 169H0Z"),
      box(brick, 0, 165, 240, 106), box(snow, 0, 160, 240, 7),
      cut(snow, "M75 158L120 124L165 158ZM20 87H47V93H20ZM195 82H218V88H195Z"),
      disc(dark, 120, 144, 9),
      draw(14, i => group("translate(" + (13 + i % 7 * 32) + " " + (180 + 40 * Math.floor(i / 7)) + ")",
        box(dark, 0, 0, 20, 30), [2, 3, 11].includes(i) ? box(orange, 0, 0, 20, 30) : null,
        line(brick, 2, "M10 0V30M0 13H20"), line(snow, 4, "M-2 30H22"),
      )),
      cut(snow, "M0 249L240 268V360H0Z"),
      cut(blue, "M86 360L121 259L96 360ZM114 360L131 258L122 360Z"),
      tree(23, 282, 1.24), tree(194, 345, .9), tree(233, 285, 1.33),
    ];
  },
};
