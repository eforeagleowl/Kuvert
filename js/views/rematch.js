// The rematch, on Tonight (js/state/rematch.js has the rules): a slip among the notes under the envelope
// (js/views/slips.js) with the two films, the next one to watch, and at the end the vote. Fetched when a
// rematch is drawn or one is under way.
import { $, h } from "../ui/dom.js";
import { t, ordinal } from "../i18n/index.js";
import { KEYS } from "../compat/keys.js";
import { defaultWatchDate } from "../state/dates.js";
import { drawPair, standing, readRematch, writeRematch } from "../state/rematch.js";

export class Rematch {
  constructor(app) {
    this.app = app;
    this.key = KEYS.rematch(app.list.id);
    this.shown = null; // what the card says now, so it is rebuilt only when that changes (focus stays put)
  }
  get current() {
    return readRematch(this.app.storage, this.key);
  }
  /** The year's ceremony by name: "the 15th Academy Awards". */
  ceremony(c) {
    return t("the {ord} {ceremony}", { ord: ordinal(c), ceremony: this.app.catalog.ceremonyName });
  }
  /** Draws a rematch, if there is one to draw, and shows its card. */
  draw() {
    const { store, catalog, storage, toast } = this.app,
      pair = drawPair(store.p, catalog);
    if (!pair) return void toast.show(t("There is no rematch left to draw here: every winner has been judged, or stands alone."));
    writeRematch(storage, this.key, { winner: pair.winner.id, rival: pair.rival.id, drawn: defaultWatchDate() });
    this.app.play("knock");
    this.app.render();
    // Its slip comes out from among the notes under the envelope, whatever else is waiting there.
    this.app.slips.bring("rematch");
    $("rematch").scrollIntoView?.({ block: "nearest" });
    $("rematch").querySelector("button")?.focus({ preventScroll: true });
  }
  callOff() {
    writeRematch(this.app.storage, this.key, null);
    this.app.toast.show(t("The rematch is called off."));
    this.app.render();
    $("rematchLink").focus({ preventScroll: true });
  }
  /** The vote: the winner keeps it, or the film it beat takes it. One verdict, in the save like any other. */
  vote(state, forWinner) {
    const { store, toast } = this.app;
    const undo = store.judge(state.winner.id, forWinner ? "yes" : "no", forWinner ? null : state.rival.id);
    writeRematch(this.app.storage, this.key, null);
    this.app.play("stamp");
    toast.show(forWinner ? t("Your verdict: {title} deserved it.", { title: state.winner.t }) : t("Your verdict: {rival} should have won, not {title}.", { rival: state.rival.t, title: state.winner.t }), undo);
    this.app.render();
  }
  render() {
    const { store, catalog, stage, seagal } = this.app,
      card = $("rematch"),
      state = seagal ? null : standing(store.p, catalog, this.current);
    // A rematch that can't go on (its winner judged elsewhere, a film gone from the list) is let go quietly.
    if (!state && this.current) writeRematch(this.app.storage, this.key, null);
    // The way in: one of the two doors under the envelope's button, where the list has winners and no rematch is on.
    $("rematchLink").hidden = seagal || !!state || !catalog.hasShelves || !catalog.films.some((f) => catalog.isWinner(f)) || stage.open || stage.busy;
    card.hidden = !state;
    if (!state) return void (this.shown = null);
    const key = [state.winner.id, state.rival.id, state.stage, state.next?.id, document.documentElement.lang].join();
    if (key === this.shown) return;
    this.shown = key;
    const { winner, rival } = state,
      button = (text, cls, run) => h("button", { class: cls, type: "button", text, on: { click: run } });
    $("rematchTitle").textContent = t("{winner} or {rival}?", { winner: winner.t, rival: rival.t });
    if (state.stage === "watch") {
      $("rematchText").textContent =
        t("{winner} beat {rival} at {ceremony}.", { winner: winner.t, rival: rival.t, ceremony: this.ceremony(winner.c) }) + " " + t(state.left === 2 ? "Watch them both, then say which should have won." : "One to go, then say which should have won.");
      $("rematchActions").replaceChildren(
        button(t("Open {title}", { title: state.next.t }), "btn btn-ink btn-sm", () => stage.openFilm(state.next.id)),
        button(t("Call it off"), "btn btn-paper btn-sm", () => this.callOff()),
      );
    } else {
      $("rematchText").textContent = t("You have seen them both. {ceremony} gave it to {winner}. Who gets it from you?", { ceremony: this.ceremony(winner.c).replace(/^./, (ch) => ch.toUpperCase()), winner: winner.t });
      $("rematchActions").replaceChildren(
        button(winner.t, "btn btn-ink btn-sm", () => this.vote(state, true)),
        button(rival.t, "btn btn-ink btn-sm", () => this.vote(state, false)),
        button(t("Call it off"), "btn btn-paper btn-sm", () => this.callOff()),
      );
    }
  }
}
