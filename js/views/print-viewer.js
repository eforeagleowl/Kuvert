// A gallery for a snapshot of the Library's visible results. Browsing never changes tonight's ticket.
import { $, icon, setText } from "../ui/dom.js";
import { illustratedFilm } from "../print/illustrated.js";
import { t } from "../i18n/index.js";
import { titleParts } from "../i18n/titles.js";
import { metadataFor } from "../state/facts.js";
import { dateFull } from "../state/dates.js";
import { starText } from "../state/stats.js";

export class PrintViewer {
  constructor(app) {
    this.app = app;
    const dialog = $("printViewer");
    const art = dialog.querySelector(".print-art");
    this.dialog = dialog;
    this.art = art;
    $("printPrev").addEventListener("click", () => this.step(-1));
    $("printNext").addEventListener("click", () => this.step(1));
    $("printClose").addEventListener("click", () => dialog.close());
    $("printPick").addEventListener("click", async () => {
      const film = this.films[this.index];
      // Another tab may have changed the action since this button was painted.
      if (this.seen !== app.store.p.seen.has(film.id)) return this.refreshWatch();
      const saved = app.store.p.current;
      if (app.router.page === "foyer" && !this.seen && !app.stage.open && app.stage.saved() && saved !== film.id) {
        if (!await app.dialogs.replaceSaved(film)) return;
        if (!dialog.open || this.films?.[this.index] !== film || app.store.p.current !== saved ||
            app.store.p.seen.has(film.id) || app.stage.open || app.stage.busy) return;
      }
      dialog.close("ticket");
      app.stage.openFilm(film.id);
    });
    dialog.addEventListener("keydown", (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      this.step(e.key === "ArrowLeft" ? -1 : 1);
    });
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target.classList.contains("print-page")) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (dialog.open) return;
      this.films = null;
      art.replaceChildren();
      // A background render can replace the original button while the dialog is open.
      if (!dialog.returnValue && app.router.page === "library") {
        const trigger = $("list").querySelector('[data-key="' + CSS.escape(this.trigger) + '"]');
        (trigger || $("listView").querySelector('[aria-pressed="true"]')).focus({ preventScroll: true });
      }
    });

    // Only a horizontal stroke on the print turns the page. Keep native scroll and pinch zoom.
    let start;
    art.addEventListener("pointerdown", (e) => {
      start = e.isPrimary && e.pointerType === "touch" ? e : null;
    });
    art.addEventListener("pointercancel", () => { start = null; });
    art.addEventListener("pointerup", (e) => {
      if (!start || e.pointerId !== start.pointerId) return;
      const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(40, 1.5 * Math.abs(dy))) this.step(dx < 0 ? 1 : -1);
    });
  }

  open(films, film) {
    this.trigger = "title-" + film.id;
    this.films = films;
    this.index = films.indexOf(film);
    this.dialog.returnValue = "";
    $("printPrev").disabled = $("printNext").disabled = films.length === 1;
    this.render();
    this.dialog.showModal();
    this.app.learnPremises().then(() => {
      if (this.dialog.open) setText("printPremise", this.app.catalog.premise(this.films[this.index].id));
    });
  }

  step(delta) {
    const n = this.films.length;
    if (n < 2) return;
    this.index = (this.index + delta + n) % n;
    this.render();
    // A long caption can push the ticket button below the fold on the next print.
    if (document.activeElement === $("printPick") && $("printPick").getBoundingClientRect().bottom > this.dialog.clientHeight) {
      $(delta < 0 ? "printPrev" : "printNext").focus({ preventScroll: true });
    }
  }

  render() {
    const { catalog, store } = this.app;
    const f = this.films[this.index], p = store.p;
    const shelf = catalog.shelfOf(f), data = metadataFor(f.id);
    const runtime = p.runtimes[f.id] || data?.runtime;
    this.art.replaceChildren(illustratedFilm(f));
    $("printPosition").textContent = t("{n} of {total}", { n: this.index + 1, total: this.films.length });
    $("printTitle").replaceChildren(...titleParts(f));
    $("printTitle").classList.toggle("long", f.t.length > 36);
    setText("printAward", shelf && t(shelf.label));
    if (shelf?.winner) $("printAward").prepend(icon("star"));
    setText("printFacts", [f.y, runtime && runtime + " min", data?.director].filter(Boolean).join(" · "));
    setText("printPremise", catalog.premise(f.id));
    this.refreshWatch();
    this.dialog.scrollTop = 0;
  }

  // Keep the current print and result order while watch history syncs in the background.
  refreshWatch() {
    if (!this.films) return;
    const { id } = this.films[this.index], p = this.app.store.p;
    const date = p.dates[id], rating = p.reviews[id]?.rating;
    this.seen = p.seen.has(id);
    const watched = date ? t("Watched {day}", { day: dateFull(date) }) : t("Already watched");
    setText("printSeen", this.seen && (rating ? watched + "  ·  " + starText(rating) : watched));
    $("printPick").querySelector("span").textContent = this.seen ? t("Open ticket") : t("Pick for tonight");
  }
}
