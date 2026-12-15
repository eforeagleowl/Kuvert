import { test } from "node:test";
import assert from "node:assert/strict";
import { FILMS } from "../../js/data/catalogue.js";
import { newContext, openPage, problems, redBluePoster, servePosters, withFreshPosters, withoutShippedPosters } from "./helpers.mjs";

const winners = FILMS.filter((film) => film.s === "W").map((film) => film.id);
const premiere = [
  ...winners, "1985-the-color-purple", "1994-pulp-fiction", "2014-the-grand-budapest-hotel", "2016-la-la-land",
].sort();
const open = async (page, id) => {
  await page.evaluate((id) => window.kuvert.app.stage.openFilm(id), id);
  await page.waitForSelector(`#posterWell[data-print] [data-block="${id}"]`);
  await page.waitForSelector("#zoomArtwork");
};

test("every Best Picture winner and four more films have distinct prints offline, including watched tickets", async (t) => {
  const context = await newContext({ viewport: { width: 320, height: 720 } });
  t.after(() => context.close());
  await withoutShippedPosters(context);
  const page = await openPage(context, "/");
  const ids = await page.evaluate(async () => {
    const { hasPrint } = await import("./js/print/illustrated.js");
    return window.kuvert.app.catalog.films.filter(hasPrint).map((f) => f.id).sort();
  });
  assert.equal(winners.length, 98);
  assert.deepEqual(ids, premiere);
  await page.evaluate(() => window.kuvert.app.store.markSeen("1997-titanic", true, { date: "2026-01-01" }));
  const prints = new Set();
  for (const id of premiere) {
    await open(page, id);
    assert.equal(await page.isVisible("#switchArtwork"), false);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    // Exclude the shared frame and the seeded paper grain when comparing the designs.
    prints.add(await page.locator("#posterWell .illustrated-film").evaluate((svg) =>
      [...svg.children].slice(0, -2).map((el) => el.outerHTML).join("")));
  }
  assert.equal(prints.size, premiere.length);
  assert.deepEqual(await problems(page), []);
});

test("a print opens first, loads TMDB on request and switches back without changing the album or the draw", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  await withFreshPosters(context);
  const requests = [];
  context.on("request", (request) => {
    if (request.url().startsWith("https://image.tmdb.org/")) requests.push(request.url());
  });
  const posters = await servePosters(context, await redBluePoster());
  const page = await openPage(context, "/");
  const path = await page.evaluate(() => window.kuvert.app.store.posterPath("1985-the-color-purple"));
  posters.add(path);
  const state = () => page.evaluate(() => {
    const p = window.kuvert.app.store.p;
    return [p.current, p.seen.size, localStorage.getItem("kuvert:illustrated")];
  });
  const shareColour = () => page.evaluate(async () => {
    const { stage, share } = window.kuvert.app;
    const canvas = await (await share.ready()).ticketCanvas(stage.shown);
    return [...canvas.getContext("2d").getImageData(265, 528, 1, 1).data];
  });
  await open(page, "1985-the-color-purple");
  const show = page.getByRole("button", { name: "Show poster", exact: true });
  await show.waitFor();
  const expected = ["1985-the-color-purple", 0, null];
  assert.deepEqual(await state(), expected);
  const first = await shareColour();
  await page.click("#zoomArtwork");
  await page.waitForFunction(() => document.getElementById("lightImg").naturalWidth > 0);
  assert.match(await page.getAttribute("#lightImg", "src"), /^data:image\/svg/);
  await page.keyboard.press("Escape");
  await page.waitForSelector("#zoomArtwork:focus");
  assert.ok(!requests.some((url) => url.includes(path)), "no hidden copy of the poster");
  await show.press("Enter");
  const back = page.getByRole("button", { name: "Show artwork", exact: true });
  await back.waitFor();
  assert.equal(await page.isVisible("#poster"), true);
  assert.equal(await page.isVisible("#posterWell .illustrated-film"), false);
  assert.equal(requests.filter((url) => url.includes(path)).length, 1);
  assert.deepEqual(await shareColour(), [210, 30, 40, 255], "the shared ticket uses the chosen image");
  await page.click("#zoomArtwork");
  await page.waitForSelector("#lightbox[open]");
  assert.ok((await page.getAttribute("#lightImg", "src")).includes("/original" + path));
  await page.click("#closeLight");
  await back.click();
  await show.waitFor();
  assert.deepEqual(await shareColour(), first);
  await show.click();
  await back.waitFor();
  assert.equal(requests.filter((url) => url.includes(path) && url.includes("/w342/")).length, 1);
  await page.click("#saveForTonight");
  await page.click("#drawBtn");
  await show.waitFor();
  assert.equal(await page.isVisible("#poster"), false);
  assert.deepEqual(await state(), expected);
  assert.deepEqual(await problems(page), []);
});

test("a failed poster leaves the print visible and retryable in Swedish", async (t) => {
  const context = await newContext({ viewport: { width: 320, height: 720 } });
  t.after(() => context.close());
  await context.addInitScript(() => localStorage.setItem("kuvert:lang", "sv"));
  await withFreshPosters(context);
  const posters = await servePosters(context, await redBluePoster());
  const page = await openPage(context, "/");
  await open(page, "1942-casablanca");
  const show = page.getByRole("button", { name: "Visa affisch" });
  await show.click();
  await page.waitForFunction(() => document.getElementById("toast").textContent.includes("Affischen kunde inte hämtas"));
  assert.equal(await page.isVisible("#posterWell .illustrated-film"), true);
  posters.add(await page.evaluate(() => window.kuvert.app.store.posterPath("1942-casablanca")));
  await show.click();
  await page.getByRole("button", { name: "Visa motiv" }).waitFor();
  assert.equal(await page.isVisible("#poster"), true);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await open(page, "1994-pulp-fiction");
  assert.equal(await page.isVisible("#poster"), false);
  assert.deepEqual(await problems(page), []);
});
