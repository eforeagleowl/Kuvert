// Accessibility: axe-core (WCAG 2.2 A and AA, plus its best practices) over every page and dialog, in
// English, Swedish, SEAGAL and Galan, on a phone and a desktop. The audit runs with the page's security
// policy bypassed so axe can be loaded; the other browser tests check that policy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { env, go, started } from "./helpers.mjs";

// Found wherever the packages are installed.
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

/** Every finding, as "rule: where (why)". */
async function audit(page, include = null) {
  if (!(await page.evaluate(() => !!window.axe))) await page.evaluate(AXE);
  // Let any transition finish first: newer headless Chromium can hold one at its first frame for a while,
  // and axe would see a button halfway between two states.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.constructor.name !== "CSSTransition" || a.playState !== "running"), null, { timeout: 3000 }).catch(() => {});
  const { violations } = await page.evaluate(([inc, tags]) => window.axe.run(inc ? { include: [inc] } : document, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations"] }), [include, TAGS]);
  return violations.flatMap((v) =>
    v.nodes
      // A row scrolled under the fixed tab bar or the sticky header counts as "obscured" at that scroll
      // position; the page leaves room to scroll every one of them clear.
      .filter((n) => !(v.id === "target-size" && /obscured/.test(n.any?.[0]?.message || "")))
      .map((n) => `${v.id}: ${n.target.join(" ")} (${(n.any?.[0] || n.all?.[0] || n.none?.[0])?.message || v.help})`),
  );
}

/** `now`: the evening it is (the day it is otherwise). `agent`: the browser it says it is. */
async function open(lang, mode, width, { now = null, agent = null } = {}) {
  const context = await env.browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block", reducedMotion: "reduce", bypassCSP: true, isMobile: width < 500, hasTouch: width < 500, ...(agent ? { userAgent: agent } : {}) });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  if (now) await context.clock.setFixedTime(new Date(now));
  await context.addInitScript(([lang, mode]) => {
    localStorage.setItem("kuvert:welcomed", "1");
    localStorage.setItem("kuvert:lang", lang);
    if (mode === "seagal" || mode === "giga") localStorage.setItem("kuvert:mode", mode);
  }, [lang, mode]);
  const page = await context.newPage();
  await go(page, "/");
  if (mode === "gala") {
    await page.evaluate(() => window.kuvert.app.router.show("settings"));
    await Promise.all([page.waitForEvent("load"), page.click("#galaLink")]);
    await started(page);
  }
  // Some history, so the Library, Stats and the calendar have something in them.
  await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    catalog.films.slice(10, 20).forEach((f, i) => {
      store.markSeen(f.id, true);
      store.rate(f.id, (i % 5) + 1);
    });
  });
  return { context, page };
}

for (const [lang, mode, width] of [
  ["en", "", 1280],
  ["sv", "", 390],
  ["en", "seagal", 390],
  ["sv", "gala", 1280],
  ["en", "giga", 390],
]) {
  test(`every page passes axe: ${lang}${mode ? " " + mode : ""}, ${width}px`, async () => {
    const { context, page } = await open(lang, mode, width);
    const found = [];
    const check = async (where, include) => found.push(...(await audit(page, include)).map((f) => `${where} · ${f}`));
    await check("Tonight");
    await page.click("#drawBtn");
    await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
    await check("The ticket");
    if (mode !== "seagal") {
      // Lights down: the dark screen of the evening's second act, and its intermission.
      await page.click("#lightsDown");
      await page.waitForSelector("#lightsDialog[open]");
      await check("lights down", "#lightsDialog");
      // (GIGA has no intermission to take.)
      if (mode !== "giga") {
        await page.click("#lightsBreaks button");
        await check("the intermission", "#lightsDialog");
        await page.click("#lightsResume");
      }
      await page.click("#lightsLeave");
      await page.evaluate(() => localStorage.removeItem("kuvert:evening:" + window.kuvert.app.list.id));
      await page.evaluate(() => window.kuvert.app.render());
      await page.click("#shareBtn");
      await page.waitForSelector("#journeyDialog[open]");
      await check("the share choice", "#journeyDialog");
      await page.evaluate(() => document.getElementById("journeyDialog").close());
    }
    // Marked watched: the stub, with its extras open too.
    await page.click("#markBtn");
    await page.waitForSelector("#watchedPanel:not([hidden])");
    await page.click("#wpMore");
    await check("the stub");
    if (!mode || mode === "gala") {
      await page.evaluate(() => window.kuvert.app.router.show("foyer"));
      await check("Foajén", "#foyer");
      await page.click("#fj-zoom");
      await check("seasonal display", "#foyer");
    }
    for (const name of mode === "seagal" ? ["station", "library", "stats", "diary", "paper", "map", "settings"] : ["station", "journeys", "library", "stats", "diary", "paper", "academy", "map", "horses", "settings"]) {
      await page.evaluate((n) => window.kuvert.app.router.show(n), name);
      // Your Academy with a year to vote on and a year decided; the map with a station's card and its line's stops.
      if (name === "academy")
        await page.evaluate(async () => {
          const { academyYears } = await import("./js/state/academy.js");
          const { store, catalog } = window.kuvert.app,
            [vote, decided] = academyYears(store.p, catalog);
          for (const f of [...vote.films, ...decided.films]) store.markSeen(f.id, true);
          store.judge(decided.winner.id, "no", decided.films[1].id);
        });
      // The diary with letters to yourself: one sealed, one whose time has come.
      if (name === "diary" && mode !== "seagal")
        await page.evaluate(async () => {
          const { newLetter } = await import("./js/state/letters.js");
          const { diary } = window.kuvert.app;
          diary.write("letter", [{ f: "$letter:waits", k: "letter", v: newLetter("Not yet.", { at: "finale" }, { seen: 3 }) }]);
          diary.write("letter", [{ f: "$letter:due", k: "letter", v: newLetter("Dear me,\nhere we are.", { at: "films", n: 1 }, { seen: 0 }) }]);
          window.kuvert.app.render();
        });
      if (name === "map") {
        await page.waitForSelector("#mapArt svg");
        await page.evaluate(() => window.kuvert.app.mapPage.pick(window.kuvert.app.catalog.films[12].id));
      }
      if (name === "library") await page.evaluate(() => (document.getElementById("watchedArchive").open = true));
      // Ticking off films seen before Kuvert: the bar that says so.
      if (name === "library") await page.evaluate(() => window.kuvert.app.library.setBackfill(true));
      await page.waitForTimeout(400);
      await check(name);
      if (name === "library" && !mode) {
        await page.click('#listView [data-view="illustrated"]');
        await page.waitForSelector("#list.as-prints .illustrated-film");
        await check("the illustrated grid", "#list");
        await page.locator("#list .p-open").first().click();
        await page.waitForSelector("#printViewer[open]");
        await check("the print viewer", "#printViewer");
        await page.click("#printClose");
        await page.evaluate(() => window.kuvert.app.router.show("album"));
        await check("album cover", "#kva");
        await page.click("#ka-open");
        await page.selectOption("#ka-decade", "1940");
        await check("album pages", "#kva");
        await page.locator(".ka-film").first().click();
        await check("film stamp", "#ka-detail");
        await page.click("#ka-dismiss");
        await page.click("#ka-awards");
        await check("milestones", "#kva");
      }
      if (name === "stats" && !mode) {
        const select = (key) => page.click('#kv-year [data-key="fy-' + key + '"]');
        await select("journal");
        await check("film journal", "#kv-year");
        await page.locator(".fy-entry").first().click();
        await check("dated ticket", "#kv-year");
        await select("edit");
        await check("personal note and moment", "#reviewDialog");
        await page.fill("#reviewNote", "I remember the walk home.");
        await page.fill("#reviewMoment", "The opening scene.");
        await page.click("#saveReview");
        await page.waitForSelector(".fy-memory .fy-moment");
        await check("written note", "#kv-year");
        await select("return");
        await select("notes");
        await check("my notes", "#kv-year");
        await select("calendar");
        await check("film calendar", "#kv-year");
        await select("book");
        await check("yearbook cover", "#kv-year");
        await select("nextpage");
        await check("yearbook favorites", "#kv-year");
        await select("nextpage");
        await check("yearbook memory", "#kv-year");
        await select("pdf");
        await page.check("#fy-include");
        await check("yearbook download", "#fy-export");
        await page.click("#fy-export .btn-quiet");
        await select("nextpage");
        await check("yearbook index", "#kv-year");
        await select("overview");
      }
      // A letter, opened and read.
      if (name === "diary" && mode !== "seagal") {
        await page.evaluate(() => window.kuvert.app.letters.open("due"));
        await page.waitForSelector("#letterDialog[open]");
        await check("a letter", "#letterDialog");
        await page.evaluate(() => document.getElementById("letterDialog").close());
      }
      // The station's printed ticket too (Kuvert C's, Union Station's or the depot's).
      if (name === "station") {
        await page.waitForFunction(() => window.kuvert.app.station.fontsReady && !window.kuvert.app.station.busy);
        if (!mode) {
          await page.click("#stSettings");
          await check("station settings", "#stPreferences");
          await page.click("#stSettingsDone");
          await page.click("#stArr");
          await check("arrival stubs", "#stArrivals");
          await page.click("#stMap");
          await check("station line map", "#stMapPanel");
        }
        await page.click("#stDraw");
        await page.waitForFunction(() => !window.kuvert.app.station.busy && !document.getElementById("stTicket").hidden);
        await check("the station's ticket");
        // And the board put up for the room.
        await page.click("#stScreen");
        await page.waitForFunction(() => "screen" in document.documentElement.dataset && !window.kuvert.app.station.busy);
        await check("the big screen");
        await page.evaluate(() => window.kuvert.app.station.screen.leave());
      }
    }
    if (!mode) {
      const film = await page.evaluate(() => window.kuvert.app.catalog.films[10].id);
      for (const [name, how] of [
        ["the date dialog", (id) => window.kuvert.app.dialogs.editDate(id)],
        ["the note dialog", (id) => window.kuvert.app.dialogs.editReview(id)],
        ["a confirmation", () => void window.kuvert.app.dialogs.confirm({ title: "Sure?", text: "Really.", confirm: "Yes" })],
      ]) {
        await page.evaluate(how, film);
        await check(name, "dialog[open]");
        await page.evaluate(() => document.querySelector("dialog[open]")?.close());
      }
      // The ones that hold their own markup.
      for (const id of ["restoreDialog", "groupDialog", "codeDialog", "lbxDialog", "listDialog", "moodDialog", "legacyDialog"]) {
        await page.evaluate((d) => document.getElementById(d).showModal(), id);
        await check(id, "#" + id);
        await page.evaluate((d) => document.getElementById(d).close(), id);
      }
      await page.evaluate(() => window.kuvert.app.router.show("journeys"));
      await page.click("#collectionMine");
      await check("personal envelopes", "#page-journeys");
      await page.click("#collectionPassport");
      await check("collection stamps", "#page-journeys");
      await page.click("#collectionDiscover");
      // An envelope by post: being filled (two films in, one found, the link made), and one that has come.
      await page.click("#postCompose");
      await page.waitForSelector("#journeyDialog[open]");
      await page.fill("#postFrom", "Maja");
      for (const query of ["casablanca", "rocky"]) {
        await page.fill("#postSearch", query);
        await page.click("#postResults button");
      }
      await page.locator("#journeyContent .btn-primary").click();
      await page.waitForSelector("#postOutput textarea");
      await check("sealed envelope", "#journeyDialog");
      await page.click(".post-finished .btn");
      await check("recipient preview", "#journeyDialog");
      await page.click(".post-preview .row .btn");
      await page.click(".post-finished .link");
      await page.fill("#postSearch", "the");
      await check("an envelope being filled", "#journeyDialog");
      await page.evaluate(() => document.getElementById("journeyDialog").close());
      await page.evaluate(async () => {
        const { encodePost } = await import("./js/journeys/post.js");
        window.kuvert.app.post.receive(encodePost({ v: 1, from: "Olle", note: "For the dark evenings.", films: [{ id: "1942-casablanca", t: "Casablanca", y: 1942 }, { id: "1976-rocky", t: "Rocky", y: 1976 }], sent: "2026-12-03" }));
      });
      await page.waitForSelector("#journeyDialog[open] .sealed-invite");
      await check("an envelope come by post", "#journeyDialog");
      await page.evaluate(() => document.getElementById("journeyDialog").close());
      await page.evaluate(() => window.kuvert.app.router.show("journeys"));
      await page.locator("#curatedGrid .collection-card:not(.gala-card, .award-card)").last().locator("button").last().click();
      await page.waitForSelector("#journeyDialog[open]");
      await check("an envelope's preview", "#journeyDialog");
      await page.evaluate(() => document.getElementById("journeyDialog").close());
      await page.locator("#curatedGrid .award-card").locator("button").last().click();
      await page.waitForSelector("#journeyDialog[open]");
      await check("an award list's preview", "#journeyDialog");
      await page.evaluate(() => document.getElementById("journeyDialog").close());
      await page.evaluate(() => window.kuvert.app.router.show("stats"));
      await page.click("#openPassport");
      await page.waitForSelector("#passportDialog[open] .passport");
      await check("the cinema passport", "#passportDialog");
      await page.evaluate(() => document.getElementById("passportDialog").close());
    }
    await context.close();
    assert.deepEqual(found, []);
  });
}

// The notes under the envelope come one at a time (js/views/slips.js), so the walk above only ever meets the
// first of them. Here each has its turn, with the tab that says how many more are waiting: a letter whose time
// has come, a ticket from an earlier evening, this evening a year ago, a rematch, a copy to keep, a film set
// aside, the Home Screen (an iPhone that has not installed Kuvert) and, late at night, bedtime. The depot has
// the ones it keeps, in its own colours.
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
for (const [lang, mode, width, now, notes] of [
  ["en", "", 390, "2026-11-23T19:30:00", ["letterReady", "resumePick", "onThisDay", "rematch", "keepCopy", "skipReminder", "installHint"]],
  ["sv", "", 1280, "2026-11-24T01:30:00", ["letterReady", "resumePick", "onThisDay", "rematch", "keepCopy", "skipReminder", "sleepyNote"]],
  ["en", "seagal", 390, "2026-11-23T19:30:00", ["resumePick", "keepCopy", "skipReminder", "installHint"]],
]) {
  test(`every note under the envelope passes axe, each in its turn: ${lang}${mode ? " " + mode : ""}, ${width}px`, async () => {
    const { context, page } = await open(lang, mode, width, { now, agent: width < 500 ? IPHONE : null });
    await page.evaluate(async () => {
      const { store, diary, catalog } = window.kuvert.app;
      // This evening a year ago; a film set aside; a ticket drawn on an earlier evening, still in the envelope.
      store.markSeen(catalog.films[30].id, true, { date: "2025-11-23" });
      const [aside, saved] = catalog.films.filter((f) => !store.p.seen.has(f.id) && !f.tri);
      store.pick(aside.id);
      store.skipCurrent();
      store.pick(saved.id);
      store.p.drawnOn = "2026-01-10";
      store.save("ticket");
      // And a letter whose time has come.
      const { newLetter } = await import("./js/state/letters.js");
      diary.write("letter", [{ f: "$letter:due", k: "letter", v: newLetter("Dear me,\nhere we are.", { at: "films", n: 1 }, { seen: 0 }) }]);
    });
    await page.reload();
    await started(page);
    // (Waiting its turn: with a letter in front of it, it is not the one on the page.)
    await page.waitForSelector("#resumePick:not([hidden])", { state: "attached" });
    if (mode !== "seagal") {
      await page.click("#rematchLink");
      await page.waitForSelector("#rematch:not([hidden])", { state: "attached" });
    }
    const waiting = () => page.evaluate(() => [...document.querySelectorAll("#slips > .slip:not([hidden])")].map((slip) => slip.id));
    const found = [],
      had = [];
    const turn = async (id) => {
      await page.evaluate((note) => window.kuvert.app.slips.bring(note), id);
      // Out and settled: a slip still coming out is one axe can't see.
      await page.waitForFunction(() => document.getAnimations().every((a) => a.timeline !== document.timeline || !["CSSTransition", "CSSAnimation"].includes(a.constructor.name) || a.playState !== "running"));
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("#slips > .slip")].filter((slip) => slip.getClientRects().length).map((slip) => slip.id)), [id], "one note is out");
      assert.equal(await page.isVisible("#slipsNext"), true, "and the tab for the rest is on it");
      found.push(...(await audit(page, "#slips")).map((f) => `${id} · ${f}`));
      if (id === "letterReady") {
        // Check the tab even when the last click happened to leave the pointer elsewhere.
        await page.hover("#slipsNext");
        found.push(...(await audit(page, "#slipsNext")).map((f) => `next note on hover · ${f}`));
        await page.mouse.move(0, 0);
      }
      had.push(id);
    };
    for (const id of await waiting()) await turn(id);
    // The copy put off for now: on a phone the Home Screen's note has waited behind it.
    await page.evaluate(() => window.kuvert.app.slips.bring("keepCopy"));
    await page.click("#keepCopyLater");
    await page.waitForSelector("#keepCopy", { state: "hidden" });
    for (const id of (await waiting()).filter((note) => !had.includes(note))) await turn(id);
    await context.close();
    assert.deepEqual(had, notes, "every note had its turn");
    assert.deepEqual(found, []);
  });
}

test("on a phone, what takes the keyboard's focus is never behind the tab bar or the ticket's docked button", async () => {
  const { context, page } = await open("en", "", 390);
  /** Tab from `start` (or the top of the page) to the tab bar: every control of the page met on the way, with
   *  how much of it is behind a bar. */
  const walk = async (start = null) => {
    await page.evaluate((id) => {
      window.scrollTo(0, 0);
      document.activeElement.blur();
      if (id) document.getElementById(id).focus({ preventScroll: true });
    }, start);
    const met = [];
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press("Tab");
      // The page has scrolled to it, and the dock has had its say about what is on screen now.
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const at = await page.evaluate(() => {
        const el = document.activeElement,
          box = el.getBoundingClientRect(),
          dock = document.getElementById("ticketDock"),
          ceiling = document.querySelector(".appbar").getBoundingClientRect().bottom,
          floor = (dock.getClientRects().length ? dock : document.querySelector(".tabbar")).getBoundingClientRect().top;
        return {
          who: el.id || el.tagName.toLowerCase() + "." + el.className,
          bar: el.closest(".tabbar") ? "tabs" : el.closest("#ticketDock") ? "dock" : el.closest(".appbar, .skip-link") ? "top" : "",
          behind: Math.max(0, Math.round(box.bottom - floor), Math.round(ceiling - box.top)),
        };
      });
      if (at.bar === "tabs") return met;
      if (!at.bar) met.push(at);
    }
    assert.fail("Tab never reached the tab bar: " + JSON.stringify(met.slice(-3)));
  };
  const clear = (met) => met.filter((at) => at.behind).map((at) => `${at.who}: ${at.behind}px behind`);
  // The sealed envelope: its button, the two doors, tonight's preferences, the foot of the page.
  const sealed = await walk();
  assert.ok(sealed.some((at) => at.who === "toStation") && sealed.some((at) => at.who === "adjustPreferences"), "the walk met the page: " + sealed.map((at) => at.who));
  assert.deepEqual(clear(sealed), []);
  // A ticket out: its main button is a scroll away, so it stands in the dock, over the tab bar.
  await page.evaluate(() => {
    const { store, catalog, stage } = window.kuvert.app;
    window.scrollTo(0, 0);
    stage.openFilm(catalog.films.find((f) => !store.p.seen.has(f.id) && !f.tri).id);
  });
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForSelector("#ticketDock:not([hidden])");
  const ticket = await walk("ticket");
  for (const id of ["shelfBtn", "watchLink", "showAt", "lightsDown", "markBtn", "againBtn"]) assert.ok(ticket.some((at) => at.who === id), id + " is on the way: " + ticket.map((at) => at.who));
  assert.deepEqual(clear(ticket), []);
  await context.close();
});

test("the watch-days calendar is one stop for Tab, and the arrow keys move between days", async () => {
  const { context, page } = await open("en", "", 1280);
  await page.evaluate(() => window.kuvert.app.router.show("stats"));
  await page.waitForSelector(".heat-cell");
  assert.equal(await page.locator('.heat-cell[tabindex="0"]').count(), 1, "one day takes the focus from Tab");
  const focused = () => page.evaluate(() => [...document.querySelectorAll(".heat-cell")].indexOf(document.activeElement));
  await page.focus('.heat-cell[tabindex="0"]');
  const today = await focused();
  await page.keyboard.press("ArrowLeft");
  assert.equal(await focused(), today - 7, "left: the same day a week earlier");
  await page.keyboard.press("ArrowUp");
  assert.equal(await focused(), today - 8, "up: the day before");
  await page.keyboard.press("Home");
  assert.equal(await focused(), 0);
  await page.keyboard.press("End");
  assert.equal(await focused(), today, "end: today, the last day there is");
  await page.keyboard.press("ArrowRight");
  assert.equal(await focused(), today, "nothing past today");
  await page.keyboard.press("Tab");
  assert.equal(await focused(), -1, "Tab leaves the calendar");
  await context.close();
});
