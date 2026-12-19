import { toSvg } from "./shop.js";

/** Only the requested drawings reach the printer. The page size comes from css/paper.css. */
export function printSheets(sheets, format = "") {
  if (!sheets.length) return;
  const root = document.getElementById("printRoot"), html = document.documentElement;
  root.replaceChildren(...sheets.map(sheet => toSvg(sheet, { cls: "print-sheet" })));
  html.dataset.printing = format;
  const done = () => {
    delete html.dataset.printing;
    root.replaceChildren();
    removeEventListener("afterprint", done);
  };
  addEventListener("afterprint", done);
  try { window.print(); }
  catch (error) { done(); throw error; }
}
