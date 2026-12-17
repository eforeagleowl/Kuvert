import { h } from "../ui/dom.js";
import { decimal, LOCALE, plural, t } from "../i18n/index.js";
import { runtimeOf } from "../state/film-year.js";
import { validDate } from "../state/dates.js";
import { cityFY, iconFY } from "./film-year-art.js";
import { buttonFY, favoritesShelf, selectFY } from "./film-year-ui.js";
import { highlights, perPage } from "./film-edition.js";

const months = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1));
const short = new Intl.DateTimeFormat(LOCALE, { month: "short" });
const long = new Intl.DateTimeFormat(LOCALE, { month: "long" });
const time = (minutes) => t("{h}h {m}m", { h: Math.floor(minutes / 60), m: minutes % 60 });
const kinds = [
  ["director", t("Directors")], ["genre", t("Genres")],
  ["decade", t("Decades")], ["weekday", t("Weekdays")],
];

function metrics(data) {
  const { films, minutes, average, groups, missing } = data;
  const hours = Math.floor(minutes / 60);
  const duration = [hours, h("small", { text: t("h") }), " ", minutes % 60, h("small", { text: t("m") })];
  const most = groups.weekday.filter((g) => g.films.length === groups.weekday[0].films.length);
  const fact = (icon, value, label) => h("div", { class: "fy-metric" }, iconFY(icon), h("strong", {}, value), h("span", { text: label }));
  return h("div", { class: "fy-stats" },
    fact("tickets", films.length, t("Films watched")),
    fact("watch", minutes ? duration : "—", missing ? t("Known viewing time") : t("Viewing time")),
    fact("prize", average == null ? "—" : [decimal(average), h("small", { text: " / 5" })], t("Average rating")),
    fact("day", most.length === 1 ? most[0].label : t("Tie"), t("Favorite night")));
}

function byMonth(view) {
  const { data, app } = view;
  const hours = view.hours && data.minutes > 0;
  const entries = data.months.map((films) => {
    const lengths = films.map((f) => runtimeOf(app.store.p, f));
    const minutes = lengths.reduce((n, m) => n + (m || 0), 0);
    return { films, minutes, value: hours ? minutes : films.length };
  });
  const peak = Math.max(...entries.map((e) => e.value));
  const leaders = entries.filter((e) => e.value === peak);
  const buttons = [t("Films"), t("Hours")].map((text, i) => {
    const btn = buttonFY("unit-" + i, "", () => { view.hours = !!i; view.paint(); }, text);
    btn.setAttribute("aria-pressed", String(!!i === hours));
    btn.disabled = i === 1 && !data.minutes;
    return btn;
  });
  const chart = entries.map(({ films, minutes, value }, i) => {
    const unknown = hours && films.length && !minutes;
    const shown = unknown ? "—" : hours ? decimal(minutes / 60) : films.length;
    // A narrow column can fit three digits. Keep the exact duration in the
    // button description and journal even when the bar uses whole hours.
    const compact = hours && shown.length > 3;
    const label = long.format(months[i]) + " · " + plural(films.length, "film") + (minutes ? " · " + time(minutes) : "");
    const btn = buttonFY("month-" + i, value === peak ? "fy-high" : "", () => view.openMonth(i),
      h("span", { class: compact ? "fy-value fy-precise" : "fy-value", text: shown }),
      compact && h("span", { class: "fy-value fy-rounded", text: Math.round(minutes / 60) }),
      h("i", { class: "fy-bar", style: { "--size": 71 * value / peak + "%" } }),
      h("span", { class: "fy-month-label", text: short.format(months[i]).replace(/\.$/, "").slice(0, 3) }),
      h("span", { class: "sr-only", text: " · " + label }));
    btn.title = label;
    return btn;
  });
  const high = leaders.length === 1
    ? t("{month} was your busiest month", { month: long.format(months[entries.indexOf(leaders[0])]) })
    : t("{n} months tied for the lead", { n: leaders.length });
  const detail = hours && data.missing ? t("Known viewing time") : high + " · " + (hours ? time(peak) : plural(peak, "film"));
  return h("section", {},
    h("div", { class: "fy-row fy-controls" }, h("h3", { text: t("By month") }),
      h("div", { class: "fy-segment", attrs: { role: "group", "aria-label": t("Monthly measure") } }, buttons)),
    h("div", { class: "fy-months" }, chart),
    h("p", { class: "fy-insight", text: detail }));
}

function mostWatched(view) {
  const groups = view.data.groups;
  const options = kinds.filter(([key]) => groups[key].length);
  const kind = groups[view.kind].length ? view.kind : options[0][0];
  const rows = groups[kind], max = rows[0].films.length;
  const chooser = selectFY("fy-group", "fy-which", t("Break down by"), options, kind,
    (key) => { view.kind = key; view.paint(); });
  const buttons = rows.slice(0, 5).map(({ label, films }, i) =>
    buttonFY("rank-" + i, "", () => view.openGroup(kind, label),
      h("span", { text: label }),
      h("span", { class: "fy-line" }, h("i", { style: { "--size": 100 * films.length / max + "%" } })),
      h("b", { text: films.length }), iconFY("arrow")));
  const heading = options.find(([key]) => key === kind)[1];
  return h("section", {},
    h("div", { class: "fy-row fy-controls" }, h("h3", { text: t("Most watched") }), chooser),
    h("div", { class: "fy-ranks" }, buttons),
    h("p", { class: "fy-insight" }, heading, " · ", rows.length,
      kind === "genre" ? " · " + t("Films can have several genres.") : ""));
}

function gallery(view) {
  const { app, data } = view;
  const { films, title } = highlights(app.store.p, data);
  return h("section", { class: "fy-favs" },
    h("div", { class: "fy-row" },
      h("h3", {}, title, data.favorites.length > 0 && h("span", { class: "fy-stars", attrs: { "aria-hidden": "true" }, text: "★★★★★" })),
      buttonFY("book-link", "fy-textlink", () => view.open("book"), t("Open yearbook"), iconFY("arrow"))),
    favoritesShelf(app, films.slice(0, perPage), (f) => view.inspect(f)),
    films.length > perPage && h("div", { class: "fy-more" },
      buttonFY("see-all", "fy-textlink", () => view.open("book", 1), t("See all {n} in the yearbook", { n: films.length }))));
}

// Keep undated marks out of yearly totals. The existing editor and Undo own all changes.
function undated(view) {
  const { app, data } = view;
  if (!data.undated) return null;
  const box = h("details", { class: "fy-unknown", open: view.datesOpen },
    h("summary", { dataset: { key: "fy-dates" }, text: t("Add watch dates ({n})", { n: data.undated }) }));
  const fill = () => {
    if (!box.open || box.childElementCount > 1) return;
    const p = app.store.p;
    for (const f of app.catalog.films) {
      if (!p.seen.has(f.id) || validDate(p.dates[f.id])) continue;
      const button = buttonFY("date-" + f.id, "fy-textlink", () => app.dialogs.editDate(f.id), t("Add watch date"));
      button.setAttribute("aria-label", t("Add watch date") + " · " + f.t);
      box.append(h("div", { class: "fy-row" }, h("span", { text: f.t + " (" + f.y + ")" }), button));
    }
  };
  box.addEventListener("toggle", () => {
    if (!box.isConnected) return;
    view.datesOpen = box.open;
    fill();
  });
  fill();
  return box;
}

export function overview(view) {
  const { data, app } = view;
  const hero = h("div", { class: "fy-hero" },
    h("div", {},
      h("div", { class: "fy-kicker", lang: "sv" }, iconFY("crowns"), "Mitt filmliv · ", data.year),
      h("h2", { class: "fy-title", text: t("My film year") })),
    cityFY());
  if (!data.films.length) {
    return [hero, h("div", { class: "fy-empty" },
      h("p", { text: data.undated ? t("Add a watch date to start your film year.") : t("Your film year starts with your first dated watch.") }),
      !data.undated && buttonFY("library", "fy-textlink", () => app.router.show("library"), t("Library"), iconFY("arrow"))),
      undated(view)];
  }
  return [hero, metrics(data), h("div", { class: "fy-charts" }, byMonth(view), mostWatched(view)),
    data.missing > 0 && h("p", { class: "fy-chart-note", text: t("{films} without a runtime", { films: plural(data.missing, "film") }) }),
    undated(view), gallery(view)];
}
