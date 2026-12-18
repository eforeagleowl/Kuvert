// A yearbook is a separate, local export. Only the watches on the selected pages
// enter the snapshot, and the PDF writer receives personal writing only by request.
import { h, icon } from "../ui/dom.js";
import { t, plural } from "../i18n/index.js";
import { download } from "../storage/files.js";

export function downloadYear(data, progress, plain = false) {
  const { year, films } = data;
  const dates = {}, reviews = {}, runtimes = {};
  for (const { id } of films) {
    dates[id] = progress.dates[id];
    runtimes[id] = progress.runtimes[id];
    reviews[id] = { ...progress.reviews[id] };
  }
  const written = films.some(({ id }) => reviews[id].note || reviews[id].moment);
  const checkbox = h("input", { type: "checkbox", id: "fy-include", autocomplete: "off" });
  const typeset = h("input", { type: "checkbox", id: "fy-plain", autocomplete: "off", checked: plain });
  const printChoice = h("label", { class: "fy-consent", hidden: true }, typeset, t("Use plain type"));
  checkbox.addEventListener("change", () => { printChoice.hidden = !checkbox.checked; });
  const status = h("p", { class: "fine", attrs: { role: "status" } });
  const save = h("button", { class: "btn btn-primary", type: "button", on: { click: generate } }, icon("download"), t("Download PDF"));
  const cancel = h("button", { class: "btn btn-quiet", type: "button", text: t("Cancel"), on: { click: () => dialog.close() } });
  const dialog = h("dialog", { id: "fy-export", attrs: { "aria-labelledby": "fy-export-title" } },
    h("p", { class: "kicker", lang: "sv", text: "Mitt filmår · " + year }),
    h("h2", { id: "fy-export-title", text: t("Download yearbook") }),
    h("p", { text: t("Your cover, highlights and journal for {year} with dates and ratings for {films}.", { year, films: plural(films.length, "film") }) }),
    written && h("label", { class: "fy-consent" }, checkbox, t("Include my notes and favorite moments")),
    written && h("p", { class: "fine", text: t("Leave this unchecked to keep your writing out of the PDF.") }), printChoice,
    h("div", { class: "row" }, save, cancel), status);

  const controller = new AbortController();
  const { signal } = controller;
  dialog.addEventListener("close", () => {
    controller.abort();
    dialog.remove();
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();

  async function generate() {
    const includeNotes = written && checkbox.checked;
    save.disabled = checkbox.disabled = typeset.disabled = true;
    status.textContent = t("Preparing yearbook…");
    try {
      const { yearbookPDF } = await import("../print/film-year-pdf.js");
      if (signal.aborted || !dialog.open) return;
      const p = { dates, runtimes, reviews: {} };
      for (const { id } of films) {
        p.reviews[id] = includeNotes ? reviews[id] : { rating: reviews[id].rating };
      }
      const blob = await yearbookPDF({ data, p, includeNotes, plain: typeset.checked, signal,
        onProgress: (page) => { status.textContent = t("Preparing page {n}…", { n: page }); } });
      if (signal.aborted || !dialog.open) return;
      download(blob, "Kuvert-" + year + (includeNotes ? "-personal" : "") + ".pdf", "application/pdf");
      dialog.close();
    } catch {
      if (signal.aborted || !dialog.open) return;
      status.textContent = t("Could not create the PDF. Please try again.");
      save.disabled = checkbox.disabled = typeset.disabled = false;
      save.focus();
    }
  }
}
