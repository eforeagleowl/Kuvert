// Tonight's preferences and everything around the envelope: time, mood and streaming filters as chips,
// the eligible count, missing-details help, finish estimate, intermission, the saved ticket, the set-aside
// reminder, the sleepy note and the first-visit welcome. (What it has to say under the envelope, it says as
// notes: one slip of paper at a time, js/views/slips.js.)
import { $, h, icon } from "../ui/dom.js";
import { MOODS } from "../data/catalogue.js";
import { KEYS } from "../compat/keys.js";
import { clockLabel, dayShort, defaultWatchDate, drawnDayLabel, isLateNight } from "../state/dates.js";
import { baseDrawFilms, getUnits, missingForDraw, remainingMinutes, preferenceChips, hasActiveFilters } from "../state/draw.js";
import { Filters } from "./filters.js";
import { allWatched, starText } from "../state/stats.js";
import { onThisDay } from "../state/memory.js";
import { t, plural, decimal } from "../i18n/index.js";

export class Evening {
  constructor(app) {
    this.app = app;
    this.checking = null; // { controller } while "Check missing movie details" runs
    const store = app.store;
    for (const mood of MOODS) $("moodFilter").add(new Option(t(mood), mood));
    this.filters = new Filters(this);
    this.syncInputs();
    $("moodFilter").addEventListener("change", (e) => store.set({ moodFilter: e.target.value }));
    $("runtimeLimit").addEventListener("change", (e) => {
      store.setTimeMode(e.target.value);
      this.syncInputs();
      if (e.target.value === "finish") $("finishBy").focus();
    });
    $("finishBy").addEventListener("change", (e) => {
      store.setFinishTime(e.target.value);
      if (!e.target.value) store.set({ timeMode: "finish" });
      this.syncInputs();
    });
    $("clearFinish").addEventListener("click", () => {
      store.setFinishTime("");
      this.syncInputs();
      $("runtimeLimit").focus();
    });
    $("changeServices").addEventListener("click", () => app.settings.openServices());
    $("clearFilters").addEventListener("click", () => {
      store.clearDrawFilters();
      this.syncInputs();
      $("search").value = "";
      $("drawSelection").checked = false;
      $("runtimeLimit").focus();
    });
    $("adjustPreferences").addEventListener("click", () => this.setOpen($("preferencesPanel").hidden));
    $("donePreferences").addEventListener("click", () => this.setOpen(false));
    $("preferencesPanel").addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        this.setOpen(false);
      }
    });
    $("checkDetails").addEventListener("click", () => this.checkDetails());
    // The note about it goes first, so nothing moves under the envelope once it starts opening.
    const answer = (fn) => () => {
      $("resumePick").hidden = true;
      requestAnimationFrame(fn);
    };
    $("keepTicket").addEventListener(
      "click",
      answer(() => {
        store.keepTicket();
        app.stage.resume();
      }),
    );
    $("putBack").addEventListener("click", answer(() => app.stage.putBack()));
    $("watchedIt").addEventListener("click", answer(() => app.stage.watchedIt()));
    $("watchedTonight").addEventListener("click", () => app.stage.watchedIt());
    $("putBackTonight").addEventListener("click", () => app.stage.putBack());
    $("openSkipped").addEventListener("click", () => {
      const id = [...store.p.skipped].find((x) => !store.p.seen.has(x));
      if (id) app.stage.openFilm(id);
    });
    // Deadlines and availability are re-evaluated while open and on returning to the app.
    setInterval(() => !document.hidden && (store.settings.finishTime || store.settings.subscriptionOnly) && app.renderSoon(), 30000);
    document.addEventListener("visibilitychange", () => !document.hidden && app.renderSoon());
    this.welcome();
  }
  setOpen(open) {
    $("preferencesPanel").hidden = !open;
    $("adjustPreferences").setAttribute("aria-expanded", String(open));
    $("adjustPreferences").querySelector("span").textContent = t(open ? "Close" : "Adjust");
    if (open) $("runtimeLimit").focus();
    else $("adjustPreferences").focus();
  }
  syncInputs() {
    const st = this.app.store.settings;
    $("moodFilter").value = st.moodFilter;
    if (document.activeElement !== $("finishBy")) $("finishBy").value = st.finishTime;
    $("subscriptionOnly").checked = st.subscriptionOnly;
    $("shelfOnly").checked = st.shelfOnly;
    $("anySource").checked = !st.subscriptionOnly && !st.shelfOnly;
    $("runtimeLimit").value = st.timeMode;
    $("finishField").hidden = st.timeMode !== "finish";
  }
  formatDeadline() {
    const st = this.app.store.settings;
    return Number.isFinite(st.finishDeadline) ? clockLabel(new Date(st.finishDeadline)) : st.finishTime;
  }

  render() {
    const { store, catalog, stage, seagal } = this.app,
      st = store.settings,
      p = store.p,
      env = store.env();
    // The first film drawn (or ticked off) ends the first-visit welcome.
    if (!$("welcome").hidden && (p.current || p.seen.size)) this.endWelcome();
    const films = baseDrawFilms(env),
      pending = films.filter((f) => missingForDraw(env, f)).length,
      counts = {},
      units = getUnits(env, { counts }),
      eligible = units.length,
      active = hasActiveFilters(st);
    this.syncInputs();
    this.filters.render(env, counts, eligible, active);
    const noTime = st.timeMode === "finish" && !st.finishTime,
      expired = !!st.finishTime && remainingMinutes(st) <= 0;
    const choices = st.selectedServices[st.country] || [],
      providers = store.caches.providerDirectories[st.country]?.providers || [];
    const labels = choices.map((id) => providers.find((x) => x.id === id)?.name || t("Service {id}", { id }));
    $("servicesSummary").textContent = labels.length ? labels.join(", ") + " · " + st.country : t("No services selected for {country}.", { country: st.country });
    $("finishField").hidden = st.timeMode !== "finish";
    $("clearFinish").hidden = !st.finishTime;
    if (st.finishTime) {
      const remaining = remainingMinutes(st),
        tomorrow = new Date(st.finishDeadline).toDateString() !== new Date().toDateString();
      $("finishHint").textContent =
        remaining > 0
          ? t(tomorrow ? "{n} min available · finish tomorrow at {time}. Starts now; no breaks included." : "{n} min available · finish at {time}. Starts now; no breaks included.", { n: remaining, time: this.formatDeadline() })
          : t("This finish time has passed. Choose a new time or clear it.");
    } else $("finishHint").textContent = t("Assumes you start now. An earlier time means tomorrow.");

    // Keeping progress safe: the unreadable-save notice, or a reminder to keep a copy.
    $("unreadable").hidden = !store.writeLocked;
    const remind = this.app.safekeeping.reminder();
    $("keepCopy").hidden = !remind || stage.open || !!store.writeLocked;
    // The Home Screen hint waits while there's a copy to keep (one notice at a time).
    this.app.install?.render({ stageOpen: stage.open || !$("keepCopy").hidden });
    if (remind) $("keepCopyText").textContent = remind + t(this.app.safekeeping.canShareFile && !this.app.files.canPick ? " Send one to Notes, Files or iCloud Drive with one tap." : " A backup file takes one click.");

    // How many films are in the draw. On an ordinary evening the envelope's button says it, and this line
    // is for screen readers (js/views/stage.js).
    $("eligibleCount").classList.toggle("sr-only", !seagal && !this.app.group?.on && !active);
    $("eligibleCount").textContent = this.app.group?.on
      ? plural(eligible, "ticket") + this.app.sg(" none of you has seen", " no one in the squad has neutralized") + (active ? t(" · tonight’s filters apply") : "")
      : seagal
        ? eligible + (eligible === 1 ? " live target" : " live targets") + (active ? " · rules of engagement apply" : " · all hostiles in play")
        : active
          ? t(eligible === 1 ? "1 ticket fits tonight’s filters" : "{tickets} fit tonight’s filters", { tickets: plural(eligible, "ticket") })
          : t("{tickets} left in the envelope", { tickets: plural(eligible, "ticket") });

    // Missing details for tonight's filters.
    $("metadataTools").hidden = !(this.checking || (active && (pending > 0 || eligible === 0)));
    const messages = [];
    if (noTime) messages.push(t("Choose a finish time in Adjust, or select Any length."));
    else if (expired) messages.push(t("Your finish time has passed. Adjust it to draw a film."));
    else if (st.subscriptionOnly && !choices.length && !p.shelf.size) messages.push(t("Choose your streaming services in Settings, or add discs to your shelf."));
    else if (active && !eligible && this.filters.options.hidden) messages.push(t("No films match this combination. Adjust or clear a filter."));
    if (pending && !noTime && !expired) messages.push(t(pending === 1 ? "1 film needs details before it can enter this draw." : "{n} films need details before they can enter this draw.", { n: pending }));
    if (st.moodFilter && films.some((f) => !store.moodsFor(f.id).length) && !pending) messages.push(t("Films without mood tags are excluded. You can edit their tags in Film details."));
    if (pending && !this.app.details.connected && !noTime && !expired) messages.push(t("Connect TMDB in Settings to check them."));
    $("metadataHint").textContent = messages.join(" ");
    $("metadataHint").hidden = !messages.length;
    $("checkDetails").textContent = t(this.checking ? "Stop checking" : "Check missing movie details");
    $("checkDetails").hidden = !this.checking && (!pending || noTime || expired);

    // Preference chips.
    const chips = preferenceChips(st, catalog, () => this.formatDeadline());
    const focused = document.activeElement?.closest?.("[data-preference]")?.dataset.preference;
    $("activeChips").replaceChildren(
      ...(chips.length
        ? chips.map(({ kind, label }) =>
            h(
              "button",
              {
                class: "chip",
                type: "button",
                dataset: { preference: kind },
                attrs: { "aria-label": t("Remove {label} filter", { label }) },
                on: {
                  click: () => {
                    store.removePreference(kind);
                    if (kind === "search") $("search").value = "";
                    this.syncInputs();
                    $("adjustPreferences").focus({ preventScroll: true });
                  },
                },
              },
              label,
              h("span", { class: "x", attrs: { "aria-hidden": "true" } }, icon("x")),
            ),
          )
        : [h("span", { class: "chip chip-quiet", text: t("Any mood · Any length · All services") })]),
    );
    if (focused) $("activeChips").querySelector('[data-preference="' + focused + '"]')?.focus({ preventScroll: true });
    $("clearFilters").hidden = !chips.length;

    // Set-aside reminder.
    const skippedIds = [...p.skipped].filter((id) => !p.seen.has(id));
    $("skipReminder").hidden = !skippedIds.length;
    if (skippedIds.length) {
      $("skipReminderText").textContent =
        skippedIds.length === 1 ? t("One film set aside. Watch it before setting aside another.") : t("{n} skipped films in your saved progress. Watch them before setting aside another.", { n: skippedIds.length });
      $("openSkipped").textContent = t("Open {title}", { title: catalog.byId.get(skippedIds[0]).t });
    }

    // On the ticket: when you'd finish if you start now, and an intermission for 3+ hour films.
    const cur = store.currentFilm;
    const onTicket = stage.mode === "tonight" && cur && stage.shown === cur && stage.open;
    const run = onTicket && !seagal ? p.runtimes[cur.id] || 0 : 0;
    $("intermission").hidden = run < 180;
    if (run >= 180) {
      const half = Math.round(run / 2),
        at = new Date(Date.now() + half * 60000);
      $("intermission").replaceChildren(h("b", { lang: "sv", text: "Paus" }), t(" Halfway is {h}h {m}m in, around {time} if you start now. Time for a fika.", { h: Math.floor(half / 60), m: half % 60, time: clockLabel(at) }));
    }
    const end = onTicket && p.runtimes[cur.id] ? new Date(Date.now() + p.runtimes[cur.id] * 60000) : null;
    $("finishEstimate").hidden = !end;
    if (end)
      $("finishEstimate").textContent =
        this.app.sg("Start now · finishes around ", "Deploy now · extraction around ") +
        clockLabel(end) +
        (end.toDateString() !== new Date().toDateString() ? t(" tomorrow") : "") +
        (st.finishTime && end.getTime() > st.finishDeadline ? t(" · past your finish time") : "");

    // Your saved ticket (house rule: a film is pulled on the evening you watch it; an older ticket asks first).
    // It stays sealed: nothing here names the film, so opening the envelope is still the reveal. The same
    // evening the draw button says it's inside, with a quiet way to put it back; one from an earlier evening
    // asks, at the top. Not mid-draw either: the new film is already tonight's before the envelope opens.
    const resume = !!cur && !p.seen.has(cur.id) && !stage.open && !stage.busy,
      stale = resume && !!p.drawnOn && p.drawnOn < defaultWatchDate();
    $("resumePick").hidden = !stale;
    $("savedActions").hidden = $("putBackTonight").hidden = !resume || stale || this.app.giga;
    $("watchedTonight").hidden = $("savedActions").hidden || seagal || cur?.kind === "album";
    if (!$("watchedTonight").hidden)
      $("watchedTonight").textContent = t("Watched it on {day}", { day: dayShort(p.drawnOn || defaultWatchDate()) });
    if (stale) {
      const day = drawnDayLabel(p.drawnOn);
      $("resumeLabel").textContent = seagal ? "A mission assigned " + day + " is still open · neutralized, or still a go tonight?" : t("A ticket drawn {day} is still sealed · watched it, or still on for tonight?", { day });
    }
    $("sleepyNote").hidden = seagal || !isLateNight() || stage.open || allWatched(p, catalog);
    delete document.documentElement.dataset.late; // from here on the line is shown or hidden as above (js/boot.js put it there for the first paint)
    this.remember(seagal || stage.open || stage.busy ? null : onThisDay(p, catalog));
  }
  /**
   * On this day: a line under the envelope when the evening is one you watched a film on in an earlier
   * year. The film's name opens its ticket. Written again only when what it says changes, so the name
   * keeps the focus through the page's other renders.
   */
  remember(memory) {
    const line = $("onThisDay");
    line.hidden = !memory;
    const key = memory ? [memory.film.id, memory.years, memory.rating, memory.more, memory.line, document.documentElement.lang].join() : "";
    if (!memory || this.remembered === key) return;
    this.remembered = key;
    const { film, years, rating, more, line: said } = memory;
    line.replaceChildren(
      t(years === 1 ? "A year ago tonight you watched" : "{n} years ago tonight you watched", { n: years }) + " ",
      h("button", { class: "link", type: "button", text: film.t, on: { click: () => this.app.stage.openFilm(film.id) } }),
      ...(rating ? [" ", h("span", { class: "memory-stars", attrs: { "aria-hidden": "true" }, text: starText(rating) }), h("span", { class: "sr-only", text: t(", {n} stars", { n: decimal(rating) }) })] : []),
      more ? t(", and {n} more", { n: more }) : "",
      // What you wrote to remember it by, that night.
      ...(said ? [h("q", { class: "memory-line", text: said.length > 110 ? said.slice(0, 108) + "…" : said })] : []),
    );
  }

  // "Check missing movie details": three at a time, stopping after three failures.
  async checkDetails({ refresh = false } = {}) {
    const { store, details } = this.app;
    if (this.checking) {
      this.checking.controller.abort();
      return;
    }
    if (!details.connected) {
      this.app.settings.openMovieSettings();
      this.app.toast.show(t("Connect TMDB to check movie details."));
      return;
    }
    const env = store.env();
    const pending = baseDrawFilms(env).filter((f) => refresh || missingForDraw(env, f));
    if (!pending.length) {
      this.app.toast.show(t("Movie details are up to date for this selection."));
      return;
    }
    const controller = new AbortController(),
      signal = controller.signal,
      region = store.settings.country;
    this.checking = { controller };
    let next = 0,
      completed = 0,
      unresolved = 0,
      failures = 0,
      lastError = "";
    const unresolvedIds = [];
    const status = refresh ? $("serviceStatus") : $("metadataStatus");
    status.textContent = t("Checking 0 of {total} films…", { total: pending.length });
    this.app.renderSoon();
    const worker = async () => {
      while (next < pending.length && !signal.aborted && region === store.settings.country) {
        const f = pending[next++];
        try {
          const d = await details.fetchInfo(f, signal, { force: refresh || (store.settings.subscriptionOnly && !store.caches.availability[region]?.[f.id]) });
          if (signal.aborted) break;
          if (d.choices || missingForDraw(store.env(), f)) {
            unresolved++;
            unresolvedIds.push(f.id);
          }
        } catch (e) {
          if (signal.aborted) break;
          unresolved++;
          unresolvedIds.push(f.id);
          lastError = e.message;
          if (++failures >= 3) controller.abort();
        }
        completed++;
        status.textContent = t("Checked {n} of {total} films…", { n: completed, total: pending.length });
        this.app.renderSoon();
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    this.checking = null;
    store.persist();
    status.replaceChildren(
      t(signal.aborted ? "Stopped. {n} of {total} checked" : "Finished. {n} of {total} checked", { n: completed, total: pending.length }) +
        (unresolved ? t(" · {n} unresolved. Open a film to confirm its match or edit its mood tags.", { n: unresolved }) : ".") +
        (lastError ? " " + t(lastError) : ""),
      ...unresolvedIds.slice(0, 3).flatMap((id) => [" ", h("button", { class: "link", type: "button", text: t("Open {title}", { title: this.app.catalog.byId.get(id).t }), on: { click: () => this.app.stage.openFilm(id) } })]),
    );
    this.app.renderSoon();
  }

  // The first visit: a few words under the envelope's button, and the other ways to begin. Drawing the
  // first film ends it (render), as does taking one of those ways.
  welcome() {
    const { store, storage, sync } = this.app;
    let show = false;
    try {
      show = !storage?.getItem(KEYS.welcomed) && !store.p.seen.size && !store.p.current && !store.lastBackup && !sync.on;
    } catch {}
    $("welcome").hidden = !show || this.app.seagal;
    // Once you've been before, the masthead steps back on a phone (css/tonight.css). Set once, at the start:
    // it never changes size under a draw.
    document.documentElement.toggleAttribute("data-returning", $("welcome").hidden);
    const dismiss = () => {
      try {
        storage?.setItem(KEYS.welcomed, "1");
      } catch {}
      $("welcome").hidden = true;
    };
    this.endWelcome = dismiss;
    $("welcomeSeen").addEventListener("click", () => {
      dismiss();
      this.app.library.setBackfill(true);
    });
    $("welcomeImport").addEventListener("click", () => {
      dismiss();
      this.app.settings.open("importList");
    });
    $("welcomeSync").addEventListener("click", () => {
      dismiss();
      this.app.settings.open("syncToken");
    });
  }
}
