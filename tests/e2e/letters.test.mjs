// Letters to yourself (js/views/letters.js): written and sealed on the diary's page, handed over on Tonight
// when their time has come, and read.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, started, problems } from "./helpers.mjs";

const shown = (page, name) => page.waitForFunction((n) => document.documentElement.dataset.page === n && !document.getElementById("page-" + n).hidden, name);
const toast = (page, like) => page.waitForFunction((source) => new RegExp(source).test(document.getElementById("toastText").textContent), like.source).then(() => page.textContent("#toastText"));
const list = (page) => page.$$eval("#letterList li", (lis) => lis.map((li) => [li.className, [...li.querySelectorAll("strong, span")].map((x) => x.textContent).join(" | "), [...li.querySelectorAll("button")].map((b) => b.textContent).join(" | ")]));
const watch = (page, from, to) => page.evaluate(([from, to]) => window.kuvert.app.catalog.films.slice(from, to).forEach((f) => window.kuvert.app.store.markSeen(f.id, true)), [from, to]);
const WORDS = "Dear me,\nBy now you have seen five of them. Was Casablanca as good as everyone says?\n\nDon't skip the long ones.";

test("a letter to yourself: sealed on the diary's page, handed over on Tonight when its time has come, and read", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  await context.clock.setFixedTime(new Date("2026-12-03T19:40:00"));
  const fetched = new Set();
  context.on("request", (r) => fetched.add(new URL(r.url()).pathname));
  const page = await openPage(context, "/", { cold: true });
  await watch(page, 30, 33);
  assert.ok(!fetched.has("/js/views/letters.js"));
  await page.evaluate(() => window.kuvert.app.router.show("diary"));
  await shown(page, "diary");
  assert.ok(fetched.has("/js/views/letters.js"), "the letters come with the diary's page");
  // What a letter can wait for, from where the list stands: three films watched of 275.
  assert.deepEqual(await page.$$eval("#letterOpens option", (os) => os.map((o) => o.textContent)), ["At the 5th film", "At the 10th film", "At the 25th film", "At the halfway mark: the 138th film", "When the last film is watched", "A year from today: 3 Dec 2027"]);
  // Nothing written: nothing sealed.
  await page.click("#letterSeal");
  assert.deepEqual(await list(page), []);
  // Written and sealed. It is out of plain sight where it is kept, and the page doesn't show it either.
  await page.fill("#letterText", WORDS);
  await page.click("#letterSeal");
  assert.equal(await toast(page, /^Sealed/), "Sealed. Kuvert hands it to you when its time has come.");
  await page.waitForSelector("#letterList li");
  assert.deepEqual(await list(page), [["letter sealed", "Sealed 3 Dec 2026 | It opens at the 5th film: 2 films to go.", "Tear it up"]]);
  assert.equal(await page.inputValue("#letterText"), "");
  assert.equal(await page.textContent("#lettersNote"), "1 sealed");
  const kept = await page.evaluate(() => localStorage.getItem("kuvert:diary:builtin"));
  assert.ok(kept.includes('"k1:') && !kept.includes("Casablanca as good") && !(await page.textContent("#page-diary")).includes("Casablanca as good"));
  const id = await page.evaluate(() => window.kuvert.app.diary.letters()[0].id);
  // Its time has not come: it can't be opened, and Tonight has nothing to hand over.
  await page.evaluate((id) => window.kuvert.app.letters.open(id), id);
  assert.equal(await page.evaluate(() => document.getElementById("letterDialog").open), false);
  await page.evaluate(() => window.kuvert.app.router.show("tonight"));
  await shown(page, "tonight");
  assert.equal(await page.isHidden("#letterReady"), true);

  // The fifth film is watched on tonight's ticket. While the stub is up the letter waits; with the envelope closed it is there.
  await watch(page, 33, 34);
  // (The draw is pinned to the first film left, which stands alone: after the first part of a series the
  // stub's button leads on to the next part, and the envelope stays open on it.)
  await page.evaluate(() => (Math.random = () => 0));
  await page.click("#drawBtn");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  await page.click("#markBtn");
  await page.waitForSelector("#watchedPanel:not([hidden])");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.size), 5);
  assert.equal(await page.isHidden("#letterReady"), true, "not over an open stub");
  await page.click("#wpDone");
  await page.waitForFunction(() => !window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  await page.waitForSelector("#letterReady:not([hidden])");
  assert.equal((await page.textContent("#letterReadyText")).trim(), "You wrote it on 3 Dec 2026. Its time has come.");
  // Another evening: it is still waiting. Opened, it is read as it was written.
  await page.reload();
  await started(page, { cold: true });
  await page.waitForSelector("#letterReady:not([hidden])");
  await page.click("#letterReadyOpen");
  await page.waitForSelector("#letterDialog[open]");
  assert.equal(await page.textContent("#letterTitle"), "A letter from yourself");
  assert.equal(await page.textContent("#letterWhen"), "Written 3 Dec 2026, with 3 films watched.");
  assert.deepEqual(await page.$$eval("#letterBody p", (ps) => ps.map((p) => p.textContent)), ["Dear me,", "By now you have seen five of them. Was Casablanca as good as everyone says?", "Don't skip the long ones."]);
  assert.equal(await page.evaluate(() => document.activeElement.id), "letterClose");
  // On paper, in ink: readable.
  assert.deepEqual(await page.evaluate(() => [getComputedStyle(document.getElementById("letterDialog")).backgroundColor, getComputedStyle(document.getElementById("letterBody")).color]), ["rgb(243, 235, 217)", "rgb(23, 38, 58)"]);
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.getElementById("letterDialog").open), false);
  await page.waitForSelector("#letterReady", { state: "hidden" });

  // On the diary's page it is an opened letter, to read again; and the evenings say what happened.
  await page.evaluate(() => window.kuvert.app.router.show("diary"));
  await shown(page, "diary");
  assert.deepEqual(await list(page), [["letter opened", "Opened 3 Dec 2026 | Written 3 Dec 2026.", "Read it again | Throw it away"]]);
  assert.equal(await page.textContent("#lettersNote"), "All opened");
  const said = await page.$$eval("#diaryDays li", (lis) => lis.map((li) => li.textContent));
  assert.ok(said.some((line) => line.includes("Wrote a letter to yourself")) && said.some((line) => line.includes("Opened a letter from yourself")), said.join(" | "));
  await page.click('[data-key="letter-read-' + id + '"]');
  await page.waitForSelector("#letterDialog[open]");
  assert.equal(await page.$$eval("#letterBody p", (ps) => ps.length), 3);
  await page.keyboard.press("Escape");
  await page.waitForSelector("#letterDialog", { state: "hidden" });
  // A step back takes back the latest turn of yours, never a letter.
  await page.keyboard.press("Control+z");
  await toast(page, /^Stepped back/);
  assert.equal(await page.evaluate(() => window.kuvert.app.diary.letters().filter((l) => l.opened).length), 1);

  // Two more: one for a year from today, one for the end, which is torn up unread.
  await page.fill("#letterText", "A year on.");
  await page.selectOption("#letterOpens", { label: "A year from today: 3 Dec 2027" });
  await page.click("#letterSeal");
  await page.waitForFunction(() => document.querySelectorAll("#letterList li").length === 2);
  await page.fill("#letterText", "The end.");
  await page.selectOption("#letterOpens", { label: "When the last film is watched" });
  await page.click("#letterSeal");
  await page.waitForFunction(() => document.querySelectorAll("#letterList li").length === 3);
  const waiting = (await list(page)).map((row) => row[1]);
  assert.match(waiting[0], /^Sealed 3 Dec 2026 \| It opens when the last film is watched: 27\d films to go\.$/);
  assert.equal(waiting[1], "Sealed 3 Dec 2026 | It opens on 3 Dec 2027.");
  const end = await page.evaluate(() => window.kuvert.app.diary.letters().find((l) => l.opens.at === "finale").id);
  await page.click('[data-key="letter-tear-' + end + '"]');
  await page.waitForSelector("#confirmDialog[open]");
  assert.equal(await page.textContent("#confirmTitle"), "Tear this letter up?");
  await page.click("#confirmYes");
  assert.equal(await toast(page, /torn up/), "The letter is torn up.");
  await page.waitForFunction(() => document.querySelectorAll("#letterList li").length === 2);
  // A year later the other one's day has come.
  await page.clock.setFixedTime(new Date("2027-12-03T19:40:00"));
  await page.evaluate(() => window.kuvert.app.router.show("tonight"));
  await shown(page, "tonight");
  await page.waitForSelector("#letterReady:not([hidden])");
  assert.equal((await page.textContent("#letterReadyText")).trim(), "You wrote it on 3 Dec 2026. Its time has come.");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("letters travel with a backup file, sealed as they are; the depot keeps none", async () => {
  const context = await newContext();
  await context.clock.setFixedTime(new Date("2026-12-03T19:40:00"));
  const page = await openPage(context, "/#diary");
  await shown(page, "diary");
  await page.fill("#letterText", "In the backup too.");
  await page.click("#letterSeal");
  await page.waitForSelector("#letterList li");
  const file = await page.evaluate(() => JSON.stringify(window.kuvert.app.travels.out()));
  assert.ok(file.includes('"$letter:') && file.includes('"k1:') && !file.includes("In the backup too"));
  // Another browser takes the file's diary in: the letter is there, sealed, with what it waits for.
  const other = await newContext();
  await other.clock.setFixedTime(new Date("2026-12-03T19:40:00"));
  const second = await openPage(other, "/#diary");
  await shown(second, "diary");
  await second.evaluate((file) => window.kuvert.app.travels.in(JSON.parse(file)), file);
  await second.waitForSelector("#letterList li");
  assert.deepEqual(await list(second), [["letter sealed", "Sealed 3 Dec 2026 | It opens at the 5th film: 5 films to go.", "Tear it up"]]);
  assert.deepEqual(await problems(page), []);
  assert.deepEqual(await problems(second), []);
  await context.close();
  await other.close();

  const depot = await newContext();
  await depot.addInitScript(() => localStorage.setItem("kuvert:mode", "seagal"));
  const third = await openPage(depot, "/#diary");
  await shown(third, "diary");
  assert.equal(await third.isHidden("#lettersBlock"), true);
  assert.equal(await third.isHidden("#letterReady"), true);
  assert.deepEqual(await problems(third), []);
  await depot.close();
});
