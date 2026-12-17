import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, nextProgress, openPage, problems, started, withoutShippedPosters } from "./helpers.mjs";

const illustrated = '#listView [data-view="illustrated"]';
const covers = "#list.as-prints .p-open";
const showing = (page, id) => page.waitForSelector(`#printViewer[open] .illustrated-film[data-block="${id}"]`);

test("Illustrated works without posters and remembers the Library view independently of the album", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  await withoutShippedPosters(context);
  const page = await openPage(context, "/#library");
  assert.equal(await page.isVisible('#listView [data-view="posters"]'), false);
  await page.click(illustrated);
  await page.waitForSelector(covers + " .illustrated-film");
  assert.equal(await page.locator(covers).count(), 275);
  assert.equal(await page.locator(covers + " img").count(), 0);
  await page.reload();
  await started(page);
  await page.waitForSelector(covers + " .illustrated-film");
  assert.equal(await page.getAttribute(illustrated, "aria-pressed"), "true");
  assert.equal(await page.locator("#albumEdition button").first().getAttribute("aria-pressed"), "true");
  await page.click("#shelfTab");
  await page.waitForSelector("#listView", { state: "hidden" });
  await page.click('#libraryTabs [data-f="all"]');
  await page.waitForSelector(covers);
  assert.deepEqual(await problems(page), []);
});

test("the viewer loops through the filtered prints, restores focus and only picks on request", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/#library");
  await page.click('#decs [data-key="dec-1970"]');
  await page.click('#shelfFilters [data-s="W"]');
  await page.click(illustrated);
  const first = covers + '[data-key="title-1970-patton"]';
  const before = await nextProgress(page);
  await page.locator(first).press("Enter");
  await showing(page, "1970-patton");
  await page.keyboard.press("ArrowLeft");
  await showing(page, "1979-kramer-vs-kramer");
  await page.keyboard.press("ArrowRight");
  await showing(page, "1970-patton");
  await page.keyboard.press("Escape");
  await page.waitForSelector(first + ":focus");
  assert.deepEqual(await nextProgress(page), before);
  await page.click(first);
  await page.click("#printPrev");
  await showing(page, "1979-kramer-vs-kramer");
  await page.click("#printNext");
  await page.click("#printNext");
  await showing(page, "1971-the-french-connection");
  await page.click("#printPick");
  // The dialog closes synchronously. Its exit transition can outlast the ticket's first paint.
  assert.equal(await page.locator("#printViewer").evaluate((dialog) => dialog.open), false);
  await page.waitForSelector('#posterWell [data-block="1971-the-french-connection"]');
  await page.waitForSelector("#printViewer", { state: "hidden", timeout: 3000 });
  assert.equal((await nextProgress(page)).current, "1971-the-french-connection");
  // With a ticket already open, the next pick skips the envelope reveal but still needs focus.
  await page.evaluate(() => window.kuvert.app.router.show("library"));
  await page.locator(first).press("Enter");
  await showing(page, "1970-patton");
  await page.locator("#printPick").press("Enter");
  await page.waitForSelector('#ticket:focus #posterWell [data-block="1970-patton"]');
  assert.deepEqual(await problems(page), []);
});

test("ticking a print and opening its watched ticket leaves tonight’s existing pick in place", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/#library");
  await page.evaluate(() => window.kuvert.app.store.pick("1976-rocky"));
  await page.click('#libraryTabs [data-f="all"]');
  await page.fill("#search", "Casablanca");
  await page.click(illustrated);
  const tick = '#list.as-prints [data-key="tick-1942-casablanca"]';
  await page.click(tick);
  await page.waitForSelector(tick + '[aria-pressed="true"]');
  assert.equal(await page.isVisible("#printViewer"), false);
  const before = await nextProgress(page);
  assert.equal(before.current, "1976-rocky");
  assert.deepEqual(before.seen, ["1942-casablanca"]);
  await page.click(covers + '[data-key="title-1942-casablanca"]');
  await showing(page, "1942-casablanca");
  assert.equal(await page.isDisabled("#printPrev"), true);
  assert.equal(await page.isDisabled("#printNext"), true);
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.textContent("#printTitle"), "Casablanca");
  assert.match(await page.textContent("#printSeen"), /Watched/);
  assert.equal(await page.textContent("#printPick"), "Open ticket");
  await page.click("#printPick");
  await page.waitForSelector("#ticket.watched");
  assert.match(await page.textContent("#pickTitle"), /Casablanca/);
  assert.deepEqual(await nextProgress(page), before);
  assert.deepEqual(await problems(page), []);
});

test("a premise search browses in page order and Back leaves no dialog over Tonight", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.router.show("library"));
  await page.fill("#search", "king");
  await page.click(illustrated);
  await page.waitForSelector("#list.as-prints .about-head");
  const order = await page.locator(covers).evaluateAll((buttons) => buttons.map((b) => b.dataset.key.slice("title-".length)));
  const firstAbout = await page.getAttribute("#list .about-head + li .p-open", "data-key");
  const index = order.indexOf(firstAbout.slice("title-".length));
  assert.ok(index > 0);
  await page.locator(covers).nth(index - 1).click();
  await page.click("#printNext");
  await showing(page, order[index]);
  assert.ok(await page.textContent("#printPremise"));
  await page.goBack();
  await page.waitForSelector("#page-tonight:not([hidden])");
  assert.equal(await page.locator("dialog[open]").count(), 0);
  assert.deepEqual(await problems(page), []);
});

test("a phone swipe follows the Swedish search results and keeps both titles", async (t) => {
  const context = await newContext({ viewport: { width: 360, height: 740 } });
  t.after(() => context.close());
  await context.addInitScript(() => localStorage.setItem("kuvert:lang", "sv"));
  const page = await openPage(context, "/#library");
  await page.fill("#search", "1975");
  await page.click(illustrated);
  const jaws = covers + '[data-key="title-1975-jaws"]';
  await page.waitForSelector(jaws);
  const ids = await page.locator(covers).evaluateAll((buttons) => buttons.map((b) => b.dataset.key.slice("title-".length)));
  assert.ok(ids.length > 1 && ids.every((id) => id.startsWith("1975-")));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.click(jaws);
  await showing(page, "1975-jaws");
  assert.match(await page.textContent("#printTitle"), /Hajen.*Jaws/);
  assert.ok(await page.locator("#printViewer").evaluate((el) => el.scrollWidth <= el.clientWidth));
  const client = await context.newCDPSession(page);
  await client.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  const art = await page.locator("#printViewer .print-art").boundingBox();
  const touch = (type, fraction) => client.send("Input.dispatchTouchEvent", {
    type, touchPoints: fraction ? [{ x: art.x + art.width * fraction, y: art.y + art.height / 2 }] : [],
  });
  await touch("touchStart", 0.8);
  await touch("touchMove", 0.5);
  await touch("touchMove", 0.2);
  await touch("touchEnd");
  await showing(page, ids[(ids.indexOf("1975-jaws") + 1) % ids.length]);
  await page.click("#printClose");
  await page.waitForSelector("#printViewer", { state: "hidden" });
  assert.equal(await page.inputValue("#search"), "1975");
  assert.deepEqual(await problems(page), []);
});
