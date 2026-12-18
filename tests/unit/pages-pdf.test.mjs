import { test } from "node:test";
import assert from "node:assert/strict";
import { pagesPDF } from "../../js/print/pages-pdf.js";

test("yearbook pages keep byte-accurate references across binary streams and searchable text", async () => {
  const image = new Blob([new Uint8Array([255, 216, 0, 10, 128, 255, 217])]);
  const text = "Filmår 🎬\n) /Action (";
  const line = { text, x: 20, y: 30, size: 12, width: 90 };
  const page = { image, w: 1420, h: 2012, lines: [line] };
  const pdf = pagesPDF([page, page], 710, 1006);
  assert.equal(pdf.type, "application/pdf");
  // Read one byte per character, so PDF file offsets are also string offsets.
  const file = Buffer.from(await pdf.arrayBuffer()).toString("latin1");
  const offset = Number(file.match(/startxref\n(\d+)\n%%EOF\n$/)[1]);
  const [name, range, free, ...table] = file.slice(offset).split("\n");
  assert.equal(name, "xref");
  assert.equal(range, "0 10");
  assert.equal(free, "0000000000 65535 f ");
  for (let id = 1; id <= 9; id++) {
    assert.ok(file.startsWith(id + " 0 obj\n", Number(table[id - 1].slice(0, 10))));
  }
  assert.ok(file.includes("/Count 2 /Kids [4 0 R 7 0 R]"));
  const streams = [...file.matchAll(/\/Length (\d+) >>\nstream\n/g)];
  assert.equal(streams.length, 4);
  for (const match of streams) {
    assert.ok(file.startsWith("\nendstream", match.index + match[0].length + Number(match[1])));
  }
  assert.ok(!file.includes("/Action"));
  const unicode = Buffer.from(text, "utf16le").swap16().toString("hex");
  assert.ok(file.includes("/ActualText <feff" + unicode + ">"));
});
