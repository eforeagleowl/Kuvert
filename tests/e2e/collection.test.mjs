import { test } from "node:test";
import assert from "node:assert/strict";
import { openPage, problems, newContext, started } from "./helpers.mjs";
import { CURATED_COLLECTIONS } from "../../js/data/curated.js";

const hitchcock = CURATED_COLLECTIONS.find(pack => pack.id === "curated-hitchcock");
const hitch = '[data-pack="curated-hitchcock"]';

test("a programme picks a film, awards a stamp and follows corrections to the watch history", async t => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  t.after(() => context.close());
  const page = await openPage(context, "/#journeys");
  await page.click("#collectionMine");
  await page.waitForSelector(".col-empty");
  await page.click("#collectionDiscover");
  await page.click(hitch + " .col-look");
  assert.equal(await page.locator(".col-film").count(), hitchcock.films.length);
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:lists")), null, "Looking inside installs nothing");
  await page.locator(".col-film").last().click();
  await started(page, { list: hitchcock.id });
  const last = hitchcock.films.at(-1);
  await page.waitForSelector('#posterWell [data-block="' + last.id + '"]');
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  await page.evaluate(ids => {
    for (const id of ids) window.kuvert.app.store.markSeen(id, true);
  }, hitchcock.films.slice(0, -1).map(f => f.id));
  await page.click("#markBtn");
  await page.click(".ks-collection");
  await page.waitForSelector(".col-book .is-earned");
  assert.equal(await page.locator(".col-badge").count(), 5);
  assert.equal(await page.textContent(".col-badge.is-earned strong"), hitchcock.title.en);
  assert.match(await page.textContent(".col-book header"), /1 of 5/);
  await page.click(".col-badge.is-earned");
  await page.click(".col-quiet");
  await page.waitForSelector("#passportDialog[open]");
  assert.equal(await page.locator("#passportPrint .passport-stub").count(), hitchcock.films.length);
  await page.click("#passportClose");
  await page.click("#journeyClose");
  await page.click("#collectionMine");
  await page.waitForSelector(".col-stubs .illustrated-film");
  assert.equal(await page.locator(".col-stubs .illustrated-film").count(), hitchcock.films.length);
  await page.evaluate(id => window.kuvert.app.store.markSeen(id, false), last.id);
  await page.click("#collectionPassport");
  await page.waitForFunction(() => !document.querySelector(".col-badge.is-earned"));
  assert.match(await page.textContent(".col-book header"), /0 of 5/);
  assert.deepEqual(await problems(page), []);
});

test("the Swedish shelf shows films carried from other lists before installation", async t => {
  const context = await newContext({ viewport: { width: 320, height: 690 } });
  t.after(() => context.close());
  await context.addInitScript(() => localStorage.setItem("kuvert:lang", "sv"));
  const page = await openPage(context, "/");
  await page.evaluate(() => {
    const app = window.kuvert.app;
    app.store.markSeen("1940-rebecca", true);
    return app.router.show("journeys");
  });
  await page.click("#collectionMine");
  await page.waitForSelector(".col-stubs .illustrated-film");
  assert.equal(await page.textContent(".col-resume strong"), hitchcock.title.sv);
  assert.equal(await page.locator(".col-stubs .illustrated-film").count(), 1);
  await page.click(".col-resume");
  await page.waitForSelector(".col-programme");
  assert.equal(await page.textContent(".col-total"), "1 av 7 sedda");
  assert.equal(await page.locator(".col-film .icon:first-child").count(), 1);
  assert.equal(await page.evaluate(() => document.querySelector("#journeyDialog").scrollWidth <= document.querySelector("#journeyDialog").clientWidth), true);
  await page.click("#journeyClose");
  await page.click("#collectionPassport");
  assert.equal(await page.locator(".col-badge.is-earned").count(), 0);
  assert.deepEqual(await problems(page), []);
});
