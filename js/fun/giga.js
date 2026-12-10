// GIGA: the other hidden mode, switched on from the small "for the unbothered." link in About. The same app
// and the same progress, in black and white (css/giga.css), with fewer words and three rules of its own:
// no drawing again and no setting aside, no intermissions, whole stars only. Leaving takes one tap.
import { $, h, s } from "../ui/dom.js";
import { KEYS } from "../compat/keys.js";

export function enterGiga(storage) {
  try {
    storage.setItem(KEYS.mode, "giga");
    sessionStorage.setItem(KEYS.clearance, "giga");
  } catch {}
  location.reload();
}

/** The tally's rank, in place of Kuvert's cheer: [the rank, what it takes]. */
export function rank(n, total) {
  if (!total) return null;
  const p = n / total;
  if (!n) return ["Average fan", "Nothing watched yet"];
  if (n === total) return ["Final form", "Every film watched"];
  if (p < 0.1) return ["Enjoyer", "Under a tenth watched"];
  if (p < 0.25) return ["Chad", "Under a quarter watched"];
  if (p < 0.5) return ["Gigachad", "Under half watched"];
  if (p < 0.75) return ["Terachad", "Past halfway"];
  return ["Nearly final form", "Past three quarters"];
}

// What the app says as it goes, said shorter.
const REWRITES = [
  [/ marked watched\./, " watched. As expected."],
  [/ marked as seen before\..*$/, " already seen. Naturally."],
  [/^The rematch is called off\.$/, "Rematch withdrawn."],
];
// The buttons whose words the app sets as the evening moves on (js/views/acts.js).
const SAYS = { "Lights down": "Lights.", "Back to the dark": "Back in." };
const REFUSALS = ["A giga does not reroll.", "The envelope has spoken.", "Watch it."];
const VERDICTS = ["Mid.", "Fine.", "Solid.", "Based.", "Absolute cinema."];

export function installGiga(app) {
  const { storage, store } = app;
  const refused = {
    get n() {
      try {
        return Number(storage.getItem(KEYS.giga("refused"))) || 0;
      } catch {
        return 0;
      }
    },
    add() {
      try {
        storage.setItem(KEYS.giga("refused"), String(this.n + 1));
      } catch {}
    },
  };
  const say = (sel, text) => document.querySelectorAll(sel).forEach((el) => (el.textContent = text));

  // The frame of the app, in its words.
  // (Its name and the line under it are set with the list's: js/main.js.)
  document.title = "GIGA — No rerolls";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#000000");
  document.querySelector(".edition").replaceChildren(h("strong", { text: "GIGA" }), "No rerolls");
  $("seal").title = "Unbroken";
  say(".stamp-sedd", "Done");
  say(".t-brand", "Giga · Admit one");
  say(".nixie-label", "Year");
  say("#toStation b", "Station");
  say("#rematchLink b", "Rematch");
  say("#actNow span", "Now");
  say("#actAfter span", "After");
  say("#actNot span", "Never");
  say(".t-act-hint", "Then your verdict.");
  say("#markBtn", "Watched.");
  say("#seenBefore", "Already seen it.");
  $("againBtn").replaceChildren($("againBtn").querySelector("svg"), "Reroll");
  say("#lightsBreakLabel", "No intermission.");
  say("#welcomeTitle", "Draw. Watch. Repeat.");
  say("#welcome > p:not(.welcome-links, .fine)", "No rerolls. No intermissions. No half stars.");
  say("#wpDone", "Next.");
  $("sleepyNote").replaceChildren("One more.");
  $("braveLink").hidden = $("galaLink").hidden = true;
  $("gigaLeave").hidden = false;
  $("gigaLeave").addEventListener("click", () => {
    try {
      storage.removeItem(KEYS.mode);
    } catch {}
    location.reload();
  });

  // The horse: the same horse, with a jaw and a brow.
  for (const horse of document.querySelectorAll("svg.dala"))
    horse.append(s("g", { class: "h-giga" }, s("path", { d: "M9.6 30.6 L15.2 26.4 L23.4 28.4" }), s("path", { d: "M15.2 14.2 L22.4 15.6" })));
  $("hast").title = "Unbothered";

  // Shorter toasts.
  const show = app.toast.show.bind(app.toast);
  app.toast.show = (msg, ...rest) => show(REWRITES.reduce((m, [re, to]) => m.replace(re, to), msg), ...rest);

  // No drawing again, no setting aside: the film on the ticket is the film. Each asking is counted.
  app.gigaRefuse = () => {
    app.toast.show(REFUSALS[refused.n % REFUSALS.length]);
    refused.add();
    return true;
  };
  // One word for the stars.
  app.gigaWord = (r) => (r ? [VERDICTS[Math.min(5, Math.ceil(r)) - 1], ""] : null);
  // The draw lands with one deep hit.
  const play = app.play;
  app.play = (name, ...rest) => play(name === "tear" ? "giga" : name, ...rest);

  // After every render: the words the app has just set again.
  app.gigaRender = () => {
    for (const id of ["lightsDown", "dockGo"]) {
      const el = $(id),
        to = SAYS[el.textContent.trim()];
      if (to) el.textContent = to;
    }
    if ($("dockGo").textContent.trim() === "Mark as watched") $("dockGo").textContent = "Watched.";
  };

  // In Stats: what has been endured.
  app.gigaStats = () => {
    const p = store.p,
      longest = app.catalog.films.filter((f) => p.seen.has(f.id) && p.runtimes[f.id]).sort((a, b) => p.runtimes[b.id] - p.runtimes[a.id])[0],
      weeks = app.streak?.() || 0;
    $("sgRecord").hidden = false;
    $("sgRecord").replaceChildren(
      h("span", {}, "Longest film endured: ", h("b", { text: longest ? longest.t + " (" + p.runtimes[longest.id] + " min)" : "none yet" })),
      h("span", {}, "Weeks without flinching: ", h("b", { text: String(weeks) })),
      h("span", {}, "Rerolls refused: ", h("b", { text: String(refused.n) })),
    );
  };

  // Straight after "for the unbothered.": one word.
  try {
    if (sessionStorage.getItem(KEYS.clearance) === "giga") {
      sessionStorage.removeItem(KEYS.clearance);
      const screen = h("div", { class: "giga-yes", attrs: { role: "status" } }, h("b", { text: "Yes." }));
      document.body.append(screen);
      setTimeout(() => screen.remove(), 1700);
    }
  } catch {}
}
