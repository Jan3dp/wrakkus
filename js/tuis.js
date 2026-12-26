// Die werf het twee dele: die stories (die tuisblad, ’n boekrak met ’n paar temaboeke; #boek-<id>) en die speletjies (#speletjies).
// Elke wrak het sy eie bladsy by #<id>, byvoorbeeld ?taal=af#osprey vir ’n QR-kode.
import { el, kenteken, laai, lees, skildery, stoor } from "./gedeel.js";
import { ikoon, ikoonknop, stelIkoon } from "./ikone.js";
import { ingenieur } from "./ingenieur.js";
import { kanon } from "./kanon.js";
import { klankAan, stelKlank } from "./klank.js";
import { boot } from "./boot.js";
import { bord } from "./bord.js";
import { duik } from "./duik.js";
import { mis } from "./mis.js";
import { mynveer } from "./myne.js";
import { sonar } from "./sonar.js";
import { volspel } from "./volspel.js";

const blad = document.getElementById("blad");
const lys = (sleutel) => new Set((lees(sleutel) ?? "").split(",").filter(Boolean));
const gevindes = () => lys("gevind"), kentekens = () => lys("kentekens"), gelees = () => lys("gelees");
const KLEIN = "(max-width: 700px) 100vw, 480px";

try {
  const woorde = await import("./taal.js"); // hier, sodat ’n fout met die laai hieronder gevang word
  const { kiesTaal, kodes, name, T, vul } = woorde;
  const data = await laai("inhoud/wrakke.json");

  /** Skakels na die bronne van een feit. */
  const bronne = (lys) => el("p", { class: "bron" }, `${T().bron} `, ...lys.flatMap((b, i) => [i ? ", " : "",
    data.bronne[b][1] ? el("a", { href: data.bronne[b][1], rel: "noopener", target: "_blank", text: data.bronne[b][0] }) : data.bronne[b][0]]));

  const skipnaam = (w) => `${w.naam ?? T().wrakke[w.id].naam}, ${w.jaar}`;

  function balk(taal, deel, terug = null) { // terug: ’n boek, of true vir die rak
    const t = T();
    const klank = ikoonknop("klank", t.klankstaat[0], "klankknop");
    const wysKlank = () => { stelIkoon(klank, klankAan() ? "klank" : "stil", t.klankstaat[klankAan() ? 0 : 1]); klank.classList.toggle("af", !klankAan()); };
    wysKlank();
    klank.addEventListener("click", () => { stelKlank(!klankAan()); wysKlank(); });
    const oortjie = (naam, prent, href, woord) => el("a", { href, class: "oortjie", "aria-current": deel === naam ? (terug ? "true" : "page") : null }, ikoon(prent), el("span", { text: woord }));
    return el("div", { class: "balk" }, el("nav", { class: "dele", "aria-label": t.naam }, oortjie("stories", "storie", "#", t.dele[0]), oortjie("speletjies", "speel", "#speletjies", t.dele[1])), terug ? el("a", { class: "terug", href: terug.id ? `#boek-${terug.id}` : "#", text: terug.id ? t.boeke[terug.id].titel : t.tuis }) : null,
      el("div", { class: "taalry", role: "group", "aria-label": t.taalkies }, ...kodes.map((k) => {
        const b = el("button", { type: "button", lang: k, "data-taal": k, "aria-pressed": String(k === taal), text: name[k] });
        b.addEventListener("click", () => {
          if (k === taal) return;
          const y = scrollY;
          kiesTaal(k);
          teken();
          scrollTo({ top: y, behavior: "instant" });
          blad.querySelector(`[data-taal="${k}"]`).focus({ preventScroll: true });
        });
        return b;
      })), klank);
  }
  const nota = () => (T()._nota ? el("p", { class: "nota", text: T()._nota }) : null);

  const SPELE = ["bord", "mis", "kanon", "ratte", "myne", "redding"];
  let speelNou = false; // ’n speletjie wat in die speletjiesdeel gekies is, gaan dadelik oop
  const stories = [...data.wrakke].sort((a, b) => a.jaar - b.jaar); // die rak staan in tydsvolgorde

  const wrak = (id) => data.wrakke.find((w) => w.id === id), boekVan = (id) => data.boeke.find((b) => b.skepe.includes(id));
  // Sterre: die beste vlak wat jy al gewen het, 1 tot 3. Wie die kenteken verdien het voor daar sterre was, het ten minste een.
  const sterre = (soort, id) => Math.max(Number(lees(`sterre:${soort}`)) || 0, kentekens().has(id) ? 1 : 0);
  const sterry = (n) => el("span", { class: "sterry", role: "img", "aria-label": vul(T().sterre[0], { n }) }, ...[0, 1, 2].map((i) => ikoon(i < n ? "ster" : "leester")));
  const hou = (kaart, soort) => kaart.addEventListener("spelklaar", (ev) => {
    const vlak = [...ev.target.querySelectorAll(".pil")].findIndex((p) => p.getAttribute("aria-pressed") === "true") + 1;
    if (vlak > (Number(lees(`sterre:${soort}`)) || 0)) stoor(`sterre:${soort}`, String(vlak));
  });

  /** ’n Boek wat regop staan: die prent vul die hele band, en die titel staan daaroor. */
  function boek(b, klaar) {
    const t = T(), s = t.boeke[b.id], n = b.skepe.length;
    return el("a", { class: `boek b-${b.id}`, href: `#boek-${b.id}` }, el("span", { class: "band" }, el("span", { class: "agterband" }), el("span", { class: "blaaie" }),
      el("span", { class: "voorband" }, skildery(b.prent, null, "(max-width: 700px) 100vw, 640px"), el("span", { class: "boektitel", text: s.titel }), el("span", { class: "boekvoet", text: n ? vul(t.boektel[n === 1 ? 0 : 1], { n }) : t.boektel[2] }), n && b.skepe.every((id) => klaar.has(id)) ? el("span", { class: "lint" }, el("span", { class: "sr", text: t.gelees })) : null)));
  }
  /** Die eerste deel: ’n boekrak met ’n paar uitgesoekte boeke. Elke skip se eie bladsy bly onder die rak te kry. */
  function rak(taal) {
    const t = T(), klaar = gelees();
    return [balk(taal, "stories"),
      el("header", { class: "kop" }, el("h1", { text: t.naam }), el("p", { class: "onder", text: t.onder }), nota()),
      el("ol", { class: "boeke", "aria-label": t.rak[0] }, ...data.boeke.map((b) => el("li", {}, boek(b, klaar)))),
      el("section", { class: "skepe", "aria-labelledby": "skepekop" }, el("h2", { id: "skepekop", text: t.rak[1] }), el("ul", {}, ...stories.map((w) => el("li", {}, el("a", { href: `#${w.id}`, text: skipnaam(w) }))))),
      el("section", { class: "oor", "aria-labelledby": "oorkop" }, el("h2", { id: "oorkop", text: t.bronkop }), el("p", { text: t.bronsê }), el("p", { text: t.proef }))];
  }
  /** ’n Oop boek: ’n kort stukkie, die stories daarin, en skakels na goeie bladsye buite hierdie werf. */
  function boekblad(b, taal) {
    const t = T(), s = t.boeke[b.id];
    return [balk(taal, "stories", true),
      el("header", { class: "boekkop" }, boek(b, new Set()), el("div", {}, el("h1", { text: s.titel }), ...s.teks.map((p) => el("p", { class: "onder", text: p })))),
      s.plan ? el("section", { class: "plan" }, el("h2", { text: t.plan }), el("ul", {}, ...s.plan.map((p) => el("li", { text: p })))) : null,
      b.skepe.length ? el("section", { "aria-labelledby": "hoofstukke" }, el("h2", { id: "hoofstukke", text: t.leesmeer }), el("ul", { class: "hoofstukke" }, ...b.skepe.map(wrak).map((w) => el("li", {}, el("a", { href: `#${w.id}` }, skildery(w.id, null, KLEIN), el("span", {}, el("span", { class: "skipnaam", text: skipnaam(w) }), el("b", { text: t.wrakke[w.id].kop }), el("span", { text: t.wrakke[w.id].kort }))))))) : null,
      el("section", { "aria-labelledby": "verkop" }, el("h2", { id: "verkop", text: t.elders[0] }), el("p", { class: "groepteks", text: t.elders[1] }), el("ul", { class: "elders" }, ...b.meer.map(([naam, adres], i) => el("li", {}, el("a", { href: adres, target: "_blank", rel: "noopener" }, el("b", { text: s.meer[i] }), el("small", { text: naam }), ikoon("ver"))))))];
  }

  /** Die tweede deel: al die speletjies as kentekens. Elkeen maak in sy eie storie oop, want daar hoort dit. */
  function speletjies(taal) {
    const t = T(), verdien = kentekens();
    const spel = sonar({
      T: t, wrakke: data.wrakke.filter((w) => w.soek !== false),
      gevind: (id) => stoor("gevind", [...gevindes().add(id)].join(",")),
      storie: (id) => { blad.querySelector(".maaktoe").click(); setTimeout(() => { location.hash = id; }, 220); }, // eers moet die laag klaar toemaak
    });
    const kaart = volspel({ inhoud: spel.inhoud, woorde: t.spel, eers: spel.begin, prent: "" });
    kaart.classList.add("netlaag"); // die kenteken is die knoppie; van die kaart wys net die laag
    hou(kaart, "soek");
    const lys = [{ soort: "soek", id: "soek", titel: t.spel.title, onder: t.spel.text }, ...SPELE.flatMap((soort) => data.wrakke.filter((w) => w[soort]).map((w) => ({ soort, id: w.id, titel: t[soort].title, onder: skipnaam(w) })))];
    const totaal = el("p", { class: "totaal" }), rooster = el("ul", { class: "speletjies" });
    const wys = () => {
      const tel = lys.map((x) => sterre(x.soort, x.id)), n = tel.reduce((a, b) => a + b, 0);
      totaal.replaceChildren(ikoon("ster"), el("b", { text: `${n}` }), el("span", { text: vul(t.sterre[1], { n: lys.length * 3 }) }));
      rooster.replaceChildren(...lys.map((x, i) => {
        const soek = x.soort === "soek", e = el(soek ? "button" : "a", { class: `medalje${tel[i] ? " gewen" : ""}${soek ? " soekmedalje" : ""}`, href: soek ? null : `#${x.id}`, type: soek ? "button" : null },
          el("span", { class: "skyf" }, kenteken(x.id), tel[i] ? null : ikoon("speel")), el("span", { class: "medaljeteks" }, sterry(tel[i]), el("b", { text: x.titel }), el("small", { text: x.onder })));
        e.addEventListener("click", () => { if (soek) kaart.querySelector(".beginspel").click(); else speelNou = true; });
        return el("li", {}, e);
      }));
    };
    wys();
    kaart.querySelector("dialog").addEventListener("close", () => { wys(); rooster.querySelector(".soekmedalje").focus({ preventScroll: true }); });
    return [balk(taal, "speletjies"), el("header", { class: "kop" }, el("h1", { text: t.dele[1] }), el("p", { class: "onder", text: t.speletjies }), totaal), rooster, kaart];
  }

  function storieblad(w, taal) {
    const t = T(), s = t.wrakke[w.id];
    const kaarte = Object.entries({ bord, mis, kanon, ratte: ingenieur, myne: mynveer, redding: boot, duik }).filter(([soort]) => w[soort]).map(([soort, maak]) => {
      const d = maak({ T: t, wrak: w, tekste: s.duik, bronne });
      const kaart = volspel({ inhoud: d.inhoud, woorde: t[soort], opskrif: `${soort}kop`, eers: d.begin, stop: d.stop, prent: skildery(soort === "duik" ? `wrak-${w.romp}` : w.speelprent ?? `${soort}-${w.id}`) });
      if (soort !== "duik") hou(kaart, soort);
      return kaart;
    });
    const dieBoek = boekVan(w.id), staat = el("p", { role: "status" });
    const wys = () => { const het = kentekens().has(w.id); staat.textContent = het ? t.kenteken.het : t.kenteken.hoe; blad.classList.toggle("verdien", het); };
    wys();
    if (w.kenteken) kaarte[0].addEventListener("spelklaar", () => { stoor("kentekens", [...kentekens().add(w.id)].join(",")); wys(); });
    const reeks = dieBoek?.skepe ?? [], volgende = wrak(reeks[reeks.indexOf(w.id) + 1]) ?? stories[(stories.indexOf(w) + 1) % stories.length]; // eers die res van die boek
    stoor("gelees", [...gelees().add(w.id)].join(","));
    return [balk(taal, "stories", dieBoek ?? true), skildery(w.id, "groottoneel"),
      el("header", { class: "kop" }, el("p", { class: "skipnaam", text: skipnaam(w) }), el("h1", { text: s.kop }), nota()),
      el("section", { class: "storie", "aria-label": t.storie }, ...s.storie.map((p) => el("p", { text: p }))),
      kaarte[0],
      w.kenteken && el("section", { class: "kenteken", "aria-labelledby": "kentekenkop" }, kenteken(w.id), el("div", {}, el("h2", { id: "kentekenkop", text: t.kenteken.kop }), el("p", { class: "skipkop", text: s.kenteken[0] }), staat, el("p", { text: s.kenteken[1] }))),
      ...kaarte.slice(1),
      el("section", { "aria-labelledby": "feitekop" }, el("h2", { id: "feitekop", text: t.feite }), w.feiteprent && skildery(w.feiteprent, "feiteprent"),
        el("ul", { class: "feite" }, ...s.feite.map((f, i) => el("li", {}, el("p", { text: f }), bronne(w.feite[i]))))),
      el("a", { class: "volgende", href: `#${volgende.id}` }, skildery(volgende.id, null, KLEIN), el("span", {}, el("span", { class: "skipnaam", text: t.volgende }), el("span", { class: "skipkop", text: t.wrakke[volgende.id].kop }))),
      el("p", { class: "klein oor", text: t.proef })];
  }

  function teken() {
    const taal = woorde.taal, w = data.wrakke.find((x) => x.id === location.hash.slice(1)), speel = location.hash === "#speletjies", b = data.boeke.find((x) => location.hash === `#boek-${x.id}`);
    document.documentElement.classList.remove("speloop");
    document.documentElement.classList.toggle("speeldeel", speel);
    document.documentElement.lang = taal;
    document.title = b ? `${T().boeke[b.id].titel} – ${T().naam}` : w ? `${T().wrakke[w.id].kop} – ${T().naam}` : speel ? `${T().dele[1]} – ${T().naam}` : T().naam;
    blad.replaceChildren(...(w ? storieblad(w, taal) : b ? boekblad(b, taal) : speel ? speletjies(taal) : rak(taal)).filter(Boolean));
  }
  teken();
  let laaste = location.hash;
  addEventListener("popstate", () => { // vorentoe, terug en skakels; die speletjies se eie stappe hou dieselfde adres
    if (location.hash === laaste) return;
    laaste = location.hash;
    teken();
    scrollTo({ top: 0, behavior: "instant" });
    if (speelNou) blad.querySelector(".beginspel")?.click();
    speelNou = false;
  });
} catch (fout) {
  console.error(fout);
  blad.replaceChildren(el("p", { class: "nota", text: "Something went wrong while loading. Please refresh the page. / Iets het verkeerd gegaan. Maak die blad asseblief weer oop." }));
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch((fout) => console.warn(fout));
