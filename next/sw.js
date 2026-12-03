// The preview of this Kuvert lived at ./next/ until it moved to the site root. This replaces the worker the
// preview had here: it takes over, clears what that worker kept, steps aside, and sends open pages to the
// main address. (The first rebuild lived here once too; anything its worker left goes the same way.)
self.addEventListener("install", () => self.skipWaiting());
// The page asks again if a browser leaves this waiting (js/main.js of the Kuvert that was previewed here).
self.addEventListener("message", (e) => {
  if (e.data === "take over") self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("kvpre-") || k.startsWith("kvnext-")).map((k) => caches.delete(k)));
      const home = new URL("../", self.registration.scope).href;
      await self.registration.unregister();
      for (const client of await self.clients.matchAll({ type: "window" })) {
        try {
          await client.navigate(home + new URL(client.url).hash);
        } catch {}
      }
    })(),
  );
});
