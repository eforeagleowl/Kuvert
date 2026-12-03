// Envelopes by post, on the Envelopes page (js/journeys/post.js is the link that carries one): an envelope
// filled with up to five films for a friend, and an envelope from a friend taken in. One that is taken in
// becomes an envelope of its own here, and Kuvert draws from it one film at a time, like any other.
// Fetched with the Envelopes page, or when a link with an envelope in it is opened.
import { $, h, icon, copyText } from "../ui/dom.js";
import { t } from "../i18n/index.js";
import { localFilm } from "../i18n/titles.js";
import { rankedFilms } from "../state/stats.js";
import { todayISO } from "../state/dates.js";
import { readCustomLists } from "../data/lists.js";
import { listRecords, watchedAcross } from "../state/shared.js";
import { qrLater } from "../journeys/qr-later.js";
import { postURL, decodePost, postListId, cameByPost, POST_FILMS, POST_FROM, POST_NOTE } from "../journeys/post.js";

/** Where the sender's name is kept between envelopes, on this device. */
const FROM_KEY = "kuvert:post:from";
const button = (text, run, cls = "btn") => h("button", { type: "button", class: cls, text, on: { click: run } });
const named = (f) => localFilm(f).t + " (" + f.y + ")";

export class Post {
  constructor(app, journeys) {
    this.app = app;
    this.journeys = journeys; // the Envelopes page: its dialog, and how a list is started
    $("postCompose").addEventListener("click", () => this.compose());
  }
  /** The envelopes that have come by post, on the Envelopes page. */
  render() {
    const { storage, list, store } = this.app;
    let lists = [];
    try {
      lists = storage ? Object.values(readCustomLists(storage)).filter((def) => cameByPost(def?.id) && Array.isArray(def.films)) : [];
    } catch {}
    $("postReceivedBlock").hidden = !lists.length;
    if (!lists.length) return;
    const records = listRecords(storage, { id: list.id, p: store.p });
    $("postReceived").replaceChildren(
      ...lists.map((def) => {
        const seen = watchedAcross(records, def.id),
          watched = def.films.filter((f) => seen.has(f.id)).length,
          here = list.id === def.id;
        return h(
          "li",
          { class: "post-card" + (here ? " here" : ""), dataset: { list: def.id } },
          icon("mail"),
          h("div", { class: "post-card-words" }, h("strong", { text: def.name }), h("q", { text: def.subtitle }), h("span", { class: "fine", text: t("{n} films · {seen} watched", { n: def.films.length, seen: watched }) })),
          here ? button(t("Back to Kuvert"), () => this.journeys.home(), "btn btn-sm") : button(watched ? t("Continue this envelope") : t("Open this envelope"), () => this.journeys.start(def), "btn btn-primary btn-sm"),
        );
      }),
    );
  }

  // ---------------------------------------------------------------- sending
  /** An envelope to fill: who it is from, a line to go with it, and up to five films of the list that is open. */
  compose() {
    const { catalog, store, storage, toast } = this.app;
    let chosen = [],
      remembered = "";
    try {
      remembered = storage?.getItem(FROM_KEY) || "";
    } catch {}
    const from = h("input", { type: "text", id: "postFrom", maxLength: POST_FROM, value: remembered.slice(0, POST_FROM), attrs: { autocomplete: "nickname" } }),
      note = h("textarea", { id: "postNote", maxLength: POST_NOTE, rows: 2 }),
      search = h("input", { type: "search", id: "postSearch", attrs: { autocomplete: "off", placeholder: t("A title, or part of one") } }),
      results = h("ul", { class: "post-results", id: "postResults" }),
      picked = h("ol", { class: "post-picked", id: "postPicked" }),
      count = h("p", { class: "fine", id: "postCount", attrs: { role: "status" } }),
      output = h("div", { class: "invite-output", id: "postOutput" }),
      best = rankedFilms(store.p, catalog).slice(0, POST_FILMS);
    const paint = () => {
      const full = chosen.length >= POST_FILMS,
        query = search.value.trim(),
        found = query && !full ? catalog.films.filter((f) => !chosen.includes(f) && catalog.matchesTitle(f, query)).slice(0, 6) : [];
      picked.replaceChildren(...chosen.map((f) => h("li", {}, h("span", { text: named(f) }), h("button", { class: "link", type: "button", text: t("Take out"), attrs: { "aria-label": t("Take out: {title}", { title: f.t }) }, on: { click: () => take(f) } }))));
      results.replaceChildren(...found.map((f) => h("li", {}, h("button", { class: "post-add", type: "button", attrs: { "aria-label": t("Put {title} in the envelope", { title: named(f) }) }, on: { click: () => put(f) } }, icon("plus"), h("span", { text: named(f) })))));
      search.disabled = full;
      count.textContent = full ? t("The envelope is full: five films.") : query && !found.length ? t("No film on this list is called that.") : chosen.length ? t("{n} of {max} in the envelope.", { n: chosen.length, max: POST_FILMS }) : t("Nothing in the envelope yet.");
      // What is in the envelope has changed: a link made before is no longer this envelope's.
      output.replaceChildren();
    };
    const put = (f) => {
      if (chosen.length >= POST_FILMS || chosen.includes(f)) return;
      chosen.push(f);
      search.value = "";
      paint();
      (chosen.length >= POST_FILMS ? sealIt : search).focus();
    };
    const take = (f) => {
      chosen = chosen.filter((x) => x !== f);
      paint();
      search.focus();
    };
    search.addEventListener("input", paint);
    for (const field of [from, note]) field.addEventListener("input", () => output.replaceChildren());
    const seal = () => {
      try {
        if (!chosen.length) {
          search.focus();
          throw Error("Put at least one film in the envelope.");
        }
        // The original titles travel: the friend's Kuvert shows them in the friend's own language.
        const url = postURL(location.href, { v: 1, from: from.value, note: note.value, films: chosen.map((f) => ({ id: f.id, t: f.orig ?? f.t, y: f.y })), sent: todayISO() });
        try {
          storage?.setItem(FROM_KEY, from.value.trim());
        } catch {}
        const field = h("textarea", { readOnly: true, value: url, rows: 3, attrs: { "aria-label": t("The envelope's link") } });
        // Copied where the browser lets a page copy; where it doesn't, the link is selected, ready to be copied by hand.
        const copy = async () => {
          if (await copyText(url)) return toast.show(t("The envelope's link is copied."));
          field.focus();
          field.select();
          toast.show(t("The link is selected: copy it from here."));
        };
        output.replaceChildren(
          qrLater(url, t("Scan to take the envelope in")),
          field,
          h(
            "div",
            { class: "row" },
            button(t("Copy link"), copy),
            button(t("Send it"), async () => {
              try {
                if (navigator.share) await navigator.share({ title: "Kuvert", url });
                else await copy();
              } catch (e) {
                if (e.name !== "AbortError") toast.show(t("Could not send the envelope."));
              }
            }),
          ),
          h("p", { class: "fine", text: t("The link is the envelope: it holds the films, your name and your line, and nothing else of yours. It is sealed, not encrypted: anyone who has the link can open it.") }),
        );
        this.app.play("seal");
        field.focus();
        field.select();
      } catch (e) {
        toast.show(t(e.message));
      }
    };
    const sealIt = button(t("Seal the envelope"), seal, "btn btn-primary");
    this.journeys.open(
      t("An envelope by post"),
      h("p", { text: t("Pick up to five films for a friend. They get a sealed envelope of their own, and Kuvert draws from it one film at a time.") }),
      h("label", { class: "field" }, h("span", { text: t("From (your name, as your friend knows you)") }), from),
      h("label", { class: "field" }, h("span", { text: t("A line to go with it (optional)") }), note),
      h("label", { class: "field" }, h("span", { text: t("Find a film on this list") }), search),
      results,
      best.length
        ? h(
            "p",
            { class: "post-quick" },
            button(
              best.length === 1 ? t("Put in your best film") : t("Put in your {n} best", { n: best.length }),
              () => {
                chosen = [...best];
                search.value = "";
                paint();
                sealIt.focus();
              },
              "link",
            ),
          )
        : null,
      picked,
      count,
      h("div", { class: "row" }, sealIt),
      output,
    );
    paint();
    (from.value ? search : from).focus();
  }

  // ---------------------------------------------------------------- receiving
  /** A link with an envelope in it was opened: the envelope, sealed, and whether to take it in. */
  receive(code) {
    // Out of the address bar first, whatever it turns out to be; nothing is changed by its arriving.
    history.replaceState({ page: "tonight" }, "", "#tonight");
    let post;
    try {
      post = decodePost(code);
    } catch (e) {
      return this.app.toast.show(t(e.message));
    }
    const { storage } = this.app,
      n = post.films.length;
    let have = false;
    try {
      have = !!(storage && readCustomLists(storage)[postListId(post)]);
    } catch {}
    this.journeys.open(
      t("An envelope has come by post"),
      h("div", { class: "sealed-invite", attrs: { "aria-hidden": "true" } }, icon("mail")),
      h("p", { class: "post-from", text: post.from ? t("From {from}", { from: post.from }) : t("From a friend") }),
      post.note ? h("blockquote", { text: post.note }) : null,
      h("p", { text: (n === 1 ? t("One film, sealed.") : t("{n} films, sealed.", { n })) + " " + t("Kuvert draws from it one film at a time, when you are ready for the next.") }),
      h("p", { class: "fine", text: have ? t("You have taken this envelope in before: it is among your envelopes, as you left it.") : t("It becomes an envelope of its own here, beside your other lists. Nothing of yours is changed, and nothing is sent back.") }),
      h("div", { class: "row" }, button(have ? t("Open this envelope") : t("Take it in"), () => this.take(post), "btn btn-primary"), button(t("Not now"), () => this.journeys.dialog.close())),
    );
  }
  /** The envelope becomes a list of its own (the same envelope, the same list), and Kuvert opens on it. */
  take(post) {
    const name = post.from ? t("By post from {from}", { from: post.from }) : t("An envelope by post");
    this.journeys.start({ id: postListId(post), name: name.slice(0, 40), subtitle: post.note || t("An envelope by post"), palette: "kuvert", films: post.films });
  }
}
