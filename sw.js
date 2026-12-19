// Kuvert's service worker: the whole app works offline after the first visit.
//
// Every file is precached under one version. tools/stamp.mjs writes VERSION and FILES from the
// files' contents, so any change to the app changes this file, and browsers pick up the update.
// The page and its scripts and styles always come from that one version: a release never pairs a
// new page with old scripts. The new version is fetched in the background and takes over once it
// is complete; the page then reloads itself or offers to (js/main.js, js/update.js). The file is
// small on purpose: no libraries, and nothing but the app and its posters is ever cached.

// <stamp> written by tools/stamp.mjs (npm run stamp); do not edit by hand.
const VERSION = "913332670840";
const FILES = [
  "./",
  "./manifest.webmanifest",
  "./css/404.css",
  "./css/academy.css",
  "./css/acts.css",
  "./css/after.css",
  "./css/album.css",
  "./css/base.css",
  "./css/biljetten.css",
  "./css/central.css",
  "./css/closing-album.css",
  "./css/closing-stamp.css",
  "./css/closing.css",
  "./css/collection.css",
  "./css/components.css",
  "./css/diary.css",
  "./css/doors.css",
  "./css/envelopes.css",
  "./css/evening-post.css",
  "./css/film-edition.css",
  "./css/film-journal.css",
  "./css/film-year.css",
  "./css/filters.css",
  "./css/fonts.css",
  "./css/foyer-programme.css",
  "./css/foyer.css",
  "./css/giga.css",
  "./css/hall.css",
  "./css/handwriting.css",
  "./css/horses.css",
  "./css/journeys.css",
  "./css/library.css",
  "./css/linjekarta.css",
  "./css/pages.css",
  "./css/paper.css",
  "./css/seagal.css",
  "./css/settings.css",
  "./css/station.css",
  "./css/stationery.css",
  "./css/stats.css",
  "./css/tokens.css",
  "./css/tonight.css",
  "./css/wide.css",
  "./css/workshop.css",
  "./js/boot.js",
  "./js/club/client.js",
  "./js/club/service.js",
  "./js/compat/codes.js",
  "./js/compat/keys.js",
  "./js/compat/legacy-code.js",
  "./js/compat/legacy-ids.js",
  "./js/compat/serialize.js",
  "./js/compat/validate.js",
  "./js/data/award-lists.js",
  "./js/data/awards.js",
  "./js/data/bafta.js",
  "./js/data/basics.js",
  "./js/data/catalogue.js",
  "./js/data/ceremonies.js",
  "./js/data/curated.js",
  "./js/data/films.js",
  "./js/data/lists.js",
  "./js/data/posters.js",
  "./js/data/premises-en.js",
  "./js/data/premises-sv.js",
  "./js/foyer/calendar.js",
  "./js/foyer/hall.js",
  "./js/foyer/programme.js",
  "./js/fun/gala.js",
  "./js/fun/giga.js",
  "./js/fun/seagal.js",
  "./js/i18n/index.js",
  "./js/i18n/journeys.js",
  "./js/i18n/premises.js",
  "./js/i18n/sv-more.js",
  "./js/i18n/sv.js",
  "./js/i18n/titles-sv.js",
  "./js/i18n/titles.js",
  "./js/import/importers.js",
  "./js/journeys/invitations.js",
  "./js/journeys/passport.js",
  "./js/journeys/post.js",
  "./js/journeys/qr-later.js",
  "./js/journeys/qr.js",
  "./js/journeys/upgrade.js",
  "./js/lazy.js",
  "./js/main.js",
  "./js/print/artisan.js",
  "./js/print/code.js",
  "./js/print/destinations.js",
  "./js/print/editions/architecture.js",
  "./js/print/editions/classics.js",
  "./js/print/editions/early.js",
  "./js/print/editions/envelopes.js",
  "./js/print/editions/landscapes.js",
  "./js/print/editions/marquee.js",
  "./js/print/editions/midcentury.js",
  "./js/print/editions/modern.js",
  "./js/print/editions/nominees.js",
  "./js/print/editions/press.js",
  "./js/print/editions/recent.js",
  "./js/print/editions/selections.js",
  "./js/print/editions/symbols.js",
  "./js/print/film-year-pdf.js",
  "./js/print/horse-portrait.js",
  "./js/print/illustrated.js",
  "./js/print/pages-pdf.js",
  "./js/print/paper.js",
  "./js/print/pictures.js",
  "./js/print/printer.js",
  "./js/print/shapes.js",
  "./js/print/sheets.js",
  "./js/print/shop.js",
  "./js/share/images.js",
  "./js/state/academy.js",
  "./js/state/album.js",
  "./js/state/calendar.js",
  "./js/state/catalog.js",
  "./js/state/dates.js",
  "./js/state/diary-words.js",
  "./js/state/diary.js",
  "./js/state/draw.js",
  "./js/state/facts.js",
  "./js/state/film-year.js",
  "./js/state/filters.js",
  "./js/state/group.js",
  "./js/state/horse-paints.js",
  "./js/state/horses.js",
  "./js/state/letters.js",
  "./js/state/linemap.js",
  "./js/state/memory.js",
  "./js/state/merge.js",
  "./js/state/rematch.js",
  "./js/state/shared.js",
  "./js/state/showtime.js",
  "./js/state/stats.js",
  "./js/state/store.js",
  "./js/state/year.js",
  "./js/station/audio.js",
  "./js/station/bigscreen.js",
  "./js/station/biljetten.js",
  "./js/station/central.js",
  "./js/station/destinations.js",
  "./js/station/environment.js",
  "./js/station/flaps.js",
  "./js/station/hall.js",
  "./js/station/linjekarta.js",
  "./js/station/stations.js",
  "./js/station/timetable.js",
  "./js/storage/files.js",
  "./js/storage/library-backup.js",
  "./js/storage/safekeeping.js",
  "./js/storage/sync.js",
  "./js/tmdb/client.js",
  "./js/ui/costumes.js",
  "./js/ui/dialogs.js",
  "./js/ui/dom.js",
  "./js/ui/engraving.js",
  "./js/ui/envelopes.js",
  "./js/ui/horse.js",
  "./js/ui/install.js",
  "./js/ui/light.js",
  "./js/ui/marks.js",
  "./js/ui/outfits.js",
  "./js/ui/postage.js",
  "./js/ui/sounds.js",
  "./js/ui/stars.js",
  "./js/ui/toast.js",
  "./js/ui/workshop.js",
  "./js/update.js",
  "./js/vendor/QRCODE-LICENSE.txt",
  "./js/vendor/qrcode.js",
  "./js/views/academy.js",
  "./js/views/acts.js",
  "./js/views/album-art.js",
  "./js/views/album-dialogs.js",
  "./js/views/album-sheet.js",
  "./js/views/album.js",
  "./js/views/ballot.js",
  "./js/views/closing-album.js",
  "./js/views/closing-stamp.js",
  "./js/views/closing.js",
  "./js/views/club.js",
  "./js/views/collection.js",
  "./js/views/context.js",
  "./js/views/diary.js",
  "./js/views/dock.js",
  "./js/views/evening.js",
  "./js/views/film-edition.js",
  "./js/views/film-journal.js",
  "./js/views/film-overview.js",
  "./js/views/film-year-art.js",
  "./js/views/film-year-download.js",
  "./js/views/film-year-ui.js",
  "./js/views/film-year.js",
  "./js/views/filters.js",
  "./js/views/foyer.js",
  "./js/views/group.js",
  "./js/views/horse-cabinet.js",
  "./js/views/horses.js",
  "./js/views/journeys.js",
  "./js/views/letters.js",
  "./js/views/library.js",
  "./js/views/linemap.js",
  "./js/views/nixie.js",
  "./js/views/paper.js",
  "./js/views/post.js",
  "./js/views/print-viewer.js",
  "./js/views/rails.js",
  "./js/views/rematch.js",
  "./js/views/settings.js",
  "./js/views/slips.js",
  "./js/views/stage.js",
  "./js/views/station.js",
  "./js/views/stats.js",
  "./js/views/ticket-art.js",
  "./assets/academy/seal.svg",
  "./assets/academy/stage.svg",
  "./assets/closing-curtain.svg",
  "./assets/closing-envelope.svg",
  "./assets/closing-seats.svg",
  "./assets/crowns.svg",
  "./assets/film-year-icons.svg",
  "./assets/film-year.svg",
  "./assets/fonts/anton-400-latin.woff2",
  "./assets/fonts/caveat-latin-500-normal.woff2",
  "./assets/fonts/caveat-latin-ext-500-normal.woff2",
  "./assets/fonts/courier-prime-400-latin-ext.woff2",
  "./assets/fonts/courier-prime-400-latin.woff2",
  "./assets/fonts/courier-prime-700-latin-ext.woff2",
  "./assets/fonts/courier-prime-700-latin.woff2",
  "./assets/fonts/familjen-400-700-latin-ext.woff2",
  "./assets/fonts/familjen-400-700-latin.woff2",
  "./assets/fonts/geist-arrows.woff2",
  "./assets/fonts/michroma-400-latin-ext.woff2",
  "./assets/fonts/michroma-400-latin.woff2",
  "./assets/fonts/noto-symbols-2-marks.woff2",
  "./assets/fonts/playfair-400-900-italic-latin-ext.woff2",
  "./assets/fonts/playfair-400-900-italic-latin.woff2",
  "./assets/fonts/playfair-400-900-latin-ext.woff2",
  "./assets/fonts/playfair-400-900-latin.woff2",
  "./assets/foyer/box-office.svg",
  "./assets/foyer/directory.svg",
  "./assets/foyer/hall.svg",
  "./assets/foyer/occasions.svg",
  "./assets/paper.webp",
  "./assets/post/christmas.svg",
  "./assets/post/hitchcock.svg",
  "./assets/post/noir.svg",
  "./assets/post/silent.svg",
  "./assets/post/winter.svg",
  "./assets/station/canopy.svg",
  "./assets/station/clock.svg",
  "./assets/station/platform.svg",
  "./assets/tmdb.svg",
  "./assets/workshop/bench.svg",
  "./favicon.svg",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
];
// </stamp>

// This Kuvert took the place of the one before it at this address, after a time as a preview at ./next/:
// the same site all along, and so the same cache storage. Each has kept a family of caches of its own:
//   kv2-<version>     this Kuvert
//   kvapp-<version>   the Kuvert before it at this address
//   kvpre-<version>   this Kuvert while it was the preview at ./next/
// The posters are the same pictures for all of them, and stay in the cache they have always been in.
const BASE = new URL("./", self.registration.scope).pathname;
const FAMILY = "kv2-";
const CACHE = FAMILY + VERSION;
const POSTERS = "kvapp-posters-2"; // -2: addresses carry ?cors=1, so the old entries were never used again
const POSTER_LIMIT = 600;
// What goes when this version takes over, besides the versions before it: the caches of the Kuvert it
// replaced (kvapp-, but not the posters), of the preview (kvpre-) and of older layouts (Kuvert Classic's,
// and the first rebuild's from when that lived in ./next/). None of these names starts with "kuvert-"
// alone: Kuvert Classic's worker cleared every cache with that prefix.
const RETIRED = (k) => /^kuvert-[0-9a-f]{10}$/.test(k) || k.startsWith("kuvert-classic-") || k.startsWith("kvnext-") || k.startsWith("kvpre-") || (k.startsWith("kvapp-") && k !== POSTERS);
// ./classic/ and ./next/ are addresses of their own: each a page that forwards here, with a worker that
// removes itself.
const ELSEWHERE = [BASE + "classic/", BASE + "next/"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const gone = (await caches.keys()).filter((k) => RETIRED(k) || (k.startsWith(FAMILY) && k !== CACHE));
      await Promise.all(gone.map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

// A version that has everything takes over at once (install, above). A browser can leave it waiting all the
// same, when the version before it was answering a request at that very moment, and then it waits for as
// long as a page stays open. The page asks again (js/main.js), and that second asking is heard.
self.addEventListener("message", (e) => {
  if (e.data === "take over") self.skipWaiting();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.startsWith(BASE + "api/") || url.pathname.startsWith("/api/")) return;

  if (url.origin === location.origin) {
    if (ELSEWHERE.some((p) => url.pathname.startsWith(p))) return;
    if (req.mode === "navigate") e.respondWith(page(req, url));
    else e.respondWith(own(req).then((hit) => hit || fetch(req)));
    return;
  }
  // Posters and stills from TMDB: kept once seen, so the poster wall survives offline.
  if (url.hostname === "image.tmdb.org") e.respondWith(poster(req));
  // Everything else (the TMDB API, GitHub sync) always goes to the network.
});

// This version's copy of a file, whatever its query string.
const own = (req) =>
  caches
    .open(CACHE)
    .then((c) => c.match(req, { ignoreSearch: true }))
    .catch(() => undefined);
const SHELL = new URL("./", self.registration.scope).href;

// The app's page comes from this version's cache, like its scripts. Any other page (the site's 404
// page) is fetched fresh and kept under its own address; offline, the stored copy or the app's page.
async function page(req, url) {
  const key = url.origin + url.pathname;
  const app = key === SHELL || key === SHELL + "index.html";
  const shell = app ? await own(SHELL) : null;
  if (shell) return shell;
  try {
    const res = await fetch(req);
    if (res.ok && !app) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(key, copy));
    }
    return res;
  } catch (err) {
    const hit = (await own(key)) || (await own(SHELL));
    if (hit) return hit;
    throw err;
  }
}

// Poster sizes only: backdrops and full-size lightbox images are large and fetched fresh each time.
const KEEP = /\/t\/p\/w(92|154|185|342|500)\//;
async function poster(req) {
  const keep = KEEP.test(new URL(req.url).pathname);
  let cache = null;
  try {
    cache = keep ? await caches.open(POSTERS) : null;
    const hit = await cache?.match(req);
    if (hit) return hit;
  } catch {}
  const res = await fetch(req);
  // Stored in the background, and a full or unavailable cache never costs the image itself.
  // CORS responses only: opaque ones can't be checked and cost browsers megabytes of quota each.
  if (res.ok && cache)
    cache
      .put(req, res.clone())
      .then(() => trim(cache))
      .catch(() => {});
  return res;
}

// Oldest first, once the cache passes its limit.
async function trim(cache) {
  const keys = await cache.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - POSTER_LIMIT))) await cache.delete(k);
}
