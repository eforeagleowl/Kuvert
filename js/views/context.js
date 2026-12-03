// Under tonight's ticket: an envelope's own note on the film (a word from the curator, which edition it
// recommends, and questions for afterwards), or for any other film how its running time was sourced.
// Tonight's, and so here from the start; it used to live with the Envelopes page.
import { $, h } from "../ui/dom.js";
import { t, swedish, localized } from "../i18n/index.js";
import { metadataFor, factsKnown } from "../state/facts.js";

const sourceLink = (source) => {
  const url = typeof source === "string" ? source : source?.url;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? h("a", { href: u.href, target: "_blank", rel: "noopener", text: t("Source") }) : null;
  } catch {
    return null;
  }
};

export class FilmContext {
  constructor(app) {
    this.app = app;
    this.key = null;
  }
  /** Painted again only when what it would say changes: the film, whether it's watched, the envelope, the facts arriving. */
  render(f) {
    const { store, stage } = this.app;
    const data = f && metadataFor(f.id),
      key = [f?.id, store.p.seen.has(f?.id), stage.open, factsKnown()].join(":");
    if (key === this.key) return;
    this.key = key;
    const target = $("filmContext");
    target.hidden = !data || !stage.open || stage.finale;
    if (target.hidden) return;
    const watched = store.p.seen.has(f.id);
    const questions = data.questions ? (Array.isArray(localized(data.questions)) ? localized(data.questions) : data.questions?.[swedish ? "sv" : "en"] || []) : null;
    // replaceChildren would print a null as the word "null": only real nodes go in.
    target.replaceChildren(
      ...[
        h("p", { class: "kicker", text: t(data.context ? "A note from the curator" : "About this presentation") }),
        data.context ? h("p", { text: localized(data.context) }) : null,
        data.editionNote || data.editionNotes ? h("p", { class: "fine", text: localized(data.editionNote || data.editionNotes) }) : null,
        questions
          ? watched
            ? h("details", {}, h("summary", { text: t("After the film · conversation starters") }), h("ol", {}, ...questions.map((q) => h("li", { text: q }))))
            : h("p", { class: "fine", text: t("Discussion prompts open after you mark the film watched.") })
          : null,
        sourceLink(data.source),
      ].filter(Boolean),
    );
  }
}
