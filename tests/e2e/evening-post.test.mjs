import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, started, problems, withoutShippedPosters } from "./helpers.mjs";

test("a page's heading does not take focus back from a control reached before the next frame", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/");
  const focused = await page.evaluate(async () => {
    await window.kuvert.app.router.show("station");
    document.getElementById("stScreen").focus();
    await new Promise(requestAnimationFrame);
    return document.activeElement.id;
  });
  assert.equal(focused, "stScreen");
  assert.deepEqual(await problems(page), []);
});

test("keeping a ticket and marking it straight from the envelope uses its evening, even after midnight", async (t) => {
  const context = await newContext({ viewport: { width: 320, height: 680 } });
  t.after(() => context.close());
  const page = await openPage(context, "/");
  await page.clock.setFixedTime(new Date("2026-12-15T01:15:00"));
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1942-casablanca"));
  await page.click("#saveForTonight");
  await page.waitForSelector("#watchedTonight");
  assert.equal(await page.textContent("#watchedTonight"), "Watched it on 14 Dec");
  assert.ok(!(await page.innerText("#page-tonight")).includes("Casablanca"));
  await page.click("#watchedTonight");
  await page.waitForSelector("#watchedPanel");
  assert.deepEqual(await page.evaluate(() => {
    const { seen, dates } = window.kuvert.app.store.p;
    return [seen.size, dates["1942-casablanca"], document.body.scrollWidth <= innerWidth];
  }), [1, "2026-12-14", true]);
  assert.deepEqual(await problems(page), []);
});

test("the counter opens its arithmetic by keyboard and reveal speed survives a reload", async (t) => {
  const context = await newContext({ viewport: { width: 320, height: 680 } });
  t.after(() => context.close());
  const page = await openPage(context, "/");
  await page.focus("#ticketInfo");
  await page.keyboard.press("Enter");
  await page.waitForSelector("#ticketBreakdown");
  assert.equal(await page.evaluate(() => document.activeElement.parentElement.id), "ticketMath");
  await page.evaluate(() => window.kuvert.app.router.show("settings"));
  await page.selectOption("#revealSpeed", "quick");
  await page.reload();
  await started(page);
  assert.equal(await page.inputValue("#revealSpeed"), "quick");
  assert.ok(await page.evaluate(() => window.kuvert.app.stage.instant), "reduced motion wins");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.equal(await page.evaluate(() => window.kuvert.app.stage.duration(1000)), 320);
  await page.selectOption("#revealSpeed", "instant");
  await page.evaluate(() => window.kuvert.app.router.show("tonight"));
  await page.click("#drawBtn");
  assert.ok(await page.isVisible("#ticket"));
  assert.equal(await page.locator(".seal-half").count(), 0);
  assert.deepEqual(await problems(page), []);
});

test("the stamp album follows dated watches across years and updates when a date is removed", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/#library");
  await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    for (const [i, date] of [null, "2025-05-09", "2026-05-10", "2026-09-01"].entries())
      store.markSeen(catalog.films[i].id, true, { date });
  });
  await page.click("#watchedArchive > summary");
  await page.click("#monthBook summary");
  await page.waitForSelector("#postageAlbum svg.postage-sheet");
  assert.equal(await page.locator("#postageAlbum svg.postage-sheet").count(), 12);
  assert.equal(await page.textContent("#postageTotal"), "2 / 12");
  await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    store.setDate(catalog.films[3].id, null);
  });
  await page.waitForFunction(() => document.getElementById("postageTotal").textContent === "1 / 12");
  assert.equal(await page.locator("#postageAlbum .collected").count(), 1);
  assert.deepEqual(await problems(page), []);
});

test("an illustrated ticket lights the room and prints on a shareable canvas offline", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  await withoutShippedPosters(context);
  await context.addInitScript(() => localStorage.setItem("kuvert:illustrated", "1"));
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1942-casablanca"));
  await page.waitForSelector('html[data-lit] #posterWell .illustrated-film[data-block="1942-casablanca"]');
  const result = await page.evaluate(async () => {
    const { share, stage, store } = window.kuvert.app;
    const img = await (await share.ready()).ticketCanvas(stage.shown);
    return [!!stage.artwork.printLight, img.toDataURL().startsWith("data:image/png"), store.p.seen.size];
  });
  assert.deepEqual(result, [true, true, 0]);
  assert.deepEqual(await problems(page), []);
});
