// The dala horse. Carved in bare wood at the start and painted as you go: the red coat with the first
// film, the harness at a quarter, the saddle at half, its flowers at three quarters, gold details at the end.
// It nods at every draw, hops and talks when tapped, runs off after five quick taps, reacts to your stars,
// gallops across the screen when a milestone lands, and gets sleepy after midnight. It also keeps the
// Swedish calendar (js/state/calendar.js), and dresses for its days: candles on Lucia, flowers at Midsummer.
import { $, s, reduceMotion } from "./dom.js";
import { paintStage, nextPaint, PAINT_NAMES, plural } from "../state/stats.js";
import { paintFor } from "../state/horse-paints.js";
import { KEYS } from "../compat/keys.js";
import { isLateNight } from "../state/dates.js";
import { occasion } from "../state/calendar.js";
import { ownDay } from "../state/memory.js";
import { OUTFITS } from "./outfits.js";
import { metadataFor, factsKnown } from "../state/facts.js";
import { t } from "../i18n/index.js";
import { HORSE, petalsOf } from "../print/shapes.js";

// The horse's shapes are kept where the print shop can draw them too (js/print/shapes.js).
export const HORSE_BODY = HORSE.body;

const flower = (x, y, r) => petalsOf(x, y, r).map(([cx, cy, pr, heart]) => s("circle", { class: heart ? "heart" : "petal", cx, cy, r: pr }));
// What it wears on each day it keeps, as its tooltip tells it. The drawings are in ./outfits.js.
const WEARS = {
  pask: () => t("Today it wears an Easter witch's kerchief, for Easter."),
  valborg: () => t("Today it wears a student's cap, for Valborg."),
  nationaldag: () => t("Today it flies the flag, for the National Day."),
  midsommar: () => t("Today it wears a crown of flowers, for Midsummer."),
  kraftskiva: () => t("Today it wears a paper hat, for the crayfish season."),
  kanelbulle: () => t("Today it carries a cinnamon bun, for Cinnamon Bun Day."),
  birgitta: () => t("Today it wears a Bridgettine crown, for Saint Bridget."),
  lucia: () => t("Today it wears a crown of candles, for Lucia."),
  jul: () => t("Today it wears a tomte's cap, for Christmas."),
};
// Layers, bottom to top; CSS (.dala.p1 … .p5) shows each once it's earned.
export function paintedHorse() {
  return s(
    "svg",
    { class: "dala", viewBox: "0 0 100 90", "aria-hidden": "true" },
    s("path", { class: "h-wood", d: HORSE.body }),
    s("path", { class: "h-grain", d: HORSE.grain }),
    s("path", { class: "h-coat", d: HORSE.body }),
    s("g", { class: "h-eye" }, s("ellipse", { cx: HORSE.eye.white[0], cy: HORSE.eye.white[1], rx: HORSE.eye.white[2], ry: HORSE.eye.white[3] }), s("circle", { cx: HORSE.eye.pupil[0], cy: HORSE.eye.pupil[1], r: HORSE.eye.pupil[2] })),
    s("g", { class: "h-harness" }, s("path", { d: HORSE.harness }), s("g", { class: "h-studs" }, ...HORSE.studs.map(([cx, cy]) => s("circle", { cx, cy, r: 0.9 })))),
    s("path", { class: "h-saddle", d: HORSE.saddle }),
    s("g", { class: "h-flowers" }, ...HORSE.flowers.map(([x, y, r]) => flower(x, y, r))),
    s("g", { class: "h-gold" }, s("path", { class: "h-mane", d: HORSE.mane }), s("path", { d: HORSE.hooves }), s("path", { fill: "none", d: HORSE.tail })),
  );
}
export const reticle = () => s("svg", { viewBox: "0 0 100 90", "aria-hidden": "true" }, s("use", { href: "#reticle" }));

const WORDS = ["Hej!", "Fika?", "En film till?", "Gnägg!", "Popcorn?", "Tjena!"];

export class Horse {
  constructor({ store, play, announce, seagal }) {
    this.store = store;
    this.play = play;
    this.announce = announce;
    this.seagal = seagal;
    this.el = $("hast");
    this.home = this.el.parentNode; // the masthead, where it stands while the envelope is sealed
    this.say = $("horseSay");
    this.stage = null;
    this.taps = [];
    this.today = null; // the day's occasion, if it is one the horse keeps
    this.own = null; // its own day: the day your first film here comes round
    this.greeted = new Set(); // the days' greetings it has already given
    this.noticed = null; // tonight's film, while its ticket is open
    this.costume = null; // what it wears for that film: { kind, draw, wears } (./costumes.js)
    this.dressed = new Set(); // the films it has already said its word about
    for (const slot of document.querySelectorAll("[data-horse]")) slot.replaceChildren(seagal ? reticle() : paintedHorse());
    if (seagal) {
      this.el.title = "Target acquired";
      return;
    }
    this.setPaint(paintFor(store, store.list));
    window.addEventListener("storage", ({ key }) => {
      if (key && key !== KEYS.horsePaint(store.list.id)) return;
      this.setPaint(paintFor(store, store.list));
      this.render();
    });
    // The station's conductor gives way to the horse's own calendar on holidays.
    if (!document.documentElement.dataset.mode) {
      $("stationHorse").querySelector(".dala")?.append(s("g", { class: "conductor" },
        s("path", { d: "M12 14 5 7Q21 -10 39 0L32 11Z", fill: "#163049", stroke: "#f6d080", "stroke-width": 1.5 }),
        s("path", { d: "M10 14 32 8 31 12 4 19Z", fill: "#e8bd68" }),
        s("circle", { cx: 21, cy: 6, r: 2.4, fill: "#fbe5a8" })));
    }
    const classFor = { "horse-nod": "nod", "horse-rock": "rock", "horse-droop": "droop", "horse-trot-in": "back", "horse-fresh-paint": "painted", "horse-hop": "hop" };
    for (const t of ["animationend", "animationcancel"])
      this.el.addEventListener(t, (e) => classFor[e.animationName] && this.el.classList.remove(classFor[e.animationName]));
    this.el.addEventListener("pointerenter", () => !reduceMotion() && !this.el.classList.contains("nod") && this.el.classList.add("rock"));
    this.el.addEventListener("click", () => this.tap());
    this.say.addEventListener("animationend", () => this.say.classList.remove("say"));
    // While it is speaking, the bubble stays over the horse as the page moves under it.
    for (const type of ["scroll", "resize"]) addEventListener(type, () => !this.say.hidden && this.place(), { passive: true });
    setInterval(() => {
      this.sleepy();
      this.dress();
    }, 60000);
  }
  /**
   * With a ticket out the masthead bows out and the horse takes its seat in the bar, beside the name
   * (css/tonight.css); sealed again, it is back in the masthead. It is the same horse: what it wears, says
   * and does goes with it. `animate`: it trots from the one place to the other.
   */
  seat(inBar, { animate = false } = {}) {
    const bar = document.querySelector(".appbar-in"),
      there = this.el.parentNode === bar;
    if (!bar || inBar === there) return;
    const from = this.el.getBoundingClientRect();
    if (inBar) bar.prepend(this.el);
    else this.home.insertBefore(this.el, this.home.querySelector(".marquee-sub"));
    const to = this.el.getBoundingClientRect();
    const trot =
      animate && !reduceMotion() && from.width && to.width
        ? this.el.animate([{ transformOrigin: "0 0", transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 560, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" })
        : null;
    // What it is saying goes with it: where it is now, and again where it lands.
    const follow = () => !this.say.hidden && this.place();
    follow();
    trot?.finished.then(follow, () => {});
  }
  setPaint(paint) {
    this.paint = paint;
    document.documentElement.style.setProperty("--horse-coat", paint.color);
  }
  stageName(stage) {
    return stage === 1 && this.paint?.id && this.paint.id !== "falurod" ? this.paint.name : t(PAINT_NAMES[stage]);
  }
  // Called on every render: paint the horse to match progress.
  render() {
    if (this.seagal) return;
    const n = this.store.p.seen.size,
      total = this.store.catalog.films.length,
      stage = paintStage(n, total),
      next = nextPaint(n, total);
    // Every horse but those painted as of another day or for another list (data-fixed: the diary's look back).
    for (const svg of document.querySelectorAll("svg.dala:not([data-fixed])")) for (let k = 1; k <= 5; k++) svg.classList.toggle("p" + k, stage >= k);
    this.dress();
    this.el.title =
      "Dalahäst · " +
      this.stageName(stage) +
      (next ? t(". Next: the {paint} at {films}.", { paint: this.stageName(stage + 1), films: plural(next.need, "film") }) : t(". Fully painted.")) +
      (this.today ? " " + WEARS[this.today.id]() : this.own ? " " + t("Today it wears a paper crown, for a day of its own.") : this.costume ? " " + this.costume.wears() : "") +
      (this.own ? " " + t("{years} ago today you watched your first film here.", { years: plural(this.own.years, "year") }) : "");
    if (this.stage !== null && stage > this.stage) {
      // A new coat of paint, earned just now.
      if (!reduceMotion()) this.el.classList.add("painted");
      this.speak("Nymålad!");
      this.announce(t("The dala horse got its {paint}.", { paint: this.stageName(stage) }));
    }
    this.stage = stage;
    this.sleepy();
  }
  sleepy() {
    this.el.classList.toggle("sleepy", !this.seagal && isLateNight());
  }
  /**
   * The horse notices tonight's film: told which film's ticket is open (js/main.js), or null when none is.
   * It dresses for the kind of film it is, and says a word the first time (./costumes.js, fetched the first
   * time there is a film to dress for).
   */
  notice(film) {
    // What the film is comes with the film facts (js/state/facts.js): asked again once they are in.
    const key = film && !this.seagal ? film.id + (factsKnown() ? "" : "?") : null;
    if (key === this.noticed) return;
    this.noticed = key;
    if (!key || !factsKnown()) {
      if (!this.costume) return;
      this.costume = null;
      return this.dress();
    }
    import("./costumes.js").then(
      (wardrobe) => {
        if (this.noticed !== key) return; // another film since, or none
        const kind = wardrobe.costumeFor(metadataFor(film.id)?.genres);
        this.costume = kind ? { kind, draw: wardrobe.COSTUMES[kind] || null, wears: wardrobe.WEARS[kind] } : null;
        this.render();
        if (kind && !this.dressed.has(film.id) && !this.today && !this.own) {
          this.dressed.add(film.id);
          this.speak(wardrobe.SAYS[kind]);
          this.announce(this.costume.wears());
        }
      },
      () => {},
    );
  }
  // Every horse on the page wears what the day calls for, and nothing on an ordinary day. The outfit is
  // drawn on top of the paint, the last thing in the picture, and taken off when the day is over. The
  // horse on the cinema passport stays as it is: that is a journal to print and keep, not the day's page.
  dress(svgs = document.querySelectorAll("svg.dala")) {
    this.today = this.seagal ? null : occasion();
    // A day of the calendar's comes first for what it wears; its own day is still told, and greeted.
    this.own = this.seagal ? null : ownDay(this.store.p, this.store.catalog);
    const id = this.today?.id || (this.own ? "kalas" : "");
    for (const svg of svgs) {
      // On a day with nothing else to wear, the horse on Tonight dresses for tonight's film (notice, below).
      const film = !id && this.costume?.draw && svg.closest("#hast") ? this.costume : null,
        wear = id || (film ? "film-" + film.kind : "");
      if ((svg.dataset.wear || "") === wear || svg.closest(".passport") || "fixed" in svg.dataset) continue;
      svg.querySelector(".h-wear")?.remove();
      if (wear) svg.append(s("g", { class: "h-wear w-" + wear }, film ? film.draw() : OUTFITS[id]()));
      if (wear) svg.dataset.wear = wear;
      else delete svg.dataset.wear;
    }
    // A horror film: nothing to wear, it hides (css/tonight.css).
    this.el.classList.toggle("hides", !id && this.costume?.kind === "horror");
  }
  speak(text) {
    if (this.seagal) return;
    clearTimeout(this.sayTimer);
    this.say.textContent = text;
    this.say.hidden = false;
    this.say.classList.remove("bye", "say");
    this.place();
    void this.say.offsetWidth;
    this.say.classList.add("say");
    this.sayTimer = setTimeout(() => {
      this.say.classList.add("bye");
      this.sayTimer = setTimeout(() => (this.say.hidden = true), 260);
    }, 1700);
  }
  /**
   * Puts the bubble over the horse's head, where the horse is on the screen: in front of the bar, which on
   * a phone sits right above the masthead, leaning inwards where the stylesheet says so (--say-x), and
   * all of it on the screen.
   */
  place() {
    const horse = this.el.getBoundingClientRect(),
      { offsetWidth: width, offsetHeight: height } = this.say,
      centre = horse.left + horse.width / 2,
      lean = parseFloat(getComputedStyle(this.el).getPropertyValue("--say-x")) / 100 || -0.5,
      left = Math.max(6, Math.min(centre + width * lean, innerWidth - width - 6));
    // No room over its head (it sits in the bar): what it says hangs under it.
    const under = horse.top - height - 6 < 4 && this.el.parentNode !== this.home;
    this.say.classList.toggle("under", under);
    this.say.classList.toggle("unseen", !horse.width || horse.bottom < 0 || horse.top > innerHeight);
    this.say.style.setProperty("--say-left", Math.round(left) + "px");
    this.say.style.setProperty("--say-top", Math.round(under ? horse.bottom + 8 : Math.max(4, horse.top - height - 6)) + "px");
    this.say.style.setProperty("--say-tail", Math.round(Math.max(14, Math.min(centre - left, width - 14))) + "px");
  }
  nod() {
    if (this.seagal || reduceMotion() || this.el.classList.contains("nod")) return;
    this.el.classList.remove("rock");
    this.el.classList.add("nod");
  }
  hop() {
    if (reduceMotion() || this.el.classList.contains("hop")) return;
    this.el.classList.add("hop");
  }
  tap() {
    if (this.seagal || this.el.classList.contains("away")) return;
    this.play("knock");
    const now = Date.now();
    this.taps = this.taps.filter((t) => now - t < 2000).concat(now);
    if (this.taps.length >= 5 && !reduceMotion() && !document.querySelector(".gallop")) {
      this.taps = [];
      return this.runAway();
    }
    this.hop();
    // On a day it keeps, the first pat gets the day's greeting (its own day's first), and the greetings
    // stay among what it says.
    const days = [this.own?.greeting, this.today?.greeting].filter(Boolean),
      words = [...WORDS, ...days],
      fresh = days.find((greeting) => !this.greeted.has(greeting));
    let word = words[Math.floor(Math.random() * words.length)];
    if (fresh) {
      this.greeted.add(fresh);
      word = fresh;
    }
    this.speak(word);
    // The bubble is a picture of what it said; a screen reader hears the pat answered.
    this.announce(word);
  }
  // Five quick taps: it gallops off the right edge and trots back in.
  runAway() {
    const r = this.el.querySelector("svg").getBoundingClientRect();
    const g = document.createElement("div");
    g.className = "gallop";
    g.setAttribute("aria-hidden", "true");
    Object.assign(g.style, { left: r.left + "px", top: r.top + "px", bottom: "auto", width: r.width + "px", height: r.height + "px", animation: "none" });
    g.append(paintedHorse());
    document.body.append(g);
    for (let k = 1; k <= 5; k++) g.firstChild.classList.toggle("p" + k, (this.stage ?? 0) >= k);
    this.dress([g.firstChild]);
    this.el.classList.add("away");
    const run = g.animate([{ transform: "none" }, { transform: "translateX(" + Math.ceil(innerWidth - r.left + 40) + "px)" }], { duration: 1100, easing: "ease-in" });
    const home = () => {
      g.remove();
      setTimeout(() => {
        this.el.classList.remove("away");
        this.el.classList.add("back");
        this.speak("Tillbaka!");
      }, 700);
    };
    run.onfinish = home;
    run.oncancel = home;
  }
  // Stars: a happy hop for 4 and up, a droop for 1 or less.
  react(rating) {
    if (this.seagal || !rating) return;
    if (rating >= 4) {
      this.hop();
      this.speak(rating === 5 ? "Bravo!" : "Ja!");
    } else if (rating <= 1) {
      if (!reduceMotion()) this.el.classList.add("droop");
      this.speak("Usch…");
    }
  }
  // …and gallops across the screen when a milestone lands.
  gallop() {
    if (this.seagal || reduceMotion() || document.querySelector(".gallop")) return;
    const g = document.createElement("div");
    g.className = "gallop";
    g.setAttribute("aria-hidden", "true");
    const svg = paintedHorse();
    for (let k = 1; k <= 5; k++) svg.classList.toggle("p" + k, (this.stage ?? 0) >= k);
    this.dress([svg]);
    g.append(svg);
    g.addEventListener("animationend", (e) => e.target === g && g.remove());
    document.body.append(g);
  }
}
