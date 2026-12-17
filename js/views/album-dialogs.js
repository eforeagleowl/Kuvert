// The stamp stays open while the date editor is on top of it. Changes use the same actions as
// the Library and ticket, so rankings, diary, skipped films, milestones and undo continue to agree.
import { $, h, icon, setText } from "../ui/dom.js";
import { StarSlider } from "../ui/stars.js";
import { t } from "../i18n/index.js";
import { titleParts } from "../i18n/titles.js";
import { dateFull } from "../state/dates.js";
import { albumMilestones } from "../state/album.js";
import { decadeOf } from "../state/catalog.js";

const button = (id, label, click, cls = "") => h("button", { id, type: "button", class: cls, text: label, on: { click } });

export class StampDialog {
  constructor(album, film) {
    this.album = album;
    this.film = film;
    const { app } = album;
    const dlg = this.dialog = h("dialog", { id: "ka-detail", attrs: { "aria-labelledby": "ka-name-film" } });
    const close = button("ka-dismiss", "", () => dlg.close());
    close.setAttribute("aria-label", t("Close"));
    close.append(icon("x"));
    const shelf = app.catalog.shelfOf(film);
    const rating = h("div", { id: "ka-rating" });
    this.stars = new StarSlider(rating, {
      label: t("Your rating"), size: "md",
      onChange: (v) => {
        if (app.store.p.seen.has(film.id)) app.stage.rate(film.id, v);
        this.refresh();
      },
    });
    dlg.append(h("div", { class: "ka-card" }, close, h("div", { id: "ka-big" }),
      h("div", { class: "ka-info" },
        h("span", { id: "ka-exhibit", text: [film.y, shelf && t(shelf.label)].filter(Boolean).join(" · ") }),
        h("h2", { id: "ka-name-film" }, ...titleParts(film)),
        button("ka-date", "", () => this.editDate()),
        rating,
        button("ka-clear", t("Clear rating"), () => this.stars.commit(null)),
        button("ka-unlocked", "", () => {
          dlg.close("milestone");
          album.move(album.last + (this.completed ? 1 : 0));
          $("ka-awards").focus({ preventScroll: true });
        }),
        button("ka-ticket", "", () => {
          // A change in another tab can change the meaning of this action.
          if (app.store.p.seen.has(film.id) !== this.wasSeen) return this.refresh();
          dlg.close("ticket");
          app.stage.openFilm(film.id);
        }),
        button("ka-mark", "", () => this.toggle(), "ka-primary"),
      )));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => {
      dlg.remove();
      if (album.detail === this) album.detail = null;
      if (dlg.returnValue || app.router.page !== "album") return;
      const current = $("ka-pages").querySelector('[data-film="' + CSS.escape(film.id) + '"]');
      (current || $("ka-decade")).focus({ preventScroll: true });
    });
    $("kva").append(dlg);
    this.refresh();
    dlg.showModal();
  }

  async editDate() {
    const { app } = this.album;
    const dialogs = await app.dialogs.ready().catch(() => null);
    if (!this.dialog.open || !app.store.p.seen.has(this.film.id)) return;
    if (!dialogs) return app.toast.show(t("That couldn't be fetched. Check your connection and try again."));
    this.dateOpen = true;
    $("dateDialog").addEventListener("close", () => { this.dateOpen = false; }, { once: true });
    dialogs.editDate(this.film.id);
  }

  toggle() {
    const { app } = this.album;
    const id = this.film.id;
    if (app.store.p.seen.has(id) !== this.wasSeen) return this.refresh();
    const collecting = !this.wasSeen;
    app.stage.toggleSeen(id);
    this.earned = collecting && albumMilestones(app.catalog, app.store.p).find((m) => m.target === app.store.p.seen.size);
    this.completed = collecting && this.decadeFull();
    this.refresh();
    if (collecting && this.wasSeen) $("ka-big").firstElementChild.classList.add("ka-new");
  }

  decadeFull() {
    const { films } = this.album.decades.get(decadeOf(this.film));
    return films.every((f) => this.album.app.store.p.seen.has(f.id));
  }

  refresh() {
    const { p } = this.album.app.store;
    const id = this.film.id;
    const seen = p.seen.has(id), date = p.dates[id], rating = p.reviews[id]?.rating;
    if (!seen || this.earned?.target !== p.seen.size) this.earned = null;
    const key = [seen, date, rating].join("-");
    if (key !== this.key) {
      $("ka-big").replaceChildren(this.album.print(this.film));
      this.key = key;
    }
    this.wasSeen = seen;
    $("ka-date").hidden = !seen;
    $("ka-date").textContent = date ? t("Watched {day}", { day: dateFull(date) }) : t("Add watch date");
    $("ka-date").title = t("Change date");
    $("ka-rating").hidden = !seen;
    this.stars.setValue(seen ? rating : null);
    $("ka-clear").hidden = !seen || !rating;
    if (this.completed && !this.decadeFull()) this.completed = false;
    setText("ka-unlocked", [this.earned && t("{name} earned", { name: this.earned.name }),
      this.completed && t("Decade complete")].filter(Boolean).join(" · "));
    $("ka-ticket").textContent = seen ? t("Open ticket") : t("Pick for tonight");
    $("ka-mark").textContent = seen ? t("Mark unwatched") : t("Mark watched");
    $("ka-mark").classList.toggle("ka-remove", seen);
  }
}

// A file is only made after choosing an output. The optional private inscription is off by default.
export function offerSheet(app, options) {
  const include = h("input", { type: "checkbox" });
  const dlg = h("dialog", { id: "albumSheet", attrs: { "aria-labelledby": "sheetTitle" } },
    h("h2", { id: "sheetTitle", text: t("Share or print this sheet") }),
    h("p", { text: t("{decade}s", { decade: options.decade }) + " · " + t("Sheet {n} of {total}", { n: options.page, total: options.totalPages }) }),
    h("p", { class: "fine", text: t("The sheet includes watch dates and ratings. Your notes stay private.") }),
    options.owner ? h("label", { class: "row" }, include, t("Include the name on the cover")) : null,
    h("div", { class: "row" },
      button("ka-save", t("Save PNG"), () => run("save"), "btn btn-primary"),
      navigator.share ? button("ka-send", t("Share"), () => run("share"), "btn") : null,
      button("ka-print", t("Print"), () => run("print"), "btn"),
      button("ka-cancel", t("Cancel"), () => dlg.close(), "btn btn-quiet")));
  dlg.addEventListener("close", () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
  async function run(action) {
    const trigger = $("ka-share");
    trigger.disabled = true;
    dlg.close();
    try {
      const { shareAlbumSheet, printAlbumSheet } = await import("./album-sheet.js");
      const sheet = { ...options, owner: include.checked ? options.owner : "", share: action === "share" };
      if (action === "print") await printAlbumSheet(app, sheet);
      else if (await shareAlbumSheet(app, sheet) === "saved") app.toast.show(t("Album sheet saved."));
    } catch (e) {
      if (e.name !== "AbortError") app.toast.show(t("The album sheet couldn't be made. Please try again."));
    } finally {
      trigger.disabled = false;
      if (document.activeElement === document.body && app.router.page === "album") trigger.focus({ preventScroll: true });
    }
  }
}
