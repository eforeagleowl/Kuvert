// A5 pages. The JPEG holds the exact lettering and illustrations, even offline.
// An invisible line of type under each printed line lets readers search and copy.
// Only the lines actually printed are passed in. All text goes into hex strings.
const W = 420, H = 595;
const hex = (n, width) => n.toString(16).padStart(width, "0");

function searchable({ text, x, y, size, width }) {
  // A standard PDF face with 600-unit character widths, stretched to the ink.
  // Preserve non-Latin text, including surrogate pairs, with PDF's ActualText.
  let utf16 = "", latin = "";
  for (let i = 0; i < text.length; i++) {
    const n = text.charCodeAt(i);
    utf16 += hex(n, 4);
    latin += hex(n < 256 ? n : 63, 2);
  }
  const stretch = (width / (text.length * .6)).toFixed(3);
  return "/Span << /ActualText <feff" + utf16 + "> >> BDC\n" +
    stretch + " 0 0 " + size + " " + x.toFixed(3) + " " + y.toFixed(3) + " Tm <" + latin + "> Tj\nEMC\n";
}

/** One encoded JPEG and its lines per page. width and height are in drawing units. */
export function pagesPDF(pages, width, height) {
  const parts = [], offsets = [];
  let bytes = 0;
  function write(...chunks) {
    const blob = new Blob(chunks);
    bytes += blob.size;
    parts.push(blob);
  }
  function object(...chunks) {
    offsets.push(bytes);
    write(offsets.length + " 0 obj\n", ...chunks, "\nendobj\n");
  }
  function stream(dictionary, blob) {
    object("<< " + dictionary + " /Length " + blob.size + " >>\nstream\n", blob, "\nendstream");
  }
  write("%PDF-1.7\n%âãÏÓ\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  const kids = pages.map((_, i) => (4 + 3 * i) + " 0 R").join(" ");
  object("<< /Type /Pages /Count " + pages.length + " /Kids [" + kids + "] /MediaBox [0 0 " + W + " " + H + "] >>");
  object("<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>");
  for (const page of pages) {
    const id = offsets.length + 1;
    object("<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Art " + (id + 1) +
      " 0 R >> /Font << /F 3 0 R >> >> /Contents " + (id + 2) + " 0 R >>");
    stream("/Type /XObject /Subtype /Image /Width " + page.w + " /Height " + page.h +
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode", page.image);
    const text = page.lines.map((line) => searchable({ ...line, y: height - line.y })).join("");
    stream("", new Blob(["q " + W + " 0 0 " + H + " 0 0 cm /Art Do Q\n",
      "q " + (W / width) + " 0 0 " + (H / height) + " 0 0 cm\nBT /F 1 Tf 3 Tr\n", text, "ET\nQ"]));
  }
  const count = offsets.length + 1;
  write("xref\n0 " + count + "\n0000000000 65535 f \n",
    offsets.map((offset) => String(offset).padStart(10, "0") + " 00000 n \n").join(""),
    "trailer\n<< /Size " + count + " /Root 1 0 R >>\nstartxref\n" + bytes + "\n%%EOF\n");
  return new Blob(parts, { type: "application/pdf" });
}
