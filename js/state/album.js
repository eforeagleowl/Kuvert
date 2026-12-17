import { byYear, decadeOf } from "./catalog.js";

// Every film keeps its place, including those set aside or already seen. Each decade starts
// on the left, with a summary opposite its last page when it has an odd number of pages.
export function albumPages(catalog) {
  const decades = new Map();
  for (const film of [...catalog.films].sort(byYear)) {
    const decade = decadeOf(film);
    if (!decades.has(decade)) decades.set(decade, []);
    decades.get(decade).push(film);
  }
  const pages = [];
  for (const [decade, films] of decades) {
    for (let i = 0; i < films.length; i += 6) pages.push({ decade, films: films.slice(i, i + 6) });
    if (pages.length % 2) pages.push({ decade, summary: true, films: [] });
  }
  return pages;
}

const milestones = [
  { name: "Premiär", target: 1, art: "cinema-1" },
  { name: "Första samlingen", target: 10, art: "cinema-10" },
  { name: "Filmälskare", target: 25, art: "cinema-25" },
  { name: "Biografen", target: 50, art: "cinema-50" },
  { name: "Hundra filmer", target: 100, art: "covermark" },
];

// The last stamp belongs to the whole list, even when it lands on a regular milestone.
export function albumMilestones(catalog, p) {
  const total = catalog.films.length;
  if (!total) return [];
  const watched = catalog.films.filter((f) => p.seen.has(f.id)).length;
  const stamps = milestones.filter(({ target }) => target < total);
  stamps.push({ name: "Mästersamlingen", target: total, art: "crowns" });
  return stamps.map((stamp) => ({ ...stamp, earned: watched >= stamp.target, remaining: Math.max(0, stamp.target - watched) }));
}
