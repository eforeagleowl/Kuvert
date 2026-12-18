// The rebuild in a real browser: it starts clean on every page, and the evening works end to end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { env, newContext, openPage, go, problems, nextProgress, started } from "./helpers.mjs";

test("every page starts without errors or policy violations", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  for (const name of ["library", "stats", "settings", "tonight"]) {
    await page.click(`a[data-route="${name}"]:visible`);
    await page.waitForFunction((n) => document.documentElement.dataset.page === n && !document.getElementById("page-" + n).hidden, name);
  }
  assert.equal(await page.evaluate(() => location.hash), "#tonight");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the draw: seal, dial and ticket, with the full animation", async () => {
  const context = await env.browser.newContext({ serviceWorkers: "block", reducedMotion: "no-preference" });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem("kuvert:welcomed", "1"));
  const page = await openPage(context, "/");
  // Every frame while the halves of the seal fly: is the whole seal still showing underneath?
  await page.evaluate(() => {
    window.__sealFrames = [];
    const tick = () => {
      if (document.querySelector(".seal-half")) window.__sealFrames.push(getComputedStyle(document.getElementById("seal")).visibility);
      if (window.__sealFrames.length < 40) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.click("#drawBtn");
  await page.waitForFunction(() => window.__sealFrames.length >= 5);
  const sealFrames = await page.evaluate(() => window.__sealFrames);
  assert.ok(sealFrames.every((v) => v === "hidden"), "the seal breaks: no whole seal under the flying halves");
  // Mid-draw the dial rolls; afterwards it shows the film's year.
  await page.waitForSelector("#ticket:not([hidden])", { timeout: 6000 });
  await page.waitForFunction(() => !window.kuvert.app.stage.busy, null, { timeout: 6000 });
  const { title, year, current } = await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    return { title: document.getElementById("pickTitle").textContent, year: window.kuvert.app.stage.nixie.value, current: catalog.byId.get(store.p.current) };
  });
  assert.equal(title, current.t);
  assert.equal(year, current.y);
  assert.equal(await page.getAttribute("#stage", "data-state"), "open");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("an evening: draw, mark watched, rate, undo", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  await page.click("#drawBtn");
  await page.waitForSelector("#ticket:not([hidden])");
  const id = await page.evaluate(() => window.kuvert.app.store.p.current);
  assert.ok(id);

  await page.click("#markBtn");
  await page.waitForFunction((id) => window.kuvert.app.store.p.seen.has(id), id);
  await page.waitForFunction(() => /^1 of \d+ watched/.test(document.getElementById("tally").textContent));
  assert.match(await page.textContent("#tally"), /^1 of \d+ watched/);
  const postmark = page.locator(".ks-home .ks-mark");
  assert.ok(await postmark.isVisible());
  assert.match(await postmark.textContent(), /SEDD/);

  // Keys 1–5 rate the stub that's showing.
  await page.locator("body").press("4");
  await page.waitForFunction((id) => window.kuvert.app.store.p.reviews[id]?.rating === 4, id);

  // Saved for the classic app to read, in the shared format.
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("kuvert:v4")));
  assert.ok(saved.seen.includes(id));
  assert.equal(saved.v, 7);

  // Undo goes back to before the mark, stars and all.
  await page.click("#undoBtn");
  await page.waitForFunction((id) => !window.kuvert.app.store.p.seen.has(id), id);
  assert.equal((await nextProgress(page)).reviews[id], undefined);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a saved ticket stays sealed: nothing names it or its year until the envelope opens on it", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  // Tonight's film, drawn earlier and put back in the envelope unwatched.
  const film = await page.evaluate(() => {
    const { store, catalog, stage } = window.kuvert.app;
    const f = catalog.films.find((x) => x.t.length > 14 && !x.tri);
    store.pick(f.id);
    stage.syncPick();
    return { id: f.id, t: f.t, y: f.y };
  });
  const sealed = async (when) => {
    // The same evening, the draw button says the ticket is inside, with a way to put it back.
    await page.waitForSelector("#putBackTonight:not([hidden])");
    assert.equal(await page.textContent("#drawSub"), "Resume your ticket", when);
    assert.equal(await page.isVisible(".saved-corner"), true, when);
    const seen = await page.evaluate(() => ({ text: document.getElementById("page-tonight").innerText, year: window.kuvert.app.stage.nixie.value }));
    assert.ok(!seen.text.includes(film.t), when + ": the title shows before the envelope opens");
    assert.ok(!seen.text.includes(String(film.y)), when + ": the year shows before the envelope opens");
    assert.equal(seen.year, null, when + ": the dial shows the year before the envelope opens");
  };
  await sealed("saved");
  await page.reload();
  await started(page);
  await sealed("after a reload");
  // Opening the envelope reveals that film, not a new one.
  await page.click("#drawBtn");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open);
  assert.equal(await page.evaluate(() => window.kuvert.app.store.p.current), film.id);
  assert.equal(await page.textContent("#pickTitle"), film.t);
  assert.equal(await page.evaluate(() => window.kuvert.app.stage.nixie.value), film.y);
  // Closed again, it's sealed again.
  await page.click("#ticketClose");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && !window.kuvert.app.stage.open);
  await sealed("closed again");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("draw again never repeats the film on the ticket", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  await page.click("#drawBtn");
  await page.waitForSelector("#ticket:not([hidden])");
  let last = await page.evaluate(() => window.kuvert.app.store.p.current);
  for (let i = 0; i < 6; i++) {
    await page.click("#againBtn");
    await page.waitForFunction((last) => window.kuvert.app.store.p.current !== last && !window.kuvert.app.stage.busy, last);
    last = await page.evaluate(() => window.kuvert.app.store.p.current);
  }
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("SEAGAL: in through the brave link, out on the second request", async () => {
  const context = await newContext();
  const page = await openPage(context, "/#settings");
  await page.click("#braveLink");
  await started(page, { mode: "seagal" });
  assert.equal(await page.evaluate(() => window.kuvert.app.list.id), "seagal");
  assert.equal(await page.title(), "SEAGAL — Classified");

  await page.click("#standDownFooter");
  assert.match(await page.textContent("#toastText"), /Request denied/);
  await Promise.all([page.waitForEvent("load"), page.click("#standDownFooter")]);
  await started(page);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.mode ?? null), null);
  assert.equal(await page.evaluate(() => window.kuvert.app.list.id), "builtin");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("a backup file made by the rebuild loads back in", async () => {
  const context = await newContext();
  // Headless Chromium has no file pickers to click through: use the download and <input type=file> path.
  await context.addInitScript(() => {
    delete window.showSaveFilePicker;
    delete window.showOpenFilePicker;
  });
  const page = await openPage(context, "/");
  await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    for (const f of catalog.films.slice(3, 9)) store.markSeen(f.id, true);
    store.rate(catalog.films[3].id, 3.5);
  });
  const before = await nextProgress(page);
  await page.click('a[data-route="settings"]:visible');
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#saveFile")]);
  assert.equal(download.suggestedFilename(), "kuvert-progress.json");
  const file = await download.path();

  await page.evaluate(() => window.kuvert.app.store.reset());
  await go(page, "/#settings");
  assert.equal((await nextProgress(page)).seen.length, 0);
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.click("#openFile")]);
  await chooser.setFiles(file);
  await page.waitForSelector("#restoreDialog[open]");
  await page.click("#replaceProgress");
  await page.waitForFunction((n) => window.kuvert.app.store.p.seen.size === n, before.seen.length);
  const after = await nextProgress(page);
  assert.deepEqual(after.seen, before.seen);
  assert.deepEqual(after.reviews, before.reviews);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("an unreadable save is never written over until you choose to start fresh", async () => {
  const context = await newContext();
  const page = await context.newPage();
  page.problems = [];
  await page.goto(env.url + "/tools/blank.html");
  const broken = '{"app":"kuvert","v":7,"seen":["1927-wings","1942-casab';
  await page.evaluate((b) => localStorage.setItem("kuvert:v4", b), broken);
  await go(page, "/");
  assert.ok(await page.isVisible("#unreadable"), "the notice explains what happened");
  await page.click("#drawBtn");
  await page.waitForSelector("#ticket:not([hidden])");
  await page.click("#markBtn");
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:v4")), broken);
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:unreadable:kuvert:v4")), broken);
  // Start fresh, after confirming: saving resumes; the spare copy stays.
  await page.click("#ticketClose").catch(() => {});
  await page.click("#unreadableFresh");
  await page.click("#confirmYes");
  await page.waitForFunction(() => localStorage.getItem("kuvert:v4")?.startsWith("{"));
  assert.notEqual(await page.evaluate(() => localStorage.getItem("kuvert:v4")), broken);
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:unreadable:kuvert:v4")), broken);
  await page.waitForSelector("#unreadable", { state: "hidden" });
  await context.close();
});

test("Tonight reminds you to keep a copy, and one tap makes it", async () => {
  const context = await newContext();
  await context.addInitScript(() => {
    delete window.showSaveFilePicker; // headless has no file picker to click through
  });
  const page = await openPage(context, "/");
  assert.equal(await page.isVisible("#keepCopy"), false);
  await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    for (const f of catalog.films.slice(0, 3)) store.markSeen(f.id, true);
  });
  await page.waitForSelector("#keepCopy:not([hidden])");
  assert.match(await page.textContent("#keepCopyText"), /3 watched films live only in this browser/);
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#keepCopySave")]);
  assert.equal(download.suggestedFilename(), "kuvert-progress.json");
  await page.waitForSelector("#keepCopy", { state: "hidden" });
  // The copy is a real backup, recorded the way the classic app records a download.
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("kuvert:v4")).lastBackup);
  assert.equal(saved.kind, "download");
  // Settings says how safe this browser's copy is.
  await page.click('a[data-route="settings"]:visible');
  assert.match(await page.textContent("#storageStatus"), /This browser/);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("group night: your own friend code is one tap away, short, and goes into a friend's group", async () => {
  const context = await newContext();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const page = await openPage(context, "/");
  const mine = await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    const ids = catalog.films.slice(3, 40).map((f) => f.id);
    for (const id of ids) store.markSeen(id, true, { date: null });
    return ids;
  });
  await page.click("#adjustPreferences");
  await page.click("#openGroup");
  assert.equal(await page.isHidden("#groupMineRow"), true);
  await page.getByRole("button", { name: "Copy my friend code" }).click();
  await page.waitForFunction(() => document.getElementById("toastText").textContent === "Friend code copied. Send it to your friends.");
  const code = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(code, /^KF1\.[0-9a-z]+\.[A-Za-z0-9_-]+\.[0-9a-f]{4}$/);
  assert.ok(code.length <= 64, code.length + " characters");
  // Where copying isn't allowed, the code is shown, selected, to copy by hand.
  await page.evaluate(() => (navigator.clipboard.writeText = () => Promise.reject(new Error("no"))));
  await page.getByRole("button", { name: "Copy my friend code" }).click();
  await page.waitForSelector("#groupMineRow:not([hidden])");
  assert.equal(await page.inputValue("#groupMine"), code);
  assert.equal(await page.evaluate(() => document.activeElement.id), "groupMine", "selected, ready to copy");
  await page.click("#groupDone");
  await context.close();

  // On a friend's device: pasted in, it says which films you've seen, and nothing else arrives.
  const theirs = await newContext();
  const friend = await openPage(theirs, "/");
  await friend.click("#adjustPreferences");
  await friend.click("#openGroup");
  await friend.fill("#groupName", "Enzo");
  await friend.fill("#groupCode", code);
  await friend.click("#groupAdd");
  await friend.waitForSelector(".group-people li:nth-child(2)");
  assert.match(await friend.textContent(".group-people li:nth-child(2) .group-count"), /^37 films watched$/);
  assert.deepEqual(await friend.evaluate(() => JSON.parse(localStorage.getItem("kuvert:group:builtin")).people[0].seen.sort()), [...mine].sort());
  // A code cut short in a message is refused, not read as fewer films.
  await friend.fill("#groupCode", code.slice(0, -6));
  await friend.click("#groupAdd");
  assert.equal(await friend.textContent("#groupError"), "This code is incomplete or has a typo.");
  assert.deepEqual(await problems(friend), []);
  await theirs.close();
});

test("group night: add a friend's code, and the draw only picks films neither of you has seen", async () => {
  const context = await newContext();
  const page = await openPage(context, "/");
  // Anna's code, made the way her Kuvert makes it: the first 120 films watched.
  const { code, annaSeen, before } = await page.evaluate(() => {
    const { store, catalog } = window.kuvert.app;
    const before = store.units().length;
    const saved = store.p;
    const ids = catalog.films.slice(0, 120).map((f) => f.id);
    store.p = { ...saved, seen: new Set(ids) };
    const code = store.code();
    store.p = saved;
    return { code, annaSeen: ids, before };
  });
  // Tonight's ticket before group night: a film Anna has seen.
  await page.evaluate((id) => window.kuvert.app.store.pick(id), annaSeen[5]);
  // Group night lives in Adjust.
  await page.click("#adjustPreferences");
  await page.click("#openGroup");
  await page.fill("#groupName", "Anna");
  await page.fill("#groupCode", code);
  await page.click("#groupAdd");
  await page.waitForSelector(".group-people li:nth-child(2)");
  assert.match(await page.textContent("#groupSummary"), /films none of the 2 people has seen/);
  await page.click("#groupDone");
  assert.match(await page.textContent("#openGroup"), /Group night · 2/);
  assert.equal(await page.textContent("#groupChip"), "Group night · 2", "while it's on, a chip beside the filters says so");
  const after = await page.evaluate(() => window.kuvert.app.store.units().length);
  assert.ok(after < before && after > 0);
  assert.match(await page.textContent("#eligibleCount"), /none of you has seen/);

  // The ticket already out says Anna has seen it; drawing again picks one she hasn't.
  await page.click("#drawBtn");
  await page.waitForSelector("#ticket:not([hidden])");
  await page.waitForSelector("#groupLine:not([hidden])");
  assert.equal(await page.textContent("#groupLine"), "Anna has seen this one.");
  for (let i = 0; i < 5; i++) {
    await page.click("#againBtn");
    await page.waitForFunction(() => !window.kuvert.app.stage.busy);
    const id = await page.evaluate(() => window.kuvert.app.store.p.current);
    assert.ok(!annaSeen.includes(id), "drew a film Anna has seen: " + id);
  }
  await page.waitForFunction(() => document.getElementById("groupLine").textContent.startsWith("Group night: none of you"));
  // Only Anna's name and watched films were kept, and nothing went into your own save.
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("kuvert:group:builtin")));
  assert.deepEqual(Object.keys(stored.people[0]).sort(), ["added", "name", "seen"]);
  assert.equal(await page.evaluate(() => localStorage.getItem("kuvert:v4").includes("Anna")), false);
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("closing in the middle of a draw finishes the draw, then closes cleanly", async () => {
  const context = await env.browser.newContext({ serviceWorkers: "block", reducedMotion: "no-preference" });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem("kuvert:welcomed", "1"));
  const page = await openPage(context, "/");
  const closed = () =>
    page.waitForFunction(() => {
      const s = window.kuvert.app.stage;
      return !s.busy && !s.open && document.getElementById("ticket").hidden && !document.getElementById("ticket").getAnimations().length && !document.getElementById("envelope").getAnimations().length;
    }, null, { timeout: 8000 });
  // While the ticket is still coming out.
  await page.click("#drawBtn");
  await page.waitForSelector("#ticket:not([hidden])");
  await page.evaluate(() => window.kuvert.app.stage.close());
  await closed();
  // While drawing again.
  await page.click("#drawBtn");
  await page.waitForFunction(() => !window.kuvert.app.stage.busy && window.kuvert.app.stage.open, null, { timeout: 8000 });
  await page.click("#againBtn");
  await page.waitForTimeout(200);
  await page.evaluate(() => window.kuvert.app.stage.close());
  await closed();
  assert.equal(await page.getAttribute("#stage", "data-state"), "closed");
  assert.deepEqual(await problems(page), []);
  await context.close();
});

test("the envelope moves smoothly: the ticket comes out from under it, never over it, and nothing jumps", async () => {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    const context = await env.browser.newContext({ serviceWorkers: "block", reducedMotion: "no-preference", viewport });
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await context.addInitScript(() => localStorage.setItem("kuvert:welcomed", "1"));
    const page = await openPage(context, "/");
    // Every frame: where the ticket, the envelope and its flap are on screen, how much of the ticket is
    // cut off at the top, the scroll position and the page height.
    await page.evaluate(() => {
      window.__frames = [];
      const tick = (stamp) => {
        const t = document.getElementById("ticket"),
          e = document.getElementById("envelope").getBoundingClientRect(),
          flap = document.querySelector(".env-flap");
        const r = t.getBoundingClientRect(),
          cs = getComputedStyle(t),
          cut = cs.clipPath.startsWith("inset(") ? parseFloat(cs.clipPath.slice(6)) : null;
        window.__frames.push({
          at: stamp, // the frame's own time: the clock the page's glide runs on
          hidden: t.hidden,
          tTop: r.top,
          tH: r.height,
          // The first row of the ticket that shows (it's cut off above that while it moves).
          shows: cut === null ? null : r.top + cut * (r.width / t.offsetWidth || 1),
          opacity: +cs.opacity,
          eTop: e.top,
          eBottom: e.bottom,
          eLeft: e.left,
          eW: e.width,
          flapTop: flap.getBoundingClientRect().top,
          flapOpacity: +getComputedStyle(flap).opacity,
          sy: scrollY,
          docH: document.documentElement.scrollHeight,
        });
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const take = () => page.evaluate(() => window.__frames.splice(0));
    // Done: nothing left moving on the ticket or the envelope (the dial and the horse never stop).
    const settled = (open = true) =>
      page.waitForFunction(
        (open) => !window.kuvert.app.stage.busy && document.getElementById("ticket").hidden === !open && ["ticket", "envelope"].every((id) => !document.getElementById(id).getAnimations().length),
        open,
        { timeout: 8000 },
      );
    const W = viewport.width,
      at = `(${W}px wide)`;
    // On a wide screen the open envelope stands to the right of the middle, with the poster beside it
    // (css/wide.css): there it glides to the side and back. On any other it stays in the middle.
    const desk = W >= 1200;
    const steady = (frames, what) => {
      for (let i = 0; i < frames.length; i++) {
        const f = frames[i],
          middle = f.eLeft + f.eW / 2;
        if (!desk) assert.ok(Math.abs(middle - W / 2) <= 1.5, `${what} ${at}`);
        else if (i) {
          const before = frames[i - 1],
            dx = Math.abs(middle - (before.eLeft + before.eW / 2)),
            dt = Math.max(f.at - before.at, i > 1 ? before.at - frames[i - 2].at : 0);
          assert.ok(dx < 24 || dx / dt < 2, `${what}: it glides to the side, it doesn't jump (${Math.round(dx)}px in ${Math.round(dt)}ms) ${at}`);
        }
      }
    };
    const neverOver = (frames, what) => {
      const moving = frames.filter((f) => !f.hidden && f.shows !== null);
      assert.ok(moving.length > 5, what + ": the ticket's move was recorded " + at);
      for (const f of moving) assert.ok(f.shows >= f.eBottom - 1, `${what}: no part of the ticket shows above the envelope's lower edge ${at}`);
      for (const f of frames) assert.equal(f.opacity, 1, `${what}: the ticket is never dimmed ${at}`);
    };

    await take();
    await page.click("#drawBtn");
    await settled();
    const opening = await take();
    const out = opening.filter((f) => !f.hidden);
    const finalH = out.at(-1).tH;
    assert.ok(out[0].tH < finalH * 0.95, "the ticket starts small, inside the envelope " + at);
    // The masthead bows out as the envelope opens, so the envelope rises to its strip while the ticket comes
    // out of it: the ticket's lower edge only ever comes down, and its top never shows over the envelope's
    // edge (neverOver, below).
    for (let i = 1; i < out.length; i++) assert.ok(out[i].tTop + out[i].tH >= out[i - 1].tTop + out[i - 1].tH - 1, "the ticket's lower edge only ever comes down, out of the envelope " + at);
    assert.ok(out.at(-1).eTop < opening[0].eTop - 40, "the envelope has risen to the top of the page, where the masthead was " + at);
    steady(opening, "the envelope stays centered");
    if (desk) assert.ok(out.at(-1).eLeft + out.at(-1).eW / 2 > W / 2 + 100, "and has made room for the poster beside the ticket " + at);
    for (const f of opening) if (f.flapOpacity > 0.05) assert.ok(f.flapTop >= f.eTop - 2, "the flap never folds up over the dial " + at);
    neverOver(opening, "opening");
    // Finished: the ticket's top edge stays tucked under the envelope, which is in front of it.
    const tucked = await page.evaluate(() => {
      const e = document.getElementById("envelope").getBoundingClientRect(),
        t = document.getElementById("ticket").getBoundingClientRect();
      return { overlap: e.bottom - t.top, front: document.getElementById("envelope").contains(document.elementFromPoint(t.left + t.width / 2, e.bottom - 3)) };
    });
    assert.ok(tucked.overlap > 4 && tucked.front, "the ticket's top edge is tucked under the envelope " + at);

    // Draw again: the ticket goes back in and the next one comes out.
    await take();
    await page.click("#againBtn");
    await settled();
    neverOver(await take(), "draw again");

    // Again, scrolled to the bottom, onto a much shorter ticket: the page gets shorter while the ticket is
    // tucked away, so the browser moves everything down, the envelope with it.
    await page.evaluate(() => document.getElementById("ticket").append(Object.assign(document.createElement("div"), { id: "tallTicket", style: "height:200px" })));
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(150);
    await take();
    await page.evaluate(() => window.kuvert.app.stage.swap(1950, () => document.getElementById("tallTicket").remove()));
    await settled();
    neverOver(await take(), "drawn again onto a shorter ticket");

    // Scrolled down to the ticket's buttons, then closed (as Done does, with no scrolling first).
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(150);
    await take();
    await page.evaluate(() => window.kuvert.app.stage.close());
    await settled(false);
    const closing = await take();
    // A snap moves the view a long way in one frame. A glide never goes faster than about 4px a
    // millisecond, however few frames a busy machine manages to draw. A step is timed against the longer
    // of the two frames around it: what one frame reads was set in the frame before, so after a dropped
    // frame a step is a long frame's worth of gliding, read in a short one.
    for (let i = 1; i < closing.length; i++) {
      const dy = Math.abs(closing[i].sy - closing[i - 1].sy),
        dt = Math.max(closing[i].at - closing[i - 1].at, i > 1 ? closing[i - 1].at - closing[i - 2].at : 0);
      assert.ok(dy < 60 || dy / dt < 4, `the view glides, it doesn't snap (${Math.round(dy)}px in ${Math.round(dt)}ms) ` + at);
    }
    assert.ok(Math.abs(closing.at(-1).sy - closing[0].sy) > 100, "the view glided back up to the envelope " + at);
    neverOver(closing, "closing");
    const growing = closing.filter((f) => f.hidden);
    assert.ok(growing.length > 5, "the envelope's return was recorded " + at);
    steady(growing, "the envelope stays centered while it grows");
    assert.ok(Math.abs(growing.at(-1).eLeft - (W - growing.at(-1).eW) / 2) <= 1.5, "sealed, the envelope is in the middle again " + at);
    for (const f of growing) {
      assert.equal(f.sy, growing.at(-1).sy, "the view holds still while the envelope grows " + at);
      assert.ok(f.sy + viewport.height <= f.docH + 1, "the page never gets too short for where you are, so the view never jumps " + at);
      if (f.flapOpacity > 0.05) assert.ok(f.flapTop >= f.eTop - 2, "the flap comes down without rising over the dial " + at);
    }
    assert.deepEqual(await problems(page), []);
    await context.close();
  }
});
