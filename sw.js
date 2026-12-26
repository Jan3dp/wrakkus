// Die hele werf is klein, so alles word met die eerste besoek gebêre en werk dan sonder internet.
// Ons deel die adres met Ons Helde: raak net aan kasse wat met "skeepswrakke:" begin.
// Verhoog WEERGAWE as LÊERS verander.
const VOOR = "skeepswrakke:", WEERGAWE = "0.8.1", KAS = VOOR + WEERGAWE;
const LÊERS = ["index.html",
  "manifest.webmanifest",
  "beelde/bord-sacramento.svg",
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
  "beelde/kanon-osprey.svg",
  "beelde/kenteken-osprey.svg",
  "beelde/kenteken-sacramento.svg",
  "beelde/kenteken-storm-1902.svg",
  "beelde/lady-head.svg",
  "beelde/lyngenfjord.svg",
  "beelde/osprey.svg",
  "beelde/redding-storm-1902.svg",
  "beelde/sacramento.svg",
  "beelde/sand.svg",
  "beelde/storm-1902.svg",
  "beelde/suffolk.svg",
  "beelde/tuis.svg",
  "beelde/water.svg",
  "css/rokkitt.woff2",
  "css/styl.css",
  "inhoud/tale.json",
  "inhoud/wrakke.json",
  "js/bord.js",
  "js/bordprent.js",
  "js/duik.js",
  "js/gedeel.js",
  "js/kanon.js",
  "js/klank.js",
  "js/redding.js",
  "js/reels.js",
  "js/skip.js",
  "js/slot.js",
  "js/sonar.js",
  "js/taal.js",
  "js/tuis.js",
  "js/volspel.js",
  "klank/brander1.mp3",
  "klank/kraak1.mp3",
  "klank/plas1.mp3",
  "klank/plas2.mp3",
  "taal/af.json",
  "taal/en.json",
  "ikoon/ikoon.svg",
  "ikoon/ikoon-180.png",
  "ikoon/ikoon-192.png",
  "beelde/bosphorus.svg",
  "beelde/kenteken-bosphorus.svg",
  "beelde/kenteken-zeepaard.svg",
  "beelde/leidraad-almal.svg",
  "beelde/leidraad-boere.svg",
  "beelde/leidraad-boot.svg",
  "beelde/leidraad-brand.svg",
  "beelde/leidraad-kers.svg",
  "beelde/leidraad-mis.svg",
  "beelde/leidraad-rif.svg",
  "beelde/leidraad-son.svg",
  "beelde/leidraad-verkoop.svg",
  "beelde/leidrade-zeepaard.svg",
  "beelde/ratte-bosphorus.svg",
  "beelde/zeepaard.svg",
  "beelde/helmspey.svg",
  "beelde/kenteken-helmspey.svg",
  "beelde/myne-helmspey.svg",
  "js/ikone.js",
  "js/myne.js",
  "js/ingenieur.js",
  "js/speurder.js"];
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
