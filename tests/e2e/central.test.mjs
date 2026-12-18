import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, problems, started } from "./helpers.mjs";

const ready = (page) => page.waitForFunction(() => window.kuvert.app.station.fontsReady && document.querySelector(".cj-train"));
const printed = (page) => page.waitForFunction(() => !window.kuvert.app.station.busy && !document.getElementById("stTicket").hidden);

test("Centralstation: choose a scheduled train, keep its departure time, and start and pause the same evening", async (t) => {
  const ctx = await newContext();
  t.after(() => ctx.close());
  await ctx.clock.setFixedTime(new Date("2026-12-18T17:18:00"));
  const page = await openPage(ctx, "/#station");
  await ready(page);
  const [film, time] = await page.evaluate(() => {
    const { film, time } = window.kuvert.app.station.rows[2];
    return [film.id, time.getTime()];
  });
  const train = page.locator(".cj-train").nth(2);
  assert.equal(await train.getAttribute("data-film"), film);
  await train.click();
  await printed(page);
  const ticket = await page.evaluate(() => {
    const { store, station } = window.kuvert.app;
    return [store.p.current, station.drawn.film.id, station.drawn.time.getTime()];
  });
  assert.deepEqual(ticket, [film, film, time]);
  await page.waitForSelector("#stTicket .illustrated-film");
  await page.click("#stScreen");
  await page.waitForFunction(() => document.activeElement.id === "stScreenLeave");
  assert.equal(await page.locator(".cj-art .illustrated-film").count(), 1);
  await page.click("#stStart");
  await page.click("#stStart");
  assert.match(await page.innerText("#stTonightWhen"), /Intermission/);
  await page.click("#stStart");
  assert.match(await page.innerText("#stTonightWhen"), /The film is on/);
  await page.click("#stScreenLeave");
  assert.equal(await page.evaluate(() => document.activeElement.id), "stScreen");
  await page.click(".st-take");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  assert.equal(await page.evaluate(() => window.kuvert.app.stage.shown.id), film);
  assert.deepEqual(await problems(page), []);
});

test("The station map protects a sealed pick, issues the chosen ticket and edits its arrival in the journal", async (t) => {
  const ctx = await newContext();
  t.after(() => ctx.close());
  const page = await openPage(ctx, "/");
  await page.evaluate(() => {
    const { store, stage } = window.kuvert.app;
    store.pick("1959-ben-hur");
    stage.syncPick();
  });
  await page.click("#toStation");
  await ready(page);
  await page.click("#stMap");
  await page.click('.lk-stop[data-film="1942-casablanca"]');
  await page.click(".lk-info .btn");
  await page.click("#confirmNo");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), "1959-ben-hur");
  await page.click(".lk-info .btn");
  await page.click("#confirmYes");
  await printed(page);
  assert.equal(await page.innerText(".st-ttitle"), "Casablanca");
  assert.match(await page.textContent(".bj-route"), /Stockholm C.*Casablanca/);
  await page.click(".bj-watch");
  await page.waitForFunction(() => window.kuvert.app.store.p.seen.has("1942-casablanca"));
  await page.click("#toStation");
  await page.click("#stArr");
  await page.click(".bj-entry");
  await page.fill("#reviewNote", "The piano.");
  await page.click("#saveReview");
  await page.click("#stMap");
  await page.click(".lk-info .btn");
  await page.waitForSelector("#reviewDialog[open]");
  assert.equal(await page.inputValue("#reviewNote"), "The piano.");
  assert.deepEqual(await problems(page), []);
});

test("The Swedish hall keeps the device's lighting, season and board preferences without shifting the real clock", async (t) => {
  const ctx = await newContext({ viewport: { width: 320, height: 820 } });
  t.after(() => ctx.close());
  await ctx.clock.setFixedTime(new Date("2026-07-02T11:24:00"));
  await ctx.addInitScript(() => localStorage.setItem("kuvert:lang", "sv"));
  const page = await openPage(ctx, "/#station");
  await ready(page);
  assert.equal(await page.getAttribute(".st-hall", "data-season"), "summer");
  await page.click("#stSettings");
  await page.selectOption("#st-season", "winter");
  await page.selectOption("#st-light", "night");
  await page.getByLabel("Minska rörelse").check();
  await page.getByLabel("Klassisk tavla").check();
  await page.reload();
  await started(page);
  await ready(page);
  assert.equal(await page.getAttribute(".st-hall", "data-light"), "night");
  assert.equal(await page.getAttribute(".st-hall", "data-season"), "winter");
  assert.equal(await page.getAttribute(".st-hall", "data-still"), "true");
  assert.equal(await page.textContent(".st-hall-time"), "11.24");
  assert.equal(await page.isVisible("#stFlaps"), true);
  await page.click("#stMap");
  await page.waitForSelector(".lk-stop");
  assert.equal(await page.isVisible("#stFlaps"), false);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(await problems(page), []);
});
