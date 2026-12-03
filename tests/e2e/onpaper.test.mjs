// Kuvert on paper (js/views/paper.js): a sheet of tickets to cut out, the code on a ticket that marks its
// film watched, a horse to fold, and the year as a book. What the page previews is what the printer gets,
// so these print for real, to a PDF, and count its pages.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { env, newContext, openPage, started, problems } from "./helpers.mjs";

const golden = JSON.parse(readFileSync(new URL("../fixtures/golden.json", import.meta.url), "utf8"));
const withSave = (context) => context.addInitScript((save) => localStorage.getItem("kuvert:v4") ?? localStorage.setItem("kuvert:v4", save), golden.builtin.full.browser);

/** Presses a Print button with the printer's window left shut, and says what was sent: the sheets, and the PDF they make. */
async function printed(page, button) {
  await page.evaluate(() => (window.print = () => (window.__printed = (window.__printed || 0) + 1)));
  await page.click(button);
  const sheets = await page.$$eval("#printRoot > svg.print-sheet", (svgs) => svgs.map((svg) => ({ viewBox: svg.getAttribute("viewBox"), label: svg.getAttribute("aria-label") })));
  await page.emulateMedia({ media: "print" });
  // On paper: the sheets and nothing else of the app.
  const showing = await page.evaluate(() => [...document.body.children].filter((el) => el.checkVisibility()).map((el) => el.id || el.tagName));
  const first = await page.evaluate(() => {
    const r = document.querySelector("#printRoot > svg").getBoundingClientRect();
    return [Math.round(r.left), Math.round(r.top), Math.round((r.width / r.height) * 1000)];
  });
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: "screen" });
  // Printing is over (the browser said so while making the PDF): the page is the app again.
  await page.waitForFunction(() => !("printing" in document.documentElement.dataset) && !document.querySelector("#printRoot > *"));
  const text = pdf.toString("latin1");
  return { sheets, showing, first, pages: (text.match(/\/Type\s*\/Page(?![s\w])/g) || []).length, box: text.match(/\/MediaBox\s*\[\s*([\d.\s]+)\]/)?.[1].trim().split(/\s+/).map((n) => Math.round(Number(n))) };
}

test("tickets to cut out: fourteen drawn at random or every one left, each with its code, printed a sheet to a page", async () => {
  const context = await newContext();
  await withSave(context);
  const page = await openPage(context, "/");
  // Stats has the door.
  await page.click('a[data-route="stats"]:visible');
  await page.click('.doors a[data-route="paper"]');
  await page.waitForFunction(() => window.kuvert.app.router.page === "paper");
  await page.waitForSelector("#paperTickets svg", { state: "visible" });
  assert.equal(await page.getAttribute('.tabs a[data-route="stats"]', "aria-current"), "page");
  assert.equal((await page.textContent("#paperTicketsNote")).trim(), "14 tickets on 1 sheet.");
  const shown = () =>
    page.$$eval("#paperTickets svg > g", (groups) => groups.map((g) => [...g.querySelectorAll("text")].map((node) => node.textContent)));
  const first = await shown();
  assert.equal(first.length, 14);
  // Each is a film still to watch, with its number, and a code that asks Kuvert to mark that film.
  const facts = await page.evaluate(async () => {
    const { app } = window.kuvert,
      { codeOf, watchedLink } = await import("./js/print/code.js");
    const drawn = app.paperPage.drawn;
    return {
      ids: drawn.map((f) => f.id),
      unseen: drawn.every((f) => !app.store.p.seen.has(f.id)),
      titles: drawn.map((f) => f.t),
      numbers: drawn.map((f) => "No " + app.catalog.ticketNumber(f)),
      codes: drawn.map((f) => codeOf(watchedLink(f.id, location.href)).d),
      onSheet: [...document.querySelectorAll("#paperTickets svg > g")].map((g) => [...g.querySelectorAll("path")].map((p) => p.getAttribute("d"))),
      link: watchedLink(drawn[0].id, location.href),
    };
  });
  assert.equal(new Set(facts.ids).size, 14);
  assert.equal(facts.unseen, true);
  facts.titles.forEach((title, i) => assert.ok(first[i].join(" ").replace(/\s+/g, " ").includes(title.slice(0, 12)), title + " in " + first[i]));
  facts.numbers.forEach((no, i) => assert.equal(first[i].at(-1), no));
  facts.codes.forEach((d, i) => assert.ok(facts.onSheet[i].includes(d), "ticket " + i + " carries its own code"));
  assert.equal(facts.link, env.url + "/#watched=" + facts.ids[0]);
  // The sheet printed is the sheet shown.
  let out = await printed(page, "#paperPrintTickets");
  assert.deepEqual(out.sheets, [{ viewBox: "0 0 210 297", label: "Tickets to cut out, sheet 1 of 1" }]);
  assert.deepEqual(out.showing, ["printRoot"]);
  assert.deepEqual(out.first, [0, 0, Math.round((210 / 297) * 1000)], "from the paper's edge, in A4's shape");
  assert.deepEqual([out.pages, out.box], [1, [0, 0, 595, 842]], "one A4 page");
  assert.equal(await page.evaluate(() => window.__printed), 1);
  assert.deepEqual(await shown(), first, "still the same fourteen");
  // Fourteen others.
  await page.click("#paperOthers");
  const others = await shown();
  assert.equal(others.length, 14);
  assert.notDeepEqual(others, first);
  // Every winner still to watch: as many sheets as it takes, and that many pages.
  await page.selectOption("#paperWhich", "winners");
  const winners = await page.evaluate(() => window.kuvert.app.catalog.films.filter((f) => window.kuvert.app.catalog.isWinner(f) && !window.kuvert.app.store.p.seen.has(f.id)).length);
  assert.equal((await page.textContent("#paperTicketsNote")).trim(), winners + " tickets on " + Math.ceil(winners / 14) + " sheets.");
  assert.equal(await page.isHidden("#paperOthers"), true);
  out = await printed(page, "#paperPrintTickets");
  assert.equal(out.sheets.length, Math.ceil(winners / 14));
  assert.equal(out.pages, Math.ceil(winners / 14));
  assert.equal(out.sheets.at(-1).label, "Tickets to cut out, sheet " + out.sheets.length + " of " + out.sheets.length);
  await page.selectOption("#paperWhich", "all");
  const left = await page.evaluate(() => window.kuvert.app.catalog.films.filter((f) => !window.kuvert.app.store.p.seen.has(f.id)).length);
  assert.equal((await page.textContent("#paperTicketsNote")).trim(), left + " tickets on " + Math.ceil(left / 14) + " sheets.");
  assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a ticket's code, scanned: Kuvert asks, then the film is watched tonight and waits for its stars", async () => {
  const context = await newContext();
  // The address a ticket's code holds.
  const page = await openPage(context, "/#watched=1942-casablanca");
  await page.waitForSelector("#confirmDialog[open]");
  assert.equal(await page.textContent("#confirmTitle"), "Mark Casablanca watched?");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.size), 0, "nothing is marked by the address alone");
  assert.equal(await page.evaluate(() => location.hash), "#tonight", "and the address is the app's own again");
  await page.click("#confirmYes");
  await page.waitForSelector("#watchedPanel:not([hidden])");
  assert.deepEqual(await page.evaluate(() => [...window.kuvert.app.store.p.seen]), ["1942-casablanca"]);
  assert.match(await page.textContent("#ticket"), /Casablanca/);
  await page.keyboard.press("5");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.reviews["1942-casablanca"].rating), 5);
  // It is a turn like any other: in the diary, and one to step back.
  assert.deepEqual(await page.evaluate(() => window.kuvert.app.diary.turns().map((turn) => turn.a)), ["draw", "progress", "rating"]);

  // The same ticket again: already watched. A ticket from another list: not this one's. Neither changes anything.
  for (const [hash, said] of [
    ["#watched=1942-casablanca", "Casablanca is already marked watched."],
    ["#watched=1900-no-such-film", "That ticket is for a film that isn't on this list."],
  ]) {
    await page.goto(env.url + "/tools/blank.html");
    await page.goto(env.url + "/" + hash);
    await started(page);
    await page.waitForFunction((text) => document.getElementById("toastText").textContent === text, said);
    assert.equal(await page.isVisible("#confirmDialog"), false);
    assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.size), 1);
  }
  // Scanned, and then thought better of: nothing is marked.
  await page.goto(env.url + "/tools/blank.html");
  await page.goto(env.url + "/#watched=1927-wings");
  await started(page);
  await page.waitForSelector("#confirmDialog[open]");
  await page.click("#confirmNo");
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.has("1927-wings")), false);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a horse to fold, painted as far as yours; the year as a book, a page to a sheet", async () => {
  const context = await newContext();
  await context.clock.setFixedTime(new Date("2026-12-02T20:00:00"));
  await withSave(context);
  const page = await openPage(context, "/#paper");
  await page.waitForSelector("#paperHorse svg", { state: "visible" });
  const save = JSON.parse(golden.builtin.full.browser);
  // The horse: one sheet, named for what it is, painted as the masthead's horse is.
  assert.equal(await page.getAttribute("#paperHorse svg", "aria-label"), "A dala horse to fold");
  assert.equal((await page.textContent("#paperHorseNote")).trim(), "It is painted as far as yours is: red coat.");
  assert.deepEqual(await page.$$eval("#paperHorse svg text", (nodes) => nodes.map((node) => node.textContent)), ["A dala horse to fold", "1. Cut along the outer line.", "2. Fold along the dotted line, the paint outside.", "3. Stand it on its four legs.", "KUVERT", "KUVERT", "Kuvert · red coat", "Kuvert · painted as far as yours is"]);
  let out = await printed(page, "#paperPrintHorse");
  assert.deepEqual([out.sheets.length, out.pages, out.showing], [1, 1, ["printRoot"]]);

  // The book: the year with films in it, a cover, the months, a last page.
  assert.deepEqual(await page.$$eval("#paperYear option", (options) => options.map((o) => o.value)), ["2026"]);
  const dated = save.seen.filter((id) => (save.dates[id] || "").startsWith("2026-"));
  const pages = await page.$$eval("#paperBook svg", (svgs) => svgs.map((svg) => [...svg.querySelectorAll("text")].map((node) => node.textContent)));
  assert.equal((await page.textContent("#paperBookNote")).trim(), pages.length + " pages, A4.");
  assert.ok(pages.length >= 3);
  for (const text of ["THE FILM YEAR", "2026", "Kuvert", String(dated.length), "FILMS"]) assert.ok(pages[0].includes(text), text + " on the cover");
  assert.ok(pages[1].includes("January"), "the months begin overleaf");
  assert.ok(pages.at(-1).includes("The year's best") && pages.at(-1).includes("The year in numbers"));
  // Every dated film of the year has its ticket, with the day struck on it.
  const inside = pages.slice(1, -1).flat();
  assert.equal(inside.filter((text) => text === "2026").length, dated.length, "a postmark for each");
  assert.ok(inside.includes("Sunset Boulevard") && inside.includes("01.01"));
  // The lines written about them are printed, unless asked not to be.
  const lines = (list) => list.filter((text) => /^“.*”$/.test(text)).length;
  assert.ok(lines(inside) > 0);
  await page.uncheck("#paperLines");
  assert.equal(lines(await page.$$eval("#paperBook svg text", (nodes) => nodes.map((node) => node.textContent))), 0);
  out = await printed(page, "#paperPrintBook");
  assert.deepEqual([out.sheets.length, out.pages, out.showing], [pages.length, pages.length, ["printRoot"]]);
  assert.deepEqual(out.box, [0, 0, 595, 842]);
  assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  assert.deepEqual(await problems(page), []);
  await context.close();

  // With nothing dated there is no year to print, and the page says so. At the depot there is no horse.
  const bare = await newContext({ viewport: { width: 390, height: 844 } });
  await bare.addInitScript(() => localStorage.setItem("kuvert:mode", "seagal"));
  const depot = await openPage(bare, "/#paper");
  await depot.waitForSelector("#paperTickets svg", { state: "visible" });
  assert.equal(await depot.isHidden("#paperHorseBlock"), true);
  assert.equal(await depot.isVisible("#paperBookEmpty"), true);
  assert.equal(await depot.isHidden("#paperBookControls"), true);
  assert.ok((await depot.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "no sideways scroll on a phone");
  assert.deepEqual(await problems(depot), []);
  await bare.close();
});
