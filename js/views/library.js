// The collection: every film, filters and a forgiving search, decade coverage, the shelf, skipped and
// recent views, and the watched archive with its poster wall.
import { $, h, check, icon, mark, emptyState, keepFocus } from "../ui/dom.js";
import { PrintViewer } from "./print-viewer.js";
import { strikeTurn } from "../ui/engraving.js";
import { illustratedFilm, isIllustrated, setIllustrated } from "../print/illustrated.js";
import { imageUrl } from "../tmdb/client.js";
import { byYear, decadeOf } from "../state/catalog.js";
import { fmtWhen } from "../state/dates.js";
import { plural, stampValue, starText, wallFilms, watchedFilms } from "../state/stats.js";
import { t, listOf, decimal } from "../i18n/index.js";
import { titleParts } from "../i18n/titles.js";
import { metadataFor } from "../state/facts.js";

// Row buttons say what they do on screen and which film only to screen readers, so each one's name starts
// with the words you see (voice control finds it by them).
const forReaders = (text) => h("span", { class: "sr-only", text });

const ARCHIVES = ["skipped", "recent", "missing", "shelf"];

// The watched wall is a stamp album: each film a stamp, its stars the value printed on it, and the day
// you watched it struck across a corner as a postmark. What a stamp shows is print, not words to read out:
// it is drawn by the stylesheet from these values (css/pages.css), and the tile's name says it in full.
function strike(cancel, date, id) {
  const [year, month, day] = /^\d{4}-\d\d-\d\d$/.test(date) ? date.split("-") : [];
  if (!year) return void cancel.removeAttribute("data-day");
  cancel.dataset.day = day + "." + month;
  cancel.dataset.year = year;
  // Struck by hand: each at its own angle, the same every time for the same film.
  cancel.style.setProperty("--turn", strikeTurn(id) + "deg");
}

export class Library {
  constructor(app) {
    this.app = app;
    this.posterRun = { controller: null, attempts: new Set(), imageFailures: new Set() };
    // Films whose TMDB search found more than one candidate: only you can pick, from the film's ticket.
    this.needsMatch = new Set();
    this.rowPosters = { observer: null, queue: [], tried: new Set(), busy: 0 };
    // Lookups that keep failing (no connection, TMDB busy or refusing) pause and try again by themselves,
    // instead of stopping for the rest of the session. `reason` is what TMDB or the network said.
    this.pause = { until: 0, streak: 0, reason: "", timer: null, tries: new Map() };
    addEventListener("online", () => this.resumeLookups());
    const store = app.store;
    // "Seen some before Kuvert?": while it's on, ticks mark films watched with no date.
    this.backfill = false;
    $("backfillStart").addEventListener("click", () => this.setBackfill(true));
    $("backfillDone").addEventListener("click", () => this.setBackfill(false));
    $("libraryTabs").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-f]");
      if (b) store.set({ filter: b.dataset.f });
    });
    $("shelfFilters").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-s]");
      if (b) store.set({ statusFilter: store.settings.statusFilter === b.dataset.s ? null : b.dataset.s });
    });
    $("search").value = store.settings.query;
    $("search").addEventListener("input", (e) => store.set({ query: e.target.value }));
    // Searching by what a film is about needs the premise lines: asked for at the latest when the search is used.
    $("search").addEventListener("focus", () => this.app.learnPremises?.(), { once: true });
    $("drawSelection").checked = store.settings.drawSelection;
    $("drawSelection").addEventListener("change", (e) => store.set({ drawSelection: e.target.checked }));
    // The list view belongs to this list, independent of the album and ticket edition.
    this.viewer = new PrintViewer(app);
    $("listView").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-view]");
      if (b) store.set({ listView: b.dataset.view });
    });
    $("wallSort").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-sort]");
      if (b) store.set({ wallSort: b.dataset.sort });
    });
    // One edition for the album and the ticket it opens. It belongs to this device, like the language.
    this.hasEditions = !app.giga && !app.seagal;
    $("posterWallHeading").prepend(
      h(
        "div",
        { id: "albumEdition", class: "seg seg-sm", hidden: !this.hasEditions, attrs: { role: "group", "aria-label": t("Ticket and album artwork") } },
        h("button", { type: "button", text: t("Posters"), on: { click: () => setIllustrated(false) } }),
        h("button", { type: "button", text: t("Illustrated"), on: { click: () => setIllustrated(true) } }),
      ),
    );
    window.addEventListener("kuvert:illustrated", () => {
      this.renderWall();
      this.reobserveImages();
      this.syncPosters();
    });
    $("loadPosters").addEventListener("click", () => this.retryPosters());
    $("watchedArchive").addEventListener("toggle", () => {
      this.render();
      this.syncPosters();
    });
  }

  // ---------------------------------------------------------------- posters
  // Library images load as they come near the screen. The app does this itself instead of leaving it to
  // the browser's lazy loading, which some browsers never start inside the folding Watched section.
  deferredImage(src, onError) {
    const img = h("img", { alt: "", decoding: "async", crossOrigin: "anonymous", dataset: { src }, on: { error: onError } });
    this.observeImage(img);
    return img;
  }
  observeImage(img) {
    if (!("IntersectionObserver" in window)) return void (img.src = img.dataset.src);
    this.imageObserver ??= new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          this.imageObserver.unobserve(e.target);
          e.target.src = e.target.dataset.src;
        }
      },
      { rootMargin: "400px 0px" },
    );
    this.imageObserver.observe(img);
  }
  // Rows are rebuilt on every render: stop watching the old images, then pick up any still waiting.
  reobserveImages() {
    this.imageObserver?.disconnect();
    for (const img of $("page-library").querySelectorAll("img[data-src]:not([src])")) this.observeImage(img);
  }
  // A small poster beside a title, from the list's own posters or once TMDB is connected. Rows keep
  // their shape while it loads.
  thumb(f) {
    const { details, store, catalog } = this.app;
    if (!details.connected && !catalog.hasPosters) return null;
    const span = h("span", { class: "thumb", dataset: { film: f.id }, attrs: { "aria-hidden": "true" } });
    const path = store.posterPath(f.id);
    if (path) span.append(this.thumbImage(path));
    else {
      span.append(mark("dala-mark", "poster-mark"));
      if (path === undefined) this.watchThumb(span);
    }
    return span;
  }
  thumbImage(path) {
    return this.deferredImage(imageUrl("w92", path), (e) => e.target.remove());
  }
  // The same poster at the size of a tile, for the list shown as posters.
  tileImage(path) {
    return this.deferredImage(imageUrl("w342", path), (e) => e.target.remove());
  }
  // Rows fetch their poster when they scroll into view, two at a time.
  watchThumb(span) {
    const rp = this.rowPosters;
    if (rp.tried.has(span.dataset.film) || !("IntersectionObserver" in window)) return;
    rp.observer ??= new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          rp.observer.unobserve(e.target);
          const f = this.app.catalog.byId.get(e.target.dataset.film);
          if (f && !rp.tried.has(f.id)) {
            rp.tried.add(f.id);
            rp.queue.push(f);
          }
        }
        this.pumpRows();
      },
      { rootMargin: "300px 0px" },
    );
    rp.observer.observe(span);
  }
  pumpRows() {
    const rp = this.rowPosters,
      { details, store } = this.app;
    while (rp.busy < 2 && rp.queue.length && details.connected && !this.paused()) {
      const f = rp.queue.shift();
      if (store.posterPath(f.id) !== undefined) {
        this.fillThumbs(f);
        continue;
      }
      rp.busy++;
      details
        .fetchInfo(f)
        .then((d) => {
          this.lookupWorked();
          if (d?.choices) this.needsMatch.add(f.id);
          this.fillThumbs(f);
        })
        .catch((e) => this.lookupFailed(f, e) && rp.queue.push(f))
        .finally(() => {
          rp.busy--;
          this.pumpRows();
        });
    }
  }
  paused() {
    return Date.now() < this.pause.until;
  }
  lookupWorked() {
    const pz = this.pause;
    pz.streak = 0;
    pz.reason = "";
    // TMDB is answering again: no need to wait out the rest of a pause.
    if (pz.until) this.resumeLookups();
  }
  // Three failures in a row pause every poster lookup: 30 seconds, then longer each time, up to 5 minutes.
  // Returns whether this film should be tried again later (each gets three tries a session).
  lookupFailed(f, e) {
    const pz = this.pause,
      tries = (pz.tries.get(f.id) || 0) + 1;
    pz.tries.set(f.id, tries);
    pz.reason = e?.name === "AbortError" ? t("TMDB took too long to answer.") : t(e?.message || "TMDB didn't answer.");
    if (++pz.streak % 3 === 0) {
      const wait = Math.min(300000, 30000 * 2 ** (pz.streak / 3 - 1));
      pz.until = Date.now() + wait;
      clearTimeout(pz.timer);
      pz.timer = setTimeout(() => this.resumeLookups(), wait);
      this.renderWall();
    }
    return tries < 3;
  }
  resumeLookups() {
    clearTimeout(this.pause.timer);
    this.pause.until = 0;
    this.renderWall();
    this.pumpRows();
    this.syncPosters();
  }
  fillThumbs(f) {
    const path = this.app.store.posterPath(f.id);
    if (!path) return;
    for (const span of document.querySelectorAll('.thumb[data-film="' + CSS.escape(f.id) + '"]')) if (!span.querySelector("img")) span.replaceChildren(this.thumbImage(path));
    for (const art of document.querySelectorAll('.p-art[data-film="' + CSS.escape(f.id) + '"]')) if (!art.querySelector("img")) art.append(this.tileImage(path));
  }

  // ---------------------------------------------------------------- rows
  tick(f) {
    const seen = this.app.store.p.seen.has(f.id);
    return h(
      "button",
      {
        class: "tick",
        type: "button",
        dataset: { key: "tick-" + f.id },
        attrs: { "aria-pressed": String(seen), "aria-label": t(seen ? "Mark unwatched: {title}" : "Mark watched: {title}", { title: f.t }) },
        on: { click: () => this.app.stage.toggleSeen(f.id, { before: this.backfill }) },
      },
      check(),
    );
  }
  title(f, key = "title-") {
    return h("button", { class: "film-title", type: "button", dataset: { key: key + f.id }, on: { click: () => this.app.stage.openFilm(f.id) } }, ...titleParts(f));
  }
  shelfTag(f) {
    const shelf = this.app.catalog.shelfOf(f);
    return shelf ? h("span", { class: "tag " + f.s.toLowerCase(), text: t(shelf.chip) }) : h("span");
  }
  // A film row. "thumb" in `cells` becomes the poster thumbnail (when TMDB is connected).
  row(f, cells, cls = "") {
    const thumb = this.thumb(f);
    return h("li", { class: [cls, thumb ? "" : "no-thumb"].filter(Boolean).join(" ") }, cells.map((c) => (c === "thumb" ? thumb : c)));
  }

  /** Ticking off films seen before Kuvert: every film shows, and ticks go in undated. */
  setBackfill(on) {
    this.backfill = on;
    this.app.router.show("library", { focus: false });
    if (on && this.app.store.settings.filter !== "all") this.app.store.set({ filter: "all" });
    else this.render();
    $(on ? "backfillDone" : "backfillStart").focus({ preventScroll: true });
    if (on) $("backfillBar").scrollIntoView({ block: "nearest" });
  }
  render() {
    const { store, catalog } = this.app,
      p = store.p,
      st = store.settings;
    this.rowPosters.observer?.disconnect();
    // The missing-runtimes view opens from Settings; its tab only shows while you're in it.
    const missing = catalog.films.filter((f) => !p.runtimes[f.id]).map((f) => f.id);
    if (!missing.length && st.filter === "missing") st.filter = "unseen";
    const isArchive = ARCHIVES.includes(st.filter);
    for (const b of $("libraryTabs").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.f === st.filter));
    $("missingTab").hidden = st.filter !== "missing";
    $("skippedTab").replaceChildren(this.app.sg("Skipped", "Cowardice"), h("span", { class: "n", text: String(p.skipped.size) }));
    $("shelfTab").replaceChildren(t("On disc"), h("span", { class: "n", text: String(p.shelf.size) }));
    $("backfillBar").hidden = !this.backfill;
    $("backfillStart").hidden = this.backfill || p.seen.size === catalog.films.length;
    $("missingTab").replaceChildren(t("Missing runtimes"), h("span", { class: "n", text: String(missing.length) }));
    $("shelfFilters").hidden = isArchive || !catalog.hasShelves;
    for (const b of $("shelfFilters").querySelectorAll("button")) {
      b.hidden = !catalog.usedShelves.has(b.dataset.s);
      if (catalog.shelves[b.dataset.s]) b.textContent = t(catalog.shelves[b.dataset.s].chip);
      b.setAttribute("aria-pressed", String(b.dataset.s === st.statusFilter));
    }
    if (document.activeElement !== $("search")) $("search").value = st.query;
    $("drawSelection").checked = st.drawSelection;
    // The switch only means something once a filter narrows the list (or while it is on).
    $("drawSelectionRow").hidden = !(st.drawSelection || st.query.trim() || st.statusFilter || st.decadeFilter !== null);
    // Prints are local. Even a list without a single TMDB match can have an illustrated view.
    const canPoster = !isArchive && (this.app.details.connected || catalog.hasPosters);
    const canPrint = !isArchive && this.hasEditions;
    this.asPosters = canPoster && st.listView === "posters";
    this.asPrints = canPrint && st.listView === "illustrated";
    $("listView").hidden = !canPoster && !canPrint;
    for (const b of $("listView").querySelectorAll("button")) {
      const view = b.dataset.view;
      b.hidden = (view === "posters" && !canPoster) || (view === "illustrated" && !canPrint);
      b.setAttribute("aria-pressed", String(view === (this.asPrints ? "illustrated" : this.asPosters ? "posters" : "list")));
    }
    $("scopeRow").hidden = $("drawSelectionRow").hidden && $("listView").hidden;
    this.viewer.refreshWatch();

    // Decades and what's left.
    const byDec = new Map();
    for (const f of catalog.films) {
      const c = byDec.get(decadeOf(f)) || byDec.set(decadeOf(f), { t: 0, w: 0 }).get(decadeOf(f));
      c.t++;
      if (p.seen.has(f.id)) c.w++;
    }
    keepFocus(() =>
      $("decs").replaceChildren(
        ...[...byDec].sort((a, b) => a[0] - b[0]).map(([dk, c]) =>
          h(
            "button",
            {
              class: "dec",
              type: "button",
              title: t("{decade}s — {n} of {total} watched. Click to filter the list.", { decade: dk, n: c.w, total: c.t }),
              dataset: { key: "dec-" + dk },
              attrs: { "aria-pressed": String(st.decadeFilter === dk) },
              on: { click: () => store.set({ decadeFilter: st.decadeFilter === dk ? null : dk }) },
            },
            h("span", { text: "’" + String(dk).slice(2) }),
            h("span", { class: "bar" }, h("i", { style: { "--p": Math.round((c.w / c.t) * 100) + "%" } })),
            h("b", { text: c.w + "/" + c.t }),
          ),
        ),
      ),
    );
    $("decs").hidden = isArchive;
    const left = catalog.films.filter((f) => !p.seen.has(f.id));
    const parts = catalog.hasShelves
      ? Object.entries(catalog.shelves)
          .map(([k, shelf]) => [left.filter((f) => f.s === k).length, t(shelf.plural).toLowerCase()])
          .filter(([n]) => n)
          .map(([n, label]) => plural(n, label.replace(/s$/, ""), label))
      : [plural(left.length, "film")];
    $("leftline").textContent = left.length ? listOf(parts) + this.app.sg(" still to watch.", " still at large.") : t("Every film watched.");

    keepFocus(() => {
      this.renderList(isArchive);
      this.renderArchive(isArchive, missing);
      this.renderWatched();
    });
    this.renderWall();
    this.reobserveImages();
    this.syncPosters();
  }

  renderList(isArchive) {
    const { store, catalog } = this.app,
      p = store.p,
      st = store.settings,
      q = st.query.trim();
    $("list").hidden = isArchive;
    $("list").classList.toggle("as-posters", this.asPosters);
    $("list").classList.toggle("as-prints", this.asPrints);
    $("printCount").hidden = !this.asPrints;
    this.printObserver?.disconnect();
    if (isArchive) return;
    const rows = catalog.films
      .filter((f) => {
        if (st.filter === "unseen" && (p.seen.has(f.id) || p.skipped.has(f.id))) return false;
        if (st.statusFilter && f.s !== st.statusFilter) return false;
        if (st.decadeFilter !== null && decadeOf(f) !== st.decadeFilter) return false;
        if (q && !catalog.matchesSearch(f, q)) return false;
        return true;
      })
      .sort(byYear);
    if (this.asPrints) $("printCount").textContent = plural(rows.length, "film");
    if (!rows.length) {
      $("list").replaceChildren(
        q
          ? emptyState("magnifier", t("No title matches “{q}”", { q }), t("Try part of the title, a year, a nickname like lotr, or a word for what the film is about."))
          : st.filter === "unseen"
            ? emptyState("fika", t("Nothing left here"), t("Every film that matches these filters is watched or set aside."), { label: t("Show all films"), run: () => store.set({ filter: "all" }) })
            : emptyState("magnifier", t("Nothing matches these filters")),
      );
      return;
    }
    // A row: the director and the running time join it where there is room (css/pages.css), and a film
    // found by what it is about carries its line beneath the title.
    const line = (f, about = false) => {
      const m = metadataFor(f.id),
        runtime = p.runtimes[f.id] || m?.runtime;
      return this.row(
        f,
        [
          this.tick(f),
          "thumb",
          this.title(f),
          h("span", { class: "film-dir", text: m?.director || "" }),
          h("span", { class: "film-rt", text: runtime ? runtime + " min" : "" }),
          this.shelfTag(f),
          h("span", { class: "yr", text: String(f.y) }),
          about ? h("span", { class: "about-line", text: catalog.premise(f.id) || "" }) : null,
        ],
        ["film-row", about ? "film-about" : "", p.seen.has(f.id) ? "done" : ""].filter(Boolean).join(" "),
      );
    };
    // Keep the same order in the viewer as on the page, including premise-only search results.
    const byTitle = q ? rows.filter((f) => catalog.matchesTitle(f, q)) : rows,
      byAbout = q ? rows.filter((f) => !catalog.matchesTitle(f, q)) : [],
      prints = this.asPrints ? [...byTitle, ...byAbout] : null;
    const tile = (f) => {
      const shelf = catalog.shelfOf(f);
      const art = h("span", { class: prints ? "wall-art" : "wall-art p-art", dataset: { film: f.id }, attrs: { "aria-hidden": "true" } });
      if (prints) {
        this.watchPrint(art, f);
        if (p.seen.has(f.id) && p.dates[f.id]) {
          const cancel = h("span", { class: "stamp-cancel" });
          strike(cancel, p.dates[f.id], f.id);
          art.append(cancel);
        }
      } else {
        const path = store.posterPath(f.id);
        art.append(mark("dala-mark", "poster-mark"));
        if (path) art.append(this.tileImage(path));
        else if (path === undefined) this.watchThumb(art);
      }
      return h(
        "li",
        { class: "p-film" + (p.seen.has(f.id) ? " done" : "") },
        h(
          "button",
          {
            class: "p-open",
            type: "button",
            dataset: { key: "title-" + f.id },
            attrs: { "aria-haspopup": prints ? "dialog" : null },
            on: { click: () => prints ? this.viewer.open(prints, f) : this.app.stage.openFilm(f.id) },
          },
          art,
          h("span", { class: "wall-caption" }, ...titleParts(f)),
          " ",
          h("span", { class: "wall-year" }, String(f.y), shelf ? [" · ", prints && shelf.winner ? icon("star") : null, t(shelf.chip)] : null),
        ),
        this.tick(f),
      );
    };
    const one = this.asPosters || prints ? tile : line;
    $("list").replaceChildren(
      ...byTitle.map((f) => one(f)),
      ...(byAbout.length ? [h("li", { class: "about-head", text: t("About “{q}”", { q }) })] : []),
      ...byAbout.map((f) => one(f, true)),
    );
  }

  // Build each SVG only when its space on the sheet approaches the viewport.
  watchPrint(art, f) {
    if (!("IntersectionObserver" in window)) return art.prepend(illustratedFilm(f));
    this.printObserver ??= new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !target.isConnected) continue;
          this.printObserver.unobserve(target);
          target.prepend(illustratedFilm(this.app.catalog.byId.get(target.dataset.film)));
        }
      },
      { rootMargin: "600px 0px" },
    );
    this.printObserver.observe(art);
  }

  renderArchive(isArchive, missingIds) {
    const { store, catalog } = this.app,
      p = store.p,
      st = store.settings,
      q = st.query.trim();
    const list = $("shortcutsList");
    list.hidden = !isArchive;
    $("archiveHint").hidden = !isArchive;
    if (!isArchive) return;
    const source =
      st.filter === "skipped"
        ? catalog.films.filter((f) => p.skipped.has(f.id)).map((f) => f.id)
        : st.filter === "recent"
          ? p.recent
          : st.filter === "shelf"
            ? [...catalog.films].sort((a, b) => a.y - b.y).filter((f) => p.shelf.has(f.id)).map((f) => f.id)
            : missingIds;
    const ids = source.filter((id) => !q || catalog.matchesSearch(catalog.byId.get(id), q));
    $("archiveHint").textContent = t(
      st.filter === "skipped"
        ? "Watch your skipped film before skipping another. Open it here and mark it watched when you finish. Older backups with several skips must be cleared by watching those films."
        : st.filter === "recent"
          ? "Your last five picks. Open a movie to return to it directly."
          : st.filter === "shelf"
            ? "Films you own on disc. With “What I can watch tonight” on, these always count as available. Search to add more, or tap “I own this on disc” on any ticket."
            : "These movies do not yet have a saved runtime, including watched films. Open one to fetch its details, then use Change movie match if TMDB chose the wrong film.",
    );
    // On the shelf view a search also offers films to add.
    const addable = st.filter === "shelf" && q ? catalog.films.filter((f) => !p.shelf.has(f.id) && catalog.matchesSearch(f, q)).slice(0, 12) : [];
    if (!ids.length && !addable.length) {
      list.replaceChildren(
        emptyState(
          q ? "magnifier" : { skipped: "projector", recent: "ticket", shelf: "disc" }[st.filter] || "hourglass",
          t(
            q
            ? "No titles match your search."
            : st.filter === "skipped"
              ? "No skipped movies yet."
              : st.filter === "recent"
                ? "Your recent picks will appear here."
                : st.filter === "shelf"
                  ? "No discs yet. Search above to add films you own."
                  : "Every available movie has a saved runtime.",
          ),
        ),
      );
      return;
    }
    list.replaceChildren(
      ...addable.map((f) =>
        h(
          "li",
          {},
          h("div", { class: "archive-main" }, h("span", { class: "film-title" }, ...titleParts(f)), h("span", { class: "archive-meta", text: f.y + t(" · not on your shelf") })),
          h("button", { class: "btn btn-sm", type: "button", dataset: { key: "shelfadd-" + f.id }, on: { click: () => this.app.toggleShelf(f.id) } }, t("Add to shelf"), forReaders(": " + f.t)),
          h("span"),
        ),
      ),
      ...ids.map((id) => {
        const f = catalog.byId.get(id);
        const meta = f.y + (p.seen.has(id) ? t(" · Watched") : p.skipped.has(id) ? t(" · Skipped") : "") + (p.runtimes[id] ? " · " + p.runtimes[id] + " min" : "");
        const extra =
          st.filter === "shelf"
            ? h("button", { class: "btn btn-sm", type: "button", dataset: { key: "shelfoff-" + id }, on: { click: () => this.app.toggleShelf(id) } }, t("Remove"), forReaders(t(" from your shelf: {title}", { title: f.t })))
            : p.seen.has(id)
              ? h("button", { class: "btn btn-sm", type: "button", text: t(p.reviews[id] ? "Edit note" : "Add note"), on: { click: () => this.app.dialogs.editReview(id) } })
              : h("span");
        return h(
          "li",
          {},
          h("div", { class: "archive-main" }, this.title(f, "open-"), h("span", { class: "archive-meta", text: meta })),
          h("button", { class: "btn btn-sm", type: "button", text: t("Open"), dataset: { key: "direct-" + id }, attrs: { "aria-label": t("Open {title}", { title: f.t }) }, on: { click: () => this.app.stage.openFilm(id) } }),
          extra,
        );
      }),
    );
  }

  renderWatched() {
    const { store, catalog } = this.app,
      p = store.p;
    const watched = watchedFilms(p, catalog);
    $("seenCount").textContent = String(watched.length);
    if (!watched.length) {
      $("seenList").replaceChildren(emptyState("seat", t("Nothing watched yet"), this.app.sg("Films you mark watched collect here, like stubs in a shoebox.", "Films you mark watched collect here.")));
      return;
    }
    $("seenList").replaceChildren(
      ...watched.map((f) => {
        const r = p.reviews[f.id];
        return this.row(f, [
          this.tick(f),
          "thumb",
          this.title(f),
          h("span", { class: "yr", text: String(f.y) }),
          h(
            "button",
            { class: "when", type: "button", title: t("Edit watch date"), dataset: { key: "date-" + f.id }, on: { click: () => this.app.dialogs.editDate(f.id) } },
            p.dates[f.id] ? fmtWhen(p.dates[f.id]) : t("+ date"),
            forReaders(t(", watch date for {title}", { title: f.t })),
          ),
          h(
            "button",
            { class: "btn btn-sm btn-quiet", type: "button", dataset: { key: "review-" + f.id }, on: { click: () => this.app.dialogs.editReview(f.id) } },
            // The stars are for the eye; the number says the same to a screen reader.
            r?.rating ? [h("span", { attrs: { "aria-hidden": "true" }, text: starText(r.rating) + " " }), decimal(r.rating) + t(" · Note")] : t(r ? "Edit note" : "Add note"),
            forReaders(t(", note for {title}", { title: f.t })),
          ),
        ]);
      }),
    );
  }

  // ---------------------------------------------------------------- the poster wall
  wallVisible() {
    return $("watchedArchive").open && !$("page-library").hidden;
  }
  renderWall() {
    const { store, catalog, details } = this.app,
      p = store.p,
      pr = this.posterRun;
    const films = wallFilms(p, catalog, store.settings.wallSort),
      wall = $("posterWall"),
      ranked = p.rankings.filter((id) => p.seen.has(id));
    $("posterWallHeading").hidden = !films.length;
    wall.hidden = !films.length;
    const illustrated = this.hasEditions && isIllustrated();
    const open = this.wallVisible();
    const [posters, prints] = $("albumEdition").children;
    posters.setAttribute("aria-pressed", String(!illustrated));
    prints.setAttribute("aria-pressed", String(illustrated));
    wall.setAttribute("aria-label", t(illustrated ? "Watched film stamps" : "Watched movie posters"));
    $("wallSort").setAttribute("aria-label", t(illustrated ? "Sort the stamp album" : "Sort the poster wall"));
    for (const b of $("wallSort").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.sort === store.settings.wallSort));
    const existing = new Map([...wall.children].map((el) => [el.dataset.film, el]));
    const nodes = films.map((f) => {
      let tile = existing.get(f.id);
      if (!tile) {
        tile = h(
          "button",
          { class: "wall-film", type: "button", dataset: { film: f.id, key: "wall-" + f.id }, on: { click: () => this.app.stage.openFilm(f.id) } },
          h(
            "span",
            { class: "stamp" },
            h("span", { class: "wall-art", attrs: { "aria-hidden": "true" } }, mark("dala-mark", "poster-mark"), h("span", { class: "wall-rank" })),
            h("span", { class: "stamp-foot", attrs: { "aria-hidden": "true" } }, h("b", { class: "stamp-value" })),
          ),
          h("span", { class: "stamp-cancel", attrs: { "aria-hidden": "true" } }),
          h("span", { class: "wall-caption", text: f.t }),
          // A space between them, so the title and year read as two words (the label repeats them).
          " ",
          h("span", { class: "wall-year" }),
        );
      }
      const r = p.reviews[f.id]?.rating,
        at = ranked.indexOf(f.id);
      tile.querySelector(".wall-year").textContent = (r ? starText(r) + " · " : "") + f.y;
      tile.querySelector(".stamp-value").dataset.value = r ? stampValue(r) : "";
      strike(tile.querySelector(".stamp-cancel"), p.dates[f.id] || "", f.id);
      const badge = tile.querySelector(".wall-rank");
      badge.textContent = at >= 0 ? "#" + (at + 1) : "";
      badge.hidden = store.settings.wallSort !== "rank" || at < 0;
      tile.setAttribute("aria-label", t("Open your ticket for {title}, {year}", { title: f.t, year: f.y }) + (r ? t(", {n} stars", { n: decimal(r) }) : "") + (at >= 0 ? t(", ranked {n}", { n: at + 1 }) : ""));
      const art = tile.querySelector(".wall-art");
      if (illustrated) {
        // No need to print hundreds of stamps until the album is opened.
        if (open && !art.querySelector(".illustrated-film")) {
          delete tile.dataset.poster;
          art.querySelector("img")?.remove();
          art.append(illustratedFilm(f));
          tile.removeAttribute("title");
        }
        return tile;
      }
      art.querySelector(".illustrated-film")?.remove();
      const path = store.posterPath(f.id) || "";
      if (tile.dataset.poster !== path) {
        tile.dataset.poster = path;
        pr.imageFailures.delete(f.id);
        tile.querySelector("img")?.remove();
        if (path)
          tile.querySelector(".wall-art").append(
            this.deferredImage(imageUrl("w342", path), (e) => {
              if (tile.dataset.poster !== path) return;
              pr.imageFailures.add(f.id);
              e.target.remove();
              this.renderWall();
            }),
          );
      }
      return tile;
    });
    if (nodes.length !== wall.children.length || nodes.some((n, i) => wall.children[i] !== n)) keepFocus(() => wall.replaceChildren(...nodes));
    if (illustrated) {
      $("posterWallStatus").textContent = t("On your tickets and stamps");
      $("loadPosters").hidden = true;
      return;
    }
    const count = films.filter((f) => store.posterPath(f.id) && !pr.imageFailures.has(f.id)).length;
    const unmatched = new Set(films.filter((f) => store.posterPath(f.id) === undefined && this.needsMatch.has(f.id)).map((f) => f.id));
    const pending = films.filter((f) => store.posterPath(f.id) === undefined && !unmatched.has(f.id)).length;
    for (const tile of wall.children) tile.title = unmatched.has(tile.dataset.film) ? "Open to pick the right movie for its poster" : "";
    const paused = this.paused() && pending > 0;
    $("posterWallStatus").textContent = paused
      ? t("{n} of {posters} · Paused: {reason} Trying again shortly.", { n: count, posters: plural(films.length, "poster"), reason: this.pause.reason })
      : pr.controller
        ? t("Collecting posters…")
        : !details.connected && !catalog.hasPosters
          ? t("Connect TMDB in Settings for posters.")
          : t("{n} of {posters}", { n: count, posters: plural(films.length, "poster") }) +
            (unmatched.size ? t(unmatched.size === 1 ? " · 1 needs you to pick the right movie: open it to choose" : " · {n} need you to pick the right movie: open it to choose", { n: unmatched.size }) : "");
    $("loadPosters").hidden = (!details.connected || !pending) && !films.some((f) => pr.imageFailures.has(f.id));
    $("loadPosters").disabled = !!pr.controller;
    $("loadPosters").textContent = t(pr.controller ? "Loading posters…" : "Retry missing posters");
  }
  stopPosters() {
    const pr = this.posterRun;
    if (!pr.controller) return;
    pr.controller.abort();
    pr.controller = null;
    this.renderWall();
  }
  retryPosters() {
    const pr = this.posterRun;
    pr.attempts.clear();
    this.pause.tries.clear();
    this.pause.streak = 0;
    for (const tile of $("posterWall").children) if (pr.imageFailures.has(tile.dataset.film)) delete tile.dataset.poster;
    pr.imageFailures.clear();
    this.resumeLookups();
  }
  // While the archive is open, posters for watched films are fetched two at a time.
  async syncPosters() {
    const { store, catalog, details } = this.app,
      pr = this.posterRun;
    if (!this.wallVisible() || !details.connected || (this.hasEditions && isIllustrated())) return this.stopPosters();
    if (pr.controller || this.paused()) return;
    const queue = watchedFilms(store.p, catalog).filter((f) => store.posterPath(f.id) === undefined && !pr.attempts.has(f.id));
    if (!queue.length) return;
    const controller = new AbortController();
    pr.controller = controller;
    this.renderWall();
    const worker = async () => {
      while (queue.length && !controller.signal.aborted && !this.paused()) {
        const f = queue.shift();
        if (!store.p.seen.has(f.id)) continue;
        try {
          const d = await details.fetchInfo(f, controller.signal);
          if (controller.signal.aborted) return;
          if (d?.choices) this.needsMatch.add(f.id);
          pr.attempts.add(f.id);
          this.lookupWorked();
          this.renderWall();
        } catch (e) {
          if (controller.signal.aborted) return;
          if (!this.lookupFailed(f, e)) pr.attempts.add(f.id);
        }
      }
    };
    try {
      await Promise.all([worker(), worker()]);
    } finally {
      if (pr.controller === controller) {
        pr.controller = null;
        this.renderWall();
        this.syncPosters();
      }
    }
  }
}

