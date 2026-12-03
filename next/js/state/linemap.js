// The line map: the list drawn as a transit map. Every decade is a line, every film a station on it, in
// the order the films were made; a director with three films or more on the list has a line of their own,
// running from film to film across the decades. This works out where everything stands; js/views/linemap.js
// draws it.

/** Colours for the decades' lines, told apart on the dark of the page, oldest first (they come round again after eleven). */
export const DECADE_INKS = ["#d9d2c2", "#e3c36e", "#e58a6f", "#7fb7e6", "#9fd0a8", "#c9a0ea", "#f0a55a", "#6fd0c9", "#ea93b4", "#b9c76b", "#93a9f2"];
const n1 = (v) => Math.round(v * 10) / 10;

/**
 * @param {{ films: { id: string, t: string, y: number }[] }} catalog
 * @param {(id: string) => string|null|undefined} directorOf  who directed a film: a name, or several with commas between
 * @param {{ perRow?: number, dx?: number, dy?: number, least?: number }} [o]
 *   perRow: stations to a row (a longer decade turns round and goes on underneath); dx, dy: the distance
 *   between stations and between rows; least: how many films make a director a line
 * @returns {{ w: number, h: number, perRow: number, stations: object[], decades: object[], directors: object[] }}
 *   stations:  { id, t, year, x, y, decade, lines: [the keys of the directors' lines through it] }
 *   decades:   { key (1940), ink, d, stations: [ids], at: [x, y] (where its name stands) }
 *   directors: { key ("d0"), name, ink, d, stations: [ids] }, the longest line first
 */
export function lineMap(catalog, directorOf, { perRow = 24, dx = 34, dy = 104, least = 3 } = {}) {
  const left = 86,
    top = 92,
    byDecade = new Map();
  for (const f of [...catalog.films].sort((a, b) => a.y - b.y || a.t.localeCompare(b.t))) {
    const key = Math.floor(f.y / 10) * 10;
    byDecade.set(key, [...(byDecade.get(key) || []), f]);
  }
  const stations = [],
    decades = [];
  let row = 0;
  [...byDecade.keys()].sort((a, b) => a - b).forEach((key, n) => {
    const films = byDecade.get(key),
      y0 = top + row * dy,
      ink = DECADE_INKS[n % DECADE_INKS.length];
    let d = "";
    films.forEach((f, i) => {
      const turn = Math.floor(i / perRow), // which of the decade's rows
        j = i % perRow,
        // Rows run out and back in turn, so the line turns round at the end of each and goes on underneath.
        back = turn % 2 === 1,
        x = left + (back ? perRow - 1 - j : j) * dx,
        y = y0 + turn * dy;
      stations.push({ id: f.id, t: f.t, year: f.y, x, y, decade: key, lines: [] });
      if (!i) d = "M" + x + " " + y;
      else if (j === 0) d += "A" + dy / 2 + " " + dy / 2 + " 0 0 " + (back ? 1 : 0) + " " + x + " " + y;
      else d += "L" + x + " " + y;
    });
    decades.push({ key, ink, d, stations: films.map((f) => f.id), at: [left - 22, y0 + 5] });
    row += Math.ceil(films.length / perRow);
  });

  // The directors' lines: each film to the director's next, down the map.
  const byDirector = new Map();
  // (A film two people directed is a station on both their lines.)
  for (const s of stations) for (const who of String(directorOf(s.id) || "").split(/,\s+/).filter(Boolean)) byDirector.set(who, [...(byDirector.get(who) || []), s]);
  const directors = [...byDirector]
    .filter(([, list]) => list.length >= least)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([name, list], i) => {
      let d = "M" + list[0].x + " " + list[0].y;
      for (let k = 1; k < list.length; k++) {
        const a = list[k - 1],
          b = list[k];
        // Along a row the line dips under the stations between; from row to row it leaves and arrives upright.
        if (a.y === b.y) d += "Q" + n1((a.x + b.x) / 2) + " " + n1(a.y + Math.min(34, 10 + Math.abs(b.x - a.x) * 0.16)) + " " + b.x + " " + b.y;
        else d += "C" + a.x + " " + n1(a.y + (b.y - a.y) * 0.55) + " " + b.x + " " + n1(b.y - (b.y - a.y) * 0.55) + " " + b.x + " " + b.y;
      }
      for (const s of list) s.lines.push("d" + i);
      return { key: "d" + i, name, ink: "hsl(" + Math.round((i * 137.5 + 20) % 360) + " 72% 70%)", d, stations: list.map((s) => s.id) };
    });
  // Room on the right for the last station's name, which leans out over the end of its row.
  return { w: left + (perRow - 1) * dx + 96, h: top + Math.max(0, row - 1) * dy + 46, perRow, stations, decades, directors };
}

/** How far along a line you are: { seen, total, done }. */
export const travelled = (line, seen) => {
  const n = line.stations.filter((id) => seen.has(id)).length;
  return { seen: n, total: line.stations.length, done: n === line.stations.length };
};
