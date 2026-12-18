// The rematch, on Tonight (js/state/rematch.js has the rules): a slip among the notes under the envelope
// (js/views/slips.js) with the two films, the next one to watch, and at the end the vote. Fetched when a
// rematch is drawn or one is under way.
import { $, h, icon, mark } from "../ui/dom.js";
import { t, ordinal, swedish } from "../i18n/index.js";
import { illustratedFilm } from "../print/illustrated.js";
import { KEYS } from "../compat/keys.js";
import { defaultWatchDate } from "../state/dates.js";
import { drawPair, standing, readRematch, writeRematch } from "../state/rematch.js";

function contender(film, winner, seen) {
  const label = winner ? (swedish ? "Vinnare" : "Winner") : (swedish ? "Utmanare" : "Challenger");
  return h("div", { class: "rm-film" },
    h("div", { class: "rm-print" }, illustratedFilm(film),
      seen && h("span", { class: "rm-seen", text: swedish ? "Sedd" : "Seen" })),
    h("small", { text: label }), h("strong", { text: film.t }));
}

export class Rematch {
  constructor(app) {
    this.app = app;
    this.key = KEYS.rematch(app.list.id);
    this.shown = null; // what the card says now, so it is rebuilt only when that changes (focus stays put)
    this.prints = h("div", { class: "rm-pair" });
    const academy = h("a", {
      id: "rematchAcademy", href: "#academy", on: { click: async (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        await app.router.show("academy");
        if (app.router.page === "academy") app.academyPage.openRematch();
      } },
    }, swedish ? "Röstsedel" : "Full ballot", icon("chevron"));
    const title = $("rematch").querySelector(".kicker");
    title.className = "rm-title";
    $("rematchTitle").classList.add("sr-only");
    $("rematchTitle").after(h("div", { class: "rm-head" }, mark("crowns", "crowns", "0 0 24 20"), title, academy), this.prints);
  }
  get current() {
    return this.temporary === undefined ? readRematch(this.app.storage, this.key) : this.temporary;
  }
  save(pair) {
    writeRematch(this.app.storage, this.key, pair);
    // Even a blocked store may still return the old pair. Remember failed
    // writes (including a removal) just for the rest of this visit.
    const saved = readRematch(this.app.storage, this.key);
    this.temporary = saved?.winner === pair?.winner && saved?.rival === pair?.rival ? undefined : pair;
  }
  /** Both the slip and the full ballot act only on the pair still on the card. */
  matches(state) {
    const { store, catalog } = this.app;
    store.reconcileStorage();
    const live = standing(store.p, catalog, this.current);
    if (live && live.winner.id === state.winner.id && live.rival.id === state.rival.id &&
        live.stage === state.stage && live.next?.id === state.next?.id) return true;
    this.app.renderSoon();
    return false;
  }
  /** The year's ceremony by name: "the 15th Academy Awards". */
  ceremony(c) {
    return t("the {ord} {ceremony}", { ord: ordinal(c), ceremony: this.app.catalog.ceremonyName });
  }
  /** Opening the same rematch in another view never starts a second one. */
  start() {
    const { store, catalog, seagal, toast } = this.app;
    if (seagal) return null;
    const active = standing(store.p, catalog, this.current);
    if (active) return active;
    const pair = drawPair(store.p, catalog);
    if (!pair) {
      toast.show(t("There is no rematch left to draw here: every winner has been judged, or stands alone."));
      return null;
    }
    this.save({ winner: pair.winner.id, rival: pair.rival.id, drawn: defaultWatchDate() });
    this.app.play("knock");
    return standing(store.p, catalog, this.current);
  }
  draw() {
    if (!this.start()) return;
    this.app.render();
    // Its slip comes out from among the notes under the envelope, whatever else is waiting there.
    this.app.slips.bring("rematch");
    $("rematch").scrollIntoView?.({ block: "nearest" });
    $("rematch").querySelector("button")?.focus({ preventScroll: true });
  }
  async openFilm(state) {
    const { stage, store, router, dialogs } = this.app;
    if (state.stage !== "watch" || stage.busy || !this.matches(state)) return false;
    const page = router.page, saved = store.p.current;
    if (!stage.open && stage.saved() && saved !== state.next.id) {
      if (!await dialogs.replaceSaved(state.next)) return false;
      if (router.page !== page || stage.busy || stage.open || !this.matches(state) || store.p.current !== saved) return false;
    }
    stage.openFilm(state.next.id);
    return true;
  }
  callOff(state) {
    if (!this.matches(state)) return false;
    this.save(null);
    this.app.toast.show(t("The rematch is called off."));
    this.app.render();
    if (this.app.router.page === "tonight") $("rematchLink").focus({ preventScroll: true });
    return true;
  }
  /** The vote: the winner keeps it, or the film it beat takes it. One verdict, in the save like any other. */
  vote(state, forWinner) {
    if (state.stage !== "vote" || !this.matches(state)) return false;
    const { store, toast } = this.app;
    const undo = store.judge(state.winner.id, forWinner ? "yes" : "no", forWinner ? null : state.rival.id);
    this.save(null);
    this.app.play("stamp");
    toast.show(forWinner ? t("Your verdict: {title} deserved it.", { title: state.winner.t }) : t("Your verdict: {rival} should have won, not {title}.", { rival: state.rival.t, title: state.winner.t }), undo);
    this.app.render();
    if (this.app.router.page === "tonight") $("rematchLink").focus({ preventScroll: true });
    return true;
  }
  render() {
    const { store, catalog, stage, seagal } = this.app,
      card = $("rematch"),
      state = seagal ? null : standing(store.p, catalog, this.current);
    // A rematch that can't go on (its winner judged elsewhere, a film gone from the list) is let go quietly.
    if (!state && this.current) this.save(null);
    // The way in: one of the two doors under the envelope's button, where the list has winners and no rematch is on.
    $("rematchLink").hidden = seagal || !!state || !catalog.hasShelves || !catalog.films.some((f) => catalog.isWinner(f)) || stage.open || stage.busy;
    card.hidden = !state;
    if (!state) return void (this.shown = null);
    const key = [state.winner.id, state.rival.id, state.stage, state.left, state.next?.id, document.documentElement.lang].join();
    if (key === this.shown) return;
    this.shown = key;
    const { winner, rival } = state,
      button = (text, cls, run) => h("button", { class: cls, type: "button", text, on: { click: run } });
    $("rematchTitle").textContent = t("{winner} or {rival}?", { winner: winner.t, rival: rival.t });
    this.prints.replaceChildren(
      contender(winner, true, store.p.seen.has(winner.id)),
      h("span", { class: "rm-vs", text: swedish ? "Mot" : "VS", attrs: { "aria-hidden": "true" } }),
      contender(rival, false, store.p.seen.has(rival.id)));
    if (state.stage === "watch") {
      $("rematchText").textContent =
        t("{winner} beat {rival} at {ceremony}.", { winner: winner.t, rival: rival.t, ceremony: this.ceremony(winner.c) }) + " " + t(state.left === 2 ? "Watch them both, then say which should have won." : "One to go, then say which should have won.");
      $("rematchActions").replaceChildren(
        button(t("Open {title}", { title: state.next.t }), "btn btn-ink btn-sm", () => this.openFilm(state)),
        button(t("Call it off"), "btn btn-paper btn-sm", () => this.callOff(state)),
      );
    } else {
      $("rematchText").textContent = t("You have seen them both. {ceremony} gave it to {winner}. Who gets it from you?", { ceremony: this.ceremony(winner.c).replace(/^./, (ch) => ch.toUpperCase()), winner: winner.t });
      $("rematchActions").replaceChildren(
        button(winner.t, "btn btn-ink btn-sm", () => this.vote(state, true)),
        button(rival.t, "btn btn-ink btn-sm", () => this.vote(state, false)),
        button(t("Call it off"), "btn btn-paper btn-sm", () => this.callOff(state)),
      );
    }
  }
}
