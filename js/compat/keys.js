// Every name Kuvert has ever written outside its own memory. The original app and this one share them,
// so both can run on the same site and read each other's saves. Never rename one.

export const KEYS = Object.freeze({
  builtin: "kuvert:v4", // progress, settings and caches for the built-in list
  list: (id) => "kuvert:list:" + id, // the same for an imported list
  oldBuiltin: "envelope:v1", // the first app's browser save; read once and moved to kuvert:v4
  tmdb: "envelope:tmdb", // TMDB credential. Never goes into backups, codes or the gist
  lists: "kuvert:lists", // imported list definitions
  activeList: "kuvert:activeList", // "builtin" or an imported list's id
  sync: "kuvert:sync", // { token, gistId, last: { [file]: { at, signature, remote } } }
  sounds: "kuvert:sounds", // "on" | "off"
  reveal: "kuvert:reveal", // the speed of the envelope on this device
  illustrated: "kuvert:illustrated", // use the illustrated edition on tickets and in the album
  album: (listId) => "kuvert:album:" + listId, // device-only cover inscription, bookmark and layout
  horsePaint: (listId) => "kuvert:horse-paint:" + listId, // colour only, never a watch count or a preview
  filterPresets: (listId) => "kuvert:filter-presets:" + listId,
  welcomed: "kuvert:welcomed", // "1" once the welcome card is dismissed
  mode: "kuvert:mode", // "seagal" while SEAGAL mode is on, "giga" while GIGA is
  giga: (k) => "kuvert:giga:" + k, // GIGA's own record (rerolls refused)
  seagal: (k) => "kuvert:seagal:" + k, // SEAGAL's own records (cowardice, marks, hardToKill)
  probe: "kuvert:probe", // written and removed to test that storage works
  // Only this app writes these; the original app never reads them.
  safekeeping: "kuvert:safekeeping", // { count, snoozed }: films at your last copy, reminder snoozed until
  unreadable: (key) => "kuvert:unreadable:" + key, // a save that couldn't be read, kept exactly as it was
  group: (listId) => "kuvert:group:" + listId, // group night: { on, people: [{ name, seen, added }] }
  station: (k) => "kuvert:station:" + k, // device-only sound, voice, lighting, season, motion and board preferences
  lang: "kuvert:lang", // "sv" for Swedish; English otherwise
  installHint: "kuvert:installHint", // "1" once the Home Screen hint on Tonight is put away
  diary: (listId) => "kuvert:diary:" + listId, // the diary of a list (js/state/diary.js): { v: 1, entries: [...] }
  device: "kuvert:device", // this browser's own short name, which signs its entries in every diary
  evening: (listId) => "kuvert:evening:" + listId, // tonight's plan (js/state/showtime.js): { film, starts, began, paused, … }
  touch: "kuvert:touch", // "off" once the small buzzes are turned off (js/ui/sounds.js)
  rematch: (listId) => "kuvert:rematch:" + listId, // the rematch under way (js/state/rematch.js): { winner, rival, drawn }
  postFrom: "kuvert:post:from", // the name you last signed an envelope by post with (js/views/post.js)
  // sessionStorage
  clearance: "kuvert:clearance", // show the SEAGAL boot screen once
  pendingRestore: "kuvert:pendingRestore", // a backup to preview after switching lists
});

// IndexedDB: the file handle behind "Back up progress", so the app can keep that file up to date.
export const IDB = Object.freeze({ name: "kuvert", version: 1, store: "handles", key: "handle" });

// GitHub Gist sync: one secret gist, marked by a note file, with one progress file per list.
export const GIST = Object.freeze({
  note: "kuvert-sync.txt",
  noteText: "Progress for Kuvert, kept in step between your devices. Managed by the app.",
  description: "Kuvert sync",
  file: (listId) => "kuvert-" + listId + ".json",
});

export const BACKUP_FILE = "kuvert-progress.json";
