// One paper ballot for a complete ceremony, a pair of rivals, or a past verdict.
// Film titles and prints come from the current catalogue, including imported lists.
import { h, icon, mark } from "../ui/dom.js";
import { swedish, t, plural, ordinal } from "../i18n/index.js";
import { illustratedFilm } from "../print/illustrated.js";

const say = (en, sv) => swedish ? sv : en;
const label = (text) => h("span", { text });

export function heading(year, state, duel) {
  if (state === "decided") {
    if (!year.pick) return say("You voted against the winner.", "Du röstade mot vinnaren.");
    return year.agreed ? say("You and the Academy agree.", "Du och Akademien är överens.")
      : say("You picked a different winner.", "Du valde en annan vinnare.");
  }
  if (state === "watch") return duel
    ? say("Watch both films to cast your vote.", "Se båda filmerna för att rösta.")
    : say("Watch the films in this ballot to vote.", "Se filmerna på röstsedeln för att rösta.");
  return duel ? say("The winner and a rival. Who gets your vote?", "Vinnaren och en utmanare. Vem får din röst?")
    : say("Which film deserved the prize?", "Vilken film förtjänade priset?");
}

function filmCard(film, year, state, duel, seen, picked, choose) {
  const actual = film === year.winner, yours = state === "decided" && film === year.pick;
  const credit = yours ? year.agreed ? t("Yours, as on the night") : say("Your choice", "Ditt val")
    : actual ? say("Award winner", "Vinnare")
    : duel ? say("Challenger", "Utmanare") : say("Nominee", "Nominerad");
  const print = h("span", { class: "ak-print" }, illustratedFilm(film),
    yours && h("img", { class: "ak-seal", alt: "", src: "assets/academy/seal.svg", width: 90, height: 90 }));
  const caption = h("span", { class: "ak-caption" },
    h("span", { class: "ak-credit" }, actual && mark("crowns", "ak-crowns", "0 0 24 20"), credit),
    h("strong", { text: film.t }),
    film.orig && h("small", { lang: "en", text: film.orig }));
  if (state === "vote") {
    return h("button", {
      type: "button", class: "ak-film", dataset: { key: "academy-" + year.c + "-" + film.id },
      attrs: { "aria-pressed": String(picked === film.id) }, on: { click: () => choose(film) },
    }, print, caption, h("span", { class: "ak-mark" }, icon("check")));
  }
  const watched = seen.has(film.id);
  return h("div", { class: "ak-film" }, print, caption, state === "watch" &&
    h("small", { class: "ak-watch" }, watched && icon("check"), watched ? say("Watched", "Sedd") : say("To watch", "Att se")));
}

export function ballot({ year, state, duel, seen, picked, ceremonyName, nextYear, actions }) {
  const { c, winner } = year;
  const decided = state === "decided", watch = state === "watch";
  const films = duel ? [winner, duel.rival] : !decided ? year.films
    : year.pick && !year.agreed ? [winner, year.pick] : [winner];
  const selected = films.find(f => f.id === picked);
  const next = duel ? duel.next : films.find(f => !seen.has(f.id));
  const title = decided ? say("Your winner", "Din vinnare") : duel ? say("Head to head", "Film mot film")
    : watch ? say("Still to watch", "Kvar att se") : say("Your ballot", "Din röstsedel");
  const cards = films.map(f => filmCard(f, year, state, duel, seen, picked, actions.choose));
  if (duel) cards.splice(1, 0, h("span", { class: "ak-vs", text: say("VS", "MOT"), attrs: { "aria-hidden": "true" } }));
  const strip = h("div", { class: "ak-films", dataset: { count: String(films.length) },
    attrs: { role: "group", "aria-label": t("The films of {year}", { year: year.year }) } }, cards);
  const choice = h("div", { class: "ak-choice", attrs: { role: "status" } });
  const buttons = h("div", { class: "ak-actions" });
  function action(name, text, run, main = false, symbol = null) {
    const key = "academy-" + name + "-" + c;
    const el = h("button", { type: "button", class: main ? "ak-primary" : "ak-link", dataset: { key }, on: { click: run } },
      symbol && icon(symbol), text);
    buttons.append(el);
    return el;
  }
  if (duel) action("stop", t("Call it off"), actions.stop);
  if (watch) {
    choice.append(t("{seen} of {films} seen", {
      seen: films.filter(f => seen.has(f.id)).length, films: plural(films.length, "film"),
    }));
    if (next) action("open", t("Open {title}", { title: next.t }), () => actions.open(next), true, "film");
  } else if (decided) {
    choice.append(icon("check"), year.pick
      ? h("span", {}, say("Vote sealed for ", "Rösten lagd på "), h("strong", { text: year.pick.t }))
      : label(t("Not {title}", { title: winner.t })));
    action("change", say("Change vote", "Ändra röst"), actions.change)
      .setAttribute("aria-label", say("Change vote for ", "Ändra röst för ") + year.year);
    if (nextYear) action("next", say("Next year", "Nästa år"), actions.next, true, "chevron");
  } else {
    if (year.state === "decided") {
      action("clear", t("Clear my vote"), actions.clear);
      action("leave", say("Cancel", "Avbryt"), actions.cancel);
    }
    choice.append(selected ? h("span", {}, say("Your pick", "Ditt val") + " · ", h("strong", { text: selected.t }))
      : label(say("Choose one film", "Välj en film")));
    const seal = action("seal", say("Seal my vote", "Lägg min röst"), () => actions.seal(selected), true, "mail");
    seal.id = "ak-seal";
    seal.disabled = !selected || selected === year.pick;
  }

  return h("div", { class: "ak-sheet" },
    h("div", { class: "ak-head" },
      h("div", {}, h("span", { class: "ak-id", text: t("the {ord} {ceremony}", { ord: ordinal(c), ceremony: ceremonyName }) }),
        h("h2", { id: "ak-question", text: decided && !year.pick ? say("Your verdict", "Ditt omdöme") : title })),
      h("div", { class: "ak-edition" }, label(say("Film year", "Filmår")), h("strong", { text: String(year.year) }))),
    strip, h("div", { class: "ak-foot" }, choice, buttons));
}
