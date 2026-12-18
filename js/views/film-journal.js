// Two views of the same dated watches. Opening a year or a month never changes the watch date.
import { h, icon } from "../ui/dom.js";
import { LOCALE, decimal, plural, t } from "../i18n/index.js";
import { illustratedFilm } from "../print/illustrated.js";
import { dateFull, isoToDate } from "../state/dates.js";
import { metadataFor } from "../state/facts.js";
import { runtimeOf } from "../state/film-year.js";
import { ratingOf, stampValue } from "../state/stats.js";
import { iconFY } from "./film-year-art.js";
import { buttonFY, selectFY } from "./film-year-ui.js";

const monthName = new Intl.DateTimeFormat(LOCALE, { month: "long" });
const shortMonth = new Intl.DateTimeFormat(LOCALE, { month: "short" });
const weekday = new Intl.DateTimeFormat(LOCALE, { weekday: "short" });
const duration = (m) => t("{h}h {m}m", { h: Math.floor(m / 60), m: m % 60 });

function summary(p, films) {
  const known = films.map((f) => runtimeOf(p, f)).filter((m) => m > 0);
  const facts = [plural(films.length, "film")];
  if (known.length) facts.push(duration(known.reduce((a, b) => a + b, 0)));
  const missing = films.length - known.length;
  if (missing) facts.push(t("{films} without a runtime", { films: plural(missing, "film") }));
  return facts.join(" · ");
}

export const hasWriting = (review) => !!(review?.note || review?.moment);

export function memory(app, f, typeSwitch) {
  const review = app.store.p.reviews[f.id];
  const written = hasWriting(review);
  const edit = buttonFY("edit", "fy-textlink", () => app.dialogs.editReview(f.id),
    icon("note"), written ? t("Edit note") : t("Add a note"));
  return h("section", { class: "fy-memory" },
    h("div", { class: "fy-row" },
      h("h3", { text: t("My note") }),
      h("div", { class: "fy-meta" }, written && typeSwitch(), edit)),
    !written && h("p", { class: "fy-sub", text: t("Write down a thought or a favorite moment from this film.") }),
    review?.note && h("p", { class: "fy-ink", dir: "auto", text: review.note }),
    review?.moment && h("div", { class: "fy-moment" },
      h("h4", { class: "fy-kicker" }, icon("film"), t("Favorite moment")),
      h("p", { class: "fy-ink", dir: "auto", text: review.moment })));
}

function heading({ app, data, month, calendar, group, onMonth, onBack, notes, notesOnly, onNotes, typeSwitch }, films) {
  const picker = () => selectFY("fy-month", "fy-monthpick", t("Select month"),
    data.months.map((_, i) => [i, monthName.format(new Date(2000, i, 1))]), month, (m) => onMonth(Number(m)));
  const step = (delta, key, label) => h("button", {
    type: "button", class: "fy-step", dataset: { key }, attrs: { "aria-label": label },
    disabled: month + delta < 0 || month + delta > 11, on: { click: () => onMonth(month + delta) },
  }, iconFY("arrow", delta < 0 ? "fy-rev" : ""));
  const controls = h("div", { class: "fy-journal-tools" },
    group ? buttonFY("back", "fy-textlink", onBack, iconFY("arrow", "fy-rev"), t("Overview")) : [
      notesOnly && typeSwitch(),
      !calendar && (notesOnly || notes.length > 0) && buttonFY("notes", "fy-textlink", onNotes,
        icon(notesOnly ? "calendar" : "note"), notesOnly ? t("By month") : t("My notes ({n})", { n: notes.length })),
      !notesOnly && h("div", { class: "fy-steps" }, step(-1, "fy-prev-month", t("Previous month")), step(1, "fy-next-month", t("Next month"))),
    ]);
  return h("div", { class: "fy-heading" },
    h("div", {},
      h("div", { class: "fy-kicker", lang: "sv" }, iconFY("crowns"), calendar ? "Filmkalender" : "Filmdagbok", " · ", data.year),
      h("h2", {}, group ? group.label : notesOnly ? t("My notes") : picker()),
      h("div", { class: "fy-issue", text: summary(app.store.p, films) })),
    controls);
}

function entry({ app, onFilm, notesOnly }, f) {
  const p = app.store.p, date = p.dates[f.id], d = isoToDate(date);
  const review = p.reviews[f.id];
  const preview = review?.note || review?.moment;
  const rating = ratingOf(p, f.id), minutes = runtimeOf(p, f);
  const facts = [f.y, metadataFor(f.id)?.director, minutes && duration(minutes)].filter(Boolean);
  return h("button", {
    type: "button", class: "fy-entry", dataset: { key: "fy-film-" + f.id, film: f.id },
    on: { click: () => onFilm(f) },
  },
    h("time", { class: "fy-date", dateTime: date }, h("b", { text: d.getDate() }), shortMonth.format(d).replace(/\.$/, "")),
    illustratedFilm(f),
    h("span", { class: "fy-entry-text" },
      h("span", { class: "fy-name", text: f.t }),
      h("span", { class: "fy-sub", text: facts.join(" · ") }),
      preview && h("span", { class: "fy-excerpt fy-ink", dir: "auto", text: preview }),
      notesOnly && review?.moment && review.note && h("span", { class: "fy-excerpt fy-ink fy-highlight", dir: "auto", text: review.moment })),
    h("span", { class: "fy-rating" }, rating ? [
      h("span", { attrs: { "aria-hidden": "true" } }, h("span", { class: "fy-stars", text: "★" }), " ", stampValue(rating)),
      h("span", { class: "sr-only", text: t("{n} stars", { n: decimal(rating) }) }),
    ] : t("Not rated")),
    iconFY("arrow"));
}

// The week starts on Monday. A double bill opens a list under the week, so the calendar stays
// legible on a phone and even a whole batch of films marked on one date can be reached.
function calendarGrid(view, films) {
  const { app, data, month, day, onFilm } = view;
  const byDay = new Map();
  for (const f of films) {
    const date = app.store.p.dates[f.id];
    if (!byDay.has(date)) byDay.set(date, []);
    byDay.get(date).push(f);
  }
  const prefix = String(data.year).padStart(4, "0") + "-" + String(month + 1).padStart(2, "0") + "-";
  const end = isoToDate(prefix + "01");
  const offset = (end.getDay() + 6) % 7;
  end.setMonth(month + 1, 0);
  const length = end.getDate();
  const grid = h("div", { class: "fy-cal" });
  for (let i = 0; i < 7; i++) {
    const label = weekday.format(new Date(2024, 0, 1 + i)).replace(/\.$/, ""); // 1 January 2024 was a Monday.
    grid.append(h("span", { class: "fy-dow", text: label }));
  }
  let open;
  const drawer = h("div", { class: "fy-film-day" });
  function toggle(button, week) {
    const close = open === button;
    open?.setAttribute("aria-expanded", "false");
    open = null;
    drawer.remove();
    view.onDay(close ? null : button.dataset.date);
    if (close) return;
    open = button;
    button.setAttribute("aria-expanded", "true");
    const date = button.dataset.date;
    drawer.replaceChildren(h("h3", { text: dateFull(date) }), ...byDay.get(date).map((f) => entry(view, f)));
    week.after(drawer);
  }
  for (let start = 1 - offset; start <= length; start += 7) {
    const week = h("div", { class: "fy-week" });
    grid.append(week);
    for (let n = start; n < start + 7; n++) {
      const date = prefix + String(n).padStart(2, "0"), list = byDay.get(date);
      const label = n < 1 || n > length ? null : h("time", { dateTime: date, text: n });
      if (!list) {
        week.append(h("div", { class: "fy-box" }, label));
        continue;
      }
      const many = list.length > 1, f = list[0];
      const button = h("button", {
        type: "button", class: "fy-box",
        dataset: { date, key: many ? "fy-day-" + date : "fy-film-" + f.id },
        attrs: { "aria-expanded": many ? "false" : null },
        on: { click: () => many ? toggle(button, week) : onFilm(f) },
      }, label, illustratedFilm(f),
        h("span", { class: "sr-only" }, " ", dateFull(date).replace(/^\d+\s*/, ""), " · ", many ? plural(list.length, "film") : f.t),
        many ? h("span", { class: "fy-count", text: list.length, attrs: { "aria-hidden": "true" } }) : null);
      week.append(button);
      if (many && date === day) toggle(button, week);
    }
  }
  return grid;
}

export function journal(view) {
  const films = view.notesOnly ? view.notes : view.group?.films ?? view.data.months[view.month];
  return h("section", { class: "fy-post" },
    heading(view, films),
    !films.length && h("p", { class: "fy-empty-month", text: view.notesOnly ? t("No notes for this year yet.") : t("No films watched this month.") }),
    view.calendar ? calendarGrid(view, films) : [...films].reverse().map((f) => entry(view, f)));
}
