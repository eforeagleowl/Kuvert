// The shelf of horses (js/state/horses.js): one horse for each list on this device, in that list's own
// colours, painted as far as the list is watched. Finished lists stand on the top shelf, each in the
// pattern its stars made. Drawn by the print shop. A page of Stats, fetched when first opened.
import { $, h } from "../ui/dom.js";
import { t, plural, LOCALE } from "../i18n/index.js";
import { toSvg, inks, toCanvas, toBlob } from "../print/shop.js";
import { horse, starPattern } from "../print/paper.js";
import { horsePortrait } from "../print/horse-portrait.js";
import { horseOf, shelved } from "../state/horses.js";
import { listSaves } from "../state/shared.js";
import { readCustomLists, SEAGAL_LIST_ID, slugify } from "../data/lists.js";
import { download } from "../storage/files.js";
import { KUVERT, PALETTES } from "../data/catalogue.js";
import { PAINT_NAMES } from "../state/stats.js";
import { dateFull } from "../state/dates.js";

export class HorsesPage {
  constructor(app) {
    this.app = app;
  }
  /** Every list's horse: the open list's from the store (it may be ahead of the save), the others from their saves. */
  horses() {
    const { storage, store, list } = this.app;
    let custom = {},
      saves = [];
    try {
      custom = storage ? readCustomLists(storage) : {};
      saves = storage ? listSaves(storage) : [];
    } catch {}
    // With no storage to read (a private window that keeps nothing) there is still the list that is open.
    if (!saves.some((one) => one.id === list.id)) saves.push({ id: list.id, name: list.name, key: null, ctx: { ids: this.app.catalog.ids } });
    const out = [];
    for (const one of saves) {
      if (one.id === SEAGAL_LIST_ID) continue; // the depot keeps no horses
      let progress = null;
      if (one.id === list.id) progress = store.p;
      else
        try {
          progress = JSON.parse(storage.getItem(one.key) || "null");
        } catch {}
      const palette = one.id === list.id ? list.palette : one.id === "builtin" ? KUVERT.palette : custom[one.id]?.palette;
      out.push({ ...horseOf({ id: one.id, name: one.name, ids: one.ctx.ids }, progress), palette: PALETTES[palette] || null, open: one.id === list.id });
    }
    return shelved(out);
  }
  card(one) {
    // The list's own colours, where it has some; the house's otherwise.
    const p = one.palette,
      c = p ? { ...inks(), paper: p.paper, ink: p.ink, brass: p.brass, velvet: p.velvet, blue: p.blue, deep: p.deep } : inks(),
      paint = t(PAINT_NAMES[one.stage]),
      pattern = one.retired ? starPattern(one.ratings, one.id, c) : [],
      drawing = { w: 110, h: 98, marks: horse(5, 4, 100, one.stage, c, { pattern }), label: one.retired ? t("{name}'s horse, retired", { name: one.name }) : t("{name}'s horse: {paint}", { name: one.name, paint }) };
    return h(
      "li",
      { class: "shelf-horse" + (one.retired ? " retired" : "") + (one.open ? " open" : ""), dataset: { list: one.id } },
      toSvg(drawing),
      h("strong", { text: one.name }),
      h("span", { class: "fine", text: one.retired ? (one.since ? t("Retired {day}", { day: dateFull(one.since) }) : t("Watched to the end")) : t("{seen} of {total} · {paint}", { seen: one.seen, total: one.total, paint }) }),
      one.retired && one.ratings.length ? h("span", { class: "fine", text: t("Its pattern is your stars: {n} of them", { n: one.ratings.length }) }) : null,
      one.open ? h("span", { class: "fine shelf-here", text: t("The list that is open") }) : h("button", { class: "link", type: "button", text: t("Open this list"), dataset: { key: "shelf-open-" + one.id }, on: { click: () => this.app.settings.switchList(one.id) } }),
      one.retired ? h("button", {
        type: "button", class: "btn portrait-open", dataset: { key: "portrait-" + one.id }, text: t("Horse portrait"),
        attrs: { "aria-haspopup": "dialog", "aria-label": t("Horse portrait · {name}", { name: one.name }) },
        on: { click: () => this.portrait(one, c) },
      }) : null,
    );
  }
  portrait(one, c) {
    const title = t("Horse portrait · {name}", { name: one.name }),
      caption = t("{films} watched", { films: plural(one.total, "film") }).toLocaleUpperCase(LOCALE),
      label = [title, caption, one.since ? t("Retired {day}", { day: dateFull(one.since) }) : ""].filter(Boolean).join(". "),
      drawing = horsePortrait(one, c, { label, caption });
    const status = h("p", { class: "fine", attrs: { role: "status" } }),
      save = h("button", { type: "button", class: "btn btn-primary", text: t("Save PNG") }),
      close = h("button", { type: "button", class: "btn", text: t("Close"), on: { click: () => dialog.close() } });
    const dialog = h("dialog", { class: "horse-portrait", attrs: { "aria-label": title } },
      toSvg(drawing), h("div", { class: "row" }, save, close), status);
    save.addEventListener("click", async () => {
      if (save.getAttribute("aria-busy") === "true") return;
      save.setAttribute("aria-busy", "true");
      try {
        await document.fonts.ready;
        const file = "kuvert-" + (slugify(one.name).slice(0, 70) || "dala") + "-horse.png";
        const image = await toBlob(toCanvas(drawing, { scale: 4.5 }));
        if (!image) throw Error();
        if (!dialog.open) return;
        download(image, file, "image/png");
        status.textContent = t("Picture saved as {file}.", { file });
      } catch {
        status.textContent = t("The image couldn't be made.");
      } finally {
        save.removeAttribute("aria-busy");
      }
    });
    const leave = () => dialog.close();
    window.addEventListener("popstate", leave);
    dialog.addEventListener("close", () => {
      window.removeEventListener("popstate", leave);
      dialog.remove();
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
  }
  render() {
    const horses = this.horses(),
      retired = horses.filter((one) => one.retired),
      going = horses.filter((one) => !one.retired);
    $("horsesTop").replaceChildren(...retired.map((one) => this.card(one)));
    $("horsesTopBlock").hidden = !retired.length;
    $("horsesStable").replaceChildren(...going.map((one) => this.card(one)));
    $("horsesStableBlock").hidden = !going.length;
    $("horsesSummary").textContent = (horses.length === 1 ? t("One horse so far.") : t("{n} horses.", { n: horses.length })) + (retired.length ? " " + (retired.length === 1 ? t("One has retired.") : t("{n} have retired.", { n: retired.length })) : "");
    $("horsesAlone").hidden = horses.length > 1;
  }
}
