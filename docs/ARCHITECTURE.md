# How Kuvert is built

Kuvert was rebuilt from the ground up: every feature of the original (listed in
[FEATURES.md](FEATURES.md)), the same saves, codes and backup files, and a new interface. It lives at
the site root. The original, Kuvert Classic, has retired: `/classic/` forwards to the root, and the
progress Classic saved in a browser opens in Kuvert as it is.

The next Kuvert is being built beside this one, in `next/`, and is previewed at `/next/` (the address
the rebuild first lived at). It is a whole copy of the project with tests, tools and notes of its own
([next/docs/ARCHITECTURE.md](../next/docs/ARCHITECTURE.md)); the two share the progress saved in a
browser, and each keeps its own offline cache. `npm run next:check` runs its checks.

## What's new on the surface

- **Tonight.** A wax-sealed envelope and a four-tube Nixie year dial. Opening it cracks the seal,
  rolls the tubes to the film's year, folds back the flap and lifts the ticket out. Tap to skip ahead.
  *Draw again* dips the ticket back into the pocket and re-rolls the dial.
- **The dala horse** gets painted as the watchthrough goes on, from bare wood through a red coat,
  harness, saddle and saddle flowers to gold details. It still sleeps after midnight, nods, hops and
  runs off.
- **Stats** opens with an LED board: one bulb per film, oldest first. It sweeps on entry and spells
  your count in a 5×7 font when tapped.
- **Kurbits** flowers (Dalarna folk painting) along the margins of wide screens, painted in from
  the bottom as films get watched, beside rails with your latest stubs and each decade's progress.
- **The station**, Kuvert C, draws on a split-flap departure board and prints the ticket. Its
  *Ankomster* board lists the films watched lately, newest first, with their stars on the flaps.
  Galan's station is Union Station, Los Angeles (Art Deco, 12-hour announcer, NBC chimes) and SEAGAL's
  is Dark Territory, a rail depot (Zulu time, a phosphor terminal for a board, a radio dispatcher).
  One engine runs all three; `js/station/stations.js` holds what makes each one itself.
- **Svenska.** Settings → Language turns the whole app Swedish: every page, dialog, message, date and
  number, the station's boards and the announcer's voice.
- **SEAGAL** mode is still behind "for the brave." in About, with its terminal skin, case files,
  clearance screen and the two tries it takes to stand down.

## How it's built

No build step and no dependencies at runtime: plain ES modules and CSS served as they are.

```
index.html        the page: every screen's markup, the icon sprite and a strict CSP
css/              tokens → base → components → tonight → pages → station → seagal, as @layer
js/compat/        the save formats, frozen: the same as Kuvert Classic's, byte for byte
js/data/          the film table (films.js: every film once), the lists that pick from it (the built-in
                  list in catalogue.js, the ballots, the envelopes), awards, and imported lists
js/state/         one Store (an EventTarget) and pure rules: draw, stats, dates, merge
js/storage/       backup files (File System Access or download) and GitHub Gist sync
js/tmdb/          posters, runtimes and streaming from TMDB (optional)
js/views/         Tonight (stage, nixie, evening), the station, Library, Stats, Settings, rails
js/station/       the station's timetable, split-flap board, sounds, and the three stations' profiles
js/i18n/          Swedish mode: t() and the Swedish dictionary (sv.js), keyed by the English text
js/ui/            DOM helpers, toast, dialogs, stars, sounds, the horse and what it wears
js/share/         ticket, ranking and film-year images, drawn on a canvas in the app's own look
js/fun/           SEAGAL
sw.js             offline: precaches every file under a version stamped from their contents
js/update.js      restarts a page whose scripts couldn't run it, once the new version has taken over
404.html          the page for addresses that don't exist (GitHub Pages serves it at any depth)
classic/          an old address: it forwards to the root and removes its old worker
next/             the next Kuvert, previewed at /next/ until it takes this one's place
tests/classic/    Kuvert Classic itself, kept for the tests only (never published: see _config.yml)
```

- **One state object.** Every change goes through `Store`, which saves, emits `change`, and hands
  back an undo snapshot. Views re-render from it on the next frame.
- **Security.** The CSP allows only this site's own scripts, styles and fonts, and enforces Trusted
  Types: nothing in the app assigns HTML strings (the DOM is built with `h()` and `s()`), and the one
  policy the CSP names only lets `sw.js` through, for the service worker.
- **Two languages.** English is the source: code passes its words through `t()`, and
  `translatePage()` swaps the page's text and labels once at start. Switching language reloads the
  page. `tests/unit/i18n.test.mjs` fails when any string in the page or code lacks a Swedish entry
  (`node tools/i18n-keys.mjs` lists them). SEAGAL stays in English. Film titles come from `js/i18n/titles-sv.js` (each film's Swedish label on
  Wikidata, checked against its Swedish Wikipedia article): the catalog gives its own copy of each film the Swedish title and keeps the original as `orig`,
  which TMDB, Letterboxd, invitations and clubs use, and which the main title spots show beneath.
- **Modern CSS**, used where it earns its place: cascade layers, `@property` for animatable custom
  properties, `color-mix()` palettes, container queries on the ticket, `:has()`, `@starting-style`
  for dialogs and toasts, `interpolate-size` for disclosures, scroll-driven animation on the app bar,
  view transitions between pages, and `linear()` springs.
- **Fonts** are self-hosted (Playfair Display, Familjen Grotesk, Courier Prime and Michroma, all under
  the OFL), so the page makes no requests to other sites unless you connect TMDB or sync. Kuvert was
  drawn around Cormorant Garamond, Geist and Geist Mono; `css/fonts.css` scales Playfair Display and
  Familjen Grotesk (`size-adjust`) so their capitals stand as tall as those faces' did, which keeps
  every size and fitting rule in the stylesheets true. Courier Prime is as wide as Geist Mono was.

## The compatibility contract

Kuvert Classic's formats are the contract, and `js/compat/` is the only code that touches them:

- Browser saves under the same keys (`kuvert:v4`, `kuvert:list:<id>`, older `envelope:v1` migrated).
- Codes: `KU7.` + base64url JSON + FNV-1a checksum; KU4–KU7 and the original base-36 codes still read.
- Backup files `kuvert-progress.json`, versions 1–7, and the Gist sync file.

The rebuild still writes version 7. Its one addition is an optional `stamps` field (when each film
last changed), which lets sync merge film by film, so un-marking a film on one device sticks. Kuvert
Classic ignored the field; a save without it falls back to Classic's merge.

## Keeping progress safe

Progress lives in one browser, which can lose it. So Kuvert asks the browser to keep its data,
offers a one-tap copy (the share sheet on phones, a kept-up-to-date file where the browser allows it,
a download elsewhere), and reminds you on Tonight when there's no recent copy. A save that can't be
read is kept aside under `kuvert:unreadable:<key>` and never written over: no saves, file writes or
sync until you restore something or choose to start fresh. Keys that only this app writes
(`kuvert:safekeeping`, `kuvert:unreadable:*`, `kuvert:station:*`, …) are listed in `js/compat/keys.js`;
Kuvert Classic never read them.

## Checks

```
npm ci
npm test            # unit: formats against fixtures recorded from Kuvert Classic, state, sync
npm run test:e2e    # browser: the evening end to end, Classic's saves and codes, offline, moves,
                    # and accessibility (axe-core, WCAG 2.2 AA, every page and dialog)
npm run check       # all of the above, plus the service worker stamp
npm run serve       # http://127.0.0.1:8123/
npm run pictures    # retakes the README's pictures (docs/pictures/), with stand-in posters
```

Much of Kuvert goes by the calendar: an evening lasts until four, a week starts on Monday, an envelope
has its season, the horse its days, and the list's posters their six months. A browser test that is
about a day sets its own clock, and one about posters starts from fresh ones (`withFreshPosters`), so
none of them fails for the day it happens to run on. To see that for yourself, run them all as if on
another day (`tests/e2e/day.mjs`):

```
KUVERT_TEST_NOW=2027-06-25T18:00:00 npm run test:e2e    # Midsummer Eve, with the posters long expired
```

`tests/fixtures/golden.json` was recorded by driving Kuvert Classic (`tests/classic/`) in a browser
(`npm run golden`). The unit tests hold Kuvert to it byte for byte. The browser tests put Classic back
at `/classic/` on their own server, to check Kuvert still reads what it wrote.

The site's own address appears in a few places: the link-preview tags and canonical link in
`index.html`. The 404 page works it out for itself. Change them if the site moves.

After changing any file of the app, run `npm run stamp` so browsers pick up the new version. CI fails
when the stamp is stale. The stamp also writes the page's preload list (every module `js/main.js`
starts with), so a first visit fetches them together.

A slow first visit. On a slow phone (measured as Lighthouse does: 1.6 Mbit/s, 150 ms, a processor four
times slower) the page is painted about a second and a half in, and the app answers at about five and a
half, once some 600 KB of scripts, styles and type are down. No single file is slow; the wait is the
size of the whole, and the preload list already fetches it all at once. Two things make the wait kinder
(`js/boot.js`, a classic script that runs before the first paint, and `tests/e2e/start.test.mjs`):

- What is painted is where it will stay. The returning visitor's smaller masthead is set before the
  first paint, and the horse, the year dial's tubes, the default filter chip and the count's line have
  their room from the start.
- A tap on the envelope's button before the app is up is kept: the button stays pressed, and the
  envelope opens as soon as the app has started.

Loading each page's code when the page is first opened (the station, Envelopes, Stats, Settings: some
150 KB of the 600) would take most of a second off that wait, at the cost of a start-up that is no longer
one list of modules. Not done.

How a release reaches a device: the worker serves the page and its scripts from one version, so a
visit opens on the version the device has. The new one is fetched in the background and takes over
when it is complete. A page nobody has touched then restarts on it; a page in use says "A new version
of Kuvert is ready" with Reload (`js/main.js`). Workers from before this fetched the page fresh and
took scripts from their cache, which could pair a new page with old scripts: `js/update.js`, a file
no older cache holds, restarts such a page once the new version is in. `tests/e2e/offline.test.mjs`
plays all three as real releases.

## Films, lists and awards

`js/data/films.js` is the film table: every film Kuvert ships, once, with its title, year, series,
Wikidata item, TMDB entry and source-linked facts. Lists don't repeat any of that. The built-in list
(`catalogue.js`) is rows of id, shelf and ceremony; a ballot (`ceremonies.js`) is one line with its
films' ids, winner first; an envelope (`curated.js`) picks ids and keeps its own notes; an award list
(`award-lists.js`, with its winners in a file of their own such as `bafta.js`) is rows of ceremony and
winner. `basics.js` turns a table row into the record the ticket and the filters read.
`tools/catalogue-check.mjs` checks all of them against the table, and `tools/film-facts.mjs` prints the
line for a new film.

Because every list names a film by the same id, a film watched in one list is watched in each list
that has it (`js/state/shared.js`). Every list still keeps its own save, so backups, codes and sync
stay per list: the film comes along when the other list opens, and until then the Envelopes page
counts it already. A film un-marked or set aside in a list stays as that list left it.

`js/data/awards.js` says what an award calls its prize, its ceremony and its trophy. A list follows an
award by naming it; the built-in list and Galan follow the Oscars, the British Academy's winners follow
theirs, and a list that follows none gets plain words. The catalog hands the views `award` and `prize`,
so no view names an award itself. A new award list is three things: its winners as rows, its words in
`awards.js`, and an entry in `award-lists.js`; the Envelopes page gives it a card.

A list Kuvert ships can change after someone has installed it: an envelope swaps a film, an award list
gains a winner, Galan gains a ceremony. The installed copy is rebuilt when Kuvert starts
(`upgradeCurated` in `js/views/journeys.js`, `installGalaList`). A list's catalogue name counts its
films, and a save is read only by the list it names, so a rebuilt list remembers the names it had
(`supersede` in `js/data/lists.js`) and its save takes the new one (`renameSave`): progress, and
backups made before the change, stay readable.

The premise lines (`js/data/premises-en.js`, `premises-sv.js`) are one line per film on what it is
about, keyed by the same ids. They are the one piece of film data that is not loaded at start-up:
`js/i18n/premises.js` fetches the file for the page's language when the page has settled, or when the
first ticket asks, and the ticket shows the line when it arrives (`paintPremise` in
`js/views/stage.js`). The service worker caches both files like everything else, so they work offline.

Swedish titles (`js/i18n/titles-sv.js`) and posters (`js/data/posters.js`, written by
`tools/posters.mjs`) are keyed by the same ids, so they too reach every list with the film.

## Kuvert 5 additions

`js/data/curated.js`, `ceremonies.js` and `basics.js` supply editorial collections, every Best Picture ballot and sourced offline facts (runtimes and mood suggestions for every film, so the time and mood filters work without TMDB). `js/views/journeys.js`, `js/journeys/` and `js/views/club.js` add the Envelopes page, sealed invitation links, QR codes, the cinema passport and film clubs. `js/fun/gala.js` is Galan, an extra mode like SEAGAL: a list made from all 98 ballots (621 films, no honorable mentions). `js/storage/library-backup.js` defines a separate validated whole-library format without changing legacy version 7. `server/` is an optional Node service (built-ins only) for private clubs and an operator-configured movie-data proxy. It serves the same files GitHub Pages publishes and needs one persistent writer; it can be left out for static hosting. See [HOSTING.md](HOSTING.md).
