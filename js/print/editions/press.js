// Shared marks for the illustrated collection. Each plate is 240 × 360, with
// a separate impression of the grain and keyline applied in illustratedFilm.
import { s } from "../../ui/dom.js";

export const box = (fill, x, y, width, height, rx) => s("rect", { fill, x, y, width, height, rx });
export const sheet = (fill) => box(fill, 0, 0, 240, 360);
export const cut = (fill, d) => s("path", { fill, d });
export const line = (stroke, width, d, dash) => s("path", { d, stroke, "stroke-width": width, "stroke-dasharray": dash, fill: "none" });
export const disc = (fill, cx, cy, r) => s("circle", { fill, cx, cy, r });
export const oval = (fill, cx, cy, rx, ry) => s("ellipse", { fill, cx, cy, rx, ry });
export const group = (transform, ...marks) => s("g", { transform }, ...marks);
export const draw = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export const repeat = (n, fn) => draw(n, fn).join("");
export const pair = (fn) => [fn(), group("translate(240 0) scale(-1 1)", fn())];
export const spark = (x, y, r) => `M${x} ${y - r}q0 ${r} ${r * .7} ${r}q${-r * .7} 0 ${-r * .7} ${r}q0 ${-r} ${-r * .7} ${-r}q${r * .7} 0 ${r * .7} ${-r}Z`;
