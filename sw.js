// Die ou Wrakkus-werf se dienswerker. Fone wat al hier was, het nog die ou een; hierdie een neem oor, ruim die ou kopie op
// en stuur elke besoek aan, ook sonder internet. Los "skeepswrakke:werf:" uit: dit is die nuwe plek se kopie.
const NUUT = "https://storika.co.za/wrakkus/";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith("skeepswrakke:") && !n.startsWith("skeepswrakke:werf:")) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(Response.redirect(NUUT + new URL(e.request.url).search)); // die blaaier hou self die #
});
