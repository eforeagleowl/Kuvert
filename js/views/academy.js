// Din akademi and Returmatch draw on the same verdicts as the winner's ticket.
// Only an explicit seal writes a vote. Drafts live on this page and expire when
// the underlying verdict, eligibility, or active pair changes.
import { $, h, icon, keepFocus } from "../ui/dom.js";
import { t, swedish, plural } from "../i18n/index.js";
import { academyYears, academySummary } from "../state/academy.js";
import { standing } from "../state/rematch.js";
import { ballot, heading } from "./ballot.js";

const say = (en, sv) => swedish ? sv : en;
const shows = ["all", "vote", "decided", "watch"];
const labels = { all: t("Every year"), vote: t("To vote"), decided: t("Decided"), watch: t("Still to watch") };
const choice = (key, selected, run, ...children) =>
  h("button", { type: "button", dataset: { key }, attrs: { "aria-pressed": String(selected) }, on: { click: run } }, children);
const version = (year, duel) => JSON.stringify([year.c, year.state, year.pick?.id, duel?.rival.id, duel?.stage]);

export class AcademyPage {
  constructor(app) {
    this.app = app;
    this.show = null;
    this.c = null;
    this.duel = false;
    this.draft = null;
    this.sharing = false;
    this.request = 0;
    $("academyShare").addEventListener("click", () => this.share());
    $("academyYear").setAttribute("aria-label", say("Choose a film year", "Välj filmår"));
    $("ak-years").setAttribute("aria-label", say("Film years", "Filmår"));
    $("academyYear").addEventListener("change", e => this.select(Number(e.target.value)));
    $("ak-academy").addEventListener("click", () => {
      if (this.duel) this.leave();
      else this.request++;
      this.render();
    });
    $("ak-rematch").addEventListener("click", () => this.openRematch());
  }

  years() {
    return academyYears(this.app.store.p, this.app.catalog);
  }

  leave() {
    this.request++;
    this.draft = null;
    this.duel = false;
  }

  async openRematch() {
    const { app } = this, id = ++this.request;
    if (app.seagal || this.duel) return;
    let rematch;
    try { rematch = await app.rematch.ready(); }
    catch { return app.toast.show(t("That couldn't be fetched. Check your connection and try again.")); }
    if (id !== this.request || app.router.page !== "academy") return;
    const pair = rematch.start();
    if (!pair) return;
    this.duel = true;
    this.draft = null;
    this.c = pair.winner.c;
    this.show = "all";
    app.render();
    $("ak-rematch").focus({ preventScroll: true });
  }

  select(c) {
    if (this.c !== c) this.draft = null;
    this.c = c;
    this.render();
  }

  // Keep a small, sliding row of years. The select reaches every ceremony in
  // the filter without making a wall of hundreds of illustrated candidates.
  navigation(years, visible, index) {
    const sum = academySummary(years);
    $("academySummary").textContent = sum.decided
      ? t("{decided} decided · {overturned} overturned", { decided: plural(sum.decided, "year"), overturned: sum.overturned }) + (sum.open ? " · " + t("{n} waiting for your vote", { n: sum.open }) : "")
      : sum.open
        ? t("{n} waiting for your vote", { n: sum.open })
        : this.app.catalog.prize
          ? t("Watch every film of a year, and its {prize} is yours to give.", { prize: this.app.catalog.prize })
          : t("Watch every film of a year, and its prize is yours to give.");
    $("academyShare").hidden = !years.some(year => year.state === "decided" && year.pick);
    const counts = { all: years.length, vote: sum.open, decided: sum.decided, watch: sum.watching };
    $("academyShow").replaceChildren(...shows.filter(key => counts[key]).map(key =>
      choice("academy-show-" + key, this.show === key, () => {
        this.show = key;
        this.render();
      }, labels[key] + " ", h("span", { class: "n", text: String(counts[key]) }))));
    const picker = $("academyYear");
    picker.replaceChildren(...visible.map(y =>
      h("option", { value: y.c, text: y.year + " · " + labels[y.state] })));
    picker.value = String(this.c);
    picker.hidden = visible.length <= 4;
    const start = Math.max(0, Math.min(index - 1, visible.length - 4));
    const step = (dir, title) => {
      const year = visible[index + dir];
      return h("button", { type: "button", class: "ak-step", disabled: !year, attrs: { "aria-label": title },
        dataset: { key: "ak-step-" + dir }, on: { click: () => this.select(year.c) } }, icon("chevron"));
    };
    $("ak-years").replaceChildren(
      ...(visible.length > 4 ? [step(-1, say("Previous year", "Föregående år"))] : []),
      ...visible.slice(start, start + 4).map(y => {
        const el = choice("ak-year-" + y.c, y.c === this.c, () => this.select(y.c), String(y.year),
          y.state === "decided" && icon("check"));
        el.setAttribute("aria-label", y.year + " · " + labels[y.state]);
        return el;
      }),
      ...(visible.length > 4 ? [step(1, say("Next year", "Nästa år"))] : []));
  }

  render() {
    keepFocus(() => this.paint());
  }

  paint() {
    const { app } = this;
    const years = this.years();
    $("academyEmpty").hidden = !!years.length;
    $("academyBody").hidden = !years.length;
    $("ak-modes").hidden = !years.length || app.seagal;
    if (!years.length) return;
    const duel = this.duel ? standing(app.store.p, app.catalog, app.rematch.current) : null;
    if (this.duel && !duel) this.leave();
    if (!this.show) this.show = years.some(y => y.state === "vote") ? "vote" : "all";
    if (this.show !== "all" && !years.some(y => y.state === this.show)) this.show = "all";
    const visible = years.filter(y => this.show === "all" || y.state === this.show);
    // The first undecided year with a watch is a useful place to resume. A
    // fresh main collection opens on the three prints from the 1985 ballot.
    const year = visible.find(y => y.c === (duel ? duel.winner.c : this.c)) ||
      visible.find(y => y.state === "watch" && y.seen) || visible.find(y => y.year === 1985) || visible[0];
    this.c = year.c;
    const index = visible.indexOf(year);
    const nextYear = visible.length > 1 && visible[(index + 1) % visible.length];
    const stamp = version(year, duel);
    if (this.draft?.stamp !== stamp) this.draft = null;
    const state = duel ? duel.stage : this.draft && year.state === "decided" ? "vote" : year.state;
    $("ak-academy").setAttribute("aria-pressed", String(!duel));
    $("ak-rematch").setAttribute("aria-pressed", String(!!duel));
    $("ak").classList.toggle("ak-duel", !!duel);
    $("ak-line").hidden = $("ak-tools").hidden = !!duel;
    $("academyHeading").textContent = duel ? "Returmatch" : "Din akademi";
    $("ak-category").textContent = [app.catalog.prize, year.year].filter(Boolean).join(" · ");
    $("ak-invite").textContent = heading(year, state, duel);
    if (!duel) this.navigation(years, visible, index);

    const sheet = $("academyBallot");
    sheet.dataset.year = String(year.c);
    sheet.dataset.state = state;
    const edit = (picked, focus) => {
      this.draft = { stamp, picked };
      this.render();
      if (focus) (sheet.querySelector('[aria-pressed="true"]') || sheet.querySelector("button.ak-film"))?.focus();
    };
    const actions = {
      choose: film => edit(film.id, false),
      change: () => edit(year.pick?.id, true),
      cancel: () => this.settle(year.c),
      clear: () => this.commit(year, null, null),
      seal: film => this.commit(year, duel, film),
      open: film => duel ? app.rematch.openFilm(duel) : this.openFilm(film),
      stop: () => {
        if (app.rematch.callOff(duel)) $("ak-academy").focus({ preventScroll: true });
        else this.render();
      },
      next: () => {
        this.select(nextYear.c);
        $("academyHeading").focus();
      },
    };
    sheet.replaceChildren(ballot({ year, state, duel, seen: app.store.p.seen, picked: this.draft?.picked,
      ceremonyName: app.catalog.ceremonyName, nextYear, actions }));
  }

  async openFilm(film) {
    const { stage, store, dialogs, router } = this.app;
    if (stage.busy) return;
    const saved = store.p.current;
    if (!stage.open && stage.saved() && saved !== film.id) {
      if (!await dialogs.replaceSaved(film)) return;
      if (router.page !== "academy" || stage.busy || stage.open || store.p.current !== saved || store.p.seen.has(film.id)) return;
    }
    stage.openFilm(film.id);
  }

  // A second tab or a synced ticket can invalidate a ballot while it is open.
  commit(year, duel, film) {
    const { store, toast, rematch } = this.app;
    store.reconcileStorage();
    const live = this.years().find(y => y.c === year.c);
    if (!live || version(live, duel) !== version(year, duel)) return this.render();
    if (duel) {
      if (film && rematch.vote(duel, film === year.winner)) this.settle(year.c);
      else this.render();
      return;
    }
    const winner = year.winner.id;
    if (!film) {
      if (live.state !== "decided") return;
      const undo = store.setVerdict(winner, store.p.verdicts[winner]);
      toast.show(t("{year} is undecided again.", { year: year.year }), undo);
    } else {
      if (live.state === "watch" || !live.films.includes(film) || this.draft?.picked !== film.id) return;
      const keeps = film === year.winner;
      const undo = store.judge(winner, keeps ? "yes" : "no", keeps ? null : film.id);
      this.app.play("stamp");
      toast.show(keeps ? t("{year}: {title} keeps it.", { year: year.year, title: film.t }) : t("{year}: yours goes to {title}.", { year: year.year, title: film.t }), undo);
    }
    this.show = "all";
    this.settle(year.c);
  }

  settle(c) {
    this.draft = null;
    this.select(c);
    const sheet = $("academyBallot");
    (sheet.querySelector('[data-key="academy-change-' + c + '"]') || sheet.querySelector("button"))?.focus({ preventScroll: true });
  }

  /** The history you would have written, as a picture for the group chat. */
  async share() {
    const { app } = this,
      years = this.years(),
      decided = years.filter((year) => year.state === "decided" && year.pick);
    if (this.sharing || !decided.length) return;
    this.sharing = true;
    try {
      const [{ toCanvas, inks }, { academyPicture }] = await Promise.all([import("../print/shop.js"), import("../print/pictures.js")]);
      await Promise.all(['600 60px "Playfair Display"', 'italic 500 30px "Playfair Display"', '400 28px "Familjen Grotesk"', '700 24px "Courier Prime"'].map((font) => document.fonts.load(font))).catch(() => {});
      const sum = academySummary(years);
      const drawing = academyPicture({
        c: inks(),
        name: app.list.name,
        rows: decided.map((year) => ({ year: String(year.year), yours: year.pick.t, theirs: year.agreed ? "" : year.winner.t })),
        words: { title: t("My Academy"), theirs: t("On the night: {title}"), foot: t("{decided} decided · {overturned} overturned", { decided: plural(sum.decided, "year"), overturned: sum.overturned }), more: t("and {n} more") },
      });
      const out = await app.share.deliver(toCanvas(drawing, { scale: 1 }), "kuvert-my-academy.png", t("My Academy") + " · " + app.list.name);
      if (out === "saved") app.toast.show(t("Picture saved as {file}.", { file: "kuvert-my-academy.png" }));
    } catch (e) {
      app.toast.show(t(e.message || "The image couldn't be made."));
    } finally {
      this.sharing = false;
    }
  }
}
