import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, problems } from "./helpers.mjs";

test("Foajén, Tonight and the full rematch ballot share one pair and a single verdict", async (t) => {
  const ctx = await newContext({ viewport: { width: 390, height: 840 } });
  t.after(() => ctx.close());
  const p = await openPage(ctx, "/#foyer");
  await p.click('[data-key="fj-to-rematch"]');
  await p.waitForSelector(".ak-vs");
  const pair = await p.evaluate(() => window.kuvert.app.rematch.current);
  assert.equal(await p.getAttribute("#academyBallot", "data-state"), "watch");
  await p.click("#ak-academy");
  await p.click("#ak-rematch");
  assert.deepEqual(await p.evaluate(() => window.kuvert.app.rematch.current), pair);
  // Watching the challenger first also updates the preview, though the next film stays the same.
  await p.evaluate(id => window.kuvert.app.store.markSeen(id, true), pair.rival);
  await p.waitForSelector(".rm-seen", { state: "attached" });
  assert.equal(await p.locator(".rm-seen").count(), 1);
  await p.evaluate(id => window.kuvert.app.store.markSeen(id, true), pair.winner);
  await p.waitForSelector("#ak-seal");
  await p.locator(".ak-film").last().click();
  assert.equal(await p.evaluate(id => window.kuvert.app.store.p.verdicts[id], pair.winner), undefined);
  await p.click("#ak-seal");
  await p.waitForSelector(".ak-seal");
  assert.deepEqual(await p.evaluate(id => {
    const { store, rematch } = window.kuvert.app;
    return [store.p.verdicts[id], store.p.snubs[id], rematch.current];
  }, pair.winner), ["no", pair.rival, null]);
  assert.equal(await p.getAttribute(".ak-film:has(.ak-seal) .illustrated-film", "data-block"), pair.rival);
  assert.equal(await p.getAttribute("#ak-academy", "aria-pressed"), "true");
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.click("#ak-rematch");
  await p.click("#academyBallot .ak-link");
  assert.equal(await p.evaluate(() => window.kuvert.app.rematch.current), null);
  assert.deepEqual(await problems(p), []);
});

test("An Academy draft expires on a different year or a new verdict and never replaces a sealed ticket silently", async (t) => {
  const ctx = await newContext();
  t.after(() => ctx.close());
  const p = await openPage(ctx, "/");
  await p.evaluate(async () => {
    const { store, catalog, router, stage } = window.kuvert.app;
    store.pick("1942-casablanca");
    stage.syncPick();
    for (const f of catalog.ceremonyFilms(58)) store.markSeen(f.id, true);
    await router.show("academy");
  });
  const choose = '[data-key="academy-58-1985-witness"]';
  await p.click(choose);
  await p.click('[data-key="academy-show-all"]');
  await p.selectOption("#academyYear", "49");
  await p.click('[data-key="academy-open-49"]');
  await p.click("#confirmNo");
  assert.equal(await p.evaluate(() => window.kuvert.app.store.p.current), "1942-casablanca");
  await p.selectOption("#academyYear", "58");
  assert.ok(await p.isDisabled("#ak-seal"));
  await p.click(choose);
  await p.evaluate(() => {
    const { store } = window.kuvert.app;
    const oldButton = document.querySelector("#ak-seal");
    store.judge("1985-out-of-africa", "yes");
    oldButton.click();
  });
  await p.waitForSelector(".ak-seal");
  assert.equal(await p.locator(".ak-film strong").first().textContent(), "Out of Africa");
  assert.equal(await p.evaluate(() => window.kuvert.app.store.p.verdicts["1985-out-of-africa"]), "yes");
  assert.deepEqual(await problems(p), []);
});
