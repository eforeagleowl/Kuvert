// Adjust and its count. The tickets stay sealed, including when no film fits.
import { $, h, icon, keepFocus } from "../ui/dom.js";
import { KEYS } from "../compat/keys.js";
import { plural, t } from "../i18n/index.js";
import { preferenceChips } from "../state/draw.js";
import { alternatives, combination, recall } from "../state/filters.js";

export class Filters {
  constructor(evening) {
    this.evening = evening;
    const { store, list } = evening.app;
    this.key = KEYS.filterPresets(list.id);
    this.saved = this.read();
    window.addEventListener("storage", (event) => {
      if (event.key !== this.key) return;
      this.saved = this.read();
      this.showSaved();
      evening.app.renderSoon();
    });

    $("runtimeLimit").add(new Option(t("90 min or less"), "90"), 1);
    const source = $("subscriptionOnly");
    const field = source.closest("label");
    source.type = "radio";
    const choice = (input, label) => {
      input.name = "drawSource";
      return h("label", {}, input, h("span", { text: label }));
    };
    const sources = h("fieldset", { class: "filter-sources" }, h("legend", { text: t("Where to watch") }),
      choice(h("input", { type: "radio", id: "anySource" }), t("All sources")),
      choice(h("input", { type: "radio", id: "shelfOnly" }), t("On my shelf")),
      choice(source, t("Shelf + services")));
    field.replaceWith(sources);
    sources.addEventListener("change", () => {
      const subscriptionOnly = source.checked;
      store.set({ subscriptionOnly, shelfOnly: $("shelfOnly").checked });
      if (subscriptionOnly && !store.settings.selectedServices[store.settings.country]?.length) evening.app.settings.openServices();
    });

    this.savedRow = h("div", { id: "savedFilters", class: "filter-saved" });
    $("prefTitle").parentNode.after(this.savedRow);
    this.showSaved();
    this.saveButton = h("button", { class: "link", type: "button", id: "saveFilters", text: t("Save these filters"),
      on: { click: () => this.save() } });
    this.totals = h("dl", { id: "ticketBreakdown" });
    this.why = h("details", { class: "filter-count", id: "ticketMath" },
      h("summary", { text: t("How are tickets counted?") }),
      h("p", { class: "fine", text: t("Each series gets one ticket. Only its first unwatched part can come out. Each ticket is counted against the first rule that leaves it out.") }),
      this.totals);
    const done = $("donePreferences");
    done.className = "btn btn-primary";
    this.options = h("div", { class: "filter-options", id: "filterOptions" });
    $("metadataHint").before(this.options);
    $("clearFilters").before(this.why, done, h("div", { class: "filter-actions" }, this.saveButton));
    this.saveButton.after($("clearFilters"));
  }

  read() {
    const { storage, catalog } = this.evening.app;
    try {
      const rows = JSON.parse(storage?.getItem(this.key) || "[]");
      if (Array.isArray(rows)) return rows.map((row) => combination(row, catalog)).filter(Boolean);
    } catch {}
    return [];
  }
  write(rows) {
    const { storage, toast } = this.evening.app;
    try {
      storage.setItem(this.key, JSON.stringify(rows));
    } catch {
      toast.show(t("This browser couldn’t save your filters."));
      return;
    }
    this.saved = rows;
    this.showSaved();
    this.evening.app.renderSoon();
    $("donePreferences").focus();
  }
  save() {
    const { store, catalog } = this.evening.app;
    const next = combination(store.settings, catalog);
    if (next && !this.has(next)) this.write([...this.saved, next]);
  }
  has(next) {
    return this.saved.some((row) => JSON.stringify(row) === JSON.stringify(next));
  }
  showSaved() {
    const { catalog, store } = this.evening.app;
    this.savedRow.hidden = !this.saved.length;
    this.savedRow.replaceChildren(...this.saved.map((row) => {
      const label = preferenceChips(row, catalog, () => row.finishTime).map((chip) => chip.label).join(" · ");
      return h("div", { class: "filter-shortcut" },
        h("button", { type: "button", text: label, attrs: { "aria-label": t("Use saved filters · {label}", { label }) },
          on: { click: () => this.apply(recall(row, store.now())) } }),
        h("button", { type: "button", attrs: { "aria-label": t("Forget saved filters · {label}", { label }) },
          on: { click: () => this.write(this.saved.filter((item) => item !== row)) } }, icon("x")));
    }));
  }
  apply(changes) {
    const { store } = this.evening.app;
    store.set(changes);
    this.evening.syncInputs();
    $("search").value = store.settings.query;
    $("drawSelection").checked = store.settings.drawSelection;
    if (changes.query) this.evening.app.learnPremises?.();
    this.evening.setOpen(false);
  }
  render(env, counts, eligible, active) {
    const { settings, catalog, p } = env;
    const next = combination(settings, catalog);
    this.saveButton.hidden = !next || this.has(next);
    $("servicesSummary").hidden = $("changeServices").hidden = !settings.subscriptionOnly;
    const tickets = plural(eligible, "ticket");
    $("donePreferences").textContent = eligible ? t("Keep {tickets}", { tickets }) : t("Close · {tickets}", { tickets });
    const remaining = catalog.films.length - p.seen.size;
    const signature = JSON.stringify([remaining, counts, eligible]);
    if (signature !== this.counted) {
      this.counted = signature;
      const row = (label, n) => [h("dt", { text: label }), h("dd", { text: String(n) })];
      const less = (label, n) => n ? row(label, "−" + n) : [];
      this.totals.replaceChildren(
        ...row(t("Unwatched films"), remaining),
        ...row(t("Tickets after grouping series"), counts.tickets),
        ...less(t("Set aside"), counts.skipped),
        ...less(t("Seen by a friend"), counts.group),
        ...less(t("Outside your selection"), counts.selection),
        ...less(t("Outside your time limit"), counts.time),
        ...less(t("Different mood"), counts.mood),
        ...less(t("Outside your sources"), counts.source),
        ...row(t("Tickets tonight"), eligible),
      );
    }
    const offers = active && !eligible ? alternatives(env) : [];
    this.options.hidden = !offers.length;
    const key = JSON.stringify(offers);
    if (this.offered === key) return;
    this.offered = key;
    keepFocus(() => this.options.replaceChildren(
      h("h3", { text: t("Nothing quite fits.") }),
      h("p", { class: "fine", text: t("Choose one change. The titles stay sealed.") }),
      ...offers.map(({ label, changes, count }) => h("button", { type: "button", class: "btn", dataset: { key: "offer-" + label },
        on: { click: () => this.apply(changes) } }, h("span", { text: label }), h("b", { text: plural(count, "ticket") })))));
  }
}
