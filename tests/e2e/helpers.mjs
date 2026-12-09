// Shared set-up for the browser tests: one static server and one Chromium per test file.
// Every page is watched for script errors, console errors and CSP / Trusted Types violations.
import { after, before } from "node:test";
import { chromium } from "playwright";
import { serve, CLASSIC } from "../../tools/serve.mjs";
import { onTestDay, testNow } from "./day.mjs";

export const env = { url: "", server: null, browser: null };

before(async () => {
  // Retired Kuvert Classic is back at /classic/ here, so the tests can check Kuvert still reads its saves.
  Object.assign(env, await serve(0, { mounts: CLASSIC }));
  env.browser = await chromium.launch();
  // Every context a test opens, however it opens it, is on the test's day.
  const open = env.browser.newContext.bind(env.browser);
  env.browser.newContext = async (options) => onTestDay(await open(options));
});
after(async () => {
  await env.browser?.close();
  env.server?.closeAllConnections?.();
  env.server?.close();
});

/** A fresh profile. Service workers are off unless a test is about them. `browser`: one the test launched itself. */
export async function newContext({ serviceWorkers = "block", viewport = { width: 1280, height: 900 }, welcomed = true, browser = null } = {}) {
  const options = { serviceWorkers, viewport, reducedMotion: "reduce" };
  const context = browser ? await onTestDay(await browser.newContext(options)) : await env.browser.newContext(options);
  // Nothing leaves the machine: TMDB, GitHub and fonts from elsewhere are all refused.
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript((welcomed) => {
    window.__problems = [];
    document.addEventListener("securitypolicyviolation", (e) => window.__problems.push("CSP: " + e.violatedDirective + " " + (e.blockedURI || "")));
    if (welcomed && !location.pathname.startsWith("/classic/")) localStorage.setItem("kuvert:welcomed", "1");
  }, welcomed);
  return context;
}

/**
 * Kuvert as it is with no posters of its own (js/data/posters.js empty). The poster job rewrites that file
 * every month, so a test about looking films up on TMDB, or about what a film without a poster shows,
 * starts from here rather than from whatever the file holds today.
 */
export const withoutShippedPosters = (context) =>
  context.route("**/js/data/posters.js", (route) => route.fulfill({ status: 200, contentType: "text/javascript", body: "export const POSTERS_AT = null;\nexport const POSTERS = {};\n" }));

/**
 * Kuvert's own posters, as fresh as if the monthly refresh had just run. Kuvert stops using them once they
 * are 180 days old (TMDB's terms), so a test about what posters look like starts from here: it would
 * otherwise begin to fail on the day the file it ships with turned too old. A test that sets its own clock
 * says when that is (`at`): posters fetched after the page's day are no fresher than ones too old.
 */
export const withFreshPosters = (context, at = null) =>
  context.route("**/js/data/posters.js", async (route) => {
    const response = await route.fetch();
    route.fulfill({ response, body: (await response.text()).replace(/POSTERS_AT = "[^"]*"/, 'POSTERS_AT = "' + (at || testNow()).toISOString().slice(0, 10) + '"') });
  });

/**
 * A poster for a test, as a PNG: the left 60% red, the rest blue, with a black bar across the top. Painted
 * on a canvas, not photographed off a page: a screenshot can fail when the machine is busy.
 */
export async function redBluePoster() {
  const context = await env.browser.newContext();
  const page = await context.newPage();
  const png = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 120, height: 180 }),
      ctx = canvas.getContext("2d");
    ctx.fillStyle = "#d21e28";
    ctx.fillRect(0, 0, 72, 180);
    ctx.fillStyle = "#1e3cc8";
    ctx.fillRect(72, 0, 48, 180);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 120, 24);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await context.close();
  return Buffer.from(png, "base64");
}
/**
 * TMDB's picture server for a test: the films named get the poster given, every other picture is refused.
 * Call it before the page opens, and name the films once it has: `only.add(posterPath)`.
 */
export async function servePosters(context, png) {
  const only = new Set();
  await context.route("https://image.tmdb.org/**", (route) =>
    [...only].some((path) => new URL(route.request().url()).pathname.endsWith(path)) ? route.fulfill({ status: 200, contentType: "image/png", headers: { "access-control-allow-origin": "*" }, body: png }) : route.abort(),
  );
  return only;
}

/** Opens a page and collects everything that went wrong on it. `cold`: see go(). */
export async function openPage(context, path, options) {
  const page = await context.newPage();
  page.problems = [];
  page.on("pageerror", (e) => page.problems.push("pageerror: " + e.message));
  page.on("console", (m) => m.type() === "error" && !/net::ERR_FAILED|Failed to load resource/.test(m.text()) && page.problems.push("console: " + m.text()));
  await go(page, path, options);
  return page;
}

/**
 * Kuvert starts with Tonight alone: the other pages, the dialogs and the pictures are fetched when first
 * asked for, and the film facts just after the start (js/main.js). A test about a page is not a test about
 * its arrival, so by default everything is fetched before the test goes on, as it is on a device once the
 * service worker has the app. `cold: true` leaves the page as a first visit finds it (tests/e2e/start.test.mjs
 * is about that).
 */
export async function go(page, path, { cold = false } = {}) {
  await page.goto(env.url + path);
  if (path.startsWith("/classic/")) return page.waitForFunction(() => typeof encode === "function" && document.readyState === "complete");
  await started(page, { cold });
}

/**
 * Waits for Kuvert to have started on a page (after the test opened it, or after Kuvert started again by
 * itself: a new list, another mode), on the list or in the mode named if one is. Fetches the rest, as go() does.
 */
export async function started(page, { list = null, mode = null, cold = false } = {}) {
  await page.waitForFunction(([list, mode]) => window.kuvert?.settled && (!list || window.kuvert.app.list.id === list) && (!mode || document.documentElement.dataset.mode === mode), [list, mode]);
  if (!cold) await page.evaluate(() => window.kuvert.app.warm({ patient: false }));
}

/**
 * The facts on the open ticket, by name: { year: "1976", length: "119 min", director: "John G. Avildsen",
 * award: "Best Picture winner" } (js/views/stage.js, paintFields).
 */
export const facts = (page) => page.$$eval("#pickFields .t-field", (fields) => Object.fromEntries(fields.map((field) => [field.dataset.field, field.querySelector("dd").textContent])));

/** Script errors, console errors and policy violations seen so far. */
export async function problems(page) {
  const inPage = await page.evaluate(() => window.__problems || []).catch(() => []);
  return [...page.problems, ...inPage];
}

/** The rebuild's progress, as plain JSON. */
export const nextProgress = (page) =>
  page.evaluate(() => {
    const p = window.kuvert.app.store.p;
    return { seen: [...p.seen].sort(), dates: p.dates, reviews: p.reviews, skipped: [...p.skipped].sort(), rankings: p.rankings, current: p.current };
  });

/** The classic app's progress, as the same plain JSON. */
export const classicProgress = (page) =>
  page.evaluate(() => ({ seen: [...seen].sort(), dates, reviews, skipped: [...skipped].sort(), rankings, current: current?.id ?? null }));
