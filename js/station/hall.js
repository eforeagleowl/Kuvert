// The view from Stockholm C. The station's existing clock drives both the hands and the light,
// so leaving the station also stops the hall. Daylight is stage lighting, on local time.
import { h, s, mark } from "../ui/dom.js";

const seasonAt = (date) => ["winter", "spring", "summer", "autumn"][Math.floor(((date.getMonth() + 1) % 12) / 3)];

function lightAt(date, season) {
  const hour = date.getHours();
  const [morning, evening] = { winter: [8, 15], spring: [6, 18], summer: [4, 20], autumn: [7, 17] }[season];
  if (hour < morning - 1 || hour >= evening + 3) return "night";
  return hour >= morning && hour < evening ? "day" : "dusk";
}

// The foreground is a single local printing plate. The gradients live here so their stops
// inherit the hall's palette even where an external SVG's paint servers do not.
function panorama() {
  const stop = (offset, color, opacity = 1) => s("stop", { offset, "stop-color": color, "stop-opacity": opacity });
  return s("svg", { class: "st-hall-panorama", viewBox: "0 0 1200 340", preserveAspectRatio: "xMidYMid slice" },
    s("defs", {},
      s("linearGradient", { id: "st-sky", x2: 0, y2: 1 },
        stop(0, "var(--krp-sky)"), stop(.38, "var(--krp-mid)"), stop(.73, "var(--krp-horizon)"), stop(1, "#e98b64")),
      s("radialGradient", { id: "st-sun" },
        stop(0, "var(--krp-sun)", .96), stop(1, "var(--krp-horizon)", 0))),
    s("rect", { width: 1200, height: 340, fill: "url(#st-sky)" }),
    s("ellipse", { cx: 616, cy: 158, rx: 311, ry: 181, fill: "url(#st-sun)" }),
    s("use", { href: "assets/station/platform.svg#platform" }));
}

function stationClock() {
  const hand = (name, shape, inset, color) => s("g", { class: "st-" + name },
    s("path", { d: shape, fill: "#0b1c29" }), s("path", { d: inset, fill: color }));
  const pin = (r, fill) => s("circle", { cx: 80, cy: 100, r, fill });
  const hour = hand("hour", "M80 67L84.5 74L82.9 97V102H77.1V97L75.5 74Z", "M80 70.5L82 74L80 77L78 74Z", "#d49c54");
  const minute = hand("minute", "M80 46L82.72 53L82 100H78L77.28 53Z", "M80 50L81.1 53H78.9Z", "#f5c677");
  const second = s("g", { class: "st-second", fill: "#b6311c" },
    s("path", { d: "M79.52 44H80.48L80.97 110H79.03Z" }), s("circle", { cx: 80, cy: 112, r: 3.15 }), pin(3.67));
  const el = s("svg", { class: "st-hall-clock", viewBox: "0 0 160 176" },
    s("image", { href: "assets/station/clock.svg", width: 160, height: 176 }),
    hour, minute, pin(5.05, "#0b1c29"), second, pin(2.17, "#e2a45e"), pin(.8, "#552f23"));
  const turn = (node, angle) => node.setAttribute("transform", "rotate(" + angle + " 80 100)");
  function tick(date) {
    const minutes = date.getHours() * 60 + date.getMinutes();
    turn(hour, (minutes % 720) / 2);
    turn(minute, date.getMinutes() * 6);
    turn(second, date.getSeconds() * 6);
  }
  return { el, tick };
}

// Small groups drift together. A still scene keeps the marks on the print.
function weather() {
  const groups = Array.from({ length: 4 }, (_, layer) =>
    s("g", {}, Array.from({ length: 20 }, (_, k) => {
      const n = layer * 20 + k;
      return s("circle", { cx: (n * 457 + 48) % 1200, cy: (n * n * 59 + 31) % 340, r: 1 + layer * .35 });
    })));
  return s("svg", { class: "st-hall-weather", viewBox: "0 0 1200 340", preserveAspectRatio: "xMidYMid slice" }, groups);
}

function drawIcon(path, cls) {
  return s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", class: cls },
    s("path", { d: path, fill: "none", stroke: "currentColor", "stroke-width": 1.75, "stroke-linejoin": "round", "stroke-linecap": "round" }));
}

export function createHall(drawButton) {
  const clock = stationClock();
  const mural = h("div", { class: "st-hall-mural", attrs: { "aria-hidden": "true" } },
    panorama(), weather(), h("div", { class: "st-hall-shade" }),
    h("img", { class: "st-hall-canopy", src: "assets/station/canopy.svg", alt: "" }), clock.el);
  const line = h("div", { class: "st-hall-line", lang: "sv" }, mark("crowns", "st-hall-crowns", "0 0 24 20"), "Kuvert Järnvägar");
  const title = h("h1", { class: "st-hall-title", lang: "sv", text: "Centralstation" });
  const time = h("time", { class: "st-hall-time" });
  const origin = h("span", { class: "st-hall-origin", text: "Stockholm C" });
  drawButton.prepend(drawIcon("M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15.5 5v2m0 4v2m0 4v2M6 9h5M6 13h3", "st-hall-ticket"));
  drawButton.append(drawIcon("M2 12h19m-7-7 7 7-7 7", "st-hall-arrow"));
  const sign = h("div", { class: "st-hall-sign" }, line, title, time, origin, drawButton);
  const el = h("div", { class: "st-hall" }, mural, sign);

  let options;
  function tick(date) {
    const season = options.season === "auto" ? seasonAt(date) : options.season;
    const light = options.light === "auto" ? lightAt(date, season) : options.light;
    if (el.dataset.season !== season) el.dataset.season = season;
    if (el.dataset.light !== light) el.dataset.light = light;
    clock.tick(date);
    const local = date.toTimeString().slice(0, 5);
    if (time.dateTime !== local) {
      time.dateTime = local;
      time.textContent = local.replace(":", ".");
    }
  }
  function update({ season = "auto", light = "auto", still = false } = {}) {
    options = { season, light };
    el.dataset.still = String(still);
    tick(new Date());
  }
  update();
  return { el, tick, update };
}
