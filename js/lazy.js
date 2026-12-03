// Only the page you're on. What the first screen doesn't need (the other pages and their styles, the
// dialogs, the pictures, what Kuvert knows about each film) is fetched the first time it is asked for.
// On any visit after the first the service worker already has it all, so "fetched" is a read from the
// device; on the first visit it is one small request more.

/**
 * A stand-in for something that loads later. Its `methods` can be called straight away: the call is made
 * once the real thing is here, and what it returns is promised. `ready()` loads it (once) and resolves to
 * it; `loaded` is the real thing, or null until then. `arrive` is told when it has come, and the real thing
 * answers `ready()` and `loaded` the same way, so whoever holds either can ask. A call that was carried and
 * then couldn't be made, because the thing couldn't be fetched, is handed to `failed` and comes to nothing.
 */
export function later(load, methods = [], arrive = () => {}, failed = () => {}) {
  let real = null,
    pending = null;
  const ready = () =>
    (pending ||= Promise.resolve()
      .then(load)
      .then(
        (value) => {
          real = value;
          Object.defineProperties(real, { ready: { value: () => Promise.resolve(real) }, loaded: { value: real } });
          arrive(real);
          return real;
        },
        (error) => {
          pending = null; // a failed fetch can be tried again
          throw error;
        },
      ));
  const stand = {
    ready,
    get loaded() {
      return real;
    },
  };
  for (const name of methods)
    stand[name] = (...args) =>
      real
        ? real[name](...args)
        : ready().then(
            (value) => value[name](...args),
            (error) => void failed(error, name),
          );
  return stand;
}

/**
 * A page's own stylesheet. The page links it from the start with media="not all": the browser fetches
 * it when it has nothing better to do and applies none of it, and every sheet keeps its place in the
 * cascade. This turns it on, and resolves once it applies (or can't be had: the page still shows).
 */
export function sheet(id) {
  const link = document.getElementById(id);
  if (!link) return Promise.resolve();
  if (link.media !== "all") link.media = "all";
  if (link.sheet) return Promise.resolve();
  return new Promise((resolve) => {
    for (const type of ["load", "error"]) link.addEventListener(type, resolve, { once: true });
    setTimeout(resolve, 8000);
  });
}
