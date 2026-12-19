// The workbench and the live horse share one coordinate system. The sign uses
// the app's typeface and the horse comes straight from the portrait press.
import { h, s } from "./dom.js";

function gilding() {
  const glints = [[105, 47, 1.6], [280, 208, 1.8], [376, 129, 2], [155, 284, 1.4], [207, 136, .87], [358, 331, 1.15]];
  return s("g", { class: "dh-gilding" },
    s("path", {
      class: "dh-trim",
      d: "M85 147Q144 107 146 76M91 204Q147 127 183 106M190 111Q196 237 279 211Q328 197 325 148Q326 117 336 102M107 285L158 278M306 278L371 272",
      fill: "none", stroke: "#fff8c6", "stroke-width": 4, "stroke-linecap": "round", pathLength: 100,
    }),
    glints.map(([x, y, scale]) => s("g", { transform: "translate(" + x + " " + y + ") scale(" + scale + ")" },
      s("path", { d: "M0-14Q2-2 11 0Q2 2 0 14Q-2 2-11 0Q-2-2 0-14Z", fill: "#ffe596" }))));
}

export function workshop(horse, season, label, celebrate = false) {
  horse.setAttribute("width", "420");
  horse.setAttribute("height", "364");
  return h("div", { class: "dh-mural", dataset: { season }, attrs: { role: "img", "aria-label": label } },
    h("img", { alt: "", src: "assets/workshop/bench.svg#" + season }),
    s("svg", { viewBox: "0 0 1024 420", preserveAspectRatio: "xMinYMin slice", "aria-hidden": "true" },
      s("text", { x: 152, y: 68, fill: "#ffebbd", "text-anchor": "middle" }, "Dalahästar"),
      s("g", { class: "dh-hero" }, horse, celebrate && gilding())));
}
