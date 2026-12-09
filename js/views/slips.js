// What Kuvert has to say this evening, under the envelope: one note at a time, each a slip of paper.
//
// The notes themselves belong to whoever writes them (a ticket drawn on an earlier evening and the copy to
// keep: js/views/evening.js; a rematch: js/views/rematch.js; a letter: js/main.js; the Home Screen:
// js/ui/install.js). Each says whether it has something to say by being hidden or not, as before. Here
// they take turns: the first of them, in the order of the page (the order they matter), is the one that is
// out, and when more are waiting a tab on the slip says how many and brings the next.
import { $ } from "../ui/dom.js";
import { t } from "../i18n/index.js";

export class Slips {
  constructor(app) {
    this.app = app;
    this.el = $("slips");
    this.next = $("slipsNext");
    this.out = null; // the note that is out, asked for with the tab; null is the first
    this.waited = ""; // who was waiting at the last render
    this.next.addEventListener("click", () => this.turn());
  }
  /** The notes with something to say, in the order they matter. */
  waiting() {
    return [...this.el.querySelectorAll(":scope > .slip")].filter((note) => !note.hidden);
  }
  /** Brings one note out by name, whatever else is waiting: the one just asked for (a rematch just drawn). */
  bring(id) {
    this.out = id;
    this.waited = this.waiting().map((note) => note.id).join();
    this.render();
  }
  /** The next slip comes out from under this one, and round again after the last. */
  turn() {
    const waiting = this.waiting();
    if (waiting.length < 2) return;
    const at = Math.max(0, waiting.findIndex((note) => note.id === this.out));
    this.out = waiting[(at + 1) % waiting.length].id;
    this.render();
    this.app.play?.("tick");
  }
  render() {
    const waiting = this.waiting(),
      ids = waiting.map((note) => note.id).join();
    // Who is waiting has changed (a rematch was drawn, a letter read): the one that matters most is out.
    if (ids !== this.waited) this.out = null;
    this.waited = ids;
    const out = waiting.find((note) => note.id === this.out) || waiting[0] || null;
    for (const note of this.el.querySelectorAll(":scope > .slip")) {
      note.classList.toggle("behind", note !== out);
      note.classList.toggle("out", note === out);
    }
    const more = waiting.length - 1;
    this.next.hidden = more < 1;
    if (more < 1) return;
    const words = t(more === 1 ? "1 more" : "{n} more", { n: more });
    if (this.next.textContent !== words) this.next.textContent = words;
    this.next.setAttribute("aria-label", t(more === 1 ? "Next note: 1 more is waiting" : "Next note: {n} more are waiting", { n: more }));
  }
}
