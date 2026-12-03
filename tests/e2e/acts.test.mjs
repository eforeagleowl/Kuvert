// The evening in three acts (js/views/acts.js, js/state/showtime.js): a start time and a calendar entry
// before, lights down with a real intermission during, and the stub with one line to remember it by
// after. And what goes with it: the horse dressing for tonight's film, and a small buzz where a phone can.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { env, newContext, openPage, started, problems } from "./helpers.mjs";

const at = (context, time) => context.clock.setFixedTime(new Date(time));
const tick = (page) => page.evaluate(() => window.kuvert.app.acts.tick());
/** The screen's wake lock, counted: asked for, and given back. */
const countLocks = (context) =>
  context.addInitScript(() => {
    window.__locks = { asked: 0, released: 0 };
    Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request: async () => (window.__locks.asked++, { release: async () => void window.__locks.released++ }) } });
  });

test("before: a start time on the ticket says when it ends, and goes into a calendar entry", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  await at(context, "2026-11-17T19:40:00");
  const fetched = new Set();
  context.on("request", (r) => fetched.add(new URL(r.url()).pathname));
  const page = await openPage(context, "/", { cold: true });
  assert.ok(!fetched.has("/js/views/acts.js"), "nothing of it is fetched for a sealed envelope");
  assert.equal(await page.getAttribute("#css-acts", "media"), "not all");
  // A film on the ticket: the three acts arrive with it.
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1992-unforgiven"));
  await page.waitForSelector("#showtime:not([hidden])");
  assert.ok(fetched.has("/js/views/acts.js"));
  assert.equal(await page.getAttribute("#css-acts", "media"), "all");
  // No time set: the ticket says what it always said.
  assert.match(await page.textContent("#finishEstimate"), /^Start now · finishes around /);
  assert.equal(await page.isHidden("#showClear"), true);
  await page.fill("#showAt", "20:30");
  await page.dispatchEvent("#showAt", "change");
  await page.waitForFunction(() => /^Starts /.test(document.getElementById("finishEstimate").textContent));
  // 131 minutes from half past eight.
  const clock = (h, m) => page.evaluate(([h, m]) => new Date(2026, 10, 17, h, m).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).replace(/\s/g, " "), [h, m]);
  // (The ticket keeps a time on one line with a space that doesn't break: read here as a plain one.)
  assert.equal((await page.textContent("#finishEstimate")).replace(/\s/g, " "), "Starts " + (await clock(20, 30)) + " · finishes around " + (await clock(22, 41)));
  assert.equal(await page.isVisible("#showClear"), true);
  // It is kept through a reload, with the ticket.
  await page.reload();
  await started(page);
  await page.click("#drawBtn");
  await page.waitForSelector("#showtime:not([hidden])");
  assert.equal(await page.inputValue("#showAt"), "20:30");
  // The calendar entry: the film, at that time, for as long as it runs.
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#showCal")]);
  assert.equal(download.suggestedFilename(), "kuvert-film-night.ics");
  const ics = readFileSync(await download.path(), "utf8");
  for (const line of ["BEGIN:VEVENT", "SUMMARY:Film night: Unforgiven", "DTSTART:20261117T203000", "DTEND:20261117T224100", "END:VCALENDAR"]) assert.ok(ics.split("\r\n").includes(line), line + " in\n" + ics);
  // (A long line is folded onto the next, as the format asks: read here unfolded.)
  assert.match(ics.replace(/\r\n /g, ""), /DESCRIPTION:Unforgiven · 1992 · Clint Eastwood · 131 min\\nDrawn from the envelope with Kuvert\./);
  await page.waitForFunction(() => document.getElementById("toastText").textContent === "Calendar entry saved. Open it to add the evening to your calendar.");
  // Cleared: back to starting now.
  await page.click("#showClear");
  await page.waitForFunction(() => /^Start now/.test(document.getElementById("finishEstimate").textContent));
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:evening:builtin")), null);
  // Another film on the ticket has no plan of the first one's.
  await page.fill("#showAt", "21:00");
  await page.dispatchEvent("#showAt", "change");
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1942-casablanca"));
  await page.waitForFunction(() => document.getElementById("pickTitle").textContent.includes("Casablanca"));
  // (The row follows the ticket on the page's next frame.)
  await page.waitForFunction(() => document.getElementById("showAt").value === "");
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("kuvert:evening:builtin") || "{}").film ?? null), "1992-unforgiven", "the plan kept is still the first film's own");
  assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("during: lights down is a dark screen that stays awake, counts down, and keeps a real intermission", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  await countLocks(context);
  await at(context, "2026-11-17T20:00:00");
  const page = await openPage(context, "/");
  // A long one: 238 minutes.
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1939-gone-with-the-wind"));
  await page.waitForSelector("#showtime:not([hidden])");
  const minutes = await page.evaluate(() => window.kuvert.app.acts.minutes(window.kuvert.app.store.currentFilm));
  assert.ok(minutes >= 150, "a film long enough for an intermission: " + minutes);
  assert.equal((await page.textContent("#lightsDown")).trim(), "Lights down");
  await page.click("#lightsDown");
  await page.waitForSelector("#lightsDialog[open]");
  // The whole screen, nearly black; the film's name; how long is left.
  const look = await page.evaluate(() => {
    const d = document.getElementById("lightsDialog"),
      r = d.getBoundingClientRect(),
      rgb = getComputedStyle(d).backgroundColor.match(/\d+/g).map(Number);
    return { fills: r.width >= innerWidth && r.height >= innerHeight, dark: Math.max(...rgb) < 20, title: document.getElementById("lightsTitle").textContent, act: d.dataset.act };
  });
  assert.deepEqual(look, { fills: true, dark: true, title: "Gone with the Wind", act: "film" });
  const span = (m) => Math.floor(m / 60) + " h " + (m % 60) + " min";
  assert.equal(await page.textContent("#lightsClock"), span(minutes));
  assert.match(await page.textContent("#lightsNote"), /^left · it ends around /);
  assert.deepEqual(await page.evaluate(() => [window.__locks.asked, document.getElementById("lightsAwake").hidden]), [1, false], "the screen is kept awake");
  assert.equal(await page.isHidden("#lightsHalf"), true);
  // Forty minutes in.
  await at(context, "2026-11-17T20:40:00");
  await tick(page);
  assert.equal(await page.textContent("#lightsClock"), span(minutes - 40));
  // Past the middle of a long film, an intermission is offered.
  await at(context, new Date(new Date("2026-11-17T20:00:00").getTime() + (minutes / 2 + 1) * 60000).toISOString());
  await tick(page);
  assert.equal(await page.isVisible("#lightsHalf"), true);
  const left = minutes - Math.ceil(minutes / 2 + 1) + (Number.isInteger(minutes / 2) ? 0 : 1);
  // Ten minutes: a countdown, and the film stands still.
  const pausedAt = await page.evaluate(() => Date.now());
  await page.click("#lightsBreaks button:nth-child(2)");
  assert.deepEqual(await page.evaluate(() => [document.getElementById("lightsDialog").dataset.act, document.getElementById("lightsClock").textContent, document.getElementById("lightsKicker").textContent, document.getElementById("lightsBreak").hidden, document.getElementById("lightsResume").hidden]), ["pause", "10:00", "Paus", true, false]);
  await at(context, new Date(pausedAt + 200000).toISOString());
  await tick(page);
  assert.equal(await page.textContent("#lightsClock"), "6:40");
  assert.equal(await page.getAttribute("#lightsClock", "aria-label"), "Intermission: 6:40 left");
  // Stepping out of the dark and coming back: the evening is as it was, on the ticket too.
  await page.click("#lightsLeave");
  await page.waitForSelector("#lightsDialog", { state: "hidden" });
  assert.equal(await page.evaluate(() => window.__locks.released), 1, "the screen may sleep again");
  assert.match(await page.textContent("#finishEstimate"), /^The film is on · finishes around /);
  assert.equal((await page.textContent("#lightsDown")).trim(), "Back to the dark");
  await page.reload();
  await started(page);
  await page.click("#drawBtn");
  await page.waitForSelector("#showtime:not([hidden])");
  await page.click("#lightsDown");
  await page.waitForSelector("#lightsDialog[open]");
  assert.equal(await page.textContent("#lightsClock"), "6:40", "the break went on while the page was away");
  // Back to the film after six minutes in all: the end has moved by six, not ten.
  await at(context, new Date(pausedAt + 360000).toISOString());
  await page.click("#lightsResume");
  assert.equal(await page.evaluate(() => document.getElementById("lightsDialog").dataset.act), "film");
  const plan = await page.evaluate(() => JSON.parse(localStorage.getItem("kuvert:evening:builtin")));
  assert.deepEqual([plan.film, plan.paused, plan.pauseUntil], ["1939-gone-with-the-wind", 360000, null]);
  const watched = Math.floor((pausedAt + 360000 - new Date("2026-11-17T20:00:00").getTime() - 360000) / 60000);
  assert.equal(await page.textContent("#lightsClock"), span(minutes - watched));
  assert.ok(left >= minutes - watched - 1);
  // A break left to run out rings itself off and the film goes on.
  await page.click("#lightsBreaks button:nth-child(1)");
  await at(context, new Date(pausedAt + 360000 + 5 * 60000 + 1000).toISOString());
  await tick(page);
  assert.equal(await page.evaluate(() => document.getElementById("lightsDialog").dataset.act), "film");
  assert.equal(await page.textContent("#announcement"), "The intermission is over. The film goes on.");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("after: lights up is the stub, its stars, and one line to remember it by, which comes back a year on", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  await at(context, "2026-11-17T20:00:00");
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1992-unforgiven"));
  await page.waitForSelector("#showtime:not([hidden])");
  await page.click("#lightsDown");
  await page.waitForSelector("#lightsDialog[open]");
  await at(context, "2026-11-17T22:15:00");
  await tick(page);
  assert.equal(await page.textContent("#lightsClock"), "The end");
  assert.equal(await page.textContent("#lightsNote"), "Lights up when you are ready.");
  await page.click("#lightsUp");
  await page.waitForSelector("#lightsDialog", { state: "hidden" });
  // The stub: watched tonight, waiting for its stars, and asking for a line.
  await page.waitForSelector("#watchedPanel:not([hidden])");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.has("1992-unforgiven")), true);
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:evening:builtin")), null, "the evening's plan is done with");
  assert.equal(await page.isVisible("#wpLineWrap"), true);
  await page.keyboard.press("5");
  await page.fill("#wpLine", "Deserve's got nothing to do with it.");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "wpDone", "Enter moves on");
  assert.deepEqual(await page.evaluate(() => window.kuvert.app.store.p.reviews["1992-unforgiven"]), { note: "Deserve's got nothing to do with it.", rating: 5 });
  await page.click("#wpDone");
  // Coming back to the stub later, it is a note like any other: more can be written under the line, and
  // the line can be changed on the night without losing the rest.
  await page.evaluate(() => window.kuvert.app.store.saveReview("1992-unforgiven", { note: "Deserve's got nothing to do with it.\nWatched with Maja.", rating: 5 }));
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1992-unforgiven"));
  await page.waitForSelector("#watchedPanel:not([hidden])");
  assert.equal(await page.isHidden("#wpLineWrap"), true, "the line is asked for on the night itself");
  // A year on, to the day: Tonight remembers the film, its stars, and the line.
  await page.click("#wpDone");
  await at(context, "2027-11-17T19:00:00");
  await page.evaluate(() => window.kuvert.app.renderSoon());
  await page.waitForSelector("#onThisDay:not([hidden])");
  assert.match(await page.textContent("#onThisDay"), /^A year ago tonight you watched Unforgiven ★★★★★/);
  assert.equal(await page.textContent("#onThisDay .memory-line"), "Deserve's got nothing to do with it.");
  // In the diary: watched, starred, and the line written.
  assert.deepEqual(await page.evaluate(() => window.kuvert.app.diary.turns().map((turn) => turn.entries.map((e) => e.k).join("+"))), ["ticket", "seen+date+ticket", "stars+rank", "note", "note"]);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the horse notices tonight's film: a cowboy hat for a western, out of sight for a horror film, itself otherwise", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  await at(context, "2026-11-17T20:00:00");
  const page = await openPage(context, "/");
  const horse = () =>
    page.evaluate(() => {
      const el = document.getElementById("hast"),
        svg = el.querySelector("svg");
      return { wear: svg.dataset.wear || "", worn: [...svg.querySelectorAll(".h-wear")].map((g) => g.classList[1]).join(), hides: el.classList.contains("hides"), says: el.title.match(/Tonight.*$/)?.[0] || "", others: [...document.querySelectorAll("svg.dala:not([data-fixed])")].filter((s) => !s.closest("#hast")).map((s) => s.dataset.wear || "").filter(Boolean).join() };
    });
  assert.deepEqual(await horse(), { wear: "", worn: "", hides: false, says: "", others: "" });
  // A western.
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1992-unforgiven"));
  await page.waitForFunction(() => document.querySelector("#hast svg").dataset.wear === "film-western");
  assert.deepEqual(await horse(), { wear: "film-western", worn: "w-film-western", hides: false, says: "Tonight it wears a cowboy hat, for a western.", others: "" });
  assert.equal(await page.textContent("#horseSay"), "Howdy!");
  assert.equal(await page.textContent("#announcement"), "Tonight it wears a cowboy hat, for a western.");
  // The hat sits on its head, and nothing is pushed off the screen.
  const fit = await page.evaluate(() => {
    const hat = document.querySelector("#hast .h-wear").getBoundingClientRect(),
      body = document.querySelector("#hast .h-wood").getBoundingClientRect();
    return { onTheHead: hat.left < body.left + body.width / 2 && hat.top < body.top + body.height * 0.3 && hat.bottom > body.top, page: document.documentElement.scrollWidth <= innerWidth };
  });
  assert.deepEqual(fit, { onTheHead: true, page: true });
  // A horror film: nothing to wear. It hides.
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1973-the-exorcist"));
  await page.waitForFunction(() => document.getElementById("hast").classList.contains("hides"));
  assert.deepEqual(await horse(), { wear: "", worn: "", hides: true, says: "Tonight it hides: the film is a horror film.", others: "" });
  assert.equal(await page.textContent("#horseSay"), "Hu!");
  // A drama: itself again.
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1941-citizen-kane"));
  await page.waitForFunction(() => !document.getElementById("hast").classList.contains("hides"));
  assert.deepEqual(await horse(), { wear: "", worn: "", hides: false, says: "", others: "" });
  // The western again: the hat, and no second "Howdy!".
  await page.evaluate(() => (document.getElementById("horseSay").textContent = ""));
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1992-unforgiven"));
  await page.waitForFunction(() => document.querySelector("#hast svg").dataset.wear === "film-western");
  assert.equal(await page.textContent("#horseSay"), "");
  // The envelope closed: bare-headed.
  await page.click("#ticketClose");
  await page.waitForFunction(() => !document.querySelector("#hast svg").dataset.wear);
  // On a day the horse keeps, the day comes first: candles on Lucia, whatever the film.
  await at(context, "2026-12-13T19:30:00");
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1992-unforgiven"));
  await page.waitForFunction(() => document.querySelector("#hast svg").dataset.wear === "lucia");
  const title = await page.getAttribute("#hast", "title");
  assert.ok(title.includes("Today it wears a crown of candles, for Lucia.") && !title.includes("cowboy"), title);
  assert.equal((await horse()).others, "lucia,lucia", "as every horse on the page does");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("touch: a small buzz as the envelope opens and the stamp lands, where a phone can, unless turned off", async () => {
  const buzzing = async (init = {}) => {
    const context = await newContext({ viewport: { width: 390, height: 844 } });
    await context.addInitScript((init) => {
      window.__buzz = [];
      navigator.vibrate = (pattern) => (window.__buzz.push(pattern), true);
      for (const [key, value] of Object.entries(init)) localStorage.setItem(key, value);
    }, init);
    return { context, page: await openPage(context, "/") };
  };
  const evening = async (page) => {
    // The first film in the envelope each time: one that stands alone (a film of a series puts its next part
    // on the ticket when it is done, and the envelope stays open).
    await page.evaluate(() => (Math.random = () => 0));
    await page.click("#drawBtn");
    await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
    await page.click("#markBtn");
    await page.waitForSelector("#watchedPanel:not([hidden])");
    await page.keyboard.press("5");
    await page.waitForTimeout(400);
    return page.evaluate(() => window.__buzz);
  };
  // On by default: the seal, the tear, a stamp, the gold seal. No sound: that is still off unless asked for.
  const on = await buzzing();
  const felt = await evening(on.page);
  assert.ok(felt.length >= 3, "buzzes: " + JSON.stringify(felt));
  assert.ok(felt.flat().every((ms) => Number.isInteger(ms) && ms > 0 && ms <= 100), "each one short");
  // Settings has its switch (only where the device can buzz), and turning it off is the end of it.
  await on.page.click("#wpDone");
  await on.page.click('a[data-route="settings"]:visible');
  await on.page.waitForSelector("#paperTouch", { state: "attached" });
  assert.equal(await on.page.isHidden("#paperTouchWrap"), false);
  assert.equal(await on.page.isChecked("#paperTouch"), true);
  assert.equal(await on.page.isChecked("#paperSounds"), false);
  await on.page.locator('label:has(#paperTouch)').click();
  assert.equal(await on.page.evaluate(() => localStorage.getItem("kuvert:touch")), "off");
  await on.page.evaluate(() => (window.__buzz.length = 0));
  await on.page.click('a[data-route="tonight"]:visible');
  assert.deepEqual(await evening(on.page), []);
  assert.deepEqual(await problems(on.page), []);
  await on.context.close();
  // Turned off before: never a buzz. And at the depot there is none either.
  for (const init of [{ "kuvert:touch": "off" }, { "kuvert:mode": "seagal" }]) {
    const off = await buzzing(init);
    assert.deepEqual(await evening(off.page), [], JSON.stringify(init));
    await off.context.close();
  }
  // A device that can't buzz is not offered the switch.
  const plain = await newContext();
  await plain.addInitScript(() => delete Navigator.prototype.vibrate);
  const desk = await openPage(plain, "/#settings");
  await desk.waitForSelector("#paperSounds", { state: "attached" });
  assert.equal(await desk.isHidden("#paperTouchWrap"), true);
  await plain.close();
});
