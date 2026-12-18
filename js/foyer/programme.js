// The evening programme is a view of Tonight. It never draws a replacement or opens
// the envelope itself. Only a film already visible on Tonight can be advertised here.
import { h, s, mark, icon } from "../ui/dom.js";
import { t, swedish, localized, decimal, plural } from "../i18n/index.js";
import { titleParts } from "../i18n/titles.js";
import { illustratedFilm } from "../print/illustrated.js";
import { metadataFor } from "../state/facts.js";
import { dateFull, dayShort, defaultWatchDate, validDate } from "../state/dates.js";
import { allWatched, computeMilestones, starText } from "../state/stats.js";
import { onThisDay } from "../state/memory.js";
import { listRecords, watchedAcross } from "../state/shared.js";
import { CURATED_COLLECTIONS } from "../data/curated.js";
import { GALA_LIST_ID, readCustomLists } from "../data/lists.js";
import { arrivals } from "../station/timetable.js";

const say = (en, sv) => swedish ? sv : en;
const span = (cls, ...children) => h("span", { class: cls }, children);
const button = (key, cls, click, ...children) =>
  h("button", { type: "button", class: cls, dataset: { key: "fj-" + key }, on: { click } }, children);
const arrow = () => s("svg", { viewBox: "0 0 24 24", class: "icon", "aria-hidden": "true" },
  s("path", { d: "M3 12h17m-7-7 7 7-7 7" }));

export function visiblePick({ stage, store }) {
  const film = store.currentFilm;
  return film && !store.p.seen.has(film.id) && stage.open && !stage.busy &&
    stage.mode === "tonight" && stage.shown?.id === film.id ? film : null;
}

export function latestWatch({ store, catalog }) {
  const [row] = arrivals(store.p, catalog, 1, defaultWatchDate());
  return validDate(row?.date) ? row : null;
}

// The closed envelope always uses the same block, including the very first visit.
function sealedPrint() {
  return s("svg", { class: "fj-seal", viewBox: "0 0 100 150", "aria-hidden": "true" },
    s("path", { d: "M5 5H95V145H5ZM20 31H80M20 119H80", stroke: "#e6b973", fill: "none" }),
    s("use", { href: "#crowns", x: 40, y: 11, width: 20, height: 16, fill: "#f0bc67" }),
    s("circle", { cx: 50, cy: 75, r: 38, fill: "#cd4a2a" }),
    s("path", { d: "M6 58H94V103H6Z", fill: "#142737", opacity: .7 }),
    s("path", { d: "M9 51H91V98H9Z", fill: "#d99752" }),
    s("path", { d: "M9 98 50 66 91 98Z", fill: "#f4d9a7", stroke: "#b87348" }),
    s("path", { d: "M9 51H91L50 83Z", fill: "#fff1c4", stroke: "#d6995b" }),
    s("circle", { cx: 50, cy: 79, r: 11, fill: "#9a291e", stroke: "#ebac62", "stroke-width": 2 }),
    s("use", { href: "#dala-mark", x: 43, y: 73, width: 14, height: 12, fill: "#fce3ae" }),
    s("path", { d: "m50 124 3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1Z", fill: "#eab355" }));
}

function keepsake() {
  return s("svg", { viewBox: "0 0 120 116", class: "fj-postage", "aria-hidden": "true" },
    s("g", { transform: "translate(26 0) scale(.95)" },
      s("path", { fill: "#fff1cc", stroke: "#fff1cc", "stroke-width": 5, "stroke-dasharray": "4 3", d: "M3 3H97V112H3Z" }),
      s("path", { fill: "#a43122", d: "M6 6H94V109H6Z" }),
      s("path", { fill: "none", stroke: "#f6d794", d: "M10 10H90V105H10Z" }),
      s("text", { x: 50, y: 26, fill: "#ffe9c5", "text-anchor": "middle", "font-size": 14, "letter-spacing": 2 }, "SVERIGE"),
      s("use", { href: "#dala-mark", x: 17, y: 30, width: 66, height: 59, fill: "#ffe2a2" }),
      s("path", { fill: "#3f9395", stroke: "#96281b", "stroke-width": 2, d: "M44 52Q54 44 68 48L69 58 53 56Z" }),
      s("text", { x: 50, y: 99, fill: "#ffe0ac", "text-anchor": "middle", "font-size": 11 }, "10 ÖRE")),
    s("path", { fill: "none", stroke: "#203b4c", "stroke-width": 3, opacity: .62, transform: "translate(-62 72) rotate(-18)",
      d: "M0 7Q14 0 30 6T60 7T90 6T130 5M0 18Q14 11 30 17T60 18T90 17T130 16M0 29Q14 22 30 28T60 29T90 28T130 27" }));
}

function recent(app, go) {
  const last = latestWatch(app);
  if (!last) return button("browse", "fj-recent", () => go("library"),
    h("small", { text: say("Library", "Bibliotek") }), h("b", { text: plural(app.catalog.films.length, "film") }), arrow());
  const { film, date, rating } = last;
  const stars = rating && span("fj-starsline", starText(rating));
  if (stars) {
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", t(rating === 1 ? "1 star" : "{n} stars", { n: decimal(rating) }));
  }
  return button("recent", "fj-recent", () => app.dialogs.editReview(film.id),
    h("small", { text: say("Latest", "Senast") + " · " + dayShort(date) }), h("b", { text: film.t }), stars, arrow());
}

function programmeCard(app, go, today) {
  const { store, catalog, stage } = app;
  const film = visiblePick(app);
  const saved = stage.saved();
  const complete = allWatched(store.p, catalog);
  const facts = film && metadataFor(film.id);
  const minutes = film && (store.p.runtimes[film.id] || facts?.runtime);
  const info = film
    ? [film.y, facts?.director, minutes && t("{n} min", { n: minutes })].filter(Boolean).join(" · ")
    : complete ? say("Every film in this collection, watched.", "Du har sett alla filmer i samlingen.")
    : saved ? say("Your film is waiting inside.", "Din film väntar i kuvertet.")
    : say("Pick a film from your collection at random.", "Dra en film ur din samling på måfå.");
  const headline = complete ? say("A full house", "Fullt hus")
    : saved ? say("Sealed for you", "Förseglat åt dig") : say("What’s playing?", "Vad visas i kväll?");
  const [route, action] = film ? ["tonight", say("View ticket", "Visa biljetten")]
    : complete ? ["collections", say("Find an envelope", "Hitta ett kuvert")]
    : stage.open || stage.busy ? ["tonight", say("Back to Tonight", "Tillbaka till Ikväll")]
    : saved ? ["draw", say("Open envelope", "Öppna kuvertet")] : ["draw", say("Draw a film", "Dra en film")];
  const print = film ? illustratedFilm(film) : complete ? mark("dala-mark", "fj-seal") : sealedPrint();
  return h("section", { id: "fj-program", class: "fj-program" },
    h("div", { class: "fj-printhead" },
      h("h2", {}, mark("crowns", "crowns", "0 0 24 20"), say("Evening programme", "Kvällens program")),
      h("time", { dateTime: today, text: dateFull(today) })),
    h("div", { class: "fj-feature" },
      span("fj-poster" + (film ? "" : " fj-closed"), print),
      h("div", {},
        h("div", { class: "fj-kicker", text: saved ? say("Your reserved ticket", "Din sparade biljett") : "Kuvert Bio" }),
        h("h3", { class: "fj-title" }, film ? titleParts(film) : headline),
        h("p", { class: "fj-facts", text: info }),
        button("open", "fj-action", () => go(route), action, arrow()))),
    recent(app, go));
}

// Keep the notice in step with the cross-list totals on Kuvertsamlingen's shelf.
// A retired title stays in the count if this device still owns an earlier edition.
function unfinishedCollection({ storage, list, store }) {
  const open = { id: list.id, p: store.p };
  let records;
  try {
    records = listRecords(storage, open);
  } catch {
    // A damaged imported list must not prevent a visit to the foyer.
    records = listRecords(null, open);
  }
  const installed = storage ? readCustomLists(storage) : {};
  for (const pack of CURATED_COLLECTIONS) {
    const old = installed[pack.id];
    const earlier = old?.version !== pack.version && Array.isArray(old?.films) && old.films.length &&
      old.films.every(f => typeof f?.id === "string" && f.id && typeof f.t === "string" && Number.isInteger(f.y));
    const films = earlier ? old.films : pack.films;
    const seen = watchedAcross(records, pack.id);
    const n = films.filter(f => seen.has(f.id)).length;
    if (n && n < films.length) return { title: localized(pack.title), n, total: films.length };
  }
  return null;
}

function frequentDirector(p, catalog) {
  const counts = new Map();
  for (const film of catalog.films) {
    if (!p.seen.has(film.id)) continue;
    const directors = metadataFor(film.id)?.director?.split(/,\s+| and /) || [];
    for (const name of new Set(directors)) if (name) counts.set(name, (counts.get(name) || 0) + 1);
  }
  return [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1])[0];
}

export function notices(app, now = new Date()) {
  const { store: { p }, catalog } = app;
  const cards = [];
  const add = (tag, title, copy, action, route) => cards.push({ tag, title, copy, action, route });
  const memory = onThisDay(p, catalog, now);
  if (memory) {
    const date = dateFull(p.dates[memory.film.id]);
    add(say("On this day", "Den här dagen"), memory.film.t,
      say("You watched this film on " + date + ".", "Du såg filmen den " + date + "."),
      say("Open journal entry", "Öppna anteckning"), () => app.dialogs.editReview(memory.film.id));
  }
  const next = computeMilestones(p, catalog).find(c => c.id.startsWith("watched-") && !c.complete);
  const label = say("Milestone", "Milstolpe");
  if (next) {
    const left = next.target - next.n;
    const copy = next.id === "watched-all" ? say("Watch every film to complete this envelope.", "Se alla filmer för att slutföra kuvertet.")
      : next.n === 0 ? say("Watch a film to earn your first postmark.", "Se en film och få din första poststämpel.")
      : say("Your envelope gets a new postmark at " + next.target + " films.", "Kuvertet får en ny poststämpel vid " + next.target + " filmer.");
    add(label, next.n ? say(plural(left, "film") + " to go", plural(left, "film") + " kvar") : next.title, copy,
      say("See my stamps", "Se mina frimärken"), "album");
  } else {
    add(label, say("Collection complete", "Samlingen är komplett"),
      say("All your tickets are stamped.", "Alla dina biljetter är stämplade."), say("See my stamps", "Se mina frimärken"), "album");
  }
  const current = unfinishedCollection(app);
  if (current) {
    add(say("In progress", "Påbörjat"), current.title,
      say("You’ve watched " + current.n + " of " + current.total + " films.", "Du har sett " + current.n + " av " + current.total + " filmer."),
      say("See envelopes", "Visa kuvert"), "collections");
  }
  const director = frequentDirector(p, catalog);
  if (director) {
    const [name, n] = director;
    add(say("A familiar name", "Ett bekant namn"), name,
      say("You’ve seen " + n + " films by this director.", "Du har sett " + n + " filmer av denna regissör."),
      say("My film life", "Mitt filmliv"), "stats");
  }
  if (cards.length < 2) {
    const gala = app.list.id === GALA_LIST_ID;
    add(gala ? "Union Station" : "Stockholm C", say("Where to tonight?", "Vart går resan?"),
      gala ? say("Draw a ticket for a Best Picture nominee.", "Dra en biljett till en film nominerad till bästa film.")
        : say("Choose a departure or explore the films on the line map.", "Välj en avgång eller utforska filmerna på linjekartan."),
      say("Go to the station", "Gå till stationen"), "station");
  }
  return cards;
}

export function programme(app, go, index = 0) {
  const now = new Date();
  const program = programmeCard(app, go, defaultWatchDate(now));
  const cards = notices(app, now);
  const body = h("div", { class: "fj-notes", attrs: { "aria-live": "polite", "aria-atomic": "true" } });
  const navigation = (dir, key, label) => {
    const el = button(key, "", () => show(index + dir), icon("chevron"));
    el.setAttribute("aria-label", label);
    return el;
  };
  const board = h("section", { id: "fj-board", class: "fj-board" },
    h("div", { class: "fj-line" }, h("h2", { text: say("Noticeboard", "Anslagstavlan") }),
      h("div", { class: "fj-browse" },
        navigation(-1, "prev", say("Previous notice", "Föregående anslag")),
        navigation(1, "next", say("Next notice", "Nästa anslag")))), body);
  function show(i) {
    index = (Number(i) + cards.length) % cards.length;
    board.dataset.index = String(index);
    const { tag, title, copy, action, route } = cards[index];
    body.replaceChildren(h("article", { class: "fj-note" },
      span("fj-pin"), keepsake(), h("div", { class: "fj-kicker", text: tag }),
      h("h3", { text: title }), h("p", { text: copy }),
      button("notice", "", typeof route === "function" ? route : () => go(route), action, arrow())));
  }
  show(index);
  return { program, board };
}
