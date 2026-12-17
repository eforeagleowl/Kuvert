import { h, s } from "../ui/dom.js";

export const cityFY = () => h("img", { class: "fy-city", alt: "", width: 652, height: 174, src: "assets/film-year.svg" });

export function iconFY(name, cls = "") {
  return s("svg", { class: cls, "aria-hidden": "true", focusable: "false" },
    s("use", { href: "assets/film-year-icons.svg#" + name }));
}
