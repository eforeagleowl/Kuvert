// GIGA, the hidden mode behind "for the unbothered." (js/fun/giga.js): the same app and the same progress
// in black and white, with three rules of its own. No drawing again, no intermission, whole stars only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, problems, started } from "./helpers.mjs";

const opened = (page) => page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);

test("GIGA: in through its link, the app in its own words, and out again with everything as it was", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  const page = await openPage(context, "/#settings");
  await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    catalog.films.slice(10, 13).forEach((f) => store.markSeen(f.id, true));
  });
  await Promise.all([page.waitForEvent("load"), page.click("#gigaLink")]);
  await started(page, { mode: "giga" });
  // The same list and the same progress, under its own name.
  assert.deepEqual(await page.evaluate(() => [window.kuvert.app.list.id, window.kuvert.app.store.p.seen.size, document.title]), ["builtin", 3, "GIGA — No rerolls"]);
  await page.evaluate(() => window.kuvert.app.router.show("tonight"));
  assert.equal(await page.textContent("#tonightTitle"), "GIGA");
  assert.equal(await page.textContent("#drawMain"), "Draw.");
  assert.match(await page.textContent("#drawSub"), /^\d+ left\.$/);
  // In place of Kuvert's cheer the tally carries a rank.
  assert.equal(await page.textContent("#tally .cheer"), "Enjoyer");
  // Black and white, in its one loud face.
  const look = await page.evaluate(() => ({ sheet: document.getElementById("css-giga").media, face: getComputedStyle(document.getElementById("tonightTitle")).fontFamily, ground: getComputedStyle(document.documentElement).backgroundColor }));
  assert.equal(look.sheet, "all");
  assert.match(look.face, /Anton/);
  assert.equal(await page.evaluate(() => document.fonts.load('40px "Anton"').then((faces) => faces.length > 0)), true, "its face is Kuvert's own file");
  assert.equal(await page.isVisible("#gigaLink"), false);

  // Out again: one tap, and Kuvert is as it was.
  await page.evaluate(() => window.kuvert.app.router.show("settings"));
  await Promise.all([page.waitForEvent("load"), page.click("#gigaLeave")]);
  await started(page);
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.mode ?? null, window.kuvert.app.store.p.seen.size, document.getElementById("css-giga").media, document.title.startsWith("Kuvert")]), [null, 3, "not all", true]);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("GIGA's rules: no drawing again and no setting aside, no intermission, whole stars", async () => {
  const context = await newContext({ viewport: { width: 1280, height: 900 } });
  await context.addInitScript(() => localStorage.setItem("kuvert:mode", "giga"));
  const page = await openPage(context, "/");
  await started(page, { mode: "giga" });
  await page.click("#drawBtn");
  await opened(page);
  const film = await page.evaluate(() => window.kuvert.app.store.p.current);
  // The ticket, in its words.
  assert.match(await page.textContent("#pickEyebrow"), /^Tonight's (film|winner)\.$/);
  assert.deepEqual(await page.$$eval("#pickFields dt", (names) => names.map((name) => name.textContent).slice(0, 2)), ["Year", "Length"]);
  assert.deepEqual(await page.evaluate(() => ["actNow", "actAfter", "actNot"].map((id) => document.querySelector("#" + id + " span").textContent)), ["Now", "After", "Never"]);
  // No setting aside; asking to draw again is refused, by the button and by the key, and counted.
  assert.equal(await page.isVisible("#skipBtn"), false);
  await page.click("#againBtn");
  assert.equal(await page.textContent("#toastText"), "A giga does not reroll.");
  await page.keyboard.press("Enter");
  assert.equal(await page.textContent("#toastText"), "The envelope has spoken.");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), film, "the film on the ticket is the film");
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:giga:refused")), "2");
  // Lights down has no intermission to offer.
  await page.waitForFunction(() => document.getElementById("lightsDown").textContent === "Lights.");
  await page.click("#lightsDown");
  await page.waitForSelector("#lightsDialog[open]");
  assert.equal(await page.isVisible("#lightsBreaks"), false);
  assert.equal(await page.textContent("#lightsBreakLabel"), "No intermission.");
  await page.click("#lightsUp");
  // The stub: a tap on the left half of the third star is three stars, and its word is one word.
  await page.waitForSelector("#watchedPanel:not([hidden])");
  assert.equal(await page.textContent("#wpHeading"), "Verdict.");
  // The first film watched earns a milestone, stamped on the stub in the same black ink as the rest (the
  // blue it is inked in elsewhere comes out a grey too faint for its small words here).
  await page.waitForSelector("#milestoneInkName", { state: "visible" });
  assert.deepEqual(await page.evaluate(() => [document.getElementById("milestoneInkName").textContent, getComputedStyle(document.getElementById("milestoneInkName")).color]), ["The first ticket", "rgb(10, 10, 10)"]);
  const third = await page.locator("#ticketStars .star").nth(2).boundingBox();
  await page.mouse.click(third.x + third.width * 0.25, third.y + third.height / 2);
  assert.equal(await page.evaluate((id) => window.kuvert.app.store.p.reviews[id].rating, film), 3);
  assert.equal(await page.textContent("#ratingWord"), "Solid.");
  await page.focus("#ticketStars");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.evaluate((id) => window.kuvert.app.store.p.reviews[id].rating, film), 4, "the arrows step a whole star");
  assert.equal(await page.textContent("#ratingWord"), "Based.");
  // Stats keeps what has been endured.
  await page.evaluate(() => window.kuvert.app.router.show("stats"));
  await page.waitForSelector("#sgRecord:not([hidden])");
  assert.match(await page.textContent("#sgRecord"), /Longest film endured: .+Weeks without flinching: \d+Rerolls refused: 2/);
  assert.deepEqual(await problems(page), []);
  await context.close();
});
