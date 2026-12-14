import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, go, problems } from "./helpers.mjs";

test("Adjust counts tickets, remembers filters and opens up a draw without giving away a title", async (t) => {
  const context = await newContext({ viewport: { width: 360, height: 760 } });
  t.after(() => context.close());
  const page = await openPage(context, "/");
  page.setDefaultTimeout(8000);
  await page.click("#adjustPreferences");
  await page.selectOption("#runtimeLimit", "90");
  await page.waitForFunction(() => {
    const n = window.kuvert.app.store.units().length;
    return n > 0 && document.getElementById("donePreferences").textContent === "Keep " + n + " tickets";
  });
  await page.click("#ticketMath summary");
  assert.equal(await page.textContent("#ticketBreakdown dd:last-child"), String(await page.evaluate(() => window.kuvert.app.store.units().length)));
  await page.click("#saveFilters");
  await page.waitForSelector("#savedFilters button");
  await page.click("#clearFilters");
  await go(page, "/");
  await page.click("#adjustPreferences");
  await page.click("#savedFilters button:first-child");
  assert.equal(await page.inputValue("#runtimeLimit"), "90");
  await page.click("#adjustPreferences");
  await page.check("#shelfOnly");
  const offer = page.locator("#filterOptions button").first();
  await offer.waitFor();
  const expected = Number((await offer.locator("b").textContent()).split(" ")[0]);
  assert.equal(await page.evaluate(() => document.body.scrollWidth <= innerWidth), true);
  assert.equal(await page.evaluate(() => window.kuvert.app.store.units().length), 0);
  await offer.click();
  assert.equal(await page.evaluate(() => window.kuvert.app.store.units().length), expected);
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), null);
  assert.deepEqual(await problems(page), []);
});
