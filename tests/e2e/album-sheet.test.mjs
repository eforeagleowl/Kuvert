import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newContext, nextProgress, openPage, problems } from "./helpers.mjs";

const owner = "Åsa & Kim";
const include = '#albumSheet[open] input[type="checkbox"]';

async function forties(t) {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/#album");
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    store.markSeen("1940-rebecca", true, { date: null });
    store.markSeen("1942-casablanca", true, { date: "2026-02-14" });
    store.saveReview("1942-casablanca", { note: "Private screening notes", rating: 4.5 });
  });
  await page.fill("#ka-owner", owner);
  await page.click("#ka-open");
  await page.selectOption("#ka-decade", "1940");
  await page.waitForSelector('#ka-pages [data-film="1942-casablanca"]');
  return page;
}

test("Save PNG downloads a full-size album sheet even when native sharing is available", async (t) => {
  const page = await forties(t);
  const before = await nextProgress(page);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "canShare", { value: () => true });
    Object.defineProperty(navigator, "share", { value: async ({ files }) => {
      window.__sharedAlbum = files.map((f) => [f.name, f.type]);
    } });
  });
  await page.click("#ka-share");
  assert.equal(await page.isChecked(include), false);
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#ka-save")]);
  assert.equal(download.suggestedFilename(), "kuvert-album-1940-1.png");
  const bytes = readFileSync(await download.path());
  assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a");
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [2400, 3000]);
  assert.equal(await page.evaluate(() => window.__sharedAlbum), undefined);
  await page.click("#ka-share");
  await page.click("#ka-send");
  await page.waitForFunction(() => window.__sharedAlbum);
  assert.deepEqual(await page.evaluate(() => window.__sharedAlbum), [["kuvert-album-1940-1.png", "image/png"]]);
  assert.deepEqual(await nextProgress(page), before);
  assert.deepEqual(await problems(page), []);
});

test("album prints only the active sheet on A4 or Letter, keeping the inscription opt-in and notes private", async (t) => {
  const page = await forties(t);
  const before = await nextProgress(page);
  await page.evaluate(() => { window.print = () => { window.__printedAlbum = true; }; });
  for (const [format, size, named] of [["A4", [595, 842], false], ["Letter", [612, 792], true]]) {
    await page.click("#ka-share");
    assert.equal(await page.isChecked(include), false);
    if (named) await page.check(include);
    await page.click("#ka-print");
    await page.waitForFunction(() => window.__printedAlbum);
    await page.emulateMedia({ media: "print" });
    const showing = await page.evaluate(() => [...document.body.children].filter((el) => el.checkVisibility()).map((el) => el.id));
    assert.deepEqual(showing, ["printRoot"]);
    const sheet = page.locator("#printRoot > svg.print-sheet");
    assert.equal(await sheet.locator("image").count(), 12);
    const lines = await sheet.locator("text").allTextContents();
    for (const line of ["Casablanca", "14.02", "2026", "4½"]) assert.ok(lines.includes(line), line);
    assert.ok(!lines.includes("Hamlet"), "the next spread stays in the album");
    assert.equal(lines.join(" ").includes(owner), named);
    assert.ok(!lines.join(" ").includes("Private screening notes"));
    const pdf = (await page.pdf({ format, preferCSSPageSize: true, printBackground: true })).toString("latin1");
    assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length, 1);
    const box = pdf.match(/\/MediaBox\s*\[\s*([\d.\s]+)\]/)[1].trim().split(/\s+/).map(Number);
    assert.ok(size.every((n, i) => Math.abs(n - box[i + 2]) < 2), format + " " + box);
    await page.emulateMedia({ media: "screen" });
    await page.waitForFunction(() => !("printing" in document.documentElement.dataset) && !document.querySelector("#printRoot > *"));
    await page.evaluate(() => { window.__printedAlbum = false; });
  }
  await page.click("#ka-share");
  assert.equal(await page.isChecked(include), false, "including the name lasts for one export");
  await page.click("#ka-cancel");
  assert.deepEqual(await nextProgress(page), before);
  assert.deepEqual(await problems(page), []);
});
