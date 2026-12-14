// The station as the big screen (js/station/bigscreen.js): the board put up for the room, with tonight's
// film, when it starts and how the evening stands.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, problems } from "./helpers.mjs";

const ready = (page) => page.waitForFunction(() => window.kuvert.app.station.fontsReady && document.documentElement.dataset.page === "station" && !window.kuvert.app.station.busy);
// Up, all the way: the screen is marked the moment it starts going up, and the board is laid out again at
// its new size (and the focus put on Leave) only once the browser has answered the request for the whole
// screen (js/station/bigscreen.js, enter), which on a slow machine takes a moment.
const up = (page) =>
  page.waitForFunction(() => "screen" in document.documentElement.dataset && !window.kuvert.app.station.busy && window.kuvert.app.station.layout && document.activeElement?.id === "stScreenLeave");
const strip = (page) => page.evaluate(() => ["stTonightSv", "stTonightEn", "stTonightTitle", "stTonightWhen"].map((id) => document.getElementById(id).textContent));
/** The clock moves to `time`, and the station takes its next look at it. */
const at = async (page, time) => {
  await page.clock.setFixedTime(new Date(time));
  await page.evaluate(() => window.kuvert.app.station.tick());
};
/** The evening's plan for tonight's film, changed as the ticket on Tonight changes it (js/state/showtime.js). */
const plan = (page, how, ...args) =>
  page.evaluate(
    async ([how, args]) => {
      const showtime = await import("./js/state/showtime.js");
      const { store, list } = window.kuvert.app,
        key = "kuvert:evening:" + list.id,
        now = showtime.readPlan(localStorage, key, store.p.current);
      showtime.writePlan(localStorage, key, how === "starts" ? { ...now, starts: new Date(args[0]).getTime() } : showtime[how](now, ...args.map((a) => (typeof a === "string" ? new Date(a).getTime() : a))));
    },
    [how, args],
  );

test("the big screen: tonight's departure and when it leaves, the board at a room's size, and the boards in turn", async () => {
  const context = await newContext({ viewport: { width: 1280, height: 720 } });
  await context.clock.setFixedTime(new Date("2026-11-17T19:40:00"));
  const page = await openPage(context, "/");
  // A few arrivals, and tonight's film drawn on Tonight with a start time on its ticket.
  await page.evaluate(() => {
    const { store, catalog, stage } = window.kuvert.app;
    catalog.films.slice(40, 44).forEach((f, i) => {
      store.markSeen(f.id, true, { date: "2026-11-0" + (i + 1) });
      store.rate(f.id, 4);
    });
    stage.openFilm("1992-unforgiven");
  });
  await page.waitForSelector("#showtime:not([hidden])");
  await page.fill("#showAt", "20:30");
  await page.dispatchEvent("#showAt", "change");
  await page.click("#toStation");
  await ready(page);
  const before = await page.evaluate(() => ({ flap: window.kuvert.app.station.layout.cw, drawn: window.kuvert.app.station.drawn, strip: document.getElementById("stTonight").hidden }));
  assert.deepEqual([before.drawn, before.strip], [null, true], "the ticket is not on the board yet, and the strip is the big screen's");

  // Up it goes, from the keyboard. The page fills the screen, over the app's own bars.
  await page.focus("#stScreen");
  await page.keyboard.press("Enter");
  await up(page);
  await page.waitForFunction(() => !document.getElementById("stTicket").hidden || window.kuvert.app.station.drawn);
  await page.waitForFunction(() => !window.kuvert.app.station.busy);
  const filled = await page.evaluate(() => {
    const r = document.getElementById("page-station").getBoundingClientRect();
    return { box: [r.left, r.top, r.width, r.height], over: !!document.elementFromPoint(20, 12)?.closest("#page-station"), hiddenThings: [".st-leave", ".st-tagline", ".st-switch", ".st-dispense", ".st-toggles"].filter((s) => document.querySelector(s).checkVisibility()), flap: window.kuvert.app.station.layout.cw, focus: document.activeElement.id };
  });
  assert.deepEqual(filled.box, [0, 0, 1280, 720]);
  assert.equal(filled.over, true, "the app bar is under it");
  assert.deepEqual(filled.hiddenThings, []);
  assert.ok(filled.flap > before.flap, "larger flaps: " + before.flap + " → " + filled.flap);
  assert.equal(filled.focus, "stScreenLeave");
  // The ticket drawn on Tonight is printed onto the board, lit, at the time the evening starts; the trains after it leave after it.
  const board = await page.evaluate(() => {
    const { station, store } = window.kuvert.app;
    return { drawn: station.drawn?.film.id, current: store.p.current, hl: station.rows.map((r) => r.hl), times: station.rows.map((r) => r.time.getTime()), first: [...document.querySelectorAll("#stRows tr:first-child td")].map((td) => td.textContent) };
  });
  assert.equal(board.drawn, "1992-unforgiven");
  assert.deepEqual(board.hl, [true, false, false, false, false, false, false, false]);
  assert.deepEqual(board.first.slice(0, 3), ["20:30", "Unforgiven", "1992"]);
  assert.equal(board.times[0], new Date("2026-11-17T20:30:00").getTime());
  assert.deepEqual(board.times, [...board.times].sort((a, b) => a - b), "the board is in the order of its times");
  assert.ok(board.times[1] > board.times[0]);
  assert.deepEqual(await strip(page), ["Kvällens avgång", "Tonight's departure", "Unforgiven (1992)", "20:30 · om 50 min · in 50 min"]);

  // The minutes count down. And the boards take turns: a while has passed, so the arrivals are up.
  await at(page, "2026-11-17T20:29:20");
  assert.equal((await strip(page))[3], "20:30 · om 1 min · in 1 min");
  assert.equal(await page.evaluate(() => window.kuvert.app.station.kind), "arr");
  await page.waitForFunction(() => !window.kuvert.app.station.board.busy);
  assert.equal(await page.textContent("#stBoardSv"), "Ankomster");
  // Not yet time for the next turn.
  await at(page, "2026-11-17T20:29:40");
  assert.equal(await page.evaluate(() => window.kuvert.app.station.kind), "arr");
  // At the hour the train is boarding (the film waits for you), and the departures are back.
  await at(page, "2026-11-17T20:31:00");
  assert.equal((await strip(page))[3], "20:30 · Ombordstigning · Now boarding");
  assert.equal(await page.evaluate(() => window.kuvert.app.station.kind), "dep");
  assert.equal(await page.textContent("#stBoardSv"), "Avgångar");
  // A later start, set on the ticket: the strip, the board and the trains after it follow.
  await plan(page, "starts", "2026-11-17T21:00:00");
  await at(page, "2026-11-17T20:31:40");
  assert.equal((await strip(page))[3], "21:00 · om 29 min · in 29 min");
  const later = await page.evaluate(() => window.kuvert.app.station.rows.map((r) => r.time.getTime()));
  assert.equal(later[0], new Date("2026-11-17T21:00:00").getTime());
  assert.deepEqual(later, [...later].sort((a, b) => a - b));

  // Lights down: how much of the film is left and when it ends. An intermission counts down.
  await plan(page, "begin", "2026-11-17T21:00:00");
  await at(page, "2026-11-17T21:40:00");
  assert.equal((await strip(page))[3], "The film is on · 1 h 31 min left · it ends around 23:11");
  await plan(page, "pause", 10, "2026-11-17T21:40:00");
  await at(page, "2026-11-17T21:43:20");
  assert.equal((await strip(page))[3], "Intermission · back in 6:40");
  await plan(page, "resume", "2026-11-17T21:50:00");
  await at(page, "2026-11-17T21:50:00");
  assert.equal((await strip(page))[3], "The film is on · 1 h 31 min left · it ends around 23:21", "the end has moved by what the break took");

  // The controls step aside when nothing moves; under the keyboard they stay, and a move brings them back.
  await page.waitForFunction(() => "screenQuiet" in document.documentElement.dataset, null, { timeout: 8000 });
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".st-controls")).opacity), "1", "the keyboard is on the way out: it stays");
  await page.evaluate(() => document.activeElement.blur());
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".st-controls")).opacity === "0");
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("page-station")).cursor), "none");
  await page.mouse.move(300, 300);
  await page.waitForFunction(() => !("screenQuiet" in document.documentElement.dataset) && getComputedStyle(document.querySelector(".st-controls")).opacity === "1");

  // The film watched: the strip says there is none, and the draw button draws the next one up here.
  await page.evaluate(() => window.kuvert.app.store.markSeen("1992-unforgiven", true));
  await at(page, "2026-11-17T23:30:00");
  assert.deepEqual((await strip(page)).slice(2), ["No film drawn yet", "Draw tonight's film, and it goes up here."]);
  await page.mouse.move(340, 320);
  await page.click("#stDraw");
  await page.waitForFunction(() => window.kuvert.app.station.drawn && !window.kuvert.app.station.busy);
  await page.evaluate(() => window.kuvert.app.station.tick());
  const next = await page.evaluate(() => {
    const f = window.kuvert.app.store.currentFilm;
    return f.t + " (" + f.y + ")";
  });
  assert.equal((await strip(page))[2], next);
  assert.match((await strip(page))[3], /^\d\d:\d\d · om \d+ min · in \d+ min$/, "no start time set: the station's own");

  // The way out: the page is the station again, at its own size, and the keyboard is back on the button.
  await page.mouse.move(380, 340);
  await page.click("#stScreenLeave");
  assert.deepEqual(await page.evaluate(() => ["screen" in document.documentElement.dataset, document.getElementById("stTonight").hidden, document.getElementById("stScreenLeave").hidden, document.activeElement.id]), [false, true, true, "stScreen"]);
  await page.waitForFunction(() => !document.fullscreenElement);
  await page.waitForFunction((flap) => window.kuvert.app.station.layout.cw === flap, before.flap);
  assert.equal(await page.isVisible(".st-switch"), true);
  // Escape leaves it too: the browser takes the whole screen back, and the big screen goes with it. (Where
  // the browser never gave the whole screen, Escape is the station's own: back to the envelope.)
  await page.click("#stScreen");
  await up(page);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !("screen" in document.documentElement.dataset) && !document.fullscreenElement);
  assert.ok(["station", "tonight"].includes(await page.evaluate(() => document.documentElement.dataset.page)));
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the big screen with nothing drawn and nothing watched: the departures stay up, and it says what to do", async () => {
  const context = await newContext({ viewport: { width: 1280, height: 720 } });
  await context.clock.setFixedTime(new Date("2026-11-17T19:40:00"));
  const page = await openPage(context, "/#station");
  await ready(page);
  await page.click("#stScreen");
  await up(page);
  assert.deepEqual((await strip(page)).slice(2), ["No film drawn yet", "Draw tonight's film, and it goes up here."]);
  // No arrivals to show: the board does not turn over to an empty one.
  await at(page, "2026-11-17T19:41:00");
  assert.equal(await page.evaluate(() => window.kuvert.app.station.kind), "dep");
  assert.equal(await page.isVisible("#stDraw"), true);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the depot's big screen speaks the depot's language", async () => {
  const context = await newContext({ viewport: { width: 1280, height: 720 } });
  await context.clock.setFixedTime(new Date("2026-11-17T19:40:00Z"));
  await context.addInitScript(() => localStorage.setItem("kuvert:mode", "seagal"));
  const page = await openPage(context, "/#station");
  await ready(page);
  assert.equal((await page.textContent("#stScreen")).trim(), "War room");
  await page.click("#stScreen");
  await up(page);
  await page.click("#stDraw");
  await page.waitForFunction(() => window.kuvert.app.station.drawn && !window.kuvert.app.station.busy);
  await page.evaluate(() => window.kuvert.app.station.tick());
  const [kicker, under, , when] = await strip(page);
  assert.deepEqual([kicker, under], ["Tonight's target", ""]);
  assert.match(when, /^\d{4}Z · T-minus \d+ min$/);
  assert.equal((await page.textContent("#stScreenLeave")).trim(), "Stand down");
  assert.deepEqual(await problems(page), []);
  await context.close();
});
