// The line map's page (js/state/linemap.js works out the map): the list as a transit map. Decades are
// lines and films their stations; a director with three films or more has a line across them. A station
// fills in once its film is watched. A station tapped on the map shows its card; under the map is the
// timetable: every line, and the stations of the one picked, each of which opens its film. (The map is a
// picture: everything it does, the timetable does too, from the keyboard.) A page of Stats, fetched when
// first opened.
import { $, h, s, keepFocus, reduceMotion } from "../ui/dom.js";
import { t, plural } from "../i18n/index.js";
import { metadataFor } from "../state/facts.js";
import { starText } from "../state/stats.js";
import { lineMap, travelled } from "../state/linemap.js";

const short = (title) => (title.length > 19 ? title.slice(0, 18).trimEnd() + "…" : title);

export class LineMapPage {
  constructor(app) {
    this.app = app;
    this.map = null;
    this.nodes = null; // the map's own elements, by station and by line
    this.line = null; // the line picked: a decade's key or a director's
    this.station = null; // the station picked
    $("mapArt").addEventListener("click", (e) => {
      const id = e.target.closest?.("[data-film]")?.dataset.film;
      if (id) this.pick(id);
    });
    $("mapCardOpen").addEventListener("click", () => this.station && app.stage.openFilm(this.station));
    $("mapCardClose").addEventListener("click", () => {
      this.station = null;
      this.render();
    });
  }
  /** A station is picked: its card comes up, and its decade's line with it unless a line through it is picked already. */
  pick(id) {
    const st = this.map.stations.find((x) => x.id === id);
    if (!st) return;
    this.station = id;
    if (!this.lineOf(this.line)?.stations.includes(id)) this.line = st.decade;
    this.render();
    // The card comes up at the foot of the screen: a station that would be under it moves up into view.
    const dot = this.nodes.stations.get(id).getBoundingClientRect(),
      card = $("mapCard").getBoundingClientRect();
    if (dot.bottom > card.top - 12 && dot.top < card.bottom) window.scrollBy({ top: dot.bottom - card.top + 44, behavior: reduceMotion() ? "instant" : "smooth" });
  }
  lineOf(key) {
    return key == null || !this.map ? null : this.map.decades.find((d) => d.key === key) || this.map.directors.find((d) => d.key === key) || null;
  }
  /** A line by name: "the 1940s", or the director's own. */
  nameOf(line) {
    return line.name || t("{decade}s", { decade: line.key });
  }
  /** How many stations go on a row: as many as the frame holds, and never so few that the map is all turns. */
  fit() {
    return Math.max(24, Math.min(28, Math.floor((($("mapArt").clientWidth || 1000) - 182) / 34) + 1));
  }
  /** The map itself, drawn once: what changes afterwards is how its stations and lines are marked. */
  draw() {
    const map = (this.map = lineMap(this.app.catalog, (id) => metadataFor(id)?.director, { perRow: this.fit() })),
      inkOf = new Map(map.decades.map((d) => [d.key, d.ink])),
      nodes = (this.nodes = { stations: new Map(), lines: new Map(), names: new Map() });
    const inked = (node, ink) => (node.style.setProperty("--ink", ink), node);
    const svg = s(
      "svg",
      { viewBox: "0 0 " + map.w + " " + map.h, width: map.w, height: map.h, role: "img" },
      // The directors' lines run under the decades', lightly, until one is picked.
      ...map.directors.map((line) => nodes.lines.set(line.key, inked(s("path", { class: "map-director", d: line.d }), line.ink)).get(line.key)),
      ...map.decades.map((line) => nodes.lines.set(line.key, inked(s("path", { class: "map-decade", d: line.d }), line.ink)).get(line.key)),
      ...map.decades.map((line) => nodes.names.set(line.key, inked(s("text", { class: "map-name", x: line.at[0], y: line.at[1], "text-anchor": "end" }, this.nameOf(line)), line.ink)).get(line.key)),
      ...map.stations.map((st) => {
        const node = inked(
          s(
            "g",
            { class: "map-station", "data-film": st.id },
            s("circle", { class: "map-hit", cx: st.x, cy: st.y, r: 15 }),
            s("circle", { class: "map-ring", cx: st.x, cy: st.y, r: 11.5 }),
            s("circle", { class: "map-dot", cx: st.x, cy: st.y, r: st.lines.length ? 7 : 5.5 }),
            s("text", { class: "map-label", x: st.x + 6, y: st.y - 11, transform: "rotate(-42 " + (st.x + 6) + " " + (st.y - 11) + ")" }, short(st.t)),
          ),
          inkOf.get(st.decade),
        );
        nodes.stations.set(st.id, node);
        return node;
      }),
    );
    nodes.svg = svg;
    $("mapArt").replaceChildren(svg);
  }
  render() {
    keepFocus(() => this.paint());
  }
  paint() {
    const { store, catalog, stage } = this.app,
      seen = store.p.seen,
      current = store.p.current;
    // (Drawn again if the window has since become wider or narrower by a station or more.)
    if (!this.map || this.map.perRow !== this.fit()) this.draw();
    const { map, nodes } = this,
      picked = this.lineOf(this.line),
      onLine = picked ? new Set(picked.stations) : null,
      visited = map.stations.filter((st) => seen.has(st.id)).length;
    // How the map is marked: watched stations filled, tonight's ringed, the picked line lit and the rest dimmed.
    nodes.svg.setAttribute("aria-label", t("The line map: {seen} of {total} stations visited. The timetable under it lists every line and station.", { seen: visited, total: map.stations.length }));
    for (const st of map.stations)
      nodes.stations.get(st.id).setAttribute("class", "map-station" + (st.lines.length ? " change" : "") + (seen.has(st.id) ? " seen" : "") + (st.id === current ? " tonight" : "") + (st.id === this.station ? " picked" : "") + (!onLine ? "" : onLine.has(st.id) ? " on" : " off"));
    for (const line of [...map.decades, ...map.directors]) {
      const state = !picked ? "" : line === picked ? " on" : " off";
      nodes.lines.get(line.key).setAttribute("class", (line.name ? "map-director" : "map-decade") + state);
      nodes.names.get(line.key)?.setAttribute("class", "map-name" + state);
    }
    // In numbers.
    const lines = [...map.decades, ...map.directors],
      done = lines.filter((line) => travelled(line, seen).done).length;
    $("mapSummary").textContent = t("{visited} of {total} stations visited", { visited, total: map.stations.length }) + (done ? " · " + t("{lines} travelled end to end", { lines: plural(done, "line") }) : "");

    // The card of the station picked.
    const st = this.station && map.stations.find((x) => x.id === this.station),
      note = (id) => (seen.has(id) ? (store.p.reviews[id]?.rating ? starText(store.p.reviews[id].rating) : t("watched")) : id === current ? t("tonight's ticket") : "");
    $("mapCard").hidden = !st;
    if (st) {
      $("mapCardTitle").textContent = catalog.byId.get(st.id).t;
      $("mapCardNote").textContent = [st.year, note(st.id)].filter(Boolean).join(" · ");
      $("mapCardOpen").textContent = seen.has(st.id) ? t("Open its stub") : t("Open its ticket");
      $("mapCardLines").replaceChildren(
        ...[st.decade, ...st.lines].map((key) => {
          const line = this.lineOf(key);
          return h(
            "button",
            {
              class: "map-line",
              type: "button",
              dataset: { key: "map-card-line-" + key },
              style: { "--ink": line.ink },
              attrs: { "aria-pressed": String(this.line === key) },
              on: {
                click: () => {
                  this.line = key;
                  this.render();
                },
              },
            },
            h("i", { attrs: { "aria-hidden": "true" } }),
            h("span", { text: this.nameOf(line) }),
          );
        }),
      );
    }

    // The timetable: every line, and how far along it you are.
    const chip = (line) => {
      const far = travelled(line, seen);
      return h(
        "button",
        {
          class: "map-line" + (far.done ? " done" : ""),
          type: "button",
          dataset: { key: "map-line-" + line.key },
          style: { "--ink": line.ink },
          attrs: { "aria-pressed": String(this.line === line.key) },
          on: {
            click: () => {
              this.line = this.line === line.key ? null : line.key;
              this.station = null;
              this.render();
            },
          },
        },
        h("i", { attrs: { "aria-hidden": "true" } }),
        h("span", { text: this.nameOf(line) }),
        h("small", { text: t("{seen} of {total}", far) }),
      );
    };
    $("mapDecades").replaceChildren(...map.decades.map(chip));
    $("mapDirectors").replaceChildren(...map.directors.map(chip));
    $("mapDirectorsBlock").hidden = !map.directors.length;
    // The stations of the line picked, each one a way to its film.
    $("mapStops").hidden = !picked;
    if (picked) {
      const far = travelled(picked, seen);
      $("mapStopsTitle").textContent = picked.name ? t("The {name} line", { name: picked.name }) : t("The {decade}s line", { decade: picked.key });
      $("mapStopsNote").textContent = far.done ? t("Travelled end to end: {total} stations.", far) : t("{seen} of {total} stations visited.", far);
      $("mapStopsList").replaceChildren(
        ...picked.stations.map((id) => {
          const f = catalog.byId.get(id),
            said = note(id);
          return h(
            "li",
            { class: (seen.has(id) ? "seen" : "") + (id === this.station ? " picked" : "") },
            h("button", { class: "link", type: "button", text: f.t, dataset: { key: "map-stop-" + id }, on: { click: () => stage.openFilm(id) } }),
            h("span", { class: "fine", text: " " + f.y + (said ? " · " + said : "") }),
          );
        }),
      );
    }
  }
}
