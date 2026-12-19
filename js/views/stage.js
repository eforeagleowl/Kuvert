// Tonight's stage: the envelope, the year dial and the ticket.
//
// A draw is choreographed: the seal cracks, the year dial rolls to the film's year, the flap lifts and
// the ticket rises out of the envelope, which settles under it as a pocket. Tap anywhere to skip ahead.
// The same ticket turns into your stub when you mark the film watched: SEDD is stamped on, and you rate it.
import { $, h, s, reduceMotion, setText } from "../ui/dom.js";
import { TicketArt } from "./ticket-art.js";
import { engraving, stockOf } from "../ui/engraving.js";
import { envelopeMark } from "../ui/marks.js";
import { StarSlider } from "../ui/stars.js";
import { Nixie } from "./nixie.js";
import { imageUrl, fmtMoney } from "../tmdb/client.js";
import { starText, ratingWord, allWatched, finaleData, plural, envelopeMarks } from "../state/stats.js";
import { fmtDay, dayLong, dateFull, defaultWatchDate } from "../state/dates.js";
import { t, decimal, swedish } from "../i18n/index.js";
import { titleParts } from "../i18n/titles.js";
import { metadataFor } from "../state/facts.js";
import { hasActiveFilters } from "../state/draw.js";
import { premises } from "../i18n/premises.js";
import { KEYS } from "../compat/keys.js";

const VERDICTS = [
  ["yes", "Yes"],
  ["unsure", "Unsure"],
  ["no", "No"],
];
/** JustWatch's search for a film in your streaming country (Settings → Movie details); JustWatch calls the UK "uk". */
export const whereToWatch = (f, country = "US") => "https://www.justwatch.com/" + (country === "GB" ? "uk" : country.toLowerCase()) + "/search?q=" + encodeURIComponent(f.orig ?? f.t);

export class Stage {
  constructor(app) {
    this.app = app;
    this.mode = "tonight"; // "tonight": a drawn film; "watched": a stub
    this.shown = null; // the film on the ticket
    this.fresh = false; // the stub was stamped just now
    this.finale = false;
    this.busy = false;
    this.skipping = false;
    this.infoReq = 0;
    this.infoController = null;
    this.fields = {}; // the film's facts on the ticket, each under its name (paintFields)
    this.countFolded = false; // the count of films left is the button's second line (render)
    this.stageEl = $("stage");
    let speed;
    try { speed = app.storage?.getItem(KEYS.reveal); } catch {}
    this.setReveal(speed, false);
    this.artwork = new TicketArt(app);
    window.addEventListener("kuvert:illustrated", () => {
      if (this.shown) this.showInfo(this.shown);
    });
    $("ticketInfo").addEventListener("click", (event) => {
      event.stopPropagation();
      if (this.busy || this.open) return;
      app.evening.setOpen(true);
      $("ticketMath").open = true;
      $("ticketMath").querySelector("summary").focus();
      $("ticketMath").scrollIntoView({ block: "center" });
    });
    this.ticket = $("ticket");
    this.nixie = new Nixie($("nixie"), $("nixieTubes"), { onTick: (last) => app.play(last ? "settle" : "tick") });
    this.stars = new StarSlider($("ticketStars"), { label: t("Your rating"), onChange: (v) => this.shown && this.rate(this.shown.id, v) });
    this.wire();
    // The stand-in poster's title is fitted again whenever its card changes size, and once the fonts are in.
    if (typeof ResizeObserver === "function") new ResizeObserver(() => this.fitCard()).observe($("posterWell"));
    document.fonts?.ready.then(() => this.fitCard());
  }

  /** The stand-in poster's title (no poster yet) gets smaller until it fits its card, clear of the year:
   *  long titles, long single words and narrow phones. */
  fitCard() {
    const well = $("posterWell"),
      title = well.querySelector(".film-card-title"),
      year = well.querySelector(".film-card-year");
    if (!title?.offsetParent || !year) return;
    title.style.removeProperty("font-size");
    const over = () => title.scrollWidth > title.clientWidth + 1 || title.getBoundingClientRect().top < year.getBoundingClientRect().bottom + 2;
    for (let size = parseFloat(getComputedStyle(title).fontSize); size > 9 && over(); size--) title.style.fontSize = size - 1 + "px";
  }

  get store() {
    return this.app.store;
  }
  get open() {
    return this.stageEl.dataset.state === "open";
  }
  sg(a, b, c) {
    return this.app.sg(a, b, c);
  }

  wire() {
    const on = (id, fn) => $(id).addEventListener("click", fn);
    on("drawBtn", () => this.drawOrFinale());
    on("envelopeOpen", () => this.drawOrFinale());
    on("ticketClose", () => this.close());
    on("saveForTonight", () => this.close());
    on("againBtn", () => this.draw());
    on("markBtn", () => this.markWatched());
    on("skipBtn", () => this.app.gigaRefuse?.() ?? this.app.seagalSkip?.() ?? this.skip());
    on("shareBtn", () => this.shareMenu());
    on("seenBefore", () => this.seenBefore());
    on("wpMore", () => this.showExtras($("wpExtras").hidden));
    on("wpShare", () => this.shown && this.app.share.ticket(this.shown));
    on("wpDone", () => this.finishWatched());
    on("wpClear", () => this.shown && this.rate(this.shown.id, null));
    on("wpDate", () => this.shown && this.app.dialogs.editDate(this.shown.id));
    on("wpNoteBtn", () => this.shown && this.app.dialogs.editReview(this.shown.id));
    // Save on leaving the editor. Enter moves on and Shift+Enter adds a line in the full note.
    $("wpLine").addEventListener("change", () => this.saveLine());
    $("wpLine").addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.isComposing || (e.shiftKey && this.app.closing?.loaded?.ticket)) return;
      e.preventDefault();
      e.stopPropagation();
      this.saveLine();
      $("wpDone").focus({ preventScroll: true });
    });
    on("shelfBtn", () => this.shown && this.app.toggleShelf(this.shown.id));
    on("retryInfo", () => this.showInfo(this.shown));
    on("tmdbHintLink", () => this.app.settings.open("tmdbTok"));
    on("changeMatch", () => this.changeMatch());
    on("editMoods", () => this.shown && this.app.dialogs.editMoods(this.shown.id));
    on("finaleStats", () => this.app.router.show("stats"));
    on("finaleHorse", () => this.app.router.show("horses"));
    on("finaleClose", () => this.close());
    on("backdropBtn", () => this.app.dialogs.lightbox($("backdrop")));
    $("wpShould").addEventListener("change", (e) => this.shown && this.store.setSnub(this.shown.id, e.target.value));
    // Tap anywhere on the stage (or press a key) to skip the rest of a draw's animation.
    this.stageEl.addEventListener("pointerdown", () => this.busy && this.skipAhead(), true);
    // One-shot animations come off once played, so showing the ticket again doesn't replay them.
    for (const type of ["animationend", "animationcancel"]) {
      $("goldSeal").addEventListener(type, () => $("goldSeal").classList.remove("landing"));
      $("milestoneInk").addEventListener(type, () => $("milestoneInk").classList.remove("landing"));
    }
  }

  // ---------------------------------------------------------------- opening and closing
  setReveal(value, persist = true) {
    this.reveal = ["quick", "instant"].includes(value) ? value : "cinematic";
    this.stageEl.dataset.reveal = this.reveal;
    if (persist) {
      try { this.app.storage?.setItem(KEYS.reveal, this.reveal); } catch {}
    }
  }
  get instant() {
    return reduceMotion() || this.reveal === "instant";
  }
  duration(ms) {
    return this.reveal === "quick" ? Math.round(ms * 0.32) : ms;
  }
  skipAhead() {
    this.skipping = true;
    this.nixie.skip();
    this.skipWake?.();
  }
  // A pause that a tap on the stage cuts short.
  pause(ms) {
    if (this.skipping || reduceMotion()) return Promise.resolve();
    return new Promise((r) => {
      const t = setTimeout(r, ms);
      this.skipWake = () => {
        clearTimeout(t);
        r();
      };
    });
  }
  // Resolves once nothing is animating on the stage (or after a few seconds, whatever happened).
  idle() {
    const end = performance.now() + 4000;
    return new Promise((resolve) => {
      const check = () => (!this.busy || performance.now() > end ? resolve() : requestAnimationFrame(check));
      check();
    });
  }
  // Resolves once a smooth scroll has arrived at `top`, or after a moment whatever happened.
  /**
   * Scrolls the page to `top`, gently, and resolves once it's there. The browser's own smooth scroll has no
   * end to wait for: on a slow or busy device it could still be moving when the ticket closed and the page
   * got shorter under it, and the view snapped. This one runs on the clock, so it always arrives on time.
   */
  glideTo(top) {
    const from = scrollY,
      dist = top - from,
      duration = Math.min(1200, Math.max(300, Math.abs(dist) * 0.55)),
      start = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - start) / duration));
        window.scrollTo({ top: from + dist * (0.5 - Math.cos(Math.PI * p) / 2), behavior: "instant" });
        if (p < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }
  /**
   * Busy while the envelope opens, closes or changes tickets. The ticket's docked button (js/views/dock.js)
   * is told the moment that starts and the moment it is over: it steps aside as the ticket begins to move,
   * not when it has gone.
   */
  get busy() {
    return this.moving;
  }
  set busy(on) {
    this.moving = on;
    this.app.dock?.render();
  }
  /**
   * Opens or seals the stage. With a ticket out the masthead bows out (css/tonight.css): the name is the
   * bar's, as on every other page, the horse goes with it, and the year dial sits in a window of the
   * envelope's strip, so the ticket starts near the top of the screen. `animate`: the horse trots over.
   */
  setOpen(open, { animate = false } = {}) {
    this.stageEl.dataset.state = $("roomLight").dataset.state = open ? "open" : "closed";
    document.documentElement.toggleAttribute("data-ticket", open);
    this.app.horse.seat(open, { animate });
    this.ticket.hidden = !open;
    $("drawBtn").setAttribute("aria-expanded", String(open));
    // Now, not on the next frame: the envelope's animations measure the finished layout right after
    // this, and anything that changed later (a line on the ticket, the draw bar) would make it jump.
    this.app.render();
  }
  /**
   * Resizes the envelope from the box it had (`before`) to the one it has now, smoothly. Its height
   * animates with a matching bottom margin, so the room it takes in the page never changes and the
   * ticket under it stays put; it stays centered as its width changes, so it never slides sideways.
   */
  resizeEnvelope(before, { duration, easing }) {
    const env = $("envelope"),
      after = env.getBoundingClientRect(),
      margin = parseFloat(getComputedStyle(env).marginBottom) || 0;
    return env.animate(
      [
        { width: before.width + "px", height: before.height + "px", marginBottom: margin + after.height - before.height + "px", transform: `translate(${this.aside(before, after)}px, ${before.top - after.top}px)` },
        { width: after.width + "px", height: after.height + "px", marginBottom: margin + "px", transform: "none" },
      ],
      { duration, easing },
    );
  }
  /** How far to the side a box's middle was from where it is now: on a wide screen the open envelope and its
   *  ticket stand to the right of the middle, with the poster beside them (css/wide.css). */
  aside(before, after) {
    return before.left + before.width / 2 - (after.left + after.width / 2);
  }
  /**
   * `el` was at `from`: it glides from there to where it is now, at the size it had to the size it has
   * (the year dial, between its place over the envelope and its window in the strip). Its transform is
   * taken from its top right corner (css/tonight.css).
   */
  glide(el, from, timing) {
    const to = el.getBoundingClientRect();
    if (!from?.width || !to.width || reduceMotion()) return null;
    const rest = getComputedStyle(el).transform;
    return el.animate([{ transform: `translate(${from.right - to.right}px, ${from.top - to.top}px) scale(${from.width / el.offsetWidth})` }, { transform: rest }], timing);
  }
  /** The poster beside the ticket (a wide screen: css/wide.css) is not in the envelope: it is laid on the desk
   *  as the ticket lands, and picked up as the ticket goes back in. */
  layPoster({ duration }, out = true) {
    const well = $("posterWell");
    if (well.getBoundingClientRect().right > this.ticket.getBoundingClientRect().left + 1) return null; // in the ticket, as on any smaller screen
    return out
      ? well.animate([{ opacity: 0, transform: "translateX(22px) rotate(1.5deg)" }, { opacity: 0, transform: "translateX(22px) rotate(1.5deg)", offset: duration / (duration + 360) }, { opacity: 1, transform: "none" }], { duration: duration + 360, easing: "ease-out" })
      : well.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.min(180, duration), fill: "forwards" });
  }
  // Where everything under the stage is, so it can glide when the stage changes size (see glideBelow).
  below() {
    const out = [];
    for (let n = this.stageEl.nextElementSibling; n; n = n.nextElementSibling) out.push([n, n.offsetParent ? n.getBoundingClientRect().top : null]);
    return out;
  }
  // Glides it there; anything that has just appeared fades in once the rest has arrived.
  glideBelow(before, { duration, easing }) {
    for (const [n, top] of before) {
      if (!n.offsetParent) continue;
      if (top === null) n.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: duration + 200 });
      else {
        const dy = top - n.getBoundingClientRect().top;
        if (Math.abs(dy) > 0.5) n.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration, easing });
      }
    }
  }
  /**
   * The ticket slides out from under the envelope's lower edge, as if pulled out of it. `from` is the
   * envelope's box when it starts; it may be resizing at the same time, with the same timing, and the
   * ticket is cut off exactly at its edge on every frame, so none of it ever shows above or on it.
   */
  slideOut(from, { duration, easing, scale = 1 }) {
    const t = this.ticket.getBoundingClientRect(),
      to = $("envelope").getBoundingClientRect(),
      start = from.bottom - t.height * scale, // all of it still inside
      side = this.aside(from, to); // under the envelope all the way, when the envelope moves to the side
    const frames = [];
    // The edge and the ticket move in step but the cut isn't linear in them, so it's set every twelfth.
    for (let i = 0; i <= 12; i++) {
      const p = i / 12,
        edge = from.bottom + (to.bottom - from.bottom) * p,
        s = scale + (1 - scale) * p,
        top = start + (t.top - start) * p;
      frames.push({ offset: p, transformOrigin: "50% 0", transform: `translate(${side * (1 - p)}px, ${top - t.top}px) scale(${s})`, clipPath: `inset(${Math.max(0, (edge - top) / s)}px -80px -100px)` });
    }
    this.layPoster({ duration });
    return this.ticket.animate(frames, { duration, easing });
  }
  // The ticket slides back up under the envelope's lower edge until none of it shows, and stays there.
  tuck({ duration, easing }) {
    const t = this.ticket.getBoundingClientRect(),
      edge = $("envelope").getBoundingClientRect().bottom,
      dy = edge - t.height - t.top;
    this.picked?.cancel();
    this.picked = this.layPoster({ duration }, false);
    return this.ticket.animate(
      [
        { transform: "none", clipPath: `inset(${Math.max(0, edge - t.top)}px -80px -100px)` },
        { transform: `translateY(${dy}px)`, clipPath: `inset(${t.height}px -80px -100px)` },
      ],
      { duration, easing, fill: "forwards" },
    );
  }

  /**
   * Opens the envelope on the ticket as it's painted now.
   * roll: the year to roll the dial to (a real draw); animate: false for an instant change.
   */
  async openStage({ animate = true, roll = null, year = null }) {
    const quick = !animate || this.instant;
    if (this.open) {
      this.nixie.show(year ?? roll ?? this.nixie.value);
      return;
    }
    if (quick) {
      this.nixie.show(year ?? roll);
      this.setOpen(true);
      return;
    }
    this.busy = true;
    this.skipping = false;
    $("drawBtn").classList.add("busy");
    try {
      this.app.play("crack");
      this.crackSeal();
      if (roll) await this.nixie.roll(roll, { duration: this.duration(1250) });
      else {
        this.nixie.show(year);
        await this.pause(this.duration(260));
      }
      this.stageEl.classList.add("flap-open");
      this.app.play("tear");
      await this.pause(this.duration(360));
      await this.rise();
    } finally {
      this.stageEl.classList.remove("flap-open", "cracked");
      $("drawBtn").classList.remove("busy");
      this.busy = false;
      this.skipping = false;
    }
  }
  // The envelope settles into a band while the ticket is pulled out from under it (FLIP).
  async rise() {
    const env = $("envelope"),
      before = env.getBoundingClientRect(),
      dial = $("nixie").getBoundingClientRect(),
      below = this.below();
    this.setOpen(true, { animate: true });
    // Measured in the same frame as the change, so the finished layout is never painted first.
    const t = this.ticket.getBoundingClientRect();
    // A longer ticket has further to come, so it takes a little longer.
    const travel = t.bottom - before.bottom,
      timing = { duration: this.skipping ? 1 : this.duration(Math.round(Math.min(1250, 700 + travel * 0.45))), easing: "cubic-bezier(0.5, 0, 0.15, 1)" };
    const ticket = this.slideOut(before, { ...timing, scale: Math.min(1, (before.width * 0.92) / t.width) });
    const envelope = this.resizeEnvelope(before, timing);
    this.glide($("nixie"), dial, timing);
    this.glideBelow(below, timing);
    await Promise.allSettled([ticket.finished, envelope.finished]);
  }
  /**
   * Draw again with the ticket out: it slips back into the envelope, the dial rolls, and the next film
   * comes out. `paint` puts the new film on the ticket, while it's out of sight.
   */
  async swap(year, paint) {
    this.busy = true;
    this.skipping = false;
    $("drawBtn").classList.add("busy");
    try {
      const rolled = this.nixie.roll(year, { duration: this.duration(1000) });
      const tuck = this.tuck({ duration: this.duration(340), easing: "cubic-bezier(0.55, 0, 0.9, 0.4)" });
      await tuck.finished.catch(() => {});
      await this.pause(this.duration(120));
      const below = this.below();
      paint();
      // Measured after the paint: a shorter ticket can shorten the page, and when it's scrolled to the
      // bottom the browser moves everything down to fit, the envelope with it.
      const env = $("envelope").getBoundingClientRect();
      // Painted and started in one go: the new ticket is never seen before it slides out.
      tuck.cancel();
      this.picked?.cancel();
      const timing = { duration: this.skipping ? 1 : this.duration(620), easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" };
      const out = this.slideOut(env, timing);
      this.glideBelow(below, timing);
      await Promise.allSettled([rolled, out.finished]);
    } finally {
      $("drawBtn").classList.remove("busy");
      this.busy = false;
      this.skipping = false;
    }
  }
  crackSeal() {
    const seal = $("seal"),
      r = seal.getBoundingClientRect();
    if (!r.width) return;
    for (const side of [-1, 1]) {
      const half = seal.cloneNode(true);
      half.removeAttribute("id");
      half.classList.add("seal-half");
      Object.assign(half.style, {
        left: r.left + "px",
        top: r.top + "px",
        width: r.width + "px",
        height: r.height + "px",
        transform: "none",
        clipPath: side < 0 ? "polygon(0 0, 55% 0, 42% 40%, 58% 62%, 45% 100%, 0 100%)" : "polygon(55% 0, 100% 0, 100% 100%, 45% 100%, 58% 62%, 42% 40%)",
      });
      document.body.append(half);
      half
        .animate(
          [
            { transform: "none", opacity: 1 },
            { transform: `translate(${side * 14}px, -6px) rotate(${side * 12}deg)`, opacity: 1, offset: 0.25 },
            { transform: `translate(${side * 60}px, 110px) rotate(${side * 70}deg)`, opacity: 0 },
          ],
          { duration: this.duration(820), easing: "cubic-bezier(0.4, 0, 0.8, 0.4)" },
        )
        .finished.finally(() => half.remove());
    }
    // The halves fly off from where the seal was; the seal itself is gone until the envelope closes.
    this.stageEl.classList.add("cracked");
    // A few crumbs of wax.
    for (let i = 0; i < 7; i++) {
      const crumb = h("i", { class: "seal-half" });
      const size = 3 + Math.random() * 4;
      Object.assign(crumb.style, { left: r.left + r.width / 2 + "px", top: r.top + r.height / 2 + "px", width: size + "px", height: size + "px", borderRadius: "40%", background: "var(--velvet)" });
      document.body.append(crumb);
      const a = Math.random() * Math.PI * 2,
        d = 30 + Math.random() * 50;
      crumb
        .animate([{ transform: "none" }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 60}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }], {
          duration: this.duration(700 + Math.random() * 300),
          easing: "cubic-bezier(0.3, 0.2, 0.7, 1)",
        })
        .finished.finally(() => crumb.remove());
    }
  }
  /** Closes the envelope: the ticket slips back in, the envelope fills out, the flap comes down and the seal is pressed. */
  async close({ focus = true, instant = false } = {}) {
    // Mid-draw? Finish it at once, then close.
    if (this.busy) {
      this.skipAhead();
      await this.idle();
    }
    const wasOpen = this.open,
      animate = wasOpen && !instant && !this.instant;
    let tucked = null;
    if (wasOpen) this.app.play("close");
    if (animate) {
      this.busy = true;
      // Scrolled down to the ticket's buttons? Glide back up to the envelope while the ticket goes in,
      // so the page getting shorter never snaps the scroll position.
      const top = Math.max(0, this.stageEl.getBoundingClientRect().top + scrollY - 88),
        scrolling = scrollY > top + 2;
      const glide = scrolling ? this.glideTo(top) : null;
      tucked = this.tuck({ duration: 380, easing: "cubic-bezier(0.55, 0, 0.9, 0.4)" });
      await Promise.all([tucked.finished.catch(() => {}), glide]);
      this.busy = false;
    }
    this.clearStamp();
    this.clearInk();
    this.fresh = false;
    this.setMode("tonight");
    this.shown = null;
    this.finale = false;
    this.ticket.classList.remove("finale-ticket");
    $("finale").hidden = true;
    if (animate) {
      const before = $("envelope").getBoundingClientRect(),
        dial = $("nixie").getBoundingClientRect(),
        below = this.below(),
        timing = { duration: 520, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" };
      this.setOpen(false, { animate: true });
      tucked.cancel();
      this.picked?.cancel();
      // The flap folds down as the envelope fills out (a transition in css/tonight.css), then the seal.
      this.resizeEnvelope(before, timing);
      this.glide($("nixie"), dial, timing);
      this.glideBelow(below, timing);
      $("seal").animate([{ transform: "translate(-50%, 0) scale(1.5)", opacity: 0 }, { transform: "translate(-50%, 0) scale(0.92)", opacity: 1, offset: 0.7 }, { transform: "translate(-50%, 0)" }], {
        duration: 360,
        delay: 380,
        easing: "cubic-bezier(0.3, 1.4, 0.6, 1)",
        fill: "backwards",
      });
    } else this.setOpen(false);
    this.showInfo(null);
    // Sealed again: the dial counts what is left (render) rather than giving away the year.
    this.nixie.show(null);
    this.app.renderSoon();
    if (focus) $("drawBtn").focus({ preventScroll: true });
    this.app.announce(t("Envelope closed."));
  }

  // ---------------------------------------------------------------- tonight's ticket
  paintHead(f) {
    this.app.closing?.ready().catch(() => {}); // Have the album ready by the time the film ends.
    const { catalog } = this.app,
      again = this.shown === f; // the same film's ticket (it has turned into its stub): what is known of it stays
    this.shown = f;
    $("ticketNumber").textContent = catalog.ticketNumber(f) + " / " + catalog.films.length;
    $("stubNo").textContent = "Nr " + catalog.ticketNumber(f);
    $("pickTitle").replaceChildren(...titleParts(f));
    this.fields = { ...(again ? this.fields : null), year: String(f.y), award: catalog.shelfOf(f) ? t(catalog.shelfOf(f).label) : "" };
    this.paintFields();
    this.engrave(f);
    $("watchLink").href = whereToWatch(f, this.store.settings.country);
    const line = catalog.oscarLine(f);
    setText("oscarLine", this.app.seagal ? line.replace(/^Lost to /, "Outgunned by ").replace(/^Beat /, "Took out ") : line);
    this.ticket.classList.toggle("win", catalog.isWinner(f));
    this.paintShelf();
    this.app.seagalTicket?.(f);
  }
  /**
   * The film's facts on the ticket, each under its name: the year and how it did (paintHead), then its
   * length, who directed it and what kind of film it is as they come in (showInfo). `more` adds to what is
   * known; an empty value takes a fact away. The names are Swedish, as the ticket's own print is; a screen
   * reader hears them in the page's language.
   */
  paintFields(more = {}) {
    Object.assign(this.fields, more);
    const { year, length, director, award, genre, cert, album, fika } = this.fields,
      seagal = this.app.seagal,
      english = seagal || this.app.giga; // neither prints its ticket in Swedish
    const rows = [
      ["year", "År", "Year", year],
      ["length", "Längd", seagal ? "Runtime" : "Length", length],
      ["director", "Regi", "Director", director],
      ["award", "Pris", seagal ? "Status" : "Award", award],
      ["genre", "Genre", "Genre", genre],
      ["cert", "Ålder", "Rated", cert],
      ["album", "Album", "Album", album],
    ].filter((row) => row[3]);
    const said = rows.map((row) => row[0] + "=" + row[3]).join("|") + (fika ? "|" + fika : "");
    if (said === this.fieldsSaid) return;
    this.fieldsSaid = said;
    const name = (sv, en) => (english ? h("dt", { text: en }) : swedish ? h("dt", { text: sv }) : h("dt", { title: en }, h("span", { lang: "sv", attrs: { "aria-hidden": "true" }, text: sv }), h("span", { class: "sr-only", text: en })));
    $("pickFields").replaceChildren(
      ...rows.map(([field, sv, en, value]) => h("div", { class: "t-field", dataset: { field } }, name(sv, en), h("dd", {}, value, field === "length" && fika ? h("small", { lang: english ? null : "sv", text: fika }) : null))),
    );
  }
  eyebrowFor(f) {
    const { catalog } = this.app;
    if (f.tri && f.ord > 1) return [this.sg("Nästa del", "Next operation", "Next part."), t("Next part")];
    if (catalog.isWinner(f)) return [this.sg("Kvällens vinnare", "High-value target", "Tonight's winner."), t("Tonight's winner")];
    return [this.sg("Kvällens film", "Tonight's target", "Tonight's film."), t("Tonight's film")];
  }
  /** Shows tonight's film. roll: roll the year dial (a real draw). */
  async displayCurrent({ animate = true, roll = false } = {}) {
    const f = this.store.currentFilm;
    if (!f) return;
    const paint = () => {
      this.clearStamp();
      this.clearFinale();
      this.clearInk();
      this.fresh = false;
      this.setMode("tonight");
      this.paintHead(f);
      const [eyebrow, title] = this.eyebrowFor(f);
      $("pickEyebrow").textContent = f.kind === "album" && this.app.seagal ? "Special assignment" : eyebrow;
      $("pickEyebrow").title = title;
      const parts = f.tri ? this.app.catalog.seriesParts(f.tri).length : 0;
      setText("pickNote", f.tri ? t("{series} counts as one ticket and plays in order. Part {n} of {parts}.", { series: this.app.catalog.series[f.tri], n: f.ord, parts }) : "");
      $("moreDetails").open = false;
      this.showInfo(f);
    };
    this.app.announce(t("Tonight’s film: {title}, {year}", { title: f.t, year: f.y }));
    // Drawing again with the ticket out: the old ticket goes back in before the new film is painted.
    if (animate && roll && this.open && !this.instant) await this.swap(f.y, paint);
    else {
      paint();
      await this.openStage({ animate, roll: roll ? f.y : null, year: f.y });
    }
    if (animate) {
      this.ticket.focus({ preventScroll: true });
      this.showTicket();
    }
    this.app.renderSoon();
  }
  /**
   * After a draw the ticket's buttons would sit under the fold, below the envelope. The page moves up as far
   * as it takes to show them, and never so far that the poster and the title leave: on a short screen the
   * ticket's head goes first, then the buttons wait a scroll away.
   */
  showTicket() {
    const key = this.mainButton();
    if (!key) return this.bringIntoView($("pickTitle"), this.ticket);
    const bar = document.querySelector(".appbar"),
      tabs = document.querySelector(".tabbar"),
      top = bar ? bar.getBoundingClientRect().bottom : 0,
      bottom = tabs?.getClientRects().length ? tabs.getBoundingClientRect().top : innerHeight;
    const need = key.getBoundingClientRect().bottom - (bottom - 10),
      heads = [$("pickEyebrow"), $("pickTitle"), $("posterWell")].filter((el) => el.getClientRects().length).map((el) => el.getBoundingClientRect().top),
      room = Math.min(...heads, this.ticket.getBoundingClientRect().top + 400) - (top + 10);
    // Where the button can't come up beside the title (a phone), the page stays where it is: the button
    // waits in the dock, above the tab bar (js/views/dock.js).
    if (need > room && this.app.dock.fits) return;
    const by = Math.min(need, room);
    if (by <= 0) return;
    const y = Math.max(0, scrollY + by);
    if (this.instant) window.scrollTo({ top: y, behavior: "instant" });
    else return this.glideTo(y);
  }
  /** The ticket's main button as the evening stands (paintMain), or failing that whichever of its buttons is there. */
  mainButton() {
    const there = (el) => el.getClientRects().length > 0;
    return [$("lightsDown"), $("markBtn")].find((el) => there(el) && el.classList.contains("btn-ink")) || [$("markBtn"), $("againBtn")].find(there) || null;
  }
  /**
   * One main button for the moment, the dark one: lights down before the film; once the film has begun, or
   * where there is no lights down (an album, the depot), the film marked as watched. The other stands in
   * outline. The acts say when the film has begun (js/views/acts.js).
   */
  paintMain() {
    const lights = $("lightsDown"),
      before = !lights.hidden && lights.dataset.act !== "on";
    lights.className = "btn " + (before ? "btn-ink" : "btn-paper");
    $("markBtn").className = "btn " + (before ? "btn-paper" : "btn-ink");
    this.app.dock?.render();
  }
  /** Scrolls so `el` shows between the app bar and the tab bar; if it has to move, `anchor` goes to the top. */
  bringIntoView(el, anchor = el) {
    const bar = document.querySelector(".appbar"),
      tabs = document.querySelector(".tabbar"),
      top = bar ? bar.getBoundingClientRect().bottom : 0,
      bottom = tabs?.getClientRects().length ? tabs.getBoundingClientRect().top : innerHeight,
      r = el.getBoundingClientRect();
    if (!r.height || (r.top >= top + 4 && r.bottom <= bottom - 4)) return;
    const y = Math.max(0, scrollY + anchor.getBoundingClientRect().top - top - 12);
    if (reduceMotion()) window.scrollTo({ top: y, behavior: "instant" });
    else return this.glideTo(y);
  }
  drawOrFinale() {
    if (this.busy) return this.skipAhead();
    if (allWatched(this.store.p, this.app.catalog)) return this.displayFinale();
    // A saved ticket is still in the envelope: opening it reveals that film, not a new one.
    if (!this.open && this.saved()) {
      // One from an earlier day: opening it answers "still on for tonight?".
      const { drawnOn } = this.store.p;
      if (drawnOn && drawnOn < defaultWatchDate()) this.store.keepTicket();
      return this.resume();
    }
    this.draw();
  }
  // Tonight's film, drawn earlier and not watched yet.
  saved() {
    const f = this.store.currentFilm;
    return !!f && !this.store.p.seen.has(f.id);
  }
  draw() {
    if (this.busy) return;
    // In GIGA the film on the ticket is the film: there is no drawing again (js/fun/giga.js).
    if (this.open && this.mode === "tonight" && this.saved() && this.app.gigaRefuse?.()) return;
    this.app.router.show("tonight", { focus: false });
    const r = this.store.draw();
    if (r.reason === "none") {
      if (allWatched(this.store.p, this.app.catalog)) this.displayFinale();
      else this.app.toast.show(t("No eligible films. Check your skipped ticket, adjust tonight’s filters, or check missing movie details."));
      return;
    }
    if (r.reason === "only") {
      this.app.toast.show(t("This is the only eligible ticket. Broaden the selection for another movie."));
      return;
    }
    this.app.horse.nod();
    this.app.seagalDeploy?.();
    this.displayCurrent({ animate: true, roll: true });
  }
  /** Opens a film from anywhere: a watched film shows its stub, anything else goes on tonight's ticket. */
  openFilm(id) {
    const f = this.app.catalog.byId.get(id);
    if (!f) return;
    const shown = this.app.router.show("tonight", { focus: false });
    if (this.store.p.seen.has(id)) this.showWatched(f);
    else {
      this.store.pick(id);
      this.displayCurrent({ animate: !this.open });
    }
    this.stageEl.scrollIntoView?.({ behavior: "auto", block: "start" });
    // If the ticket was already open, the page swap can hide the invoking button after the reveal.
    shown.then(() => requestAnimationFrame(() => {
      const active = document.activeElement;
      if (this.app.router.page !== "tonight" || !this.open || this.shown?.id !== id) return;
      if (active === document.body || active === $("main") || active.closest(".page[hidden]")) this.ticket.focus({ preventScroll: true });
    }));
  }
  resume() {
    const f = this.store.currentFilm;
    if (!f || this.store.p.seen.has(f.id)) return;
    this.app.router.show("tonight", { focus: false });
    // The reveal: the seal breaks and the dial rolls to the year, as for a new draw.
    this.displayCurrent({ animate: true, roll: !this.open });
  }
  /** Share: the ticket as an image, or a sealed invitation for a friend (SEAGAL and the finale share the image). */
  shareMenu() {
    const f = this.shown;
    if (!f) return;
    if (this.app.seagal || this.finale || !this.app.journeys) return this.app.share.ticket(f);
    this.app.journeys.shareChoice(f);
  }
  /**
   * "Seen it before": a film you saw before Kuvert. It goes in as watched with no date, so it never counts
   * toward your pace, and the envelope draws another (or a series' next part).
   */
  seenBefore() {
    const f = this.store.currentFilm;
    if (this.busy || !f || this.store.p.seen.has(f.id) || this.mode !== "tonight" || this.shown?.id !== f.id) return;
    const res = this.store.markSeen(f.id, true, { date: null });
    if (res.earned.length) this.app.horse.gallop();
    if (allWatched(this.store.p, this.app.catalog)) this.displayFinale();
    else if (res.next) this.displayCurrent({ animate: true, roll: true });
    else {
      this.draw();
      // Nothing left that fits tonight's filters: the envelope closes on the count instead.
      if (!this.store.currentFilm) this.close({ focus: false });
    }
    this.app.toast.show(this.app.seagal ? f.t + ": already neutralized. Off the clock." : t("{title} marked as seen before. It won't count toward your pace.", { title: f.t }), res.undo);
  }
  /**
   * The next day's "Watched it": a ticket drawn on an earlier evening and watched that evening. It opens
   * stamped, dated that evening, on its stars.
   */
  async watchedIt() {
    const f = this.store.currentFilm;
    if (this.busy || !f || this.store.p.seen.has(f.id)) return;
    const day = this.store.p.drawnOn || defaultWatchDate();
    const res = this.store.markSeen(f.id, true, { date: day });
    if (res.earned.length) this.app.horse.gallop();
    this.app.router.show("tonight", { focus: false });
    this.app.announce(t("{title} marked watched. How many stars?", { title: f.t }));
    await this.showWatched(f, { fresh: true, earned: res.earned });
    if (!this.fresh || this.shown !== f) return;
    this.showInk(res.earned);
    this.app.toast.show(t("{title} marked watched for {day}.", { title: f.t, day: fmtDay(day) }) + (res.next ? t(" Up next: {title}.", { title: res.next.t }) : ""), res.undo);
    if (!this.app.closing?.loaded?.ticket) await this.bringIntoView($("wpDone"), $("watchedPanel"));
    if (!$("watchedPanel").contains(document.activeElement)) this.stars.el.focus({ preventScroll: true });
    this.app.toast.keepClear($("wpDone"));
  }
  skip() {
    const r = this.store.skipCurrent();
    if (r.reason === "busy") return this.app.toast.show(t("Watch your skipped film before skipping another."));
    if (!r.undo) return;
    this.syncPick();
    this.app.toast.show(t("{title} moved to Skipped.", { title: r.film.t }), r.undo);
    $("drawBtn").focus();
  }
  putBack() {
    const f = this.store.currentFilm;
    const undo = this.store.putBack();
    if (!undo) return;
    this.syncPick();
    this.app.toast.show(t("{title} is back in the envelope.", { title: f.t }), undo);
    $("drawBtn").focus();
  }
  /** After any change that may move tonight's ticket (undo, restore, sync, a toggle in the Library). */
  syncPick() {
    this.app.closing?.loaded?.reset();
    this.clearStamp();
    this.clearInk();
    this.clearFinale();
    const f = this.store.currentFilm;
    if (f && !this.store.p.seen.has(f.id)) {
      if (this.open) this.displayCurrent({ animate: false });
      else {
        this.nixie.show(null);
        this.app.renderSoon();
      }
    } else {
      this.shown = null;
      this.fresh = false;
      this.setMode("tonight");
      this.showInfo(null);
      this.setOpen(false);
      this.nixie.show(null);
    }
  }

  // ---------------------------------------------------------------- watching
  /** Mark as watched on tonight's ticket: SEDD lands, and the ticket stays open so you can rate it. */
  async markWatched() {
    const f = this.store.currentFilm;
    if (!f || this.store.p.seen.has(f.id)) return;
    const holdCard = this.open;
    if (holdCard) {
      this.clearStamp();
      this.infoReq++;
      this.infoController?.abort();
      this.ticket.focus({ preventScroll: true });
    }
    const res = this.store.markSeen(f.id, true);
    if (res.earned.length) this.app.horse.gallop();
    this.app.announce(t("{title} marked watched. How many stars?", { title: f.t }));
    if (holdCard) {
      this.app.toast.show(this.sg("Sedd! ", "", "") + t("{title} marked watched.", { title: f.t }) + (res.next ? t(" Up next: {title}.", { title: res.next.t }) : ""), res.undo);
      await this.showWatched(f, { fresh: true, earned: res.earned });
      if (!this.fresh || this.shown !== f) return;
      this.showInk(res.earned);
      if (!$("watchedPanel").contains(document.activeElement)) this.stars.el.focus({ preventScroll: true });
      // The stars and Done stay clear of the "Sedd!" toast.
      this.app.toast.keepClear($("wpDone"));
    } else {
      this.syncPick();
      this.watchedNotice(f, res);
      $("drawBtn").focus();
    }
  }
  // The toast after marking a film watched outside its ticket.
  watchedNotice(f, res) {
    const d = this.store.p.dates[f.id];
    this.app.toast.show(
      t(d ? "{title} marked watched for {day}." : "{title} marked watched.", { title: f.t, day: d ? fmtDay(d) : "" }) +
        (res.next ? t(" Up next: {title}.", { title: res.next.t }) : "") +
        (res.earned.length ? t(" Milestone: {names}.", { names: res.earned.map((c) => t(c.title)).join(", ") }) : ""),
      res.undo,
      { action: { label: t("Change date"), run: () => this.store.p.seen.has(f.id) && this.app.dialogs.editDate(f.id) } },
    );
    if (allWatched(this.store.p, this.app.catalog)) this.displayFinale({ focus: false });
  }
  /** The watched/unwatched tick anywhere in the app. before: seen before Kuvert, so it goes in undated. */
  toggleSeen(id, { before = false } = {}) {
    const f = this.app.catalog.byId.get(id);
    const on = !this.store.p.seen.has(id);
    const res = this.store.markSeen(id, on, on && before ? { date: null } : {});
    if (res.earned.length) this.app.horse.gallop();
    if (res.wasCurrent || (!on && this.finale)) this.syncPick();
    if (!on && this.shown?.id === id && this.mode === "watched") this.close({ focus: false });
    if (on && before) {
      this.app.toast.show(this.app.seagal ? f.t + ": already neutralized." : t("{title} marked as seen before.", { title: f.t }), res.undo);
      if (allWatched(this.store.p, this.app.catalog)) this.displayFinale({ focus: false });
    } else if (on) this.watchedNotice(f, res);
    else this.app.toast.show(t("{title} marked unwatched.", { title: f.t }), res.undo);
  }
  setMode(mode) {
    this.app.closing?.loaded?.reset();
    this.mode = mode;
    const watched = mode === "watched";
    this.ticket.classList.toggle("watched", watched);
    $("watchedPanel").hidden = !watched;
    if (watched) ["finishEstimate", "intermission", "pickProv", "pickNote"].forEach((id) => ($(id).hidden = true));
    // A stub has its own buttons: the ticket's docked one steps aside with the change, not a frame later.
    this.app.dock?.render();
  }
  // Shows a watched film's stub: stamp, stars, date, rank and verdict.
  async showWatched(film, { fresh = false, earned = [], placed = false } = {}) {
    this.clearStamp();
    this.clearFinale();
    if (!fresh) this.clearInk();
    this.fresh = fresh;
    this.paintHead(film);
    $("pickEyebrow").textContent = this.sg("Sedd", "Neutralized", "Watched.");
    $("pickEyebrow").title = t("Watched");
    const wasOpen = this.open;
    if (!fresh || !wasOpen) this.showInfo(film);
    this.setMode("watched");
    if (fresh) $("pickPremise").hidden = true;
    this.showExtras(!fresh);
    // Leave the ordinary stub usable if the extra artwork couldn't be fetched.
    if (fresh && this.app.closing) {
      let closing = this.app.closing.loaded;
      if (!closing) {
        this.renderWatched();
        closing = await this.app.closing.ready().catch(() => null);
      }
      if (!this.fresh || this.shown !== film || this.mode !== "watched") return;
      // A slow fetch mustn't take the editor away from someone already using the stub.
      if (!$("watchedPanel").contains(document.activeElement)) closing?.begin(film, earned, placed);
    }
    this.renderWatched();
    const closing = this.app.closing?.loaded?.ticket;
    if (!wasOpen) await this.openStage({ animate: !closing, year: film.y });
    else this.nixie.show(film.y);
    if (this.shown !== film || this.mode !== "watched") return;
    if (fresh) {
      this.ticket.classList.remove("stamped");
      void this.ticket.offsetWidth;
      this.ticket.classList.add("stamped");
      this.app.play("stamp", 60);
    }
    if (closing) this.app.closing.reveal();
    else if (!$("watchedPanel").contains(document.activeElement)) this.ticket.focus({ preventScroll: true });
    if (!fresh) this.app.announce(t("Your ticket for {title}.", { title: film.t }));
    this.app.renderSoon();
  }
  /** The stub's extras (ranking, verdict, note, share): folded away on the night itself. */
  showExtras(open) {
    $("wpExtras").hidden = !open;
    $("wpMore").setAttribute("aria-expanded", String(open));
    $("wpMore").classList.toggle("open", open);
  }
  finishWatched() {
    const wasFresh = this.fresh;
    if (wasFresh && this.app.closing?.loaded?.ticket && !this.saved() && !allWatched(this.store.p, this.app.catalog))
      return this.app.closing.finish();
    this.fresh = false;
    this.clearInk();
    this.setMode("tonight");
    if (allWatched(this.store.p, this.app.catalog)) return this.displayFinale();
    const cur = this.store.currentFilm;
    if (wasFresh && cur && !this.store.p.seen.has(cur.id)) return this.displayCurrent({ animate: true });
    this.shown = null;
    this.close();
  }
  rate(id, rating) {
    const was = this.store.rate(id, rating);
    this.renderWatched();
    // Five stars earns a gold seal, pressed on as you give it.
    if (rating === 5 && was !== 5 && !$("goldSeal").hidden) {
      $("goldSeal").classList.remove("landing");
      void $("goldSeal").offsetWidth;
      $("goldSeal").classList.add("landing");
      this.app.play("seal");
    }
    if (rating !== was) this.app.horse.react(rating);
    this.app.announce(rating ? this.app.catalog.byId.get(id).t + ": " + t(rating === 1 ? "1 star." : "{n} stars.", { n: decimal(rating) }) : t("Rating cleared."));
  }
  renderWatched() {
    const f = this.shown;
    if (!f || this.mode !== "watched") return;
    const { store, catalog } = this.app,
      p = store.p,
      id = f.id,
      r = p.reviews[id]?.rating ?? null;
    $("wpHeading").textContent = this.fresh ? this.sg("Hur var den?", "Threat assessment", "Verdict.") : this.sg("Din biljett", "Threat level", "Your verdict.");
    $("wpHeading").title = t(this.fresh ? "How was it?" : "Your ticket");
    const lb = !r && p.lbx[id]?.rating ? p.lbx[id].rating : null;
    $("wpSub").replaceChildren(
      this.fresh ? this.sg("How was it? Tap a star, or its left half for a half star.", "Rate the threat.", "Whole stars. No halves.") : this.sg("Change your stars any time.", "Reassess any time.", "A verdict can change. Rarely."),
      ...(lb ? [" ", h("button", { class: "link", type: "button", text: t("Use your Letterboxd {stars}", { stars: starText(lb) }), on: { click: () => this.rate(id, lb) } })] : []),
    );
    this.stars.setValue(r);
    $("wpClear").hidden = r === null;
    const word = this.app.seagal ? null : (this.app.gigaWord?.(r) ?? ratingWord(r));
    $("ratingWord").replaceChildren(...(word ? [h("i", { lang: this.app.giga ? "en" : "sv", text: word[0] }), word[1] ? t(" " + word[1]) : ""] : []));
    $("goldSeal").hidden = this.app.seagal || r !== 5;
    $("wpWhen").textContent = p.dates[id] ? t("Watched {day}", { day: dayLong(p.dates[id]) }) : t("No watch date yet");
    $("wpDate").textContent = t(p.dates[id] ? "Change date" : "Add the date");
    const rank = p.rankings.filter((x) => p.seen.has(x)),
      at = rank.indexOf(id);
    $("wpRank").hidden = false;
    // Stars put a film in your ranking (js/state/store.js); a film without them waits for its stars.
    if (at < 0 && r === null) $("wpRank").replaceChildren(t("Stars put it in your ranking."));
    else $("wpRank").replaceChildren(
      at >= 0 ? t("#{n} of {total} in your ranking · ", { n: at + 1, total: rank.length }) : t("Not in your ranking yet · "),
      h("button", {
        class: "link",
        type: "button",
        text: t(at >= 0 ? "See ranking" : "Add to ranking"),
        on: {
          click: () => {
            if (at >= 0) {
              this.app.router.show("stats", { focus: false });
              $("rankSection").scrollIntoView({ block: "start" });
            } else {
              const undo = store.placeInRanking(id);
              this.renderWatched();
              this.app.toast.show(t("{title} added to your ranking at #{n}.", { title: f.t, n: store.p.rankings.indexOf(id) + 1 }), undo);
            }
          },
        },
      }),
    );
    const winner = catalog.isWinner(f);
    $("wpVerdict").hidden = !winner;
    if (winner) {
      $("wpVerdictLabel").textContent = catalog.prize ? t("Deserved {prize}?", { prize: catalog.prize }) : t("Deserved the win?");
      $("wpVerdictGroup").replaceChildren(
        ...VERDICTS.map(([value, label]) =>
          h("button", {
            class: "verdict-btn v-" + value,
            type: "button",
            text: t(label),
            attrs: { "aria-pressed": String(p.verdicts[id] === value) },
            dataset: { key: "wpverdict-" + value },
            on: { click: () => this.app.setVerdict(id, value, { quiet: true }) },
          }),
        ),
      );
      this.app.fillShouldHaveWon($("wpShould"), $("wpShouldWrap"), f);
    }
    const note = p.reviews[id]?.note || "";
    $("wpNote").hidden = !note;
    $("wpNote").textContent = note.length > 220 ? note.slice(0, 217) + "…" : note;
    $("wpNoteLabel").textContent = t(note || p.reviews[id]?.moment ? "Edit note" : "Add a note");
    // The full editor handles both fields. The compact stub still asks for the first line.
    $("wpLineWrap").hidden = !this.fresh;
    const closing = this.app.closing?.loaded;
    if (!closing?.ticket && document.activeElement !== $("wpLine")) $("wpLine").value = note.split("\n")[0];
    const cur = store.currentFilm;
    const next = this.fresh && cur && cur.id !== id && !p.seen.has(cur.id) ? cur : null;
    if (!this.fresh) $("wpDone").textContent = t("Close");
    else if (next) $("wpDone").textContent = t("Next: {title}", { title: next.t });
    else if (allWatched(p, catalog)) $("wpDone").textContent = t("See your final ticket");
    else $("wpDone").textContent = t(closing?.ticket ? "Finish" : "Done");
    closing?.render();
  }
  /** The one line on the stub becomes the first line of the film's note; anything written under it stays. */
  saveLine() {
    const f = this.shown;
    if (!f || this.mode !== "watched") return;
    if (this.app.closing?.loaded?.ticket) return this.app.closing.save();
    const review = this.store.p.reviews[f.id] || {},
      line = $("wpLine").value.replace(/\s+/g, " ").trim(),
      rest = (review.note || "").split("\n").slice(1),
      note = [line, ...rest].join("\n").trim();
    if (note === (review.note || "")) return;
    this.store.saveReview(f.id, { note, rating: review.rating ?? null });
    this.renderWatched();
  }
  paintShelf() {
    const f = this.shown,
      b = $("shelfBtn");
    b.hidden = !f;
    if (!f) return;
    const on = this.store.p.shelf.has(f.id);
    b.setAttribute("aria-pressed", String(on));
    $("shelfBtnText").textContent = t(on ? "On my shelf" : "I own this on disc");
    b.title = t(on ? "Take it off your shelf" : "Add it to your shelf of discs");
  }
  clearStamp() {
    this.ticket.classList.remove("stamped");
  }
  showInk(cards) {
    if (!cards.length) return;
    $("milestoneInkName").textContent = t(cards[0].title) + (cards.length > 1 ? " +" + (cards.length - 1) : "");
    const ink = $("milestoneInk");
    ink.hidden = false;
    ink.classList.remove("landing");
    void ink.offsetWidth;
    ink.classList.add("landing");
    this.app.play("stamp", 280);
    this.app.announce(t(cards.length === 1 ? "Milestone earned: {names}." : "Milestones earned: {names}.", { names: cards.map((c) => t(c.title)).join(", ") }));
  }
  clearInk() {
    $("milestoneInk").hidden = true;
    $("milestoneInk").classList.remove("landing");
  }

  // ---------------------------------------------------------------- the last ticket
  clearFinale() {
    this.finale = false;
    this.ticket.classList.remove("finale-ticket");
    $("finale").hidden = true;
    this.ticket.setAttribute("aria-label", t("Tonight’s film"));
  }
  async displayFinale({ focus = true } = {}) {
    const { store, catalog } = this.app;
    if (!allWatched(store.p, catalog)) return;
    this.clearStamp();
    this.clearInk();
    this.fresh = false;
    this.setMode("tonight");
    this.shown = null;
    this.showInfo(null);
    this.finale = true;
    this.ticket.classList.remove("win");
    this.ticket.classList.add("finale-ticket");
    this.ticket.setAttribute("aria-label", t("Your completed Kuvert watchthrough"));
    $("finale").hidden = false;
    $("ticketNumber").textContent = catalog.films.length + " / " + catalog.films.length;
    this.updateFinale();
    await this.openStage({ animate: !this.open, year: this.nixie.value });
    this.app.announce(t("All {n} films watched. Your final ticket is ready.", { n: catalog.films.length }));
    this.app.confetti();
    this.app.play("seal");
    if (focus) this.ticket.focus({ preventScroll: true });
  }
  updateFinale() {
    const data = finaleData(this.store.p, this.app.catalog);
    $("viewFinale").hidden = !data;
    $("finaleHorse").hidden = !data || this.app.seagal;
    if (!this.finale) return;
    if (!data) {
      this.clearFinale();
      this.setOpen(false);
      return;
    }
    const dateText = (v) => (v ? dateFull(v) : t("Not recorded"));
    $("finaleFirst").textContent = dateText(data.first);
    $("finaleLast").textContent = dateText(data.last);
    $("finaleDateNote").textContent =
      data.dated === data.total
        ? t("Every watch has a recorded date.")
        : data.dated
          ? t("Dates are recorded for {n} of {total} films. This range covers those records only.", { n: data.dated, total: data.total })
          : t("No watch dates were recorded. Your complete watchthrough still counts.");
    $("finaleRuntimeRow").hidden = data.minutes === null;
    $("finaleRuntime").textContent = data.minutes === null ? "" : t("{h}h {m}m", { h: Math.floor(data.minutes / 60), m: Math.round(data.minutes % 60) });
    $("finaleRuntimeNote").textContent =
      data.minutes === null ? t("Total running time will appear when every film has a runtime.") : t("The combined running time of all {n} films.", { n: data.total });
  }

  // ---------------------------------------------------------------- film details from TMDB
  /** What the film is about, in one line. The night's own stub goes without: there the stars come first. */
  async paintPremise(f, req) {
    const el = $("pickPremise");
    el.hidden = true;
    if (!f || f.kind === "album") return;
    const line = (await premises())[f.id];
    if (req !== this.infoReq || !line) return;
    el.textContent = line;
    el.hidden = this.mode === "watched" && this.fresh;
  }
  async showInfo(f) {
    const well = $("posterWell");
    well.querySelectorAll(".film-card-title,.film-card-year").forEach(el => el.remove());
    const art = this.artwork.open(f);
    const req = ++this.infoReq,
      { details, seagal } = this.app;
    this.infoController?.abort();
    this.infoController = new AbortController();
    const signal = this.infoController.signal;
    for (const id of ["backdropBtn", "pickTag", "pickCredits", "pickMoney", "pickProv", "lbxBtn", "changeMatch", "retryInfo", "matchChoices", "tmdbHint"]) $(id).hidden = true;
    this.paintFields({ length: "", director: "", genre: "", cert: "", album: "", fika: "" });
    $("matchChoices").replaceChildren();
    $("infoStatus").textContent = "";
    this.ticket.classList.remove("loading", "no-details");
    $("moreDetails").hidden = !f;
    this.app.seagalCassette?.(f);
    this.paintPremise(f, req);
    if (!f) return;
    // What Kuvert knows about the film (js/state/facts.js) may still be on its way just after the start.
    await this.app.facts;
    if (req !== this.infoReq) return;
    if (f.kind === "album") {
      // An album on the list: nothing to look up on TMDB.
      this.ticket.classList.add("no-details");
      $("moreDetails").hidden = true;
      this.paintFields({ album: t("Listen start to finish") });
      return;
    }
    const basic = this.app.journeys && metadataFor(f.id);
    const runtime = this.store.p.runtimes[f.id];
    this.paintFields({ length: runtime ? runtime + " min" : "", director: basic?.director || "" });
    // Show local facts immediately, even on a first visit while the prints are
    // downloading. Only the current ticket may update the artwork or start TMDB.
    await art;
    if (req !== this.infoReq) return;
    well.append(h("span", {class:"film-card-title",text:f.t,attrs:{"aria-hidden":"true"}}),h("span",{class:"film-card-year",text:String(f.y),attrs:{"aria-hidden":"true"}}));
    this.fitCard();
    const poster = this.store.posterPath(f.id);
    if (this.artwork.print || !details.connected) this.artwork.setSource(poster);
    if (!details.connected) {
      // The list's own poster still shows; the rest needs a TMDB key, which Film details mentions quietly.
      if (!poster && !this.artwork.print) this.ticket.classList.add("no-details");
      $("tmdbHint").hidden = false;
      return;
    }
    $("infoStatus").textContent = seagal ? ["Consulting ponytail…", "Calibrating aikido…", "Decrypting case file…", "Waking the body double…"][Math.floor(Math.random() * 4)] : t("Loading movie details…");
    this.ticket.classList.add("loading");
    try {
      const d = await details.fetchInfo(f, signal);
      if (req !== this.infoReq) return;
      this.ticket.classList.remove("loading");
      if (d.choices) {
        $("infoStatus").textContent = t(d.choices.length ? "Choose the correct movie once to remember its match." : "No movie match found. Try again or use Change movie match after connecting.");
        this.matchButtons(f, d.choices, { forget: false });
        if (!d.choices.length) $("retryInfo").hidden = false;
        this.app.renderSoon();
        return;
      }
      $("infoStatus").textContent = "";
      this.artwork.setSource(d.poster_path || this.store.posterPath(f.id));
      $("backdropBtn").hidden = !d.backdrop_path;
      this.image($("backdrop"), d.backdrop_path, "w780", t("{title} backdrop", { title: f.t }));
      const country = this.store.settings.country;
      const releases = d.release_dates?.results?.find((r) => r.iso_3166_1 === country)?.release_dates || [];
      const cert = releases.find((r) => r.certification)?.certification;
      const dir = (d.credits?.crew || []).filter((c) => c.job === "Director").map((c) => c.name).join(", "),
        cast = (d.credits?.cast || []).slice(0, 4).map((c) => c.name).join(", ");
      this.paintFields({
        length: d.runtime ? d.runtime + " min" : this.fields.length,
        director: dir || this.fields.director,
        genre: (d.genres || []).slice(0, 3).map((g) => t(g.name)).join(" · "),
        cert: cert || "",
        fika: d.runtime >= 160 ? this.sg("planera en fika", "extraction will require a sandwich", "No intermission.") : "",
      });
      setText("pickTag", d.tagline);
      setText("pickCredits", [dir ? t("dir. {names}", { names: dir }) : null, cast ? t("with {names}", { names: cast }) : null].filter(Boolean).join(" · "));
      setText("pickMoney", [d.budget ? t("Budget {money}", { money: fmtMoney(d.budget) }) : null, d.revenue ? t("Box office {money}", { money: fmtMoney(d.revenue) }) : null].filter(Boolean).join(" · "));
      const p = d["watch/providers"]?.results?.[country] || {};
      const names = (a) => [...new Set((a || []).map((x) => x.provider_name))].join(", ");
      const offers = [
        p.flatrate?.length ? t("Stream: {names}", { names: names(p.flatrate) }) : null,
        p.free?.length ? t("Free: {names}", { names: names(p.free) }) : null,
        p.ads?.length ? t("With ads: {names}", { names: names(p.ads) }) : null,
        p.rent?.length ? t("Rent: {names}", { names: names(p.rent) }) : null,
        p.buy?.length ? t("Buy: {names}", { names: names(p.buy) }) : null,
      ].filter(Boolean);
      const prov = $("pickProv");
      prov.replaceChildren((offers.length ? offers.join(" · ") : t("No listed availability")) + " · " + country);
      if (p.link) {
        try {
          const u = new URL(p.link);
          if (u.protocol === "https:" && u.hostname.endsWith("themoviedb.org"))
            prov.append(" · ", h("a", { href: u.href, target: "_blank", rel: "noopener", text: t("Check availability") }));
        } catch {}
      }
      prov.hidden = this.mode === "watched";
      $("lbxBtn").href = "https://letterboxd.com/tmdb/" + d.id;
      $("lbxBtn").hidden = false;
      $("moreDetails").hidden = false;
      $("changeMatch").hidden = false;
      this.app.renderSoon();
    } catch (e) {
      if (req !== this.infoReq) return;
      this.ticket.classList.remove("loading");
      $("infoStatus").textContent = e.name === "AbortError" ? t("Movie details timed out. Try again.") : t(e.message);
      $("retryInfo").hidden = false;
    }
  }
  /**
   * The ticket's paper stock, by the film's decade, and its engraving: a band of woven lines under the
   * head and a rosette in the paper, drawn from the film's id (js/ui/engraving.js). Each film has its own.
   */
  engrave(f) {
    this.ticket.dataset.stock = stockOf(f.y);
    if (this.engraved === f.id) return;
    this.engraved = f.id;
    const { band, rosette } = engraving(f.id);
    $("ticketBand").replaceChildren(s("svg", { viewBox: "0 0 600 12", preserveAspectRatio: "none" }, ...band.map((d) => s("path", { d }))));
    $("ticketEngrave").replaceChildren(s("svg", { class: "t-rosette", viewBox: "0 0 200 200" }, ...rosette.map((d) => s("path", { d }))));
  }
  image(el, path, size, label) {
    if (!path) {
      el.hidden = true;
      el.removeAttribute("src");
      el.dataset.big = "";
      return;
    }
    el.hidden = false;
    el.crossOrigin = "anonymous";
    el.src = imageUrl(size, path);
    el.dataset.big = imageUrl("original", path);
    el.alt = label;
    el.onerror = () => (el.hidden = true);
  }
  matchButtons(f, choices, { forget }) {
    $("matchChoices").hidden = false;
    $("matchChoices").replaceChildren(
      ...choices.map((choice) =>
        h("button", {
          class: "btn btn-paper btn-sm",
          type: "button",
          text: choice.title + " · " + ((choice.release_date || "").slice(0, 4) || t("Year unknown")),
          on: {
            click: () => {
              this.store.setMatch(f.id, choice.id, { forget });
              this.app.details.cache.clear();
              this.showInfo(f);
              this.app.renderSoon();
            },
          },
        }),
      ),
    );
  }
  async changeMatch() {
    const f = this.shown;
    if (!f) return;
    const req = ++this.infoReq;
    this.infoController?.abort();
    $("infoStatus").textContent = t("Finding movie matches…");
    try {
      const data = await this.app.details.search(f.orig ?? f.t);
      if (req !== this.infoReq) return;
      this.matchButtons(f, (data.results || []).slice(0, 8), { forget: true });
      $("infoStatus").textContent = t(data.results?.length ? "Choose the correct movie." : "No matching movies found.");
    } catch {
      $("infoStatus").textContent = t("Could not load matches. Try again.");
    }
  }

  // ---------------------------------------------------------------- every render
  render() {
    const { store, catalog, seagal } = this.app,
      p = store.p;
    const units = store.units(),
      cur = store.currentFilm,
      other = units.some((u) => u.film.id !== cur?.id),
      open = this.open,
      all = allWatched(p, catalog);
    // The envelope keeps a mark for each milestone earned.
    const marks = seagal ? [] : envelopeMarks(p, catalog),
      marked = marks.map((m) => m.kind + m.n).join();
    if (marked !== this.marked) {
      this.marked = marked;
      $("envMarks").replaceChildren(...marks.map(envelopeMark));
    }
    // Draw button, envelope and ticket actions.
    const draw = $("drawBtn");
    draw.hidden = open;
    const saved = this.saved();
    this.stageEl.toggleAttribute("data-kept", saved && !open && !this.busy);
    draw.disabled = !saved && p.seen.size < catalog.films.length && (!units.length || (!!cur && !other));
    $("drawMain").textContent = all ? this.sg("Se slutbiljetten", "Final debrief") : saved ? this.sg("Öppna biljetten", "Resume mission", "Draw.") : this.sg("Öppna kuvertet", "Deploy", "Draw.");
    $("drawMain").lang = seagal || this.app.giga ? "en" : "sv";
    // On an ordinary evening the button's second line says how many films are left. Tonight's filters, a
    // group night and the depot have more to say about it, in a line of their own (js/views/evening.js).
    this.countFolded = !seagal && !all && !saved && !this.app.group?.on && !hasActiveFilters(store.settings);
    $("drawSub").textContent = seagal ? "" : this.app.giga ? (all ? "The last ticket." : saved ? "Your film is waiting." : units.length + " left.") : all ? t("Your final ticket") : saved ? t("Resume your ticket") : this.countFolded ? t("Open the envelope · {tickets}", { tickets: plural(units.length, "ticket") }) : t("Open the envelope");
    $("drawSub").hidden = !$("drawSub").textContent;
    $("envelopeOpen").disabled = draw.disabled;
    $("envelopeOpen").setAttribute(
      "aria-label",
      all ? t("Open your final ticket") : saved ? this.sg("Öppna kuvertet: open your saved ticket", "Open the case file: your active mission") : this.sg("Öppna kuvertet: draw a movie", "Open the case file: deploy a movie"),
    );
    $("againBtn").disabled = !other;
    $("againBtn").title = t(other ? "Draw another movie" : "No other eligible ticket");
    $("markBtn").hidden = !cur || p.seen.has(cur.id) || this.mode !== "tonight" || this.finale;
    $("againBtn").hidden = this.finale;
    const skip = $("skipBtn");
    skip.hidden = !cur || p.seen.has(cur.id);
    skip.disabled = p.skipped.size > 0;
    skip.textContent = cur && p.skipped.has(cur.id) ? this.sg("Set aside", "Cowardice") : p.skipped.size ? this.sg("Watch skipped film first", "Finish your last act of cowardice") : this.sg("Set aside", "Cowardice");
    skip.title = p.skipped.size ? t("Finish your skipped film before skipping another.") : "";
    const onTicket = !!cur && this.shown?.id === cur.id && this.mode === "tonight" && !this.finale && !p.seen.has(cur.id);
    $("saveForTonight").hidden = !onTicket || seagal || this.app.giga || cur.kind === "album";
    $("seenBefore").hidden = !onTicket || cur.kind === "album";
    $("watchLink").hidden = !onTicket || cur.kind === "album";
    // The evening's own controls (a start time, lights down) are on the ticket from the moment it is out;
    // what they do arrives with the acts (js/views/acts.js), which also say when the film has begun.
    $("showtime").hidden = $("lightsDown").hidden = !onTicket || !open || cur.kind === "album" || seagal;
    this.paintMain();
    // Moods on the ticket.
    const f = this.shown,
      tags = f ? store.moodsFor(f.id) : [];
    $("moodTags").hidden = !f || !tags.length || this.finale;
    $("moodTags").replaceChildren(...tags.map((tag) => h("span", { text: t(tag) })));
    const own = f && Object.hasOwn(p.moods, f.id);
    $("moodSource").textContent = t(own ? "Your mood tags" : tags.length ? "Suggested from genres · adjust to your taste" : "Add mood tags to describe this film");
    // Weekly streak punched into the ticket.
    const punches = $("punches"),
      n = seagal ? 0 : this.app.streak(),
      shown = Math.min(n, 8);
    punches.hidden = !n;
    // The holes, and in words what they count: on a phone there is no hover to explain them.
    punches.replaceChildren(...Array.from({ length: shown }, () => h("i")), h("span", { text: n === 1 ? t("1 week so far") : t("{weeks} in a row", { weeks: plural(n, "week") }) }));
    punches.setAttribute("aria-label", t("{weeks} in a row with a film", { weeks: plural(n, "week") }));
    punches.title = punches.getAttribute("aria-label");
    this.paintShelf();
    if (this.mode === "watched") this.renderWatched();
    this.updateFinale();
    // With the envelope closed the dial never shows a year (a saved ticket's would give it away): it counts
    // the films left in the draw, and goes dark when there is nothing left to count.
    if (!open && !this.busy)
      this.nixie.count(all ? null : units.length, {
        label: seagal ? "Live" : this.app.giga ? "Left" : "Kvar",
        says: seagal ? units.length + " live targets" : t(hasActiveFilters(store.settings) ? (units.length === 1 ? "1 ticket fits tonight’s filters" : "{tickets} fit tonight’s filters") : "{tickets} left in the envelope", { tickets: plural(units.length, "ticket") }),
      });
  }
}

