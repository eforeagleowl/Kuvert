// Envelopes by post: up to five films picked for a friend, sealed in a link. The friend's Kuvert takes the
// envelope in as an envelope of its own and draws from it one film at a time, like any other. There are no
// accounts and nothing is sent anywhere: the link is the envelope. Like a sealed invitation
// (./invitations.js) it is a seal, not encryption: it holds the films, names, note and stationery in the
// part of the address that stays on the device, and anyone who has the link can open it.
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
/** How many films an envelope by post holds at most, and how long its words may be. */
export const POST_FILMS = 5,
  POST_FROM = 40,
  POST_NOTE = 180;
const MAX = 6000;
const UNREADABLE = "That envelope could not be read.";

/** New stationery and presentation choices are optional so older envelopes still open as sealed surprises. */
export function validatePost(value) {
  if (!value || value.v !== 1 || !Array.isArray(value.films)) throw Error(UNREADABLE);
  if (!value.films.length) throw Error("Put at least one film in the envelope.");
  if (value.films.length > POST_FILMS) throw Error("An envelope by post holds five films at most.");
  const seen = new Set();
  const films = value.films.map((f) => {
    if (!f || typeof f !== "object" || typeof f.t !== "string" || !f.t.trim() || f.t.length > 200 || !Number.isInteger(f.y) || f.y < 1870 || f.y > 2100 || typeof f.id !== "string" || !/^[a-zA-Z0-9_-]{1,120}$/.test(f.id) || seen.has(f.id))
      throw Error(UNREADABLE);
    seen.add(f.id);
    return { id: f.id, t: f.t.trim(), y: f.y };
  });
  const from = value.from ?? "",
    note = value.note ?? "",
    sent = value.sent ?? "";
  if (typeof from !== "string" || from.length > POST_FROM) throw Error("Keep your name under 40 characters.");
  if (typeof note !== "string" || note.length > POST_NOTE) throw Error("Keep the line under 180 characters.");
  if (typeof sent !== "string" || (sent && !/^\d{4}-\d{2}-\d{2}$/.test(sent))) throw Error(UNREADABLE);
  const post = { v: 1, from: from.trim(), note: note.trim(), films, sent };
  if (value.to !== undefined) {
    if (typeof value.to !== "string" || value.to.length > POST_FROM) throw Error(UNREADABLE);
    if (value.to.trim()) post.to = value.to.trim();
  }
  if (value.revealAll !== undefined && typeof value.revealAll !== "boolean") throw Error(UNREADABLE);
  if (value.revealAll) post.revealAll = true;
  if (value.stationery !== undefined) {
    const { paper, wax, stamp } = value.stationery || {};
    if (![paper, wax, stamp].every((i) => Number.isInteger(i) && i >= 0 && i < 3)) throw Error(UNREADABLE);
    if (paper || wax || stamp) post.stationery = { paper, wax, stamp };
  }
  return post;
}
export function encodePost(value) {
  const bytes = encoder.encode(JSON.stringify(validatePost(value)));
  let raw = "";
  for (const b of bytes) raw += String.fromCharCode(b);
  const code = btoa(raw).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  if (code.length > MAX) throw Error("The envelope is too large for a link. Try fewer films or a shorter note.");
  return code;
}
export function decodePost(code) {
  if (typeof code !== "string" || !code || code.length > MAX || !/^[A-Za-z0-9_-]+$/.test(code)) throw Error(UNREADABLE);
  let value;
  try {
    const raw = atob(code.replaceAll("-", "+").replaceAll("_", "/"));
    value = JSON.parse(decoder.decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))));
  } catch {
    throw Error(UNREADABLE);
  }
  return validatePost(value);
}
/** The link that is the envelope: this Kuvert's own address, with the envelope after the #. */
export function postURL(base, value) {
  const url = new URL(base);
  if (!/^https?:$/.test(url.protocol)) throw Error("Serve Kuvert from a web address to send an envelope.");
  url.search = "";
  url.hash = "post=" + encodePost(value);
  return url.href;
}
/**
 * The id of the list an envelope becomes: the same envelope is the same list, so a link opened twice is
 * taken in once. (A number from its films and its sender, the same every time.)
 */
export function postListId(post) {
  let h = 2166136261;
  for (const ch of post.from + "|" + post.sent + "|" + post.films.map((f) => f.id).join(",")) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return "post-" + (h >>> 0).toString(36);
}
/** Whether a list is an envelope that came by post. */
export const cameByPost = (listId) => typeof listId === "string" && listId.startsWith("post-");
