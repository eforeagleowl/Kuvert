import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, nextProgress, openPage, problems } from "./helpers.mjs";

const casablanca = "1942-casablanca";
const tabs = "#kv-close .ks-tabs button";
const addStamp = "#kv-close .ks-ticket .ks-primary";
const landed = ".ks-spread .ks-landing .ks-mount";

test("Kvällens slut keeps one watch, both notes and the half star as Casablanca becomes the hundredth stamp", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/");
  await page.clock.setFixedTime(new Date("2026-02-14T21:00:00"));
  await page.evaluate((id) => {
    const { store, catalog, stage } = window.kuvert.app;
    const earlier = catalog.films.filter((f) => f.id !== id).slice(0, 99);
    store.amend(earlier.map((f) => ({ f: f.id, k: "seen", v: true })), "progress");
    stage.openFilm(id);
  }, casablanca);
  await page.click("#markBtn");
  await page.waitForSelector("#ticketStars:focus");
  await page.keyboard.press("4");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.textContent("#kv-close .ks-ticket .ks-value b"), "4½");
  assert.equal(await page.textContent("#kv-close .ks-ticket .ks-date"), "14.02.26");

  const line = page.locator("#wpLine");
  const note = "Watched with Maja.\nWe both stayed for the credits.";
  const moment = "The piano in the café.";
  await line.fill("Watched with Maja.");
  await line.press("End");
  await line.press("Shift+Enter");
  await page.keyboard.insertText("We both stayed for the credits.");
  await line.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "wpDone");
  assert.deepEqual((await nextProgress(page)).reviews[casablanca], { rating: 4.5, note });
  await page.locator(tabs).nth(1).click();
  assert.equal(await line.inputValue(), "");
  await line.fill(moment);
  await page.locator(tabs).first().click();
  assert.equal(await line.inputValue(), note);

  const watched = await nextProgress(page);
  assert.equal(watched.seen.length, 100);
  assert.equal(watched.dates[casablanca], "2026-02-14");
  assert.deepEqual(watched.reviews[casablanca], { rating: 4.5, note, moment });
  assert.deepEqual(watched.rankings, [casablanca]);
  await page.click(addStamp);
  await page.waitForSelector(landed);
  assert.equal(await page.textContent(landed + " .ks-value b"), "4½");
  assert.equal(await page.textContent(".ks-award h2"), "Hundra filmer!");
  assert.match(await page.textContent(".ks-award p"), /Casablanca is the 100th film/);
  await page.click(".ks-award .ks-quiet");
  await page.waitForSelector("#kv-close .ks-ticket .ks-mount");
  assert.equal(await line.inputValue(), note);
  await page.click("#wpDone");
  await page.click(".ks-closing .ks-primary");
  const albumStamp = '#ka-pages .ka-film[data-film="1942-casablanca"] .ka-earned';
  await page.waitForSelector(albumStamp);
  assert.equal(new URL(page.url()).hash, "#album");
  assert.equal(await page.textContent(albumStamp + " .ka-value"), "4½");
  assert.equal(await page.textContent(albumStamp + " .ka-strike"), "14.02.26");
  assert.deepEqual(await nextProgress(page), watched);
  const watches = await page.evaluate((id) => window.kuvert.app.diary.turns()
    .flatMap((turn) => turn.entries).filter((e) => e.f === id && e.k === "seen").length, casablanca);
  assert.equal(watches, 1);
  assert.deepEqual(await problems(page), []);
});

test("on a Swedish phone with reduced motion, the first stamp fits and a moment can stand alone", async (t) => {
  const context = await newContext({ viewport: { width: 320, height: 680 } });
  t.after(() => context.close());
  await context.addInitScript(() => localStorage.setItem("kuvert:lang", "sv"));
  const page = await openPage(context, "/", { cold: true });
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await page.evaluate((id) => window.kuvert.app.stage.openFilm(id), casablanca);
  await page.click("#markBtn");
  await page.waitForSelector(addStamp);
  const labels = await page.locator(tabs).allTextContents();
  assert.deepEqual(labels.map((s) => s.trim()), ["Min anteckning", "Favoritögonblick"]);
  assert.ok(await fits());
  await page.locator(tabs).nth(1).click();
  await page.fill("#wpLine", "På flygplatsen.");
  await page.click(addStamp);
  await page.waitForSelector(landed);
  assert.equal(await page.textContent(".ks-award h2"), "Premiär!");
  assert.ok(await fits());
  await page.click(".ks-award .ks-primary");
  await page.waitForSelector(".ks-closing");
  assert.ok(await fits());
  const progress = await nextProgress(page);
  assert.deepEqual(progress.seen, [casablanca]);
  assert.deepEqual(progress.reviews[casablanca], { note: "", rating: null, moment: "På flygplatsen." });
  assert.deepEqual(await problems(page), []);
});

test("Undo during the stamp flight restores the draw, and the next part still opens once", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/");
  await page.evaluate((id) => window.kuvert.app.stage.openFilm(id), casablanca);
  await page.waitForSelector("#markBtn");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.click("#markBtn");
  await page.click(addStamp);
  await page.click("#undoBtn");
  await page.waitForSelector("#kv-close", { state: "hidden" });
  assert.equal((await nextProgress(page)).current, casablanca);
  assert.deepEqual((await nextProgress(page)).seen, []);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1972-the-godfather"));
  await page.click("#markBtn");
  await page.waitForSelector(addStamp);
  assert.match(await page.textContent("#wpDone"), /Next: The Godfather Part II/);
  await page.click(addStamp);
  await page.click(".ks-award .ks-primary");
  await page.waitForSelector("#markBtn");
  assert.equal(await page.textContent("#pickTitle"), "The Godfather Part II");
  assert.deepEqual((await nextProgress(page)).seen, ["1972-the-godfather"]);
  assert.deepEqual(await problems(page), []);
});

test("the last film hands off to the completed collection, even after a trip back to the ticket", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/");
  await page.evaluate((id) => {
    const { catalog, store, stage } = window.kuvert.app;
    store.amend(catalog.films.filter((f) => f.id !== id).map((f) => ({ f: f.id, k: "seen", v: true })), "progress");
    stage.openFilm(id);
  }, casablanca);
  await page.click("#markBtn");
  await page.click(addStamp);
  assert.equal(await page.textContent(".ks-award h2"), "Mästersamlingen!");
  await page.click(".ks-award .ks-quiet");
  assert.equal(await page.textContent("#wpDone"), "See your final ticket");
  await page.click("#wpDone");
  await page.waitForSelector("#finale");
  assert.equal(await page.isVisible("#kv-close"), false);
  await page.click("#finaleHorse");
  await page.waitForSelector("#horseWorkshop .dh-gilding");
  assert.equal(await page.textContent(".dh-heading [data-key=horse-finish]"), "Place in cabinet");
  await page.click('[data-key="horse-finish"]');
  await page.click("#horseArrival button");
  await page.waitForSelector("dialog.dh-certificate[open]");
  assert.match(await page.textContent("#horseProofTitle"), /Certificate of completion.*Kuvert/);
  assert.deepEqual(await problems(page), []);
});
