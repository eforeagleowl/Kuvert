// Twelve tiny prints, one for each month with a dated viewing, in any year.
// The album is derived from the list, so restoring, correcting a date and undo all work alike.
import { $, h, s } from "./dom.js";
import { HORSE } from "../print/shapes.js";
import { defaultWatchDate, isoToDate } from "../state/dates.js";
import { t, LOCALE } from "../i18n/index.js";

const ink = "#153752", white = "#fff3d5", red = "#bd422c", water = "#497d91", gold = "#efbc57", pine = "#235346";
const path = (d, fill) => s("path", { d, fill });
const disc = (cx, cy, r, fill) => s("circle", { cx, cy, r, fill });
const fir = (x, y, k) => s("g", { transform: `translate(${x} ${y}) scale(${k})` },
  path("M0 0 -9 22 -5 20 -14 36 -7 34 -18 52 18 52 7 34 14 36 5 20 9 22Z", pine));
const cottage = () => [
  path("M20 53 38 36 56 53V75H20Z", red), path("M56 53H86V75H56Z", "#883127"),
  path("M16 54 38 33H68L90 54H55L38 39 22 54Z", ink),
  path("M26 56H34V64H26ZM62 56H69V64H62ZM74 56H81V64H74Z", white), path("M40 57H48V75H40Z", ink),
];
const sea = () => [path("M0 68 30 60 65 69 100 57V100H0Z", water), path("M10 78H53L21 80ZM48 89H97L64 91ZM11 94H48L20 96Z", white)];

// The printing block occupies a 100 × 100 square inside the perforations.
function block(m) {
  const lake = [disc(68, 34, 21, "#e5693b"), ...sea()];
  switch (m) {
    case 1: return [path("M0 0H100V100H0Z", ink), path("M0 10Q25 83 55 28T100 8V38Q72 17 49 56T0 43Z", "#76bc9a"), disc(76, 18, 9, white), path("M0 69 32 46 44 60 65 50 100 79V100H0Z", white), fir(21, 38, 1.1), fir(40, 58, .8)];
    case 2: return [path("M9 94V28L50 12 91 28V94Z", red), path("M3 31H97V55H3Z", white), path("M26 94V62H74V94Z", ink),
      s("text", { x:50, y:51, "text-anchor":"middle", fill: ink, "font-family":"Georgia", "font-weight":"bold", "font-size":22 }, "BIO"), disc(50, 80, 3, gold)];
    case 3: return [...lake, path("M38 81 45 23H60L69 81Z", white), path("M42 47H64L66 60H40ZM38 24H67L52 11Z", red), path("M44 29H61V36H44ZM16 86 57 75 91 86Z", ink)];
    case 4: return [path("M0 76Q54 54 100 71V100H0Z", pine), ...[18,48,76].map(x=>s("g",{transform:`translate(${x} 0)`},disc(4,28,20,"#7e9c51"),path("M0 20 6 20 9 92H0Z",white),path("M0 40H5V43H0ZM4 58H9V61H4ZM0 75H5V78H0Z",ink)))];
    case 5: return [disc(44,24,8,white),disc(61,19,10,white),disc(78,19,13,white),path("M0 86H100V92H0ZM10 72V47H22V33H17V26H36V33H31V47H58V30H90V72Z",ink),path("M66 36H82V50H66ZM7 65H92V70H7Z",red),...[25,48,75].map(x=>disc(x,76,10,ink))];
    case 6: return [path("M0 80Q65 67 100 76V100H0Z",pine),path("M46 6H54V92H46ZM11 26H89V33H11Z",pine),
      ...[24,76].map(cx=>s("g",{},disc(cx,47,16,pine),disc(cx,47,9,"#bbd6cb"),disc(cx,33,4,white),disc(cx+12,52,4,red),disc(cx-11,53,4,gold)))];
    case 7: return [...lake, ...cottage(), fir(9,22,1.3), fir(91,40,.86)];
    case 8: return [...lake,path("M53 14 53 71 17 71ZM58 28 58 71 84 71Z",white),path("M10 74H89L77 85H23Z",ink)];
    case 9: return [...sea(),path("M4 67V33L18 22 32 33V67Z",red),path("M33 67V44L52 26 68 44V67Z",gold),path("M67 67V34H71L77 4 84 34H90V67ZM11 40H16V47H11ZM21 40H26V47H21ZM45 48H51V55H45Z",ink)];
    case 10: return [path(HORSE.body,red),path(HORSE.saddle,ink),s("path",{d:HORSE.harness,fill:"none",stroke:white,"stroke-width":3}),disc(19,18,2,ink),disc(55,38,6,gold)];
    case 11: return [disc(60,26,17,gold),...sea(),fir(22,12,1.5),fir(75,27,1.28),fir(50,52,.8)];
    default: return [path("M0 0H100V100H0Z", pine),...[23,50,77].map((x,i)=>s("g",{transform:`translate(${x} ${i===1?7:23})`},path("M-7 24H7V74H-7Z",white),path("M0 0Q17 19 0 22Q-13 18 0 0Z",gold))),path("M0 81 34 88 50 71 67 87 100 81V100H0Z",ink),disc(48,87,7,red),disc(62,90,5,red)];
  }
}
export function stampFor(month) {
  // Walk inward along the four edges. No ids or clip paths shared across impressions.
  let d = "M0 0";
  for (const side of ["q5 6 10 0", "q-6 5 0 10", "q-5 -6 -10 0", "q6 -5 0 -10"])
    d += side.repeat(side.includes("0 10") || side.includes("0 -10") ? 15 : 12);
  return s("svg", { class:"postage-sheet", viewBox:"0 0 120 150", "aria-hidden":"true" },
    path(d+"Z",white), path("M10 38H110V138H10Z",month===6?"#bbd6cb":month===7||month===8?"#f7d397":"#aecaca"),
    s("text",{x:60,y:29,fill:ink,"text-anchor":"middle","font-family":"Georgia","font-weight":"bold","letter-spacing":1.6,"font-size":17},"SVERIGE"),
    s("svg",{x:10,y:38,width:100,height:100,viewBox:"0 0 100 100",overflow:"hidden"},...block(month)));
}

export function collectedMonths(p) {
  return new Set([...p.seen].map(id => Number(p.dates[id]?.slice(5,7))).filter(m=>m>=1&&m<=12));
}
export function postage() {
  const book = $("monthBook");
  let lastDay, lastMonths, active = new Set(), lastDate;
  const date = new Intl.DateTimeFormat("sv-SE",{day:"numeric",month:"short"});
  const monthName = new Intl.DateTimeFormat(LOCALE,{month:"long"});
  function album() {
    if (!book.open) return;
    const months = Array.from({length:12}, (_,i) => i+1);
    const signature = months.filter(m=>active.has(m)).join(",");
    if (signature === lastMonths) return;
    lastMonths = signature;
    $("postageAlbum").replaceChildren(...months.map(m=>{
      const got = active.has(m), name = monthName.format(new Date(2000,m-1,1));
      return h("figure", { class:got?"collected":"waiting" }, stampFor(m),
        h("figcaption", {}, name, got ? " ✓" : "", h("span",{class:"sr-only",text:got?t("Collected"):t("Not collected yet")})));
    }));
  }
  book.addEventListener("toggle",album);
  return (p, library) => {
    const today = defaultWatchDate();
    if (today !== lastDay) {
      lastDay = today;
      const day=isoToDate(today), m=day.getMonth()+1;
      $("stage").dataset.season = m===12 ? "jul" : ["winter","spring","summer","autumn"][Math.floor(m/3)];
      $("monthStamp").replaceChildren(stampFor(m));
    }
    const dated = p.current && p.drawnOn || today;
    if (dated !== lastDate) {
      lastDate = dated;
      $("postalDate").textContent = date.format(isoToDate(dated)).replace(".", "");
    }
    if (!library) return;
    active = collectedMonths(p);
    book.hidden = !p.seen.size;
    $("postageTotal").textContent = active.size+" / 12";
    album();
  };
}
