import { test } from "node:test";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { horseOf } from "../../js/state/horses.js";
import { dateFull } from "../../js/state/dates.js";
import { artisanHorse } from "../../js/print/artisan.js";
import { horseCertificate, horsePortrait, motifName } from "../../js/print/horse-portrait.js";
import { INKS } from "../../js/print/shop.js";

const list = { id: "nordisk", name: "Nordisk film", ids: new Set(["a", "b", "c"]) };
const one = {
  ...horseOf(list, {
    seen: [...list.ids], dates: { a: "2026-06-19", b: "2026-06-01" },
    reviews: { a: { rating: 5 }, b: { rating: 4 }, c: { note: "Private notes" } },
  }),
  paint: "dalabla",
};
const copy = { label: "Nordisk film · 3 films watched", caption: "All 3 films watched" };
const flat = (marks) => marks.flatMap((m) => m.k === "g" ? [m, ...flat(m.marks)] : [m]);
const text = (drawing) => flat(drawing.marks).filter((m) => m.k === "text").map((m) => m.text);
const certificate = (changes = {}) => horseCertificate({ ...one, ...changes }, INKS, copy);

test("both keepsakes use the collection's exact horse, with its paint and star pattern", () => {
  const portrait = horsePortrait(one, INKS, copy), diploma = certificate();
  assert.deepEqual([portrait.w * 4.5, portrait.h * 4.5], [2160, 2700]);
  assert.ok(diploma.w > diploma.h);
  for (const drawing of [portrait, diploma]) {
    assert.equal(drawing.label, copy.label);
    const marks = flat(drawing.marks), horse = artisanHorse(one);
    assert.ok(marks.some((m) => m.k === "g" && isDeepStrictEqual(m.marks, horse.marks)));
    assert.ok(!marks.some((m) => m.k === "image"), "prints without external pictures");
    const words = text(drawing);
    assert.ok(words.includes(list.name) && words.includes(copy.caption));
    assert.ok(!words.includes("Private notes"));
  }
  assert.ok(text(diploma).includes(dateFull(one.since)));
  assert.ok(text(diploma).includes("4.5 / 5"), "only rated films count");
  assert.ok(text(diploma).some((word) => word.includes("DALABLÅ")));
  assert.ok(text(diploma).some((word) => word.includes(motifName(one).toUpperCase())));
});

test("only a retired horse earns a certificate and missing history stays missing", () => {
  assert.equal(certificate({ retired: false, stage: 5 }), null);
  assert.equal(motifName({ ...one, ratings: [] }), null);
  for (const since of [null, "2026-02-30", one.since]) {
    for (const ratings of [[], one.ratings]) {
      const words = text(certificate({ since, ratings }));
      assert.equal(words.includes("Completed"), since === one.since);
      assert.equal(words.includes("Average rating"), !!ratings.length);
      assert.doesNotMatch(words.join(" "), /Invalid Date|NaN|undefined/);
      assert.ok(words.some((word) => word.toUpperCase().includes("DALABLÅ")));
    }
  }
});

test("long collection names leave space for the count and the illustration", () => {
  const name = "Summer nights in the Stockholm archipelago ".repeat(6);
  const titles = certificate({ name }).marks.filter((m) => m.face === "display");
  assert.equal(titles.length, 2);
  assert.ok(titles.every((m) => m.max <= 600 && m.y < 170));
  assert.ok(titles[1].text.endsWith("…"));
});
