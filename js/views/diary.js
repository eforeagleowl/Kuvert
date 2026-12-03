// The diary's page: everything that has happened in this list, evening by evening (js/state/diary.js keeps
// it). Three things to do here: step back the latest turn, look back at how things stood on an earlier
// day, and read the evenings themselves. A page of Stats, fetched when first opened.
import { $, h, keepFocus } from "../ui/dom.js";
import { t, plural } from "../i18n/index.js";
import { paintedHorse } from "../ui/horse.js";
import { starText, paintStage, PAINT_NAMES, rankedFilms, recentWatched } from "../state/stats.js";
import { defaultWatchDate, dayLong, clockLabel, isoToDate, isoDay, validDate } from "../state/dates.js";
import { say, listed } from "../state/diary-words.js";

const DAY = 86400000;
const DAYS_SHOWN = 14;

export class DiaryPage {
  constructor(app) {
    this.app = app;
    this.shown = DAYS_SHOWN;
    this.then = null; // the day looked back at: days since the first evening
    // The horse of the look back, painted as it was that evening. It is one horse for as long as the page
    // lives, so sliding through the days paints it and strips it. (At the depot there is no horse to paint.)
    this.horse = app.seagal ? null : paintedHorse();
    if (this.horse) {
      this.horse.dataset.fixed = ""; // the horse's own upkeep leaves this one alone (js/ui/horse.js)
      $("thenCard").append(h("div", { class: "then-horse", attrs: { "aria-hidden": "true" } }, this.horse));
    }
    this.facts = $("thenCard").appendChild(h("div", { class: "then-facts" }));
    // The key that steps back, as this device's keyboard has it.
    if (/Mac|iPhone|iPad/.test(navigator.platform || "")) document.querySelector(".keys-hint kbd").textContent = "⌘";
    $("diaryStep").addEventListener("click", () => app.stepBack());
    $("diaryMore").addEventListener("click", () => {
      this.shown += DAYS_SHOWN * 2;
      this.render();
    });
    $("thenDay").addEventListener("input", (e) => {
      this.then = Number(e.target.value);
      this.renderThen();
    });
    $("diaryErase").addEventListener("click", () => this.erase());
    app.diary.addEventListener("change", () => app.router.page === "diary" && app.renderSoon());
  }

  render() {
    keepFocus(() => {
      this.renderStep();
      this.renderThen();
      this.renderDays();
    });
  }

  // ---------------------------------------------------------------- step back
  renderStep() {
    const { diary } = this.app,
      turn = diary.lastTurn();
    $("diaryStep").disabled = !turn || this.app.store.writeLocked;
    $("diaryStepText").textContent = turn
      ? t("The latest: {what}, {when}.", { what: say(turn, this.app), when: this.when(turn.t) })
      : t("Nothing to take back yet. Everything you do from here on is written down, and any of it can be taken back, the latest first.");
  }
  // "today at 21:14", "on Tue 2 Dec 2026"
  when(time) {
    const day = defaultWatchDate(new Date(time));
    return day === defaultWatchDate() ? t("today at {time}", { time: clockLabel(new Date(time)) }) : t("on {day}", { day: dayLong(day) });
  }

  // ---------------------------------------------------------------- look back
  /** The evenings the diary covers: from the first with something on it to today. */
  range() {
    const span = this.app.diary.span();
    if (!span) return null;
    const first = isoToDate(defaultWatchDate(new Date(span.first))),
      today = isoToDate(defaultWatchDate());
    return { first, days: Math.max(0, Math.round((today - first) / DAY)) };
  }
  dayAt(range, n) {
    const d = new Date(range.first);
    d.setDate(d.getDate() + n);
    return isoDay(d);
  }
  renderThen() {
    const { diary, catalog, store } = this.app,
      range = this.range(),
      box = $("diaryThen");
    box.hidden = !range || range.days < 1;
    if (box.hidden) return;
    // First time here: a year ago if the diary goes back that far, else its first evening.
    if (this.then === null || this.then > range.days) this.then = range.days >= 365 ? range.days - 365 : 0;
    const slider = $("thenDay");
    slider.max = String(range.days);
    slider.value = String(this.then);
    const day = this.dayAt(range, this.then);
    // The jumps on offer, and which one the slider stands on.
    const jumps = [
      [0, t("The first evening")],
      ...(range.days >= 365 ? [[range.days - 365, t("A year ago")]] : []),
      ...(range.days >= 30 ? [[range.days - 30, t("A month ago")]] : []),
      ...(range.days >= 7 ? [[range.days - 7, t("A week ago")]] : []),
      [range.days, t("Today")],
    ];
    $("thenJumps").replaceChildren(
      ...jumps.map(([n, label]) =>
        h("button", {
          type: "button",
          text: label,
          dataset: { key: "then-" + n },
          attrs: { "aria-pressed": String(n === this.then) },
          on: {
            click: () => {
              this.then = n;
              this.renderThen();
            },
          },
        }),
      ),
    );
    // How things stood when that evening ended (an evening lasts until four).
    const end = isoToDate(day).getTime() + 16 * 3600000,
      p = diary.progressAt(end);
    // A film written down later than it was watched (its date says when) had been watched by then all the same.
    for (const id of store.p.seen)
      if (!p.seen.has(id) && validDate(store.p.dates[id]) && store.p.dates[id] <= day) {
        p.seen.add(id);
        p.dates[id] = store.p.dates[id];
      }
    const total = catalog.films.length,
      n = [...p.seen].filter((id) => catalog.byId.has(id)).length,
      stage = paintStage(n, total),
      latest = recentWatched(p, catalog, 1)[0],
      top = rankedFilms(p, catalog)[0],
      since = store.p.seen.size - n;
    for (let k = 1; k <= 5; k++) this.horse?.classList.toggle("p" + k, stage >= k);
    // The slider says the evening and the count it stands on; the card beside it shows the rest.
    slider.setAttribute("aria-valuetext", t("{day}: {n} of {total} watched", { day: dayLong(day), n, total }));
    const stars = latest && p.reviews[latest.id]?.rating;
    const fact = (label, value) => h("div", {}, h("dt", { text: label }), h("dd", { text: value }));
    this.facts.replaceChildren(
      h("p", { class: "kicker", text: this.then === range.days ? t("As it stands today") : dayLong(day) }),
      h("p", { class: "then-count" }, h("b", { text: String(n) }), t(" of {total} watched", { total })),
      h("div", { class: "then-bar", attrs: { "aria-hidden": "true" } }, h("i", { style: { "--p": (total ? (n / total) * 100 : 0) + "%" } })),
      h(
        "dl",
        { class: "then-list" },
        ...(this.horse ? [fact(t("The horse"), t(PAINT_NAMES[stage]))] : []),
        ...(latest ? [fact(t("Latest film"), latest.t + (stars ? " · " + starText(stars) : ""))] : []),
        ...(top ? [fact(t("Top of your ranking"), top.t)] : []),
        ...(since > 0 && this.then !== range.days ? [fact(t("Since then"), t("{films} more", { films: plural(since, "film") }))] : []),
      ),
    );
  }

  // ---------------------------------------------------------------- the evenings
  renderDays() {
    const items = listed(this.app),
      dated = items.filter((x) => x.t > 0),
      undated = items.filter((x) => x.t <= 0);
    const days = new Map();
    for (const item of dated) {
      const day = defaultWatchDate(new Date(item.t));
      days.set(day, [...(days.get(day) || []), item]);
    }
    const all = [...days],
      shown = all.slice(0, this.shown);
    const line = (item) =>
      h(
        "li",
        { class: "diary-line" + (item.taken ? " taken" : "") + (item.undo ? " undo" : "") },
        item.time ? h("time", { text: clockLabel(new Date(item.t)), attrs: { datetime: new Date(item.t).toISOString() } }) : null,
        h("span", { class: "diary-what" }, item.text, item.taken ? h("span", { class: "diary-taken", text: " · " + t("taken back") }) : ""),
      );
    $("diaryDays").replaceChildren(
      ...shown.map(([day, list]) => h("li", { class: "diary-day" }, h("h3", { text: dayLong(day) }), h("ol", {}, ...list.map(line)))),
      ...(undated.length && shown.length === all.length
        ? [h("li", { class: "diary-day" }, h("h3", { text: t("On no known day") }), h("p", { class: "fine", text: t("{films} from before, with no date.", { films: plural(undated.length, "film") }) }))]
        : []),
    );
    $("diaryEmpty").hidden = items.length > 0;
    $("diaryMore").hidden = shown.length >= all.length;
    $("diarySummary").textContent = dated.length ? t("{days} in the diary", { days: plural(all.length, "evening") }) : "";
    $("diaryErase").disabled = !this.app.diary.entries.length || this.app.store.writeLocked;
    $("diaryBroken").hidden = !this.app.diary.broken;
  }

  async erase() {
    const ok = await this.app.dialogs.confirm({
      title: t("Erase the diary?"),
      text: t("Your progress stays exactly as it is: every watched film, star and note. What goes is how it came about, and with it the way to step back past today. Letters to yourself are kept."),
      confirm: t("Erase the diary"),
      danger: true,
    });
    if (!ok) return;
    this.app.diary.erase();
    this.shown = DAYS_SHOWN;
    this.then = null;
    this.app.toast.show(t("Diary erased. It starts again from how things stand."));
    this.render();
  }
}
