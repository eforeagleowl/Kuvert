// The collector's cabinet only ever displays earned paint. The portrait and certificate
// are proofs of the same drawing we send to the canvas or the printer.
import { $, h } from "../ui/dom.js";
import { swedish, t, plural, decimal, LOCALE } from "../i18n/index.js";
import { dateFull } from "../state/dates.js";
import { readEnvironment } from "../station/environment.js";
import { inks, toSvg, toCanvas, toBlob } from "../print/shop.js";
import { printSheets } from "../print/printer.js";
import { artisanHorse, PAINTS } from "../print/artisan.js";
import { horsePortrait, horseCertificate, motifName } from "../print/horse-portrait.js";
import { slugify } from "../data/lists.js";
import { download } from "../storage/files.js";

const say = (en, sv) => swedish ? sv : en;
const certificateTitle = () => say("Certificate of completion", "Diplom");
const certificateAction = () => say("View certificate", "Visa diplom");
const when = one => one.since ? dateFull(one.since) : t("Watched to the end");
const tally = one => one.seen + " / " + plural(one.total, "film");

function shelfHorse(page, one, arrived) {
  const label = one.retired ? t("{name}'s horse, retired", { name: one.name }) : one.name + " · " + tally(one);
  const horse = toSvg({ ...artisanHorse(one), label });
  return h("li", {
    class: "shelf-horse" + (one.retired ? " retired" : "") + (one.open ? " open" : ""),
    dataset: { list: one.id, stage: one.stage, paint: one.paint },
  }, h("button", {
    type: "button", class: "dh-slot" + (arrived ? " dh-arrived" : ""),
    dataset: { key: "portrait-" + one.id },
    attrs: { "aria-haspopup": "dialog", "aria-label": t("Horse portrait · {name}", { name: one.name }) + " · " + (one.retired ? when(one) : tally(one)) },
    on: { click: () => page.inspect(one) },
  }, h("span", { class: "dh-lamp" }), h("span", { class: "dh-mini" }, horse),
  h("span", { class: "dh-plate" }, h("strong", { text: one.name }), " ", h("small", { text: one.retired ? when(one) : tally(one) }))));
}

export function showCabinet(page, horses) {
  const retired = horses.filter(one => one.retired), going = horses.filter(one => !one.retired);
  const placed = retired.find(one => one.id === page.arrived);
  const still = readEnvironment(page.app).still;
  $("horsesTop").replaceChildren(...retired.map(one => shelfHorse(page, one, !still && one === placed)));
  $("horsesStable").replaceChildren(...going.map(one => shelfHorse(page, one, false)));
  $("horsesTopBlock").hidden = !retired.length;
  $("horsesStableBlock").hidden = !going.length;
  $("horsesSummary").textContent = placed
    ? placed.name + say(" has joined the top shelf.", " har fått plats på översta hyllan.")
    : (horses.length === 1 ? t("One horse so far.") : t("{n} horses.", { n: horses.length })) +
      (retired.length ? " " + (retired.length === 1 ? t("One has retired.") : t("{n} have retired.", { n: retired.length })) : "");
  $("horsesAlone").hidden = horses.length > 1;
  $("horseArrival").replaceChildren();
  if (placed) $("horseArrival").append(h("button", {
    type: "button", class: "btn btn-primary", text: certificateAction(),
    attrs: { "aria-haspopup": "dialog" }, on: { click: () => page.inspect(placed, true) },
  }));
}

function facts(one) {
  const item = (label, value) => h("div", {}, h("dt", { text: label }), h("dd", { text: value }));
  const average = one.ratings.length ? one.ratings.reduce((total, r) => total + r, 0) / one.ratings.length : null;
  const motif = one.retired && motifName(one);
  return h("dl", { class: "dh-facts" },
    item(say("Films watched", "Sedda filmer"), one.seen + " / " + one.total),
    item(say("Colour", "Färg"), PAINTS.find(p => p.id === one.paint).name),
    average && item(say("Average rating", "Snittbetyg"), decimal(average) + " / 5"),
    motif && item(say("Gold motif", "Guldmotiv"), motif),
    one.retired && item(say("Completed", "Färdig"), when(one)));
}

export function showPortrait(page, one, certificate = false) {
  const c = { ...inks(), ...one.palette };
  const dialog = h("dialog", { class: "horse-portrait", attrs: { "aria-labelledby": "horseProofTitle" } });
  const title = h("h2", { id: "horseProofTitle" });
  const close = h("button", { type: "button", class: "btn", text: t("Close"), on: { click: () => dialog.close() } });
  const status = h("p", { class: "fine", attrs: { role: "status" } });
  const body = h("div", { class: "dh-proof" }), actions = h("div", { class: "row" });
  dialog.append(h("div", { class: "dh-proof-head" }, title, close), body, actions, status);

  function proof(cert) {
    const name = cert ? certificateTitle() + " · " + one.name : t("Horse portrait · {name}", { name: one.name });
    const caption = cert ? say("All " + plural(one.total, "film") + " watched", "Alla " + plural(one.total, "film") + " sedda")
      : t("{films} watched", { films: plural(one.seen, "film") }).toLocaleUpperCase(LOCALE);
    const label = [name, caption, one.retired && when(one), one.retired && motifName(one)].filter(Boolean).join(". ");
    const drawing = cert ? horseCertificate(one, c, { caption, label }) : horsePortrait(one, c, { caption, label });
    title.textContent = name;
    status.textContent = "";
    dialog.classList.toggle("dh-certificate", cert);
    body.replaceChildren(toSvg(drawing));
    if (!cert) body.append(facts(one));
    const save = h("button", { type: "button", class: "btn btn-primary", text: t("Save PNG") });
    save.addEventListener("click", async () => {
      if (save.hasAttribute("aria-busy")) return;
      save.setAttribute("aria-busy", "true");
      try {
        await document.fonts.ready;
        const file = "kuvert-" + (slugify(one.name).slice(0, 70) || "dala") + (cert ? "-certificate.png" : "-horse.png");
        const image = await toBlob(toCanvas(drawing, { scale: cert ? 4 : 4.5 }));
        if (!image) throw Error();
        if (!dialog.open || !save.isConnected) return;
        download(image, file, "image/png");
        status.textContent = t("Picture saved as {file}.", { file });
      } catch {
        status.textContent = t("The image couldn't be made.");
      } finally { save.removeAttribute("aria-busy"); }
    });
    actions.replaceChildren(save);
    if (cert) actions.append(h("button", {
      type: "button", class: "btn", text: say("Print certificate", "Skriv ut diplom"),
      on: { click: async () => {
        await document.fonts.ready;
        if (dialog.open && save.isConnected) printSheets([drawing], "certificate");
      } },
    }));
    if (one.retired) actions.append(h("button", {
      type: "button", class: "btn", text: cert ? t("Horse portrait") : certificateAction(),
      on: { click: () => { proof(!cert); close.focus(); } },
    }));
    if (!cert) {
      actions.append(h("button", {
        type: "button", class: "btn", text: say("To workshop", "Till verkstaden"),
        on: { click: () => { dialog.close(); page.open("work", one.id); } },
      }));
      if (!one.open) actions.append(h("button", {
        type: "button", class: "link", dataset: { key: "shelf-open-" + one.id }, text: t("Open this list"),
        on: { click: () => { dialog.close(); page.app.settings.switchList(one.id); } },
      }));
    }
  }

  proof(certificate && one.retired);
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
