import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, started, problems } from "./helpers.mjs";

test("the Swedish workshop shares seasons, remembers paint and never promotes a preview", async (t) => {
  const context = await newContext({ viewport: { width: 320, height: 780 } });
  t.after(() => context.close());
  await context.addInitScript(() => localStorage.setItem("kuvert:lang", "sv"));
  const page = await openPage(context, "/#horses");
  const scene = page.locator("#horseWorkshop .dh-mural");
  await scene.waitFor();
  assert.equal(await page.textContent('[data-room="work"]'), "Verkstaden");
  await page.evaluate(() => window.kuvert.app.store.markSeen("1942-casablanca", true));
  await page.waitForSelector('[data-step="1"][aria-current=step]');
  const save = () => page.evaluate(() => localStorage.getItem("kuvert:v4"));
  const before = await save();
  for (const season of ["summer", "autumn", "spring", "winter"]) {
    await page.selectOption("#horseSeason", season);
    await scene.locator("img").evaluate(img => img.decode());
    assert.equal(await scene.getAttribute("data-season"), season);
    assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:station:season")), season);
  }
  assert.match(await scene.getAttribute("aria-label"), /julkrubba/);
  const palette = page.locator(".dh-chips button");
  assert.equal(await palette.count(), 6);
  for (const button of await palette.all()) {
    await button.click();
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    assert.equal(await button.evaluate(b => b === document.activeElement), true);
  }
  const chip = await page.locator(".dh-pigment").first().boundingBox();
  assert.equal(chip.width, chip.height);
  await page.locator('[data-key="horse-finish"]').press("Enter");
  assert.equal(await page.textContent(".dh-preview"), "Förhandsvisning");
  assert.equal(await page.getAttribute(".dh-stages [aria-current=step]", "data-step"), "1");
  assert.equal(await page.getAttribute(".dh-stages [aria-pressed=true]", "data-step"), "5");
  assert.equal(await save(), before);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.reload();
  await started(page);
  await scene.waitFor();
  assert.equal(await page.locator(".dh-preview").count(), 0);
  assert.equal(await scene.getAttribute("data-season"), "winter");
  assert.equal(await page.getAttribute(".dh-chips [aria-pressed=true]", "data-paint"), "midnatt");
  assert.equal(await page.getAttribute(".dh-stages [aria-pressed=true]", "data-step"), "1");
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("#hast .h-coat")).fill), "rgb(24, 35, 51)");
  await page.click('[data-room="cabinet"]');
  assert.equal(await page.getAttribute("#horsesStable li", "data-paint"), "midnatt");
  assert.equal(await page.getAttribute("#horsesStable li", "data-stage"), "1");
  await page.click('[data-key="portrait-builtin"]');
  assert.equal(await page.locator("dialog[open] .dh-facts").getByText("Midnatt").count(), 1);
  await page.getByRole("button", { name: "Till verkstaden" }).click();
  await scene.waitFor();
  assert.deepEqual(await problems(page), []);
});
