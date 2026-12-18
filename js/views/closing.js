// Kvällens slut. Marking a film watched already earned the stamp. Moving it between
// the ticket and album, or coming back from the sealed envelope, never writes a watch.
import { $, h, s, icon, mark } from "../ui/dom.js";
import { t } from "../i18n/index.js";
import { titleParts } from "../i18n/titles.js";
import { MAX_MOMENT } from "../compat/validate.js";
import { dateFull } from "../state/dates.js";
import { stampValue } from "../state/stats.js";
import { filmStamp, updateStamp, theatre, envelope } from "./closing-stamp.js";
import { closingAlbum } from "./closing-album.js";

const reactions = ["", "Nja…", "Inte för mig", "Nåja…", "Sådär", "Helt okej", "Bra!", "Riktigt bra!", "Fantastisk!", "Strålande!", "Mästerverk!"];
const button = (cls, click, ...children) => h("button", { class: cls, type: "button", on: { click } }, children);
const drawing = (d, cls) => s("svg", { class: cls, viewBox: "0 0 24 24", "aria-hidden": "true" },
  s("path", { d, fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linejoin": "round", "stroke-linecap": "round" }));
const book = () => drawing("M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21M6 9H8M6 13H8M16 9H18M16 13H18");
const arrow = () => drawing("M3 12H21M14 5L21 12L14 19", "ks-arrow");

export class Closing {
  constructor(app) {
    this.app = app;
    this.scene = h("div", { class: "ks-stage" });
    this.root = h("div", { id: "kv-close", hidden: true }, this.scene);
    $("stage").before(this.root);
    this.root.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.target === $("wpLine")) return;
      if (this.spread) this.back();
      else if (!this.ticket) this.dismiss();
      else return;
      event.preventDefault();
    });
  }

  begin(film, earned, placed) {
    this.film = film;
    this.earned = earned;
    this.placed = placed;
    this.field = "note";
    this.stamp = filmStamp(this.app.store.p, film);
    this.home = h("div", { class: "ks-home" }, this.stamp);
    this.date = h("time");
    this.facts = h("p", { class: "ks-facts" });
    const title = h("h2", { id: "ks-title", class: film.t.length > 22 ? "ks-long" : "" }, titleParts(film));
    const meta = h("div", { class: "ks-meta" },
      h("span", { class: "ks-kicker", lang: "sv" }, mark("crowns", "crowns", "0 0 24 20"), "Kvällens slut"), this.date);
    const { envelope, store } = this.app;
    const collected = envelope && this.app.catalog.films.every(f => store.p.seen.has(f.id));
    const returnToPost = envelope && button("ks-collection", async () => {
      $("wpLine").blur();
      await this.app.router.show("journeys");
      if (this.app.router.page !== "journeys") return;
      const journeys = this.app.journeys.loaded;
      if (collected) journeys.collection.show("passport", envelope.id);
      else journeys.preview(envelope);
    }, icon(collected ? "check" : "mail"), collected ? t("Stamp earned · Film passport") : t("Back to programme"), arrow());
    const panel = $("watchedPanel");
    this.ticket = h("article", { class: "ks-ticket", attrs: { "aria-labelledby": title.id } },
      h("div", { class: "ks-paper" }),
      h("div", { class: "ks-stub" }, this.home),
      h("div", { class: "ks-panel" }, h("header", {}, meta, title, this.facts, returnToPost), panel));
    this.scene.dataset.view = "ticket";
    this.scene.replaceChildren(theatre(), this.ticket);

    // Keep the same accessible slider, date dialog, verdict, ranking and share actions
    // as the saved stub. The inline editor uses the same fields as the full review.
    this.praise = h("span", { class: "ks-praise", lang: "sv", attrs: { "aria-hidden": "true" } });
    this.count = h("span", { class: "ks-count", attrs: { "aria-hidden": "true" } });
    $("wpHeading").after(this.praise);
    $("ticketStars").after(this.count);
    this.tabs = h("div", { class: "ks-tabs" },
      button("", () => this.select("note"), icon("note"), t("My note")),
      button("", () => this.select("moment"), icon("film"), t("Favorite moment")));
    $("wpLineWrap").before(this.tabs);
    $("wpLine").rows = 2;
    $("wpClear").textContent = t("Clear");
    $("wpMoreLabel").textContent = t("More options");
    this.addLabel = h("span");
    this.add = button("ks-primary", () => this.album(), book(), this.addLabel, arrow());
    this.actions = $("wpDone").parentNode;
    this.actions.classList.add("ks-actions");
    this.actions.prepend(this.add);
    $("wpDone").classList.add("ks-quiet");
    $("wpDate").after($("wpMore"));
    this.actions.after($("wpDate").parentNode);
    $("ticketStars").setAttribute("aria-describedby", "wpSub");
    this.root.hidden = false;
  }

  reveal() {
    if (this.app.router.page !== "tonight") return;
    this.root.scrollIntoView({ block: "start", behavior: "instant" });
    $("ticketStars").focus({ preventScroll: true });
  }

  render() {
    if (!this.ticket) return;
    const { store: { p }, stage } = this.app;
    const id = this.film.id, day = p.dates[id], review = p.reviews[id], r = review?.rating;
    updateStamp(this.stamp, p, this.film);
    this.date.hidden = !day;
    if (day) {
      this.date.dateTime = day;
      this.date.textContent = dateFull(day);
    }
    const minutes = p.runtimes[id];
    const duration = minutes >= 60 ? t("{h}h {m}m", { h: Math.floor(minutes / 60), m: minutes % 60 }) : stage.fields.length;
    this.facts.textContent = [this.film.y, stage.fields.director, duration].filter(Boolean).join("  ·  ");
    this.praise.textContent = reactions[(r || 0) * 2];
    this.count.textContent = (r ? stampValue(r) : "—") + " / 5";
    this.addLabel.textContent = t(this.placed ? "View stamp in album" : "Add stamp to album");
    const line = $("wpLine");
    if (document.activeElement !== line) line.value = review?.[this.field] || "";
    const moment = this.field === "moment";
    line.maxLength = moment ? MAX_MOMENT : 500;
    line.placeholder = t(moment ? "A scene, a line, a look…" : "What stayed with you?");
    line.setAttribute("aria-label", t(moment ? "Favorite moment" : "My note"));
    this.tabs.firstChild.setAttribute("aria-pressed", String(!moment));
    this.tabs.lastChild.setAttribute("aria-pressed", String(moment));
  }

  save() {
    const { store } = this.app, id = this.film.id;
    const value = $("wpLine").value.trim();
    if (!store.p.seen.has(id) || value === (store.p.reviews[id]?.[this.field] || "")) return;
    store.saveReview(id, { [this.field]: value });
    this.app.stage.renderWatched();
  }

  select(field) {
    if (this.field === field) return;
    $("wpLine").blur();
    this.field = field;
    this.render();
    $("wpLine").focus({ preventScroll: true });
  }

  album() {
    $("wpLine").blur();
    if (!this.film || !this.app.store.p.seen.has(this.film.id)) return;
    const from = this.stamp.getBoundingClientRect();
    this.spread = closingAlbum({
      app: this.app, film: this.film, earned: this.earned,
      onBack: () => this.back(), onDone: () => this.app.stage.finishWatched(), onAlbum: () => this.openAlbum(),
    });
    this.placed = true;
    this.scene.dataset.view = "album";
    this.ticket.hidden = true;
    this.scene.append(this.spread);
    this.spread.querySelector(".ks-landing").append(this.stamp);
    this.focusHeading(this.spread.querySelector(".ks-award h2"));
    // The stamp is already in its final slot. Interrupting the flight always leaves
    // it on the page, including a quick Back, a resize or a change of route.
    const to = this.stamp.getBoundingClientRect();
    if (!this.app.stage.instant && to.width && from.width) {
      const dx = from.left - to.left + (from.width - to.width) / 2;
      const dy = from.top - to.top + (from.height - to.height) / 2;
      this.flight = this.stamp.animate([
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + from.width / to.width + ") rotate(-5deg)" },
        { transform: "scale(1.08) rotate(2deg)", offset: .82 },
        { transform: "none" },
      ], { duration: this.app.stage.duration(650), easing: "cubic-bezier(.25,.7,.28,1)" });
      this.app.play("stamp", this.app.stage.duration(500));
    }
  }

  focusHeading(heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    this.root.scrollIntoView({ block: "start", behavior: "instant" });
    this.app.toast.keepClear(this.scene.querySelector(".ks-award .ks-primary, .ks-closing .ks-actions"));
  }

  back() {
    this.flight?.cancel();
    this.home.append(this.stamp);
    this.spread.remove();
    this.spread = null;
    this.scene.dataset.view = "ticket";
    this.ticket.hidden = false;
    this.render();
    this.reveal();
  }

  async openAlbum() {
    const id = this.film.id;
    // The album turns its own page. Avoid a second, full-page transition over it.
    await this.app.router.show("album", { animate: false });
    if (this.app.router.page === "album") this.app.album.showFilm(id);
  }

  finish() {
    const { film, earned } = this, curtains = this.scene.firstChild;
    // Close the real stage immediately so letters and the next draw are available.
    // A series continuation and a final ticket go directly to those instead.
    this.app.stage.close({ focus: false, instant: true });
    this.film = film;
    const heading = h("h2", { lang: "sv", text: "Tack för ikväll!" });
    const thanks = h("section", { class: "ks-closing" }, envelope(), heading,
      h("p", { text: t("Your {title} stamp is in the album.", { title: film.t }) }),
      h("div", { class: "ks-actions" },
        button("ks-quiet", () => this.app.stage.showWatched(film, { fresh: true, earned, placed: true }), t("Back to ticket")),
        button("ks-primary", () => this.openAlbum(), book(), t("View album")),
        button("ks-quiet", () => this.dismiss(), t("Done"))));
    this.scene.dataset.view = "closing";
    this.scene.append(curtains, thanks);
    this.root.hidden = false;
    this.focusHeading(heading);
  }

  dismiss() {
    this.reset();
    $("drawBtn").focus();
  }

  leave() {
    this.flight?.cancel();
    if (!this.ticket) this.reset();
  }

  reset() {
    if (!this.film) return;
    this.flight?.cancel();
    if (this.ticket) {
      $("ticketBody").after($("watchedPanel"));
      $("wpLineWrap").before($("wpDate").parentNode);
      this.actions.append($("wpMore"));
      this.actions.classList.remove("ks-actions");
      $("wpDone").classList.remove("ks-quiet");
      $("wpMoreLabel").textContent = t("Note and more");
      $("wpClear").textContent = t("Clear stars");
      $("ticketStars").removeAttribute("aria-describedby");
      for (const el of [this.praise, this.count, this.tabs, this.add]) el.remove();
      const line = $("wpLine");
      line.removeAttribute("aria-label");
      line.removeAttribute("placeholder");
      line.maxLength = 140;
      line.rows = 1;
    }
    this.film = this.ticket = this.spread = this.stamp = this.flight = null;
    this.root.hidden = true;
    this.scene.replaceChildren();
  }
}
