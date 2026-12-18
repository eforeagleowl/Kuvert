# Kuvert feature inventory

What Kuvert 2.0 does. The first part is what 2.0 adds; the rest is the inventory the rebuild was held
to, every line of which 2.0 still does. How it is built is in [ARCHITECTURE.md](ARCHITECTURE.md).

## New in 2.0

### The diary (Stats → The diary)

- Everything that happens in a list is written down as it happens: a film drawn, watched, dated, starred,
  ranked, set aside; a note, a verdict, a disc on the shelf; a backup restored; what came from another
  device or another tab.
- **Step back**: the latest turn of yours is taken back, whatever it was and however long ago, from the
  diary's page or with Ctrl/⌘+Z anywhere. The toast's Undo puts it forward again.
- **Look back**: a slider over the evenings; the page shows how things stood at the end of any of them
  (films watched, the horse's paint, the ranking's top, the latest stubs).
- The evenings themselves, newest first, in plain sentences; what was there before the diary began is
  listed as "before".
- The diary travels with a backup file (all of it) and with sync (its latest entries). It can be erased
  without touching progress.

### Letters to yourself (on the diary's page)

- Write to the you who has watched more films. Pick when it opens: the next round numbers of films, the
  halfway mark, the last film, or a year from today.
- Sealed: the page doesn't show it, and it can't be opened early. It can be torn up unread.
- When its time has come it waits on Tonight, the first of the notes under the closed envelope. Opened, it is read on paper, and
  stays on the diary's page to read again.
- Sealed, not secret, and the page says so: letters are kept with the diary, in backups and in sync.

### Tonight

- **The evening in three acts.** *Before*: a start time on the ticket, when the film will end, and a
  calendar entry to send yourself (`.ics`). *During*: Lights down is a dark, quiet screen that stays
  awake and says how long is left; an intermission of 5, 10 or 15 minutes counts down, rings when it is
  over, and moves the film's end by what it took; a long film offers one at the halfway mark. *After*:
  Lights up is the stub, its stars, and one line to remember the film by. A year later, on the same
  evening, Tonight shows the film again with that line.
- **The horse notices the film.** While a ticket is open the horse dresses for it: a cowboy hat for a
  western, a space helmet, a wizard's hat, a top hat for a musical, a fedora, a helmet, a sweatband, a
  rose behind its ear. For a horror film it hides. A day's own outfit (Lucia, Midsummer) still comes first.
- **Sound and touch.** A small buzz, where a phone can, as the seal breaks, the stub tears and a stamp
  lands. On unless turned off in Settings, per device.
- **The rematch.** Under the envelope: draw a winner together with a film it beat. A card keeps the two
  until both are watched, then asks which should have won. The vote is the verdict on the winner's stub.

### Stats: more pages behind its doors

- **Your Academy.** A wall of the award's years. A year whose films on the list you have all seen is
  yours to decide: the prize goes to the film that won on the night or to one it beat. Decided years
  show yours beside the night's, can be changed or cleared, and can be shared as a picture. Other years
  show how many films are left, and open the next one.
- **The line map.** The list as a transit map: every decade a line, every film a station in the order
  the films were made, and a line of their own for each director with three films or more. Watched
  stations are filled in; tonight's ticket has a ring. Tap a station for its card; the timetable under
  the map lists every line with how far along it you are, and the stops of the line picked.
- **A shelf of horses.** One horse for every list on the device, in the list's own colours, painted as
  far as the list is watched. A list watched to the end retires its horse to the top shelf in a pattern
  made of the stars you gave: a mark for each film in the order you watched them, a flower for five stars.
- **Kuvert on paper.** Printed as the page shows it, on A4: a sheet of tickets to cut out for the films
  still to watch, each with a code that marks its film watched when scanned; a dala horse to cut out and
  fold, painted as far as yours is; and the year as a book (a cover, the year's tickets month by month
  with their days, stars and lines, the year's best and the year in numbers).

### The station

- **Centralstation.** The clock runs on local time. Lighting and seasons follow the device's clock unless
  you choose a different look in the station settings. Changing the scenery never changes a departure.
  The same settings offer reduced motion and the classic mechanical board.
- **Departures.** Draw from Tonight's eligible films or choose a train on the illustrated timetable.
  Its printed ticket carries the artwork, journey time when known, track and ceremony. A saved ticket
  prints first on a random draw. Picking another film explicitly asks before replacing an unopened ticket.
- **Arrivals.** The eight most recent journeys have dated or undated stubs, star ratings and a shortcut
  to the film journal. Marking a ticket watched uses Tonight's existing history and undo.
- **Line map.** Choose a film from a decade line or jump to it by title. A director with films on
  adjoining lines can connect them. Checked stops open the journal. Other stops offer a ticket.
  Destinations are inspired by the films. Other imports get a stop named for their release year.
- **On the big screen at Stockholm C**, start the film timer, take a ten-minute intermission or return
  early. These controls use the same evening plan as Tonight.
- **The big screen.** The board fills the screen (the whole screen, where the browser gives it) and
  keeps it awake: the sign, tonight's departure in large type, the board with larger flaps, the clock
  and the ticker. Tonight's train leaves when the evening starts (the start time on the ticket) and
  counts down; at the hour it is boarding. Once the lights are down it says how much of the film is
  left; an intermission counts down. The departures and the arrivals take turns. A ticket drawn on
  Tonight goes up on the board when the big screen opens, and with none drawn, the draw button draws
  one up there. Each station speaks its own language (Kuvert C, Union Station, the depot).
- The station's printed ticket and board follow the evening's start time too.

### Envelopes

- **Kuvertsamlingen.** Each of the five illustrated covers opens a programme with an introduction,
  film titles, years, running times and watch marks. Choose a row to open a particular ticket or
  start the envelope for a random draw. Return to the main list with **Back to Kuvert** on the shelf.
- **My envelopes and Film passport.** Your watched films fill in the small prints under each
  collection. A finished programme earns its own postmarked stamp. Open any stamp to revisit the
  programme and print a completed collection. Changes to your history update the stamps too.
- **An envelope by post.** Pick up to five films from the open list by title, illustration or ranking.
  Personalize the paper, wax and postage, add names and a note, then preview your friend's letter.
  Choose whether to show all the titles at once or reveal them one at a time. The link contains
  those details and the date. Anyone with the link can read it. Copy or share it, or scan the QR
  code when the link fits. Taking in the same envelope twice opens the existing list with its progress.

### Under the surface

- **Only the page you're on.** Tonight starts alone; every other page, dialog and picture arrives when
  first asked for, and the first screen is up sooner on a slow phone though the app does more.
- **One print shop.** A ticket is the same ticket on the page, in a shared picture and on paper.
- **Two tabs.** A tab that hears another tab save no longer writes its own copy back over it.

### What stays

No accounts, no tracking, nothing to install. Every save, code and backup file ever written still
opens, and 2.0 writes the same format: everything from before it is here.
The draw is truly random.

### Not in 2.0 yet

Two things wait for the film club's server: syncing two devices by scanning a code, and a live room for
a group.

---

# The inventory the rebuild was held to

Everything the app did before 2.0, read from its source. 2.0 keeps every line of it; items marked
**changed** behave better on purpose.

## Lists and catalog

- Built-in list: 275 films (98 winners, 155 nominees, 22 honorable mentions), permanent ids like
  `1972-the-godfather`, ceremony number `c` for winners and nominees, series `tri`/`ord`
  (The Godfather, The Lord of the Rings, Dune).
- Catalog name `kuvert-2026-10-v9`; older names `kuvert-2026-09-expanded-v8`…v3, `kuvert-2026-09-hm-v2`,
  `kuvert-2026-09-v1` are accepted on restore.
- Retired films (`2011-hugo`, `2015-the-martian`, `2018-bohemian-rhapsody`, `2012-silver-linings-playbook`,
  `1943-for-whom-the-bell-tolls`, `2017-darkest-hour`) are quietly dropped from older saves.
- Award shelves W / N / H with chip, label and plural; lists without shelves hide chips, filters and shelf stats.
- Custom lists: import CSV or JSON (title, year, shelf, series, part; Letterboxd list exports with preamble),
  up to 2,000 films, name, subtitle and palette. Each list keeps its own progress under `kuvert:list:<id>`.
  Switch lists, export the current list as JSON, delete a custom list.
- Palettes: Kuvert blue, Skog green, Vinter violet, Falu red, Natt black. The dala horse silhouette stays.
- Ticket numbers follow year order (year, part, title), padded to three digits: `089 / 275`.
- Best Picture field sizes per ceremony (1st–98th) for the Oscar line.

## Tonight

- Masthead with the list name and the dala horse; subtitle from the list. With a ticket out it bows out:
  the name is the app bar's, as on every other page, the horse sits beside it there (what it says hangs
  under it), and the ticket starts near the top of the screen. Sealed again, it is all back where it was.
- The year dial has two jobs. While the envelope is sealed it counts the films left in the draw ("Kvar
  218"), a little dimmer than it shows a year, and never gives a saved ticket's year away. At the draw it
  rolls to the film's year, and with the ticket out it sits in a window at the end of the envelope's strip.
- Envelope with wax seal (three crowns), flap, pocket, "KUVERT FILMKVÄLL" edition mark and "BIO" postmark.
  It collects a mark for each of these milestones once earned: the first ticket (the wavy lines of a
  cancellation), 25 films (a registered-mail label), 50 (an airmail label), 100 (an express stamp) and
  ten winners (a gold seal). The marks step aside while a ticket is out.
- The film sets the room: while a ticket is out, two colours taken from its poster wash the room, one
  from the upper left and one from the lower right, and glow along the ticket's sides; the app bar takes
  them up along its length (a black-and-white poster gives silver). The light is held to a brightness, and
  kept from behind the bar's small words, so the page reads as well as before. No poster, no light.
- Draw: "Öppna kuvertet". Series count as one ticket and play in order (the first unwatched part is drawn).
  Set-aside films are out of the draw. Draw again never repeats the film on the ticket when another is eligible.
  "This is the only eligible ticket" when nothing else qualifies. Finale when every film is watched.
- Opening animation: the seal breaks, the dial rolls, the flap lifts, and the envelope rises to a strip at
  the top of the page while the ticket comes out of it; the horse trots up to the bar and the dial glides
  to its window. The horse nods at every draw.
- Every ticket is engraved for its film: a band of woven lines under its head and a rosette in the paper,
  drawn from the film's id, so no two films share one. The paper is the film's decade's stock (cream
  thirties, salmon forties, mint fifties, sky sixties, mustard seventies, pink eighties, aqua nineties,
  silver 2000s, lavender 2010s, pistachio 2020s), with the band in the decade's colour; a winner's is brass.
- The pictures to share (`js/share/images.js`) carry the same look. The ticket image is printed on the
  film's decade's paper with its band and rosette, in the light of its poster (one colour from the upper
  left, one from the lower right). The ranking image shows the first three as stamps from the album,
  perforated, with the poster, the place on a brass tab, the stars as the stamp's value and the watch day
  as a postmark, and lists the rest; the film-year image shows the year's best five the same way. A stamp
  needs at least one poster to be had: with none, both images are the plain lists. SEAGAL's stay plain.
  An earned milestone has a picture too (Share, on its card on Stats): its brass stamp with its drawing or
  number, what it is, the day it was earned, and the films that got you there (the last five to count),
  as stamps or, with no poster to be had, as a list. A milestone is earned by the first films to reach
  its count in the order you watched them (films with no date first); its day is the day the last of
  them was watched, and a milestone completed by an undated film has none.
- Ticket: "Kuvert · Biobiljett" header, ticket number, weekly streak punch holes (up to 8) with what they
  count in words ("26 weeks in a row"),
  eyebrow "Kvällens film" / "Kvällens vinnare" / "Nästa del" / "Sedd", title, year and shelf,
  Oscar line ("Beat Taxi Driver, All the President's Men and 2 more at the 49th Academy Awards." /
  "Lost to Rocky at …"), poster well with the horse as placeholder, loading skeleton.
- TMDB details on the ticket: certification, runtime, top genres, "planera en fika" for 160+ minutes,
  tagline, director and cast, budget and box office, streaming offers for the country with a TMDB link,
  Letterboxd link, poster and backdrop with a lightbox, match choices when the search is ambiguous,
  Change movie match, Retry details, Edit mood tags.
- Finish estimate ("Start now · finishes around 10:27 PM", "past your finish time"); intermission line for
  3+ hour films ("Paus … Time for a fika").
- Series note: "The Lord of the Rings counts as one ticket and plays in order. Part 2 of 3."
- The film's facts stand under their names, as a ticket prints them: År, Längd, Regi, Pris, and with
  TMDB connected Genre and Ålder. The names are Swedish print; a screen reader hears "Year", "Length",
  "Director", "Award". Albums (`kind: "album"`) skip TMDB and read "Album: Listen start to finish".
- The ticket's buttons stand in the order of the evening, in three named groups. *Ikväll* (tonight): Where
  to watch, Letterboxd, the start time, Add to calendar, Share, and Lights down. *Efteråt* (afterwards):
  Mark as watched. *Inte den här* (not this one): Draw again, Set aside (one at a time), Seen it before,
  as quiet links. Each moment has one main button, in a column of its own: the dark one is the one the
  moment calls for, Lights down before the film and Mark as watched once it has begun (or where there is
  no Lights down: an album, the depot); the other stands in outline.
- "I own this on disc" shelf toggle.
- Watched stub after marking: SEDD stamp lands, "Hur var den?" star slider (half stars, drag, keys 1–5,
  arrows, Home/End, Delete), rating word in Swedish ("Mästerverk!"), gold seal for five stars,
  "Use your Letterboxd ★★★★" shortcut, watch date with Change date, rank line with Add to ranking /
  See ranking, "Deserved Best Picture?" verdict with "Should have won" picker, note preview,
  Add/Edit note, Share, Done / "Next: <part 2>" / "See your final ticket".
- Milestone ink stamp on the ticket when one is earned, and a gallop across the screen.
- Resume: the envelope's button says "Your saved ticket is inside", with Put it back in the draw under it.
  A ticket drawn on an earlier evening asks, in a note under the envelope, "watched it, or still on for
  tonight?" with Watched it / Keep it for tonight / Put it back.
- Under the envelope's button, two doors of a kind: Stationen (the departure board) and Returmatch (a
  winner and a film it beat). Both are on the page from the first paint, so neither moves when the app
  arrives; where there is only the station's (the depot, a list with no winners and nominees, a rematch
  under way, which has a note instead) the first paint has only that one too.
- Notes: what Kuvert has to say comes one at a time, as a slip of paper under the envelope, in the order
  it matters, what is only for now before what will still be there tomorrow: a letter whose time has
  come, a ticket from an earlier evening, this evening a year ago, a rematch under way, a copy to keep,
  the Home Screen, a film set aside, bedtime. A tab on the slip says how many more are waiting ("+2 more")
  and brings the next; a rematch just drawn comes out at once.
- Evenings end at 04:00: a film finished after midnight belongs to the evening it started.
- Set-aside reminder with a button to open that film.
- Draw preferences (Adjust): time (any, 2 hours or less, over 2 hours, finish by a clock time that rolls to
  tomorrow and never silently rolls forward once passed), mood (8 moods), "What I can watch tonight"
  (selected streaming services in the country, discs on the shelf always count). Active choices show as
  removable chips; "Any mood · Any length · All services" when none.
- How many films are left: on an ordinary evening the envelope's button says it on its second line ("Open
  the envelope · 218 left") and the dial shows it; the line of its own is for screen readers. With
  tonight's filters or a group night it is on the page ("12 films fit tonight's filters").
  Missing-details helper with
  "Check missing movie details" (3 workers, stops after 3 failures), messages for expired or missing
  finish times, no services, films without mood tags.
- Deadlines and availability re-checked every 30 s and on returning to the app.
- On this day: when the evening is one you watched a film on in an earlier year, a note under the
  envelope says so ("A year ago tonight you watched *Casablanca* ★★★★½"). The nearest year
  wins, then the film you rated highest; others from that evening are counted ("and 1 more"). The name
  opens that film's ticket. Only dated watches count, the evening lasts until 04:00 as everywhere, and
  SEAGAL keeps no such memories.
- Sleepy horse after midnight and "Dags att sova? Time for bed? One more is fine too."
- Keyboard: Enter draws (or finishes the stub), W marks watched, 1–5 rates the stub, / searches,
  Escape leaves a field or closes the toast.
- Finale ticket "Hela samlingen." with 275 FILMER SEDDA seal, first and last recorded watch,
  total running time when every film has a runtime, confetti (tickets, crowns, dots), "See your watchthrough".
- First visit: the envelope and its button come first. Beneath them, until the first draw: a few words on
  what Kuvert is, with I've seen some already, Bring my own list, and Connect sync or load a backup.
- With a ticket out the envelope's strip is an opened envelope: its flap stands up behind it, the lined
  inside towards you, and the same lining shows in the mouth. The flap comes up as the strip settles and
  lies down when the envelope is sealed. (The depot's case file has no flap.)
- On Tonight the masthead carries the name while the envelope is sealed, so the app bar there shows the
  tally only; with a ticket out the name and the horse are the bar's (above).
- After a draw the page moves up as far as it takes to show the ticket's main button beside its title. On
  a phone they don't fit one screen, and the page stays put: the title has the ticket's whole width, the
  poster stands under it (a good third of the ticket) with the facts in a column beside it, then the
  premise and the award line; and while the main button is out of sight it is docked above the tab bar,
  with the film's name and when it ends. Scrolled to the ticket's own button, the dock steps aside.
  Whatever takes the keyboard's focus is scrolled clear of the tab bar and the dock, on every page.
- A wide screen (1200px and up) has a desk: the poster hangs beside the ticket at full size, in a frame,
  and the strip and the ticket stand to the right of the middle to make room, so the film, its facts and
  every button share one screen. From 1460px the two rails stand beside the sealed envelope, level with
  the dial, and step aside while a ticket is out.
- SEDD lands over the poster's corner where the poster is in the ticket; where it is not (a phone, the
  desk, a film with no poster) it has a row of its own at the head of the ticket's words, never on the
  title.

## Library ("The collection")

- Tabs: Unseen, All, Shelf (n), Skipped (n), Recent, Missing runtimes (n, only while open);
  award shelf filters Won / Nom / HM.
- Forgiving search: accents, punctuation, roman numerals, initials ("lotr", "lotr2", "et"), run-together
  words, years ("zola 1937").
- Decade coverage buttons (filter by decade), "98 winners, 155 nominees and 22 honorable mentions still to watch."
- The Library remembers the view for each list. **List** shows the director and running time on wide
  screens and the premise for films found by subject. In **Posters**, open a poster to see the ticket
  or use the ring in its corner to tick off the film.
- **Illustrated** shows local prints even when posters are unavailable. Open a print and swipe across it
  or use the arrows to browse the filtered results in order. **Pick for tonight** selects a film.
  **Open ticket** shows a watched film's stub and preserves the current pick. The ring by the caption
  marks a film watched. Dated watches add a postmark. The watched album keeps its own artwork setting.
- **Collector’s album** (`#album`) opens a Swedish stamp album for the active list. The cover inscription,
  bookmark and single-page preference stay in this browser, separately for each list. The first opening
  goes to the latest watch, or the first decade for a new collection. Use the decade menu, swipe or
  press the arrow keys to turn pages. A phone shows one page at a time.
  - Each page holds up to six films in ticket order. An unwatched film has a faint engraving.
    A watch fills it in, a date adds a postmark, five stars add gold and winners bear three crowns.
    Select a stamp to change the watched mark, date or rating, open a ticket or pick a film for tonight.
  - Select the count by the crowns for milestone stamps and the decade index. Completing a decade adds
    its gold seal. These follow the same watched marks as Library, including after an undo.
  - Share or print the visible sheet with its dates and ratings. Private notes stay out of the sheet.
    The cover name is optional each time. Save a PNG, use device sharing where available or print on A4
    or US Letter.
- "Use these filters for tonight's draw" shows once a filter narrows the list (or while it is on).
- "Use these filters for tonight's draw", Back to tonight.
- Rows: watched toggle, poster thumbnail when TMDB is connected (lazy, two at a time, stops after three
  failures), title opens the film, shelf chip, year.
- Shelf view: search offers "Add to shelf"; Remove. Skipped / Recent / Missing views with hints and Open.
- The watched wall is a stamp album: each film a perforated stamp with its poster, your stars as the
  value printed on it ("4½"), and the day you watched it struck across a corner as a postmark. A film
  with no date has no postmark.
- Watched films archive: poster wall sortable by Recent, Rank, Stars, Year with rank badges, posters
  fetched while open (two workers), Retry missing posters; list with unwatch toggle, date button,
  note / rating button.
- Empty states with a small drawing and a next step: a magnifier over a search that finds nothing, a coffee
  cup when everything that matches is watched, a cinema seat where the watched films will be, and a
  ticket, a disc, a projector or an hourglass for the side lists.

## Stats ("Your watchthrough")

### My film year (Mitt filmliv)

- The overview uses dated watches in the active list. Switch between years with dated films. In January
  it offers the previous year when available. Watches without dates stay in the all-time totals and can
  be dated from **Add watch dates**. The existing date editor and Undo handle those changes.
- Switch between films and hours by month. Viewing time sums known runtimes. The average uses rated
  films only. The most frequent weekday is based on film count. Choose directors, genres, release decades
  or weekdays to see up to five leading groups. Director and genre counts use available local credits
  and tags. A film can count in several groups. Select a month or a group to browse its films.
- **Journal** lists those watches by date. **Calendar** starts the week on Monday and opens a list
  for a day with several films. Select a film for its illustrated stamp, date and rating. Its watched
  ticket leaves tonight's pick in place. The separate diary still records all actions across the list.
- **Yearbook** opens on an illustrated cover. Its favorite pages hold five titles each, followed by an
  index of all twelve months. Until a film earns five stars, the annual pages feature the top rated films
  or the most recent watches if none are rated. These views and their artwork work offline.

- **Journal** shows excerpts from the same notes you edit on a ticket or in the Library. A review can
  have a rating, thoughts (500 characters) and a favorite moment (240 characters), in any combination.
  After you write something, **My notes** brings together those films across the selected year.
  Switch between handwriting and plain type. Clearing one field leaves the other fields intact.
- **Yearbook** has a contents list and an illustrated page for each favorite moment. **Download PDF**
  makes a searchable A5 book on this device with the cover, year in numbers, up to five highlights,
  month index and all dated films in that year. Dates and ratings appear in the download. Including
  personal writing is optional each time, with a choice of handwriting or plain type. The older
  **Paper** print settings are separate.
- Personal progress backups, progress codes and optional sync include notes and moments. Friend
  codes carry neither. The private diary keeps changes for Undo. Kuvert Classic reads the original
  note and rating, but a save rewritten by Classic can lose a favorite moment.

### All time

- Headline sentence: pace ("27 films in 12 weeks, about 2 a week"), finish estimate month.
- Reel: one mark per film in year order, watched and tonight's ticket highlighted.
- A kurbits garland (Dalarna folk painting) under the heading: eleven flowers, each painted in four steps
  (stem, leaves, petals, heart) as you watch. On screens wide enough for flowers down the margins, those
  carry the painting instead.
- Facts: Watched, Watch time, Average length, Your average stars.
- Jump bar: Ranking, Verdicts, Watch days, Milestones, Award shelves, Decades.
- Ranking ("Min topplista"): the top ten, with "Show all n" for the rest (a film moved below the ten
  opens the list). On a phone's touch screen the arrows step aside for the title and stay available to a
  screen reader and a keyboard. Drag with pointer, up / down / remove buttons, add from "Not ranked yet"
  (placed after films rated the same or higher), Start from my stars, Copy for group chat (clipboard with
  a selectable fallback), Share as image.
- Verdicts on watched winners: Yes / Unsure / No, "Should have won", summary line. Three at a time, the
  ones still to judge first, with "Show all n". Each winner is a ballot slip ("Valsedel"): paper, a printed
  head with the prize and the year, and three boxes to cross. The boxes are the same three buttons; the
  one chosen gets a cross in blue ink, and "Should have won" is the line to write a name on.
- Watch days: 26-week (17 on phones) Monday-first heat strip with month labels, tap a day with one film to
  open it; evening facts: longest run, favorite night, busiest week.
- The weekly streak as a klippkort (a punch card): ten numbered rings to a card, a hole punched for each
  week in a row with a film, the card's number once a streak fills more than one, and the next ring marked
  while this week is still open. Under the holes, in words: "12 weeks in a row", and whether this week is
  punched.
- Milestones: 1, 25, 50, 100 and the whole list; Across the decades; Winner's circle; Beyond the ballot;
  one per series. In each stamp, a small drawing (a ticket, an envelope, an hourglass, a trophy, a rosette,
  a clapperboard) or, for 25, 50 and 100, the number.
- By award shelf (bars with average stars) and by decade (table with averages). Under each decade's
  numbers, its strip of film: a frame per film in year order, lit once the film is watched, with the
  film's name on the frame for whoever points at it. The decade with the most films spans the column and
  the others are as long as their films make them. A list with more than 48 films in a decade puts
  several films in a frame.
- The small drawings (twelve, in index.html) are all in one hand: one pen, one weight, with one detail
  picked out in brass.
- "Open your final ticket" once complete.

## Settings

- Your data: GitHub Gist sync (token field, how-to, Sync now, Turn off sync, status line, auto sync 4 s after
  changes, on return to the app and when back online), progress file (Back up progress with the File System
  Access API and auto-save to that file, download fallback, Load progress, Reconnect to the remembered
  file), backup status line, Recovery & reset (progress code, Copy code, Restore from a code, Clear all
  progress with confirmation and undo).
- Restore preview dialog: counts, Merge or Replace, undo; older codes ask which catalog made them;
  a backup for another list offers to switch (and installs the list if it came with one).
- Movie details: TMDB credential (bearer token or v3 key), Disconnect, load details for every film
  (3 workers, stop, refresh), show films missing a runtime, streaming country (full TMDB region list),
  My streaming services (searchable checklist per country, refresh), Refresh movie availability,
  JustWatch credit. Availability cached 24 h, provider list 7 days.
- Lists & imports: list picker, Import, Export, Delete; Letterboxd import (ZIP or CSVs, preview with
  fill / replace ratings and dates and remember ratings for films not drawn yet, unmatched list).
- Sound: paper sounds (seal crack, tear, stamp, gold seal ping, wooden knock), off by default.
- About: version, type, Lucide icons credit, TMDB logo and credit, JustWatch, Academy trademark note,
  "for the brave." door.

## Everywhere

- App bar: horse + name (back to Tonight; not shown on Tonight itself), tally with a Swedish cheer ("Förseglat", "Bra start",
  "På god väg", "Över halvvägs", "Nästan där", "Klart!"), tabs, progress line. Bottom tabs in the
  installed app. On a phone the cheer steps aside when the name and the count need the room: the name is
  only cut short when it is an envelope's name too long for the screen.
- Toast with Undo (every change can be undone once), optional action, swipe to dismiss, pauses on hover.
- Save state line: "Saved in this browser · 12 watched", "Saving to kuvert-progress.json", warnings.
- Leaving with unsaved changes asks first.
- Wide screens: recently watched stubs on the left, decade bars on the right, kurbits flowers down both
  margins that get painted as you progress.
- The painted dala horse: bare wood, red coat (first film), harness (25%), saddle (50%), saddle flowers
  (75%), gold details (100%), "Nymålad!" when a coat lands. Tap: knock, hop and a word ("Hej!", "Fika?",
  "En film till?", "Gnägg!", "Popcorn?", "Tjena!"); five taps in two seconds: it runs off and trots back
  ("Tillbaka!"). Four stars or more: hop ("Ja!", "Bravo!"); one or less: droop ("Usch…"). What it says
  shows in a bubble over its head, in front of the top bar and all of it on the screen; the answer to a
  tap is read out to a screen reader too.
- The horse keeps the Swedish calendar, and dresses for nine occasions in it (`js/state/calendar.js`, drawn
  in `js/ui/outfits.js`):

  | When | What it wears | What it says |
  |---|---|---|
  | Easter, Maundy Thursday to Easter Monday | An Easter witch's kerchief, and a rosy cheek | "Glad påsk!" |
  | Valborg, 30 April | A student's cap | "Glad Valborg!" |
  | The National Day, 6 June | The flag, on a pole | "Glad nationaldag!" |
  | Midsummer Eve and Midsummer Day | A crown of flowers | "Glad midsommar!" |
  | The crayfish season, 7 to 31 August | A paper hat with a crayfish on it | "Skål!" |
  | Cinnamon bun day, 4 October | A cinnamon bun | "Kanelbulle?" |
  | Saint Bridget's day, 7 October | The Bridgettine crown, over a veil | "Grattis, Birgitta!" |
  | Lucia, 13 December | A crown of candles | "Glad Lucia!" |
  | Christmas Eve to the day after Christmas | A tomte's cap | "God jul!" |

  It also keeps a day of its own (`js/state/memory.js`): the day your first dated film here comes round,
  every year after. That day it wears a paper crown with a balloon on a string, its tooltip says how many
  years it has been, and the first pat gets "Ett år och 44 filmer!". When that day is one of the nine, the
  calendar's outfit stays on and both greetings are given, its own first.

  Every horse on the page wears it (masthead, bar, station), its tooltip says so, and the first pat of the
  day gets the day's greeting. Easter and Midsummer are worked out for the year. A day lasts until 04:00,
  as everywhere in Kuvert. SEAGAL has no horse, so none of this.
- Offline service worker, install as an app. New versions arrive in the background: an untouched page
  restarts on the new one, a page in use offers Reload. About shows the release a device is running, and
  links to the issue page for reports.
- Group night (Tonight, Adjust): friends' friend codes (KF1, one bit per film of the list, under 64
  characters, copied from the "You" row), progress codes and backup files; the draw leaves out every
  film anyone has seen.

## GIGA mode

The other hidden mode, behind "for the unbothered." in About (`js/fun/giga.js`, `css/giga.css`). The same
app, the same list and the same progress; leaving ("Return to average.") takes one tap. English only.

- The look: black and white, every big word in one loud face in capitals (Anton, Kuvert's own file), the
  envelope a slab of black marble with a white seal, the ticket white stone, posters in black and white,
  no room light. The horse is stone, with a jaw and a brow, and does not rock.
- The words: "Draw." with how many are left; the ticket's groups are Now, After, Never; "Lights.",
  "Watched.", "Verdict."; one word for the stars (Mid. Fine. Solid. Based. Absolute cinema.); "One more."
  at bedtime. The tally carries a rank in place of the cheer, from Average fan to Final form.
- The rules: no setting aside and no putting back; asking to draw again (the button, or Enter) is
  refused and counted; lights down has no intermission, and a long film says "No intermission."; whole
  stars only, by tap and by key.
- Stats: longest film endured, weeks without flinching, rerolls refused.
- Sound, where it is on: the draw lands with one deep hit in place of the paper tearing.

## SEAGAL mode

- "for the brave." switches it on (clearance boot screen), installs the Steven Seagal filmography list
  (54 films and one album) with the Natt palette, and switches to it. "Stand down" is denied the first time.
- Green-phosphor terminal skin: Michroma small caps, scanlines, vignette, blinking cursor, red accent,
  a case file folder instead of the envelope, "TOP SECRET // EYES ONLY", case number or working title,
  Russian flag sticker, reticle instead of the horse, title un-redacts. Stats keeps its plain verdict
  buttons, decade table and lettered stamps, with no klippkort, film strips or small drawings.
- Words rewritten throughout (Mission, Dossier, Debrief, Loadout, Deploy, Neutralized, Cowardice…).
- Set aside takes three tries ("You cannot go back now.", "We have been over this."), redeploying three
  times calls in the body double, Konami code: "Aikido engaged", every deployment jolts the screen.
- Case stamps ("Direct to video // Priority low", "Seated combat certified"), a cassette deck for the album,
  ponytail-hours and cowardice record in Debrief, four extra commendations
  (Half Past Dead, Driven to Kill, Out for Justice, Hard to Kill).

## Data kept (the compatibility contract)

See `js/compat/` for the exact rules. Storage keys, backup and code formats, catalog names, retired ids
and Gist file names are frozen.
