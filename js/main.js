// Kuvert. Puts the pieces together: the list, the store, the views, the router and the render loop.
//
//   js/compat   the save formats (frozen: shared with the original app)
//   js/data     the catalog and lists
//   js/state    progress and the rules (store, draw, stats, merge)
//   js/storage  backup files and sync      js/tmdb     film details
//   js/views    the pages                  js/ui       small building blocks
//
// Only what the first screen needs is imported here: Tonight, with its envelope. The other pages, the
// dialogs, the pictures and the modes are fetched the first time they are asked for (js/lazy.js), and
// what Kuvert knows about each film arrives just after the app is up (js/state/facts.js).
import { $, h, s, transition, reduceMotion } from "./ui/dom.js";
import { Toast, announce } from "./ui/toast.js";
import { Horse } from "./ui/horse.js";
import { makeSounds } from "./ui/sounds.js";
import { resolveList, readCustomLists, GALA_LIST_ID } from "./data/lists.js";
import { makeCatalog, freshPosters } from "./state/catalog.js";
import { Store } from "./state/store.js";
import { Diary, SYNC_ENTRIES } from "./state/diary.js";
import { weekStreak, tallyNote, plural } from "./state/stats.js";
import { Sync } from "./storage/sync.js";
import { FileBackup, download } from "./storage/files.js";
import { Safekeeping } from "./storage/safekeeping.js";
import { Details } from "./tmdb/client.js";
import { Stage } from "./views/stage.js";
import { Evening } from "./views/evening.js";
import { FilmContext } from "./views/context.js";
import { InstallHint } from "./ui/install.js";
import { Rails } from "./views/rails.js";
import { GroupNight } from "./views/group.js";
import { Slips } from "./views/slips.js";
import { Dock } from "./views/dock.js";
import { carryWatched } from "./state/shared.js";
import { due as dueLetters } from "./state/letters.js";
import { todayISO, isoDay, dateFull } from "./state/dates.js";
import { PALETTES } from "./data/catalogue.js";
import { KEYS } from "./compat/keys.js";
import { t, translatePage, localized } from "./i18n/index.js";
import { premises } from "./i18n/premises.js";
import { learnFacts, seedBasics } from "./state/facts.js";
import { later, sheet } from "./lazy.js";
import { postage } from "./ui/postage.js";

const arrivalHash = location.hash;
const PAGES = ["tonight", "foyer", "station", "journeys", "club", "library", "album", "stats", "diary", "paper", "academy", "map", "horses", "settings"];
/** The parts of the app (below) a page can't be shown without. Tonight needs none: it is here already. */
const NEEDS = { foyer: ["foyer"], station: ["station"], journeys: ["journeys", "post"], club: ["journeys", "club"], library: ["library"], album: ["album"], stats: ["stats"], diary: ["diaryPage", "letters"], paper: ["paperPage"], academy: ["academyPage"], map: ["mapPage"], horses: ["horsesPage"], settings: ["settings"] };
/** Pages that belong to another's tab: the station to Tonight, a club to the Envelopes, and to Stats the pages behind its doors. */
const TAB = { foyer: "tonight", station: "tonight", club: "journeys", album: "library", diary: "stats", paper: "stats", academy: "stats", map: "stats", horses: "stats" };

function safeStorage() {
  try {
    const t = "kuvert:probe";
    localStorage.setItem(t, "1");
    localStorage.removeItem(t);
    return localStorage;
  } catch {
    return null;
  }
}
// When the browser has a moment: for what can wait until the first screen is up and answering.
const idle = (fn, timeout = 4000) => (typeof requestIdleCallback === "function" ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, 1500));

// Swedish mode translates the page's own text before anything else reads it.
translatePage();
document.documentElement.dataset.translated = "";

const storage = safeStorage();
const seagal = document.documentElement.dataset.mode === "seagal";
const giga = document.documentElement.dataset.mode === "giga";
if (seagal) PAGES.splice(PAGES.indexOf("horses"), 1);
if (seagal || giga) {
  for (const name of ["album", "foyer"]) PAGES.splice(PAGES.indexOf(name), 1);
} else $("albumDoor").hidden = false;
// Before the list is read: an envelope or an award list installed here may have a newer version. Only
// someone who has installed a list has anything to bring up to date.
let installed = {};
try {
  if (storage) installed = readCustomLists(storage);
} catch {}
if (storage && Object.keys(installed).length) (await import("./journeys/upgrade.js")).upgradeCurated(storage);
const list = resolveList(storage || { getItem: () => null });
const gala = !seagal && list.id === GALA_LIST_ID;
const catalog = makeCatalog(list);
const store = new Store({ list, catalog, storage });
const loadError = store.load();
// The diary of this list (js/state/diary.js). At the start it writes down whatever changed while this
// Kuvert was closed (the Kuvert at the site's root keeps no diary), and from here on every change as it
// is made. If the browser's storage ever runs out, it is the diary that gives up its place, not the save.
const diary = new Diary({ store, storage, key: KEYS.diary(list.id), deviceKey: KEYS.device });
store.makeRoom = () => diary.release();
diary.record("elsewhere");

/** Everything the views share. */
const app = {
  storage,
  seagal,
  giga,
  list,
  catalog,
  store,
  diary,
  // A word as each mode says it: SEAGAL's, GIGA's where it has one of its own, or Kuvert's.
  sg: (normal, sgWord, gigaWord) => (seagal ? sgWord : giga && gigaWord != null ? gigaWord : t(normal)),
  play: makeSounds(storage),
  announce,
  streak: () => weekStreak(store.p, catalog),
};
// Running times, directors, moods, the envelopes' notes and the list's posters: fetched now that the app
// is starting, and never waited for by the envelope. Whatever shows a film waits for them (`app.facts`).
let settled = false;
app.facts = learnFacts().then(
  ({ posters, postersAt }) => {
    catalog.learnPosters(freshPosters(posters, postersAt));
    seedBasics(store);
  },
  () => {}, // couldn't be fetched: films show without them, as they do offline before the first full visit
);
app.facts.then(() => app.renderSoon?.());
app.details = new Details({ store });
// The diary travels with the progress: all of it in a backup file, and its latest entries in the file two
// devices sync through (each takes in what it lacks; js/storage/sync.js).
app.travels = { out: () => ({ diary: diary.export() }), in: (file) => diary.absorb(file?.diary) };
app.sync = new Sync({
  store,
  storage: storage || { getItem: () => null, setItem() {}, removeItem() {} },
  travels: { out: () => ({ diary: diary.export({ newest: SYNC_ENTRIES }) }), in: (file) => diary.absorb(file?.diary, { newest: SYNC_ENTRIES }) },
});
app.files = new FileBackup({ store, travels: app.travels });
app.safekeeping = new Safekeeping({ store, storage, files: app.files, sync: app.sync });
app.toast = new Toast({
  onUndo: (snapshot) => {
    const shown = app.stage.shown;
    store.undo(snapshot);
    // A stub stays up if it's still watched; otherwise tonight's ticket catches up.
    if (app.stage.mode === "watched" && shown && store.p.seen.has(shown.id) && shown.id !== snapshot.current) app.stage.renderWatched();
    else app.stage.syncPick();
    app.toast.show(t("Change undone."));
    if (!$("drawBtn").hidden) $("drawBtn").focus();
  },
});
app.horse = new Horse({ store, play: app.play, announce, seagal });

// ---------------------------------------------------------------- what loads when it's first asked for
// Each is a stand-in until then: the methods named can be called at once and are carried out when the
// real thing has arrived (js/lazy.js). A page's stylesheet is turned on with it.
const PARTS = [];
const part = (name, load, methods, styles = []) =>
  PARTS.push(name) &&
  (app[name] = later(
    async () => {
      const [made] = await Promise.all([load(), ...styles.map(sheet)]);
      return made;
    },
    methods,
    (real) => (app[name] = real),
    // Asked for by a tap, and it couldn't be fetched: say so. (What Kuvert asks for by itself asks quietly.)
    () => {
      app.toast.show(t("That couldn't be fetched. Check your connection and try again."));
      stuck(name);
    },
  ));
// Some browsers remember a script they couldn't fetch, and never ask for it again while the page lives: the
// part it belongs to would stay out of reach however good the connection has become. So the second time the
// same thing can't be had, Kuvert looks whether it can be reached at all; if it can, the page starts again
// (on the page that was asked for), which is the one way through. What you did is saved by then; and it
// never starts again over something that isn't: words being typed, an open dialog, the big screen.
const unfetched = new Set();
const midway = () =>
  store.dirty ||
  store.writeLocked ||
  !!document.querySelector("dialog[open]") ||
  !!document.fullscreenElement ||
  "screen" in document.documentElement.dataset ||
  [...document.querySelectorAll("textarea, input")].some((field) => /^(text|search|url|email|number|)$/.test(field.getAttribute("type") || "") && field.value !== field.defaultValue && field.getClientRects().length > 0);
async function stuck(what, route = null) {
  if (!unfetched.has(what)) return void unfetched.add(what);
  if (midway()) return;
  try {
    if (!(await fetch("./manifest.webmanifest?reach=" + Date.now(), { cache: "no-store" })).ok) return;
  } catch {
    return; // out of reach: the message stands, and it can be tried again
  }
  if (midway()) return;
  try {
    // Once a minute at most (as js/update.js): a script that is truly gone never has the page starting over and over.
    if (Date.now() - (Number(sessionStorage.getItem("kuvert:restarted")) || 0) < 60000) return;
    sessionStorage.setItem("kuvert:restarted", String(Date.now()));
  } catch {
    return;
  }
  if (route) history.replaceState({ page: route }, "", "#" + route);
  location.reload();
}
part("dialogs", async () => new (await import("./ui/dialogs.js")).Dialogs(app), ["confirm", "replaceSaved", "editDate", "editReview", "editMoods", "openCode", "readProgress", "requestRestore", "resumePendingRestore", "letterboxd", "listDraft", "lightbox"]);
part("share", async () => new (await import("./share/images.js")).Share(app), ["ticket", "ranking", "year", "milestone", "deliver"]);
// The pages that list films show their facts, so they wait for those too.
part("library", async () => (await app.facts, new (await import("./views/library.js")).Library(app)), ["render", "setBackfill", "syncPosters", "stopPosters", "retryPosters"], ["css-library"]);
if (!seagal && !giga) part("album", async () => new (await import("./views/album.js")).Album(app), ["render", "leave"], ["css-album"]);
if (!seagal && !giga) part("foyer", async () => (await app.facts, new (await import("./views/foyer.js")).Foyer(app)), ["render", "leave"], ["css-foyer", "css-foyer-programme"]);
if (!seagal && !giga) part("closing", async () => new (await import("./views/closing.js")).Closing(app), [], ["css-handwriting", "css-closing", "css-closing-stamp", "css-closing-album"]);
// Stats shows films with the Library's own thumbnails, so it brings the Library along.
part("stats", async () => (await app.library.ready(), new (await import("./views/stats.js")).Stats(app)), ["render", "enter"],
  ["css-stats", "css-film-year", "css-handwriting", "css-film-journal", "css-film-edition"]);
part("settings", async () => new (await import("./views/settings.js")).Settings(app), ["render", "renderBackup", "open", "openMovieSettings", "openServices", "syncNow", "renderTmdb", "loadCountries", "restoreFile", "switchList"], ["css-settings"]);
// The diary's page is one of Stats' and wears its styles.
part("diaryPage", async () => new (await import("./views/diary.js")).DiaryPage(app), ["render"], ["css-stats", "css-diary"]);
// Letters to yourself: written on the diary's page, and opened from Tonight when their time has come.
part("letters", async () => new (await import("./views/letters.js")).Letters(app), ["render", "open"], ["css-diary"]);
// The evening in three acts, on an open ticket: a start time, lights down, an intermission (js/views/acts.js).
part("acts", async () => (await app.facts, new (await import("./views/acts.js")).Acts(app)), ["render", "setStart", "calendar", "down"], ["css-acts"]);
// The rematch: a winner drawn with a film it beat, on Tonight (js/views/rematch.js).
part("rematch", async () => new (await import("./views/rematch.js")).Rematch(app), ["render", "draw"]);
/** A rematch is under way on this list (js/state/rematch.js): it has a slip among Tonight's notes, and no door. */
function rematchUnderWay() {
  try {
    return !!storage?.getItem(KEYS.rematch(list.id));
  } catch {
    return false;
  }
}
// Kuvert on paper: tickets to cut out, a horse to fold, the year as a book. It prints films with their facts.
part("paperPage", async () => (await app.facts, new (await import("./views/paper.js")).PaperPage(app)), ["render"], ["css-stats", "css-diary", "css-paper"]);
// Three more pages of Stats (they wear its styles and the diary's way back): Your Academy, the line map of
// the list, which shows who directed what, and the shelf of horses.
const DOORS = ["css-stats", "css-diary", "css-doors"];
part("academyPage", async () => new (await import("./views/academy.js")).AcademyPage(app), ["render", "openRematch"], [...DOORS, "css-academy"]);
part("mapPage", async () => (await app.facts, new (await import("./views/linemap.js")).LineMapPage(app)), ["render"], DOORS);
part("horsesPage", async () => new (await import("./views/horses.js")).HorsesPage(app), ["render"], [...DOORS, "css-workshop", "css-horses", "css-handwriting", "css-paper"]);
part("station", async () => {
  const { Station } = await import("./views/station.js");
  const central = gala || seagal ? null : (await import("./station/central.js")).Central;
  if (central) await app.facts;
  return new Station(app, central);
}, ["show", "hide", "render", "draw"], gala || seagal ? ["css-station"] : ["css-station", "css-central", "css-hall", "css-biljetten", "css-linjekarta"]);
part("journeys", async () => (await app.facts, new (await import("./views/journeys.js")).Journeys(app)), ["render", "open", "start", "home", "preview", "shareChoice", "invite", "receive", "backup", "restoreFile"], ["css-journeys", "css-handwriting", "css-envelopes", "css-collection"]);
part("club", async () => new (await import("./views/club.js")).Club(app), ["render", "receive", "check"], ["css-journeys"]);
// Envelopes by post: one filled for a friend, one from a friend taken in. It uses the Envelopes page's own dialog.
part("post", async () => new (await import("./views/post.js")).Post(app, await app.journeys.ready()), ["render", "compose", "receive"], ["css-journeys", "css-handwriting", "css-envelopes", "css-stationery"]);
/**
 * Fetches every part nobody has asked for yet, one at a time and never during a draw. Once the service
 * worker has the whole app (below) that is a read from the device, and no page waits on its first opening.
 */
app.warm = async ({ patient = true } = {}) => {
  for (const name of PARTS) {
    if (patient) {
      while (app.stage?.busy) await new Promise((resolve) => setTimeout(resolve, 400));
      await new Promise((resolve) => idle(resolve, 2000));
    }
    await app[name].ready().catch(() => {});
  }
};

// ---------------------------------------------------------------- shared actions
app.toggleShelf = (id) => {
  const undo = store.toggleShelf(id),
    f = catalog.byId.get(id);
  app.stage.paintShelf();
  app.toast.show(t(store.p.shelf.has(id) ? "{title} is on your shelf." : "{title} is off your shelf.", { title: f.t }), undo);
};
app.setVerdict = (id, value, { quiet = false } = {}) => {
  const undo = store.setVerdict(id, value);
  const v = store.p.verdicts[id];
  const said = v ? ": " + t({ yes: "deserved it", no: "didn't deserve it", unsure: "not sure" }[v]) + "." : t(": verdict cleared.");
  if (quiet) announce(catalog.byId.get(id).t + said);
  else app.toast.show(catalog.byId.get(id).t + said, undo);
};
// "Should have won": for winners you voted No on, the other nominees of that ceremony.
app.fillShouldHaveWon = (select, wrap, f, verdict = store.p.verdicts[f.id]) => {
  const show = catalog.isWinner(f) && verdict === "no";
  wrap.hidden = !show;
  if (!show) return;
  // The films it beat: in a tied year, not the one it shared the prize with.
  const rivals = catalog.ceremonyFilms(f.c).filter((x) => x !== f && !catalog.isWinner(x));
  select.replaceChildren(new Option(t("Pick a film…"), ""), ...rivals.map((x) => new Option(x.t, x.id)), new Option(t("A nominee not on my list"), "other"));
  select.value = store.p.snubs[f.id] || "";
};
// Step back: the latest turn of yours is taken back, whatever it was and however long ago (the diary knows;
// js/state/diary.js). From the diary's page, or with Ctrl/⌘+Z anywhere. The toast's Undo puts it forward again.
app.stepBack = async () => {
  if (store.writeLocked || app.stage.busy) return null;
  const shown = app.stage.shown,
    step = diary.stepBack();
  if (!step) return void app.toast.show(t("Nothing to step back."));
  // A stub stays up if its film is still watched; otherwise tonight's ticket catches up.
  if (app.stage.mode === "watched" && shown && store.p.seen.has(shown.id)) app.stage.renderWatched();
  else app.stage.syncPick();
  const words = await import("./state/diary-words.js").catch(() => null);
  app.toast.show(words ? t("Stepped back: {what}", { what: words.say(step.turn, app) }) : t("Stepped back."), step.undo);
  return step;
};
app.confetti = () => {
  if (seagal || reduceMotion()) return;
  document.querySelector(".confetti")?.remove();
  const box = h("div", { class: "confetti", attrs: { "aria-hidden": "true" } }),
    kinds = ["ticket", "ticket", "crown", "dot"];
  let longest = 0;
  for (let i = 0; i < 72; i++) {
    const kind = kinds[i % kinds.length];
    const piece = kind === "crown" ? h("i", { class: "c-crown" }, s("svg", { viewBox: "0 0 24 20", class: "crowns" }, s("use", { href: "#crowns" }))) : h("i", { class: "c-" + kind });
    piece.style.left = (Math.random() * 100).toFixed(1) + "%";
    box.append(piece);
    const duration = 2600 + Math.random() * 1800,
      delay = Math.random() * 700;
    piece.animate(
      [{ transform: "translate(0, -40px) rotate(0deg)" }, { transform: "translate(" + (Math.random() - 0.5) * 160 + "px, " + (innerHeight + 40) + "px) rotate(" + (Math.random() - 0.5) * 900 + "deg)" }],
      { duration, delay, easing: "cubic-bezier(0.25, 0.4, 0.5, 1)", fill: "both" },
    );
    longest = Math.max(longest, duration + delay);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), longest + 100);
};

// ---------------------------------------------------------------- the router
// Pages live at #tonight, #library, #stats and #settings; tab switches slide in the direction of travel.
// #station is a mode of Tonight (its tab stays lit): the board rises into view, and sinks away again.
let page = null,
  wanted = null; // the page last asked for: one that is still being fetched gives way to it
app.router = {
  get page() {
    return page;
  },
  /** Shows a page. Resolves once it's in place (after the transition, where there is one). */
  show(name, opts = {}) {
    if (!PAGES.includes(name)) name = "tonight";
    wanted = name;
    const missing = (NEEDS[name] || []).filter((part) => !app[part].loaded);
    // Here already: shown at once, as it always was.
    if (!missing.length) return place(name, opts);
    // Its code and styles first. Nothing moves until they are here; if they can't be had, nothing moves at all.
    document.documentElement.dataset.fetching = name;
    return Promise.all(missing.map((part) => app[part].ready()))
      .then(
        () => (wanted === name ? place(name, opts) : undefined),
        () => {
          if (wanted !== name) return;
          app.toast.show(t("That page couldn't be fetched. Check your connection and try again."));
          // A visit that began on that page has no page to stay on: Tonight, which is always here.
          if (!page) {
            history.replaceState({ page: "tonight" }, "", "#tonight");
            place("tonight", { push: false, focus: false });
          }
          stuck("page " + name, name);
        },
      )
      .finally(() => {
        if (document.documentElement.dataset.fetching === name) delete document.documentElement.dataset.fetching;
      });
  },
};
function place(name, { focus = true, push = true, animate = true } = {}) {
  if (name === page) {
    if (focus && name !== "tonight") $(name === "library" ? "libraryHeading" : name + "Heading")?.focus({ preventScroll: true });
    return Promise.resolve();
  }
  const from = page;
  const dir = name === "station" ? "station" : from === "station" && name === "tonight" ? "envelope" : from && PAGES.indexOf(name) < PAGES.indexOf(from) ? "back" : "forward";
  page = name;
  if (push && from) history.pushState({ page: name }, "", "#" + name);
  const tab = TAB[name] || name;
  const swap = () => {
    for (const p of PAGES) $("page-" + p).hidden = p !== name;
    document.documentElement.dataset.page = name;
    for (const a of document.querySelectorAll("a[data-route]"))
      if (a.dataset.route === tab && !a.closest(".page")) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    if (from === "station") app.station.hide();
    if (from === "foyer") app.foyer.leave();
    if (from === "horses") app.horsesPage.leave();
    if (from === "academy") app.academyPage.leave();
    if ((from === "library" || from === "foyer") && $("printViewer").open) $("printViewer").close("navigate");
    if (from === "album") app.album.leave();
    if (from === "tonight" && name !== "tonight") app.closing?.loaded?.leave();
    if (name === "station") app.station.show();
    render();
    if (from) window.scrollTo({ top: 0 });
    if (focus && from) requestAnimationFrame(() => {
      // A fast keyboard action can reach a control before the first frame, including Leave in full screen.
      if (page !== name || $("page-" + name).contains(document.activeElement) || document.querySelector("dialog[open]")) return;
      $(name === "tonight" ? "drawBtn" : name + "Heading")?.focus({ preventScroll: true });
    });
  };
  const shown = (from && animate ? transition(swap, [dir]) : Promise.resolve(swap())).then(() => {
    if (name === "stats") app.stats.enter();
    if (name === "library") app.library.syncPosters();
    if (name === "club") app.club.render();
    // The Envelopes page offers a film club only where a club service answers: asked once, on the way in.
    if (name === "journeys") checkClub();
  });
  return shown;
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-route]");
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (a.dataset.route === "skip") return $("main").focus();
  app.router.show(a.dataset.route);
});
window.addEventListener("popstate", () => {
  const name = location.hash.slice(1);
  if (PAGES.includes(name)) app.router.show(name, { push: false, focus: false });
});

// ---------------------------------------------------------------- views
app.stage = new Stage(app);
app.install = new InstallHint(app);
app.evening = new Evening(app);
app.context = new FilmContext(app);
app.rails = new Rails(app);
app.group = new GroupNight(app);
app.slips = new Slips(app);
app.dock = new Dock(app);
const renderPostage = !seagal && !giga ? postage() : null;
// The evening's controls stand on the ticket from the moment it is out; what they do arrives with the acts.
$("showAt").addEventListener("change", (e) => app.acts.setStart(e.target.value));
$("showClear").addEventListener("click", () => app.acts.setStart(""));
$("showCal").addEventListener("click", () => app.acts.calendar());
$("lightsDown").addEventListener("click", () => app.acts.down());
// Buttons that stand on one page and belong to another's code: the passport (kept with the Envelopes
// page) opens from Stats, and "Back up every list" from Settings.
$("openPassport").addEventListener("click", () => app.journeys.ready().then((journeys) => journeys.passport.show()));
$("saveLibrary").addEventListener("click", () => app.journeys.backup());
$("rematchLink").addEventListener("click", () => app.rematch.draw());
$("letterReadyOpen").addEventListener("click", () => app.letters.open($("letterReady").dataset.letter));
// SEAGAL, behind "for the brave.": its skin is on before the first paint (js/boot.js); its words here.
const seagalMode = seagal ? await import("./fun/seagal.js") : null;
seagalMode?.installSeagal(app);
$("braveLink").addEventListener("click", () => storage && import("./fun/seagal.js").then((m) => m.enterSeagal(storage)));
// GIGA, behind "for the unbothered.": the same app with no rerolls, no intermissions and no half stars.
const gigaMode = giga ? await import("./fun/giga.js") : null;
gigaMode?.installGiga(app);
$("gigaLink").hidden = seagal || giga;
$("gigaLink").addEventListener("click", () => storage && import("./fun/giga.js").then((m) => m.enterGiga(storage)));
// Galan, the full Best Picture ballot: an extra mode beside the regular list (js/fun/gala.js).
$("galaLink").hidden = seagal;
$("galaLink").addEventListener("click", () => storage && import("./fun/gala.js").then((m) => m.enterGala(storage)));
for (const id of ["galaLeave", "galaLeaveFooter"]) $(id).addEventListener("click", () => storage && import("./fun/gala.js").then((m) => m.leaveGala(storage)));
if (gala) (await import("./fun/gala.js")).installGala(app);
// Standing down is only ever on offer in SEAGAL, where its code is here already.
const standDown = seagalMode?.makeStandDown(app);
for (const id of ["standDown", "standDownFooter"]) $(id).addEventListener("click", () => standDown?.());
// Galan and SEAGAL have stations of their own (Union Station, the depot), and the way there from Tonight
// carries the station's name: in those modes the station is fetched at the start, to hang its signs.
if (gala || seagal) await app.station.ready();

// ---------------------------------------------------------------- rendering
// The line under every page: where your progress is saved, and a warning when it isn't.
app.saveLine = () => {
  const line = $("saveState"),
    text = app.files.message();
  line.textContent = seagal ? text.replace(/Saved in this browser/, "Intel secured").replace(/ watched/, " neutralized") : text;
  line.classList.toggle("warn", app.files.warn || store.dirty);
};
let scheduled = false;
app.renderSoon = () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(render);
};

// The premise lines (js/i18n/premises.js) are fetched once the page has settled, so the first ticket
// already has its line, and they join the search: the Library finds films by what they are about.
let learnt = null;
app.learnPremises = () => (learnt ||= premises().then((lines) => void (catalog.learnPremises(lines) && store.settings.query.trim() && app.renderSoon())));
idle(app.learnPremises);
function render() {
  scheduled = false;
  const n = store.p.seen.size,
    total = catalog.films.length;
  const cheer = seagal ? null : giga ? gigaMode.rank(n, total) : tallyNote(n, total);
  // The count is one piece and the cheer another: on a phone the cheer steps aside when the bar is full (pages.css).
  $("tally").replaceChildren(
    h("span", { class: "tally-count" }, h("b", { text: String(n) }), t(" of {total}", { total }), h("span", { class: "tally-word", text: seagal ? " targets neutralized" : t(" watched") })),
    cheer ? h("span", { class: "cheer", lang: giga ? "en" : "sv", title: t(cheer[1]), text: cheer[0] }) : "",
  );
  $("progressFill").style.setProperty("--p", (total ? (n / total) * 100 : 0) + "%");
  app.stage.render();
  renderPostage?.(store.p, page === "library");
  app.context.render(app.stage.shown);
  app.evening.render();
  // The three acts go on an open ticket: fetched the first time there is one.
  if (app.acts.loaded) app.acts.render();
  else if (app.stage.open && store.currentFilm) app.acts.ready().then(app.renderSoon, () => {});
  // A rematch under way has its slip among the notes under the envelope; the door to draw one stands there too.
  // (One under way has no door: its code is on the way, js/main.js below, and brings its slip.)
  if (app.rematch.loaded) app.rematch.render();
  else $("rematchLink").hidden = seagal || !catalog.hasShelves || app.stage.open || app.stage.busy || rematchUnderWay();
  // The first paint had the doors as js/boot.js expected them; from here on they are as the app says.
  delete document.documentElement.dataset.oneDoor;
  // A letter from yourself whose time has come waits by the closed envelope (js/state/letters.js).
  const post = seagal ? [] : dueLetters(diary.letters(), { seen: n, total, today: todayISO() });
  $("letterReady").hidden = !post.length || app.stage.open || app.stage.busy;
  if (post.length) {
    const day = post[0].written ? dateFull(isoDay(new Date(post[0].written))) : "";
    $("letterReady").dataset.letter = post[0].id;
    $("letterReadyText").textContent = (day ? t("You wrote it on {day}.", { day }) : "") + " " + (post.length > 1 ? t("Its time has come, and {n} more are waiting behind it.", { n: post.length - 1 }) : t("Its time has come."));
  }
  // The horse notices the film whose ticket is open.
  app.horse.notice(app.stage.open && !app.stage.busy ? app.stage.shown : null);
  app.horse.render();
  app.rails.render();
  app.group.render();
  // One note at a time, once every note has said whether it has something to say.
  app.slips.render();
  app.dock.render();
  app.gigaRender?.();
  // A page is only ever the one on screen once its code is here (the router sees to that).
  if (page === "station") app.station.render();
  if (page === "foyer") app.foyer.render();
  if (page === "journeys") {
    app.journeys.render();
    app.post.render();
  }
  if (page === "club" && !app.club.client.room) app.club.render();
  if (page === "library") app.library.render();
  if (page === "album") app.album.render();
  if (page === "stats") app.stats.render();
  if (page === "diary") {
    app.diaryPage.render();
    app.letters.render();
  }
  if (page === "paper") app.paperPage.render();
  if (page === "academy") app.academyPage.render();
  if (page === "map") app.mapPage.render();
  if (page === "horses") app.horsesPage.render();
  if (page === "settings") app.settings.render();
  app.settings.loaded?.renderBackup();
  app.saveLine();
}
app.render = render;

let shownConflict = null,
  carrying = false, // films are coming along from the other lists (below): the diary says so
  elsewhere = 0;
store.addEventListener("change", (e) => {
  // The diary writes down what changed, as the kind of turn the store says it was. A change from another
  // tab waits a moment: a Kuvert there writes its own turn down, and only what none did is written here.
  if (e.detail.kind.startsWith("cross-tab")) {
    clearTimeout(elsewhere);
    elsewhere = setTimeout(() => diary.record("cross-tab"), 500);
  } else if (e.detail.saved) diary.record(carrying ? "carried" : e.detail.kind);
  if (e.detail.kind.startsWith("cross-tab")) app.stage.syncPick();
  if (e.detail.conflict && e.detail.conflict !== shownConflict) {
    shownConflict = e.detail.conflict;
    app.toast.show(t(shownConflict.source === "undo" ? "Newer choices from another tab were kept while undoing." : shownConflict.source === "unreadable-storage" ? "Another tab's save could not be read. Saving is paused until you restore it." : "Choices changed in another tab. The latest changes were merged; review your ticket and ratings."));
  }
  if (e.detail.saved && !store.writeLocked) {
    if (app.files.handle) app.files.queueWrite();
    app.sync.schedule(() => app.settings.ready().then((settings) => settings.syncNow({ quiet: true }), () => {}));
    // Once there's something to lose, ask the browser to keep it (some ask you, so after a tap).
    if (store.p.seen.size) app.safekeeping.ask().then(() => app.renderSoon());
  }
  app.renderSoon();
});

// ---------------------------------------------------------------- keeping progress safe
$("keepCopySave").addEventListener("click", async () => {
  const r = await app.safekeeping.saveCopy();
  if (r) app.toast.show(t(r === "file" ? "Saved to your backup file. Kuvert keeps it up to date." : r === "shared" ? "Copy saved. Keep it somewhere you'll find it." : "Copy downloaded. Keep it somewhere you'll find it."));
  app.renderSoon();
});
$("keepCopyLater").addEventListener("click", () => {
  app.safekeeping.snooze();
  app.renderSoon();
});
$("unreadableRestore").addEventListener("click", () => app.settings.open("openFile"));
$("unreadableDownload").addEventListener("click", () => store.unreadable && download(store.unreadable.text, "kuvert-unreadable-save.json"));
$("unreadableFresh").addEventListener("click", async () => {
  const ok = await app.dialogs.confirm({
    title: t("Start fresh?"),
    text: t("Kuvert starts saving again from zero. The save it couldn't read stays in this browser under its own name, so it can still be recovered."),
    confirm: t("Start fresh"),
  });
  if (!ok) return;
  store.startFresh();
  app.toast.show(t("Starting fresh. The unreadable save is still kept aside."));
});

// The list's own name, counts and colors.
for (const el of document.querySelectorAll("[data-count]")) el.textContent = String(catalog.films.length);
if (!seagal) {
  // Kuvert's own list is named in the page. An envelope, an award list and Galan carry their names in both
  // languages, where the lists live (fetched only when one of them is the list open).
  const editorial = list.id === "builtin" ? null : gala ? (await import("./fun/gala.js")).GALA : (await import("./journeys/upgrade.js")).PACKS.find((p) => p.id === list.id);
  if (editorial && list.id.startsWith("curated-")) app.envelope = editorial;
  // (GIGA goes by its own name, whatever the list: js/fun/giga.js.)
  const displayName = giga ? "GIGA" : editorial ? localized(editorial.title || editorial.name) : list.name;
  for (const el of document.querySelectorAll("[data-name]")) el.textContent = displayName;
  // Long names: the masthead and the envelope's name mark size themselves by these (css/tonight.css).
  const root = document.documentElement.style,
    longest = Math.max(...displayName.split(/\s+/).map((w) => [...w].length));
  if (longest > 6) root.setProperty("--name-word", longest);
  root.setProperty("--name-len", [...displayName].length);
  for (const el of document.querySelectorAll("[data-subtitle]")) el.textContent = giga ? "Drawn at random. Watched regardless." : editorial?.subtitle ? localized(editorial.subtitle) : list.custom ? list.subtitle : t(list.subtitle);
  document.title = giga ? "GIGA — No rerolls" : displayName + (list.custom ? "" : t(" — Best Picture watchthrough"));
  const palette = PALETTES[list.palette];
  if (list.custom && palette) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palette.house);
}

// ---------------------------------------------------------------- keyboard
document.addEventListener("keydown", (e) => {
  const t = e.target,
    typing = t?.matches?.("input,textarea,select") || t?.isContentEditable;
  // Ctrl/⌘+Z steps back, anywhere but in a field (where it is the field's own undo) or over a dialog.
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "z" && !e.repeat && !typing && !document.querySelector("dialog[open]")) {
    e.preventDefault();
    return void app.stepBack();
  }
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
  if (e.key === "/" && !typing) {
    e.preventDefault();
    app.router.show("library", { focus: false }).then(() => requestAnimationFrame(() => $("search").focus()));
    return;
  }
  if (typing) {
    if (e.key === "Escape") t.blur();
    return;
  }
  // The station: Enter draws, Escape heads back to the envelope (unless it's closing a message).
  if (page === "station" && e.key === "Escape" && !e.defaultPrevented) return app.router.show("tonight");
  if (page === "foyer" && e.key === "Escape" && !e.defaultPrevented) return app.foyer.back();
  if (t?.closest?.('button,a,summary,[role="button"],[role="slider"]')) return;
  if (page === "station" && e.key === "Enter") {
    e.preventDefault();
    return app.station.draw();
  }
  if (page !== "tonight") return;
  const stage = app.stage;
  if (e.key === "Enter") {
    e.preventDefault();
    if (stage.busy) stage.skipAhead();
    else if (stage.mode === "watched") stage.finishWatched();
    else stage.drawOrFinale();
  } else if (e.key.toLowerCase() === "w" && stage.mode === "tonight" && stage.open) stage.markWatched();
  else if (stage.mode === "watched" && stage.shown && /^[1-5]$/.test(e.key)) stage.rate(stage.shown.id, Number(e.key));
});
window.addEventListener("beforeunload", (e) => {
  if (store.dirty || app.files.pending) {
    e.preventDefault();
    e.returnValue = "";
  }
});

// ---------------------------------------------------------------- a printed ticket, scanned
// The code on a ticket's stub (Kuvert on paper, js/views/paper.js) opens Kuvert at #watched=<film>. Nothing
// is marked by the address alone: Kuvert asks first, then the film goes down as watched tonight, on its
// stub, ready for its stars.
async function scanned(id) {
  const film = catalog.byId.get(id);
  if (!film) return app.toast.show(t("That ticket is for a film that isn't on this list."));
  if (store.p.seen.has(id)) return app.toast.show(t("{title} is already marked watched.", { title: film.t }));
  if (store.writeLocked) return;
  const yes = await app.dialogs.confirm({ title: t("Mark {title} watched?", { title: film.t }), text: t("Its ticket was scanned. It goes down as watched tonight."), confirm: t("Mark watched") });
  if (!yes) return;
  app.stage.openFilm(id);
  app.stage.markWatched();
}

// ---------------------------------------------------------------- the film club
// Offered only where a club service answers: at the site's own address when it runs one (server/), or at
// the one named in js/club/service.js. Such a service can also supply film details, so it is asked on every
// start: at once for someone with a club or arriving by a club's link, otherwise when the browser has a
// moment (or on the way into the Envelopes page, the one place that offers a club).
let clubAsked = false;
function checkClub() {
  if (clubAsked) return;
  clubAsked = true;
  // Quietly: nobody asked, so nobody is told if it can't be fetched just now.
  app.club.ready().then(
    (club) => club.check(),
    () => (clubAsked = false),
  );
}

// ---------------------------------------------------------------- start
const first = PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "tonight";
history.replaceState({ page: first }, "", "#" + first);
const opening = app.router.show(first, { push: false, focus: false });
app.stage.syncPick();
render();
if (loadError && !store.writeLocked) app.toast.show(loadError);
app.safekeeping.check().then(() => app.renderSoon());
carrying = true;
carryWatched(app); // a film watched in one list is watched in every list that has it (js/state/shared.js)
carrying = false;
try {
  if (sessionStorage.getItem(KEYS.pendingRestore)) app.dialogs.resumePendingRestore();
} catch {}
// A rematch under way: its slip is on Tonight from the start.
if (rematchUnderWay()) app.rematch.ready().then(app.renderSoon, () => {});
if (arrivalHash.startsWith("#invite=")) app.journeys.receive(arrivalHash.slice(8));
if (arrivalHash.startsWith("#post=")) app.post.receive(arrivalHash.slice(6));
if (arrivalHash.startsWith("#watched=")) scanned(decodeURIComponent(arrivalHash.slice(9)));
if (arrivalHash.startsWith("#club=")) app.club.receive(location.href.replace(location.hash, arrivalHash));
const invitedFilm = sessionStorage.getItem("kuvert:invitedFilm");
if (invitedFilm) { sessionStorage.removeItem("kuvert:invitedFilm"); app.stage.openFilm(invitedFilm); }
let inClub = false;
try {
  inClub = !!storage?.getItem("kuvert:club:v1");
} catch {}
if (inClub || arrivalHash.startsWith("#club=")) checkClub();
else idle(checkClub);
if (app.sync.on) app.settings.ready().then((settings) => settings.syncNow({ quiet: true }), () => {});
// Offline support and home-screen install when served from the web. Trusted Types allows one script
// URL on this page, through the one policy the CSP names: the worker's own file.
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  try {
    const policy = window.trustedTypes?.createPolicy("sw", {
      createScriptURL: (url) => {
        if (url !== "sw.js") throw new TypeError("Unexpected script URL: " + url);
        return url;
      },
    });
    // Check for a new version every time Kuvert opens, and when it comes back after an hour away
    // (an installed app can stay open for days), not only when the browser gets round to it.
    const registered = navigator.serviceWorker.register(policy ? policy.createScriptURL("sw.js") : "sw.js");
    let checked = Date.now();
    const check = () => registered.then((reg) => reg.update()).catch(() => {});
    // Once the worker has everything, the pages nobody has opened yet are read in from it. Only when this
    // start's check for a new version has found none: a worker that is taking over waits for the one before
    // it to fall quiet, and reading the pages in through that one can keep it from ever doing so. (A new
    // version starts the page again anyway, and that start reads them in.)
    navigator.serviceWorker.ready
      .then(check)
      .then(() => registered)
      .then((reg) => !reg.installing && !reg.waiting && idle(app.warm, 6000))
      .catch(() => {});
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible" || Date.now() - checked < 3600e3) return;
      checked = Date.now();
      check();
    });
    // A new version that has everything, and waits all the same: a browser can leave it so when the version
    // before it was answering a request at the moment it was ready (sw.js). It is asked again, a few times
    // and further apart, until it has taken over.
    const nudge = (reg) => {
      let asked = 0;
      const again = () => {
        if (!reg.waiting || asked++ > 6) return;
        reg.waiting.postMessage("take over");
        setTimeout(again, 1500 * asked);
      };
      setTimeout(again, 1200);
    };
    registered
      .then((reg) => {
        if (reg.waiting) nudge(reg);
        reg.addEventListener("updatefound", () => {
          const fresh = reg.installing;
          fresh?.addEventListener("statechange", () => fresh.state === "installed" && nudge(reg));
        });
      })
      .catch(() => {});
    // A new version took over (sw.js fetched it in the background while this page ran on the one
    // before). Nothing touched yet and nothing to lose: start again on it straight away. Otherwise
    // say so once, with a reload at hand. js/update.js covers a page whose app never started.
    let touched = false;
    for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => (touched = true), { capture: true, once: true, passive: true });
    let hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) return (hadController = true);
      const idle = !touched && !store.dirty && !app.files.pending && !app.stage.open && !app.stage.busy && !document.querySelector("dialog[open]");
      if (idle) location.reload();
      else app.toast.show(t("A new version of Kuvert is ready."), null, { action: { label: t("Reload"), run: () => location.reload() }, duration: 12000 });
    });
  } catch {}
}
// For tests and the curious: the app, read-only. `settled` says when everything a start sets going has
// arrived: the film facts, and the page the address asked for.
Promise.allSettled([app.facts, opening]).then(() => (settled = true));
Object.defineProperty(window, "kuvert", {
  value: Object.freeze({
    app,
    version: "6.0",
    count: () => plural(store.p.seen.size, "film"),
    get settled() {
      return settled;
    },
  }),
});
// The envelope's button was tapped before the app was up (js/boot.js kept the tap): open it now.
if (document.documentElement.dataset.early === "draw") {
  delete document.documentElement.dataset.early;
  if (!$("drawBtn").hidden && !document.querySelector("dialog[open]")) app.stage.drawOrFinale();
}
