// The rematch (js/views/rematch.js): a winner drawn with a film it beat, both to watch, then the vote.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, started, problems } from "./helpers.mjs";

const watch = async (page) => {
  await page.click("#markBtn");
  await page.waitForSelector("#watchedPanel:not([hidden])");
  await page.click("#wpDone");
  await page.waitForFunction(() => !window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
};

test("a rematch: a winner and a film it beat, watched one after the other, and then your vote", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  const fetched = new Set();
  context.on("request", (r) => fetched.add(new URL(r.url()).pathname));
  const page = await openPage(context, "/", { cold: true });
  // The way in stands under the envelope's button; its code waits until it is asked for.
  assert.equal(await page.isVisible("#rematchLink"), true);
  assert.equal(await page.isHidden("#rematch"), true);
  assert.ok(!fetched.has("/js/views/rematch.js"));
  await page.evaluate(() => (Math.random = () => 0));
  await page.click("#rematchLink");
  await page.waitForSelector("#rematch:not([hidden])");
  assert.ok(fetched.has("/js/views/rematch.js"));
  const { winner, rival, ceremony } = await page.evaluate(() => {
    const { app } = window.kuvert,
      r = JSON.parse(localStorage.getItem("kuvert:rematch:builtin")),
      w = app.catalog.byId.get(r.winner);
    return { winner: { id: w.id, t: w.t }, rival: { id: r.rival, t: app.catalog.byId.get(r.rival).t }, ceremony: w.c };
  });
  assert.equal(await page.textContent("#rematchTitle"), winner.t + " or " + rival.t + "?");
  const nth = ceremony + (ceremony % 10 === 1 && ceremony !== 11 ? "st" : ceremony % 10 === 2 && ceremony !== 12 ? "nd" : ceremony % 10 === 3 && ceremony !== 13 ? "rd" : "th");
  assert.equal(await page.textContent("#rematchText"), winner.t + " beat " + rival.t + " at the " + nth + " Academy Awards. Watch them both, then say which should have won.");
  assert.deepEqual(await page.$$eval("#rematchActions button", (bs) => bs.map((b) => b.textContent)), ["Open " + winner.t, "Call it off"]);
  assert.equal(await page.isHidden("#rematchLink"), true, "one rematch at a time");
  // The first of the two goes on tonight's ticket, and is watched.
  await page.click("#rematchActions button");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), winner.id);
  await watch(page);
  await page.waitForFunction((title) => document.querySelector("#rematchActions button")?.textContent === "Open " + title, rival.t);
  assert.match(await page.textContent("#rematchText"), /One to go, then say which should have won\.$/);
  // Another evening: the rematch is where it was left.
  await page.reload();
  await started(page, { cold: true });
  await page.waitForSelector("#rematch:not([hidden])");
  assert.equal(await page.textContent("#rematchActions button"), "Open " + rival.t);
  await page.click("#rematchActions button");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  await watch(page);
  // Both seen: the vote.
  await page.waitForFunction(() => document.querySelectorAll("#rematchActions button").length === 3);
  assert.equal(await page.textContent("#rematchText"), "You have seen them both. The " + nth + " Academy Awards gave it to " + winner.t + ". Who gets it from you?");
  assert.deepEqual(await page.$$eval("#rematchActions button", (bs) => bs.map((b) => b.textContent)), [winner.t, rival.t, "Call it off"]);
  await page.click("#rematchActions button:nth-child(2)");
  await page.waitForFunction(() => /^Your verdict/.test(document.getElementById("toastText").textContent));
  assert.equal(await page.textContent("#toastText"), "Your verdict: " + rival.t + " should have won, not " + winner.t + ".");
  // It is a verdict like any other: in the save, where the original app reads it, and in the diary.
  assert.deepEqual(await page.evaluate((id) => [window.kuvert.app.store.p.verdicts[id], window.kuvert.app.store.p.snubs[id]], winner.id), ["no", rival.id]);
  assert.deepEqual(await page.evaluate(() => window.kuvert.app.diary.turns().at(-1).entries.map((e) => e.k)), ["verdict", "snub"]);
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:rematch:builtin")), null);
  assert.equal(await page.isHidden("#rematch"), true);
  assert.equal(await page.isVisible("#rematchLink"), true);
  // Stats lists it among the verdicts.
  await page.click('a[data-route="stats"]:visible');
  await page.waitForSelector("#verdictList li");
  assert.match(await page.textContent("#verdictList"), new RegExp(winner.t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  // The toast's Undo takes the vote back.
  await page.click("#undoBtn");
  await page.waitForFunction((id) => !window.kuvert.app.store.p.verdicts[id], winner.id);
  assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a rematch can be called off; a winner judged elsewhere ends it; the depot has none", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  await page.evaluate(() => (Math.random = () => 0));
  await page.click("#rematchLink");
  await page.waitForSelector("#rematch:not([hidden])");
  await page.click('#rematchActions button:has-text("Call it off")');
  await page.waitForFunction(() => document.getElementById("toastText").textContent === "The rematch is called off.");
  assert.deepEqual(await page.evaluate(() => [localStorage.getItem("kuvert:rematch:builtin"), document.getElementById("rematch").hidden, document.activeElement.id]), [null, true, "rematchLink"]);
  // Drawn again, and then its winner is judged from its own stub: the rematch has nothing left to ask.
  await page.click("#rematchLink");
  await page.waitForSelector("#rematch:not([hidden])");
  const winner = await page.evaluate(() => JSON.parse(localStorage.getItem("kuvert:rematch:builtin")).winner);
  await page.evaluate((id) => {
    const { store } = window.kuvert.app;
    store.markSeen(id, true);
    store.setVerdict(id, "yes");
  }, winner);
  await page.waitForFunction(() => document.getElementById("rematch").hidden);
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:rematch:builtin")), null);
  // With an open ticket the way in steps aside: one thing at a time.
  await page.click("#drawBtn");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  assert.equal(await page.isHidden("#rematchLink"), true);
  assert.deepEqual(await problems(page), []);
  await context.close();

  const depot = await newContext();
  await depot.addInitScript(() => localStorage.setItem("kuvert:mode", "seagal"));
  const there = await openPage(depot, "/");
  assert.deepEqual(await there.evaluate(() => [document.getElementById("rematchLink").hidden, document.getElementById("rematch").hidden]), [true, true]);
  await depot.close();
});
