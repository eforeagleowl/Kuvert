import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, problems } from "./helpers.mjs";

async function visit(t, { swedish = false, date = "2026-12-18T17:18:00" } = {}) {
  const ctx = await newContext(swedish ? { viewport: { width: 320, height: 820 } } : {});
  t.after(() => ctx.close());
  await ctx.clock.setFixedTime(new Date(date));
  if (swedish) await ctx.addInitScript(() => localStorage.setItem("kuvert:lang", "sv"));
  return openPage(ctx, "/");
}

test("Foajén opens from Tonight, cycles notices and zooms the seasonal window without drawing", async (t) => {
  const page = await visit(t);
  await page.click("#toFoyer");
  await page.waitForSelector("#fj-doors");
  assert.equal(await page.locator(".fj-entry").count(), 12);
  assert.match(await page.getAttribute("#fj-scene", "aria-label"), /Nativity/);
  const first = await page.innerText(".fj-note");
  await page.click('[data-key="fj-next"]');
  assert.notEqual(await page.innerText(".fj-note"), first);
  await page.click('[data-key="fj-prev"]');
  assert.equal(await page.innerText(".fj-note"), first);
  await page.click("#fj-zoom");
  assert.equal(await page.getAttribute("#fj-zoom", "aria-expanded"), "true");
  await page.keyboard.press("Escape");
  assert.ok(await page.isVisible("#fj-doors"));
  await page.keyboard.press("Escape");
  await page.waitForSelector("#toFoyer");
  assert.ok(!await page.evaluate(() => window.kuvert.app.store.p.current));
  assert.deepEqual(await problems(page), []);
});

test("The foyer keeps a sealed title off the wall and opens the original ticket after browsing", async (t) => {
  const page = await visit(t);
  await page.evaluate(() => {
    const { store, stage } = window.kuvert.app;
    store.markSeen("1960-the-apartment", true, { date: "2026-12-17" });
    store.pick("1942-casablanca");
    stage.syncPick();
  });
  await page.click("#toFoyer");
  await page.waitForSelector(".fj-program .fj-seal");
  assert.doesNotMatch(await page.textContent("#foyer"), /Casablanca/);
  assert.match(await page.innerText(".fj-recent"), /The Apartment/);
  await page.click('[data-key="fj-gallery"]');
  await page.waitForSelector("#printViewer[open]");
  assert.match(await page.innerText("#printTitle"), /The Apartment/);
  await page.click("#printNext");
  await page.click("#printPick");
  await page.click("#confirmNo");
  assert.ok(await page.isVisible("#printViewer"));
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), "1942-casablanca");
  await page.click("#printClose");
  await page.click(".fj-program .fj-action");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  assert.equal(await page.evaluate(() => window.kuvert.app.stage.shown.id), "1942-casablanca");
  await page.click("#toFoyer");
  await page.waitForSelector(".fj-program .illustrated-film");
  assert.match(await page.innerText(".fj-program"), /Casablanca/);
  assert.match(await page.textContent("#fj-scene"), /Casablanca/);
  assert.deepEqual(await problems(page), []);
});

test("Choosing a gallery print replaces a sealed ticket only after confirmation", async (t) => {
  const page = await visit(t);
  await page.evaluate(() => {
    const { store, stage } = window.kuvert.app;
    store.pick("1959-ben-hur");
    stage.syncPick();
  });
  await page.click("#toFoyer");
  await page.click('[data-key="fj-gallery"]');
  await page.click("#printPick");
  await page.waitForSelector("#confirmDialog[open]");
  assert.match(await page.innerText("#confirmText"), /Casablanca/);
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), "1959-ben-hur");
  await page.click("#confirmYes");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), "1942-casablanca");
  assert.deepEqual(await problems(page), []);
});

test("Lucia and a personal anniversary share the Swedish foyer while its season follows the station", async (t) => {
  const page = await visit(t, { swedish: true, date: "2026-12-13T18:00:00" });
  await page.evaluate(() => window.kuvert.app.store.markSeen("1940-rebecca", true, { date: "2024-12-13" }));
  await page.click("#toFoyer");
  await page.waitForSelector(".fj-greeting");
  assert.match(await page.innerText(".fj-greeting"), /Glad Lucia!.*2 år med Kuvert!/s);
  await page.selectOption("#fj-season", "summer");
  await page.selectOption("#fj-light", "day");
  const layers = await page.locator("#fj-scene img").evaluateAll(async (imgs) => {
    await Promise.all(imgs.map(img => img.decode()));
    // Chromium can report the first cached URL for both fragments of occasions.svg.
    return imgs.map(img => new URL(img.src).hash);
  });
  assert.deepEqual(layers, ["#summer-day", "#lucia", "#anniversary"]);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.click('[data-key="fj-to-station"]');
  await page.click("#stSettings");
  assert.equal(await page.inputValue("#st-season"), "summer");
  assert.equal(await page.inputValue("#st-light"), "day");
  await page.selectOption("#st-season", "autumn");
  await page.click("#stSettingsDone");
  await page.click("#leaveStation");
  await page.click("#toFoyer");
  await page.waitForSelector('.fj-hall[data-season="autumn"]');
  assert.equal(await page.inputValue("#fj-season"), "autumn");
  assert.deepEqual(await problems(page), []);
});
