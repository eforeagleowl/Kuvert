// Artwork belongs to one open ticket. A switch never changes the album preference,
// the draw or the next ticket. Fetch a second picture only when someone asks for it.
import { $ } from "../ui/dom.js";
import { posterLight } from "../ui/light.js";
import { imageUrl } from "../tmdb/client.js";
import { t } from "../i18n/index.js";

export class TicketArt {
  constructor(app) {
    this.app = app;
    this.well = $("posterWell");
    this.poster = $("poster");
    this.zoom = $("zoomArtwork");
    this.toggle = $("switchArtwork");
    this.label = this.toggle.querySelector("span");
    this.toggle.addEventListener("click", () => {
      if (this.pending) return;
      if (!this.poster.hidden) this.showPrint();
      else this.showPoster();
    });
    this.zoom.addEventListener("click", () => {
      const print = this.poster.hidden;
      const src = print ? this.printLight?.src : this.poster.dataset.big;
      const alt = print ? t("Kuvert illustration for {title}", { title: this.film.t }) : this.poster.alt;
      app.dialogs.lightbox(this.zoom, src, alt);
    });
  }

  // Each request owns its DOM nodes. A slow image must never cover or light a later film.
  async open(film) {
    this.film = film;
    this.print?.remove();
    this.print = this.printLight = null;
    this.setSource(null);
    if (!film || film.kind === "album" || this.app.seagal || this.app.giga) return;
    const request = this.request;
    try {
      const { illustratedFilm, hasPrint, isIllustrated, printImage } = await import("../print/illustrated.js");
      if (request !== this.request || !(hasPrint(film) || isIllustrated())) return;
      const print = illustratedFilm(film);
      this.well.append(print);
      this.print = print;
      this.showPrint();
      // Decoding the copy used by the lightbox and the room can finish after a switch.
      printImage(print).then((image) => {
        if (this.print !== print) return;
        this.printLight = image;
        if (this.poster.hidden) this.refresh();
      }).catch(() => {}); // Inline SVG still works if the browser can't decode a copy.
    } catch {
      // An interrupted first visit may not have the optional print modules yet.
    }
  }

  setSource(path) {
    if (path && path === this.path) return;
    this.path = path;
    this.request = {};
    this.pending = false;
    this.poster.removeAttribute("src");
    delete this.poster.dataset.big;
    this.showPrint();
    if (path && !this.print) this.showPoster();
  }

  showPrint() {
    this.poster.hidden = true;
    this.refresh();
  }

  async showPoster() {
    const request = this.request;
    const poster = this.poster;
    this.pending = true;
    this.refresh();
    try {
      const src = imageUrl("w342", this.path);
      if (poster.getAttribute("src") !== src || !poster.naturalWidth) {
        poster.crossOrigin = "anonymous";
        poster.src = src;
        await poster.decode();
      }
      if (this.request !== request) return;
      poster.dataset.big = imageUrl("original", this.path);
      poster.alt = t("{title} poster", { title: this.film.t });
      poster.hidden = false;
    } catch {
      if (this.request !== request) return;
      poster.removeAttribute("src");
      if (this.print) this.app.toast.show(t("The poster couldn’t load. Try again when you’re online."));
    }
    this.pending = false;
    this.refresh();
  }

  refresh() {
    const showingPrint = this.print && this.poster.hidden;
    this.well.toggleAttribute("data-print", !!showingPrint);
    this.toggle.hidden = !this.print || !this.path;
    this.toggle.setAttribute("aria-busy", String(this.pending));
    this.label.textContent = t(this.pending ? "Loading poster…" : showingPrint ? "Show poster" : "Show artwork");
    this.zoom.hidden = this.poster.hidden && !this.printLight;
    if (!this.zoom.hidden)
      this.zoom.setAttribute("aria-label", t(showingPrint ? "Enlarge artwork for {title}" : "Enlarge poster for {title}", { title: this.film.t }));

    const colours = this.app.seagal ? null : posterLight(showingPrint ? this.printLight : this.poster);
    const root = document.documentElement;
    root.toggleAttribute("data-lit", !!colours);
    for (const [i, name] of ["--light-a", "--light-b"].entries())
      colours ? root.style.setProperty(name, colours[i]) : root.style.removeProperty(name);
  }
}
