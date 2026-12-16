import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, nextProgress, openPage, problems, started, withoutShippedPosters } from "./helpers.mjs";

test("the illustrated edition stays on this device across visits, with the same watch dates and ratings", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  await withoutShippedPosters(context);
  const page = await openPage(context, "/#library");
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    store.markSeen("1942-casablanca", true, { date: "2026-05-06" });
    store.rate("1942-casablanca", 4.5);
    store.markSeen("1975-jaws", true, { date: null });
  });
  await page.click("#watchedArchive > summary");
  const posters = page.locator("#albumEdition button").first(),
    illustrated = page.locator("#albumEdition button").last(),
    print = page.locator('#posterWall [data-film="1942-casablanca"] .illustrated-film');
  assert.equal(await posters.getAttribute("aria-pressed"), "true");
  assert.equal(await print.count(), 0);
  const progress = await nextProgress(page);
  await illustrated.click();
  assert.equal(await print.getAttribute("data-block"), "1942-casablanca");
  assert.equal(await page.locator("#posterWall .illustrated-film").count(), 2);
  assert.equal(await page.locator("#posterWall img").count(), 0);
  assert.equal(await page.locator("#posterWall .stamp-cancel[data-day]").getAttribute("data-day"), "06.05");
  assert.equal(await page.isVisible("#loadPosters"), false);
  assert.equal(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth), true);
  await page.reload();
  await started(page);
  if (!(await page.locator("#watchedArchive").evaluate((el) => el.open))) await page.click("#watchedArchive > summary");
  assert.equal(await illustrated.getAttribute("aria-pressed"), "true");
  await print.waitFor({ state: "visible" });
  await posters.click();
  assert.equal(await print.count(), 0);
  assert.equal(await page.textContent("#posterWallStatus"), "Connect TMDB in Settings for posters.");
  assert.deepEqual(await nextProgress(page), progress);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the same print in either language, and a print for a film Kuvert has never heard of", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  const result = await page.evaluate(async () => {
    const { illustratedFilm } = await import("./js/print/illustrated.js");
    // Imported films may have a different id. They still get an appropriate subject.
    const films = [
      ["2004-the-aviator", "flight"], ["1992-scent-of-a-woman", "rose"], ["1975-jaws", "sea"], ["1972-cabaret", "lamp"],
      ["2010-inception", "steps"], ["2010-black-swan", "moth"], ["1957-the-seventh-seal", "chess"],
      ["2001-the-lord-of-the-rings-the-fellowship-of-the-ring", "peaks"], ["1977-star-wars", "orbit"], ["2021-dune", "road"], ["1976-taxi-driver", "city"],
    ];
    const print = (film) => illustratedFilm(film).outerHTML;
    const film = { id: "1975-jaws", t: "Jaws" };
    return {
      same: print(film) === print({ ...film, t: "Hajen", orig: "Jaws" }),
      missing: films.filter(([id, subject]) => illustratedFilm({ id: "import-" + id, t: id.slice(5) }).dataset.block !== subject),
      custom: print({ id: "my-film", t: "My film" }) !== print({ id: "another-film", t: "Another" }),
    };
  });
  assert.deepEqual(result, { same: true, missing: [], custom: true });
  assert.deepEqual(await problems(page), []);
  await context.close();
});
