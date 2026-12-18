// Envelopes by post (js/journeys/post.js): the link that is the envelope.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePost, encodePost, decodePost, postURL, postListId, cameByPost, POST_FILMS } from "../../js/journeys/post.js";
import { buildListDefinition } from "../../js/data/lists.js";

const FIVE = [
  { id: "1942-casablanca", t: "Casablanca", y: 1942 },
  { id: "1957-det-sjunde-inseglet", t: "Det sjunde inseglet", y: 1957 },
  { id: "1950-rashomon", t: "羅生門", y: 1950 },
  { id: "1976-rocky", t: "Rocky", y: 1976 },
  { id: "1994-pulp-fiction", t: "Pulp Fiction", y: 1994 },
];
const post = (over = {}) => ({ v: 1, from: "Maja", note: "Börja med den svartvita. ★", films: FIVE, sent: "2026-12-03", ...over });

test("an envelope goes into a link and comes out as it went in, whatever alphabet its titles are in", () => {
  const code = encodePost(post());
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodePost(code), post());
  const url = postURL("https://example.org/Kuvert/?utm=1#library", post());
  assert.ok(url.startsWith("https://example.org/Kuvert/#post=") && !url.includes("utm"), url);
  assert.deepEqual(decodePost(url.split("#post=")[1]), post());
  assert.ok(url.length < 1200, "short enough to send: " + url.length);
  // Names and lines are trimmed; neither is needed.
  assert.deepEqual(validatePost({ v: 1, films: FIVE.slice(0, 1) }), { v: 1, from: "", note: "", films: FIVE.slice(0, 1), sent: "" });
  assert.equal(validatePost(post({ from: "  Maja  " })).from, "Maja");
  assert.throws(() => postURL("file:///Users/maja/kuvert/index.html", post()), /web address/);
});

test("an envelope by post holds one to five films, each one once, and nothing that isn't a film", () => {
  assert.equal(POST_FILMS, 5);
  assert.throws(() => validatePost(post({ films: [] })), /at least one film/);
  assert.throws(() => validatePost(post({ films: [...FIVE, { id: "1999-magnolia", t: "Magnolia", y: 1999 }] })), /five films at most/);
  assert.throws(() => validatePost(post({ films: [FIVE[0], FIVE[0]] })), /could not be read/);
  for (const bad of [null, "x", { id: "ok", t: "", y: 1990 }, { id: "ok", t: "T", y: 1800 }, { id: "ok", t: "T", y: "1990" }, { id: "no spaces", t: "T", y: 1990 }, { id: "<script>", t: "T", y: 1990 }, { id: "ok", t: "x".repeat(201), y: 1990 }])
    assert.throws(() => validatePost(post({ films: [bad] })), /could not be read/, JSON.stringify(bad));
  assert.throws(() => validatePost(post({ from: "x".repeat(41) })), /your name/);
  assert.throws(() => validatePost(post({ note: "x".repeat(181) })), /the line/);
  assert.throws(() => validatePost(post({ sent: "yesterday" })), /could not be read/);
  assert.throws(() => validatePost({ ...post(), v: 2 }), /could not be read/);
  // Only what an envelope holds comes out of one: anything else in the link is left behind.
  assert.deepEqual(Object.keys(validatePost({ ...post(), admin: true, films: FIVE.map((f) => ({ ...f, s: "W", poster: "x" })) }).films[0]), ["id", "t", "y"]);
  for (const junk of ["", "%%%", "a".repeat(7000), "bm90IGpzb24", encodePost(post()).slice(0, 40), null, 12])
    assert.throws(() => decodePost(junk), /could not be read/, String(junk).slice(0, 20));
});

test("the same envelope is the same list, so a link opened twice is taken in once; and it is a list Kuvert can build", () => {
  const id = postListId(post());
  assert.match(id, /^post-[a-z0-9]+$/);
  assert.equal(postListId(decodePost(encodePost(post()))), id);
  assert.notEqual(postListId(post({ from: "Olle" })), id);
  assert.notEqual(postListId(post({ films: FIVE.slice(0, 4) })), id);
  assert.notEqual(postListId(post({ sent: "2026-12-04" })), id);
  assert.deepEqual([cameByPost(id), cameByPost("builtin"), cameByPost("noir"), cameByPost(null)], [true, false, false, false]);
  // The films keep their ids, so what Kuvert knows about them (posters, running times) is theirs here too.
  const def = buildListDefinition({ id, name: "By post from Maja", subtitle: post().note, palette: "kuvert", films: post().films });
  assert.deepEqual(def.films.map((f) => f.id), FIVE.map((f) => f.id));
  assert.equal(def.id, id);
});

test("stationery travels in the link and the list, with the original envelope format as the default", () => {
  const stationery = { paper: 2, wax: 1, stamp: 1 };
  const letter = post({ to: "Åsa", note: "ö".repeat(180), revealAll: true, stationery });
  const received = decodePost(encodePost(letter));
  assert.deepEqual(received, letter);
  assert.deepEqual(validatePost(post({ to: "  ", revealAll: false, stationery: { paper: 0, wax: 0, stamp: 0 } })), post());
  assert.deepEqual(validatePost(post({ stationery: { ...stationery, other: 5 } })).stationery, stationery);
  const list = buildListDefinition({ id: postListId(received), films: received.films, subtitle: received.note, stationery });
  assert.deepEqual(list.stationery, stationery);
  assert.equal(list.subtitle, received.note);
  for (const invalid of [{ to: 1 }, { to: "x".repeat(41) }, { revealAll: "0" }, { stationery: null }, { stationery: {} },
    { stationery: { ...stationery, stamp: 3 } }, { stationery: { ...stationery, paper: -1 } }, { stationery: { ...stationery, wax: 1.5 } }]) {
    assert.throws(() => validatePost(post(invalid)), /could not be read/);
  }
  // Never give someone a link that the receiving app cannot decode.
  assert.throws(() => encodePost(post({ films: FIVE.map(f => ({ ...f, t: String.fromCharCode(1).repeat(200) })) })), /too large/);
});
