// The dock: on a phone, the ticket's main button above the tab bar.
//
// A ticket is taller than a phone's screen: its title and poster are at the top, its buttons a scroll
// away. While the main button of the moment (js/views/stage.js, paintMain) is out of sight, it stands here
// with the film's name and when the film ends, and a tap on it is a tap on the one on the ticket. When the
// ticket's own button scrolls into view, this one steps aside.
import { $ } from "../ui/dom.js";

export class Dock {
  constructor(app) {
    this.app = app;
    this.el = $("ticketDock");
    this.seen = new Map(); // the ticket's two main buttons → on screen or not
    this.wide = matchMedia("(min-width: 701px)");
    this.watch = null;
    $("dockGo").addEventListener("click", () => this.main()?.click());
    if (typeof IntersectionObserver === "function") {
      // "On screen" is between the app bar and the tab bar.
      this.watch = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) this.seen.set(entry.target, entry.isIntersecting);
          this.render();
        },
        { rootMargin: "-64px 0px -76px 0px" },
      );
      for (const id of ["lightsDown", "markBtn"]) this.watch.observe($(id));
    }
    this.wide.addEventListener?.("change", () => this.render());
  }
  /** A phone, in a browser that can tell what is on screen: the dock is there to use. */
  get fits() {
    return !!this.watch && !this.wide.matches;
  }
  /** The ticket's main button of the moment, when it is there to press. */
  main() {
    const button = [$("lightsDown"), $("markBtn")].find((el) => el.classList.contains("btn-ink") && !el.hidden);
    return button && !button.disabled && button.getClientRects().length ? button : null;
  }
  render() {
    const { stage } = this.app,
      main = this.fits && stage.open && !stage.busy && stage.mode === "tonight" && !stage.finale && stage.shown ? this.main() : null,
      show = !!main && this.seen.get(main) === false;
    this.el.hidden = !show;
    if (!show) return;
    const line = $("finishEstimate");
    $("dockTitle").textContent = stage.shown.t;
    // "Start now · finishes around 9:22 PM": here, where there is little room, when it ends.
    $("dockLine").textContent = line.hidden ? "" : line.textContent.split(" · ").pop();
    $("dockGo").textContent = main.textContent;
  }
}
