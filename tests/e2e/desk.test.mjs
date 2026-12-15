// Tonight around the envelope and beside the ticket: the notes that come one at a time under the envelope,
// and a wide screen's desk, where the poster hangs beside the ticket, the rails stand beside the sealed
// envelope, and the film sets the room.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, openPage, problems, redBluePoster, servePosters, withFreshPosters, started } from "./helpers.mjs";

const opened = (page) => page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
const sealed = (page) => page.waitForFunction(() => !window.kuvert.app.stage.busy && !window.kuvert.app.stage.open);
// Under reduced motion a change is still a transition or an animation, a hundredth of a millisecond long: a
// box measured in the frame of the change is where it started from. This waits until nothing is moving.
// (Only what runs on the clock: the bar's lift follows the scroll position, and is always "running".)
const calm = (page) => page.waitForFunction(() => document.getAnimations().every((a) => a.timeline !== document.timeline || !["CSSTransition", "CSSAnimation"].includes(a.constructor.name) || a.playState !== "running"));
const box = (page, sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().toJSON(), sel);
/** The notes that are out (never more than one), and what the tab on the slip says. */
const out = (page) =>
  page.evaluate(() => ({
    out: [...document.querySelectorAll("#slips > .slip")].filter((slip) => slip.getClientRects().length).map((slip) => slip.id),
    waiting: [...document.querySelectorAll("#slips > .slip:not([hidden])")].map((slip) => slip.id),
    tab: document.getElementById("slipsNext").hidden ? null : [document.getElementById("slipsNext").textContent, document.getElementById("slipsNext").getAttribute("aria-label")],
  }));

test("what Kuvert has to say comes one note at a time, a slip of paper under the envelope, the next a tap away", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  await context.clock.setFixedTime(new Date("2026-11-23T19:30:00"));
  const page = await openPage(context, "/");
  // Nothing to say: no slip, and no room kept for one.
  assert.deepEqual(await out(page), { out: [], waiting: [], tab: null });
  assert.equal(await page.isVisible("#slips"), false);
  // Three things at once: this evening a year ago, a copy to keep (three films live only here), and a film
  // set aside.
  await page.evaluate(() => {
    const { store, stage } = window.kuvert.app;
    store.markSeen("1942-casablanca", true, { date: "2025-11-23" });
    store.rate("1942-casablanca", 4.5);
    store.markSeen("1976-rocky", true, { date: "2026-11-20" });
    store.markSeen("1975-jaws", true, { date: "2026-11-21" });
    store.pick("1995-heat");
    store.skipCurrent();
    stage.syncPick();
  });
  await page.waitForSelector("#onThisDay:not([hidden])");
  await page.waitForSelector("#slipsNext:not([hidden])");
  await calm(page);
  // In the order they matter: the memory is only for this evening, so it is the one that is out.
  assert.deepEqual(await out(page), { out: ["onThisDay"], waiting: ["onThisDay", "keepCopy", "skipReminder"], tab: ["2 more", "Next note: 2 more are waiting"] });
  // It is a slip of paper under the envelope's button and its two doors, with the tab on its corner.
  const [slip, doors, tab, button] = [await box(page, "#onThisDay"), await box(page, ".sidedoors"), await box(page, "#slipsNext"), await box(page, "#drawBtn")];
  assert.ok(button.bottom < doors.top && doors.bottom < slip.top, "button, doors, slip: " + JSON.stringify([button.bottom, doors.top, doors.bottom, slip.top]));
  assert.ok(tab.right <= slip.right + 2 && tab.bottom > slip.top && tab.top < slip.top + 4, "the tab sits on the slip's top edge");
  assert.match(await page.evaluate(() => getComputedStyle(document.getElementById("onThisDay")).backgroundColor), /^rgb\((2[0-5]\d), (2[0-5]\d|1\d\d), /, "paper");
  assert.match(await page.textContent("#onThisDay"), /^A year ago tonight you watched Casablanca/);
  // The tab brings the next, and round again after the last.
  await page.click("#slipsNext");
  assert.deepEqual((await out(page)).out, ["keepCopy"]);
  assert.match(await page.textContent("#keepCopyText"), /3 watched films live only in this browser/);
  await page.click("#slipsNext");
  assert.deepEqual((await out(page)).out, ["skipReminder"]);
  assert.equal(await page.evaluate(() => document.activeElement.id), "slipsNext", "the tab keeps the focus, for the next tap");
  await page.click("#slipsNext");
  assert.deepEqual((await out(page)).out, ["onThisDay"]);
  // Answered, a note is gone, and the one that matters most of those left is out.
  await page.click("#slipsNext");
  await page.click("#keepCopyLater");
  await page.waitForSelector("#keepCopy", { state: "hidden" });
  assert.deepEqual(await out(page), { out: ["onThisDay"], waiting: ["onThisDay", "skipReminder"], tab: ["1 more", "Next note: 1 more is waiting"] });
  // With a ticket out the evening's notes step aside; the film set aside is still worth saying.
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1955-marty"));
  await opened(page);
  await calm(page);
  assert.deepEqual(await out(page), { out: ["skipReminder"], waiting: ["skipReminder"], tab: null });
  await page.click("#ticketClose");
  await sealed(page);
  await page.waitForSelector("#onThisDay:not([hidden])");
  // A rematch drawn now has its slip out at once, whatever else is waiting.
  await page.click("#rematchLink");
  await page.waitForSelector("#rematch:not([hidden])");
  assert.deepEqual((await out(page)).out, ["rematch"]);
  assert.equal(await page.evaluate(() => document.activeElement.closest(".slip")?.id), "rematch", "and the focus is on it");
  // On another visit it waits its turn: what is only for this evening comes before what will still be
  // there tomorrow.
  await page.reload();
  await started(page);
  await page.waitForSelector("#onThisDay:not([hidden])");
  await page.waitForSelector("#rematch.behind", { state: "attached" });
  assert.deepEqual(await out(page), { out: ["onThisDay"], waiting: ["onThisDay", "rematch", "skipReminder"], tab: ["2 more", "Next note: 2 more are waiting"] });
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("on a wide screen the poster hangs beside the ticket, and the film, its facts and its buttons share one screen", async () => {
  const context = await newContext({ viewport: { width: 1280, height: 800 } });
  await withFreshPosters(context);
  const posters = await servePosters(context, await redBluePoster());
  const page = await openPage(context, "/");
  posters.add(await page.evaluate(() => window.kuvert.app.store.posterPath("1976-rocky")));
  const middle = (r) => r.left + r.width / 2;
  const sealedAt = await box(page, "#envelope");
  assert.ok(Math.abs(middle(sealedAt) - 640) <= 1, "sealed, the envelope is in the middle");
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1976-rocky"));
  await opened(page);
  await page.click("#switchArtwork");
  await page.waitForFunction(() => document.getElementById("poster").complete && document.getElementById("poster").naturalWidth > 0);
  await calm(page);
  const [poster, ticket, envelope, dial] = [await box(page, "#posterWell"), await box(page, "#ticket"), await box(page, "#envelope"), await box(page, "#nixie")];
  // The poster at full size, to the left of the ticket; the two of them, with the envelope's strip, around
  // the middle of the screen.
  assert.ok(poster.width >= 300 && poster.right < ticket.left && ticket.left - poster.right < 60, "beside the ticket: " + JSON.stringify([poster.left, poster.right, ticket.left]));
  assert.ok(Math.abs((poster.left + envelope.right) / 2 - 640) <= 16, "the pair stands round the middle: " + JSON.stringify([poster.left, envelope.right]));
  assert.ok(middle(envelope) > 740 && Math.abs(middle(envelope) - middle(ticket)) <= 1, "the strip and the ticket have stepped to the right together");
  assert.ok(dial.right <= envelope.right && dial.left > middle(envelope) && dial.top >= envelope.top && dial.bottom <= envelope.bottom, "the dial's window is at the end of the strip");
  assert.ok(poster.top >= (await box(page, ".appbar")).bottom, "under the bar");
  // One screen: the title, the facts, and every button.
  assert.equal(await page.evaluate(() => scrollY), 0);
  for (const sel of ["#pickTitle", "#pickFields", "#lightsDown", "#markBtn", "#againBtn"]) {
    const r = await box(page, sel);
    assert.ok(r.height > 0 && r.top >= 62 && r.bottom <= 800, sel + " is on the first screen: " + r.top + "–" + r.bottom);
  }
  // Nothing hangs off the side of the screen.
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "no sideways scroll");
  // The film sets the room: its poster's two colours wash it, and the bar takes them up.
  await page.waitForFunction(() => document.documentElement.hasAttribute("data-lit"));
  await calm(page);
  assert.deepEqual(await page.evaluate(() => [getComputedStyle(document.getElementById("roomLight")).opacity, getComputedStyle(document.querySelector(".appbar"), "::before").opacity]), ["1", "1"]);
  // Watched: SEDD has a row of its own at the head of the ticket's words, clear of the title.
  await page.click("#markBtn");
  await page.waitForSelector("#watchedPanel:not([hidden])");
  await calm(page);
  const [stamp, title] = [await box(page, ".stamp-sedd"), await box(page, "#pickTitle")];
  assert.ok(stamp.height > 30 && stamp.left >= ticket.left && stamp.bottom <= title.top + 6, "the stamp stands over the title, not on it: " + JSON.stringify([stamp.top, stamp.bottom, title.top]));
  assert.equal(await page.textContent("#pickEyebrow"), "Sedd", "the line it stands in for is still read out");
  const print = await box(page, "#pickEyebrow");
  assert.ok(print.width <= 1.5 && print.height <= 1.5, "and out of sight: " + JSON.stringify(print));
  await page.click("#wpDone");
  await sealed(page);
  await calm(page);
  assert.ok(Math.abs(middle(await box(page, "#envelope")) - 640) <= 1, "sealed again, the envelope is back in the middle");
  assert.deepEqual(await page.evaluate(() => [getComputedStyle(document.getElementById("roomLight")).opacity, getComputedStyle(document.querySelector(".appbar"), "::before").opacity]), ["0", "0"]);
  // A film with no poster to hang stays in the middle.
  await page.evaluate(async () => {
    const { buildListDefinition, readCustomLists, writeCustomLists } = await import("./js/data/lists.js");
    const def = buildListDefinition({ id: "mine", name: "Mine", films: [{ title: "A Home Movie Nobody Knows", year: 2019 }, { title: "Another One", year: 2020 }] });
    const lists = readCustomLists(localStorage);
    lists[def.id] = def;
    writeCustomLists(localStorage, lists);
    localStorage.setItem("kuvert:activeList", "mine");
  });
  await page.reload();
  await started(page, { list: "mine" });
  await page.click("#drawBtn");
  await opened(page);
  await calm(page);
  assert.equal(await page.evaluate(() => document.getElementById("ticket").classList.contains("no-details")), true);
  assert.ok(Math.abs(middle(await box(page, "#envelope")) - 640) <= 1 && Math.abs(middle(await box(page, "#ticket")) - 640) <= 1, "in the middle");
  assert.deepEqual(await problems(page), []);
  await context.close();

  // Narrower than the desk, the poster is in the ticket, at its left, and SEDD lands over its corner.
  const narrow = await newContext({ viewport: { width: 1100, height: 800 } });
  await withFreshPosters(narrow);
  const more = await servePosters(narrow, await redBluePoster());
  const small = await openPage(narrow, "/");
  more.add(await small.evaluate(() => window.kuvert.app.store.posterPath("1976-rocky")));
  await small.evaluate(() => window.kuvert.app.stage.openFilm("1976-rocky"));
  await opened(small);
  await small.click("#switchArtwork");
  await small.waitForSelector("#poster");
  await calm(small);
  const [inPoster, paper, strip] = [await box(small, "#posterWell"), await box(small, "#ticket .paper"), await box(small, "#envelope")];
  assert.ok(inPoster.left >= paper.left && inPoster.right < paper.left + paper.width / 2, "in the ticket");
  assert.ok(Math.abs(middle(strip) - 550) <= 1, "and the strip in the middle");
  await small.click("#markBtn");
  await small.waitForSelector("#watchedPanel:not([hidden])");
  await calm(small);
  const inked = await box(small, ".stamp-sedd");
  assert.ok(inked.left < inPoster.right && inked.right > inPoster.left && inked.top < inPoster.top + 60, "the stamp lands over the poster's corner");
  assert.equal(await small.isVisible("#pickEyebrow"), true);
  assert.deepEqual(await problems(small), []);
  await narrow.close();
});

test("on the widest screens the rails stand beside the sealed envelope, and step aside while a ticket is out", async () => {
  const context = await newContext({ viewport: { width: 1600, height: 900 } });
  const page = await openPage(context, "/");
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    store.markSeen("1942-casablanca", true, { date: "2026-11-20" });
    store.markSeen("1976-rocky", true, { date: "2026-11-21" });
  });
  await calm(page);
  const [left, right, envelope, dial] = [await box(page, ".rail-left"), await box(page, ".rail-right"), await box(page, "#envelope"), await box(page, "#nixie")];
  assert.ok(left.width > 100 && left.right < envelope.left && envelope.left - left.right < 120, "the left rail beside the envelope: " + JSON.stringify([left.left, left.right, envelope.left]));
  assert.ok(right.left > envelope.right && right.left - envelope.right < 120, "the right rail beside it too");
  assert.ok(Math.abs(800 - left.right - (right.left - 800)) <= 2, "as far from the middle on each side");
  assert.ok(left.top >= dial.top - 60 && left.top < envelope.bottom, "level with the dial and the envelope: " + left.top);
  assert.equal(await page.isVisible(".rail-left"), true);
  await page.evaluate(() => window.kuvert.app.stage.openFilm("1955-marty"));
  await opened(page);
  await calm(page);
  assert.deepEqual([await page.isVisible(".rail-left"), await page.isVisible(".rail-right")], [false, false], "the desk is the film's");
  await page.click("#ticketClose");
  await sealed(page);
  await calm(page);
  assert.deepEqual([await page.isVisible(".rail-left"), await page.isVisible(".rail-right")], [true, true]);
  assert.deepEqual(await problems(page), []);
  await context.close();
});
