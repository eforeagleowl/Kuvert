// Letters to yourself (js/state/letters.js has the rules, and the diary keeps them): written and sealed on
// the diary's page, where each one waits; handed over on Tonight when its time has come, and read in a
// dialog. Fetched with the diary's page, or when a letter is opened.
import { $, h, icon, keepFocus } from "../ui/dom.js";
import { t, ordinal, plural } from "../i18n/index.js";
import { todayISO, isoDay, dateFull } from "../state/dates.js";
import { choices, standing, newLetter, unseal, MAX_LETTER } from "../state/letters.js";

const dayOf = (ms) => dateFull(isoDay(new Date(ms)));

export class Letters {
  constructor(app) {
    this.app = app;
    this.options = []; // the times a letter can be sealed until, as the select has them
    $("letterText").maxLength = MAX_LETTER;
    $("letterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.write();
    });
    $("letterClose").addEventListener("click", () => $("letterDialog").close());
  }
  where() {
    const { store, catalog } = this.app;
    return { seen: store.p.seen.size, total: catalog.films.length, today: todayISO() };
  }
  letters() {
    return this.app.diary.letters().filter((letter) => typeof letter.text === "string");
  }
  /** A time to seal a letter until, as the select offers it. */
  offer(opens) {
    if (opens.at === "films") return opens.half ? t("At the halfway mark: the {ord} film", { ord: ordinal(opens.n) }) : t("At the {ord} film", { ord: ordinal(opens.n) });
    if (opens.at === "finale") return t("When the last film is watched");
    return t("A year from today: {day}", { day: dateFull(opens.day) });
  }
  /** What a sealed letter is waiting for. */
  waits(letter, where) {
    const { opens } = letter,
      s = standing(letter, where);
    if (opens?.at === "films") return t("It opens at the {ord} film: {films} to go.", { ord: ordinal(opens.n), films: plural(s.films, "film") });
    if (opens?.at === "finale") return t("It opens when the last film is watched: {films} to go.", { films: plural(s.films, "film") });
    return t("It opens on {day}.", { day: dateFull(opens.day) });
  }
  /** The letters' own part of the diary's page: the paper to write on, and every letter where it stands. */
  render() {
    keepFocus(() => this.paint());
  }
  paint() {
    const block = $("lettersBlock");
    block.hidden = this.app.seagal;
    if (block.hidden) return;
    const where = this.where(),
      select = $("letterOpens"),
      picked = select.value;
    this.options = choices(where);
    const keys = this.options.map((opens) => opens.at + (opens.n ?? opens.day ?? ""));
    // (Built again only when the choices have changed: an open select is left alone.)
    if (select.dataset.for !== keys.join()) {
      select.dataset.for = keys.join();
      select.replaceChildren(...this.options.map((opens, i) => new Option(this.offer(opens), keys[i])));
      if (keys.includes(picked)) select.value = picked;
    }
    // The latest letter first (of two written in the same moment, the one the diary has last).
    const letters = this.letters()
        .reverse()
        .sort((a, b) => (b.written || 0) - (a.written || 0)),
      sealed = letters.filter((letter) => !letter.opened).length;
    $("lettersNote").textContent = letters.length ? (sealed ? t("{n} sealed", { n: sealed }) : t("All opened")) : "";
    const button = (text, key, run) => h("button", { class: "link", type: "button", text, dataset: { key }, on: { click: run } });
    $("letterList").replaceChildren(
      ...letters.map((letter) => {
        const ready = !letter.opened && standing(letter, where).ready,
          written = letter.written ? dayOf(letter.written) : "";
        return h(
          "li",
          { class: "letter " + (letter.opened ? "opened" : ready ? "ready" : "sealed"), dataset: { letter: letter.id } },
          icon("mail"),
          h("p", {}, h("strong", { text: letter.opened ? t("Opened {day}", { day: dayOf(letter.opened) }) : written ? t("Sealed {day}", { day: written }) : t("Sealed") }), " ", h("span", { text: letter.opened ? (written ? t("Written {day}.", { day: written }) : "") : ready ? t("Its time has come.") : this.waits(letter, where) })),
          h(
            "p",
            { class: "letter-links" },
            letter.opened ? button(t("Read it again"), "letter-read-" + letter.id, () => this.open(letter.id)) : ready ? button(t("Open it"), "letter-open-" + letter.id, () => this.open(letter.id)) : null,
            button(letter.opened ? t("Throw it away") : t("Tear it up"), "letter-tear-" + letter.id, () => this.tear(letter)),
          ),
        );
      }),
    );
  }
  /** Seals what is on the paper until the time picked. */
  write() {
    const { diary, toast } = this.app,
      text = $("letterText").value.trim(),
      opens = this.options[$("letterOpens").selectedIndex];
    if (!text || !opens) return $("letterText").focus();
    const { half, ...when } = opens, // the halfway mark is a number of films like any other once it is written down
      id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    diary.write("letter", [{ f: "$letter:" + id, k: "letter", v: newLetter(text, when, { seen: this.where().seen }) }]);
    $("letterText").value = "";
    this.app.play("seal");
    toast.show(t("Sealed. Kuvert hands it to you when its time has come."));
    this.render(); // the letter is on the list as the toast says so
    this.app.renderSoon();
  }
  /** Opens a letter whose time has come (or one opened before), and shows it. */
  open(id) {
    const { diary } = this.app,
      letter = this.letters().find((one) => one.id === id);
    if (!letter || (!letter.opened && !standing(letter, this.where()).ready)) return;
    if (!letter.opened) {
      diary.write("letter", [{ f: "$letter:" + id, k: "opened", v: Date.now() }]);
      this.app.play("open");
      this.render();
      this.app.renderSoon();
    }
    const day = letter.written ? dayOf(letter.written) : "";
    $("letterWhen").textContent = !day ? "" : Number.isInteger(letter.had) ? t("Written {day}, with {films} watched.", { day, films: plural(letter.had, "film") }) : t("Written {day}.", { day });
    $("letterBody").replaceChildren(
      ...unseal(letter.text)
        .split(/\n+/)
        .filter((line) => line.trim())
        .map((line) => h("p", { text: line })),
    );
    $("letterDialog").showModal();
    $("letterClose").focus({ preventScroll: true });
  }
  async tear(letter) {
    const { diary, dialogs, toast } = this.app;
    const ok = await dialogs.confirm({
      title: letter.opened ? t("Throw this letter away?") : t("Tear this letter up?"),
      text: letter.opened ? t("It is gone for good.") : t("It is gone for good, unread: nobody will know what it said, you included."),
      confirm: letter.opened ? t("Throw it away") : t("Tear it up"),
    });
    if (!ok) return;
    diary.write("letter", [{ f: "$letter:" + letter.id, k: "letter", v: null }]);
    this.app.play("tear");
    toast.show(letter.opened ? t("The letter is thrown away.") : t("The letter is torn up."));
    this.render();
    this.app.renderSoon();
  }
}
