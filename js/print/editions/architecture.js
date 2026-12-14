import { s } from "../../ui/dom.js";

// Four buildings, one of them afloat. Coordinates are in the 240 × 360 print plate.
const cut = (fill, d) => s("path", { fill, d });
const rule = (stroke, width, d) => s("path", { d, fill: "none", stroke, "stroke-width": width });
const circle = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
const field = (fill) => s("rect", { fill, width: 240, height: 360 });
const row = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const paired = (draw) => [draw(), s("g", { transform: "translate(240 0) scale(-1 1)" }, draw())];

// Casablanca. The last light on the medina, the twin propellers still turning.
export function casablanca() {
  const ochre = "#efb857", stock = "#ffedb1", sunset = "#d64a2d", clay = "#ac3b31", jade = "#215566", ink = "#10273b";
  const tower = (x, y, scale) => s("g", { transform: `translate(${x} ${y}) scale(${scale})` },
    cut(ink, "M-12 129V33H-15V28H-12V21H-8V23H-5V13H-7V11H-5Q-5 6 0 5Q5 6 5 11H7V13H5V23H8V21H12V28H15V33H12V129Z"),
    rule(ink, 1.4, "M0 8V-8"), circle(ink, 0, 1, 2.4), circle(ink, 0, -4, 1.5),
    rule(ochre, 1, "M-14 29H14M-12 33H12M-11 57H11M-11 60H11M-11 88H11M-10 37V54M-10 63V85"),
    cut(ochre, "M-2 20V15H2V20ZM-5 53V45Q-6 41 0 38Q6 41 5 45V53Z" +
      row(3, i => `M${-7 + i * 6} 80v-10l2 -4 2 4v10Z`)),
    rule(ink, 1.2, "M0 54V45M-6 49H5"),
  );
  return [
    field(ochre),
    circle(sunset, 140, 125, 91),
    cut(stock, "M0 48H22L25 45H48L50 48H87L78 50H0ZM169 39H240V42H186ZM0 115H52L39 117H0ZM172 168L184 165H206L211 162H234V168Z"),
    rule(stock, 1.3, "M11 56H46M193 47H240M105 184H217M164 189H240M62 170H103M0 120H20"),
    s("g", { transform: "translate(124 110) rotate(-23)" },
      // Wings, stabilisers and the round nose are a single ink silhouette.
      cut(ink, "M-94 0Q-91 -3 -83 -4L-92 -26Q-93 -30 -84 -29L-65 -5L-9 -9L-31 -66Q-33 -74 -22 -72L23 -21Q28 -14 32 -10L74 -9Q91 -8 96 -2Q98 1 95 4Q88 10 73 10L32 10Q27 14 23 21L-22 72Q-33 74 -31 66L-9 9L-65 5L-84 29Q-93 30 -92 26L-83 4Q-91 3 -94 0Z"),
      cut(ink, row(2, i => `M-9 ${i ? 28 : -28}q9 -7 33 -6q10 0 11 6q-1 6 -11 6q-24 1 -33 -6Z`)),
      rule(ink, 1.6, "M33 -28H43M33 28H43M40 -44V-12M40 12V44"),
      rule(stock, 1.2, "M-78 -2L-19 -6M0 -7H71M-23 -66L12 -25M-27 66L-7 17M7 -32H27M7 24H27"),
      cut(ochre, "M77 -6L86 -4L89 -1H78ZM78 1H89L87 4L77 6Z" + row(7, i => `M${5 + i * 8} -2h4v3h-4Z`)),
      rule(sunset, 2, "M-86 -19H-77M-86 19H-77"),
    ),
    cut(clay, "M0 232L64 214L97 220L140 201L211 195L240 203V360H0Z"),
    cut(ochre, "M0 245V211H17V217H42V234H58V227H91V237H99V220H130V214H139V226H154V211H175V217H208V208H240V253H0Z"),
    cut(jade, "M0 284V239H9V225H30V233H45V241H74V235H102V248H119V229H143V243H159V232H183V222H200V232H211V214H240V360H0Z"),
    s("g", { opacity: .86 }, tower(180, 200, .57)),
    tower(48, 185, 1.12),
    cut(ink, "M0 298V246H14V261H24V253H42V273H65V263H75V256H80Q80 234 106 229V222H109V229Q135 234 135 256H139V268H153V260H181V274H197V258H217V249H240V360H0Z"),
    rule(ochre, 1.6, "M79 258H135M82 262H126M86 245Q92 236 102 235M11 279H26M163 263H175"),
    cut(ochre, row(5, i => `M${80 + 12 * i} 285v-10q0 -4 3 -6q3 2 3 6v10Z`) +
      "M15 250h3v5h-3ZM27 264h4v6h-4ZM212 271h5v6h-5ZM220 271h5v6h-5ZM15 301h4v7h-4ZM25 301h4v7h-4Z"),
    // Palm leaves and a band of illuminated horseshoe arches.
    cut(ink, "M197 276Q208 249 206 206L209 204Q215 242 205 277ZM208 207Q190 198 178 216Q186 199 199 201Q181 194 174 199Q186 187 203 199Q198 185 184 182Q203 182 207 198Q204 177 212 175Q207 186 211 199Q220 181 234 188Q222 189 214 200Q232 191 240 205Q224 197 214 206Q225 205 227 220Q220 209 210 207Q192 211 195 227Q187 213 205 205Z"),
    cut(jade, "M42 360V314H64V296H163V302H178V292H193V312H229V360Z"),
    cut(ink, "M24 360V326H55V307H182V316H208V300H240V360Z"),
    rule(ochre, 1.5, "M52 306H181M61 311H173M193 323H215"),
    cut(ochre, row(5, i => `M${64 + 23 * i} 344v-8q-5 -10 7 -17q12 7 7 17v8Z`)),
    cut(clay, row(5, i => `M${69 + 23 * i} 345v-12l4 -5 4 5v12Z`)),
  ];
}

// The Grand Budapest Hotel. Two identical wings, a little clock and the last car up the slope.
export function grandBudapest() {
  const snow = "#fff2d9", rose = "#f095a4", wine = "#a13257", glass = "#39748b", ink = "#293654", sky = "#a7d5d8";
  const spruce = (x, y, h) => s("g", { transform: `translate(${x} ${y}) scale(${h / 60})` },
    cut(ink, "M-2 0V-8H-15L-7 -23H-12L-5 -38H-9L0 -60L9 -38H5L12 -23H7L15 -8H2V0Z"),
    cut(snow, "M-8 -39L0 -60L2 -52ZM-11 -24L-4 -38L0 -40ZM-14 -9L-6 -23H-2Z"),
  );
  const shutters = (x, y, cols, rows, stride) => {
    const grid = (d) => row(rows, j => row(cols, i => `M${x + stride * i} ${y + j * 19}${d}`));
    return [
      cut(snow, grid("h8v12h-8Z")),
      cut(wine, grid("m1 1h6v9h-6Z")),
      rule(rose, 1, grid("m1 4h6m-3 0v7")),
      cut(ink, grid("m-1 11h10v1h-10Z")),
    ];
  };
  return [
    field(sky),
    cut(snow, "M0 121L27 55L36 60L56 32L85 90L94 85L118 118L154 55L165 70L192 23L215 77L222 68L240 111V220H0Z"),
    cut(glass, "M0 121L27 55L18 101L56 32L45 86L53 78L49 102L82 94L94 85L90 105L118 118L154 55L143 99L165 70L163 92L192 23L179 82L191 72L187 99L205 75L215 98L222 68L217 112L240 98V204H0Z"),
    cut(ink, "M0 96L33 136L50 119L112 154L186 121L201 137L240 80V207H0Z"),
    rule(snow, 2, "M0 31H35M21 24H48M102 40H154M128 46H143M208 39H240"),
    cut(snow, "M0 142L54 173L161 191L240 133V360H0Z"),
    paired(() => [
      spruce(12, 219, 74), spruce(27, 216, 111),
      // Mansard roofs, corner pavilions and the little finials.
      cut(wine, "M23 210V137L34 115H44L55 137H97V234H23Z"),
      cut(rose, "M23 137H103V231H23ZM43 120H94V139H43Z"),
      cut(wine, "M45 119L55 103H94V120Z"),
      cut(ink, "M22 136L30 113H42L51 136ZM31 111L36 100L41 111ZM49 111L53 102H97V111Z"),
      rule(snow, 2, "M22 136H90M28 113H44M48 120H86M51 101H99"),
      rule(wine, 1.8, "M36 105V91"),
      circle(wine, 36, 92, 2.2),
      cut(snow, "M31 131V124Q36 116 41 124V131ZM24 138H27V212H24ZM46 138H49V212H46ZM75 137H78V212H75Z"),
      cut(wine, "M33 130V125Q36 120 39 125V130ZM48 187H84V193H48Z"),
      shutters(29, 143, 2, 3, 9), shutters(53, 143, 2, 3, 12), shutters(53, 123, 3, 1, 11),
      cut(wine, "M22 195H88V201H22ZM23 214H83V233H23Z"),
      rule(snow, 2, "M21 195H84M22 201H84M22 213H84"),
      cut(ink, row(4, i => `M${27 + i * 14} 230v-19a5 5 0 0 1 10 0v19Z`)),
      cut(rose, row(4, i => `M${29 + i * 14} 230v-15h2v15Z`)),
      // The recessed centre and its two tall lanterns.
      cut(wine, "M78 230V122H94V102H121V230Z"),
      cut(rose, "M81 230V116H104V230ZM104 108H121V230H104Z"),
      cut(ink, "M79 119L83 99H103L106 119ZM84 98V87Q84 79 93 71Q102 79 102 87V98Z"),
      rule(wine, 1.6, "M93 76V59"),
      cut(wine, "M93 59L79 63L93 67Z"),
      rule(snow, 2, "M78 119H106M81 99H104M83 90H102M79 184H120"),
      shutters(84, 126, 2, 3, 10),
      rule(snow, 2, "M81 122V188M104 122V188M79 188H122M76 195H106"),
      cut(wine, "M85 230V205Q93 191 101 205V230ZM79 189H105V195H79Z"),
      cut(ink, "M88 230V206Q93 198 98 206V230Z"),
      spruce(27, 236, 46), spruce(12, 241, 61), spruce(53, 239, 32),
    ]),
    // Clock, cupola, French windows and the scalloped awning.
    cut(wine, "M102 116V94Q120 62 138 94V116Z"),
    cut(rose, "M103 132V104L120 92L137 104V132Z"),
    rule(snow, 2, "M102 104L120 91L138 104M104 126H136M105 174H135"),
    circle(snow, 120, 111, 10), circle(ink, 120, 111, 7.5),
    rule(snow, 1.4, "M120 105V111L125 113"),
    shutters(109, 131, 2, 2, 14),
    cut(wine, "M102 230V193Q120 179 138 193V230Z"),
    cut(snow, "M108 230V204Q120 187 132 204V230Z"),
    cut(ink, "M111 230V205Q120 193 129 205V230Z"),
    rule(rose, 1.4, "M120 229V201M111 210H130"),
    cut(wine, "M97 210L105 197H135L143 210V215H97Z"),
    cut(snow, row(5, i => `M${106 + i * 6} 197h2l${i * 1.5 - 1} 15h-5Z`)),
    cut(snow, "M0 232L120 228L240 232V360H0Z"),
    cut(glass, "M-5 244L103 234H135L226 242L240 240V360H0Z"),
    cut(ink, "M0 234L71 254L97 259L125 294L177 267L240 233V360H0Z"),
    cut(snow, "M0 263L54 281L85 309L133 317L240 267V360H0Z"),
    spruce(8, 316, 82), spruce(228, 313, 78), spruce(194, 296, 44), spruce(49, 335, 64),
    // Funicular and the viaduct it climbs.
    cut(ink, "M-12 359L136 236H155L-3 372Z"),
    cut(ink, "M0 360L139 243V360H129V284Q129 272 118 280Q104 291 104 307V360H92V309Q92 301 78 313Q63 325 63 344V360H50V344Q50 332 38 342L16 360Z"),
    rule(snow, 2, "M-5 358L138 240"),
    cut(wine, "M62 284L104 249V269L62 304Z"),
    cut(rose, "M48 282L62 284V304L48 302Z"),
    cut(ink, "M46 282L88 246L107 248L62 286ZM51 285L59 286V294L51 293Z"),
    cut(snow, "M65 286L74 278V287L65 295ZM78 275L87 267V276L78 284ZM91 264L100 256V265L91 273Z"),
    rule(snow, 1.6, "M60 283L103 247"),
    cut(ink, "M81 360Q155 311 240 293V360Z"),
    spruce(166, 343, 41), spruce(208, 338, 61), spruce(230, 331, 46),
  ];
}

// Parasite. A garden above the pavement, a high window below it. One stair cuts between the two.
export function parasite() {
  const sky = "#f6e9b9", lawn = "#a1c483", pine = "#2a6560", cellar = "#102b34", red = "#e65c42";
  return [
    field(sky),
    circle(lawn, 39, 93, 57), circle(lawn, 213, 118, 56),
    cut(pine, "M0 116Q21 85 41 119V183H0ZM140 134Q183 82 217 124Q225 97 240 104V185H140Z"),
    // Cantilevered upper storey, slatted shutters and picture windows.
    cut(cellar, "M35 93H240V166H35ZM81 43H240V95H81Z"),
    cut(pine, "M97 53H223V90H97ZM42 106H208V157H42Z"),
    cut(lawn, "M45 107H87L53 154H45ZM73 154L105 107H154L122 154ZM112 55H179L145 87H104Z"),
    cut(sky, "M87 51H99V94H87ZM195 48H230V96H195ZM30 95H207V103H30ZM47 106H52V161H47ZM178 106H191V159H178Z"),
    rule(cellar, 2, "M83 103V156M119 103V156M154 103V156M128 51V90M161 51V90M194 51V90"),
    cut(pine, row(9, i => `M${196 + 4 * i} 50h2v43h-2Z`)),
    cut(red, "M201 117H222V158H201Z"),
    cut(cellar, "M190 97H240V107H190Z"),
    cut(lawn, "M0 157H240V360H0Z"),
    cut(pine, "M0 157H208L97 166H0ZM37 70Q73 83 47 111Q43 125 16 116Q-8 89 14 75Q17 48 37 70Z"),
    rule(cellar, 3, "M29 163V92M29 121L15 101M30 108L44 85"),
    cut(pine, "M0 166L240 168V360H0Z"),
    cut(lawn, "M0 166H197L32 295H0Z"),
    cut(cellar, "M0 296H25L195 166H240V360H0Z"),
    cut(red, row(10, i => `M${22 + i * 16} ${277 - i * 12}h44v11h-44Z`)),
    cut(sky, row(10, i => `M${22 + i * 16} ${277 - i * 12}l6 -5h44l-6 5Z`)),
    rule(cellar, 2, "M22 277V246L167 137V169M70 241V210M118 205V173"),
    rule(pine, 4, "M0 298H71V282H86V270H102V258H118V246H134V234H150V222H166V210H182V198H198V186H240"),
    // The basement. A barred window, hanging laundry and one peach on the sill.
    cut(pine, "M103 277L229 230V307L109 360H0Z"),
    cut(lawn, "M142 249H223V282H142Z"),
    cut(sky, "M173 249H223L174 282H144Z"),
    rule(cellar, 3, "M161 245V283M183 245V283M204 245V283M139 264H228M136 283H226"),
    rule(pine, 5, "M199 188V215H232V360M194 205H204M227 234H237M227 296H237"),
    rule(cellar, 1.5, "M130 250Q180 279 240 254"),
    cut(cellar, "M143 256L153 257Q155 264 161 260L170 264L171 277L165 276L163 295L137 290L140 272H133ZM181 263H194V285H181ZM200 261H206V280H200Z"),
    cut(cellar, "M130 360V333H235V360ZM177 316H222V335H177Z"),
    circle(red, 197, 305, 11), circle(red, 205, 305, 11),
    cut(lawn, "M201 296Q200 287 188 287Q192 296 201 296Z"),
    rule(lawn, 1.5, "M200 299L204 291M173 317H225"),
  ];
}

// Titanic. Four diminishing funnels in moonlight, a second mountain just under the sea.
export function titanic() {
  const night = "#1a3855", hull = "#0d2036", amber = "#f1a841", stock = "#ffedc7", ice = "#85c4ce", sea = "#317d95";
  return [
    field(night),
    circle(stock, 67, 108, 65),
    cut(stock, "M188 24L190 34L201 36L190 38L188 49L186 38L175 36L186 34ZM37 19L39 25L45 27L39 29L37 36L35 29L29 27L35 25Z"),
    cut(ice, "M92 32h2v2h-2ZM151 52h3v3h-3ZM207 82h3v3h-3ZM218 22h2v2h-2ZM16 52h2v2h-2ZM127 22h3v3h-3ZM222 113h2v2h-2Z"),
    // Trailing smoke.
    cut(sea, "M0 85Q37 56 89 80Q104 79 131 103L121 109Q95 91 72 98Q35 81 0 102ZM0 118Q31 92 72 119L87 132Q60 118 40 123Q22 113 0 132Z"),
    cut(ice, "M0 210L40 201L77 214L148 207L240 185V360H0Z"),
    cut(sea, "M0 223H240V360H0Z"),
    // The promenade rises towards the bow.
    cut(hull, "M4 219L12 184L145 119V97L166 89L181 158L224 148L237 154L201 242H53Z"),
    cut(amber, "M24 187L21 163L31 157L35 182ZM49 174L43 145L56 138L63 169ZM83 157L73 122L90 114L101 149ZM124 139L109 94L131 84L147 126Z"),
    cut(hull, "M20 158L31 152L33 162L22 168ZM42 140L55 133L58 143L44 150ZM71 117L89 108L93 120L75 128ZM106 89L129 78L134 92L111 103Z"),
    cut(stock, "M11 187L142 124V115L173 101L182 136L21 203ZM43 176L143 127V122L43 170Z"),
    cut(hull, "M16 190L174 113L175 121L19 194ZM24 197L176 128L179 131L25 200Z"),
    rule(hull, 2.2, "M154 107L131 28M0 219L150 141"),
    rule(stock, .9, "M131 28L220 154M131 28L98 118M131 28L37 156M135 48L177 112M131 28L152 105M17 199L180 133"),
    rule(ice, 1.5, "M24 160L39 184M49 142L69 169M81 118L105 150M119 96L147 131"),
    cut(hull, "M0 204L224 119L236 125L193 250L28 250Z"),
    cut(night, "M0 204L224 119Q201 202 188 238L29 248Z"),
    cut(hull, "M0 211L183 154L214 146L184 242H29Z"),
    rule(amber, 2, "M0 205L225 120L236 126M8 219L183 168M18 243L190 230"),
    cut(amber, row(18, i => `M${19 + 9 * i} ${222 - i * 2.4}l4 -1v4l-4 1Z`) +
      row(11, i => `M${72 + 10 * i} ${219 - i * 1.75}l5 -1v5l-5 1Z`)),
    circle(hull, 202, 144, 6),
    cut(stock, "M0 235L113 248L175 232L198 218L208 208L204 222L218 219L202 237L178 246H240V254H0Z"),
    cut(night, "M0 244L74 250L135 245L218 251L240 245V360H0Z"),
    rule(ice, 1.5, "M0 249H54M36 260H128M0 267H85M45 282H115M25 296H62M80 324H124M0 338H74"),
    rule(amber, 2, "M0 256H28M18 271H73M27 276H65M38 288H83M36 305H61M22 314H45M25 344H80"),
    // Faceted ice. White above the waterline, blue-green below.
    cut(stock, "M79 266L117 241L139 247L164 230L184 233L209 193L228 207L240 202V266Z"),
    cut(ice, "M79 266L117 241L113 260L164 230L158 250L184 233L209 193L203 244L228 207L240 202V266Z"),
    cut(sea, "M79 266H240V360H186L154 344L131 308L100 294Z"),
    cut(ice, "M80 266H145L109 281L140 298L116 292ZM153 266H195L174 301L187 342Z"),
    cut(night, "M162 325L123 276L148 281ZM240 270L194 327L225 311L240 347Z"),
    rule(stock, 2, "M65 266H240M124 255L152 240M173 251L196 223"),
    rule(sea, 2, "M88 263H121M134 259H164M176 264H240M196 259H224"),
  ];
}
