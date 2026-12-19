// Three pages behind Stats' doors: Your Academy (js/views/academy.js), the line map (js/views/linemap.js)
// and the shelf of horses (js/views/horses.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newContext, openPage, started, problems } from "./helpers.mjs";

const toast = (page, like) => page.waitForFunction((source) => new RegExp(source).test(document.getElementById("toastText").textContent), like.source).then(() => page.textContent("#toastText"));
const shown = (page, name) => page.waitForFunction((n) => document.documentElement.dataset.page === n && !document.getElementById("page-" + n).hidden, name);
const frame = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

test("Stats gives the projector's runtime as one phrase, and the board answers to the keyboard", async () => {
  const context = await newContext({ viewport: { width: 360, height: 780 } });
  const page = await openPage(context, "/");
  await page.evaluate(async () => {
    const { store, catalog, router } = window.kuvert.app;
    store.markSeen(catalog.films[0].id, true);
    await router.show("stats");
  });
  await shown(page, "stats");
  const board = page.locator("#ledBoard");
  assert.equal(await board.getAttribute("role"), "img", "the animation isn't offered with reduced motion");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => window.kuvert.app.stats.render());
  assert.equal(await board.getAttribute("role"), "button");
  await board.press("Space");
  assert.ok(await board.locator(".flash").count() > 0);
  const clock = page.locator(".reel-clock");
  assert.equal(await clock.getAttribute("aria-hidden"), "true");
  const runtime = await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    return store.p.runtimes[catalog.films[0].id];
  });
  assert.equal(await page.textContent("#statsMetrics .sr-only"), Math.floor(runtime / 60) + " h " + runtime % 60 + " min");
  assert.deepEqual(await clock.locator(".reel-wheels").allTextContents(), [Math.floor(runtime / 60), runtime % 60].map((n) => String(n).padStart(2, "0")));
  assert.deepEqual(await problems(page), []);
  await context.close();
});

/** Every film on the current ballot has its own illustrated print. */
async function ballot(page, ceremony, state, titles) {
  const sheet = page.locator("#academyBallot");
  assert.equal(await page.inputValue("#academyYear"), String(ceremony));
  assert.equal(await sheet.getAttribute("data-year"), String(ceremony));
  assert.equal(await sheet.getAttribute("data-state"), state);
  assert.deepEqual(await sheet.locator(".ak-film .ak-caption strong").allTextContents(), titles);
  assert.equal(await sheet.locator(".ak-film .illustrated-film").count(), titles.length);
}

test("Your Academy: a year seen whole is yours to decide, and your vote is the verdict on the winner's stub", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const fetched = new Set();
  context.on("request", (r) => fetched.add(new URL(r.url()).pathname));
  const page = await openPage(context, "/", { cold: true });
  // Behind a door on Stats; fetched when it is opened.
  await page.click('.tabs a[data-route="stats"]');
  await shown(page, "stats");
  assert.ok(!fetched.has("/js/views/academy.js") && !fetched.has("/js/state/academy.js"));
  assert.ok(!fetched.has("/assets/academy/stage.svg"));
  assert.equal(await page.getAttribute("#css-academy", "media"), "not all");
  assert.equal(await page.getAttribute("#css-doors", "media"), "not all");
  // A postage stamp on each door, decorative so it adds nothing to the link's spoken name.
  assert.deepEqual(await page.$$eval('.doors .door-print[aria-hidden="true"]', (art) => art.map((s) => s.parentNode.dataset.route)), ["diary", "paper", "academy", "map", "horses"]);
  assert.ok(await page.evaluate(async () => {
    const { HORSE } = await import("./js/print/shapes.js");
    const coat = getComputedStyle(document.documentElement).getPropertyValue("--velvet").trim();
    return [...document.querySelectorAll("#doorHorses svg path")].some((p) => p.getAttribute("d") === HORSE.body && p.getAttribute("fill") === coat);
  }));
  await page.click("#doorAcademy");
  await shown(page, "academy");
  assert.ok(fetched.has("/js/views/academy.js"));
  assert.equal(await page.getAttribute("#css-academy", "media"), "all");
  await page.waitForFunction(() => performance.getEntriesByType("resource").some((r) => r.name.endsWith("/assets/academy/stage.svg")));
  assert.ok(fetched.has("/assets/academy/stage.svg"));
  assert.equal(await page.getAttribute("#css-doors", "media"), "all");
  // The keyboard is taken to the page's heading (on the frame after the page is in place).
  await page.waitForFunction(() => document.activeElement.id === "academyHeading");
  assert.equal(await page.getAttribute('.tabs a[data-route="stats"]', "aria-current"), "page", "it is one of Stats' pages");
  // Nothing watched: every year is still to watch, and says how.
  const { years, casablanca } = await page.evaluate(async () => {
    const { academyYears } = await import("./js/state/academy.js");
    const { store, catalog } = window.kuvert.app,
      all = academyYears(store.p, catalog),
      one = all.find((y) => y.winner.id === "1942-casablanca");
    return { years: all.length, casablanca: { c: one.c, year: one.year, films: one.films.map((f) => ({ id: f.id, t: f.t })) } };
  });
  assert.equal(await page.textContent("#academySummary"), "Watch every film of a year, and its Best Picture is yours to give.");
  assert.deepEqual(await page.$$eval("#academyShow button", (bs) => bs.map((b) => b.textContent + (b.getAttribute("aria-pressed") === "true" ? " ✓" : ""))), ["Every year " + years + " ✓", "Still to watch " + years]);
  assert.equal(await page.locator("#academyYear option").count(), years);
  assert.equal(await page.isHidden("#academyShare"), true);
  // Casablanca is a film of 1942 that won among the films of 1943: its year is 1943.
  const { c, films } = casablanca, [winner, rival] = films;
  const titles = films.map((f) => f.t);
  const choose = (id) => page.locator('[data-key="academy-' + c + '-' + id + '"]');
  const verdict = () => page.evaluate((id) => {
    const { verdicts, snubs } = window.kuvert.app.store.p;
    return [verdicts[id] ?? null, snubs[id] ?? null];
  }, winner.id);
  const sealed = page.locator("#academyBallot .ak-film:has(.ak-seal) .ak-caption strong");
  assert.equal(casablanca.year, 1943);
  await page.selectOption("#academyYear", String(c));
  await ballot(page, c, "watch", titles);
  assert.match(await page.textContent("#academyYear option:checked"), /1943/);
  assert.equal(await page.textContent("#academyBallot .ak-id"), "the 16th Academy Awards");
  assert.equal(await page.textContent("#academyBallot .ak-choice"), "0 of " + films.length + " films seen");
  assert.equal(await page.textContent('[data-key="academy-open-' + c + '"]'), "Open Casablanca");
  assert.equal(await page.isHidden("#ak-seal"), true);
  assert.equal(await page.isVisible("#academyBallot .ak-seal"), false);
  // The next film of a year goes on tonight's ticket from here.
  await page.click('[data-key="academy-open-' + c + '"]');
  await shown(page, "tonight");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), "1942-casablanca");

  // Every film of the year seen: it is yours to vote on, and the page opens on the years that are.
  await page.evaluate((ids) => ids.forEach((id) => window.kuvert.app.store.markSeen(id, true)), films.map((f) => f.id));
  await page.reload();
  await started(page);
  await page.evaluate(() => window.kuvert.app.router.show("academy"));
  await shown(page, "academy");
  assert.equal(await page.textContent("#academySummary"), "1 waiting for your vote");
  assert.deepEqual(await page.$$eval("#academyShow button", (bs) => bs.map((b) => b.textContent + (b.getAttribute("aria-pressed") === "true" ? " ✓" : ""))), ["Every year " + years, "To vote 1 ✓", "Still to watch " + (years - 1)]);
  await ballot(page, c, "vote", titles);
  assert.ok(await page.isDisabled("#ak-seal"));
  // Selecting a print is a draft. Only sealing it changes the winner's verdict.
  await choose(rival.id).click();
  assert.equal(await choose(rival.id).getAttribute("aria-pressed"), "true");
  assert.deepEqual(await verdict(), [null, null]);
  await page.click("#ak-seal");
  assert.equal(await toast(page, /^1943/), "1943: yours goes to " + rival.t + ".");
  assert.deepEqual(await verdict(), ["no", rival.id]);
  await ballot(page, c, "decided", [winner.t, rival.t]);
  assert.deepEqual(await sealed.allTextContents(), [rival.t]);
  assert.equal(await page.getAttribute('[data-key="academy-show-all"]', "aria-pressed"), "true");
  assert.equal(await page.textContent("#academySummary"), "1 year decided · 1 overturned");
  assert.equal(await page.getAttribute('[data-key="academy-change-' + casablanca.c + '"]', "aria-label"), "Change vote for 1943");
  // Changed: the films again, yours marked; the winner keeps it after all. The keyboard stays where it was.
  await page.focus('[data-key="academy-change-' + casablanca.c + '"]');
  await page.keyboard.press("Enter");
  await ballot(page, c, "vote", titles);
  assert.equal(await choose(rival.id).getAttribute("aria-pressed"), "true");
  assert.equal(await page.evaluate(() => document.activeElement.dataset.key), "academy-" + casablanca.c + "-" + rival.id, "the keyboard is on the film that has it");
  await choose(winner.id).click();
  await page.focus('[data-key="academy-leave-' + casablanca.c + '"]');
  await page.keyboard.press("Enter");
  await ballot(page, c, "decided", [winner.t, rival.t]);
  assert.deepEqual(await verdict(), ["no", rival.id]);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.key), "academy-change-" + casablanca.c);
  await page.click('[data-key="academy-change-' + casablanca.c + '"]');
  await choose(winner.id).press("Enter");
  assert.equal(await choose(winner.id).getAttribute("aria-pressed"), "true");
  assert.deepEqual(await verdict(), ["no", rival.id]);
  await page.press("#ak-seal", "Enter");
  assert.equal(await toast(page, /keeps it/), "1943: Casablanca keeps it.");
  assert.deepEqual(await verdict(), ["yes", null]);
  await ballot(page, c, "decided", [winner.t]);
  assert.deepEqual(await sealed.allTextContents(), [winner.t]);
  await frame(page);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.key), "academy-change-" + casablanca.c, "and stays on the ballot once it is decided");
  assert.equal(await page.textContent("#academySummary"), "1 year decided · 0 overturned");
  // The toast's Undo takes the vote back to what it was.
  await page.click("#undoBtn");
  await sealed.filter({ hasText: rival.t }).waitFor();
  assert.deepEqual(await verdict(), ["no", rival.id]);
  assert.deepEqual(await sealed.allTextContents(), [rival.t]);
  // Cleared: undecided again.
  await page.click('[data-key="academy-change-' + casablanca.c + '"]');
  await page.click('[data-key="academy-clear-' + casablanca.c + '"]');
  assert.equal(await toast(page, /undecided/), "1943 is undecided again.");
  assert.deepEqual(await verdict(), [null, null]);
  await ballot(page, c, "vote", titles);
  assert.equal(await page.getAttribute('[data-key="academy-show-all"]', "aria-pressed"), "true");
  assert.ok(await page.isDisabled("#ak-seal"));

  // A verdict given on a winner's stub decides its year here too, with no film named.
  await page.evaluate(() => {
    window.kuvert.app.store.markSeen("1976-rocky", true);
    window.kuvert.app.setVerdict("1976-rocky", "no", { quiet: true });
  });
  await frame(page);
  const rocky = await page.evaluate(() => window.kuvert.app.catalog.byId.get("1976-rocky").c);
  await page.selectOption("#academyYear", String(rocky));
  await ballot(page, rocky, "decided", ["Rocky"]);
  assert.match(await page.textContent("#academyBallot"), /Not Rocky/);
  assert.equal(await page.isHidden("#academyShare"), true);
  // Decide Casablanca's year again, and share the history: a picture, 1080 wide.
  await page.click('[data-key="academy-show-vote"]');
  assert.equal(await page.locator("#academyYear option").count(), 1);
  await ballot(page, c, "vote", titles);
  await choose(rival.id).click();
  await page.click("#ak-seal");
  await toast(page, /yours goes to/);
  assert.equal(await page.isVisible("#academyShare"), true);
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#academyShare")]);
  assert.equal(download.suggestedFilename(), "kuvert-my-academy.png");
  const png = readFileSync(await download.path());
  assert.equal(png.subarray(1, 4).toString("latin1"), "PNG");
  assert.equal(png.readUInt32BE(16), 1080, "the picture's width");
  assert.equal(await toast(page, /Picture saved/), "Picture saved as kuvert-my-academy.png.");
  assert.deepEqual(await problems(page), []);
});

test("Your Academy is for a list that follows an award: another list has no door to it", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  await page.evaluate(async () => {
    const { buildListDefinition, readCustomLists, writeCustomLists } = await import("./js/data/lists.js");
    const def = buildListDefinition({ id: "mine", name: "Mine", films: [{ title: "Casablanca", year: 1942 }, { title: "Rashomon", year: 1950 }, { title: "Ikiru", year: 1952 }] });
    const lists = readCustomLists(localStorage);
    lists[def.id] = def;
    writeCustomLists(localStorage, lists);
    localStorage.setItem("kuvert:activeList", "mine");
  });
  await page.reload();
  await started(page, { list: "mine" });
  await page.evaluate(() => window.kuvert.app.router.show("stats"));
  await shown(page, "stats");
  assert.deepEqual(await page.$$eval(".doors .door", (doors) => doors.filter((a) => a.checkVisibility()).map((a) => a.dataset.route)), ["diary", "paper", "map", "horses"]);
  // Asked for by its address all the same: the page says why it is empty.
  await page.evaluate(() => window.kuvert.app.router.show("academy"));
  await shown(page, "academy");
  assert.equal(await page.isVisible("#academyEmpty"), true);
  assert.equal(await page.isHidden("#academyBody"), true);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the line map: decades are lines, films are stations, directors run across, and the timetable does all the map does", async () => {
  const context = await newContext();
  const fetched = new Set();
  context.on("request", (r) => fetched.add(new URL(r.url()).pathname));
  // Asked for by its address on a first visit: the page arrives with its code.
  const page = await openPage(context, "/#map", { cold: true });
  await shown(page, "map");
  await page.waitForSelector("#mapArt svg");
  assert.ok(fetched.has("/js/views/linemap.js") && fetched.has("/js/state/linemap.js"));
  const map = await page.evaluate(() => {
    const { map } = window.kuvert.app.mapPage;
    return { w: map.w, stations: map.stations.length, decades: map.decades.map((d) => d.key), directors: map.directors.map((d) => ({ key: d.key, name: d.name, stations: d.stations })) };
  });
  assert.equal(map.stations, 275);
  assert.deepEqual(await page.evaluate(() => [document.querySelectorAll("#mapArt .map-station").length, document.querySelectorAll("#mapArt .map-decade").length, document.querySelectorAll("#mapArt .map-director").length]), [275, map.decades.length, map.directors.length]);
  assert.equal(await page.textContent("#mapSummary"), "0 of 275 stations visited");
  assert.equal(await page.getAttribute("#mapArt svg", "aria-label"), "The line map: 0 of 275 stations visited. The timetable under it lists every line and station.");
  assert.deepEqual(await page.$$eval("#mapArt .map-name", (names) => names.map((n) => n.textContent)), map.decades.map((d) => d + "s"));
  // On a laptop the whole map is in its frame; the stations' names are all on it.
  assert.deepEqual(await page.evaluate(() => [document.getElementById("mapArt").scrollWidth <= document.getElementById("mapArt").clientWidth, document.documentElement.scrollWidth <= innerWidth]), [true, true]);
  assert.equal(await page.evaluate(() => {
    const box = document.querySelector("#mapArt svg").getBoundingClientRect();
    return [...document.querySelectorAll("#mapArt .map-label")].filter((label) => ((r) => r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1)(label.getBoundingClientRect())).length;
  }), 0, "no station's name is cut off");

  // Watched films fill their stations in; tonight's ticket has a ring round its own.
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    for (const id of ["1927-wings", "1929-the-broadway-melody", "1975-jaws", "1993-schindler-s-list"]) store.markSeen(id, true);
    store.rate("1975-jaws", 4.5);
    store.pick("1942-casablanca");
  });
  await frame(page);
  assert.deepEqual(await page.$$eval("#mapArt .map-station.seen", (gs) => gs.map((g) => g.dataset.film).sort()), ["1927-wings", "1929-the-broadway-melody", "1975-jaws", "1993-schindler-s-list"]);
  assert.deepEqual(await page.$$eval("#mapArt .map-station.tonight", (gs) => gs.map((g) => g.dataset.film)), ["1942-casablanca"]);
  // Both films of the 1920s line: that line is travelled end to end.
  assert.equal(await page.textContent("#mapSummary"), "4 of 275 stations visited · 1 line travelled end to end");
  assert.deepEqual(await page.$$eval("#mapDecades .map-line.done", (bs) => bs.map((b) => b.textContent)), ["1920s2 of 2"]);

  // A station tapped on the map: its card, and its decade's line lit while the others dim.
  await page.locator('#mapArt [data-film="1975-jaws"] .map-hit').click();
  assert.equal(await page.isVisible("#mapCard"), true);
  assert.deepEqual([await page.textContent("#mapCardTitle"), await page.textContent("#mapCardNote"), await page.textContent("#mapCardOpen")], ["Jaws", "1975 · ★★★★½", "Open its stub"]);
  const spielberg = map.directors.find((d) => d.name === "Steven Spielberg");
  assert.deepEqual(await page.$$eval("#mapCardLines button", (bs) => bs.map((b) => b.textContent + (b.getAttribute("aria-pressed") === "true" ? " ✓" : ""))), ["1970s ✓", "Steven Spielberg"]);
  assert.deepEqual(await page.evaluate(() => [document.querySelectorAll("#mapArt .map-decade.on").length, document.querySelectorAll("#mapArt .map-decade.off").length, document.querySelector('#mapArt [data-film="1975-jaws"]').getAttribute("class")]), [1, map.decades.length - 1, "map-station change seen picked on"]);
  // The card stays on the screen, over the map.
  assert.ok(await page.evaluate(() => ((r) => r.top >= 0 && r.bottom <= innerHeight)(document.getElementById("mapCard").getBoundingClientRect())));
  // The director's line through it, from the card.
  await page.click("#mapCardLines button:nth-child(2)");
  assert.deepEqual(await page.evaluate(() => [document.querySelector("#mapArt .map-director.on") !== null, document.querySelectorAll("#mapArt .map-station.on").length]), [true, spielberg.stations.length]);
  assert.equal(await page.textContent("#mapStopsTitle"), "The Steven Spielberg line");
  assert.equal(await page.textContent("#mapStopsNote"), "2 of " + spielberg.stations.length + " stations visited.");
  assert.deepEqual(await page.$$eval("#mapStopsList li", (lis) => lis.map((li) => li.dataset.film ?? li.querySelector("button").dataset.key.slice(9))), spielberg.stations);
  assert.equal(await page.$eval("#mapStopsList li.picked", (li) => li.textContent), "Jaws 1975 · ★★★★½");
  // Its ticket (here its stub: the film is watched) opens from the card.
  await page.click("#mapCardOpen");
  await shown(page, "tonight");
  assert.equal(await page.evaluate(() => window.kuvert.app.stage.shown.id), "1975-jaws");

  // The timetable, from the keyboard: a line is picked, its stations listed in order, and one opened.
  await page.evaluate(() => window.kuvert.app.router.show("map"));
  await shown(page, "map");
  await page.click("#mapCardClose");
  assert.equal(await page.isHidden("#mapCard"), true);
  await page.focus('[data-key="map-line-1940"]');
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.dataset.key), "map-line-1940", "the keyboard stays on the line");
  assert.equal(await page.getAttribute('[data-key="map-line-1940"]', "aria-pressed"), "true");
  assert.equal(await page.textContent("#mapStopsTitle"), "The 1940s line");
  const forties = await page.$$eval("#mapStopsList li", (lis) => lis.map((li) => li.textContent));
  assert.ok(forties.length >= 15 && forties.includes("Casablanca 1942 · tonight's ticket"), forties.join(" | "));
  assert.deepEqual(forties.map((text) => +text.match(/ (\d{4})/)[1]), forties.map((text) => +text.match(/ (\d{4})/)[1]).sort((a, b) => a - b), "in the order the films were made");
  // Pressed again, the line is let go: the whole map is lit.
  await page.keyboard.press("Enter");
  assert.deepEqual(await page.evaluate(() => [document.getElementById("mapStops").hidden, document.querySelectorAll("#mapArt .off").length]), [true, 0]);
  await page.keyboard.press("Enter");
  await page.focus('[data-key="map-stop-1944-double-indemnity"]');
  await page.keyboard.press("Enter");
  await shown(page, "tonight");
  await page.waitForFunction(() => window.kuvert.app.store.p.current === "1944-double-indemnity");
  assert.deepEqual(await problems(page), []);
  await context.close();

  // On a phone the map keeps its size and its frame scrolls sideways; the page itself does not.
  const small = await newContext({ viewport: { width: 390, height: 844 } });
  const phone = await openPage(small, "/#map");
  await shown(phone, "map");
  await phone.waitForSelector("#mapArt svg");
  const sizes = await phone.evaluate(() => ({ svg: document.querySelector("#mapArt svg").getBoundingClientRect().width, frame: document.getElementById("mapArt").clientWidth, scroll: document.getElementById("mapArt").scrollWidth, page: document.documentElement.scrollWidth, label: parseFloat(getComputedStyle(document.querySelector("#mapArt .map-label")).fontSize) }));
  assert.ok(sizes.svg > 800 && sizes.scroll > sizes.frame && sizes.page <= 390 && sizes.label >= 9, JSON.stringify(sizes));
  await phone.locator('#mapArt [data-film="1930-all-quiet-on-the-western-front"] .map-hit').click();
  assert.equal(await phone.textContent("#mapCardTitle"), "All Quiet on the Western Front");
  // The card clears the tab bar.
  assert.ok(await phone.evaluate(() => document.getElementById("mapCard").getBoundingClientRect().bottom <= document.querySelector(".tabbar").getBoundingClientRect().top));
  assert.deepEqual(await problems(phone), []);
  await small.close();
});

test("a shelf of horses: one for every list, in its own colours, and the top shelf for a list watched to the end", async () => {
  const context = await newContext();
  await context.clock.setFixedTime(new Date("2026-11-18T20:00:00"));
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.router.show("stats"));
  await shown(page, "stats");
  await page.click("#doorHorses");
  await shown(page, "horses");
  // The first coat is only a preview until the first film is watched.
  const toCabinet = () => page.click('#horseRooms [data-room="cabinet"]');
  assert.equal(await page.locator("#horseWorkshop [data-paint]").count(), 6);
  assert.equal(await page.getAttribute("#horseWorkshop [aria-current=step]", "data-step"), "0");
  await page.click('[data-paint="falurod"]');
  await page.waitForSelector(".dh-preview");
  await page.click('[data-step="5"]');
  assert.equal(await page.textContent(".dh-caption"), "Preview · Gold");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.size), 0);
  await toCabinet();
  assert.equal(await page.textContent("#horsesSummary"), "One horse so far.");
  assert.equal(await page.isVisible("#horsesAlone"), true);
  assert.equal(await page.isHidden("#horsesTopBlock"), true);
  assert.equal(await page.getAttribute("#horsesStable li", "data-stage"), "0");
  assert.equal(await page.textContent("#horsesStable small"), "0 / 275 films");
  await page.click('[data-key="portrait-builtin"]');
  assert.equal(await page.locator("dialog[open]").getByText("View certificate").count(), 0);
  await page.keyboard.press("Escape");

  // Two more lists. One is watched to the end, with stars on every film; the other is begun.
  const open = async (id) => {
    await page.evaluate((id) => localStorage.setItem("kuvert:activeList", id), id);
    await page.reload();
    await started(page, { list: id });
  };
  await page.evaluate(async () => {
    const { buildListDefinition, readCustomLists, writeCustomLists } = await import("./js/data/lists.js");
    const lists = readCustomLists(localStorage);
    const noir = buildListDefinition({ id: "noir", name: "Six nights of noir", palette: "skog", films: [["Gun Crazy", 1950], ["Detour", 1945], ["The Big Heat", 1953], ["Night and the City", 1950], ["Laura", 1944], ["Out of the Past", 1947]].map(([title, year]) => ({ title, year })) });
    const begun = buildListDefinition({ id: "kurosawa", name: "Summer of Kurosawa", films: [["Seven Samurai", 1954], ["Rashomon", 1950], ["Ikiru", 1952], ["Ran", 1985]].map(([title, year]) => ({ title, year })) });
    lists[noir.id] = noir;
    lists[begun.id] = begun;
    writeCustomLists(localStorage, lists);
  });
  await open("noir");
  await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    catalog.films.forEach((f, i) => {
      store.markSeen(f.id, true, { date: "2026-06-0" + (i + 1) });
      store.rate(f.id, [5, 4, 4.5, 3, 5, 2.5][i]);
    });
  });
  await open("kurosawa");
  await page.evaluate(() => window.kuvert.app.store.markSeen(window.kuvert.app.catalog.films[0].id, true, { date: "2026-07-01" }));
  await open("builtin");
  // And a film watched here, so this list's horse has its coat.
  await page.evaluate(() => window.kuvert.app.store.markSeen("1942-casablanca", true));
  await page.evaluate(() => window.kuvert.app.router.show("horses"));
  await shown(page, "horses");
  await toCabinet();
  assert.equal(await page.textContent("#horsesSummary"), "3 horses. One has retired.");
  assert.equal(await page.isHidden("#horsesAlone"), true);
  const cards = await page.$$eval(".shelf-horse", lis => lis.map(li => [li.parentElement.id, li.dataset.list,
    li.dataset.stage, li.dataset.paint, li.querySelector("strong").textContent, li.querySelector("small").textContent]));
  const here = await page.evaluate(() => window.kuvert.app.store.p.seen.size);
  assert.ok(here >= 1 && here <= 5, "watched on this list: " + here);
  assert.deepEqual(cards, [
    ["horsesTop", "noir", "5", "skogsgron", "Six nights of noir", "6 Jun 2026"],
    ["horsesStable", "kurosawa", "2", "dalabla", "Summer of Kurosawa", "1 / 4 films"],
    ["horsesStable", "builtin", "1", "falurod", "Kuvert", here + " / 275 films"],
  ]);
  // The three carvings share an outline clip. Only the finished one has an inlaid border.
  const paint = await page.evaluate(async () => {
    const { PAINTS } = await import("./js/print/artisan.js");
    return [...document.querySelectorAll(".shelf-horse")].map(li => {
      const expected = PAINTS.find(p => p.id === li.dataset.paint);
      const coat = li.querySelector("svg > g > path:nth-of-type(2)")?.getAttribute("fill");
      const marks = li.querySelector("svg [clip-path] [clip-path]")?.children.length || 0;
      return [coat === expected.color, marks];
    });
  });
  assert.deepEqual(paint, [[true, 6], [true, 0], [true, 0]]);
  await page.click('[data-key="portrait-noir"]');
  const dialog = page.getByRole("dialog", { name: "Horse portrait · Six nights of noir" });
  assert.equal(await dialog.isVisible(), true);
  assert.match(await dialog.locator("svg").getAttribute("aria-label"), /6 FILMS WATCHED.*6 Jun 2026/);
  const [png] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: "Save PNG" }).click()]);
  assert.equal(png.suggestedFilename(), "kuvert-six-nights-of-noir-horse.png");
  const bytes = readFileSync(await png.path());
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [2160, 2700]);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await page.evaluate(() => document.activeElement.dataset.key), "portrait-noir");
  await page.click('[data-key="portrait-noir"]');
  await dialog.getByRole("button", { name: "View certificate" }).click();
  const certificate = page.getByRole("dialog", { name: "Certificate of completion · Six nights of noir" });
  const [file] = await Promise.all([page.waitForEvent("download"), certificate.getByRole("button", { name: "Save PNG" }).click()]);
  assert.equal(file.suggestedFilename(), "kuvert-six-nights-of-noir-certificate.png");
  const certificateBytes = readFileSync(await file.path());
  assert.deepEqual([certificateBytes.readUInt32BE(16), certificateBytes.readUInt32BE(20)], [3360, 2520]);
  await page.evaluate(() => { window.print = () => {
    window.printed = [document.documentElement.dataset.printing, document.querySelector("#printRoot svg").getAttribute("aria-label")];
  }; });
  await certificate.getByRole("button", { name: "Print certificate" }).click();
  assert.equal(await page.evaluate(() => window.printed[0]), "certificate");
  assert.match(await page.evaluate(() => window.printed[1]), /All 6 films watched.*6 Jun 2026/);
  await page.emulateMedia({ media: "print" });
  assert.deepEqual(await page.evaluate(() => [...document.body.children].filter(el => el.checkVisibility()).map(el => el.id || [el.tagName,el.className,getComputedStyle(el).display])), ["printRoot"]);
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString("latin1");
  assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length, 1);
  const [,, width, height] = pdf.match(/\/MediaBox\s*\[\s*([\d.\s]+)\]/)[1].trim().split(/\s+/).map(Number);
  assert.ok(width > height, "the certificate prints on a landscape page");
  await page.emulateMedia({ media: "screen" });
  await page.waitForFunction(() => !("printing" in document.documentElement.dataset));
  assert.equal(await page.locator("#printRoot svg").count(), 0);
  await certificate.getByRole("button", { name: "Horse portrait" }).click();
  // A horse opens its list.
  await Promise.all([page.waitForEvent("load"), page.click('[data-key="shelf-open-noir"]')]);
  await started(page, { list: "noir" });
  await page.evaluate(() => window.kuvert.app.router.show("horses"));
  await shown(page, "horses");
  await toCabinet();
  assert.deepEqual(await page.$$eval(".shelf-horse", (lis) => lis.map((li) => [li.dataset.list, li.classList.contains("open")])), [["noir", true], ["kurosawa", false], ["builtin", false]]);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("at the depot there are no horses: the shelf has no door, and the map speaks the depot's language", async () => {
  const context = await newContext();
  await context.addInitScript(() => localStorage.setItem("kuvert:mode", "seagal"));
  const page = await openPage(context, "/");
  await started(page, { mode: "seagal" });
  await page.evaluate(() => window.kuvert.app.router.show("stats"));
  await shown(page, "stats");
  assert.deepEqual(await page.$$eval(".doors .door", (doors) => doors.filter((a) => a.checkVisibility()).map((a) => [a.dataset.route, a.querySelector("strong").textContent])), [["diary", "Mission log"], ["paper", "Hard copy"], ["map", "Supply lines"]]);
  await page.click('.doors [data-route="map"]');
  await shown(page, "map");
  await page.waitForSelector("#mapArt svg");
  assert.equal(await page.textContent("#mapHeading"), "Supply lines");
  assert.equal(await page.evaluate(() => document.querySelectorAll("#mapArt .map-station").length), await page.evaluate(() => window.kuvert.app.catalog.films.length));
  assert.deepEqual(await problems(page), []);
  await context.close();
});
