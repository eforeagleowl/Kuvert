// The foyer, workshop and Stockholm C share the season on this device. Keep the original
// station keys so existing choices follow the visitor into the foyer, even on a new list.
import { KEYS } from "../compat/keys.js";

const automatic = ["auto", "Automatic", "Automatiskt"];
export const seasons = [automatic, ["winter", "Winter", "Vinter"], ["spring", "Spring", "Vår"], ["summer", "Summer", "Sommar"], ["autumn", "Autumn", "Höst"]];
export const lighting = [automatic, ["day", "Day", "Dag"], ["dusk", "Dusk", "Skymning"], ["night", "Night", "Natt"]];
const allowed = (options, value) => options.some(([key]) => key === value);

// A blocked or full store should still let both rooms change for the rest of this visit.
const temporary = new WeakMap();
function read(app, name) {
  const choice = temporary.get(app)?.[name];
  if (choice != null) return choice;
  try { return app.storage?.getItem(KEYS.station(name)); } catch { return null; }
}

export function readEnvironment(app) {
  const season = read(app, "season"), light = read(app, "light");
  return {
    season: allowed(seasons, season) ? season : "auto",
    light: allowed(lighting, light) ? light : "auto",
    still: read(app, "still") === "true",
  };
}

export function setEnvironment(app, name, value) {
  const valid = (name === "season" && allowed(seasons, value)) ||
    (name === "light" && allowed(lighting, value)) ||
    (name === "still" && typeof value === "boolean");
  if (!valid) return;
  const choice = String(value);
  if (app.storage) {
    try {
      app.storage.setItem(KEYS.station(name), choice);
      const pending = temporary.get(app);
      if (pending) delete pending[name];
      return;
    } catch { /* Remember just this choice in memory. */ }
  }
  temporary.set(app, { ...temporary.get(app), [name]: choice });
}

// Stage lighting follows local time. A manually chosen season also sets its daylight hours.
const daylight = { winter: [8, 15], spring: [6, 18], summer: [4, 20], autumn: [7, 17] };
export function resolveEnvironment({ season = "auto", light = "auto" } = {}, date = new Date()) {
  if (season === "auto") season = ["winter", "spring", "summer", "autumn"][Math.floor(((date.getMonth() + 1) % 12) / 3)];
  if (light !== "auto") return { season, light };
  const [morning, evening] = daylight[season], hour = date.getHours();
  const night = hour < morning - 1 || hour >= evening + 3;
  return { season, light: night ? "night" : hour >= morning && hour < evening ? "day" : "dusk" };
}
