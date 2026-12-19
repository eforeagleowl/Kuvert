# How Kuvert 2.0 is built

Kuvert 2.0 is the Kuvert at the site's root. It was built in `next/`, beside the Kuvert it replaced, and
published as a preview at `/Kuvert/next/` so it could be used for real first; then its files took the
root's places ([the move](#the-move-from-next), below). What it does is listed in
[FEATURES.md](FEATURES.md).

It reads and writes the saves of the Kuvert before it, in the same browser storage, so the move took
nothing from anyone: a film watched before is watched now. What only 2.0 knows (the diary, an evening's
plan, a rematch under way, letters to yourself) is kept under names of its own, which nothing older
reads or writes.

What stays, in 2.0 as before: no accounts, no tracking, nothing to install, every save ever written
still opens, and the draw is truly random.

## What 2.0 adds

Fifteen things, each a part of the app that can be read on its own:

| | What | Where |
|---|---|---|
| 1 | **The diary.** Everything that happens is written down as it happens. Any turn can be stepped back, however long ago, and any evening looked back on. | `js/state/diary.js`, `js/state/diary-words.js`, `js/views/diary.js` |
| 2 | **One print shop.** Every paper object (a ticket, a postmark, the stars, the horse) is drawn once, as plain data, and printed three ways: on the page, in a picture, on paper. | `js/print/` |
| 3 | **Only the page you're on.** Tonight starts alone; every other page, dialog and picture is fetched when first asked for. | `js/lazy.js`, `js/main.js` |
| 5 | **The evening in three acts.** A start time on the ticket and a calendar entry; lights down, with a real intermission; lights up, the stub and one line to remember the film by. | `js/state/showtime.js`, `js/views/acts.js` |
| 6 | **Your Academy.** A year whose films you have all seen is yours to decide. | `js/state/academy.js`, `js/views/academy.js` |
| 7 | **The rematch.** A winner drawn with a film it beat: watch both, then vote. | `js/state/rematch.js`, `js/views/rematch.js` |
| 8 | **The line map.** The list as a transit map: decades are lines, films are stations, directors run across. | `js/state/linemap.js`, `js/views/linemap.js` |
| 10 | **The station as the big screen.** The departure board put up for the room, with tonight's film and the time it starts. | `js/station/bigscreen.js` |
| 11 | **Letters to yourself.** Sealed until the hundredth film, the last one, or a year from today. | `js/state/letters.js`, `js/views/letters.js` |
| 12 | **Envelopes by post.** Up to five films for a friend, sealed in a link. | `js/journeys/post.js`, `js/views/post.js` |
| 13 | **Dalahästar.** Workshop previews, per-list colours, earned cabinet shelves, portraits and certificates. | `js/state/horses.js`, `js/state/horse-paints.js`, `js/views/horses.js`, `js/views/horse-cabinet.js`, `js/print/artisan.js`, `js/print/horse-portrait.js` |
| 14 | **The year as a book.** A year of film nights, printed. | `js/print/sheets.js`, `js/views/paper.js` |
| 15 | **Kuvert on paper.** Tickets to cut out, with a code that marks the film watched; a horse to fold. | `js/print/sheets.js`, `js/print/code.js`, `js/views/paper.js` |
| 16 | **The horse notices the film.** A cowboy hat for a western; for a horror film it hides. | `js/ui/costumes.js`, `js/ui/horse.js` |
| 17 | **Sound and touch.** A small buzz as the seal breaks and the stamp lands. | `js/ui/sounds.js` |

(The numbers are those of the plan the work followed. Two are missing because they need the film club's
server, which is not running yet: syncing two devices by scanning a code, and a live room for a group.)

## How it's built

No build step and no dependencies at runtime: plain ES modules and CSS served as they are.

```
index.html        the page: every screen's markup, the icon sprite and a strict CSP
css/              tokens → base → components → tonight → pages → station → skin, as @layer;
                  a page's own sheet is linked from the start and turned on when the page first opens
js/boot.js        before the first paint: the skin, the language, the page the address asks for
js/main.js        the app: what starts with Tonight, and the parts that arrive later
js/lazy.js        a stand-in for something that loads later, and a stylesheet turned on later
js/compat/        the save formats, frozen, and every name Kuvert writes outside its own memory
js/data/          the film table, the lists that pick from it, awards, and imported lists
js/state/         one Store and pure rules: draw, stats, dates, merge; the diary; and the rules of
                  each new thing (showtime, rematch, academy, linemap, horses, letters)
js/print/         the print shop: drawings as data, an SVG press and a canvas press, the paper objects
js/storage/       backup files and GitHub Gist sync; both carry the diary
js/tmdb/          posters, running times and streaming from TMDB (optional)
js/views/         one file a page or a part of one
js/station/       the station: timetable, split-flap board, sounds, the three stations, the big screen
js/journeys/      envelopes: invitations, envelopes by post, the passport, codes to scan
js/i18n/          Swedish: t() and the dictionary, keyed by the English text
js/ui/            DOM helpers, toast, dialogs, stars, sounds and touch, the horse and what it wears
js/share/         pictures for the group chat, drawn by the print shop
js/fun/           SEAGAL and Galan
sw.js             offline: precaches every file under a version stamped from their contents
```

- **One state object.** Every change to progress goes through `Store`, which saves, emits `change`, and
  hands back an undo snapshot. Views re-render from it on the next frame.
- **Rules apart from pages.** Each new thing has its rules in `js/state/` as plain functions with unit
  tests (when a letter may open, which years are yours to decide, where a station stands on the map)
  and its page in `js/views/`.
- **Security.** The CSP allows only this site's own scripts, styles and fonts, and enforces Trusted
  Types: nothing assigns HTML strings (the DOM is built with `h()` and `s()`), and the one policy the
  CSP names only lets `sw.js` through.
- **Two languages.** English is the source: code passes its words through `t()`, and
  `tests/unit/i18n.test.mjs` fails when any string in the page or the code lacks a Swedish entry.
- **Accessibility.** axe-core (WCAG 2.2 AA) runs over every page and dialog in English, Swedish, SEAGAL
  and Galan, on a phone and a desktop (`tests/e2e/a11y.test.mjs`). What is drawn rather than written
  (the line map) has everything it does available beside it as ordinary buttons and lists.

### Tonight, sealed and open

Tonight has two states, and one attribute says which: `data-ticket` on the root element, set by the stage
(`js/views/stage.js`, `setOpen`) while a ticket is out. The styles do the rest. Sealed, the masthead
carries the name, the horse and the year dial, and the dial counts the films left
(`js/views/nixie.js`). With a ticket out the masthead is taken out of the flow and fades, the bar shows
the name, the horse is moved into the bar (`js/ui/horse.js`, `seat`: the same element, so what it wears
and says goes with it), and the dial sits in a window of the envelope's strip. The opening is one
change of layout with the old places animated to the new (the envelope, the ticket and the dial in the
stage; the horse by itself), so nothing is ever laid out halfway.

- **One main button.** The ticket's buttons are three groups in the order of the evening. Which of the
  two main ones is the dark one is decided in one place (`stage.paintMain`), from whether Lights down is
  there and whether the acts say the film has begun (`js/views/acts.js`). The evening's controls are in
  the page from the start; their taps are handed to the acts, which arrive a moment later (`later()`).
- **The dock** (`js/views/dock.js`): on a phone, the main button of the moment above the tab bar while
  the ticket's own is out of sight. It is a second way to press the same button, nothing more. The stage
  tells it the moment a ticket starts to move or turns into its stub (`busy`, `setMode`), so it is never
  left standing over a ticket that is leaving. The page's scroll padding grows by its height while it is
  out (`css/pages.css`), so a focused control is never behind it.
- **Notes** (`js/views/slips.js`): everything Kuvert has to say under the envelope is a slip in one
  container, in the order it matters. Each note's owner still only hides or shows it; the slips module
  runs last in a render and lets one be out at a time.
- **The desk** (`css/wide.css`): from 1200px the poster hangs beside the ticket and the stage steps aside
  for it (one custom property, `--aside`); from 1460px the rails stand beside the sealed envelope.

### Only the page you're on

`js/main.js` starts Tonight and nothing else. Every other part is a stand-in (`later()` in `js/lazy.js`)
whose methods can be called at once and are carried out when the real thing has arrived:

```js
part("stats", async () => (await app.library.ready(), new (await import("./views/stats.js")).Stats(app)), ["render", "enter"], ["css-stats"]);
```

The router (`NEEDS` in `js/main.js`) knows which parts a page can't be shown without, and waits for
them; a page that can't be fetched says so and leaves you where you were. A page's stylesheet is linked
from the start with `media="not all"`, so the browser fetches it when it has nothing better to do and
every sheet keeps its place in the cascade; `sheet()` turns it on. On any visit after the first the
service worker already has everything, so "fetched" is a read from the device. `app.warm()` fetches the
rest once the page has settled.

Some browsers never ask twice for a script they couldn't fetch: for as long as the page lives, that part
stays out of reach. So the second time the same thing can't be had, `stuck()` in `js/main.js` looks
whether Kuvert can be reached at all, and if it can, starts the page again on the page that was asked
for. It never does so over something that isn't saved (words being typed, an open dialog, the big
screen, progress that couldn't be written), and once a minute at most, so a script that is truly gone
never has the page starting over and over. A visit that begins on a page it can't fetch begins on
Tonight, and says why.

The unit test `tests/unit/start.test.mjs` walks the import graph and fails if a page, a dialog or a
picture finds its way back onto the path to the first screen.

### The diary

The save is what it always was: the v7 format the Kuvert before this one wrote. The diary is a second
record beside it (`kuvert:diary:<list>`): an append-only log of facts changing, one entry a fact:

```
{ i: "k3f9ab-1c", t: 1796500000000, n: "k3f9ab-1a", a: "progress", f: "1942-casablanca", k: "seen", v: true }
```

It is derived, never trusted over the save: after every saved change, and when Kuvert starts, the diary
compares what it believes with what the save says and writes down the difference as the kind of turn the
store says it was. So anything that changes the save (another tab, the other device through sync, a
restored backup, an older Kuvert still open somewhere) ends up in the diary, filed film by film at the
moment the save says that film last changed.

- **Step back** takes back the latest turn of yours that still stands, by asking the store to make the
  opposite changes; that is itself a turn, so it can be stepped back too.
- **Look back** folds the entries up to an evening into the progress as it stood then.
- **It travels.** A backup file carries the whole diary; the file two devices sync through carries its
  latest entries and every letter. Each device takes in what it lacks.
- **It is bounded.** Past 5,000 entries the oldest are folded together, fact by fact. If the browser's
  storage is full, the diary gives up room before the save does.

### One print shop

A drawing is plain data: `{ w, h, marks }`, where a mark is a rectangle, a circle, a line, a path, a
line of type, an image or a group. `js/print/paper.js` draws the paper objects (the ticket, the postmark,
the stars, the horse in every stage of its paint and the pattern a retired one wears); `js/print/shop.js`
prints a drawing as SVG for the page and the printer, or on a canvas for a picture. The printed sheets
(`js/print/sheets.js`) and the pictures (`js/share/images.js`, `js/print/pictures.js`) are made of the
same objects, so a ticket is the same ticket wherever it turns up.

Type is where the two presses could part. Some browsers round each letter's width to whole pixels
(hinted type, as on many a Linux desktop), and at 8px that is a tenth of a line's width. So a line of
type is measured at a large size and brought down to its own (`widthOf`), which gives the face's own
width in every browser; and the canvas press sets type at the size it has on the device, not at its size
on the drawing, which is the size the SVG press's type is set at too. Both then round alike.
`tests/e2e/print.test.mjs` prints a ticket on both presses in a browser that rounds and in one that
doesn't, and compares the two pictures.

Printing renders the sheets as SVG into `#printRoot` and calls the browser's own print window; the
tests print to a PDF and count its pages. A printed ticket carries a code (`js/print/code.js`) whose
address ends in `#watched=<film>`: scanned, Kuvert asks whether to mark that film watched.

### Rules that reuse what the save already holds

Several of the new things store nothing new at all, which is why older backups, and a device still on
the Kuvert before this one, are none the wiser:

- **Your Academy** and **the rematch** are the verdicts the save has always held (`verdicts`, `snubs`):
  giving a year's prize to the winner is "deserved it", giving it to another film is "didn't" with the
  film that should have won. So a verdict given on a winner's stub decides its year, and the other way round.
- **The line map** and **the shelf of horses** are read from the lists and their saves.
- **The year as a book** is read from the watched films of every list.

What is new is kept apart, under keys only 2.0 writes: an evening's plan (`kuvert:evening:<list>`), a
rematch under way (`kuvert:rematch:<list>`), the diary and its letters, and the name on the envelopes
you send by post.

### Links that carry something

Three kinds of link carry something in the part of the address after the `#`, which never leaves the
device. `js/main.js` reads it at start and takes it out of the address bar:

- `#invite=` a sealed invitation to one film (as before);
- `#post=` an envelope by post: up to five films, the sender's name and a line. It becomes a list of its
  own on arrival, with an id made from what is in it, so the same envelope is taken in once;
- `#watched=` the code on a printed ticket.

Each is validated strictly on arrival and holds only what its form shows. They are seals, not
encryption, and the pages that make them say so.

## The compatibility contract

Kuvert Classic's formats are the contract, and `js/compat/` is the only code that touches them:

- Browser saves under the same keys (`kuvert:v4`, `kuvert:list:<id>`, older `envelope:v1` migrated).
- Codes: `KU7.` + base64url JSON + FNV-1a checksum; KU4–KU7 and the original base-36 codes still read.
- Backup files `kuvert-progress.json`, versions 1–7, and the Gist sync file.

2.0 still writes version 7. A backup or sync file made by 2.0 has one more field, `diary`, which
anything older ignores. `tests/fixtures/golden.json` was recorded by driving Kuvert Classic in a
browser; the unit tests hold 2.0 to it byte for byte, and the browser tests put Classic back at
`/classic/` to check 2.0 still reads what it wrote.

One thing 2.0 does differently on purpose: a tab that hears another tab save no longer writes its own
copy back unless it holds something the other doesn't. The Kuvert before it did write back, and in a
narrow case (two tabs, one saving twice in quick succession) that write could land on top of the second
save.

## Keeping progress safe

Progress lives in one browser, which can lose it. So Kuvert asks the browser to keep its data, offers a
one-tap copy, and reminds you on Tonight when there is no recent copy. A save that can't be read is
kept aside under `kuvert:unreadable:<key>` and never written over. Every name Kuvert writes is listed
in `js/compat/keys.js`.

## Checks

From the repository's root:

```
npm ci
npm test              # unit: formats against the fixtures, state, the diary, the print shop, every new rule
npm run test:e2e      # browser: the evening end to end, every page, Classic's saves, offline, accessibility
npm run check         # both, plus the service worker stamp and the catalogue check
npm run serve         # http://127.0.0.1:8123/
npm run stamp         # after changing any file of the app: the worker's version and the preload list
```

Much of Kuvert goes by the calendar and the clock, so a browser test that is about a day or an hour
sets its own. CI runs the checks on every push.

How a release reaches a device is unchanged: the worker serves the page and its scripts from one
version; a new one is fetched in the background and takes over when it is complete.

## A slow first visit

Measured as Lighthouse does a slow phone (1.6 Mbit/s, 150 ms, a processor four times slower; the median
of five first visits, with text compressed as GitHub Pages serves it):

| | painted | answers | fetched by then |
|---|---|---|---|
| the Kuvert before it | 1.25 s | 4.25 s | 557 KB |
| Kuvert 2.0 | 1.19 s | 2.98 s | 388 KB |

2.0 does more and answers sooner, because the first screen no longer waits for the other pages. Two
things from before still make the wait kinder (`js/boot.js`, `tests/e2e/start.test.mjs`): what is painted
is where it will stay, and a tap on the envelope's button before the app is up is kept.

## The move from /next/

2.0 was previewed at `/Kuvert/next/`, and replaced the Kuvert before it when its files moved from
`next/` to the root. Nothing in a browser had to be migrated, because the two read the same saves. What
the move left in place, and why:

- `next/` holds a page that forwards to the root, keeping the page asked for (a ticket printed from the
  preview carries a code that leads to that address), and a worker that removes the preview's: it clears
  what that one kept and sends open pages to the main address. `classic/` does the same for Kuvert
  Classic.
- The worker names its caches `kv2-<version>`. When it takes over on a device it clears the caches of
  the Kuvert before it (`kvapp-`; not the posters, which are the same pictures in the same cache), of the
  preview (`kvpre-`) and of older layouts.
- A device opens on the version it has and starts again on this one by itself, as with any release.
- `tests/e2e/offline.test.mjs` replays each of these moves from the site as it was published: from the
  Kuvert before this one, from the preview, and from Kuvert Classic at the root and at `/classic/`.

## Films, lists and awards

`js/data/films.js` is the film table: every film Kuvert ships, once, with its title, year, series,
Wikidata item, TMDB entry and source-linked facts. Lists don't repeat any of that: the built-in list is
rows of id, shelf and ceremony; a ballot is one line with its films' ids; an envelope picks ids and
keeps its own notes; an award list is rows of ceremony and winner. `tools/catalogue-check.mjs` checks
all of them against the table.

Because every list names a film by the same id, a film watched in one list is watched in each list that
has it (`js/state/shared.js`). Every list still keeps its own save, so backups, codes and sync stay per
list. Swedish titles, posters, premise lines and facts are keyed by the same ids, so they reach every
list with the film, an envelope that came by post included.

`js/data/awards.js` says what an award calls its prize, its ceremony and its trophy; the catalog hands
the views those words, so no view names an award itself. Your Academy and the rematch work for any list
that follows an award and has, for some year, the winner and a film it beat.
