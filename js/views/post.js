// Envelopes by post. The sender's desk, the sealed link and the receiver's copy
// all use the same stationery. Nothing is taken in until the recipient accepts.
import { $, h, icon, mark, copyText } from "../ui/dom.js";
import { mailpiece, swatch } from "../ui/envelopes.js";
import { t, plural } from "../i18n/index.js";
import { localFilm } from "../i18n/titles.js";
import { illustratedFilm } from "../print/illustrated.js";
import { rankedFilms } from "../state/stats.js";
import { todayISO } from "../state/dates.js";
import { readCustomLists } from "../data/lists.js";
import { KEYS } from "../compat/keys.js";
import { listRecords, watchedAcross } from "../state/shared.js";
import { qrLater } from "../journeys/qr-later.js";
import { postURL, decodePost, postListId, cameByPost, POST_FILMS, POST_FROM, POST_NOTE } from "../journeys/post.js";

const button = (text, run, cls = "btn") => h("button", { type: "button", class: cls, text, on: { click: run } });
const named = (f) => localFilm(f).t + " (" + f.y + ")";
const field = (label, control, extra) => h("label", { class: "field" }, h("span", {}, label, extra), control);
const crowns = () => mark("crowns", "crowns", "0 0 24 20");
const greeting = (to) => to ? t("For {to}", { to }) : t("For a friend");
const signed = (from) => from ? t("From {from}", { from }) : t("From a friend");

// The three buttons in each row use the very same artwork as the live envelope.
function swatches(stationery, update) {
  function row(key, title, names) {
    const picked = h("small", { text: names[stationery[key]] });
    const choices = names.map((name, i) => {
      const sample = swatch(key, i);
      const label = sample.textContent ? name + " · " + sample.textContent : name;
      return h("button", {
        class: "post-choice", type: "button",
        attrs: { title: name, "aria-label": label, "aria-pressed": String(i === stationery[key]) },
        on: { click: () => {
          if (stationery[key] === i) return;
          stationery[key] = i;
          choices.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
          picked.textContent = name;
          update();
        } },
      }, sample);
    });
    return h("div", { class: "post-choices", attrs: { role: "group", "aria-label": title } },
      h("div", {}, title, picked), ...choices);
  }
  return h("div", { class: "post-swatches" },
    row("paper", t("Paper"), [t("Parchment"), t("Glacier blue"), t("Linden")]),
    row("wax", t("Sealing wax"), [t("Falun red"), t("Pine green"), t("Midnight blue")]),
    row("stamp", t("Postage"), [t("Dala horse"), t("Crescent moon"), t("Fir tree")]));
}

// A surprise carries no visible titles until its recipient asks to break the seal.
// Looking inside does not install a list or alter anyone's progress.
function contents(post) {
  const list = h("ol", { class: "post-contents", attrs: { "aria-live": "polite" } });
  let shown = 0;
  const add = () => {
    const f = post.films[shown++];
    list.append(h("li", {}, illustratedFilm(f), h("div", {}, h("strong", { text: localFilm(f).t }), h("small", { text: f.y }))));
  };
  if (post.revealAll) {
    post.films.forEach(add);
    return list;
  }
  const reveal = button(t("Break the seal"), () => {
    add();
    if (shown === post.films.length) {
      reveal.hidden = true;
      reset.hidden = false;
      reset.focus();
    } else reveal.textContent = t("Reveal next film");
  });
  const reset = button(t("Seal again"), () => {
    shown = 0;
    list.replaceChildren();
    reset.hidden = true;
    reveal.hidden = false;
    reveal.textContent = t("Break the seal");
    reveal.focus();
  }, "link");
  reset.hidden = true;
  return h("div", { class: "post-reveal" }, list, reveal, reset);
}

function preview(post, back) {
  return h("div", { class: "post-preview" },
    h("div", { class: "row between" }, h("h3", { text: t("Recipient preview") }), back),
    h("div", { class: "post-notepaper" }, crowns(), h("strong", { text: greeting(post.to) }),
      post.note && h("p", { text: post.note }), post.from && h("p", { class: "post-signature", text: post.from })),
    h("div", {}, h("p", { class: "kicker", text: plural(post.films.length, "film") }), contents(post)));
}

export class Post {
  constructor(app, journeys) {
    this.app = app;
    this.journeys = journeys;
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
          h("div", { class: "post-mini" }, mailpiece(def.stationery || {})),
          h("div", { class: "post-card-words" }, h("strong", { text: def.name }), h("q", { text: def.subtitle }), h("span", { class: "fine", text: t("{n} films · {seen} watched", { n: def.films.length, seen: watched }) })),
          here ? button(t("Back to Kuvert"), () => this.journeys.home(), "btn btn-sm") : button(watched ? t("Continue this envelope") : t("Open this envelope"), () => this.journeys.start(def), "btn btn-primary btn-sm"),
        );
      }),
    );
  }

  /** One local draft per opening. Only the sender's name is remembered for next time. */
  compose() {
    const { catalog, store, storage, toast } = this.app;
    let chosen = [], remembered = "";
    try { remembered = storage?.getItem(KEYS.postFrom) || ""; } catch {}
    const stationery = { paper: 0, wax: 0, stamp: 0 };
    const to = h("input", { type: "text", id: "postTo", maxLength: POST_FROM, attrs: { placeholder: t("A friend"), autocomplete: "off" } }),
      from = h("input", { type: "text", id: "postFrom", maxLength: POST_FROM, value: remembered.slice(0, POST_FROM), attrs: { placeholder: t("Your name"), autocomplete: "nickname" } }),
      note = h("textarea", { id: "postNote", maxLength: POST_NOTE, rows: 2, attrs: { placeholder: t("I thought of you when…") } }),
      remaining = h("small", { class: "post-length", text: "0 / " + POST_NOTE }),
      surprise = h("input", { type: "checkbox", checked: true, id: "postSurprise" }),
      search = h("input", { type: "search", id: "postSearch", attrs: { autocomplete: "off", placeholder: t("A title, or part of one") } }),
      results = h("ul", { class: "post-results", id: "postResults" }),
      picked = h("ol", { class: "post-picked", id: "postPicked" }),
      count = h("p", { class: "fine", id: "postCount", attrs: { role: "status" } }),
      output = h("div", { class: "invite-output", id: "postOutput" }),
      best = rankedFilms(store.p, catalog).slice(0, POST_FILMS);
    const address = h("strong"), signature = h("small"), cover = h("div", { class: "post-cover" });
    const sample = h("div", { class: "post-sample" },
      h("div", { class: "post-slip" }, crowns(), address, signature), cover);
    const invalidate = () => output.replaceChildren();
    const addressIt = () => {
      address.textContent = greeting(to.value.trim());
      signature.textContent = from.value.trim() ? signed(from.value.trim()) : "";
      remaining.textContent = note.value.length + " / " + POST_NOTE;
      invalidate();
    };
    const print = () => {
      cover.replaceChildren(mailpiece(stationery));
      invalidate();
    };
    for (const control of [to, from, note, surprise]) control.addEventListener("input", addressIt);
    addressIt();
    print();

    // Twelve prints per sheet, even for the largest imported lists. Search still covers the full list.
    let page = 0;
    const sheet = h("div", { class: "post-sheet" }), number = h("span", { attrs: { role: "status" } });
    const previous = button(t("Previous"), () => { page--; showSheet(); }, "btn btn-sm");
    const next = button(t("Next"), () => { page++; showSheet(); }, "btn btn-sm");
    const gallery = h("div", { class: "post-gallery", hidden: true }, sheet,
      catalog.films.length > 12 && h("div", { class: "row between" }, previous, number, next));
    const browse = button(t("Choose films"), () => {
      gallery.hidden = !gallery.hidden;
      sample.hidden = !gallery.hidden;
      browse.textContent = gallery.hidden ? t("Choose films") : t("Back to stationery");
      browse.setAttribute("aria-expanded", String(!gallery.hidden));
      if (!gallery.hidden) showSheet();
    }, "link");
    browse.setAttribute("aria-expanded", "false");
    const showSheet = () => {
      const pages = Math.ceil(catalog.films.length / 12);
      number.textContent = (page + 1) + " / " + pages;
      previous.disabled = !page;
      next.disabled = page >= pages - 1;
      sheet.replaceChildren(...catalog.films.slice(page * 12, page * 12 + 12).map((f) => {
        const pick = h("button", { type: "button", class: "post-pick", attrs: { "aria-label": named(f) },
          on: { click: () => choose(f, !chosen.includes(f)) } },
          h("span", { class: "post-thumb" }, illustratedFilm(f), h("b")), h("span", { text: localFilm(f).t }));
        return pick;
      }));
      refreshSheet();
    };
    const refreshSheet = () => {
      [...sheet.children].forEach((pick, i) => {
        const f = catalog.films[page * 12 + i];
        const n = chosen.indexOf(f);
        pick.setAttribute("aria-pressed", String(n >= 0));
        pick.setAttribute("aria-label", (n < 0 ? "" : n + 1 + ". ") + named(f));
        pick.querySelector("b").textContent = n < 0 ? "" : n + 1 + ". ";
        pick.disabled = n < 0 && chosen.length === POST_FILMS;
      });
    };
    const find = () => {
      const full = chosen.length === POST_FILMS, query = search.value.trim();
      const found = query && !full ? catalog.films.filter((f) => !chosen.includes(f) && catalog.matchesTitle(f, query)).slice(0, 6) : [];
      results.replaceChildren(...found.map((f) => h("li", {}, h("button", { class: "post-add", type: "button",
        attrs: { "aria-label": t("Put {title} in the envelope", { title: named(f) }) }, on: { click: () => { choose(f, true); focusNext(); } } },
        illustratedFilm(f), h("span", { text: named(f) })))));
      search.disabled = full;
      count.textContent = full ? t("The envelope is full: five films.") : query && !found.length ? t("No film on this list is called that.") : chosen.length ? t("{n} of {max} in the envelope.", { n: chosen.length, max: POST_FILMS }) : t("Nothing in the envelope yet.");
    };
    const fill = () => {
      picked.replaceChildren(...chosen.map((f) => h("li", {}, illustratedFilm(f), h("span", { text: named(f) }),
        h("button", { class: "link", type: "button", text: t("Take out"), attrs: { "aria-label": t("Take out: {title}", { title: f.t }) }, on: { click: () => { choose(f, false); focusNext(); } } }))));
      search.value = "";
      find();
      refreshSheet();
      invalidate();
    };
    const choose = (f, add) => {
      if (add && (chosen.length >= POST_FILMS || chosen.includes(f))) return;
      chosen = add ? [...chosen, f] : chosen.filter((x) => x !== f);
      fill();
    };
    const focusNext = () => (search.disabled ? sealIt : search).focus();
    search.addEventListener("input", find);

    const seal = () => {
      try {
        if (!chosen.length) {
          search.focus();
          throw Error("Put at least one film in the envelope.");
        }
        // Original titles travel so the receiving Kuvert can choose its own language.
        const post = { v: 1, to: to.value.trim(), from: from.value.trim(), note: note.value.trim(), sent: todayISO(),
          stationery, revealAll: !surprise.checked, films: chosen.map((f) => ({ id: f.id, t: f.orig ?? f.t, y: f.y })) };
        const url = postURL(location.href, post);
        try { storage?.setItem(KEYS.postFrom, post.from); } catch {}
        this.sealed(output, post, url, () => { invalidate(); focusNext(); });
      } catch (e) {
        toast.show(t(e.message));
      }
    };
    const sealIt = button(t("Seal the envelope"), seal, "btn btn-primary btn-ink");
    sealIt.append(icon("mail"));
    const draft = h("div", { class: "post-draft" }, sample,
      h("div", { class: "row between" }, count, browse),
      gallery, field(t("Find a film on this list"), search), results,
      best.length ? h("p", { class: "post-quick" },
        button(best.length === 1 ? t("Put in your best film") : t("Put in your {n} best", { n: best.length }),
          () => { chosen = [...best]; fill(); sealIt.focus(); }, "link")) : null,
      picked);
    const drawer = h("div", { class: "post-drawer" },
      h("h3", {}, icon("note"), t("Stationery desk")),
      h("div", { class: "post-names" }, field(t("To"), to), field(t("From"), from)),
      field(t("Your note"), note, remaining), swatches(stationery, print),
      h("label", { class: "post-surprise" }, surprise, t("Reveal one film at a time")), sealIt);
    this.journeys.open(t("An envelope by post"), output, h("div", { class: "post-desk" }, draft, drawer));
    find();
    (from.value ? search : from).focus({ preventScroll: true });
    this.journeys.dialog.scrollTop = 0;
  }

  /** Reopening the draft invalidates the seal. Previewing it never installs the list. */
  sealed(output, post, url, edit) {
    const { toast } = this.app;
    const field = h("textarea", { readOnly: true, value: url, rows: 2, attrs: { "aria-label": t("The envelope's link") } });
    const copy = async () => {
      if (await copyText(url)) return toast.show(t("The envelope's link is copied."));
      field.focus();
      field.select();
      toast.show(t("The link is selected: copy it from here."));
    };
    const send = async () => {
      try {
        if (navigator.share) await navigator.share({ title: "Kuvert", url });
        else await copy();
      } catch (e) {
        if (e.name !== "AbortError") toast.show(t("Could not send the envelope."));
      }
    };
    const open = button(t("Preview as recipient"), () => {
      const back = button(t("Back to envelope"), () => {
        sheet.remove();
        sealed.hidden = false;
        open.focus();
      });
      const sheet = preview(post, back);
      sealed.hidden = true;
      output.append(sheet);
      back.focus();
    });
    // QR byte mode, error correction M, has a limit of 2,331 bytes. Long links can still be shared or copied.
    const sealed = h("div", { class: "post-sealed" },
      h("div", { class: "post-finished" },
        h("p", { class: "kicker", text: t("Sealed envelope") }),
        h("h3", { text: greeting(post.to) }), mailpiece({ ...post.stationery, animate: true }),
        h("p", { text: [plural(post.films.length, "film"), post.from && signed(post.from)].filter(Boolean).join(" · ") }),
        open, button(t("Edit envelope"), edit, "link")),
      h("div", { class: "post-link" },
        url.length <= 2331 && qrLater(url, t("Scan to take the envelope in")), field,
        h("div", { class: "row" }, button(t("Copy link"), copy), button(t("Send it"), send, "btn btn-primary")),
        h("p", { class: "fine", text: t("Anyone with the link can open the envelope and see the films, names and note.") })));
    output.replaceChildren(sealed);
    this.app.play("seal");
    field.focus();
    field.select();
    this.journeys.dialog.scrollTop = 0;
  }

  /** A link with an envelope in it was opened. Leave the decision to install it to the recipient. */
  receive(code) {
    history.replaceState({ page: "tonight" }, "", "#tonight");
    let post;
    try {
      post = decodePost(code);
    } catch (e) {
      return this.app.toast.show(t(e.message));
    }
    const { storage } = this.app, n = post.films.length;
    let have = false;
    try {
      have = !!(storage && readCustomLists(storage)[postListId(post)]);
    } catch {}
    this.journeys.open(
      t("An envelope has come by post"),
      h("div", { class: "sealed-invite post-arrival" }, mailpiece(post.stationery),
        post.to && h("strong", { text: greeting(post.to) })),
      h("p", { class: "post-from", text: signed(post.from) }),
      post.note ? h("blockquote", { text: post.note }) : null,
      h("p", { text: post.revealAll ? plural(n, "film") : (n === 1 ? t("One film, sealed.") : t("{n} films, sealed.", { n })) + " " + t("Kuvert draws from it one film at a time, when you are ready for the next.") }),
      contents(post),
      h("p", { class: "fine", text: have ? t("You have taken this envelope in before: it is among your envelopes, as you left it.") : t("It becomes an envelope of its own here, beside your other lists. Nothing of yours is changed, and nothing is sent back.") }),
      h("div", { class: "row" }, button(have ? t("Open this envelope") : t("Take it in"), () => this.take(post), "btn btn-primary"), button(t("Not now"), () => this.journeys.dialog.close())),
    );
  }
  /** A second visit to the same letter opens the recipient's saved progress. */
  take(post) {
    const name = post.from ? t("By post from {from}", { from: post.from }) : t("An envelope by post");
    this.journeys.start({ id: postListId(post), name: name.slice(0, 40), subtitle: post.note || t("An envelope by post"), palette: "kuvert", films: post.films, stationery: post.stationery });
  }
}
