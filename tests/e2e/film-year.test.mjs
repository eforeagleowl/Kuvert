import { test } from "node:test";
import assert from "node:assert/strict";
import { newContext, nextProgress, openPage, problems, withoutShippedPosters } from "./helpers.mjs";

const control = (key) => '#kv-year [data-key="fy-' + key + '"]';
const casablanca = "1942-casablanca";

async function history(t, phone = false) {
  const context = await newContext(phone ? { viewport: { width: 320, height: 740 } } : {});
  t.after(() => context.close());
  await withoutShippedPosters(context);
  if (phone) await context.addInitScript(() => localStorage.setItem("kuvert:lang", "sv"));
  const page = await openPage(context, "/#stats");
  assert.ok(await page.isVisible(".fy-empty"));
  await page.evaluate(() => {
    const { store } = window.kuvert.app;
    store.pick("1976-rocky");
    store.markSeen("1940-rebecca", true, { date: "2023-01-01" });
    store.markSeen("1942-casablanca", true, { date: "2024-02-29" });
    store.markSeen("1948-hamlet", true, { date: "2024-02-29" });
    store.rate("1942-casablanca", 5);
    store.rate("1948-hamlet", 4);
    window.kuvert.app.render();
  });
  await page.selectOption("#fy-year", "2024");
  return page;
}

test("annual charts and the journal use just the chosen year and leave the current ticket alone", async (t) => {
  const page = await history(t);
  const before = await nextProgress(page);
  assert.deepEqual(await page.locator("#fy-year option").allTextContents(), ["2024", "2023"]);
  const watchCount = page.locator(".fy-metric strong").first();
  assert.equal(await watchCount.textContent(), "2");
  assert.equal(await page.textContent(".fy-metric:nth-child(3) strong"), "4.5 / 5");
  assert.equal(await page.textContent(".fy-high .fy-value"), "2");
  await page.click(control("unit-1"));
  const total = await page.evaluate(() => {
    const { runtimes } = window.kuvert.app.store.p;
    return (runtimes["1942-casablanca"] + runtimes["1948-hamlet"]) / 60;
  });
  assert.equal(Number(await page.textContent(".fy-high .fy-value")), Number(total.toFixed(1)));
  for (const key of ["director", "genre", "decade", "weekday"]) {
    await page.selectOption("#fy-group", key);
    const count = Number(await page.textContent(".fy-ranks button b"));
    await page.click(control("rank-0"));
    assert.equal(await page.locator(".fy-entry").count(), count);
    await page.click(control("back"));
    assert.equal(await page.inputValue("#fy-group"), key);
  }
  await page.click(control("month-1"));
  assert.equal(await page.inputValue("#fy-month"), "1");
  assert.equal(await page.locator(".fy-entry").count(), 2);
  await page.click(control("film-" + casablanca));
  await page.waitForSelector('.fy-ticket [data-block="1942-casablanca"]');
  await page.keyboard.press("Escape");
  await page.waitForSelector(control("film-" + casablanca) + ":focus");
  await page.click(control("overview"));
  await page.selectOption("#fy-year", "2023");
  assert.equal(await watchCount.textContent(), "1");
  assert.equal(await page.textContent(".fy-favs h3"), "Recent films");
  await page.selectOption("#fy-year", "2024");
  await page.click(control("film-" + casablanca));
  await page.click(control("ticket"));
  await page.waitForSelector("#ticket.watched");
  assert.match(await page.textContent("#pickTitle"), /Casablanca/);
  assert.deepEqual(await nextProgress(page), before);
  assert.deepEqual(await problems(page), []);
});

test("a Swedish phone can browse every film in a double bill and turn yearbook pages", async (t) => {
  const page = await history(t, true);
  const before = await nextProgress(page);
  const fit = async () => assert.ok(await page.evaluate(() => {
    const panel = document.getElementById("kv-year");
    return document.documentElement.scrollWidth <= innerWidth && panel.scrollWidth <= panel.clientWidth + 1;
  }));
  assert.equal(await page.textContent(".fy-title"), "Mitt filmår");
  await fit();
  await page.click(control("calendar"));
  assert.equal(await page.locator(".fy-week time").count(), 29);
  const day = control("day-2024-02-29");
  await page.click(day);
  await page.evaluate(() => window.kuvert.app.render());
  assert.equal(await page.locator(".fy-film-day .fy-entry").count(), 2);
  await page.click(control("film-" + casablanca));
  await fit();
  await page.click(control("return"));
  assert.equal(await page.getAttribute(day, "aria-expanded"), "true");
  await page.click(day);
  await page.evaluate(() => window.kuvert.app.render());
  assert.equal(await page.getAttribute(day, "aria-expanded"), "false");
  await page.click(control("next-month"));
  assert.ok(await page.isVisible(".fy-empty-month"));
  await page.click(control("book"));
  await page.waitForSelector(".fy-cover");
  await fit();
  await page.click(control("nextpage"));
  await page.waitForSelector(".fy-book .fy-mount");
  await page.click(control("nextpage"));
  assert.equal(await page.locator(".fy-filmstrip button").count(), 12);
  await page.click(control("month-1"));
  assert.equal(await page.locator(".fy-entry").count(), 2);
  await page.click(control("all"));
  assert.ok(await page.isVisible("#statsMetrics"));
  assert.deepEqual(await nextProgress(page), before);
  assert.deepEqual(await problems(page), []);
});

test("adjacent three-digit hour totals fit on a phone and keep their precise durations", async (t) => {
  const page = await history(t, true);
  await page.evaluate(() => {
    const { catalog, store } = window.kuvert.app;
    const films = catalog.films.filter((f) => !store.p.seen.has(f.id)).slice(0, 12);
    films.forEach((f, i) => {
      store.markSeen(f.id, true, { date: i < 6 ? "2024-03-01" : "2024-04-01" });
      store.p.runtimes[f.id] = 1205;
    });
    window.kuvert.app.render();
  });
  await page.click(control("unit-1"));
  const march = page.locator(control("month-2"));
  assert.equal(await march.locator(".fy-value:visible").textContent(), "121");
  assert.match(await march.getAttribute("title"), /120 tim 30 min/);
  const left = await march.locator(".fy-value:visible").boundingBox();
  const right = await page.locator(control("month-3") + " .fy-value:visible").boundingBox();
  assert.ok(left.x + left.width < right.x);
  await page.setViewportSize({ width: 1440, height: 900 });
  await march.locator(".fy-precise").waitFor();
  assert.equal(await march.locator(".fy-value:visible").textContent(), "120,5");
  assert.deepEqual(await problems(page), []);
});

test("undated watches stay in all-time totals and can be dated directly in Stats", async (t) => {
  const context = await newContext();
  t.after(() => context.close());
  const page = await openPage(context, "/#stats");
  await page.evaluate(() => {
    window.kuvert.app.store.markSeen("1942-casablanca", true, { date: null });
    window.kuvert.app.render();
  });
  assert.equal(await page.locator(".fy-metric").count(), 0);
  assert.match(await page.textContent("#statsMetrics"), /1\s*\/ 275/);
  await page.click(control("dates"));
  await page.click(control("date-" + casablanca));
  await page.fill("#dateDialog[open] #watchDate", "2024-02-29");
  await page.click("#saveDate");
  await page.waitForSelector(".fy-high");
  assert.equal(await page.textContent(".fy-high .fy-month-label"), "Feb");
  assert.equal(await page.locator(".fy-unknown").count(), 0);
  await page.click("#undoBtn");
  await page.waitForSelector(".fy-unknown");
  assert.equal(await page.locator(".fy-metric").count(), 0);
  assert.deepEqual(await problems(page), []);
});
