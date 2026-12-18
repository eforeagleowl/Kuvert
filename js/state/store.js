// The one place progress lives. Views read `store.p` and `store.settings`, and change them only through the
// actions below. Every action saves, stamps the films it touched (for sync), announces a "change" event,
// and returns the state from before it so the toast can offer Undo.
import { validateProgress, validateMoods, restorePosterPaths, validDate, validListView, MAX_MOMENT } from "../compat/validate.js";
import { stateData, browserSave, progressSignature } from "../compat/serialize.js";
import { encodeCode } from "../compat/codes.js";
import { KEYS } from "../compat/keys.js";
import { MOODS } from "../data/catalogue.js";
import { DEFAULT_SETTINGS, AVAILABILITY_TTL, DIRECTORY_TTL, validTime, finishDeadlineFor, getUnits, pickUnit, nextSeriesPart, moodsFor } from "./draw.js";
import { defaultWatchDate } from "./dates.js";
import { earnedIds, computeMilestones, ratingOf, watchedFilms } from "./stats.js";
import { emptyProgress, keepLocal, replace, bySync, updateReview } from "./merge.js";
import { setFact } from "./diary.js";
import { t } from "../i18n/index.js";

const FILTERS = ["unseen", "all", "skipped", "recent", "missing", "shelf"];
const WALL_SORTS = ["recent", "rank", "stars", "year"];

/** A ranking with `id` in it: after everything rated the same or higher (unrated films count as higher). */
function insertByStars(p, list, id) {
  const r = ratingOf(p, id);
  let at = list.length;
  if (r !== null) {
    at = 0;
    list.forEach((x, i) => {
      const rx = ratingOf(p, x);
      if (rx === null || rx >= r) at = i + 1;
    });
  }
  return [...list.slice(0, at), id, ...list.slice(at)];
}

export class Store extends EventTarget {
  /**
   * @param {{ list: object, catalog: object, storage?: Storage|null, now?: () => Date }} o
   */
  constructor({ list, catalog, storage = null, now = () => new Date() }) {
    super();
    this.list = list;
    this.catalog = catalog;
    this.storage = storage;
    this.now = now;
    this.p = emptyProgress();
    this.settings = structuredClone(DEFAULT_SETTINGS);
    this.caches = { availability: {}, providerDirectories: {} };
    this.lastBackup = null;
    this.storageOK = false;
    this.writeLocked = false; // a save we couldn't read is never written over (see load)
    this.exclude = null; // group night: films someone in the group has seen (see state/group.js)
    this.unreadable = null;
    this.dirty = false;
    this.revision = 0;
    this.tmdbToken = null;
    this.storedText = null;
    this.persistedProgress = null;
    this.persistedSettings = structuredClone(this.settings);
    this.ownedStamps = new Set();
    this.foreignRevisions = {};
    this.foreignClock = 0;
    this.pendingSnapshots = new Set();
    this.undoStates = new WeakMap();
    this.saved = [];
    this.undone = null;
    this.lastConflict = null;
    this.storageListener = null;
  }

  // ---------------------------------------------------------------- reading and writing
  get ctx() {
    return { ids: this.catalog.ids, catalogue: this.list.catalogue, custom: this.list.custom, definition: this.list.definition };
  }
  data() {
    return stateData(this.p, this.ctx);
  }
  code() {
    return encodeCode(this.data());
  }
  signature(data = this.data()) {
    return progressSignature(data);
  }

  /** Loads this list's browser save. Returns an error message when the save couldn't be read. */
  load() {
    const s = this.storage;
    if (!s) return null;
    try {
      s.setItem(KEYS.probe, "1");
      s.removeItem(KEYS.probe);
      this.storageOK = true;
    } catch {
      return null;
    }
    let raw = null,
      old = null;
    try {
      raw = s.getItem(this.list.storageKey);
      old = this.list.custom ? null : s.getItem(KEYS.oldBuiltin);
      if (raw || old) {
        const obj = JSON.parse(raw || old),
          d = validateProgress(obj, this.catalog.ctx, { browserLegacy: !raw });
        this.p = this.fromValidated(d, emptyProgress());
        this.p.current = d.current && this.catalog.byId.has(d.current) ? d.current : null;
        this.p.drawnOn = this.p.current ? d.drawnOn : null;
        this.p.saved = d.saved;
        const ps = obj.settings || {};
        this.loadSettings(ps, obj);
        this.p.moodSuggestions = validateMoods(obj.moodSuggestions || {}, this.catalog.ctx);
        for (const [id, n] of Object.entries(obj.runtimes || {}))
          if (this.catalog.ids.has(id) && Number.isFinite(n) && n > 0 && n < 1500) this.p.runtimes[id] = n;
        this.p.posterPaths = restorePosterPaths(obj.posterPaths, this.catalog.ctx);
        const backup = obj.lastBackup;
        if (backup && typeof backup.signature === "string" && Number.isFinite(Date.parse(backup.at))) this.lastBackup = backup;
        for (const [id, m] of Object.entries(obj.matches || {}))
          if (this.catalog.ids.has(id) && Number.isSafeInteger(m) && m > 0) this.p.matches[id] = m;
        if (!raw) this.persist();
      }
      this.storedText = s.getItem(this.list.storageKey);
      this.persistedProgress = this.data();
      this.persistedSettings = structuredClone(this.settings);
      this.listenToStorage();
      this.tmdbToken = s.getItem(KEYS.tmdb) || null;
      return null;
    } catch {
      // Starting empty and saving would write over it. Keep it exactly as it was, with a spare copy
      // under its own key, and write nothing until you restore something or choose to start fresh.
      this.p = emptyProgress();
      const text = raw || old;
      if (text) {
        const key = raw ? this.list.storageKey : KEYS.oldBuiltin;
        this.writeLocked = true;
        this.unreadable = { key, text };
        try {
          if (!s.getItem(KEYS.unreadable(key))) s.setItem(KEYS.unreadable(key), text);
        } catch {}
      }
      try {
        this.tmdbToken = s.getItem(KEYS.tmdb) || null;
      } catch {}
      return t("Saved progress could not be read. You can restore a backup in Settings.");
    }
  }

  // Browser storage has no compare-and-swap. Read immediately before each write and reconcile
  // storage events as well: this handles stale tabs and converges a racing write after its event.
  listenToStorage() {
    if (this.storageListener || typeof globalThis.addEventListener !== "function") return;
    this.storageListener = (event) => {
      if (event.key !== this.list.storageKey || (event.storageArea && event.storageArea !== this.storage)) return;
      const changed = this.reconcileStorage();
      // Put retained local records back if a simultaneous write left them out of the stored copy.
      // Stamps are unchanged, so the other tab converges without creating another personal edit.
      // Only then: a tab that merely took in what the other one saved writes nothing, for writing the
      // same thing back can land on top of the other tab's next save and leave that one out.
      if (this.holdsMore()) this.persist();
      if (!changed) {
        if (this.writeLocked && this.lastConflict?.source === "unreadable-storage") this.emit("storage-error");
        return;
      }
      this.emit(this.lastConflict ? "cross-tab-conflict" : "cross-tab", true);
    };
    globalThis.addEventListener("storage", this.storageListener);
  }
  dispose() {
    if (this.storageListener) globalThis.removeEventListener?.("storage", this.storageListener);
    this.storageListener = null;
  }
  /** Whether this tab holds progress or settings that the stored copy, as last read, does not. */
  holdsMore() {
    if (!this.storageOK || this.writeLocked || !this.persistedProgress) return false;
    return progressSignature(this.persistedProgress) !== this.signature() || JSON.stringify(this.settings) !== JSON.stringify(this.persistedSettings);
  }
  reconcileStorage() {
    if (!this.storageOK || this.writeLocked || !this.storage) return false;
    let raw;
    try { raw = this.storage.getItem(this.list.storageKey); } catch { return false; }
    if (!raw || raw === this.storedText) return false;
    try {
      const obj = JSON.parse(raw), d = validateProgress(obj, this.catalog.ctx);
      const other = this.fromValidated(d, emptyProgress());
      const base = this.persistedProgress ? this.fromValidated(validateProgress(this.persistedProgress, this.catalog.ctx), emptyProgress()) : emptyProgress();
      const conflicts = [...this.catalog.ids].filter((id) => filmKey(this.p, id) !== filmKey(base, id) && filmKey(other, id) !== filmKey(base, id) && filmKey(this.p, id) !== filmKey(other, id));
      for (const key of ["$current", "$ranking"]) {
        const value = (p) => key === "$current" ? JSON.stringify([p.current, p.drawnOn]) : JSON.stringify(p.rankings);
        if (value(this.p) !== value(base) && value(other) !== value(base) && value(this.p) !== value(other)) conflicts.push(key);
      }
      if (conflicts.length) this.lastConflict = { source: "cross-tab", ids: conflicts, at: this.now().toISOString() };
      const before = this.signature();
      const prior = this.p;
      this.p = bySync(this.p, other);
      for (const id of this.catalog.ids) if (filmKey(prior, id) !== filmKey(this.p, id)) this.foreignRevisions[id] = ++this.foreignClock;
      if (JSON.stringify([prior.current, prior.drawnOn]) !== JSON.stringify([this.p.current, this.p.drawnOn])) this.foreignRevisions.$current = ++this.foreignClock;
      if (JSON.stringify(prior.rankings) !== JSON.stringify(this.p.rankings)) this.foreignRevisions.$ranking = ++this.foreignClock;
      const currentSettings = this.settings, currentCaches = this.caches;
      this.loadSettings(obj.settings || {}, obj);
      const remoteSettings = this.settings, remoteCaches = this.caches;
      this.settings = Object.fromEntries(Object.keys(currentSettings).map((key) => [key,
        JSON.stringify(currentSettings[key]) !== JSON.stringify(this.persistedSettings[key]) ? currentSettings[key] : remoteSettings[key],
      ]));
      this.caches = {
        availability: { ...remoteCaches.availability, ...currentCaches.availability },
        providerDirectories: { ...remoteCaches.providerDirectories, ...currentCaches.providerDirectories },
      };
      this.storedText = raw;
      this.persistedProgress = stateData(other, this.ctx);
      this.persistedSettings = structuredClone(remoteSettings);
      return before !== this.signature() || JSON.stringify(currentSettings) !== JSON.stringify(this.settings);
    } catch {
      // A newly unreadable save is protected just like one encountered during initial load.
      this.writeLocked = true;
      this.unreadable = { key: this.list.storageKey, text: raw };
      this.lastConflict = { source: "unreadable-storage", ids: [], at: this.now().toISOString() };
      try { if (!this.storage.getItem(KEYS.unreadable(this.list.storageKey))) this.storage.setItem(KEYS.unreadable(this.list.storageKey), raw); } catch {}
      return false;
    }
  }
  /** Leaves an unreadable save behind (it stays under its spare key) and saves from now on. */
  startFresh() {
    this.writeLocked = false;
    this.unreadable = null;
    try { this.storedText = this.storage?.getItem(this.list.storageKey) || null; } catch {}
    this.save("restore");
  }

  loadSettings(ps, obj) {
    const st = structuredClone(DEFAULT_SETTINGS),
      now = Date.now();
    st.moodFilter = typeof ps.moodFilter === "string" && ps.moodFilter && MOODS.includes(ps.moodFilter) ? ps.moodFilter : "";
    st.shelfOnly = ps.shelfOnly === true;
    st.subscriptionOnly = !st.shelfOnly && !!ps.subscriptionOnly;
    // Keep a passed deadline expired rather than silently rolling it forward a day.
    if (validTime(ps.finishTime) && Number.isFinite(ps.finishDeadline)) {
      st.finishTime = ps.finishTime;
      st.finishDeadline = ps.finishDeadline;
    }
    st.selectedServices = {};
    for (const [region, ids] of Object.entries(ps.selectedServices || {}))
      if (/^[A-Z]{2}$/.test(region) && Array.isArray(ids)) st.selectedServices[region] = [...new Set(ids.filter((n) => Number.isSafeInteger(n) && n > 0))];
    const av = {};
    for (const [region, records] of Object.entries(obj.availability || {})) {
      if (!/^[A-Z]{2}$/.test(region) || !records || typeof records !== "object") continue;
      for (const [id, r] of Object.entries(records))
        if (this.catalog.ids.has(id) && r && Number.isFinite(r.at) && Array.isArray(r.ids) && now - r.at >= 0 && now - r.at < AVAILABILITY_TTL)
          (av[region] ??= {})[id] = { at: r.at, ids: [...new Set(r.ids.filter((n) => Number.isSafeInteger(n) && n > 0))] };
    }
    const dirs = {};
    for (const [region, d] of Object.entries(obj.providerDirectories || {}))
      if (/^[A-Z]{2}$/.test(region) && d && Number.isFinite(d.at) && Array.isArray(d.providers) && now - d.at >= 0 && now - d.at < DIRECTORY_TTL)
        dirs[region] = {
          at: d.at,
          providers: d.providers.filter((x) => Number.isSafeInteger(x.id) && x.id > 0 && typeof x.name === "string").map((x) => ({ id: x.id, name: x.name.slice(0, 150) })),
        };
    this.caches = { availability: av, providerDirectories: dirs };
    st.runtimeLimit = [-120, 90, 120].includes(ps.runtimeLimit) ? ps.runtimeLimit : 0;
    st.timeMode = st.finishTime || ps.timeMode === "finish" ? "finish" : String(st.runtimeLimit);
    if (st.timeMode === "finish") st.runtimeLimit = 0;
    st.country = /^[A-Z]{2}$/.test(ps.country) ? ps.country : "US";
    st.drawSelection = !!ps.drawSelection;
    st.filter = FILTERS.includes(ps.filter) ? ps.filter : "unseen";
    st.wallSort = WALL_SORTS.includes(ps.wallSort) ? ps.wallSort : "recent";
    if (validListView(ps.listView)) st.listView = ps.listView;
    st.query = typeof ps.query === "string" ? ps.query : "";
    st.statusFilter = this.catalog.shelves[ps.statusFilter] ? ps.statusFilter : null;
    st.decadeFilter = Number.isInteger(ps.decadeFilter) ? ps.decadeFilter : null;
    this.settings = st;
  }

  /** A validated save in memory form. Fields an old code doesn't carry keep this device's values. */
  fromValidated(d, base = this.p) {
    const p = emptyProgress();
    p.seen = new Set(d.seen);
    p.dates = { ...d.dates };
    p.current = d.current || null;
    p.drawnOn = p.current ? d.drawnOn ?? null : null;
    p.skipped = new Set(d.skipped || []);
    p.reviews = structuredClone(d.reviews || {});
    p.recent = [...(d.recent || [])];
    p.moods = structuredClone(d.moods || {});
    p.runtimes = { ...(d.runtimes || {}) };
    p.rankings = d.rankings ? [...d.rankings] : [...base.rankings];
    p.verdicts = d.verdicts ? { ...d.verdicts } : { ...base.verdicts };
    p.lbx = d.lbx ? structuredClone(d.lbx) : structuredClone(base.lbx);
    p.matches = { ...(d.matches || {}) };
    p.shelf = d.shelf ? new Set(d.shelf) : new Set(base.shelf);
    p.snubs = d.snubs ? { ...d.snubs } : { ...base.snubs };
    p.posterPaths = { ...(d.posterPaths || {}) };
    p.moodSuggestions = structuredClone(d.moodSuggestions || {});
    p.saved = d.saved || null;
    p.stamps = { ...(d.stamps || {}) };
    for (const id of p.seen) p.skipped.delete(id);
    return p;
  }

  persist(roomMade = false) {
    if (!this.storageOK || this.writeLocked) return false;
    this.reconcileStorage();
    if (this.writeLocked) return false;
    try {
      const body = JSON.stringify(browserSave(this.p, this.ctx, { settings: this.settings, lastBackup: this.lastBackup, ...this.caches }));
      this.storage.setItem(
        this.list.storageKey,
        body,
      );
      this.storedText = body;
      this.persistedProgress = this.data();
      this.persistedSettings = structuredClone(this.settings);
      return true;
    } catch {
      // No room. What Kuvert keeps beside the save and can do without (the diary) gives up its place, once.
      if (!roomMade && this.makeRoom?.()) return this.persist(true);
      this.storageOK = false;
      return false;
    }
  }

  /** Saves and tells everyone. `kind` says what changed, for views that care. */
  save(kind = "progress") {
    this.revision++;
    this.p.saved = this.now().toISOString();
    for (const snapshot of this.pendingSnapshots) {
      const meta = this.undoStates.get(snapshot);
      const before = snapshotProgress(snapshot);
      meta.touched = [...this.catalog.ids].filter((id) => filmKey(this.p, id) !== filmKey(before, id));
      meta.current = JSON.stringify([this.p.current, this.p.drawnOn]) !== JSON.stringify([snapshot.current, snapshot.drawnOn]);
      meta.ranking = JSON.stringify(this.p.rankings) !== JSON.stringify(snapshot.rankings);
      meta.afterStamps = { ...this.p.stamps };
      meta.afterForeign = { ...this.foreignRevisions };
    }
    // The undos handed out for this save, for the diary (js/state/diary.js): each takes back the turn it writes now.
    this.saved = [...this.pendingSnapshots];
    this.pendingSnapshots.clear();
    this.dirty = !this.persist();
    this.emit(kind, true);
  }
  // Settings and caches: saved, but not a change to your progress (no new revision for backups or sync).
  saveQuiet(kind = "settings") {
    this.persist();
    this.emit(kind);
  }
  // `saved`: progress changed (a new revision), so backups and sync should follow.
  emit(kind, saved = false) {
    this.dispatchEvent(new CustomEvent("change", { detail: { kind, saved, conflict: this.lastConflict } }));
  }

  touch(...keys) {
    // Monotonic even with a fixed/backwards clock, or another tab's save arriving before this edit.
    // Reading stamps does not replace the in-flight edit; persist() performs the full reconciliation.
    let newest = Math.max(0, ...Object.values(this.p.stamps).map((s) => Date.parse(s) || 0));
    try {
      const other = JSON.parse(this.storage?.getItem(this.list.storageKey) || "null");
      if (other?.stamps) for (const stamp of Object.values(other.stamps)) newest = Math.max(newest, Date.parse(stamp) || 0);
    } catch {}
    const at = new Date(Math.max(this.now().getTime(), newest + 1)).toISOString();
    for (const k of keys) if (k) {
      this.p.stamps[k] = at;
      this.ownedStamps.add(k + "\0" + at);
    }
  }

  // ---------------------------------------------------------------- undo
  snapshot() {
    this.reconcileStorage();
    const p = this.p;
    const snapshot = {
      seen: [...p.seen],
      dates: { ...p.dates },
      current: p.current,
      skipped: [...p.skipped],
      reviews: structuredClone(p.reviews),
      recent: [...p.recent],
      moods: structuredClone(p.moods),
      runtimes: { ...p.runtimes },
      rankings: [...p.rankings],
      verdicts: { ...p.verdicts },
      lbx: structuredClone(p.lbx),
      shelf: [...p.shelf],
      snubs: { ...p.snubs },
      drawnOn: p.drawnOn,
      stamps: { ...p.stamps },
    };
    this.undoStates.set(snapshot, { touched: [], current: false, ranking: false, afterStamps: {}, afterForeign: { ...this.foreignRevisions } });
    this.pendingSnapshots.add(snapshot);
    return snapshot;
  }
  undo(s) {
    this.reconcileStorage();
    const p = this.p;
    const before = snapshotProgress(s);
    const meta = this.undoStates.get(s) || {
      touched: [...this.catalog.ids].filter((id) => filmKey(p, id) !== filmKey(before, id)),
      current: true, ranking: true, afterStamps: s.stamps || {}, afterForeign: {},
    };
    const conflicts = [], changed = [];
    const newerElsewhere = (key) => (this.foreignRevisions[key] || 0) > (meta.afterForeign?.[key] || 0) ||
      (p.stamps[key] && p.stamps[key] !== meta.afterStamps[key] && !this.ownedStamps.has(key + "\0" + p.stamps[key]));
    for (const id of meta.touched) {
      if (newerElsewhere(id)) { conflicts.push(id); continue; }
      copyPersonalFilm(p, before, id);
      changed.push(id);
    }
    if (meta.current && !newerElsewhere("$current")) {
      p.current = s.current && this.catalog.byId.has(s.current) ? s.current : null;
      p.drawnOn = p.current ? s.drawnOn ?? defaultWatchDate(this.now()) : null;
      p.recent = [...s.recent];
      changed.push("$current");
    } else if (meta.current) conflicts.push("$current");
    if (meta.ranking && !newerElsewhere("$ranking")) { p.rankings = [...s.rankings]; changed.push("$ranking"); }
    else if (meta.ranking) conflicts.push("$ranking");
    for (const id of p.seen) p.skipped.delete(id);
    if (p.current && p.seen.has(p.current)) { p.current = null; p.drawnOn = null; }
    this.touch(...changed);
    if (conflicts.length) this.lastConflict = { source: "undo", ids: conflicts, at: this.now().toISOString() };
    this.undone = s; // for the diary: which action this takes back
    this.save("undo");
    return { conflicts, changed };
  }
  /** A sync may merge more than once while retrying. Extend its original Undo to all remote edits. */
  extendUndo(snapshot, additions = []) {
    const meta = this.undoStates.get(snapshot);
    if (!meta) return;
    const before = snapshotProgress(snapshot), originallyTouched = new Set(meta.touched);
    for (const addition of additions) for (const id of this.undoStates.get(addition)?.touched || []) originallyTouched.add(id);
    meta.touched = [...this.catalog.ids].filter((id) => filmKey(this.p, id) !== filmKey(before, id) &&
      (originallyTouched.has(id) || !this.ownedStamps.has(id + "\0" + this.p.stamps[id])));
    const remoteChoice = (key, alreadyTouched) => alreadyTouched || !this.ownedStamps.has(key + "\0" + this.p.stamps[key]);
    meta.current = remoteChoice("$current", meta.current || additions.some((s) => this.undoStates.get(s)?.current)) && JSON.stringify([this.p.current, this.p.drawnOn]) !== JSON.stringify([snapshot.current, snapshot.drawnOn]);
    meta.ranking = remoteChoice("$ranking", meta.ranking || additions.some((s) => this.undoStates.get(s)?.ranking)) && JSON.stringify(this.p.rankings) !== JSON.stringify(snapshot.rankings);
    meta.afterStamps = { ...this.p.stamps };
    meta.afterForeign = { ...this.foreignRevisions };
  }

  // ---------------------------------------------------------------- the draw
  env() {
    return { p: this.p, settings: this.settings, caches: this.caches, catalog: this.catalog, now: this.now(), exclude: this.exclude };
  }
  units(opts) {
    return getUnits(this.env(), opts);
  }
  get currentFilm() {
    return this.p.current ? this.catalog.byId.get(this.p.current) || null : null;
  }
  recordPick(id) {
    this.p.recent = [id, ...this.p.recent.filter((x) => x !== id)].slice(0, 5);
  }
  /** Draws a film. Returns { film } or { reason: "none" | "only" }. */
  draw(random = Math.random) {
    this.reconcileStorage();
    const unit = pickUnit(this.units(), this.p.current, random);
    if (!unit) return { reason: "none" };
    if (unit.film.id === this.p.current) return { reason: "only" };
    const undo = this.snapshot();
    this.p.current = unit.film.id;
    this.p.drawnOn = defaultWatchDate(this.now());
    this.recordPick(unit.film.id);
    this.touch("$current");
    this.save("draw");
    return { film: unit.film, undo };
  }
  // Opening a film from a list puts it on tonight's ticket (unless it's watched: that shows its stub).
  pick(id) {
    this.reconcileStorage();
    if (!this.catalog.byId.has(id) || this.p.seen.has(id)) return;
    this.p.current = id;
    this.p.drawnOn = defaultWatchDate(this.now());
    this.recordPick(id);
    this.touch("$current");
    this.save("draw");
  }
  putBack() {
    this.reconcileStorage();
    if (!this.p.current) return null;
    const undo = this.snapshot();
    this.p.current = null;
    this.p.drawnOn = null;
    this.touch("$current");
    this.save("ticket");
    return undo;
  }
  keepTicket() {
    this.reconcileStorage();
    if (!this.p.current) return;
    this.p.drawnOn = defaultWatchDate(this.now());
    this.touch("$current");
    this.save("ticket");
  }
  /** Sets tonight's film aside. Only one at a time. */
  skipCurrent() {
    this.reconcileStorage();
    const id = this.p.current;
    if (!id || this.p.seen.has(id) || this.p.skipped.has(id)) return { reason: "none" };
    if (this.p.skipped.size) return { reason: "busy" };
    const undo = this.snapshot();
    this.p.skipped.add(id);
    this.p.current = null;
    this.touch(id, "$current");
    this.save("progress");
    return { undo, film: this.catalog.byId.get(id) };
  }

  // ---------------------------------------------------------------- watching
  /**
   * Marks a film watched or not. A series stays on the ticket: its next part becomes tonight's film.
   * date: the evening it was watched (tonight's by default), or null for a film seen before Kuvert,
   * which has no date and so never counts toward your pace.
   */
  markSeen(id, on, { date } = {}) {
    this.reconcileStorage();
    const f = this.catalog.byId.get(id);
    if (!f) return null;
    if (on && date && !validDate(date)) date = undefined;
    const undo = this.snapshot(),
      before = earnedIds(this.p, this.catalog),
      p = this.p;
    if (on) {
      p.seen.add(id);
      p.skipped.delete(id);
      if (date === null) delete p.dates[id];
      else p.dates[id] ??= date || defaultWatchDate(this.now());
    } else {
      p.seen.delete(id);
      delete p.dates[id];
    }
    const wasCurrent = p.current === id;
    const next = on && wasCurrent ? nextSeriesPart(p, this.catalog, f) : null;
    if (on && wasCurrent) {
      p.current = next ? next.id : null;
      p.drawnOn = next ? defaultWatchDate(this.now()) : null;
    }
    if (next) this.recordPick(next.id);
    this.touch(id, wasCurrent && "$current");
    this.save("progress");
    const earned = on ? computeMilestones(p, this.catalog).filter((c) => c.complete && !before.has(c.id)) : [];
    return { undo, film: f, next, earned, wasCurrent };
  }
  setDate(id, iso) {
    this.reconcileStorage();
    if (!this.p.seen.has(id) || (iso !== null && !validDate(iso))) return null;
    const undo = this.snapshot();
    if (iso === null) delete this.p.dates[id];
    else this.p.dates[id] = iso;
    this.touch(id);
    this.save("progress");
    return undo;
  }
  /** Stars for a film. A watched film's first stars also put it in your ranking, by those stars. */
  rate(id, rating) {
    this.reconcileStorage();
    const was = ratingOf(this.p, id);
    updateReview(this.p, id, { rating: rating || null });
    const place = !!rating && this.p.seen.has(id) && !this.p.rankings.includes(id);
    if (place) this.p.rankings = insertByStars(this.p, this.p.rankings.filter((x) => this.p.seen.has(x)), id);
    this.touch(id, place && "$ranking");
    this.save("rating");
    return was;
  }
  /** Leave fields the editor didn't supply in place, including a moment when editing the ticket's first line. */
  saveReview(id, { note, moment, rating, verdict, snub }) {
    const undo = this.snapshot();
    if (note !== undefined) note = String(note || "").trim().slice(0, 500);
    if (moment !== undefined) moment = String(moment || "").trim().slice(0, MAX_MOMENT).replace(/[\uD800-\uDBFF]$/, "").trimEnd();
    updateReview(this.p, id, { note, moment, rating });
    if (verdict !== undefined) {
      if (verdict) this.p.verdicts[id] = verdict;
      else delete this.p.verdicts[id];
      if (verdict === "no" && snub) this.p.snubs[id] = snub;
      else if (verdict !== "no") delete this.p.snubs[id];
    }
    // Stars given here count like stars given on the stub: they place the film in your ranking.
    const place = !!rating && this.p.seen.has(id) && !this.p.rankings.includes(id);
    if (place) this.p.rankings = insertByStars(this.p, this.p.rankings.filter((x) => this.p.seen.has(x)), id);
    this.touch(id, place && "$ranking");
    this.save("progress");
    return undo;
  }
  setVerdict(id, value) {
    const undo = this.snapshot();
    if (this.p.verdicts[id] === value) delete this.p.verdicts[id];
    else this.p.verdicts[id] = value;
    if (this.p.verdicts[id] !== "no") delete this.p.snubs[id];
    this.touch(id);
    this.save("progress");
    return undo;
  }
  /** A winner judged in one go (the rematch's vote): deserved it, or didn't, with the film that should have won. */
  judge(id, verdict, snub = null) {
    const undo = this.snapshot();
    this.p.verdicts[id] = verdict;
    if (verdict === "no" && snub) this.p.snubs[id] = snub;
    else delete this.p.snubs[id];
    this.touch(id);
    this.save("progress");
    return undo;
  }
  setSnub(id, value) {
    this.reconcileStorage();
    if (value) this.p.snubs[id] = value;
    else delete this.p.snubs[id];
    this.touch(id);
    this.save("progress");
  }
  toggleShelf(id) {
    const undo = this.snapshot();
    if (this.p.shelf.has(id)) this.p.shelf.delete(id);
    else this.p.shelf.add(id);
    this.touch(id);
    this.save("progress");
    return undo;
  }
  setMoods(id, tags) {
    const undo = this.snapshot();
    this.p.moods[id] = [...tags];
    this.touch(id);
    this.save("progress");
    return undo;
  }
  moodsFor(id) {
    return moodsFor(this.p, id);
  }

  // ---------------------------------------------------------------- ranking ("Min topplista")
  // New films go after everything rated the same or higher, so the list starts in a sensible place.
  placeInRanking(id) {
    const undo = this.snapshot();
    this.p.rankings = insertByStars(this.p, this.p.rankings.filter((x) => this.p.seen.has(x) && x !== id), id);
    this.touch("$ranking");
    this.save("ranking");
    return undo;
  }
  /** Every rated film that isn't in the ranking yet goes in by its stars: from before rating placed films. */
  placeRated() {
    const undo = this.snapshot();
    const out = watchedFilms(this.p, this.catalog).filter((f) => ratingOf(this.p, f.id) !== null && !this.p.rankings.includes(f.id));
    out.sort((a, b) => ratingOf(this.p, b.id) - ratingOf(this.p, a.id) || (this.p.dates[a.id] || "").localeCompare(this.p.dates[b.id] || ""));
    let list = this.p.rankings.filter((x) => this.p.seen.has(x));
    for (const f of out) list = insertByStars(this.p, list, f.id);
    this.p.rankings = list;
    this.touch("$ranking");
    this.save("ranking");
    return undo;
  }
  removeFromRanking(id) {
    const undo = this.snapshot();
    this.p.rankings = this.p.rankings.filter((x) => x !== id);
    this.touch("$ranking");
    this.save("ranking");
    return undo;
  }
  moveRank(id, delta) {
    this.reconcileStorage();
    const list = this.p.rankings.filter((x) => this.p.seen.has(x));
    const i = list.indexOf(id),
      j = i + delta;
    if (i < 0 || j < 0 || j >= list.length) return null;
    list.splice(i, 1);
    list.splice(j, 0, id);
    this.p.rankings = list;
    this.touch("$ranking");
    this.save("ranking");
    return j;
  }
  setRanking(order) {
    const undo = this.snapshot();
    this.p.rankings = order.filter((id) => this.p.seen.has(id));
    this.touch("$ranking");
    this.save("ranking");
    return undo;
  }
  rankByStars() {
    const undo = this.snapshot();
    const films = watchedFilms(this.p, this.catalog).filter((f) => ratingOf(this.p, f.id) !== null);
    films.sort((a, b) => ratingOf(this.p, b.id) - ratingOf(this.p, a.id) || (this.p.dates[a.id] || "").localeCompare(this.p.dates[b.id] || ""));
    this.p.rankings = films.map((f) => f.id);
    this.touch("$ranking");
    this.save("ranking");
    return undo;
  }

  // ---------------------------------------------------------------- whole-progress changes
  reset() {
    const undo = this.snapshot();
    const keep = this.p;
    const fresh = emptyProgress();
    // Film details stay: they describe the films, not your progress.
    for (const k of ["runtimes", "matches", "posterPaths", "moodSuggestions"]) fresh[k] = keep[k];
    this.p = fresh;
    this.touch(...this.catalog.ids, "$current", "$ranking");
    this.save("reset");
    return undo;
  }
  /**
   * Sets facts as the diary names them (js/state/diary.js): how a turn is stepped back. One save, like
   * any other action, and the same undo to offer.
   * @param {{ f: string, k: string, v?: unknown }[]} changes
   */
  amend(changes, kind = "undo") {
    const undo = this.snapshot();
    const p = this.p,
      touched = new Set();
    for (const change of changes) {
      if (!change.f.startsWith("$") && !this.catalog.byId.has(change.f)) continue; // a film this list no longer has
      setFact(p, change);
      touched.add(change.k === "ticket" ? "$current" : change.k === "rank" || change.k === "order" ? "$ranking" : change.f);
    }
    // What always holds: a watched film is not set aside, and is not tonight's ticket.
    for (const id of p.seen) p.skipped.delete(id);
    if (p.current && (p.seen.has(p.current) || !this.catalog.byId.has(p.current))) {
      p.current = null;
      p.drawnOn = null;
      touched.add("$current");
    }
    const ranked = p.rankings.filter((id) => p.seen.has(id));
    if (ranked.length !== p.rankings.length) {
      p.rankings = ranked;
      touched.add("$ranking");
    }
    this.touch(...touched);
    this.save(kind);
    return undo;
  }
  /** Restore from a backup or code: "merge" keeps this device's choices, "replace" uses the backup's. */
  restore(d, mode) {
    const undo = this.snapshot();
    this.writeLocked = false; // what you restored replaces the save we couldn't read
    this.unreadable = null;
    try { this.storedText = this.storage?.getItem(this.list.storageKey) || null; } catch {}
    const other = this.fromValidated(d, this.p);
    const before = this.p;
    this.p = mode === "merge" ? keepLocal(before, other) : replace(before, other);
    // The restored choices are the newest for sync, film by film.
    const changed = this.catalog.films.map((f) => f.id).filter((id) => filmKey(before, id) !== filmKey(this.p, id));
    this.touch(...changed, "$current", "$ranking");
    this.save("restore");
    return undo;
  }
  /** Sync: take the other device's copy, or merge film by film. */
  applyRemote(d, mode) {
    const undo = this.snapshot();
    const other = this.fromValidated(d, this.p);
    this.p = mode === "merge" ? bySync(this.p, other) : replace(this.p, other);
    this.save("sync");
    return undo;
  }
  /** Letterboxd import: the options ticked in the preview. */
  /**
   * Films another list has watched (its validated save) that this list shares and has no record of. A film
   * un-marked or set aside here has a stamp, so it stays as it is. Returns how many came over.
   */
  carryWatched(other) {
    this.reconcileStorage();
    if (this.writeLocked) return 0;
    const p = this.p,
      came = [];
    for (const id of other.seen) {
      if (!this.catalog.byId.has(id) || p.seen.has(id) || p.skipped.has(id) || p.stamps[id]) continue;
      p.seen.add(id);
      if (other.dates[id]) p.dates[id] = other.dates[id];
      if (other.reviews?.[id] && !p.reviews[id]) p.reviews[id] = structuredClone(other.reviews[id]);
      if (p.current === id) {
        p.current = null;
        p.drawnOn = null;
      }
      came.push(id);
    }
    if (!came.length) return 0;
    this.touch(...came);
    this.save("progress");
    return came.length;
  }
  applyLetterboxd(changes) {
    const undo = this.snapshot();
    let n = 0;
    for (const [id, rating] of changes.ratings || []) {
      updateReview(this.p, id, { rating });
      this.touch(id);
      n++;
    }
    for (const [id, date] of changes.dates || []) {
      this.p.dates[id] = date;
      this.touch(id);
      n++;
    }
    for (const [id, e] of changes.prefill || []) {
      this.p.lbx[id] = { rating: e.rating, date: e.date };
      this.touch(id);
      n++;
    }
    this.save("progress");
    return { undo, n };
  }

  // ---------------------------------------------------------------- film details from TMDB
  setMatch(id, tmdbId, { forget = false } = {}) {
    this.p.matches[id] = tmdbId;
    if (forget) {
      delete this.p.runtimes[id];
      delete this.p.posterPaths[id];
      delete this.p.moodSuggestions[id];
      for (const region of Object.values(this.caches.availability)) delete region[id];
    }
    this.persist();
  }
  /** A film's poster: the one your own TMDB lookup found, or else the list's own (js/data/posters.js). */
  posterPath(id) {
    const own = this.p.posterPaths[id];
    return own || this.catalog.poster?.(id) || own;
  }
  recordDetails(id, { tmdbId, runtime, posterPath, moods, availability, region }) {
    if (tmdbId) this.p.matches[id] = tmdbId;
    if (moods) this.p.moodSuggestions[id] = moods;
    if (Number.isFinite(runtime) && runtime > 0) this.p.runtimes[id] = runtime;
    if (posterPath !== undefined) this.p.posterPaths[id] = posterPath;
    if (availability) (this.caches.availability[region] ??= {})[id] = availability;
    this.persist();
  }
  setProviderDirectory(region, providers) {
    this.caches.providerDirectories[region] = { at: Date.now(), providers };
    this.persist();
  }

  // ---------------------------------------------------------------- settings
  set(changes, kind = "settings") {
    Object.assign(this.settings, changes);
    this.saveQuiet(kind);
  }
  setFinishTime(value) {
    const finishTime = validTime(value) ? value : "";
    this.set({ finishTime, finishDeadline: finishTime ? finishDeadlineFor(finishTime, this.now()) : null, timeMode: finishTime ? "finish" : "0", runtimeLimit: 0 });
  }
  setTimeMode(value) {
    if (!["0", "90", "120", "-120", "finish"].includes(value)) value = "0";
    const changes = { timeMode: value, runtimeLimit: value === "finish" ? 0 : Number(value) };
    if (value !== "finish") Object.assign(changes, { finishTime: "", finishDeadline: null });
    this.set(changes);
  }
  clearDrawFilters() {
    this.set({ finishTime: "", finishDeadline: null, timeMode: "0", runtimeLimit: 0, moodFilter: "", subscriptionOnly: false, shelfOnly: false, drawSelection: false, statusFilter: null, decadeFilter: null, query: "" });
  }
  removePreference(kind) {
    const s = {};
    if (kind === "time") Object.assign(s, { runtimeLimit: 0, timeMode: "0", finishTime: "", finishDeadline: null });
    if (kind === "mood") s.moodFilter = "";
    if (kind === "services") Object.assign(s, { subscriptionOnly: false, shelfOnly: false });
    if (kind === "decade") s.decadeFilter = null;
    if (kind === "award") s.statusFilter = null;
    if (kind === "search") s.query = "";
    this.set(s);
  }

  recordBackup(data, kind = "file") {
    this.lastBackup = { at: this.now().toISOString(), signature: progressSignature(data), kind };
    this.persist();
    this.emit("backup");
  }
  setTmdbToken(token) {
    this.tmdbToken = token || null;
    try {
      if (token) this.storage?.setItem(KEYS.tmdb, token);
      else this.storage?.removeItem(KEYS.tmdb);
    } catch {}
  }
}

// Everything personal about one film, as text, to tell whether a restore changed it.
function filmKey(p, id) {
  return JSON.stringify([p.seen.has(id), p.dates[id], p.skipped.has(id), p.reviews[id], p.verdicts[id], p.snubs[id], p.shelf.has(id), p.moods[id], p.lbx[id]]);
}

function snapshotProgress(snapshot) {
  return { ...snapshot, seen: new Set(snapshot.seen), skipped: new Set(snapshot.skipped), shelf: new Set(snapshot.shelf) };
}
function copyPersonalFilm(target, from, id) {
  for (const set of ["seen", "skipped", "shelf"]) from[set].has(id) ? target[set].add(id) : target[set].delete(id);
  for (const field of ["dates", "reviews", "verdicts", "snubs", "moods", "lbx"]) {
    if (Object.hasOwn(from[field], id)) target[field][id] = structuredClone(from[field][id]);
    else delete target[field][id];
  }
}
