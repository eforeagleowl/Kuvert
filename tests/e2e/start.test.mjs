// A slow start: the page is on the screen before the app has started (on a slow phone, for seconds). What
// is there must be where it will stay, and a tap on the envelope's button must not be lost (js/boot.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { env, newContext, openPage, problems, started } from "./helpers.mjs";

/**
 * A page whose app script is held back until `start()` is called: the first paint, kept on the screen.
 * `path` is the address asked for, `init` what the browser has saved, `wait` the sign that the page is painted.
 */
async function held({ width, height, returning, path = "/", init = {}, wait = null, at = null }) {
  const context = await env.browser.newContext({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700, serviceWorkers: "block", reducedMotion: "reduce" });
  if (at) await context.clock.setFixedTime(new Date(at));
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  if (returning) await context.addInitScript(() => localStorage.setItem("kuvert:welcomed", "1"));
  await context.addInitScript((init) => Object.entries(init).forEach(([key, value]) => localStorage.setItem(key, value)), init);
  let start;
  const gate = new Promise((go) => (start = go));
  await context.route("**/js/main.js", async (route) => {
    await gate;
    await route.continue();
  });
  const page = await context.newPage();
  page.problems = [];
  page.on("pageerror", (e) => page.problems.push("pageerror: " + e.message));
  await page.goto(env.url + path, { waitUntil: "commit" });
  // Styled and in its own type, with no app yet.
  await page.waitForFunction(wait || (() => document.getElementById("toStation") && document.querySelector(".envelope")?.getBoundingClientRect().height > 100));
  // main.js is deliberately blocked. Waiting on the whole document's fonts.ready
  // can then wait for the very load this test is holding up. Force layout and
  // check the individual faces on the first paint, with Playwright's timeout.
  await page.waitForFunction(() => {
    if (document.readyState === "loading") return false;
    document.body.getBoundingClientRect();
    const faces = [...document.fonts];
    if (faces.some(face => face.status === "error")) throw new Error("A first-paint font failed to load");
    return faces.some(face => face.status === "loaded") && faces.every(face => face.status !== "loading");
  });
  assert.equal(await page.evaluate(() => "kuvert" in window), false, "the app has not started");
  return {
    context,
    page,
    start: async (options) => {
      start();
      await started(page, options);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    },
  };
}
const SCREEN = { title: "#tonightTitle", horse: "#hast", dial: ".nixie", envelope: ".envelope", filters: ".pref-bar", button: "#drawBtn", doors: ".sidedoors", station: "#toStation" };
// Where each stands and how tall it is; for the door to the station also where it starts from the side: it is
// one of two doors in a row, and the other arrives with the app.
const places = (page) =>
  page.evaluate(
    (SCREEN) =>
      Object.fromEntries(Object.entries(SCREEN).map(([name, selector]) => [name, (({ top, height, left }) => Math.round(top) + "+" + Math.round(height) + (name === "station" ? " from " + Math.round(left) : ""))(document.querySelector(selector).getBoundingClientRect())])),
    SCREEN,
  );

test("the first screen is where it will stay before the app has started, on a first visit and on a return", async () => {
  for (const [width, height] of [[390, 844], [320, 568], [1280, 900]])
    for (const returning of [false, true]) {
      const { context, page, start } = await held({ width, height, returning });
      const before = await places(page);
      await start();
      assert.deepEqual(await places(page), before, width + " wide, " + (returning ? "returning" : "first visit"));
      // And it was a screen worth looking at: the button on it, under the envelope.
      assert.ok(parseInt(before.button) > parseInt(before.envelope) && parseInt(before.button) < height, JSON.stringify(before));
      assert.deepEqual(await problems(page), []);
      await context.close();
    }
});

test("the doors under the button are there from the first paint: both, or the station's alone where the app will have only that one", async () => {
  /** The doors on the screen: which, where each starts from the side, and how wide. */
  const doors = (page) =>
    page.evaluate(() => [...document.querySelectorAll(".sidedoors > *")].filter((door) => door.getClientRects().length).map((door) => (({ left, width }) => door.id + " from " + Math.round(left) + ", " + Math.round(width) + " wide")(door.getBoundingClientRect())));
  const which = (list) => list.map((door) => door.split(" ")[0]);
  // What a browser has saved when a rematch is under way, and when the list is one of your own with no
  // winners and nominees: written by the app itself, on a visit before these.
  const earlier = await newContext();
  const visit = await openPage(earlier, "/");
  await visit.click("#rematchLink");
  await visit.waitForSelector("#rematch:not([hidden])");
  const rematch = await visit.evaluate(() => localStorage.getItem("kuvert:rematch:builtin"));
  const lists = await visit.evaluate(async () => {
    const { buildListDefinition, writeCustomLists } = await import("./js/data/lists.js");
    writeCustomLists(localStorage, { mine: buildListDefinition({ id: "mine", name: "Mine", films: [{ title: "A Home Movie Nobody Knows", year: 2019 }, { title: "Another One", year: 2020 }] }) });
    return localStorage.getItem("kuvert:lists");
  });
  await earlier.close();
  assert.ok(rematch && lists);

  for (const [width, height] of [[390, 844], [1280, 900]]) {
    const at = width + " wide";
    // The built-in list: the station's door and the rematch's, side by side, and neither moves.
    const both = await held({ width, height, returning: true });
    const pair = await doors(both.page);
    assert.deepEqual(which(pair), ["toStation", "rematchLink"], at);
    await both.start();
    assert.deepEqual(await doors(both.page), pair, at);
    assert.deepEqual(await problems(both.page), []);
    await both.context.close();

    // A rematch under way has a slip among the notes and no door: the station's stands alone from the start,
    // and stays where it is when the slip arrives.
    const under = await held({ width, height, returning: true, init: { "kuvert:rematch:builtin": rematch } });
    const alone = await doors(under.page);
    assert.deepEqual(which(alone), ["toStation"], at + ", a rematch under way");
    await under.start();
    await under.page.waitForSelector("#rematch:not([hidden])", { state: "attached" });
    assert.deepEqual(await doors(under.page), alone, at + ", a rematch under way");
    // From here on the app shows or hides the door itself.
    assert.deepEqual(await under.page.evaluate(() => [document.documentElement.hasAttribute("data-one-door"), document.getElementById("rematchLink").hidden]), [false, true]);
    assert.deepEqual(await problems(under.page), []);
    await under.context.close();

    // A list of your own with no winners and nominees has no rematches to draw.
    const mine = await held({ width, height, returning: true, init: { "kuvert:lists": lists, "kuvert:activeList": "mine" } });
    const own = await doors(mine.page);
    assert.deepEqual(which(own), ["toStation"], at + ", a list of your own");
    await mine.start({ list: "mine" });
    assert.deepEqual(await doors(mine.page), own, at + ", a list of your own");
    assert.deepEqual(await problems(mine.page), []);
    await mine.context.close();

    // Nor has the depot.
    const depot = await held({ width, height, returning: true, init: { "kuvert:mode": "seagal" }, wait: () => !!document.getElementById("toStation") && getComputedStyle(document.body).fontFamily.includes("Michroma") });
    const post = await doors(depot.page);
    assert.deepEqual(which(post), ["toStation"], at + ", the depot");
    await depot.start({ cold: true });
    // (Its station hangs its own sign on the door; the door stays where it is.)
    assert.deepEqual(await doors(depot.page), post, at + ", the depot");
    assert.deepEqual(await problems(depot.page), []);
    await depot.context.close();
  }
});

test("after midnight the line about bedtime is in its place from the first paint; in the evening there is none", async () => {
  // (The test above runs on the machine's own clock, and so at night on some runs. These two fix the hour.)
  for (const [at, late] of [["2026-11-17T01:30:00", true], ["2026-11-17T20:30:00", false]])
    for (const returning of [false, true]) {
      const { context, page, start } = await held({ width: 390, height: 844, returning, at });
      const note = () => page.evaluate(() => [document.documentElement.dataset.late ?? null, getComputedStyle(document.getElementById("sleepyNote")).display !== "none"]);
      assert.deepEqual(await note(), late ? ["", true] : [null, false], at + " before the app");
      const before = await places(page);
      await start();
      assert.deepEqual(await places(page), before, at + (returning ? ", returning" : ", first visit"));
      // From here on the app shows or hides the line itself.
      assert.deepEqual(await note(), [null, late], at + " once it is up");
      assert.deepEqual(await problems(page), []);
      await context.close();
    }
  // At the depot nobody is sent to bed.
  const depot = await held({ width: 390, height: 844, returning: true, at: "2026-11-17T01:30:00", init: { "kuvert:mode": "seagal" }, wait: () => !!document.getElementById("sleepyNote") && getComputedStyle(document.body).fontFamily.includes("Michroma") });
  assert.deepEqual(await depot.page.evaluate(() => [document.documentElement.dataset.late ?? null, getComputedStyle(document.getElementById("sleepyNote")).display]), [null, "none"]);
  await depot.context.close();
});

test("a tap on the envelope's button before the app has started is kept, and opens the envelope when it has", async () => {
  const { context, page, start } = await held({ width: 390, height: 844, returning: false });
  await page.click("#drawBtn");
  // The button shows it heard, and can't be pressed twice.
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.early, getComputedStyle(document.getElementById("drawBtn")).pointerEvents]), ["draw", "none"]);
  await start();
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.early ?? null, !!window.kuvert.app.store.p.current, document.getElementById("ticket").hidden]), [null, true, false]);
  assert.deepEqual(await problems(page), []);
  await context.close();
  // Nothing tapped: nothing opens by itself, and later taps are the app's own business.
  const quiet = await held({ width: 390, height: 844, returning: true });
  await quiet.start();
  assert.deepEqual(await quiet.page.evaluate(() => [document.documentElement.dataset.early ?? null, window.kuvert.app.stage.open, window.kuvert.app.store.p.current]), [null, false, null]);
  await quiet.page.click("#drawBtn");
  await quiet.page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
  assert.equal(await quiet.page.evaluate(() => document.documentElement.dataset.early ?? null), null);
  await quiet.context.close();
});

// ---------------------------------------------------------------- only the page you're on
// Kuvert starts with Tonight alone (js/main.js, js/lazy.js). These open the app as a first visit finds it
// (`cold`), where every other test has the rest fetched first.

test("a first visit fetches Tonight and nothing of the other pages, and each page arrives when it is opened", async () => {
  const context = await newContext();
  const fetched = new Set();
  context.on("request", (r) => fetched.add(new URL(r.url()).pathname));
  const page = await openPage(context, "/", { cold: true });
  const foyerFiles = ["/js/views/foyer.js", "/js/foyer/hall.js", "/js/foyer/programme.js", "/assets/foyer/hall.svg", "/assets/foyer/directory.svg"];
  for (const late of [...foyerFiles, "/js/views/library.js", "/js/views/stats.js", "/js/views/diary.js", "/js/state/diary-words.js", "/js/views/settings.js", "/js/views/station.js", "/js/views/journeys.js", "/js/ui/dialogs.js", "/js/share/images.js", "/js/vendor/qrcode.js", "/js/data/ceremonies.js", "/js/i18n/sv.js", "/js/i18n/titles-sv.js", "/js/fun/seagal.js", "/js/fun/gala.js"])
    assert.ok(!fetched.has(late), late + " was fetched before anything asked for it");
  // What Kuvert knows about each film came just after the start, and the envelope didn't wait for it.
  for (const facts of ["/js/data/basics.js", "/js/data/posters.js"]) assert.ok(fetched.has(facts), facts);
  assert.deepEqual(await page.evaluate(() => ["foyer", "library", "stats", "diaryPage", "letters", "paperPage", "academyPage", "mapPage", "horsesPage", "settings", "station", "journeys", "post", "dialogs", "share"].filter((part) => window.kuvert.app[part].loaded)), []);
  // The line under every page says where the progress is kept, from the start: it is not Settings' to say.
  assert.equal(await page.textContent("#saveState"), "Saved in this browser · 0 watched");

  const pages = [
    ["foyer", "#toFoyer", "/js/views/foyer.js", "css-foyer", "#foyer .fj-entry"],
    ["library", 'a[data-route="library"]:visible', "/js/views/library.js", "css-library", "#list li"],
    ["stats", 'a[data-route="stats"]:visible', "/js/views/stats.js", "css-stats", "#led"],
    ["settings", 'a[data-route="settings"]:visible', "/js/views/settings.js", "css-settings", "#aboutVersion"],
    ["journeys", 'a[data-route="journeys"]:visible', "/js/views/journeys.js", "css-journeys", "#curatedGrid .collection-card"],
    ["tonight", 'a[data-route="tonight"]:visible', null, null, "#drawBtn"],
    ["station", "#toStation", "/js/views/station.js", "css-station", "#stDraw"],
  ];
  for (const [name, link, file, sheet, sign] of pages) {
    // (The Envelopes page shares its sheet with the film club, which Kuvert looks for by itself once the start is over.)
    if (sheet && name !== "journeys") assert.equal(await page.getAttribute("#" + sheet, "media"), "not all", name + "'s stylesheet is linked, not applied");
    await page.click(link);
    await page.waitForFunction((name) => window.kuvert.app.router.page === name, name);
    await page.waitForSelector(sign, { state: "visible" });
    if (file) assert.ok(fetched.has(file), file);
    if (name === "foyer") {
      await page.waitForFunction(() => document.querySelector("#fj-scene img")?.naturalWidth > 0 && document.querySelector(".fj-thumb use")?.getBBox().width > 0);
      for (const asset of foyerFiles) assert.ok(fetched.has(asset), asset);
      assert.equal(await page.getAttribute("#css-foyer-programme", "media"), "all");
    }
    if (sheet) assert.deepEqual(await page.evaluate((id) => [document.getElementById(id).media, !!document.getElementById(id).sheet], sheet), ["all", true], name + "'s stylesheet is on");
    assert.equal(await page.getAttribute("html", "data-page"), name);
  }
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("arriving at another page than Tonight: Tonight never shows, and the page comes up when its code is in", async () => {
  const { context, page, start } = await held({ width: 390, height: 844, returning: true, path: "/#stats", wait: () => document.querySelector(".appbar")?.getBoundingClientRect().height > 0 && document.getElementById("page-stats") });
  // Before the app has started: the frame of the app, and no Tonight.
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.page, getComputedStyle(document.getElementById("page-tonight")).display, document.querySelector(".appbar").getBoundingClientRect().height > 0]), ["stats", "none", true]);
  await start({ cold: true });
  assert.deepEqual(await page.evaluate(() => [window.kuvert.app.router.page, document.getElementById("page-stats").hidden, document.getElementById("page-tonight").hidden, location.hash]), ["stats", false, true, "#stats"]);
  await page.waitForSelector("#led", { state: "visible" });
  // And back to Tonight, which was there all along.
  await page.click('.tabbar a[data-route="tonight"]');
  await page.waitForSelector("#drawBtn", { state: "visible" });
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a page that can't be fetched says so and leaves you where you were; it opens when it can be", async () => {
  const context = await newContext();
  let down = true;
  await context.route("**/js/views/library.js", (route) => (down ? route.abort() : route.continue()));
  const page = await openPage(context, "/", { cold: true });
  await page.click('a[data-route="library"]:visible');
  await page.waitForSelector("#toast:not([hidden])");
  assert.equal(await page.textContent("#toastText"), "That page couldn't be fetched. Check your connection and try again.");
  assert.deepEqual(await page.evaluate(() => [window.kuvert.app.router.page, document.getElementById("page-tonight").hidden, location.hash]), ["tonight", false, "#tonight"]);
  // (A browser that asks for the script again gets it now. One that remembers it couldn't be fetched is
  // helped through by Kuvert starting again on that page: either way the Library is there.)
  down = false;
  await page.click('a[data-route="library"]:visible');
  await page.waitForFunction(() => window.kuvert?.settled && window.kuvert.app.router.page === "library");
  await page.waitForSelector("#list li", { state: "visible" });
  assert.deepEqual(page.problems.filter((p) => p.startsWith("pageerror")), [], "nothing was left unhandled");
  await context.close();
});

test("a browser that never asks twice for a script it couldn't fetch: Kuvert starts again on the page asked for, once it can be reached", async () => {
  const context = await newContext();
  // The script can't be had for as long as this page lives, whatever the connection does: as in a browser
  // that remembers the failure. A page started afresh gets it.
  let remembered = true,
    asked = 0;
  await context.route("**/js/views/stats.js", (route) => (++asked, remembered ? route.abort() : route.continue()));
  const page = await openPage(context, "/", { cold: true });
  await page.evaluate(() => (window.__first = true));
  page.on("framenavigated", () => (remembered = false));
  await page.click('a[data-route="stats"]:visible');
  await page.waitForSelector("#toast:not([hidden])");
  assert.equal(await page.textContent("#toastText"), "That page couldn't be fetched. Check your connection and try again.");
  // Once is no reason to start again: the page is as it was.
  await page.waitForTimeout(300);
  assert.deepEqual(await page.evaluate(() => [window.__first === true, window.kuvert.app.router.page]), [true, "tonight"]);
  // The second time, with Kuvert within reach: it starts again, on Stats.
  await page.click('a[data-route="stats"]:visible');
  await page.waitForFunction(() => window.__first === undefined && window.kuvert?.settled && window.kuvert.app.router.page === "stats");
  assert.equal(await page.evaluate(() => location.hash), "#stats");
  assert.ok(asked >= 2);
  await context.close();
});

test("Kuvert never starts again over something of yours, nor when it can't be reached, nor over and over; a visit that begins on a page it can't fetch begins on Tonight", async () => {
  // Here the script is gone for good, whatever is tried.
  const context = await newContext();
  await context.route("**/js/views/stats.js", (route) => route.abort());
  const page = await openPage(context, "/", { cold: true });
  const again = async () => {
    await page.evaluate(() => window.kuvert.app.toast.hide());
    await page.click('a[data-route="stats"]:visible');
    await page.waitForSelector("#toast:not([hidden])");
    await page.waitForTimeout(400);
    return page.evaluate(() => [window.__first === true, window.kuvert.app.router.page, location.hash]);
  };
  // A letter is being written on the diary's page: asked for twice and more, Stats can't be had, and the words stay.
  await page.evaluate(() => window.kuvert.app.router.show("diary"));
  await page.waitForFunction(() => window.kuvert.app.router.page === "diary");
  await page.fill("#letterText", "Dear me,");
  await page.evaluate(() => (window.__first = true));
  assert.deepEqual(await again(), [true, "diary", "#diary"]);
  assert.deepEqual(await again(), [true, "diary", "#diary"]);
  assert.deepEqual(await again(), [true, "diary", "#diary"]);
  assert.equal(await page.inputValue("#letterText"), "Dear me,");
  // Nothing of yours is under way, but Kuvert is out of reach altogether: the message stands, and the page with it.
  await page.fill("#letterText", "");
  let reachable = false;
  await context.route("**/manifest.webmanifest*", (route) => (reachable ? route.continue() : route.abort()));
  assert.deepEqual(await again(), [true, "diary", "#diary"]);
  // Within reach: it starts again, on Stats. Which still can't be had, so the visit begins on Tonight, and says why.
  reachable = true;
  await page.click('a[data-route="stats"]:visible');
  await page.waitForFunction(() => window.__first === undefined && window.kuvert?.settled && window.kuvert.app.router.page === "tonight");
  await page.waitForSelector("#toast:not([hidden])");
  assert.equal(await page.textContent("#toastText"), "That page couldn't be fetched. Check your connection and try again.");
  assert.deepEqual(await page.evaluate(() => [location.hash, document.documentElement.dataset.page, document.getElementById("page-tonight").hidden, document.querySelector('a[data-route="tonight"][aria-current="page"]') !== null]), ["#tonight", "tonight", false, true]);
  await page.waitForSelector("#drawBtn", { state: "visible" });
  // And not over and over: asked for again and again within the minute, the page stays as it is.
  await page.evaluate(() => (window.__first = true));
  assert.deepEqual(await again(), [true, "tonight", "#tonight"]);
  assert.deepEqual(await again(), [true, "tonight", "#tonight"]);
  assert.deepEqual(page.problems.filter((p) => p.startsWith("pageerror")), [], "nothing was left unhandled");
  await context.close();
});

test("what Tonight asks of the parts that arrive later is carried out when they do: the note, sharing, Settings, the passport", async () => {
  const context = await newContext({ welcomed: false });
  const page = await openPage(context, "/", { cold: true });
  // The welcome card's "import a list" opens Settings on that field.
  await page.click("#welcomeImport");
  await page.waitForFunction(() => window.kuvert.app.router.page === "settings" && document.activeElement?.id === "importList");
  await page.click('a[data-route="tonight"]:visible');
  // A film on the ticket: sharing it opens the Envelopes page's dialog, styled.
  await page.click("#drawBtn");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
  assert.match(await page.textContent('#pickFields [data-field="length"] dd'), /^\d+ min/, "the ticket waited for the film's facts");
  await page.click("#shareBtn");
  await page.waitForSelector("#journeyDialog[open]");
  assert.equal(await page.getAttribute("#css-journeys", "media"), "all");
  assert.equal(await page.locator("#journeyContent button").count(), 2);
  await page.click("#journeyClose");
  // Watched: the note opens its dialog.
  await page.click("#markBtn");
  await page.click("#wpMore");
  await page.click("#wpNoteBtn");
  await page.waitForSelector("#reviewDialog[open]");
  await page.fill("#reviewNote", "The ending.");
  await page.click("#saveReview");
  await page.waitForSelector("#reviewDialog", { state: "hidden" });
  assert.equal(await page.evaluate(() => Object.values(window.kuvert.app.store.p.reviews)[0].note), "The ending.");
  // The passport is kept with the Envelopes page, and its button stands on Stats.
  await page.click("#wpDone");
  await page.click('a[data-route="stats"]:visible');
  await page.click("#openPassport");
  await page.waitForSelector("#passportDialog[open]");
  assert.match(await page.textContent("#passportPrint"), /The ending\.|1 film|Cinema passport/i);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("SEAGAL's skin and Swedish are part of the first paint, though neither is fetched unless asked for", async () => {
  const seagal = await held({ width: 390, height: 844, returning: true, init: { "kuvert:mode": "seagal" }, wait: () => !!document.body && getComputedStyle(document.body).fontFamily.includes("Michroma") });
  assert.deepEqual(await seagal.page.evaluate(() => [document.documentElement.dataset.mode, document.getElementById("css-seagal").media]), ["seagal", "all"]);
  await seagal.start({ cold: true });
  // Its station hangs its own sign on the door there.
  assert.match(await seagal.page.textContent("#toStation"), /^The depot\s*Dark Territory$/);
  assert.deepEqual(await problems(seagal.page), []);
  await seagal.context.close();

  const swedish = await held({ width: 390, height: 844, returning: true, init: { "kuvert:lang": "sv" }, wait: () => document.documentElement.lang === "sv" });
  // Asked for before the app's own script runs, so they come with the rest and not after it.
  const asked = await swedish.page.evaluate(() => [...document.querySelectorAll('link[rel="modulepreload"]')].map((l) => l.getAttribute("href")));
  for (const file of ["js/i18n/sv.js", "js/i18n/journeys.js", "js/i18n/sv-more.js", "js/i18n/titles-sv.js"]) assert.ok(asked.includes(file), file);
  await swedish.start({ cold: true });
  assert.equal((await swedish.page.textContent('.tabs a[data-route="library"]')).trim(), "Bibliotek");
  assert.deepEqual(await problems(swedish.page), []);
  await swedish.context.close();
});
