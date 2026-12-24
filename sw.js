// Die hele werf is klein, so alles word met die eerste besoek gebêre en werk dan sonder internet.
// Ons deel die adres met Ons Helde: raak net aan kasse wat met "skeepswrakke:" begin.
// Verhoog WEERGAWE as LÊERS verander.
const VOOR = "skeepswrakke:", WEERGAWE = "0.2", KAS = VOOR + WEERGAWE;
const LÊERS = ["index.html",
  "manifest.webmanifest",
  "beelde/cape-recife.svg",
  "beelde/ding-anker.svg",
  "beelde/ding-boei.svg",
  "beelde/ding-hoefyster.svg",
  "beelde/ding-horlosie.svg",
  "beelde/ding-kanon.svg",
  "beelde/ding-ketel.svg",
  "beelde/ding-kompas.svg",
  "beelde/ding-lantern.svg",
  "beelde/ding-naambord.svg",
  "beelde/ding-plaat.svg",
  "beelde/ding-planke.svg",
  "beelde/ding-rys.svg",
  "beelde/ding-sement.svg",
  "beelde/ding-skroef.svg",
  "beelde/ding-spyker.svg",
  "beelde/ding-straat.svg",
  "beelde/ding-veer.svg",
  "beelde/duik-cape-recife.svg",
  "beelde/duik-eliza-alice.svg",
  "beelde/duik-lady-head.svg",
  "beelde/duik-lyngenfjord.svg",
  "beelde/duik-osprey.svg",
  "beelde/duik-suffolk.svg",
  "beelde/eliza-alice.svg",
  "beelde/lady-head.svg",
  "beelde/lyngenfjord.svg",
  "beelde/osprey.svg",
  "beelde/sand.svg",
  "beelde/suffolk.svg",
  "beelde/tuis.svg",
  "beelde/water.svg",
  "css/rokkitt.woff2",
  "css/styl.css",
  "inhoud/tale.json",
  "inhoud/wrakke.json",
  "js/duik.js",
  "js/gedeel.js",
  "js/klank.js",
  "js/reels.js",
  "js/skip.js",
  "js/sonar.js",
  "js/taal.js",
  "js/tuis.js",
  "js/volspel.js",
  "klank/brander1.mp3",
  "klank/kraak1.mp3",
  "klank/plas1.mp3",
  "klank/plas2.mp3",
  "taal/af.json",
  "taal/de.json",
  "taal/en.json",
  "taal/nl.json",
  "taal/xh.json",
  "ikoon/ikoon.svg",
  "ikoon/ikoon-180.png",
  "ikoon/ikoon-192.png"];
const WAG = 4000;

self.addEventListener("install", (e) => e.waitUntil(caches.open(KAS)
  .then((k) => k.addAll(LÊERS.map((p) => new Request(p, { cache: "no-cache" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(VOOR) && n !== KAS) await caches.delete(n);
  await self.clients.claim();
})()));

// Eers die internet, sodat regstellings dadelik wys. Anders, of as dit stadig is, die kas.
self.addEventListener("fetch", (e) => {
  const q = e.request;
  if (q.method !== "GET" || !q.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const net = fetch(q);
    net.catch(() => {});
    try {
      return await Promise.race([net, new Promise((_, nee) => setTimeout(nee, WAG, new Error("stadig")))]);
    } catch {
      const u = new URL(q.url);
      u.search = u.hash = "";
      if (u.pathname.endsWith("/")) u.pathname += "index.html";
      return (await (await caches.open(KAS)).match(u.href, { ignoreVary: true })) ?? net;
    }
  })());
});
