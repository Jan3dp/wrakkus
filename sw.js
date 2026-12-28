// Die hele werf is klein, so alles word met die eerste besoek gebêre en werk dan sonder internet.
// Ons deel die adres met Ons Helde: raak net aan kasse wat met "skeepswrakke:" begin.
// Verhoog WEERGAWE as LÊERS verander.
const VOOR = "skeepswrakke:", WEERGAWE = "0.18.4", KAS = VOOR + WEERGAWE;
const LÊERS = [
  "index.html",
  "manifest.webmanifest",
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
  "beelde/sand.svg",
  "beelde/water.svg",
  "js/duiker.js",
  "js/duikboek.js",
  "inhoud/duikboek.json",
  "beelde/duik-boeg.webp",
  "beelde/duik-lug.webp",
  "beelde/duik-mas.webp",
  "beelde/duik-plank.webp",
  "beelde/duik-sand.webp",
  "beelde/duik-visse.webp",
  "beelde/duik-wier.webp",
  "beelde/goed-kam.webp",
  "beelde/goed-kandelaar.webp",
  "beelde/goed-katrol.webp",
  "beelde/goed-kruik.webp",
  "beelde/goed-lepel.webp",
  "beelde/goed-skerf.webp",
  "beelde/duik-buite.webp",
  "css/rokkitt.woff2",
  "css/literata.woff2",
  "css/styl.css",
  "inhoud/tale.json",
  "inhoud/wrakke.json",
  "js/bord.js",
  "js/bordprent.js",
  "js/duik.js",
  "js/gedeel.js",
  "js/kanon.js",
  "js/klank.js",
  "js/reels.js",
  "js/skip.js",
  "js/slot.js",
  "js/sonar.js",
  "js/taal.js",
  "js/teller.js",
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
  "js/ikone.js",
  "js/myne.js",
  "js/ingenieur.js",
  "beelde/bord-sacramento-klein.webp",
  "beelde/bosphorus-klein.webp",
  "beelde/cape-recife-klein.webp",
  "beelde/eliza-alice-klein.webp",
  "beelde/helmspey-klein.webp",
  "beelde/kanon-osprey-klein.webp",
  "beelde/lady-head-klein.webp",
  "beelde/leidrade-zeepaard-klein.webp",
  "beelde/lyngenfjord-klein.webp",
  "beelde/myne-helmspey-klein.webp",
  "beelde/osprey-klein.webp",
  "beelde/porselein.webp",
  "beelde/ratte-bosphorus-klein.webp",
  "beelde/redding-storm-1902-klein.webp",
  "beelde/sacramento-klein.webp",
  "beelde/storm-1902-klein.webp",
  "beelde/suffolk-klein.webp",
  "beelde/tuis-klein.webp",
  "beelde/wrak-hout-klein.webp",
  "beelde/wrak-yster-klein.webp",
  "beelde/zeepaard-klein.webp",
  "beelde/mis-zeepaard-klein.webp",
  "beelde/rots.webp",
  "js/mis.js",
  "js/branders.js",
  "js/duikdele.js",
  "beelde/brander-boeg.webp",
  "beelde/brander-skoorsteen.webp",
  "beelde/brander-agter.webp",
  "beelde/brander-paal.webp",
  "beelde/brander-seester.webp",
  "beelde/goed-stoomfluit.webp",
  "beelde/goed-patryspoort.webp",
  "beelde/goed-kraan.webp",
  "beelde/goed-doodsoog.webp",
  "beelde/goed-dolfynvoet.webp",
  "beelde/goed-roerbeslag.webp",
];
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
      const kas = await caches.open(KAS), soek = (h) => kas.match(h, { ignoreVary: true });
      return (await soek(u.href)) ?? (await soek(u.href.replace(/\.webp$/, "-klein.webp"))) ?? net; // van ’n groot prent is net die kleintjie gebêre
    }
  })());
});
