// The diary (js/state/diary.js), in the browser: an evening written down as it happens, its page telling it
// back, stepping back from anywhere, looking back at an earlier day, and the ways a diary travels: between
// tabs, past the Kuvert at the site's root (which keeps none), and with a backup file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newContext, openPage, started, problems } from "./helpers.mjs";

const golden = JSON.parse(readFileSync(new URL("../fixtures/golden.json", import.meta.url), "utf8"));
const lines = (page) => page.$$eval("#diaryDays .diary-line .diary-what", (els) => els.map((el) => el.textContent));
const entries = (page) => page.evaluate(() => window.kuvert.app.diary.entries.map((e) => e.i));
const turns = (page) => page.evaluate(() => window.kuvert.app.diary.turns().map((turn) => turn.a + ":" + turn.entries.map((e) => e.k).join("+")));

test("an evening is written down as it happens; its page tells it back, and any of it can be stepped back", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  // The evening: the envelope, a film, watched, four stars. (The draw is pinned to the first film, which
  // stands alone: the first part of a series would put the next part on the ticket as it is watched.)
  await page.evaluate(() => (Math.random = () => 0));
  await page.click("#drawBtn");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
  const film = await page.evaluate(() => ({ id: window.kuvert.app.stage.shown.id, t: window.kuvert.app.stage.shown.t }));
  await page.click("#markBtn");
  await page.waitForSelector("#watchedPanel:not([hidden])");
  await page.keyboard.press("4");
  await page.click("#wpDone");
  assert.deepEqual(await turns(page), ["draw:ticket", "progress:seen+date+ticket", "rating:stars+rank"]);

  // Stats has a door to it; the page is one of Stats', and its tab stays lit.
  await page.click('a[data-route="stats"]:visible');
  await page.click('.doors a[data-route="diary"]');
  await page.waitForFunction(() => window.kuvert.app.router.page === "diary");
  await page.waitForSelector("#diaryDays .diary-line", { state: "visible" });
  assert.equal(await page.getAttribute("html", "data-page"), "diary");
  assert.equal(await page.getAttribute('.tabs a[data-route="stats"]', "aria-current"), "page");
  assert.equal(await page.evaluate(() => location.hash), "#diary");
  assert.deepEqual(await lines(page), ["Gave " + film.t + " ★★★★", "Watched " + film.t, "Drew " + film.t]);
  assert.equal(await page.$$eval("#diaryDays .diary-day > h3", (hs) => hs.length), 1, "one evening");
  assert.equal((await page.textContent("#diarySummary")).trim(), "1 evening in the diary");
  assert.match(await page.textContent("#diaryStepText"), new RegExp("^The latest: Gave .+ ★★★★, today at \\d"));
  assert.equal(await page.isHidden("#diaryThen"), true, "nothing to look back on in a diary of one evening");

  // Step back: the stars go, and the diary says what was taken back.
  await page.click("#diaryStep");
  await page.waitForFunction(() => /^Stepped back/.test(document.getElementById("toastText").textContent));
  assert.equal(await page.textContent("#toastText"), "Stepped back: Gave " + film.t + " ★★★★");
  assert.equal(await page.evaluate((id) => window.kuvert.app.store.p.reviews[id]?.rating ?? null, film.id), null);
  await page.waitForFunction(() => document.querySelectorAll("#diaryDays .diary-line").length === 4);
  assert.deepEqual((await lines(page)).slice(0, 2), ["Stepped back: Gave " + film.t + " ★★★★", "Gave " + film.t + " ★★★★ · taken back"]);
  assert.match(await page.textContent("#diaryStepText"), /^The latest: Watched /);
  // The toast's Undo puts it forward again.
  await page.click("#undoBtn");
  await page.waitForFunction((id) => window.kuvert.app.store.p.reviews[id]?.rating === 4, film.id);
  await page.waitForFunction(() => /^The latest: Gave /.test(document.getElementById("diaryStepText").textContent));

  // Ctrl+Z steps back from anywhere: the stars, then the evening itself, and the film is tonight's ticket again.
  await page.click('a[data-route="tonight"]:visible');
  await page.keyboard.press("Control+z");
  await page.waitForFunction((id) => !window.kuvert.app.store.p.reviews[id], film.id);
  await page.keyboard.press("Control+z");
  await page.waitForFunction((id) => !window.kuvert.app.store.p.seen.has(id), film.id);
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), film.id);
  await page.waitForFunction((title) => document.getElementById("toastText").textContent === "Stepped back: Watched " + title, film.t);
  await page.waitForFunction((title) => document.getElementById("pickTitle")?.textContent.includes(title), film.t);
  // In a field it is the field's own undo, and over a dialog nothing at all.
  const before = (await entries(page)).length;
  await page.click('a[data-route="library"]:visible');
  await page.fill("#search", "casab");
  await page.keyboard.press("Control+z");
  await page.evaluate(() => document.activeElement.blur());
  await page.evaluate(() => void window.kuvert.app.dialogs.confirm({ title: "Sure?", text: "Really.", confirm: "Yes" }));
  await page.waitForSelector("#confirmDialog[open]");
  await page.keyboard.press("Control+z");
  await page.click("#confirmNo");
  assert.equal((await entries(page)).length, before);
  // Everything taken back: the draw is all that is left to take.
  await page.keyboard.press("Control+z");
  await page.waitForFunction(() => window.kuvert.app.store.p.current === null);
  await page.keyboard.press("Control+z");
  await page.waitForFunction(() => document.getElementById("toastText").textContent === "Nothing to step back.");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a save from before the diary is filed by the evening each film was watched, and any evening can be looked back on", async () => {
  const context = await newContext();
  await context.clock.setFixedTime(new Date("2026-12-02T20:00:00"));
  await context.addInitScript((save) => localStorage.getItem("kuvert:v4") ?? localStorage.setItem("kuvert:v4", save), golden.builtin.full.browser);
  // Straight to the diary by its address: the page arrives with its code.
  const page = await openPage(context, "/#diary", { cold: true });
  await page.waitForSelector("#diaryDays .diary-line", { state: "visible" });
  assert.equal(await page.getAttribute("#css-diary", "media"), "all");
  const save = JSON.parse(golden.builtin.full.browser);
  const total = await page.evaluate(() => window.kuvert.app.catalog.films.length);
  // Newest evening first; each film where its date puts it, with its stars.
  assert.equal(await page.textContent("#diaryDays .diary-day > h3"), "Tue, 15 Sept 2026");
  assert.equal(await page.$$eval("#diaryDays .diary-day > h3", (hs) => hs.length), 14, "the latest fourteen evenings");
  assert.equal(await page.isVisible("#diaryMore"), true);
  assert.equal(await page.isDisabled("#diaryStep"), true, "what was there before is not a turn to take back");
  assert.match(await page.textContent("#diaryStepText"), /^Nothing to take back yet\./);

  // Look back: it opens on the first evening (the diary is not a year old).
  assert.deepEqual(await page.$$eval("#thenJumps button", (bs) => bs.map((b) => [b.textContent, b.getAttribute("aria-pressed")])), [
    ["The first evening", "true"],
    ["A month ago", "false"],
    ["A week ago", "false"],
    ["Today", "false"],
  ]);
  const by = (day) => save.seen.filter((id) => !save.dates[id] || save.dates[id] <= day).length;
  assert.equal(await page.textContent("#thenCard .kicker"), "Thu, 1 Jan 2026");
  assert.equal((await page.textContent("#thenCard .then-count")).trim(), by("2026-01-01") + " of " + total + " watched");
  assert.equal(await page.getAttribute("#thenDay", "aria-valuetext"), "Thu, 1 Jan 2026: " + by("2026-01-01") + " of " + total + " watched");
  assert.match(await page.textContent("#thenCard .then-list"), /Latest filmSunset Boulevard/);
  assert.match(await page.textContent("#thenCard .then-list"), new RegExp("Since then" + (save.seen.length - by("2026-01-01")) + " films more"));
  // The slider goes day by day; its end is today.
  await page.focus("#thenDay");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.textContent("#thenCard .kicker"), "Fri, 2 Jan 2026");
  await page.keyboard.press("End");
  assert.equal(await page.textContent("#thenCard .kicker"), "As it stands today");
  assert.equal((await page.textContent("#thenCard .then-count")).trim(), save.seen.length + " of " + total + " watched");
  assert.equal(await page.getAttribute('#thenJumps button:has-text("Today")', "aria-pressed"), "true");
  await page.click('#thenJumps button:has-text("A month ago")');
  assert.equal(await page.textContent("#thenCard .kicker"), "Mon, 2 Nov 2026");
  // The horse in the card is painted as of that evening and left alone by the day's own upkeep.
  assert.deepEqual(await page.evaluate(() => [document.querySelector("#thenCard svg.dala").dataset.fixed, document.querySelector("#thenCard svg.dala").classList.contains("p1"), !!document.querySelector("#thenCard .h-wear")]), ["", true, false]);

  // Every evening, down to the films with no date.
  while (await page.isVisible("#diaryMore")) await page.click("#diaryMore");
  const dated = new Set(save.seen.map((id) => save.dates[id]).filter(Boolean)).size;
  const headings = await page.$$eval("#diaryDays .diary-day > h3", (hs) => hs.map((h) => h.textContent));
  assert.equal(headings.at(-1), "On no known day");
  assert.equal(headings.length, dated + 1);
  assert.equal((await page.textContent("#diarySummary")).trim(), dated + " evenings in the diary");
  assert.equal((await lines(page)).length, save.seen.filter((id) => save.dates[id]).length);

  // Something done now is a turn of one's own, and can be taken back.
  await page.evaluate(() => window.kuvert.app.store.toggleShelf("1942-casablanca"));
  await page.waitForFunction(() => !document.getElementById("diaryStep").disabled);
  assert.match(await page.textContent("#diaryStepText"), /^The latest: (Put Casablanca on|Took Casablanca off) the shelf, today at /);

  // Erasing the diary leaves the progress as it is, and the diary starts again from there.
  await page.click("#diaryErase");
  await page.waitForSelector("#confirmDialog[open]");
  assert.equal(await page.textContent("#confirmTitle"), "Erase the diary?");
  await page.click("#confirmYes");
  await page.waitForFunction(() => document.getElementById("toastText").textContent === "Diary erased. It starts again from how things stand.");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.size), save.seen.length);
  assert.equal(await page.isDisabled("#diaryStep"), true);
  assert.deepEqual(await page.evaluate(() => [...new Set(window.kuvert.app.diary.entries.map((e) => e.a))]), ["before"], "found again as it was the first time");
  assert.equal(await page.evaluate(() => window.kuvert.app.diary.entries.some((e) => e.f === "1942-casablanca" && e.k === "shelf")), await page.evaluate(() => window.kuvert.app.store.p.shelf.has("1942-casablanca")), "with the shelf as it stands now");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("what the Kuvert at the site's root did while this one was closed is in the diary at the next start, on its own day", async () => {
  const context = await newContext();
  await context.clock.setFixedTime(new Date("2026-12-02T20:00:00"));
  const page = await openPage(context, "/");
  await page.evaluate(() => window.kuvert.app.store.markSeen("1942-casablanca", true));
  // The Kuvert at the root reads and writes the same save and knows of no diary: two evenings on, a film there.
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem("kuvert:v4"));
    save.seen.push("1927-wings");
    save.dates["1927-wings"] = "2026-12-04";
    save.reviews["1927-wings"] = { note: "", rating: 3.5 };
    save.stamps["1927-wings"] = new Date("2026-12-04T21:30:00").toISOString();
    localStorage.setItem("kuvert:v4", JSON.stringify(save));
  });
  await context.clock.setFixedTime(new Date("2026-12-07T19:00:00"));
  await page.reload();
  await started(page);
  await page.evaluate(() => window.kuvert.app.router.show("diary"));
  await page.waitForSelector("#diaryDays .diary-line", { state: "visible" });
  assert.deepEqual(await page.$$eval("#diaryDays .diary-day", (days) => days.map((day) => [day.querySelector("h3").textContent, ...[...day.querySelectorAll(".diary-what")].map((el) => el.textContent)])), [
    ["Fri, 4 Dec 2026", "Changed elsewhere: Watched Wings · ★★★½"],
    ["Wed, 2 Dec 2026", "Watched Casablanca"],
  ]);
  // It is not a turn of this Kuvert's to take back: stepping back takes the one before it.
  assert.match(await page.textContent("#diaryStepText"), /^The latest: Watched Casablanca, on Wed, 2 Dec 2026\.$/);
  // Looking back on the evening between shows one film.
  await page.click('#thenJumps button:has-text("The first evening")');
  await page.focus("#thenDay");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.textContent("#thenCard .kicker"), "Thu, 3 Dec 2026");
  assert.match((await page.textContent("#thenCard .then-count")).trim(), /^1 of /);
  await page.keyboard.press("ArrowRight");
  assert.match((await page.textContent("#thenCard .then-count")).trim(), /^2 of /);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("two tabs keep one diary: what one does the other has, written down once", async () => {
  const context = await newContext();
  const one = await openPage(context, "/");
  const two = await openPage(context, "/");
  await one.evaluate(() => {
    const { store } = window.kuvert.app;
    store.pick("1942-casablanca");
    store.markSeen("1942-casablanca", true);
  });
  // The other tab hears of the save, waits a moment for the diary that goes with it, and finds nothing left to write.
  await two.waitForFunction(() => window.kuvert.app.store.p.seen.has("1942-casablanca"));
  await two.waitForTimeout(900);
  await two.evaluate(() => window.kuvert.app.diary.record("elsewhere"));
  assert.deepEqual(await entries(two), await entries(one));
  assert.deepEqual(await turns(two), ["draw:ticket", "progress:seen+date+ticket"]);
  // And the other way: a rating in the second tab is the first tab's to read, and either tab's to step back.
  await two.evaluate(() => window.kuvert.app.store.rate("1942-casablanca", 5));
  await one.waitForFunction(() => window.kuvert.app.store.p.reviews["1942-casablanca"]?.rating === 5);
  await one.waitForTimeout(900);
  await one.evaluate(() => window.kuvert.app.diary.record("elsewhere"));
  assert.deepEqual(await entries(one), await entries(two));
  await one.keyboard.press("Control+z");
  await one.waitForFunction(() => !window.kuvert.app.store.p.reviews["1942-casablanca"]);
  await two.waitForFunction(() => !window.kuvert.app.store.p.reviews["1942-casablanca"]);
  // A tab of the Kuvert at the root writes the save alone: this Kuvert writes down what it finds changed.
  await two.evaluate(() => {
    const save = JSON.parse(localStorage.getItem("kuvert:v4"));
    save.seen.push("1927-wings");
    save.stamps["1927-wings"] = new Date().toISOString();
    localStorage.setItem("kuvert:v4", JSON.stringify(save));
  });
  await one.waitForFunction(() => window.kuvert.app.diary.turns().some((turn) => turn.a === "cross-tab" && turn.entries.some((e) => e.f === "1927-wings" && e.k === "seen")));
  assert.deepEqual(await problems(one), []);
  assert.deepEqual(await problems(two), []);
  await context.close();
});

test("the diary goes into the backup file and comes back with it, on another device too", async () => {
  const context = await newContext();
  await context.addInitScript(() => {
    delete window.showSaveFilePicker;
    delete window.showOpenFilePicker;
  });
  const page = await openPage(context, "/");
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    store.pick("1942-casablanca");
    store.markSeen("1942-casablanca", true);
    store.rate("1942-casablanca", 4.5);
    store.markSeen("1927-wings", true, { date: null });
  });
  const mine = await page.evaluate(() => window.kuvert.app.diary.entries);
  await page.click('a[data-route="settings"]:visible');
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#saveFile")]);
  const text = readFileSync(await download.path(), "utf8");
  const backup = JSON.parse(text);
  assert.deepEqual(backup.diary.entries, mine, "the file carries the whole diary beside the progress");
  assert.deepEqual(backup.seen.sort(), ["1927-wings", "1942-casablanca"], "and the progress is where it always was");
  await context.close();

  // Another device, with a little history of its own.
  const other = await newContext();
  await other.addInitScript(() => {
    delete window.showSaveFilePicker;
    delete window.showOpenFilePicker;
  });
  const there = await openPage(other, "/#settings");
  await there.evaluate(() => window.kuvert.app.store.markSeen("1976-rocky", true));
  const [chooser] = await Promise.all([there.waitForEvent("filechooser"), there.click("#openFile")]);
  await chooser.setFiles({ name: "kuvert-progress.json", mimeType: "application/json", buffer: Buffer.from(text) });
  await there.waitForSelector("#restoreDialog[open]");
  await there.click("#mergeProgress");
  await there.waitForFunction(() => window.kuvert.app.store.p.seen.size === 3);
  const theirs = await there.evaluate(() => window.kuvert.app.diary.entries);
  for (const entry of mine) assert.ok(theirs.some((e) => e.i === entry.i && e.t === entry.t), "the backup's entry " + entry.i + " came along");
  // What the first device did reads there as it did here; the film of its own is still its own to step back.
  await there.evaluate(() => window.kuvert.app.router.show("diary"));
  await there.waitForSelector("#diaryDays .diary-line", { state: "visible" });
  const told = await lines(there);
  for (const line of ["Gave Casablanca ★★★★½", "Watched Casablanca", "Drew Casablanca", "Had already seen Wings", "Watched Rocky"]) assert.ok(told.includes(line), line + " in " + JSON.stringify(told));
  assert.match(await there.textContent("#diaryStepText"), /^The latest: Watched Rocky/);
  assert.deepEqual(await problems(there), []);
  await other.close();
});

test("the diary's page on a phone, in Swedish: nothing wider than the screen, nothing left in English", async () => {
  const context = await newContext({ viewport: { width: 360, height: 740 } });
  await context.clock.setFixedTime(new Date("2026-12-02T20:00:00"));
  await context.addInitScript((save) => {
    if (localStorage.getItem("kuvert:v4")) return;
    localStorage.setItem("kuvert:v4", save);
    localStorage.setItem("kuvert:lang", "sv");
  }, golden.builtin.full.browser);
  const page = await openPage(context, "/#diary");
  await page.waitForSelector("#diaryDays .diary-line", { state: "visible" });
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    store.pick("1976-rocky");
    store.markSeen("1976-rocky", true);
    store.rate("1976-rocky", 4);
  });
  await page.waitForFunction(() => document.querySelector("#diaryDays .diary-what")?.textContent.startsWith("Gav "));
  assert.equal(await page.textContent("#diaryHeading"), "Dagboken");
  assert.match(await page.textContent("#diaryStepText"), /^Det senaste: Gav Rocky ★★★★, i dag kl\. /);
  assert.deepEqual((await lines(page)).slice(0, 3), ["Gav Rocky ★★★★", "Såg Rocky", "Drog Rocky i stället för Vingarna"]);
  assert.equal(await page.textContent("#thenCard .kicker"), "tors 1 jan. 2026");
  assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "no sideways scroll");
  // Every line keeps inside the page, however long its title.
  const out = await page.$$eval("#page-diary *", (els) => els.filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > innerWidth + 0.5).map((el) => el.className || el.tagName));
  assert.deepEqual(out, []);
  await page.click("#diaryStep");
  await page.waitForFunction(() => document.getElementById("toastText").textContent === "Backade: Gav Rocky ★★★★");
  assert.deepEqual(await problems(page), []);
  await context.close();
});
