// Frimärksalbum. A bookmark belongs to this device. The stamps themselves are a view of the
// same watch history as the Library, so even an undated watch or an undo changes the book.
import { $, h, s, keepFocus } from "../ui/dom.js";
import { KEYS } from "../compat/keys.js";
import { t, swedish, decimal } from "../i18n/index.js";
import { albumPages, albumMilestones } from "../state/album.js";
import { watchedFilms } from "../state/stats.js";
import { albumArt, stamp } from "./album-art.js";
import { StampDialog, offerSheet } from "./album-dialogs.js";

const names = ["Nollnolltalet", "Tiotalet", "Tjugotalet", "Trettiotalet", "Fyrtiotalet", "Femtiotalet", "Sextiotalet", "Sjuttiotalet", "Åttiotalet", "Nittiotalet"];
const decadeName = (year) => swedish ? year + "-talet" : year + "s";
const number = (n) => String(n).padStart(2, "0");
const symbol = (id) => s("svg", { "aria-hidden": "true" }, s("use", { href: "#ka-" + id }));

export class Album {
  constructor(app) {
    this.app = app;
    this.leaves = albumPages(app.catalog);
    this.last = this.leaves.length;
    this.leaves.push({ awards: true }, { index: true });
    this.decades = new Map();
    this.numbers = new Map();
    for (const [i, { decade, films }] of this.leaves.entries()) {
      if (!films) continue;
      if (!this.decades.has(decade)) this.decades.set(decade, { start: i, films: [] });
      this.decades.get(decade).films.push(...films);
      for (const film of films) this.numbers.set(film.id, i);
    }
    const films = [...this.decades.values()].flatMap((d) => d.films);
    this.winners = films.filter(app.catalog.isWinner);
    this.key = KEYS.album(app.list.id);
    const owner = $("ka-owner");
    owner.addEventListener("input", () => this.save());
    // Clearing a name in another tab must also clear it here before the next page turn.
    window.addEventListener("storage", (e) => {
      if (e.key === this.key || e.key === null) this.readOwner(this.saved());
    });
    $("kva").prepend(albumArt());
    $("ka-edition").textContent = "Svensk filmpost" + (films.length ? " · " + films[0].y + (films[0].y === films.at(-1).y ? "" : "–" + films.at(-1).y) : "");
    const pick = $("ka-decade");
    for (const year of this.decades.keys()) pick.add(new Option(decadeName(year), String(year)));
    pick.add(new Option(t("Milestones"), "awards"));
    pick.addEventListener("change", () => this.move(this.decades.get(Number(pick.value))?.start ?? this.last));
    $("ka-open").addEventListener("click", () => this.move(this.bookmark));
    $("ka-cover").addEventListener("click", () => this.move(-1));
    $("ka-layout").addEventListener("click", () => {
      this.one = !this.one;
      this.move(this.position);
    });
    $("ka-prev").addEventListener("click", () => this.step(-1));
    $("ka-next").addEventListener("click", () => this.step(1));
    $("ka-awards").addEventListener("click", () => this.move(this.position >= this.last && !this.cover ? this.bookmark : this.last));
    $("ka-share").addEventListener("click", () => this.share());
    document.addEventListener("keydown", (e) => {
      if (app.router.page !== "album" || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey ||
          e.target.matches("input,textarea,select") || document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        this.step(e.key === "ArrowLeft" ? -1 : 1);
      }
    });
    // Keep vertical scroll and pinch zoom on the paper. A swipe turns one page or one spread.
    const paper = $("ka-pages");
    let start;
    paper.addEventListener("pointerdown", (e) => { start = e.pointerType === "touch" && e.isPrimary ? e : null; });
    paper.addEventListener("pointercancel", () => { start = null; });
    paper.addEventListener("pointerup", (e) => {
      if (!start || start.pointerId !== e.pointerId) return;
      const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(44, 1.7 * Math.abs(dy))) this.step(dx < 0 ? 1 : -1);
    });
    new ResizeObserver(() => {
      if (app.router.page === "album" && this.wasSingle !== this.single) this.render();
    }).observe($("kva"));
  }

  saved() {
    try { return JSON.parse(this.app.storage?.getItem(this.key) || "null"); } catch { return null; }
  }
  readOwner(saved) {
    const owner = typeof saved?.owner === "string" ? saved.owner.slice(0, 28) : "";
    if ($("ka-owner").value.trim() !== owner) $("ka-owner").value = owner;
  }
  get single() {
    return this.one || $("kva").clientWidth <= 690;
  }
  get first() {
    return this.single ? this.position : this.position - this.position % 2;
  }
  get current() {
    return this.leaves.slice(this.first, this.first + (this.single ? 1 : 2));
  }
  save() {
    const film = this.leaves[this.bookmark]?.films?.[0] || this.leaves[this.bookmark - 1]?.films?.[0];
    try {
      this.app.storage?.setItem(this.key, JSON.stringify({ film: film?.id, one: this.one, cover: this.cover, owner: $("ka-owner").value.trim() }));
    } catch { /* Browsing and personalizing the cover still work for this visit. */ }
  }
  step(dir) {
    if (this.cover) {
      if (dir > 0) this.move(this.bookmark);
    } else this.move(this.first + dir * (this.single ? 1 : 2));
  }
  showFilm(id) {
    const page = this.numbers.get(id);
    if (page != null) this.move(page);
  }
  move(to) {
    if (to >= this.leaves.length) return;
    const before = this.first, fromCover = this.cover;
    const paper = $("ka-pages");
    const focusOnPage = paper.contains(document.activeElement);
    const focusOnNext = document.activeElement === $("ka-next");
    this.cover = to < 0;
    if (!this.cover) {
      this.position = to;
      if (to < this.last) this.bookmark = to;
    }
    this.save();
    this.render();
    if (this.cover || fromCover) $(this.cover ? "ka-open" : "ka-cover").focus({ preventScroll: true });
    if (this.cover) return;
    if (focusOnPage || (focusOnNext && $("ka-next").disabled)) {
      (paper.querySelector("button") || $("ka-prev")).focus({ preventScroll: true });
    }
    paper.classList.remove("ka-turn");
    paper.style.setProperty("--ka-flip", to < before ? "-4deg" : "4deg");
    void paper.offsetWidth;
    paper.classList.add("ka-turn");
    this.app.announce(t("{section}, page {n}", { section: $("ka-year").textContent, n: this.first + 1 }));
  }

  share() {
    const films = this.current.flatMap((leaf) => leaf.films || []);
    if (!films.length) return;
    const decade = this.current[0].decade;
    const group = this.decades.get(decade);
    const size = this.single ? 6 : 12;
    offerSheet(this.app, {
      films, decade, owner: $("ka-owner").value.trim(),
      page: 1 + Math.floor((this.first - group.start) * 6 / size),
      totalPages: Math.ceil(group.films.length / size),
    });
  }

  leave() {
    $("albumSheet")?.close();
    for (const dialog of $("kva").querySelectorAll("dialog[open]")) dialog.close("navigate");
    if (this.detail?.dateOpen) $("dateDialog").close();
  }

  render() {
    const { store, catalog } = this.app;
    // Background preloading can run long before a reader opens the album.
    if (this.position === undefined) {
      const saved = this.saved();
      this.readOwner(saved);
      this.bookmark = this.numbers.get(saved?.film) ?? this.numbers.get(watchedFilms(store.p, catalog)[0]?.id) ?? 0;
      this.position = this.bookmark;
      this.one = saved?.one === true;
      this.cover = saved?.cover !== false;
    }
    const paper = $("ka-pages"), leaf = this.current[0], single = this.single;
    this.wasSingle = single;
    paper.hidden = this.cover;
    $("ka-binding").hidden = $("ka-open").hidden = !this.cover;
    $("ka-cover").hidden = $("ka-guide").hidden = $("ka-layout").hidden = this.cover;
    $("ka-share").hidden = this.cover || !this.current.some((page) => page.films?.length);
    const count = t("{n} of {total} collected", { n: store.p.seen.size, total: catalog.films.length });
    $("ka-tally").textContent = count;
    const inAwards = this.position >= this.last && !this.cover;
    $("ka-awards").setAttribute("aria-label", count + ". " + (inAwards ? t("Return to album") : t("Milestones")));
    $("ka-awards").setAttribute("aria-pressed", String(inAwards));
    if (this.cover) return;
    const section = leaf.awards || leaf.index ? "awards" : String(leaf.decade);
    $("ka-year").textContent = leaf.index ? t("Decades") : section === "awards" ? t("Milestones") : decadeName(leaf.decade);
    $("ka-decade").value = section;
    $("ka-prev").setAttribute("aria-label", this.first === 0 ? t("Cover") : t("Previous page"));
    $("ka-next").disabled = this.first + this.current.length >= this.leaves.length;
    $("ka-layout").replaceChildren(symbol(single ? "book" : "single"), h("span", { text: single ? t("Spread") : t("Single page") }));
    paper.classList.toggle("ka-single", single);
    // A date, a rating or a change in another tab can redraw this page while a stamp is open.
    keepFocus(() => paper.replaceChildren(...this.current.map((l, n) => this.leaf(l, this.first + n))));
    this.detail?.refresh();
  }

  leaf({ decade, films, summary, awards, index }, n) {
    const right = n % 2 === 1;
    const head = h("div", { class: "ka-leaf-head" });
    const label = (text) => h("span", { class: "ka-type", text });
    let content;
    if (index || awards) {
      head.append(h("h2", { text: index ? t("Decades") : t("Milestones"), class: "ka-contents" }), label("Kuvert"));
      content = index ? this.register() : this.milestones();
    } else {
      const all = this.decades.get(decade).films;
      const watched = all.filter((f) => this.app.store.p.seen.has(f.id)).length;
      if (right && !this.single) {
        head.append(h("h2", { class: "ka-amount" }, watched, h("b", { text: "/" }), h("em", { text: all.length })), label(t("Collected")));
      } else {
        const name = names[(decade / 10) % 10];
        const sub = label(this.single ? watched + " / " + all.length : name);
        if (!this.single) sub.lang = "sv";
        head.append(h("h2", {}, decade, h("i", { text: swedish ? "-talet" : "s" })), sub);
      }
      content = summary
        ? h("div", { class: "ka-colophon" }, symbol("covermark"),
            h("h2", { text: watched === all.length ? t("Decade complete") : decade + "–" + (decade + 9) }),
            h("p", { text: watched === all.length ? t("Every stamp collected") : t("{n} to go", { n: all.length - watched }) }))
        : h("div", { class: "ka-stamps" }, films.map((f) => this.tile(f)));
    }
    const first = films?.[0]?.y, last = films?.at(-1)?.y;
    const range = first ? (first === last ? first : first + " — " + last) : "KUVERT";
    const foot = h("div", { class: "ka-pagenum" }, h("span", { text: number(n + 1) }), h("span", { text: range }));
    return h("section", { class: "ka-leaf" + (right ? " ka-right" : "") },
      h("div", { class: "ka-page-inner" }, head, content, foot),
      right ? h("span", { class: "ka-ribbon" }, symbol("crowns")) : null);
  }

  print(f) {
    const { catalog, store: { p } } = this.app;
    const seen = p.seen.has(f.id);
    return stamp(f, {
      seen, date: seen ? p.dates[f.id] : null, rating: seen ? p.reviews[f.id]?.rating : null,
      winner: catalog.isWinner(f), number: catalog.ticketNumber(f),
    });
  }

  tile(f) {
    const p = this.app.store.p;
    const seen = p.seen.has(f.id), rating = seen && p.reviews[f.id]?.rating;
    const info = [seen ? t("Collected") : t("Not collected yet")];
    if (rating) info.push(t("{n} stars", { n: decimal(rating) }));
    return h("button", {
      type: "button", class: "ka-film", dataset: { film: f.id, key: "stamp-" + f.id },
      attrs: { "aria-haspopup": "dialog" },
      on: { click: () => {
        // Remember which half of a spread the reader picked when switching to one page.
        this.position = this.bookmark = this.numbers.get(f.id);
        this.save();
        this.detail = new StampDialog(this, f);
      } },
    }, this.print(f), h("span", { class: "ka-label", text: f.t }), h("span", { class: "ka-vintage", text: f.y }),
      h("span", { class: "sr-only", text: info.join(", ") }));
  }

  milestones() {
    return h("div", { class: "ka-stamps" }, albumMilestones(this.app.catalog, this.app.store.p).map(({ art, earned, remaining, name, target }) =>
      h("div", { class: earned ? "ka-award" : "ka-award ka-locked" },
        h("span", { class: "ka-medal", style: { "--ka-dye": dyes[art] } }, symbol(art), h("b", { text: target }), h("small", { text: "KUVERT" })),
        h("span", { class: "ka-label", lang: "sv", text: name.replace("Mästersamlingen", "Mäster\u00adsamlingen") }),
        h("span", { class: "ka-vintage", text: earned ? t("Earned") : t("{n} to go", { n: remaining }) }))));
  }

  register() {
    const count = (films) => films.filter((f) => this.app.store.p.seen.has(f.id)).length;
    const register = h("div", { class: "ka-register" });
    for (const [year, { films, start }] of this.decades) {
      const n = count(films), complete = n === films.length;
      register.append(h("button", {
        type: "button", class: complete ? "ka-full" : "", dataset: { key: "album-decade-" + year },
        on: { click: () => { this.move(start); $("ka-decade").focus({ preventScroll: true }); } },
      }, decadeName(year), complete
        ? h("span", { class: "ka-seal" }, symbol("crowns"), h("span", { class: "sr-only", text: t("Decade complete") }))
        : h("small", { text: n + " / " + films.length })));
    }
    if (this.winners.length) {
      const n = count(this.winners);
      register.append(h("p", { class: "ka-winners" + (n === this.winners.length ? " ka-full" : "") },
        symbol("crowns"), t("{n} of {total} winners", { n, total: this.winners.length })));
    }
    return register;
  }
}

const dyes = { "cinema-1": "#953826", "cinema-10": "#315446", "cinema-25": "#234865", "cinema-50": "#723028", covermark: "#122f49", crowns: "#212027" };
