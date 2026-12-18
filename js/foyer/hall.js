// Printed scenery under glass. One SVG coordinate system keeps the real film prints,
// the anniversary and the moving Swedish calendar aligned when the window is enlarged.
import { h, s, icon } from "../ui/dom.js";
import { swedish } from "../i18n/index.js";
import { illustratedFilm } from "../print/illustrated.js";
import { readEnvironment, setEnvironment, resolveEnvironment, seasons, lighting } from "../station/environment.js";
import { celebrations } from "./calendar.js";

const say = (en, sv) => swedish ? sv : en;
const images = "assets/foyer/";
const description = {
  winter: say("Mary, Joseph and baby Jesus in a wooden Nativity beside the Christmas tree", "Maria, Josef och Jesusbarnet i en julkrubba vid granen"),
  spring: say("Easter birch with painted eggs, tulips and a wooden hare", "Påskris med målade ägg, tulpaner och en trähare"),
  summer: say("A Midsummer pole with flower wreaths and a strawberry cake", "En midsommarstång med blomsterkransar och en jordgubbstårta"),
  autumn: say("Apples, pumpkins and rowanberries by lantern light", "Äpplen, pumpor och rönnbär i lyktans sken"),
};
const greetings = {
  pask: "Glad påsk!", valborg: "Glad Valborg!", nationaldag: "Glad nationaldag!",
  midsommar: "Glad midsommar!", allhelgona: "Alla helgons dag", lucia: "Glad Lucia!",
  jul: "God jul!", nyar: "Gott nytt år!",
};
const paths = {
  winter: "M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1",
  spring: "M12 22V11M12 18Q2 18 2 11q10-1 10 7m0-6Q11 2 22 2q0 10-10 10",
  autumn: "M4 17C1 3 14 6 21 2q2 17-14 18M2 22 16 9",
  day: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  dusk: "M2 16h20M5 20h14M7 16a5 5 0 0 1 10 0M12 4v4M3 8l3 3m12 0 3-3",
  night: "M14 2A10 10 0 1 0 22 16 9 9 0 0 1 14 2M18 6h4m-2-2v4",
};
function chooser(app, name, label, options, changed) {
  const symbol = s("path"), value = h("span", { attrs: { "aria-hidden": "true" } });
  const select = h("select", {
    id: "fj-" + name, attrs: { "aria-label": label },
    on: { change: () => { setEnvironment(app, name, select.value); changed(); } },
  }, options.map(([key, en, sv]) => h("option", { value: key, text: say(en, sv) })));
  const el = h("label", { class: "fj-picker" },
    s("svg", { class: "icon", viewBox: "0 0 24 24", "aria-hidden": "true" }, symbol), value, icon("chevron"), select);
  return { el, show(prefs, env) {
    if (select.value !== prefs[name]) select.value = prefs[name];
    const [key, en, sv] = options.find(([id]) => id === env[name]);
    value.textContent = say(en, sv);
    symbol.setAttribute("d", paths[key === "summer" ? "day" : key]);
    select.title = label + " · " + select.selectedOptions[0].textContent;
  } };
}

function frame(film, x) {
  const print = film ? illustratedFilm(film) : s("svg", { viewBox: "0 0 100 90" },
    s("use", { href: "#dala-mark", width: 100, height: 90, fill: "#b43724" }));
  for (const [k, v] of Object.entries({ x: 11, y: 18, width: 110, height: 165 })) print.setAttribute(k, v);
  const name = film?.t || "Kuvert Bio";
  const title = name.length > 21 ? name.slice(0, 19).trim() + "…" : name;
  return s("g", { transform: "translate(" + x + " 0)" }, print,
    s("path", { d: "M9 183H123V210H9Z", fill: x ? "#451937" : "#f1cd8e" }),
    s("text", { x: 66, y: 200, fill: x ? "#ffdaa6" : "#722427", "text-anchor": "middle", "font-size": 15,
      "font-weight": 700, textLength: Math.min(103, 8.7 * title.length), lengthAdjust: "spacingAndGlyphs" }, title),
    s("path", { fill: "#fffadc", opacity: .12, d: "M7 14H72L7 109ZM7 119 84 14H93L7 134Z" }));
}

export function createHall(app, go) {
  // WebKit can keep the old fragment when an SVG <image> changes seasons.
  // Use HTML images for the layers that switch between views of one file.
  let room = h("img", { alt: "" });
  const office = s("image", { x: 324, y: 10, width: 552, height: 375, href: images + "box-office.svg" });
  const panels = s("g", { transform: "matrix(.97 -.045 0 .895 932 59)" });
  const overlays = h("div");
  const view = h("div", { id: "fj-scene", class: "fj-room", attrs: { role: "img" } },
    h("div", { class: "fj-layers" }, room,
      s("svg", { viewBox: "0 0 1200 460" }, office, panels), overlays));
  const doors = h("div", { id: "fj-doors" }, [
    ["station", "train", say("Station", "Stationen")], ["tonight", "mail", say("Box office", "Kassan")], ["gallery", "film", say("Gallery", "Galleri")],
  ].map(([key, image, text]) => h("button", {
    type: "button", class: "fj-door", dataset: { key: "fj-" + key }, on: { click: () => go(key) },
  }, h("span", {}, icon(image), text, icon("chevron")))));
  const zoom = h("button", { type: "button", id: "fj-zoom", attrs: { "aria-controls": "fj-scene" },
    on: { click: () => enlarge(!doors.hidden) } },
    s("svg", { class: "icon", viewBox: "0 0 24 24", "aria-hidden": "true" },
      s("circle", { cx: 10, cy: 10, r: 7 }), s("path", { d: "m15 15 6 6M7 10h6" }), s("path", { class: "fj-plus", d: "M10 7v6" })));
  const scene = h("div", { class: "fj-hall" }, view, doors, zoom);
  const greeting = h("p", { class: "fj-greeting", hidden: true });
  function enlarge(on) {
    doors.hidden = on;
    scene.classList.toggle("fj-zoomed", on);
    zoom.setAttribute("aria-expanded", String(on));
    zoom.setAttribute("aria-label", on ? say("Show the full foyer", "Visa hela foajén") : say("Enlarge the seasonal display", "Förstora årstidens dekorationer"));
  }
  enlarge(false);
  const season = chooser(app, "season", say("Season", "Årstid"), seasons, update);
  const light = chooser(app, "light", say("Lighting", "Belysning"), lighting, update);
  const toolbar = h("div", { class: "fj-toolbar" },
    h("h1", { id: "foyerHeading", lang: "sv", tabIndex: -1 }, "Foajén"),
    season.el, light.el, h("a", { href: "#tonight", dataset: { route: "tonight" } }, icon("mail"), say("Tonight", "Ikväll")));
  let festival, pair;
  function update() {
    const prefs = readEnvironment(app), now = new Date(), env = resolveEnvironment(prefs, now);
    const plate = images + "hall.svg#" + env.season + "-" + env.light;
    if (room.getAttribute("src") !== plate) {
      const next = h("img", { alt: "", src: plate });
      room.replaceWith(next);
      room = next;
    }
    scene.dataset.light = env.light;
    scene.dataset.season = env.season;
    scene.classList.toggle("fj-still", prefs.still);
    view.setAttribute("aria-label", description[env.season]);
    season.show(prefs, env);
    light.show(prefs, env);
    const { occasion, anniversary } = celebrations(app.store.p, now, app.catalog);
    const key = [occasion, anniversary].join();
    if (festival === key) return;
    festival = key;
    overlays.replaceChildren(...[occasion, anniversary && "anniversary"].filter(Boolean).map(id =>
      h("img", { alt: "", src: images + "occasions.svg#" + id })));
    const years = anniversary === 1 ? say("One year with Kuvert!", "Ett år med Kuvert!") : say(anniversary + " years with Kuvert!", anniversary + " år med Kuvert!");
    greeting.replaceChildren(...(occasion ? [h("span", { lang: "sv", text: greetings[occasion] })] : []),
      ...(anniversary ? [h("span", { text: years })] : []));
    greeting.hidden = !occasion && !anniversary;
  }
  function posters(first, second) {
    if (pair && pair[0] === first && pair[1] === second) return;
    pair = [first, second];
    panels.replaceChildren(frame(first, 0), frame(second, 127));
  }
  return { toolbar, scene, greeting, update, posters, reset: () => enlarge(false), enlarged: () => doors.hidden };
}
