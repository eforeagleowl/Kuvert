// A QR code that draws itself once its encoder has arrived. The encoder is fifty kilobytes and only an
// invitation, a club's door or a printed ticket ever needs it, so it is fetched when the first code is
// asked for; the place it will stand is held meanwhile, and nothing else waits for it.
import { h } from "../ui/dom.js";

export function qrLater(text, label) {
  const place = h("span", { class: "qr-wait", attrs: { role: "img", "aria-label": label } });
  import("./qr.js").then(
    (m) => place.replaceWith(m.qrSVG(text, label)),
    () => place.remove(), // no code this time; the link beside it still works
  );
  return place;
}
