// A link as a code to scan, for the print shop: the squares of a QR code as path data, so a printed
// ticket can carry it (js/print/paper.js).
import qrcode from "../vendor/qrcode.js";

/** The code's dark squares as path data, in a box `size` across (no margin: the ticket leaves one). */
export function codeOf(text) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  let d = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (qr.isDark(y, x)) d += "M" + x + " " + y + "h1v1h-1z";
  return { d, size };
}
/** The address a ticket's code opens: this Kuvert, asked to mark that film watched (js/main.js answers). */
export const watchedLink = (id, base) => new URL("#watched=" + encodeURIComponent(id), base).href;
