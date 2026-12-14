// Tonight after the UX round: the reveal on a phone, the next day's "Watched it", films seen before
// Kuvert, the share choice, where to watch, and the Home Screen hint.
import { test } from "node:test";
import assert from "node:assert/strict";
import { devices } from "playwright";
import { env, newContext, openPage, problems, withFreshPosters, started } from "./helpers.mjs";

const opened = (page) => page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
// Tonight at rest: under reduced motion every change is a transition of a hundredth of a millisecond, and
// a box measured in the frame of the change still has its old size. No transition running, and the
// draw button in the same place two frames in a row.
const settled = (page) =>
  page.waitForFunction(
    () => {
      const idle = document.getAnimations().every((a) => a.constructor.name !== "CSSTransition" || a.playState !== "running");
      const top = document.getElementById("drawBtn").getBoundingClientRect().top;
      const same = window.__drawTop === top;
      window.__drawTop = top;
      return idle && same;
    },
    null,
    { polling: "raf", timeout: 5000 },
  );

async function phone({ welcomed = true } = {}) {
  const context = await env.browser.newContext({ ...devices["iPhone 13"], serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript((welcomed) => {
    window.__problems = [];
    document.addEventListener("securitypolicyviolation", (e) => window.__problems.push("CSP: " + e.violatedDirective));
    if (welcomed) localStorage.setItem("kuvert:welcomed", "1");
  }, welcomed);
  return context;
}

test("on a phone, a returning visitor sees the envelope and its button, and the draw lands the title on screen", async () => {
  const context = await phone();
  const page = await openPage(context, "/");
  await settled(page);
  const box = (sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().toJSON(), sel);
  const tabs = await box(".tabbar");
  assert.ok((await box("#drawBtn")).bottom <= tabs.top, "the draw button clears the tab bar");
  // English under the Swedish, and with it how many films are left: the line that used to say so under the
  // button is there for screen readers, and the year dial counts them too until it has a year to show.
  assert.match(await page.textContent("#drawBtn"), /^Öppna kuvertetOpen the envelope · \d+ tickets$/);
  assert.match(await page.textContent("#eligibleCount"), /^\d+ tickets left in the envelope$/);
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("eligibleCount")).position), "absolute", "said once on the screen");
  const left = await page.evaluate(() => window.kuvert.app.store.units().length);
  assert.deepEqual(await page.evaluate(() => [document.querySelector(".nixie-label").textContent, document.getElementById("nixieTubes").getAttribute("aria-label"), [...document.querySelectorAll("#nixieTubes .digit.on")].map((d) => d.textContent).join("")]), ["Kvar", left + " tickets left in the envelope", String(left)]);
  // Under the button, two doors of a kind: the station and the rematch.
  const doors = await page.$$eval(".sidedoors > :not([hidden])", (els) => els.map((el) => ({ id: el.id, words: el.textContent.trim(), top: Math.round(el.getBoundingClientRect().top), height: Math.round(el.getBoundingClientRect().height) })));
  assert.deepEqual(doors.map((d) => [d.id, d.words]), [["toStation", "StationenThe departure board"], ["rematchLink", "ReturmatchA winner and a film it beat"]]);
  assert.ok(doors[0].top === doors[1].top && doors[0].height === doors[1].height && doors[0].top > (await box("#drawBtn")).bottom, "side by side, under the button");
  await page.click("#drawBtn");
  await opened(page);
  const title = await box("#pickTitle");
  assert.ok(title.top >= (await box(".appbar")).bottom && title.bottom <= tabs.top, "the film's title is on screen");
  // The dial has rolled to the film's year, under its own label again.
  const year = await page.evaluate(() => window.kuvert.app.stage.shown.y);
  assert.deepEqual(await page.evaluate(() => [document.querySelector(".nixie-label").textContent, document.getElementById("nixieTubes").getAttribute("aria-label")]), ["Årtal", "Year " + year]);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("on a laptop, a returning visitor sees the envelope and its button without scrolling", async () => {
  // What's left of common laptop screens under the browser's own bars.
  for (const viewport of [{ width: 1366, height: 657 }, { width: 1280, height: 720 }, { width: 1440, height: 789 }]) {
    const context = await newContext({ viewport });
    const page = await openPage(context, "/");
    await settled(page);
    const size = viewport.width + "x" + viewport.height;
    const box = (sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().toJSON(), sel);
    const env = await box("#envelope");
    assert.ok(env.top >= (await box(".appbar")).bottom && env.width >= 320, "the envelope, whole, under the app bar (" + size + ")");
    assert.ok((await box("#drawBtn")).bottom <= viewport.height, "the draw button, which says how many films are left (" + size + ")");
    assert.match(await page.textContent("#drawSub"), /^Open the envelope · \d+ tickets$/);
    assert.equal(await page.evaluate(() => scrollY), 0);
    await page.click("#drawBtn");
    await opened(page);
    const title = await box("#pickTitle");
    assert.ok(title.top >= (await box(".appbar")).bottom && title.bottom <= viewport.height, "the film's title is on screen (" + size + ")");
    assert.deepEqual(await problems(page), []);
    await context.close();
  }
});

test("the ticket says what the film is about; the night's own stub leaves it out, and the stub in the Library has it", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  const { PREMISES } = await import("../../js/data/premises-en.js");
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1942-casablanca"));
  await page.waitForSelector("#pickPremise:not([hidden])");
  assert.equal(await page.textContent("#pickPremise"), PREMISES["1942-casablanca"]);
  assert.match(await page.textContent("#pickPremise"), /^In wartime Casablanca, a cynical nightclub owner/);
  // It reads under the film's line of facts and above the buttons, and never spills out of the paper.
  const box = (sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().toJSON(), sel);
  const [premise, facts, actions, paper] = [await box("#pickPremise"), await box("#pickFields"), await box("#ticketActions"), await box("#ticket .paper")];
  assert.ok(premise.top >= facts.bottom && premise.bottom <= actions.top, "between the facts and the buttons");
  assert.ok(premise.left >= paper.left && premise.right <= paper.right, "inside the ticket");
  // Another film: its own line, with no moment of the first one's.
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1976-rocky"));
  await page.waitForFunction((line) => document.getElementById("pickPremise").textContent === line, PREMISES["1976-rocky"]);
  // Marked as watched tonight: the stub is about the stars, so the line steps aside…
  await page.click("#markBtn");
  await page.waitForSelector("#watchedPanel:not([hidden])");
  assert.equal(await page.isHidden("#pickPremise"), true, "not on the night's own stub");
  await page.click("#wpDone");
  // …and is back when the stub is opened again from the Library, to remember the film by.
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1976-rocky"));
  await page.waitForSelector("#watchedPanel:not([hidden])");
  await page.waitForSelector("#pickPremise:not([hidden])");
  assert.equal(await page.textContent("#pickPremise"), PREMISES["1976-rocky"]);
  // The premise files are fetched as needed, never with the page: only the page's language.
  const fetched = await page.evaluate(() => performance.getEntriesByType("resource").map((r) => r.name).filter((n) => /premises-/.test(n)));
  assert.equal(fetched.length, 1);
  assert.match(fetched[0], /js\/data\/premises-en\.js$/);
  assert.equal(await page.locator('link[rel="modulepreload"][href*="premises-"]').count(), 0, "not in the start-up list");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a film Kuvert has no line for (your own list's) shows a ticket without one", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  // A list of your own: one film Kuvert knows (same title and year, so the same id), one it doesn't.
  await page.evaluate(async () => {
    const { buildListDefinition, readCustomLists, writeCustomLists } = await import("./js/data/lists.js");
    const def = buildListDefinition({ id: "mine", name: "Mine", films: [{ title: "Casablanca", year: 1942 }, { title: "A Home Movie Nobody Knows", year: 2019 }] });
    const lists = readCustomLists(localStorage);
    lists[def.id] = def;
    writeCustomLists(localStorage, lists);
    localStorage.setItem("kuvert:activeList", "mine");
  });
  await page.reload();
  await started(page, { list: "mine" });
  await page.evaluate(() => window.kuvert.app.stage.openFilm("2019-a-home-movie-nobody-knows"));
  await page.waitForSelector("#ticket:not([hidden])");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy);
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1942-casablanca"));
  await page.waitForSelector("#pickPremise:not([hidden])");
  assert.match(await page.textContent("#pickPremise"), /^In wartime Casablanca/, "a film Kuvert knows has its line in any list");
  await page.evaluate(() => window.kuvert.app.stage.openFilm("2019-a-home-movie-nobody-knows"));
  await page.waitForFunction(() => document.getElementById("pickTitle").textContent.includes("Home Movie") && document.getElementById("pickPremise").hidden);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the Library finds films by what they are about: titles first, then the films about it, each with its line", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.router.show("library"));
  await page.click('#libraryTabs button[data-f="all"]');
  await page.fill("#search", "boxer");
  await page.waitForSelector("#list .about-head");
  assert.equal(await page.textContent("#list .about-head"), "About “boxer”");
  const about = await page.$$eval("#list .film-about", (rows) => rows.map((r) => [r.querySelector(".film-title").textContent, r.querySelector(".about-line").textContent]));
  const rocky = about.find(([title]) => title === "Rocky");
  assert.ok(rocky, about.map(([title]) => title).join(", "));
  assert.match(rocky[1], /Philadelphia boxer/);
  assert.ok(about.some(([title]) => title === "Raging Bull"));
  // A title match comes first and needs no line: "rocky" is Rocky by name.
  await page.fill("#search", "rocky");
  await page.waitForFunction(() => !document.querySelector("#list .about-head"));
  assert.deepEqual(await page.$$eval("#list > li .film-title", (b) => b.map((x) => x.textContent)), ["Rocky"]);
  // Every film listed under the heading says the word in its line.
  await page.fill("#search", "shark");
  await page.waitForSelector("#list .about-head");
  assert.ok((await page.$$eval("#list .film-about .film-title", (b) => b.map((x) => x.textContent))).includes("Jaws"));
  assert.ok((await page.$$eval("#list .film-about .about-line", (b) => b.map((x) => x.textContent))).every((line) => /shark/i.test(line)));
  // Opening one from there works like any row.
  await page.locator("#list .film-about .film-title").first().click();
  await page.waitForSelector("#ticket:not([hidden])");
  // Nothing found: the hint mentions it.
  await page.evaluate(() => window.kuvert.app.router.show("library"));
  await page.fill("#search", "xylophonist");
  await page.waitForSelector("#list .empty");
  assert.match(await page.textContent("#list .empty"), /a word for what the film is about/);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the film year: a picture to share from Stats, for this year, or in January for the year just ended", async () => {
  const context = await newContext();
  await context.clock.setFixedTime(new Date("2027-01-04T19:00:00"));
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.router.show("stats"));
  assert.equal(await page.isHidden("#shareYear"), true, "nothing dated yet");
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    for (const [id, date, stars] of [["1976-rocky", "2026-03-10", 4], ["1995-heat", "2026-03-11", 5], ["1942-casablanca", "2026-10-02", 5], ["1975-jaws", "2025-07-01", 3]]) {
      store.markSeen(id, true, { date });
      store.rate(id, stars);
    }
    window.kuvert.app.renderSoon();
  });
  await page.waitForSelector("#shareYear:not([hidden])");
  assert.equal(await page.textContent("#shareYearLabel"), "Share your film year · 2026");
  const drawn = await page.evaluate(async () => {
    const { share } = window.kuvert.app;
    const { yearReview } = await import("./js/state/year.js");
    const review = yearReview(share.watched(), 2026);
    const canvas = await share.yearCanvas(review);
    return { size: [canvas.width, canvas.height], films: review.films, top: review.top.map((f) => f.t), busiest: review.busiest, painted: canvas.getContext("2d").getImageData(100, 250, 300, 60).data.some((v, i) => i % 4 === 0 && v > 200) };
  });
  assert.deepEqual(drawn, { size: [1080, 1350], films: 3, top: ["Heat", "Casablanca", "Rocky"], busiest: { month: 2, films: 2 }, painted: true });
  const download = page.waitForEvent("download");
  await page.click("#shareYear");
  assert.equal((await download).suggestedFilename(), "kuvert-2026.png");
  await page.waitForFunction(() => /Film year image saved as kuvert-2026\.png/.test(document.getElementById("toast").textContent));
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the next day: Watched it dates the film the night it was drawn, and opens on its stars", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  const film = await page.evaluate(() => {
    const { store, catalog, stage } = window.kuvert.app;
    const f = catalog.films.find((x) => !x.tri);
    store.pick(f.id);
    store.p.drawnOn = "2026-01-10";
    store.save("ticket");
    stage.syncPick();
    return f.id;
  });
  await page.reload();
  await started(page);
  // The saved ticket is still sealed, and the question about it is the note under the envelope: the first
  // of the notes, whatever else is waiting.
  await page.waitForSelector("#resumePick:not([hidden])");
  const tops = await page.evaluate(() => ["envelope", "drawBtn", "resumePick"].map((id) => Math.round(document.getElementById(id).getBoundingClientRect().top)));
  assert.ok(tops[0] < tops[1] && tops[1] < tops[2], "under the envelope and its button: " + tops);
  assert.equal(await page.evaluate(() => document.querySelector("#slips > .slip:not([hidden])").id), "resumePick");
  assert.match(await page.textContent("#resumeLabel"), /watched it, or still on for tonight\?/);
  await page.click("#watchedIt");
  await opened(page);
  await page.waitForSelector("#watchedPanel:not([hidden])");
  assert.deepEqual(await page.evaluate((id) => ({ seen: window.kuvert.app.store.p.seen.has(id), date: window.kuvert.app.store.p.dates[id] }), film), { seen: true, date: "2026-01-10" });
  assert.match(await page.textContent("#wpWhen"), /10 Jan 2026/);
  assert.equal(await page.isHidden("#wpExtras"), true, "the night itself: just the stars and Done");
  await page.click("#wpMore");
  assert.equal(await page.isVisible("#wpRank"), true);
  // Stars put it in the ranking.
  await page.evaluate((id) => window.kuvert.app.stage.rate(id, 4), film);
  assert.match(await page.textContent("#wpRank"), /^#1 of 1 in your ranking/);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("Seen it before: watched with no date, and another film comes out of the envelope", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  await page.click("#drawBtn");
  await opened(page);
  const first = await page.evaluate(() => window.kuvert.app.store.p.current);
  assert.match(await page.getAttribute("#watchLink", "href"), /^https:\/\/www\.justwatch\.com\/us\/search\?q=/, "where to watch: JustWatch, in your streaming country");
  await page.click("#seenBefore");
  await opened(page);
  const after = await page.evaluate((id) => ({ seen: window.kuvert.app.store.p.seen.has(id), dated: id in window.kuvert.app.store.p.dates, current: window.kuvert.app.store.p.current }), first);
  assert.equal(after.seen, true);
  assert.equal(after.dated, false, "no date: it never counts toward your pace");
  assert.ok(after.current && after.current !== first, "another film is on the ticket");
  assert.match(await page.textContent("#toastText"), /marked as seen before/);
  // Undo puts the first film back on the ticket, unwatched.
  await page.click("#undoBtn");
  await page.waitForFunction((id) => window.kuvert.app.store.p.current === id && !window.kuvert.app.store.p.seen.has(id), first);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("films seen before Kuvert: tick them off in the Library, undated, straight from the welcome", async () => {
  const context = await newContext({ welcomed: false });
  const page = await openPage(context, "/");
  await page.click("#welcomeSeen");
  await page.waitForSelector("#backfillBar:not([hidden])");
  assert.equal(await page.evaluate(() => document.documentElement.dataset.page), "library");
  const ids = await page.evaluate(() => [...document.querySelectorAll("#list .tick")].slice(0, 3).map((b) => b.dataset.key.slice(5)));
  for (const id of ids) await page.click(`#list [data-key="tick-${id}"]`);
  const marks = await page.evaluate((ids) => ids.map((id) => [window.kuvert.app.store.p.seen.has(id), id in window.kuvert.app.store.p.dates]), ids);
  assert.deepEqual(marks, ids.map(() => [true, false]), "watched, with no date");
  await page.click("#backfillDone");
  assert.equal(await page.isHidden("#backfillBar"), true);
  // Back to normal: a tick now means watched tonight.
  const next = await page.evaluate(() => [...document.querySelectorAll("#list .tick[aria-pressed=false]")][0].dataset.key.slice(5));
  await page.click(`#list [data-key="tick-${next}"]`);
  assert.equal(await page.evaluate((id) => !!window.kuvert.app.store.p.dates[id], next), true);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("Share offers the ticket as an image or a sealed invitation", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  await page.click("#drawBtn");
  await opened(page);
  await page.click("#shareBtn");
  await page.waitForSelector("#journeyDialog[open]");
  assert.equal(await page.textContent("#journeyTitle"), "Share tonight’s film");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Ticket image", exact: true }).click();
  assert.match((await download).suggestedFilename(), /^kuvert-.*\.png$/);
  assert.equal(await page.evaluate(() => document.getElementById("journeyDialog").open), false);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the Home Screen hint: on an iPhone after the first film, until Got it", async () => {
  const context = await phone();
  const page = await openPage(context, "/");
  assert.equal(await page.isHidden("#installHint"), true, "nothing watched yet");
  await page.evaluate(() => {
    const { store, catalog, stage } = window.kuvert.app;
    stage.toggleSeen(catalog.films[0].id);
  });
  await page.waitForSelector("#installHint:not([hidden])");
  assert.match(await page.textContent("#installText"), /tap Share, then Add to Home Screen/);
  await page.click("#installLater");
  assert.equal(await page.isHidden("#installHint"), true);
  await page.reload();
  await started(page);
  assert.equal(await page.isHidden("#installHint"), true, "put away for good");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("Restore from a file takes a whole-library backup as well as a progress file", async () => {
  const context = await newContext();
  // Headless Chromium has no file pickers to click through: use the download and <input type=file> path.
  await context.addInitScript(() => {
    delete window.showSaveFilePicker;
    delete window.showOpenFilePicker;
  });
  const page = await openPage(context, "/#settings");
  const download = page.waitForEvent("download");
  await page.click("#saveLibrary");
  const file = await (await download).path();
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.click("#openFile")]);
  await chooser.setFiles(file);
  await page.waitForSelector("#journeyDialog[open]");
  assert.equal(await page.textContent("#journeyTitle"), "Restore your full library");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("on a phone the ticket comes up under the bar: its title across it, the poster and the facts beneath, the main button docked, the streak in words", async () => {
  const context = await phone();
  const page = await openPage(context, "/");
  // A Wednesday evening, whenever the test runs. By the clock on the wall this failed for four hours a week:
  // in the small hours of a Monday Kuvert's evening is still Sunday's, so "today" was a week ahead of it.
  await page.clock.setFixedTime(new Date("2026-11-18T20:00:00"));
  // A film last week and one this week: two weeks in a row.
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    const day = (back) => new Date(Date.now() - back * 86400e3).toISOString().slice(0, 10);
    store.markSeen("1942-casablanca", true, { date: day(7) });
    store.markSeen("1995-heat", true, { date: day(0) });
  });
  await settled(page);
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1976-rocky"));
  await opened(page);
  const box = (sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().toJSON(), sel);
  // After a draw the page moves up to show the ticket's buttons where they fit beside its title; here it is
  // asked to, the same way. On a phone they don't, and it doesn't need to: with a ticket out the masthead
  // has bowed out, the ticket starts right under the bar, and its main button waits in the dock.
  await page.evaluate(() => window.kuvert.app.stage.showTicket());
  await settled(page);
  assert.equal(await page.evaluate(() => scrollY), 0, "the page has stayed where it was");
  const bar = await box(".appbar"),
    tabs = await box(".tabbar"),
    title = await box("#pickTitle"),
    poster = await box("#posterWell"),
    paper = await box("#ticket .paper");
  assert.ok((await box("#ticket")).top - bar.bottom < 120, "the ticket starts just under the bar and the envelope's strip");
  assert.ok(title.top >= bar.bottom && title.bottom <= tabs.top, "the title is on screen");
  assert.ok(title.width >= paper.width * 0.85, "across the ticket: " + title.width + " of " + paper.width);
  assert.ok(poster.top >= title.bottom - 1 && poster.bottom <= tabs.top, "the poster stands under it, whole");
  assert.ok(poster.width / paper.width >= 0.3, "the poster takes a good third of the ticket: " + poster.width + " of " + paper.width);
  // The film's facts, each under its name, in a column beside the poster.
  assert.deepEqual(await page.$$eval("#pickFields .t-field", (els) => els.map((el) => [el.dataset.field, el.querySelector("dt").textContent, el.querySelector("dd").textContent])), [
    ["year", "ÅrYear", "1976"],
    ["length", "LängdLength", "119 min"],
    ["director", "RegiDirector", "John G. Avildsen"],
    ["award", "PrisAward", "Best Picture winner"],
  ]);
  // (The names are the ticket's own Swedish print; a screen reader hears them in the page's language.)
  assert.deepEqual(await page.$$eval('#pickFields [data-field="length"] dt span', (els) => els.map((el) => [el.lang, el.getAttribute("aria-hidden"), el.className])), [["sv", "true", ""], ["", null, "sr-only"]]);
  const fields = await box("#pickFields");
  assert.ok(fields.left >= poster.right && fields.top >= poster.top - 1 && fields.top < poster.bottom, "beside the poster");
  // Then what the film is about, and how it did.
  await page.waitForSelector("#pickPremise:not([hidden])");
  const order = await page.$$eval("#ticketBody .t-main > *", (els) =>
    els
      .filter((e) => e.getClientRects().length)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
      .map((e) => e.id || e.className),
  );
  assert.deepEqual(order.slice(0, 6), ["pickEyebrow", "pickTitle", "pickFields", "finishEstimate", "pickPremise", "oscarLine"]);
  const premise = await box("#pickPremise");
  assert.ok(premise.top >= poster.bottom && premise.left <= poster.left + 1, "the premise runs the full width under the poster");
  assert.match(await page.textContent("#punches"), /^2 weeks in a row$/);
  assert.equal(await page.getAttribute("#punches", "aria-label"), "2 weeks in a row with a film");

  // The ticket's buttons are a scroll away. The main one of the moment stands in the dock, above the tab
  // bar, with the film's name and when it ends.
  await page.waitForSelector("#ticketDock:not([hidden])");
  const dock = await box("#ticketDock");
  assert.ok(dock.bottom <= tabs.top && dock.top > title.bottom, "above the tab bar, clear of the title: " + JSON.stringify([title.bottom, dock.top, dock.bottom, tabs.top]));
  assert.deepEqual(await page.evaluate(() => ["dockTitle", "dockLine", "dockGo"].map((id) => document.getElementById(id).textContent.replace(/\s/g, " ").trim())), ["Rocky", "finishes around 9:59 PM", "Lights down"]);
  // Scrolled down to the button itself, the dock steps aside; back at the top, it is there again.
  await page.evaluate(() => document.getElementById("lightsDown").scrollIntoView({ block: "center" }));
  await page.waitForSelector("#ticketDock", { state: "hidden" });
  const lights = await box("#lightsDown");
  assert.ok(lights.width >= paper.width * 0.8 && lights.height >= 44, "on the ticket it is a button across it: " + lights.width + "×" + lights.height);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForSelector("#ticketDock:not([hidden])");
  // A tap on the dock is a tap on the ticket's own button: lights down.
  await page.click("#dockGo");
  await page.waitForSelector("#lightsDialog[open]");
  await page.click("#lightsLeave");
  await page.waitForSelector("#lightsDialog", { state: "hidden" });
  // The film is on: the moment's button is now the one that marks it watched.
  await page.waitForFunction(() => document.getElementById("dockGo").textContent.trim() === "Mark as watched");
  assert.deepEqual(await page.evaluate(() => ["lightsDown", "markBtn"].map((id) => [document.getElementById(id).textContent.trim(), document.getElementById(id).className])), [["Back to the dark", "btn btn-paper"], ["Mark as watched", "btn btn-ink"]]);
  await page.click("#dockGo");
  await page.waitForSelector("#watchedPanel:not([hidden])");
  assert.equal(await page.isHidden("#ticketDock"), true, "the stub has its own buttons");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the docked button steps aside the moment the ticket starts back into the envelope", async () => {
  // With motion, on a short phone: the ticket takes a while to go back in, and the dock is not left
  // standing over it for as long.
  const context = await env.browser.newContext({ serviceWorkers: "block", reducedMotion: "no-preference", viewport: { width: 390, height: 640 }, isMobile: true, hasTouch: true });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript(() => {
    window.__problems = [];
    localStorage.setItem("kuvert:welcomed", "1");
  });
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1976-rocky"));
  await opened(page);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForSelector("#ticketDock:not([hidden])");
  // Every frame from here on: is the dock out, and is the ticket on its way, or gone?
  await page.evaluate(() => {
    window.__dock = [];
    const tick = () => {
      const { stage } = window.kuvert.app;
      window.__dock.push({ dock: !document.getElementById("ticketDock").hidden, busy: stage.busy, open: stage.open });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.click("#ticketClose");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && !window.kuvert.app.stage.open);
  const frames = await page.evaluate(() => window.__dock.splice(0));
  assert.ok(frames.some((f) => f.busy), "the ticket took its time going back in");
  assert.deepEqual(frames.filter((f) => f.dock && (f.busy || !f.open)), [], "the dock is never out over a ticket that is leaving or gone");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the ticket's buttons stand in the order of the evening, one main button for each moment", async () => {
  const context = await newContext({ viewport: { width: 1100, height: 900 } });
  const page = await openPage(context, "/");
  await page.clock.setFixedTime(new Date("2026-11-18T20:00:00"));
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1976-rocky"));
  await opened(page);
  await page.waitForSelector("#lightsDown:not([hidden])");
  // Three groups, each named, each with what belongs to it.
  const groups = await page.$$eval("#ticketActions .t-act", (acts) =>
    acts.map((act) => ({
      role: act.getAttribute("role"),
      name: document.getElementById(act.getAttribute("aria-labelledby")).textContent,
      has: [...act.querySelectorAll("a, button, input")].filter((el) => el.getClientRects().length).map((el) => el.id),
      main: [...act.querySelectorAll(".t-act-main .btn")].filter((el) => el.getClientRects().length).map((el) => el.id),
    })),
  );
  assert.deepEqual(groups, [
    { role: "group", name: "IkvällTonight", has: ["watchLink", "showAt", "showCal", "shareBtn", "saveForTonight", "lightsDown"], main: ["lightsDown"] },
    { role: "group", name: "EfteråtAfterwards", has: ["markBtn"], main: ["markBtn"] },
    { role: "group", name: "Inte den härNot this one", has: ["againBtn", "skipBtn", "seenBefore"], main: [] },
  ]);
  // Before the film the dark button is Lights down; Mark as watched stands under it in outline, in the same
  // column, as wide.
  const box = (sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().toJSON(), sel);
  const kinds = () => page.evaluate(() => ["lightsDown", "markBtn"].map((id) => document.getElementById(id).className));
  assert.deepEqual(await kinds(), ["btn btn-ink", "btn btn-paper"]);
  const [lights, mark, again] = [await box("#lightsDown"), await box("#markBtn"), await box("#againBtn")];
  assert.ok(Math.abs(lights.right - mark.right) <= 1 && Math.abs(lights.width - mark.width) <= 1 && mark.top > lights.bottom, "one column of main buttons: " + JSON.stringify([lights, mark]));
  assert.ok(again.top > mark.bottom && again.height < lights.height, "the ways out are quiet, and last");
  // On this screen the whole of it is on the first screen with the title: nothing to scroll for.
  assert.ok((await box("#pickTitle")).top > 0 && again.bottom <= 900, "title and buttons on one screen");
  // The film begins: Mark as watched is the moment's button.
  await page.click("#lightsDown");
  await page.waitForSelector("#lightsDialog[open]");
  await page.click("#lightsLeave");
  await page.waitForFunction(() => document.getElementById("markBtn").className === "btn btn-ink");
  assert.deepEqual(await kinds(), ["btn btn-paper", "btn btn-ink"]);
  assert.equal((await page.textContent("#lightsDown")).trim(), "Back to the dark");
  // An album has no lights to put down: its one main button is Mark as watched, dark from the start.
  await page.evaluate(async () => {
    const { buildListDefinition, readCustomLists, writeCustomLists } = await import("./js/data/lists.js");
    const def = buildListDefinition({ id: "records", name: "Records", films: [{ title: "Blue", year: 1971, kind: "album" }, { title: "Pink Moon", year: 1972, kind: "album" }] });
    const lists = readCustomLists(localStorage);
    lists[def.id] = def;
    writeCustomLists(localStorage, lists);
    localStorage.setItem("kuvert:activeList", "records");
  });
  await page.reload();
  await started(page, { list: "records" });
  await page.click("#drawBtn");
  await opened(page);
  assert.equal(await page.isHidden("#lightsDown"), true);
  assert.equal(await page.isHidden("#showtime"), true);
  assert.equal(await page.getAttribute("#markBtn", "class"), "btn btn-ink");
  assert.deepEqual(await page.$$eval("#pickFields .t-field", (els) => els.map((el) => [el.dataset.field, el.querySelector("dd").textContent])).then((f) => f.map(([name]) => name)), ["year", "album"]);
  assert.equal(await page.textContent('#pickFields [data-field="album"] dd'), "Listen start to finish");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("Tonight says the name once: the masthead has it, the bar keeps to the tally; other pages keep the name in the bar", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  assert.equal(await page.isVisible(".appbar .brand"), false);
  assert.equal(await page.isVisible("#tonightTitle"), true);
  assert.equal(await page.isVisible("#tally"), true);
  assert.equal(await page.evaluate(() => document.getElementById("hast").parentElement.className), "marquee", "the horse stands in the masthead");
  const tallyAt = await page.evaluate(() => document.getElementById("tally").getBoundingClientRect().left);
  // With a ticket out the masthead bows out: the name is the bar's, the horse sits beside it, and the
  // ticket starts where the masthead was. The page's heading is still there to be read out.
  const sealedAt = await page.evaluate(() => document.getElementById("envelope").getBoundingClientRect().top);
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1942-casablanca"));
  await opened(page);
  await page.waitForFunction(() => document.getAnimations().every((a) => a.constructor.name !== "CSSTransition" || a.playState !== "running"));
  assert.equal(await page.isVisible(".appbar .brand"), true);
  assert.equal(await page.isVisible(".appbar .brand-horse"), false, "one horse: the masthead's own");
  assert.deepEqual(await page.evaluate(() => [document.getElementById("hast").parentElement.className, document.documentElement.hasAttribute("data-ticket")]), ["appbar-in", true]);
  const out = await page.evaluate(() => {
    const box = (sel) => document.querySelector(sel).getBoundingClientRect();
    return { bar: box(".appbar").bottom, horse: box("#hast"), name: box(".appbar .brand-name"), envelope: box("#envelope"), dial: box("#nixie"), title: getComputedStyle(document.querySelector(".marquee")).opacity, heading: document.getElementById("tonightTitle").textContent };
  });
  assert.ok(out.horse.bottom <= out.bar && out.horse.right <= out.name.left + 1, "the horse sits in the bar, before the name");
  assert.equal(out.title, "0", "the masthead is out of sight");
  assert.equal(out.heading, "Kuvert", "and its heading still on the page");
  assert.ok(out.envelope.top < sealedAt - 60 && out.envelope.height < 80, "the envelope is a strip near the top: " + out.envelope.top + " (it was at " + sealedAt + ")");
  assert.ok(out.dial.top >= out.envelope.top && out.dial.bottom <= out.envelope.bottom && out.dial.right <= out.envelope.right, "the year dial sits in the strip");
  assert.equal(await page.evaluate(() => window.kuvert.app.stage.nixie.value), 1942);
  // What the horse says from there hangs under it, on the screen.
  await page.evaluate(() => window.kuvert.app.horse.speak("Hej!"));
  const said = await page.evaluate(() => ({ box: document.getElementById("horseSay").getBoundingClientRect().toJSON(), under: document.getElementById("horseSay").classList.contains("under") }));
  assert.ok(said.under && said.box.top >= out.horse.bottom && said.box.left >= 0, "under the horse: " + JSON.stringify(said));
  // Sealed again, everything is back where it was.
  await page.click("#ticketClose");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && !window.kuvert.app.stage.open);
  assert.equal(await page.isVisible(".appbar .brand"), false);
  assert.equal(await page.isVisible("#tonightTitle"), true);
  assert.deepEqual(await page.evaluate(() => [document.getElementById("hast").parentElement.className, document.documentElement.hasAttribute("data-ticket"), Math.round(document.getElementById("envelope").getBoundingClientRect().top)]), ["marquee", false, Math.round(sealedAt)]);
  assert.ok(Math.abs((await page.evaluate(() => document.getElementById("tally").getBoundingClientRect().left)) - tallyAt) <= 1, "the tally too");
  await page.evaluate(() => window.kuvert.app.router.show("library"));
  assert.equal(await page.isVisible(".appbar .brand"), true);
  assert.equal(await page.isVisible(".appbar .brand-horse"), true);
  // On Tonight, with no name beside it, the tally starts where the name does here: at the head of the bar,
  // not adrift between there and the tabs.
  const nameAt = await page.evaluate(() => document.querySelector(".appbar .brand").getBoundingClientRect().left);
  assert.ok(Math.abs(tallyAt - nameAt) <= 1, "the tally stands at the head of the bar: " + tallyAt + " (the name starts at " + nameAt + ")");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a first visit: the envelope and its button come first, the other ways to begin beneath, until the first draw", async () => {
  const context = await phone({ welcomed: false });
  const page = await openPage(context, "/");
  await settled(page);
  const box = (sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().toJSON(), sel);
  assert.ok((await box("#drawBtn")).bottom <= (await box(".tabbar")).top, "the draw button is on the first screen");
  assert.ok((await box("#welcome")).top >= (await box("#drawBtn")).bottom, "the welcome sits under it");
  assert.deepEqual(await page.$$eval("#welcome button", (b) => b.map((x) => x.textContent)), ["I've seen some already", "Bring my own list", "Connect sync or load a backup"]);
  await page.click("#drawBtn");
  await opened(page);
  await page.waitForSelector("#welcome", { state: "hidden" });
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:welcomed")), "1");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("Stats opens its long lists short: the top ten of the ranking and three winners to judge, the rest a tap away", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  // Fourteen rated films, six of them winners.
  await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    const winners = catalog.films.filter(catalog.isWinner).slice(0, 6),
      others = catalog.films.filter((f) => !catalog.isWinner(f)).slice(0, 8);
    [...winners, ...others].forEach((f, i) => {
      store.markSeen(f.id, true, { date: "2026-10-" + String(i + 1).padStart(2, "0") });
      store.rate(f.id, 5 - (i % 5) * 0.5);
    });
  });
  await page.evaluate(() => window.kuvert.app.router.show("stats"));
  await page.waitForSelector("#rankList .rank-row");
  assert.equal(await page.locator("#rankList .rank-row").count(), 10);
  assert.equal(await page.textContent("#rankMore"), "Show all 14");
  assert.equal(await page.locator("#verdictList > li").count(), 3);
  assert.equal(await page.textContent("#verdictMore"), "Show all 6");
  // A winner you judge stays where it is.
  const first = await page.locator("#verdictList .verdict-title").first().textContent();
  await page.locator("#verdictList > li").first().getByRole("button", { name: "Yes", exact: true }).click();
  await page.waitForSelector('#verdictList .verdict-btn[aria-pressed="true"]');
  assert.equal(await page.locator("#verdictList .verdict-title").first().textContent(), first);
  assert.equal(await page.locator("#verdictList > li").count(), 3);
  // A film moved below the tenth place opens the whole ranking, so it stays in sight.
  const tenth = await page.locator("#rankList .rank-row").nth(9).getAttribute("data-rank");
  await page.locator("#rankList .rank-row").nth(9).locator('[data-key^="rankdown-"]').click();
  await page.waitForFunction(() => document.querySelectorAll("#rankList .rank-row").length === 14);
  assert.equal(await page.locator("#rankList .rank-row").nth(10).getAttribute("data-rank"), tenth);
  assert.equal(await page.textContent("#rankMore"), "Show the top ten");
  await page.click("#rankMore");
  assert.equal(await page.locator("#rankList .rank-row").count(), 10);
  // Dragging within the top ten leaves the films below it where they were.
  const below = await page.evaluate(() => window.kuvert.app.store.p.rankings.slice(10));
  await page.click("#verdictMore");
  assert.equal(await page.locator("#verdictList > li").count(), 6);
  assert.equal(await page.textContent("#verdictMore"), "Show fewer");
  assert.deepEqual(await page.evaluate(() => window.kuvert.app.store.p.rankings.slice(10)), below);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("on a phone the ranking's arrows step aside for the title, and stay there for a keyboard", async () => {
  const context = await phone();
  const page = await openPage(context, "/");
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    for (const [id, stars] of [["1942-casablanca", 5], ["1995-heat", 4], ["1976-rocky", 3]]) {
      store.markSeen(id, true, { date: "2026-10-03" });
      store.rate(id, stars);
    }
  });
  await page.evaluate(() => window.kuvert.app.router.show("stats"));
  await page.waitForSelector("#rankList .rank-row");
  const row = page.locator('#rankList .rank-row[data-rank="1995-heat"]');
  const width = (sel) => row.locator(sel).evaluate((el) => el.getBoundingClientRect().width);
  assert.ok((await width(".rank-moves")) <= 1, "the arrows are out of sight");
  assert.ok((await width(".rank-title")) > 150, "the title has the room: " + (await width(".rank-title")));
  // Still there for a keyboard: focus shows them, and they work.
  await row.locator('[data-key="rankup-1995-heat"]').focus();
  await page.waitForFunction(() => document.querySelector('#rankList .rank-row[data-rank="1995-heat"] .rank-moves').getBoundingClientRect().width > 20);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.kuvert.app.store.p.rankings[0] === "1995-heat");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the Library shows the list as rows or as posters, and remembers which", async () => {
  const context = await newContext();
  // The switch is only there while the list has posters to show.
  await withFreshPosters(context);
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.router.show("library"));
  await page.waitForSelector("#list > li");
  // No filter yet: the switch for tonight's draw waits until there is one.
  assert.equal(await page.isHidden("#drawSelectionRow"), true);
  assert.equal(await page.getAttribute('#listView [data-view="list"]', "aria-pressed"), "true");
  // A wide row carries the director and the running time.
  const rocky = page.locator("#list > li", { has: page.locator('[data-key="title-1976-rocky"]') });
  assert.equal(await rocky.locator(".film-dir").textContent(), "John G. Avildsen");
  assert.equal(await rocky.locator(".film-rt").textContent(), "119 min");
  assert.equal(await rocky.locator(".film-dir").isVisible(), true);
  // A decade is a filter: the switch shows, and goes again with the filter.
  await page.locator("#decs .dec").first().click();
  await page.waitForSelector("#drawSelectionRow:not([hidden])");
  await page.locator("#decs .dec").first().click();
  await page.waitForSelector("#drawSelectionRow", { state: "hidden" });
  // As posters: every film still there, each opening its ticket.
  const rows = await page.locator("#list > li").count();
  await page.click('#listView [data-view="posters"]');
  await page.waitForSelector("#list.as-posters .p-film");
  assert.equal(await page.locator("#list .p-film").count(), rows);
  assert.equal(await page.getAttribute('#listView [data-view="posters"]', "aria-pressed"), "true");
  assert.match(await page.locator("#list .p-film", { has: page.locator('[data-key="title-1976-rocky"]') }).textContent(), /^Rocky 1976 · Won$/);
  // Found by what it is about, the heading spans the grid.
  await page.fill("#search", "boxer");
  await page.waitForSelector("#list.as-posters .about-head");
  await page.fill("#search", "");
  // Remembered after a reload.
  await page.reload();
  await started(page);
  await page.evaluate(() => window.kuvert.app.router.show("library"));
  await page.waitForSelector("#list.as-posters .p-film");
  await page.locator('#list [data-key="title-1976-rocky"]').click();
  await page.waitForSelector("#ticket:not([hidden])");
  assert.match(await page.textContent("#pickTitle"), /Rocky/);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a tab is lit only on the page you are on: Envelopes looks like the others until you open it", async () => {
  for (const [make, nav] of [[() => phone(), ".tabbar"], [() => newContext(), ".appbar .tabs"]]) {
    const context = await make();
    const page = await openPage(context, "/");
    const colors = () =>
      page.evaluate((nav) => Object.fromEntries([...document.querySelectorAll(nav + " a[data-route]")].map((a) => [a.dataset.route, getComputedStyle(a.querySelector(".icon")).color])), nav);
    const lit = async (route) => {
      await page.waitForFunction(([nav, route]) => document.querySelector(nav + ' a[data-route="' + route + '"]').getAttribute("aria-current") === "page", [nav, route]);
      await settled(page);
      const c = await colors();
      return Object.keys(c).filter((r) => c[r] !== c[route === "library" ? "stats" : "library"]);
    };
    assert.deepEqual(await lit("tonight"), ["tonight"], nav + " on Tonight");
    await page.evaluate(() => window.kuvert.app.router.show("journeys"));
    assert.deepEqual(await lit("journeys"), ["journeys"], nav + " on Envelopes");
    assert.deepEqual(await problems(page), []);
    await context.close();
  }
});
