// Offline, for real: the server goes away and Kuvert must still start from its own worker and cache.
// And the moves your devices go through. This Kuvert is built in ./next/ and previewed there, beside the
// Kuvert at the root that it will replace. So the tests here play:
//   - the preview beside the Kuvert at the root: two workers, each with caches of its own, one progress;
//   - the switch: a device on the Kuvert at the root gets this one there, progress and all;
//   - the same from every older layout a device may still be on (Kuvert Classic at the root with the first
//     rebuild in /next/, Kuvert Classic at /classic/, workers that fetched the page fresh);
//   - and ordinary releases of this Kuvert.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { serve } from "../../tools/serve.mjs";
import { stamp } from "../../tools/stamp.mjs";

// This Kuvert's own folder, and the repository it is in (the site as it is published today).
const APP = fileURLToPath(new URL("../..", import.meta.url)).replace(/[\\/]$/, "");
const SITE = execFileSync("git", ["-C", APP, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
// While this Kuvert is the preview, its folder is ./next/ of the site.
const PREVIEWED = APP !== SITE && basename(APP) === "next";
// The site as it will be once this Kuvert has moved to the root: this folder there, Kuvert Classic's old
// address still forwarding, and ./next/ forwarding too (tests/moved/ holds the page and worker for that).
const AFTER = [APP, { "/classic/": join(SITE, "classic"), "/next/": join(APP, "tests", "moved") }];

// The first release of the first rebuild, when it lived in /next/ (pull request #1).
const OLD_LAYOUT = "b346c2e38ce8ce839aacbaf5536efdd921839dac";
// The last release with Kuvert Classic at /classic/ (pull request #13).
const WITH_CLASSIC = "9db6b5c2f6fea0ebf7928bd574d872d764d05872";
// The last release whose worker fetched the page fresh and took its scripts from the cache (pull request #23).
const FRESH_PAGES = "2702a6059b54225ffb7f317ec185996346b0bf7e";
// The Kuvert at the root when this one was begun beside it: what most devices are on at the switch.
const BEFORE_THIS = "6f1caacf872d51e6cc6acb3c2c72670965cfa30b";

// A published version of the site, exactly as it was, in a folder of its own.
function checkout(commit) {
  const dir = mkdtempSync(join(tmpdir(), "kuvert-old-"));
  try {
    execFileSync("sh", ["-c", `git -C "${SITE}" archive ${commit} | tar -x -C "${dir}"`]);
  } catch {
    rmSync(dir, { recursive: true, force: true });
    throw new Error(`Commit ${commit} isn't in this clone. Fetch the full history (CI checks out with fetch-depth: 0).`);
  }
  return dir;
}

async function browse(server) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ serviceWorkers: "allow" });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Console errors too (a Trusted Types refusal to register the worker only shows up there).
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text()) && errors.push(m.text()));
  const close = async () => {
    await browser.close();
    server.closeAllConnections?.();
    server.close();
  };
  return { page, context, errors, close };
}
// page.waitForFunction treats a returned Promise as truthy, so async checks poll through evaluate.
async function until(page, fn, arg, timeout = 15000) {
  const end = Date.now() + timeout;
  for (;;) {
    if (await page.evaluate(fn, arg).catch(() => false)) return;
    if (Date.now() > end) throw new Error("Timed out waiting for: " + fn.toString().slice(0, 160));
    await page.waitForTimeout(150);
  }
}
// Any Kuvert since the first rebuild, and this one in particular (the one before it says 5.0).
const newApp = (page) => page.waitForFunction(() => window.kuvert?.app, null, { timeout: 8000 });
const thisApp = (page) => page.waitForFunction(() => window.kuvert?.app && window.kuvert.version === "6.0", null, { timeout: 20000 });
const classicApp = (page) => page.waitForFunction(() => typeof encode === "function" && document.readyState === "complete", null, { timeout: 8000 });
// Waits until the page at `url` is controlled by the worker whose script is `script`.
async function controlledBy(page, script) {
  await until(page, async (script) => {
    const reg = await navigator.serviceWorker.getRegistration(location.href);
    return reg?.active?.state === "activated" && reg.active.scriptURL.endsWith(script);
  }, script);
  await page.reload();
  await page.waitForFunction((script) => navigator.serviceWorker.controller?.scriptURL.endsWith(script), script);
}
async function unplug(server) {
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
}
const cacheNames = (page) => page.evaluate(async () => (await caches.keys()).sort());
const seenIds = (page) => page.evaluate(() => [...window.kuvert.app.store.p.seen].sort());

test("Kuvert starts offline after one visit", async () => {
  const { server, url } = await serve();
  const { page, errors, close } = await browse(server);
  try {
    await page.goto(url + "/");
    await thisApp(page);
    await controlledBy(page, "/sw.js");
    const cached = await cacheNames(page);
    assert.ok(cached.some((k) => k.startsWith("kv2-")), cached.join());

    await unplug(server);

    await page.goto(url + "/");
    await thisApp(page);
    // (The app is up before its type has always arrived: asked for, the face comes, from the worker's copy.)
    assert.equal(await page.evaluate(() => document.fonts.load('16px "Familjen Grotesk"').then((faces) => faces.length > 0 && document.fonts.check('16px "Familjen Grotesk"'))), true, "fonts come from the cache");
    await page.click("#drawBtn");
    await page.waitForSelector("#ticket:not([hidden])");
    // The premise lines are fetched when a ticket asks for them: offline, from the worker's cache.
    await page.waitForSelector("#pickPremise:not([hidden])");
    assert.match(await page.textContent("#pickPremise"), /^\p{Lu}.{40,160}\.$/u);
    assert.deepEqual(errors, []);
  } finally {
    await close();
  }
});

test("the preview at /next/ and the Kuvert at the root: a worker and caches each, and one progress", { skip: !PREVIEWED && "this Kuvert is the one at the root now" }, async () => {
  // The site as it is published while this Kuvert is previewed: the repository itself.
  const { server, url } = await serve(0, { root: SITE });
  const { page, context, errors, close } = await browse(server);
  try {
    // The Kuvert at the root, with a film watched in it.
    await page.goto(url + "/");
    await newApp(page);
    assert.equal(await page.evaluate(() => window.kuvert.version), "5.0");
    const watched = await page.evaluate(() => {
      const { store, catalog } = window.kuvert.app;
      store.markSeen(catalog.films[5].id, true);
      return catalog.films[5].id;
    });
    await controlledBy(page, "/sw.js");

    // The preview: it says what it is, with the way back, and opens on the same progress.
    const preview = await context.newPage();
    preview.on("pageerror", (e) => errors.push(e.message));
    await preview.goto(url + "/next/");
    await thisApp(preview);
    assert.equal(await preview.evaluate(() => document.documentElement.hasAttribute("data-preview")), true);
    assert.equal(await preview.isVisible("#previewStrip"), true);
    assert.equal(await preview.getAttribute("#previewStrip a", "href"), "../");
    assert.equal(await preview.evaluate(() => document.querySelector('meta[name="robots"]')?.content), "noindex");
    assert.deepEqual(await seenIds(preview), [watched]);
    await controlledBy(preview, "/next/sw.js");
    await thisApp(preview);

    // Each worker keeps its own caches, and neither has touched the other's.
    const names = await cacheNames(preview);
    assert.ok(names.some((k) => /^kvapp-[0-9a-f]{12}$/.test(k)), "the Kuvert at the root keeps its cache: " + names);
    assert.ok(names.some((k) => /^kvpre-[0-9a-f]{12}$/.test(k)), "the preview has its own: " + names);
    assert.ok(!names.some((k) => k.startsWith("kv2-")), "nothing is kept under the name for the root yet: " + names);

    // A film watched in the preview is watched at the root too: the two share the save.
    const second = await preview.evaluate(() => {
      const { store, catalog } = window.kuvert.app;
      store.markSeen(catalog.films[9].id, true);
      return catalog.films[9].id;
    });
    await until(page, (id) => window.kuvert.app.store.p.seen.has(id), second);
    assert.deepEqual(await seenIds(page), [watched, second].sort());

    // The root's worker never answers for the preview, and both still start with the server gone.
    assert.match(await page.evaluate(() => navigator.serviceWorker.controller.scriptURL), /\/sw\.js$/);
    assert.match(await preview.evaluate(() => navigator.serviceWorker.controller.scriptURL), /\/next\/sw\.js$/);
    await unplug(server);
    await preview.goto(url + "/next/");
    await thisApp(preview);
    assert.equal(await preview.isVisible("#previewStrip"), true);
    await page.goto(url + "/");
    await newApp(page);
    assert.equal(await page.evaluate(() => window.kuvert.version), "5.0");
    assert.deepEqual(errors, []);
  } finally {
    await close();
  }
});

test("the switch: a device on the Kuvert before this one gets this one at the root, with its progress", async () => {
  const before = checkout(BEFORE_THIS);
  const { server, url, setRoot } = await serve(0, { root: before });
  const { page, errors, close } = await browse(server);
  try {
    // Before: the Kuvert at the root, with films watched, starred and noted, and one drawn for tonight.
    await page.goto(url + "/");
    await newApp(page);
    const was = await page.evaluate(() => {
      const { store, catalog } = window.kuvert.app;
      const ids = catalog.films.slice(30, 34).map((f) => f.id);
      ids.forEach((id, i) => store.markSeen(id, true, { date: "2026-10-0" + (i + 1) }));
      store.rate(ids[0], 4.5);
      store.saveReview(ids[1], { note: "The ending.", rating: 3 });
      store.pick(catalog.films[40].id);
      return { version: window.kuvert.version, code: store.code(), seen: [...store.p.seen].sort(), current: store.p.current };
    });
    assert.equal(was.version, "5.0");
    await controlledBy(page, "/sw.js");
    await newApp(page);
    await page.waitForLoadState("networkidle");
    assert.ok((await cacheNames(page)).some((k) => /^kvapp-[0-9a-f]{12}$/.test(k)));

    // This Kuvert moves to the root.
    setRoot(...AFTER);

    // The visit opens on the version the device has, and starts again on this one by itself.
    await page.goto(url + "/");
    await thisApp(page);
    assert.deepEqual(await seenIds(page), was.seen);
    assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), was.current, "tonight's ticket is still drawn");
    assert.equal(await page.evaluate(() => window.kuvert.app.store.code()), was.code, "the same progress, to the letter");
    // The caches of the Kuvert before are gone; the posters' cache is the same one, and stays.
    await until(page, async () => {
      const keys = await caches.keys();
      return keys.some((k) => /^kv2-[0-9a-f]{12}$/.test(k)) && !keys.some((k) => /^kvapp-[0-9a-f]{12}$/.test(k));
    });
    assert.ok(!(await cacheNames(page)).some((k) => k.startsWith("kvpre-")));

    // And it works offline.
    await unplug(server);
    await page.goto(url + "/");
    await thisApp(page);
    assert.deepEqual(await seenIds(page), was.seen);
    await page.click("#drawBtn");
    await page.waitForSelector("#ticket:not([hidden])");
    assert.deepEqual(errors, []);
  } finally {
    await close();
    rmSync(before, { recursive: true, force: true });
  }
});

test("the switch, for someone who used the preview: /next/ forwards to the main address and its worker leaves", { skip: !PREVIEWED && "this Kuvert is the one at the root now" }, async () => {
  const { server, url, setRoot } = await serve(0, { root: SITE });
  const { page, errors, close } = await browse(server);
  try {
    // Before: the preview installed at /next/, with a film watched in it.
    await page.goto(url + "/next/");
    await thisApp(page);
    const watched = await page.evaluate(() => {
      const { store, catalog } = window.kuvert.app;
      store.markSeen(catalog.films[12].id, true);
      return [catalog.films[12].id];
    });
    await controlledBy(page, "/next/sw.js");
    await thisApp(page);
    await page.waitForLoadState("networkidle");
    assert.ok((await cacheNames(page)).some((k) => k.startsWith("kvpre-")));

    setRoot(...AFTER);

    // The preview's address opens the main one, on the page asked for, with the same progress. (The visit
    // starts from what the preview's worker kept; the worker that replaces it sends the page on, and the
    // page was about to start itself again too: whichever comes first, it lands at the main address.)
    await page.goto("about:blank");
    await page.goto(url + "/next/#stats").catch(() => {});
    await until(page, (home) => location.href === home && !!window.kuvert?.app && window.kuvert.version === "6.0", url + "/#stats", 20000);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.page), "stats");
    assert.equal(await page.evaluate(() => document.documentElement.hasAttribute("data-preview")), false);
    assert.deepEqual(await seenIds(page), watched);
    // The preview's worker and what it kept are gone.
    await until(page, async () => {
      const regs = await navigator.serviceWorker.getRegistrations();
      return !regs.some((r) => r.scope.endsWith("/next/")) && !(await caches.keys()).some((k) => k.startsWith("kvpre-"));
    });
    assert.deepEqual(errors, []);
  } finally {
    await close();
  }
});

test("upgrading from the oldest layout keeps your progress and moves everyone to the main address", async () => {
  // The old layout, exactly as it was published: Kuvert Classic at the root, the first rebuild in /next/.
  const old = checkout(OLD_LAYOUT);
  const { server, url, setRoot } = await serve(0, { root: old });
  const { page, errors, close } = await browse(server);
  try {
    await page.goto(url + "/");
    await classicApp(page);
    const watched = await page.evaluate(() => {
      const ids = FILMS.map((f) => f.id).slice(20, 27);
      ids.forEach((id, i) => {
        seen.add(id);
        dates[id] = "2026-05-0" + (i + 1);
      });
      persistBrowser();
      return ids.sort();
    });
    await controlledBy(page, "/sw.js");
    await page.goto(url + "/next/");
    await newApp(page);
    await controlledBy(page, "/next/sw.js");

    // This Kuvert at the root.
    setRoot(...AFTER);

    // The main address now opens it, with the same progress, under its worker.
    await page.goto(url + "/");
    await thisApp(page);
    assert.deepEqual(await seenIds(page), watched);
    await until(page, async () => {
      const keys = await caches.keys();
      return keys.some((k) => k.startsWith("kv2-")) && !keys.some((k) => /^kuvert-[0-9a-f]{10}$/.test(k));
    });

    // /next/ forwards to the main address, keeping the page you asked for, and its worker leaves.
    await page.goto(url + "/next/#stats");
    await page.waitForURL(url + "/#stats");
    await thisApp(page);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.page), "stats");
    await until(page, async () => !(await navigator.serviceWorker.getRegistrations()).some((r) => r.scope.endsWith("/next/")));

    // Kuvert Classic's address forwards there too.
    await page.goto(url + "/classic/#stats");
    await page.waitForURL(url + "/#stats");
    await thisApp(page);

    // And it works offline.
    await unplug(server);
    await page.goto(url + "/");
    await thisApp(page);
    assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.size), watched.length);
    assert.deepEqual(errors, []);
  } finally {
    await close();
    rmSync(old, { recursive: true, force: true });
  }
});

test("a device that last saw the first rebuild at /next/ gets the preview there, and that rebuild's cache goes", { skip: !PREVIEWED && "this Kuvert is the one at the root now" }, async () => {
  const old = checkout(OLD_LAYOUT);
  const { server, url, setRoot } = await serve(0, { root: old });
  const { page, close } = await browse(server);
  try {
    await page.goto(url + "/next/");
    await newApp(page);
    await controlledBy(page, "/next/sw.js");
    assert.ok((await cacheNames(page)).some((k) => k.startsWith("kvnext-")));

    // Today's site: the preview stands at /next/.
    setRoot(SITE);

    // The visit starts from what that old worker kept; this Kuvert's worker replaces it and starts the page again.
    await page.goto(url + "/next/");
    await thisApp(page);
    assert.equal(await page.evaluate(() => document.documentElement.hasAttribute("data-preview")), true);
    await until(page, async () => {
      const keys = await caches.keys();
      return keys.some((k) => k.startsWith("kvpre-")) && !keys.some((k) => k.startsWith("kvnext-"));
    });
  } finally {
    await close();
    rmSync(old, { recursive: true, force: true });
  }
});

test("Kuvert Classic retires: its address forwards to Kuvert with your progress, and its worker leaves", async () => {
  const before = checkout(WITH_CLASSIC);
  const { server, url, setRoot } = await serve(0, { root: before });
  const { page, errors, close } = await browse(server);
  try {
    // Before: Kuvert Classic installed at /classic/, with films watched in it.
    await page.goto(url + "/classic/");
    await classicApp(page);
    const watched = await page.evaluate(() => {
      const ids = FILMS.map((f) => f.id).slice(40, 46);
      ids.forEach((id) => seen.add(id));
      persistBrowser();
      return ids.sort();
    });
    await controlledBy(page, "/classic/sw.js");
    assert.ok((await cacheNames(page)).includes("kuvert-classic-1"));

    // Classic retires, and this Kuvert is at the root.
    setRoot(...AFTER);

    // Its address opens Kuvert, on the page you asked for, with the same progress.
    await page.goto("about:blank");
    await page.goto(url + "/classic/#library");
    await page.waitForURL(url + "/#library");
    await thisApp(page);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.page), "library");
    assert.deepEqual(await seenIds(page), watched);
    // Classic's worker and what it kept are gone.
    await until(page, async () => {
      const regs = await navigator.serviceWorker.getRegistrations();
      return !regs.some((r) => r.scope.endsWith("/classic/")) && !(await caches.keys()).some((k) => k.startsWith("kuvert-classic-"));
    });
    assert.deepEqual(errors, []);
  } finally {
    await close();
    rmSync(before, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------- releases
// A release, without touching the repo: the page and the worker change (and with them the version).
function release(files) {
  files["/index.html"] = readFileSync(join(APP, "index.html"), "utf8").replace("<html ", '<html data-release="next" ');
  files["/sw.js"] = readFileSync(join(APP, "sw.js"), "utf8").replace(/const VERSION = "[0-9a-f]+"/, 'const VERSION = "0123456789ab"');
}
// Every page this tab has loaded, by release: kept across reloads.
const LOADS = () =>
  addEventListener("DOMContentLoaded", () => {
    const loads = JSON.parse(sessionStorage.getItem("test:loads") || "[]");
    sessionStorage.setItem("test:loads", JSON.stringify([...loads, document.documentElement.dataset.release || "current"]));
  });
const loads = (page) => page.evaluate(() => JSON.parse(sessionStorage.getItem("test:loads")));
const onNext = (page) => page.waitForFunction(() => document.documentElement.dataset.release === "next" && window.kuvert?.app, null, { timeout: 20000 });
const appCaches = (page) => page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith("kv2-")));

test("a release: Kuvert opens on the version the device has, then starts again on the new one", async () => {
  const files = {};
  const { server, url } = await serve(0, { files });
  const { page, errors, close } = await browse(server);
  try {
    await page.addInitScript(LOADS);
    await page.goto(url + "/");
    await thisApp(page);
    await controlledBy(page, "/sw.js");
    await thisApp(page);
    await page.waitForLoadState("networkidle");

    release(files);

    // The page comes from the same version as its scripts: never a new page on old scripts.
    await page.goto(url + "/");
    // Nothing was touched, so it starts again on the new version by itself.
    await onNext(page);
    assert.deepEqual(await loads(page), ["current", "current", "current", "next"]);
    assert.deepEqual(await appCaches(page), ["kv2-0123456789ab"], "the version before is gone");
    await page.click("#drawBtn");
    await page.waitForSelector("#ticket:not([hidden])");
    assert.deepEqual(errors, []);
  } finally {
    await close();
  }
});

test("a new version the browser leaves waiting is asked again by the page, and takes over", async () => {
  const files = {};
  const { server, url } = await serve(0, { files });
  const { page, errors, close } = await browse(server);
  try {
    await page.addInitScript(LOADS);
    await page.goto(url + "/");
    await thisApp(page);
    await controlledBy(page, "/sw.js");
    await thisApp(page);
    await page.waitForLoadState("networkidle");

    // A browser can leave a version waiting that has everything, when the one before it was answering a
    // request at that moment. To the page that looks like this: a worker that never takes over by itself.
    release(files);
    files["/sw.js"] = files["/sw.js"].replace(".then(() => self.skipWaiting()),", ".then(() => undefined),");
    assert.ok(!files["/sw.js"].includes(".then(() => self.skipWaiting())"), "the release's worker waits");

    await page.goto(url + "/");
    await onNext(page);
    assert.deepEqual(await loads(page), ["current", "current", "current", "next"]);
    assert.deepEqual(await appCaches(page), ["kv2-0123456789ab"]);
    assert.deepEqual(errors, []);
  } finally {
    await close();
  }
});

test("a release while Kuvert is in use: it says so and waits for Reload", async () => {
  const files = {};
  const { server, url } = await serve(0, { files });
  const { page, errors, close } = await browse(server);
  try {
    await page.addInitScript(LOADS);
    await page.goto(url + "/");
    await thisApp(page);
    await controlledBy(page, "/sw.js");
    await thisApp(page);
    await page.waitForLoadState("networkidle");
    await page.click("#drawBtn");
    await page.waitForSelector("#ticket:not([hidden])");
    const film = await page.evaluate(() => window.kuvert.app.store.p.current);

    release(files);
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((reg) => reg.update()));

    await page.waitForSelector("#toast:not([hidden])");
    assert.equal(await page.textContent("#toastText"), "A new version of Kuvert is ready.");
    assert.deepEqual(await loads(page), ["current", "current"], "the open ticket is left alone");
    await page.click("#toastAction");
    await onNext(page);
    assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), film, "tonight's film is still on the ticket");
    assert.deepEqual(errors, []);
  } finally {
    await close();
  }
});

test("a release that the cached scripts can't run (devices coming from older workers): Kuvert restarts itself", async () => {
  // A release from long before, exactly as published, except that its scripts refuse any later page: the
  // way #22's scripts stopped dead on #23's page. Its worker fetches pages fresh, so that is what it gets.
  const before = checkout(FRESH_PAGES);
  const REFUSES = "these scripts are older than their page";
  const files = { "/js/main.js": `if (document.querySelector('script[src="js/update.js"]')) throw new Error("${REFUSES}");\n` + readFileSync(join(before, "js", "main.js"), "utf8") };
  const { server, url, setRoot } = await serve(0, { root: before, files });
  const { page, errors, close } = await browse(server);
  try {
    await page.goto(url + "/");
    await newApp(page);
    await page.evaluate(() => {
      const { store, catalog } = window.kuvert.app;
      store.markSeen(catalog.films[3].id, true);
    });
    await controlledBy(page, "/sw.js");
    await newApp(page);
    await page.waitForLoadState("networkidle");

    setRoot(...AFTER);
    delete files["/js/main.js"];

    // The new page arrives with the old scripts, which stop. Once the new version has taken over,
    // the page starts again on it: nobody has to find the reload button.
    await page.goto(url + "/");
    await page.waitForFunction(() => window.kuvert?.app && window.kuvert.version === "6.0" && document.querySelector('script[src="js/update.js"]'), null, { timeout: 20000 });
    assert.deepEqual(await appCaches(page), ["kv2-" + stamp().version]);
    assert.equal(await page.evaluate(() => window.kuvert.app.store.p.seen.size), 1, "progress is untouched");
    await page.click("#drawBtn");
    await page.waitForSelector("#ticket:not([hidden])");
    assert.deepEqual(errors.filter((e) => !e.includes(REFUSES)), []);
    assert.ok(errors.length <= 1, "the old scripts stopped once, on the one page they couldn't run");
  } finally {
    await close();
    rmSync(before, { recursive: true, force: true });
  }
});

// The page and worker that will stand at ./next/ once this Kuvert has moved: kept beside the tests until then.
test("what will forward from /next/ after the move is in place", { skip: !PREVIEWED && "moved already" }, () => {
  for (const file of ["index.html", "sw.js"]) assert.ok(existsSync(join(APP, "tests", "moved", file)), file);
  assert.match(readFileSync(join(APP, "tests", "moved", "sw.js"), "utf8"), /kvpre-/);
});
