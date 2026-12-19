// The start: only what the first screen needs is on the way to it (js/main.js, js/lazy.js). These hold the
// lists that are written out by hand to the files they describe, so neither can drift.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { startModules } from "../../tools/stamp.mjs";
import { later } from "../../js/lazy.js";

const read = (file) => readFileSync(fileURLToPath(new URL("../../" + file, import.meta.url)), "utf8");

test("in Swedish the boot script asks early for exactly what the dictionary and the titles import", () => {
  const asked = JSON.parse(read("js/boot.js").match(/var swedish = (\[[^\]]*\]);/)[1]);
  const needed = new Set([...["js/i18n/sv.js", "js/i18n/titles-sv.js"], ...startModules("js/i18n/sv.js"), ...startModules("js/i18n/titles-sv.js")]);
  assert.deepEqual([...asked].sort(), [...needed].sort());
});

test("the pages, the dialogs, the pictures and the modes are not on the way to the first screen", () => {
  const start = new Set(startModules());
  for (const part of ["closing", "closing-stamp", "closing-album"]) assert.ok(!start.has("js/views/" + part + ".js"));
  for (const late of ["js/views/foyer.js", "js/foyer/programme.js", "js/views/album.js", "js/views/album-sheet.js", "js/views/album-art.js", "js/views/library.js", "js/views/stats.js", "js/views/settings.js", "js/views/station.js", "js/views/journeys.js", "js/views/club.js", "js/views/diary.js", "js/state/diary-words.js", "js/print/shop.js", "js/print/paper.js", "js/print/sheets.js", "js/print/code.js", "js/views/paper.js", "js/views/acts.js", "js/state/showtime.js", "js/ui/costumes.js", "js/views/rematch.js", "js/state/rematch.js", "js/views/academy.js", "js/state/academy.js", "js/views/linemap.js", "js/state/linemap.js", "js/views/horses.js", "js/state/horses.js", "js/print/pictures.js", "js/views/letters.js", "js/station/bigscreen.js", "js/views/post.js", "js/journeys/post.js", "js/ui/dialogs.js", "js/share/images.js", "js/fun/seagal.js", "js/fun/gala.js", "js/vendor/qrcode.js", "js/data/posters.js", "js/data/curated.js", "js/data/basics.js", "js/data/ceremonies.js", "js/i18n/sv.js", "js/i18n/titles-sv.js"])
    assert.ok(!start.has(late), late + " is fetched before the first screen");
  // The diary itself is there from the start: it writes down the first thing you do.
  for (const first of ["js/views/stage.js", "js/views/evening.js", "js/state/store.js", "js/state/diary.js", "js/ui/horse.js", "js/lazy.js"]) assert.ok(start.has(first), first);
});

test("each page's own stylesheet is linked without being applied, and every stylesheet is linked", () => {
  const page = read("index.html");
  const linked = [...page.matchAll(/<link rel="stylesheet" href="css\/([\w-]+)\.css"( media="not all" id="css-([\w-]+)")?>/g)];
  const late = linked.filter((m) => m[2]).map((m) => m[1]);
  assert.deepEqual(late.sort(), ["academy", "acts", "album", "biljetten", "central", "closing", "closing-album", "closing-stamp", "collection", "diary", "doors", "envelopes", "film-edition", "film-journal", "film-year", "foyer", "foyer-programme", "giga", "hall", "handwriting", "horses", "journeys", "library", "linjekarta", "paper", "seagal", "settings", "station", "stationery", "stats", "workshop"]);
  for (const m of linked) if (m[2]) assert.equal(m[3], m[1], "the id names the sheet");
  const files = readdirSync(fileURLToPath(new URL("../../css", import.meta.url))).filter((f) => f.endsWith(".css") && f !== "404.css").map((f) => f.slice(0, -4));
  assert.deepEqual(linked.map((m) => m[1]).sort(), files.sort());
  // The names main.js turns on are sheets the page has.
  for (const [, id] of read("js/main.js").matchAll(/"(css-[\w-]+)"/g)) assert.ok(page.includes('id="' + id + '"'), id);
});

test("a stand-in carries calls to what loads later, and steps aside for it", async () => {
  let made = 0;
  const holder = {};
  holder.thing = later(
    async () => ({ n: ++made, double: (x) => x * 2, name: "real" }),
    ["double"],
    (real) => (holder.thing = real),
  );
  assert.equal(holder.thing.loaded, null);
  assert.equal(await holder.thing.double(4), 8, "the call is carried out once it is here");
  assert.equal(made, 1);
  assert.equal(holder.thing.name, "real", "the holder has the real thing now");
  assert.equal(holder.thing.loaded, holder.thing);
  assert.equal(await holder.thing.ready(), holder.thing);
  assert.equal(holder.thing.double(5), 10, "and answers at once");
});

test("something that couldn't be fetched can be asked for again", async () => {
  let tries = 0;
  const thing = later(async () => {
    if (++tries === 1) throw new Error("offline");
    return { ok: true };
  });
  await assert.rejects(thing.ready(), /offline/);
  assert.equal((await thing.ready()).ok, true);
});

test("a call carried to something that can't be fetched comes to nothing, and is reported once", async () => {
  const told = [];
  const thing = later(
    async () => {
      throw new Error("offline");
    },
    ["open"],
    () => {},
    (error, name) => told.push(name + ": " + error.message),
  );
  assert.equal(await thing.open("x"), undefined);
  assert.deepEqual(told, ["open: offline"]);
});

test("SEAGAL's stylesheet stands first in the page, so it names the layers in the same order as the tokens do", () => {
  const order = (file) => read(file).match(/^@layer ([\w, ]+);$/m)?.[1];
  assert.ok(order("css/tokens.css"));
  assert.equal(order("css/seagal.css"), order("css/tokens.css"));
  // GIGA's sheet is linked there too, and says the same.
  assert.equal(order("css/giga.css"), order("css/tokens.css"));
  assert.ok(read("index.html").indexOf('href="css/giga.css"') < read("index.html").indexOf('src="js/boot.js"'));
  const page = read("index.html");
  assert.ok(page.indexOf('href="css/seagal.css"') < page.indexOf('src="js/boot.js"'), "linked before the boot script that turns it on");
  assert.ok(page.indexOf('src="js/boot.js"') < page.indexOf('href="css/tokens.css"'));
});
