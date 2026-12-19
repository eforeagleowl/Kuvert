// Envelopes by post (js/views/post.js): an envelope of up to five films filled for a friend and sealed in a
// link, and the friend's Kuvert taking it in as an envelope of its own.
import { test } from "node:test";
import assert from "node:assert/strict";
import { env, newContext, openPage, started, problems } from "./helpers.mjs";
import { decodePost, encodePost, postListId } from "../../js/journeys/post.js";

const shown = (page, name) => page.waitForFunction((n) => document.documentElement.dataset.page === n && !document.getElementById("page-" + n).hidden, name);
const toast = (page, like) => page.waitForFunction((source) => new RegExp(source).test(document.getElementById("toastText").textContent), like.source).then(() => page.textContent("#toastText"));
const picked = (page) => page.$$eval("#postPicked li span", (spans) => spans.map((s) => s.textContent));
const add = async (page, query) => {
  await page.fill("#postSearch", query);
  await page.waitForSelector("#postResults button");
  await page.click("#postResults button");
};
const FIVE = [
  { id: "1942-casablanca", t: "Casablanca", y: 1942 },
  { id: "1976-rocky", t: "Rocky", y: 1976 },
  { id: "1972-the-godfather", t: "The Godfather", y: 1972 },
  { id: "2019-parasite", t: "Parasite", y: 2019 },
  { id: "1984-amadeus", t: "Amadeus", y: 1984 },
];

test("an envelope by post is filled with up to five films, sealed in a link, and holds nothing else", async () => {
  const context = await newContext();
  await context.clock.setFixedTime(new Date("2026-12-03T19:40:00"));
  await context.addInitScript(() => localStorage.getItem("kuvert:lang") ?? localStorage.setItem("kuvert:lang", "sv"));
  const fetched = new Set();
  context.on("request", (r) => fetched.add(new URL(r.url()).pathname));
  // In Swedish, to see that the films travel under their original titles.
  const page = await openPage(context, "/", { cold: true });
  assert.ok(!fetched.has("/js/views/post.js"));
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    for (const [id, stars] of [["1942-casablanca", 5], ["1976-rocky", 3], ["1984-amadeus", 4.5]]) {
      store.markSeen(id, true);
      store.rate(id, stars);
    }
  });
  await page.evaluate(() => window.kuvert.app.router.show("journeys"));
  await shown(page, "journeys");
  assert.ok(fetched.has("/js/views/post.js"), "the post comes with the Envelopes page");
  assert.equal(await page.textContent("#postHeading"), "Skicka ett kuvert");
  assert.equal(await page.isHidden("#postReceivedBlock"), true);
  await page.click("#postCompose");
  await page.waitForSelector("#journeyDialog[open]");
  assert.equal(await page.textContent("#journeyTitle"), "Ett kuvert med posten");
  assert.equal(await page.textContent("#postCount"), "Inget i kuvertet än.");
  // Sealed empty: nothing to send.
  await page.getByRole("button", { name: "Försegla kuvertet" }).click();
  assert.equal(await toast(page, /minst en film/), "Lägg minst en film i kuvertet.");
  assert.equal(await page.isHidden("#postOutput"), true);
  // Films are found by their titles here, and put in one at a time, in the order picked.
  await page.fill("#postFrom", "Maja");
  await page.fill("#postNote", "Börja med den svartvita.");
  await page.fill("#postSearch", "gudfad");
  assert.deepEqual(await page.$$eval("#postResults button", (bs) => bs.map((b) => [b.textContent, b.getAttribute("aria-label")])), [
    ["Gudfadern (1972)", "Lägg Gudfadern (1972) i kuvertet"],
    ["Gudfadern del II (1974)", "Lägg Gudfadern del II (1974) i kuvertet"],
    ["Gudfadern del III (1990)", "Lägg Gudfadern del III (1990) i kuvertet"],
  ]);
  await page.click("#postResults button");
  assert.deepEqual(await picked(page), ["Gudfadern (1972)"]);
  assert.equal(await page.inputValue("#postSearch"), "");
  assert.equal(await page.textContent("#postCount"), "1 av 5 i kuvertet.");
  assert.equal(await page.evaluate(() => document.activeElement.id), "postSearch", "ready for the next");
  await page.fill("#postSearch", "qqqq");
  assert.equal(await page.textContent("#postCount"), "Ingen film på den här listan heter så.");
  // A film already in the envelope is not offered again.
  await page.fill("#postSearch", "gudfadern");
  assert.deepEqual(await page.$$eval("#postResults button", (bs) => bs.map((b) => b.textContent)), ["Gudfadern del II (1974)", "Gudfadern del III (1990)"]);
  // The best films you have ranked, in one go: they take the envelope over.
  assert.equal((await page.textContent(".post-quick")).trim(), "Lägg i dina 3 bästa");
  await page.click(".post-quick button");
  assert.deepEqual(await picked(page), ["Casablanca (1942)", "Amadeus (1984)", "Rocky (1976)"]);
  await add(page, "parasit");
  await add(page, "gudfadern");
  assert.deepEqual(await picked(page), ["Casablanca (1942)", "Amadeus (1984)", "Rocky (1976)", "Parasit (2019)", "Gudfadern (1972)"]);
  // Five is full.
  assert.equal(await page.textContent("#postCount"), "Kuvertet är fullt: fem filmer.");
  assert.equal(await page.isDisabled("#postSearch"), true);
  // One taken out, another put in.
  await page.click('#postPicked button[aria-label="Ta ur: Rocky"]');
  assert.equal((await picked(page)).length, 4);
  await add(page, "apocalypse");
  // Sealed: a link, a code to scan, and nothing in the link but the films, the name, the line and the day.
  await page.getByRole("button", { name: "Försegla kuvertet" }).click();
  await page.waitForSelector("#postOutput textarea");
  const link = await page.inputValue("#postOutput textarea");
  assert.ok(link.startsWith(env.url + "/#post="), link.slice(0, 60));
  assert.deepEqual(decodePost(link.split("#post=")[1]), {
    v: 1,
    from: "Maja",
    note: "Börja med den svartvita.",
    films: [
      { id: "1942-casablanca", t: "Casablanca", y: 1942 },
      { id: "1984-amadeus", t: "Amadeus", y: 1984 },
      { id: "2019-parasite", t: "Parasite", y: 2019 },
      { id: "1972-the-godfather", t: "The Godfather", y: 1972 },
      { id: "1979-apocalypse-now", t: "Apocalypse Now", y: 1979 },
    ],
    sent: "2026-12-03",
  });
  await page.waitForSelector("#postOutput .invite-qr, #postOutput .qr-wait");
  // Where the browser won't let a page copy, the link is selected to be copied by hand; where it will, it is copied.
  await page.getByRole("button", { name: "Kopiera länk" }).click();
  assert.equal(await toast(page, /markerad/), "Länken är markerad: kopiera den härifrån.");
  assert.equal(await page.evaluate(() => getSelection().toString() || document.activeElement.value.slice(document.activeElement.selectionStart, document.activeElement.selectionEnd)), link);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Kopiera länk" }).click();
  assert.equal(await toast(page, /kopierad/), "Kuvertets länk är kopierad.");
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), link);
  // What is in the envelope changes: the link made before is no longer its link.
  await page.getByRole("button", { name: "Redigera kuvertet" }).click();
  await page.fill("#postNote", "Eller börja var du vill.");
  assert.equal(await page.isHidden("#postOutput"), true);
  // The name is remembered for the next envelope; nothing else is.
  await page.click("#journeyClose");
  await page.click("#postCompose");
  assert.deepEqual([await page.inputValue("#postFrom"), await page.inputValue("#postNote"), (await picked(page)).length], ["Maja", "", 0]);
  assert.equal(await page.evaluate(() => document.activeElement.id), "postSearch");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("an envelope that comes by post is taken in as an envelope of its own, and drawn from one film at a time", async () => {
  const post = { v: 1, from: "Maja", note: "Start with the black-and-white one.", films: FIVE, sent: "2026-12-03" };
  const code = encodePost(post),
    listId = postListId(post);
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  await context.clock.setFixedTime(new Date("2026-12-05T19:40:00"));
  const page = await openPage(context, "/#post=" + code);
  await page.waitForSelector("#journeyDialog[open]");
  // Sealed: who it is from, the line, how many films. Not which. And the envelope is out of the address bar.
  assert.equal(await page.textContent("#journeyTitle"), "An envelope has come by post");
  assert.deepEqual(await page.$$eval("#journeyContent > p, #journeyContent > blockquote", (els) => els.map((el) => el.textContent)), [
    "From Maja",
    "Start with the black-and-white one.",
    "5 films, sealed. Kuvert draws from it one film at a time, when you are ready for the next.",
    "It becomes an envelope of its own here, beside your other lists. Nothing of yours is changed, and nothing is sent back.",
  ]);
  assert.ok(!(await page.textContent("#journeyContent")).includes("Casablanca"));
  assert.equal(await page.evaluate(() => location.hash), "#tonight");
  // Arriving changes nothing; nor does "Not now".
  await page.getByRole("button", { name: "Not now" }).click();
  assert.deepEqual(await page.evaluate(() => [window.kuvert.app.list.id, localStorage.getItem("kuvert:lists"), document.getElementById("journeyDialog").open]), ["builtin", null, false]);

  // Taken in: Kuvert opens on the envelope, named for who sent it, with its line under the name.
  await page.goto(env.url + "/#post=" + code);
  await page.reload();
  await started(page);
  await page.waitForSelector("#journeyDialog[open]");
  await Promise.all([page.waitForEvent("load"), page.getByRole("button", { name: "Take it in" }).click()]);
  await started(page, { list: listId });
  assert.deepEqual(await page.evaluate(() => [window.kuvert.app.list.name, window.kuvert.app.list.subtitle, window.kuvert.app.catalog.films.map((f) => f.id), document.documentElement.dataset.page]), ["By post from Maja", "Start with the black-and-white one.", FIVE.map((f) => f.id), "tonight"]);
  // One film at a time: the envelope's own draw, and what Kuvert knows about the film is on its ticket.
  await page.evaluate(() => (Math.random = () => 0));
  await page.click("#drawBtn");
  await page.waitForFunction(() => window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  const first = await page.evaluate(() => window.kuvert.app.store.p.current);
  assert.ok(FIVE.some((f) => f.id === first));
  const known = await page.$$eval("#pickFields .t-field", (fields) => Object.fromEntries(fields.map((field) => [field.dataset.field, field.querySelector("dd").textContent])));
  assert.ok(/^\d+ min$/.test(known.length) && known.director, "its length and who directed it: " + JSON.stringify(known));
  await page.click("#markBtn");
  await page.waitForSelector("#watchedPanel:not([hidden])");
  await page.click("#wpDone");
  await page.waitForFunction(() => !window.kuvert.app.stage.open && !window.kuvert.app.stage.busy);
  assert.match(await page.textContent("#eligibleCount"), /4 tickets left/);

  // On the Envelopes page it is among what has come by post, and leads back to Kuvert's own list.
  await page.evaluate(() => window.kuvert.app.router.show("journeys"));
  await shown(page, "journeys");
  await page.waitForSelector("#postReceived li");
  assert.deepEqual(await page.$$eval("#postReceived li", (lis) => lis.map((li) => [li.dataset.list, li.className, [...li.querySelectorAll("strong, q, .fine, button")].map((x) => x.textContent).join(" | ")])), [
    [listId, "post-card here", "By post from Maja | Start with the black-and-white one. | 5 films · 1 watched | Back to Kuvert"],
  ]);
  await Promise.all([page.waitForEvent("load"), page.click("#postReceived button")]);
  await started(page, { list: "builtin" });
  // The film watched there is watched here too (one record across lists), and the envelope has a horse on the shelf.
  assert.equal(await page.evaluate((id) => window.kuvert.app.store.p.seen.has(id), first), true);
  await page.evaluate(() => window.kuvert.app.router.show("horses"));
  await shown(page, "horses");
  await page.click('#horseRooms [data-room="cabinet"]');
  assert.deepEqual(await page.$$eval(".shelf-horse", (lis) => lis.map((li) => li.dataset.list).sort()), ["builtin", listId].sort());
  await page.evaluate(() => window.kuvert.app.router.show("journeys"));
  await shown(page, "journeys");
  assert.equal(await page.textContent("#postReceived button"), "Continue this envelope");

  // The same link again: the same envelope, taken in once.
  await page.goto(env.url + "/#post=" + code);
  await page.reload();
  await started(page);
  await page.waitForSelector("#journeyDialog[open]");
  assert.equal(await page.$eval("#journeyContent > p.fine", (p) => p.textContent), "You have taken this envelope in before: it is among your envelopes, as you left it.");
  await Promise.all([page.waitForEvent("load"), page.getByRole("button", { name: "Open this envelope" }).click()]);
  await started(page, { list: listId });
  assert.deepEqual(await page.evaluate(() => [Object.keys(JSON.parse(localStorage.getItem("kuvert:lists"))), window.kuvert.app.store.p.seen.size]), [[listId], 1]);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("an envelope that can't be read says so, and changes nothing", async () => {
  const context = await newContext();
  const six = Buffer.from(JSON.stringify({ v: 1, from: "X", note: "", films: [...FIVE, { id: "1999-magnolia", t: "Magnolia", y: 1999 }], sent: "2026-12-03" })).toString("base64url");
  for (const [code, said] of [["not-an-envelope", "That envelope could not be read."], [six, "An envelope by post holds five films at most."]]) {
    const page = await openPage(context, "/#post=" + code);
    assert.equal(await toast(page, /envelope/), said);
    assert.deepEqual(await page.evaluate(() => [location.hash, document.getElementById("journeyDialog").open, window.kuvert.app.list.id, localStorage.getItem("kuvert:lists")]), ["#tonight", false, "builtin", null]);
    assert.deepEqual(await problems(page), []);
    await page.close();
  }
  await context.close();
});

test("the writing desk previews a surprise, lets the sender revise it and carries the chosen stationery to the receiver", async () => {
  const context = await newContext({ viewport: { width: 390, height: 844 } });
  const page = await openPage(context, "/#journeys");
  const click = (name) => page.locator("#journeyDialog").getByRole("button", { name, exact: true }).click();
  const note = "For the long summer evenings. ".repeat(6).trim();
  await page.click("#postCompose");
  await page.fill("#postTo", "Åsa");
  await page.fill("#postFrom", "Olle");
  await page.fill("#postNote", note);
  for (const name of ["Linden", "Pine green", "Crescent moon"]) await page.locator(".post-drawer").getByTitle(name).click();
  assert.equal(await page.textContent(".post-slip strong"), "For Åsa");
  await page.waitForSelector(".post-cover .post-paper-2");
  assert.equal(await page.textContent(".post-cover .post-label text:last-of-type"), "25");
  await click("Choose films");
  assert.equal(await page.locator(".post-sheet .illustrated-film").count(), 12);
  await click("Next");
  await click("Previous");
  await page.locator(".post-pick").first().click();
  await click("Back to stationery");
  await add(page, "casablanca");
  assert.equal(await page.locator(".post-picked .illustrated-film").count(), 2);
  await click("Seal the envelope");
  const link = await page.inputValue("#postOutput textarea");
  const post = decodePost(link.split("#post=")[1]);
  assert.deepEqual(post.stationery, { paper: 2, wax: 1, stamp: 1 });
  assert.equal(post.to, "Åsa");
  assert.equal(post.revealAll, undefined);
  await click("Preview as recipient");
  assert.equal(await page.textContent(".post-notepaper strong"), "For Åsa");
  assert.equal(await page.locator(".post-contents li").count(), 0);
  await click("Break the seal");
  assert.equal(await page.locator(".post-contents li").count(), 1);
  await click("Reveal next film");
  assert.equal(await page.locator(".post-contents li").count(), 2);
  await click("Seal again");
  assert.equal(await page.locator(".post-contents li").count(), 0);
  await click("Back to envelope");
  await click("Edit envelope");
  assert.equal(await page.inputValue("#postNote"), note);
  await page.uncheck("#postSurprise");
  await click("Seal the envelope");
  const revised = await page.inputValue("#postOutput textarea");
  assert.equal(decodePost(revised.split("#post=")[1]).revealAll, true);
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:lists")), null);
  const receiver = await openPage(context, "/" + new URL(revised).hash);
  await receiver.waitForSelector(".post-arrival .post-paper-2");
  assert.equal(await receiver.textContent(".post-arrival strong"), "For Åsa");
  assert.deepEqual(await receiver.locator(".post-contents strong").allTextContents(), post.films.map(f => f.t));
  await Promise.all([receiver.waitForEvent("load"), receiver.getByRole("button", { name: "Take it in" }).click()]);
  await started(receiver, { list: postListId(post) });
  await receiver.evaluate(() => window.kuvert.app.router.show("journeys"));
  await receiver.waitForSelector("#postReceived .post-paper-2");
  assert.equal(await receiver.textContent("#postReceived q"), note);
  const saved = await receiver.evaluate(async id => {
    const { exportLibrary, validateLibraryBackup } = await import("./js/storage/library-backup.js");
    const backup = validateLibraryBackup(exportLibrary(localStorage, { store: window.kuvert.app.store }));
    return backup.lists.find(entry => entry.id === id).definition;
  }, postListId(post));
  assert.equal(saved.subtitle, note);
  assert.deepEqual(saved.stationery, post.stationery);
  assert.deepEqual(await problems(receiver), []);
  assert.deepEqual(await problems(page), []);
  await context.close();
});
