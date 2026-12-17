// Phones: no page is ever wider than the screen, so nothing slides sideways. Checked with the clipping
// safety net (main, .appbar { overflow-x: clip }) switched off, so a real overflow can't hide behind it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { env, newContext, openPage, problems, started } from "./helpers.mjs";
import { CURATED_COLLECTIONS } from "../../js/data/curated.js";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAADCAIAAAA2iEnWAAAAFklEQVR4nGP4z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==", "base64");

// A stand-in TMDB with long names everywhere, so tickets and rows are as full as they get.
async function fullTmdb(context) {
  const films = new Map();
  const id = (s) => ([...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 17) % 900000) + 1000;
  await context.route("https://api.themoviedb.org/**", (route) => {
    const req = route.request(),
      u = new URL(req.url()),
      path = u.pathname.replace(/^\/3/, "");
    const json = (body) => route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: JSON.stringify(body) });
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    if (path === "/configuration") return json({ images: { secure_base_url: "https://image.tmdb.org/t/p/" } });
    if (path === "/search/movie") {
      const q = u.searchParams.get("query"),
        y = u.searchParams.get("primary_release_year"),
        m = id(q + y);
      films.set(m, { q, y });
      return json({ results: [{ id: m, title: q, original_title: q, release_date: y + "-06-01", poster_path: "/p" + m + ".jpg" }] });
    }
    const m = path.match(/^\/movie\/(\d+)$/),
      f = m && films.get(Number(m[1]));
    if (f)
      return json({
        id: Number(m[1]),
        title: f.q,
        original_title: f.q,
        release_date: f.y + "-06-01",
        runtime: 187,
        tagline: "An unforgettable, sweeping and extraordinarily long tagline that has to wrap on a phone.",
        poster_path: "/p" + m[1] + ".jpg",
        backdrop_path: "/b" + m[1] + ".jpg",
        budget: 123456789,
        revenue: 987654321,
        genres: [{ name: "Drama" }, { name: "Romance" }, { name: "Science Fiction" }],
        credits: { cast: [{ name: "Maximilian Schellenberger-Longname" }, { name: "Christopher" }], crew: [{ job: "Director", name: "Apichatpong Weerasethakul" }] },
        "watch/providers": { results: { SE: { flatrate: [{ provider_name: "Netflix" }, { provider_name: "SVT Play" }], rent: [{ provider_name: "Google Play Movies" }, { provider_name: "SF Anytime" }] } } },
        release_dates: { results: [] },
      });
    return route.fulfill({ status: 404, headers: CORS, body: "{}" });
  });
  await context.route("https://image.tmdb.org/**", (route) => route.fulfill({ status: 200, contentType: "image/png", headers: CORS, body: PNG }));
}

// Under reduced motion every change is still a transition, a hundredth of a millisecond long, and a box
// measured in the frame of the change has its old size: an envelope's long name, set a moment ago, is
// still at the size of the short one and runs off the screen for that one frame. Nothing in transition,
// then measure.
const calm = (page) => page.waitForFunction(() => document.getAnimations().every((a) => a.constructor.name !== "CSSTransition" || a.playState !== "running"));

async function widest(page) {
  await calm(page);
  return page.evaluate(() => {
    for (const el of document.querySelectorAll("main, .appbar")) el.style.setProperty("overflow-x", "visible", "important");
    // Past the right edge, and not inside a strip that's meant to be swiped sideways.
    const inScroller = (el) => {
      for (let p = el.parentElement; p && !p.matches("main, .appbar"); p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true;
      return false;
    };
    const W = document.documentElement.clientWidth,
      over = [...document.querySelectorAll("main *, .appbar *")]
        .filter((el) => el.getBoundingClientRect().right > W + 0.5 && el.getBoundingClientRect().width && !inScroller(el))
        .map((el) => (el.id ? "#" + el.id : el.tagName.toLowerCase() + "." + [...el.classList].join(".")));
    for (const el of document.querySelectorAll("main, .appbar")) el.style.removeProperty("overflow-x");
    return { width: document.documentElement.scrollWidth, W, over: over.slice(0, 5) };
  });
}

test("on phones, no page is wider than the screen", async () => {
  const cases = [
    ...[320, 360, 375, 390, 430].map((w) => [w, ""]),
    [360, "seagal"],
    [390, "seagal"],
    // The longest one-word name: Hitchcock Week in Swedish, Hitchcockveckan.
    [320, "envelope"],
    [390, "envelope"],
  ];
  for (const [w, mode] of cases) {
    const context = await env.browser.newContext({ viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await context.addInitScript((mode) => {
      localStorage.setItem("kuvert:welcomed", "1");
      if (mode === "seagal") localStorage.setItem("kuvert:mode", mode);
      if (mode === "envelope") localStorage.setItem("kuvert:lang", "sv");
    }, mode);
    await fullTmdb(context);
    const page = await openPage(context, "/");
    if (mode === "envelope") {
      const hitchcock = CURATED_COLLECTIONS.find((c) => c.id === "curated-hitchcock");
      await Promise.all([page.waitForEvent("load"), page.evaluate((pack) => window.kuvert.app.journeys.start(pack), hitchcock)]);
      await started(page, { list: "curated-hitchcock" });
    }
    await page.evaluate(() => {
      document.getElementById("tmdbTok").value = "eyJhbGciOiJIUzI1NiJ9.test-read-access-token.signature-for-tests-only";
      document.getElementById("tmdbSave").click();
    });
    // Posters in every row, as with TMDB connected.
    await page.waitForFunction(() => window.kuvert.app.details.connected);
    await page.evaluate(() => {
      const { store, catalog } = window.kuvert.app;
      catalog.films.slice(40, 70).forEach((f, i) => {
        store.markSeen(f.id, true);
        store.rate(f.id, (i % 10) / 2 + 0.5);
      });
    });
    const at = w + "px" + (mode ? " " + mode : "");
    const check = async (where) => {
      const r = await widest(page);
      assert.ok(r.width <= r.W && !r.over.length, `${where} is ${r.width}px wide on a ${r.W}px screen (${at}); past the edge: ${r.over.join(", ")}`);
    };
    await check("Tonight");
    if (mode === "envelope") {
      const gap = await page.evaluate(() => document.querySelector(".postmark").getBoundingClientRect().left - document.querySelector(".edition strong").getBoundingClientRect().right);
      assert.ok(gap >= 0, `the envelope's name mark stops before the postmark (${at})`);
    }
    await page.click("#drawBtn");
    await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
    await page.waitForTimeout(400);
    await check("Tonight's ticket");
    await page.evaluate(() => window.kuvert.app.router.show("station"));
    await page.waitForFunction(() => window.kuvert.app.station.fontsReady && !window.kuvert.app.station.busy);
    await check("The station");
    await page.click("#stDraw");
    await page.waitForFunction(() => !window.kuvert.app.station.busy && !document.getElementById("stTicket").hidden);
    await check("The station's ticket");
    for (const name of ["library", "stats", "settings"]) {
      await page.evaluate((n) => window.kuvert.app.router.show(n), name);
      if (name === "library") await page.evaluate(() => (document.getElementById("watchedArchive").open = true));
      await page.waitForTimeout(500);
      await check(name[0].toUpperCase() + name.slice(1));
    }
    assert.deepEqual(await problems(page), []);
    await context.close();
  }
});

test("dialogs span the phone and center on desktop, with a full-screen print viewer at every size", async () => {
  for (const w of [320, 390, 600, 1280]) {
    const context = await newContext({ viewport: { width: w, height: 844 } });
    const page = await openPage(context, "/");
    // A page's own stylesheet is turned on when the page is first shown. Here all of them are, so every dialog's rules apply.
    await page.evaluate(() =>
      Promise.all(
        [...document.querySelectorAll('link[rel="stylesheet"][media="not all"]')].map(
          (link) =>
            new Promise((done) => {
              link.media = "all";
              if (link.sheet) return done();
              for (const type of ["load", "error"]) link.addEventListener(type, done, { once: true });
            }),
        ),
      ),
    );
    const edges = await page.evaluate(() =>
      [...document.querySelectorAll("dialog")].map((dialog) => {
        // (Opened and closed here by hand: nothing of the app's is to act on it.)
        dialog.addEventListener("close", (e) => e.stopImmediatePropagation(), { capture: true, once: true });
        dialog.style.setProperty("transition", "none");
        dialog.showModal();
        const { left, right, top, bottom } = dialog.getBoundingClientRect();
        dialog.close();
        dialog.style.removeProperty("transition");
        return [dialog.id, Math.round(left), Math.round(right), Math.round(top), Math.round(bottom)];
      }),
    );
    assert.ok(edges.length >= 15, "every dialog is looked at: " + edges.length);
    for (const [id, left, right, top, bottom] of edges) {
      if (id === "printViewer") assert.deepEqual([left, top, right, bottom], [0, 0, w, 844]);
      else if (w <= 600) assert.deepEqual([left, right], [0, w], id + " on a " + w + "px screen");
      // (Lights down is the whole screen at any width: the middle of it too.)
      else assert.ok((left > 0 || id === "lightsDialog") && Math.abs(left - (w - right)) <= 1, id + " stands in the middle of a " + w + "px screen: " + left + " to " + right);
    }
    assert.deepEqual(await problems(page), []);
    await context.close();
  }
});

// The bar on a phone: the horse and the name, then the tally. What the bar shows of each: the name whole or
// cut short; the count and the cheer on the bar's one line ("shown"), dropped below it where the bar
// doesn't show ("aside"), or not there at all.
async function bar(page) {
  await calm(page);
  return page.evaluate(() => {
    const q = (sel) => document.querySelector(sel),
      name = q(".brand-name"),
      tally = q("#tally").getBoundingClientRect();
    const placed = (el) => {
      if (!el || getComputedStyle(el).display === "none") return "hidden";
      const r = el.getBoundingClientRect();
      if (r.top >= tally.bottom - 1) return "aside";
      return r.left >= tally.left - 1 && r.right <= Math.min(tally.right, document.documentElement.clientWidth) + 1 && (r.top + r.bottom) / 2 < tally.bottom ? "shown" : "cut";
    };
    return { name: getComputedStyle(q(".brand")).display === "none" ? "hidden" : name.scrollWidth <= name.clientWidth + 1 ? "whole" : "cut", count: placed(q(".tally-count")), cheer: placed(q("#tally .cheer")) };
  });
}

test("on a phone the bar keeps the name whole: the cheer after the count steps aside first", async () => {
  const context = await env.browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem("kuvert:welcomed", "1"));
  const page = await openPage(context, "/");
  const watched = async (n) => {
    await page.evaluate((n) => window.kuvert.app.catalog.films.slice(0, n).forEach((f) => window.kuvert.app.store.markSeen(f.id, true)), n);
    await page.waitForFunction((n) => document.getElementById("tally").textContent.startsWith(n + " of "), n);
  };
  const at = async (width, where) => {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate((w) => window.kuvert.app.router.show(w), where);
    return bar(page);
  };
  // "5 of 275 watched" and "Bra start" fit beside the name.
  await watched(5);
  assert.deepEqual(await at(390, "library"), { name: "whole", count: "shown", cheer: "shown" });
  // "112 of 275 watched" and "På god väg" don't: the cheer goes, the name stays. Tonight's bar has no name
  // in it, so the cheer is there; so is it on a wider phone.
  await watched(112);
  assert.deepEqual(await at(390, "library"), { name: "whole", count: "shown", cheer: "aside" });
  assert.deepEqual(await at(390, "stats"), { name: "whole", count: "shown", cheer: "aside" });
  assert.deepEqual(await at(390, "tonight"), { name: "hidden", count: "shown", cheer: "shown" });
  assert.deepEqual(await at(430, "library"), { name: "whole", count: "shown", cheer: "shown" });
  // The longest tally there is, "200 of 275 watched" and "Över halvvägs", on every size of phone.
  await watched(200);
  for (const width of [320, 360, 375, 390, 412, 430]) {
    const seen = await at(width, "library");
    assert.deepEqual([seen.name, seen.count, seen.cheer === "shown" || seen.cheer === "cut"], ["whole", "shown", false], width + "px: " + JSON.stringify(seen));
  }
  assert.deepEqual(await at(480, "library"), { name: "whole", count: "shown", cheer: "shown" });
  // An envelope with a name too long for any phone: the name still trails off, but only once the cheer has gone.
  const hitchcock = CURATED_COLLECTIONS.find((c) => c.id === "curated-hitchcock");
  await page.setViewportSize({ width: 390, height: 844 });
  await Promise.all([page.waitForEvent("load"), page.evaluate((pack) => window.kuvert.app.journeys.start(pack), hitchcock)]);
  await started(page, { list: "curated-hitchcock" });
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(await at(390, "library"), { name: "cut", count: "shown", cheer: "aside" });
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("SEAGAL, with no cheer to give up and a wider face, still fits its name beside a three-digit count", async () => {
  const context = await env.browser.newContext({ viewport: { width: 320, height: 700 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript(() => {
    localStorage.setItem("kuvert:welcomed", "1");
    localStorage.setItem("kuvert:mode", "seagal");
  });
  const page = await openPage(context, "/");
  await page.evaluate(() => {
    window.kuvert.app.catalog.films.slice(0, 112).forEach((f) => window.kuvert.app.store.markSeen(f.id, true));
    window.kuvert.app.router.show("library");
  });
  await page.waitForFunction(() => document.getElementById("tally").textContent.startsWith("112 of "));
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 700 });
    assert.deepEqual(await bar(page), { name: "whole", count: "shown", cheer: "hidden" }, width + "px");
  }
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("Kuvert is set in Playfair Display, Familjen Grotesk and Courier Prime, from its own files", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  await page.click("#drawBtn");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
  const seen = await page.evaluate(async () => {
    await document.fonts.ready;
    const first = (sel) => getComputedStyle(document.querySelector(sel)).fontFamily.split(",")[0].replaceAll('"', "").trim();
    return {
      faces: [first("#pickTitle"), first(".marquee-title"), first("body"), first("#drawSub"), first(".t-head"), first("#pickFields dd")],
      loaded: ['600 20px "Playfair Display"', 'italic 500 20px "Playfair Display"', '16px "Familjen Grotesk"', '600 16px "Familjen Grotesk"', '12px "Courier Prime"'].filter((f) => !document.fonts.check(f, "Åäö 1917")),
      files: performance.getEntriesByType("resource").filter((r) => r.name.endsWith(".woff2")).map((r) => new URL(r.name).pathname.split("/").pop()),
      fontOrigins: [...new Set(performance.getEntriesByType("resource").filter((r) => r.name.endsWith(".woff2")).map((r) => new URL(r.name).origin))],
      origins: [...new Set(performance.getEntriesByType("resource").map((r) => new URL(r.name).origin))],
    };
  });
  // The ticket's head is typewritten; its line of facts reads in the same face as the rest of the ticket.
  assert.deepEqual(seen.faces, ["Playfair Display", "Playfair Display", "Familjen Grotesk", "Familjen Grotesk", "Courier Prime", "Familjen Grotesk"]);
  assert.deepEqual(seen.loaded, [], "every face the page asks for is there");
  assert.ok(seen.files.length >= 3 && seen.files.every((f) => /^(playfair|familjen|courier-prime|geist-arrows|noto-symbols)/.test(f)), seen.files.join(", "));
  assert.deepEqual(seen.fontOrigins, [env.url], "every font file is Kuvert's own");
  // The only thing Kuvert fetches from elsewhere is a film's poster, from TMDB's image server.
  assert.deepEqual(seen.origins.filter((o) => o !== "https://image.tmdb.org"), [env.url], "and nothing else is fetched from anywhere else");
  // The envelope's name still fits beside the horse, and a long title still fits the ticket.
  const fits = await page.evaluate(() => {
    const within = (sel) => { const e = document.querySelector(sel), r = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(); return r.left >= p.left - 1 && r.right <= p.right + 1; };
    return { title: within("#pickTitle"), head: document.querySelector(".t-head").scrollWidth <= document.querySelector(".t-head").clientWidth + 1, page: document.documentElement.scrollWidth <= innerWidth };
  });
  assert.deepEqual(fits, { title: true, head: true, page: true });
  assert.deepEqual(await problems(page), []);
  await context.close();
});
