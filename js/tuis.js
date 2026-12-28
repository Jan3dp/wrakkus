// Die werf het twee dele: die stories (die tuisblad, ’n boekrak met net die stories in rak in inhoud/wrakke.json) en die speletjies (#speletjies).
// Elke wrak het sy eie bladsy by #<id>, byvoorbeeld ?taal=af#osprey vir ’n QR-kode. Dit geld ook vir skepe wat nie op die rak is nie.
import { el, goedprent, kenteken, laai, lees, skildery, stoor } from "./gedeel.js";
import { ikoon, ikoonknop, stelIkoon } from "./ikone.js";
import { ingenieur } from "./ingenieur.js";
import { kanon } from "./kanon.js";
import { klankAan, stelKlank } from "./klank.js";
import { bord } from "./bord.js";
import { branders } from "./branders.js";
import { duik } from "./duik.js";
import { duikboek, vondse } from "./duikboek.js";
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
  const [data, duikdata] = await Promise.all([laai("inhoud/wrakke.json"), laai("inhoud/duikboek.json")]);

  /** Skakels na die bronne van een feit. */
  const bronne = (lys, ekstra = {}) => el("p", { class: "bron" }, `${T().bron} `, ...lys.flatMap((b, i) => {
    const [naam, adres] = data.bronne[b] ?? ekstra[b];
    return [i ? ", " : "", adres ? el("a", { href: adres, rel: "noopener", target: "_blank", text: naam }) : naam];
  }));

  const skipnaam = (w) => `${w.naam ?? T().wrakke[w.id].naam}, ${w.jaar}`;

  function balk(taal, deel, terug = false) {
    const t = T();
    const klank = ikoonknop("klank", t.klankstaat[0], "klankknop");
    const wysKlank = () => { stelIkoon(klank, klankAan() ? "klank" : "stil", t.klankstaat[klankAan() ? 0 : 1]); klank.classList.toggle("af", !klankAan()); };
    wysKlank();
    klank.addEventListener("click", () => { stelKlank(!klankAan()); wysKlank(); });
    const oortjie = (naam, prent, href, woord) => el("a", { href, class: "oortjie", "aria-current": deel === naam ? (terug ? "true" : "page") : null }, ikoon(prent), el("span", { text: woord }));
    return el("div", { class: "balk" }, el("nav", { class: "dele", "aria-label": t.naam }, oortjie("stories", "storie", "#", t.dele[0]), oortjie("speletjies", "speel", "#speletjies", t.dele[1])), terug ? el("a", { class: "terug", href: terug === true ? "#" : terug, "aria-label": terug === true ? t.tuis : t.dele[1], title: terug === true ? t.tuis : t.dele[1] }, ikoon("links"), ikoon(terug === true ? "rak" : "medalje")) : null,
      el("div", { class: "taalry", role: "group", "aria-label": t.taalkies }, ...kodes.map((k) => {
        const b = el("button", { type: "button", lang: k, "data-taal": k, "aria-pressed": String(k === taal), "aria-label": name[k], title: name[k], text: k.toUpperCase() });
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

  const SPELE = ["bord", "mis", "kanon", "ratte", "myne", "storm"];
  let speelNou = false; // ’n speletjie wat in die speletjiesdeel gekies is, gaan dadelik oop
  const stories = data.rak.map((id) => data.wrakke.find((w) => w.id === id));

  // Sterre: die beste vlak wat jy al gewen het, 1 tot 3. Wie die kenteken verdien het voor daar sterre was, het ten minste een.
  const OUD = { storm: "redding" }; // die reddingsboot se sterre tel steeds
  const sterre = (soort, id) => Math.max(...[soort, OUD[soort]].map((s) => Number(lees(`sterre:${s}`)) || 0), kentekens().has(id) ? 1 : 0);
  const sterry = (n) => el("span", { class: "sterry", role: "img", "aria-label": vul(T().sterre[0], { n }) }, ...[0, 1, 2].map((i) => ikoon(i < n ? "ster" : "leester")));
  const hou = (kaart, soort) => kaart.addEventListener("spelklaar", (ev) => {
    const vlak = [...ev.target.querySelectorAll(".pil")].findIndex((p) => p.getAttribute("aria-pressed") === "true") + 1;
    if (vlak > (Number(lees(`sterre:${soort}`)) || 0)) stoor(`sterre:${soort}`, String(vlak));
  });

  /** ’n Boek wat regop staan: die prent vul die hele band, en die titel staan daaroor. */
  const boek = (w, klaar) => el("a", { class: `boek b-${w.id}`, href: `#${w.id}` }, el("span", { class: "band" }, el("span", { class: "agterband" }), el("span", { class: "blaaie" }),
    el("span", { class: "voorband" }, skildery(w.id, null, "(max-width: 700px) 100vw, 640px"), el("span", { class: "boektitel", text: T().wrakke[w.id].kop }), el("span", { class: "boekvoet", text: skipnaam(w) }), klaar.has(w.id) ? el("span", { class: "lint" }, el("span", { class: "sr", text: T().gelees })) : null)));
  const ander = data.wrakke.filter((w) => !stories.includes(w)).sort((a, b) => a.jaar - b.jaar);
  /** Die eerste deel: ’n boekrak met die belangrikste stories, en die ander skepe as klein prentblokkies daaronder. */
  function rak(taal) {
    const t = T(), klaar = gelees();
    return [balk(taal, "stories"),
      el("header", { class: "kop" }, el("h1", { text: t.naam }), el("p", { class: "onder", text: t.onder }), nota()),
      el("ol", { class: "boeke", "aria-label": t.rak[0] }, ...stories.map((w) => el("li", {}, boek(w, klaar)))),
      el("section", { class: "nogskepe", "aria-labelledby": "nogkop" }, el("h2", { id: "nogkop", text: t.nog }), el("ul", {}, ...ander.map((w) => el("li", {}, el("a", { href: `#${w.id}` }, skildery(w.id, null, "240px"), el("b", { text: w.naam ?? t.wrakke[w.id].naam }), el("small", { text: String(w.jaar) })))))),
      el("section", { class: "oor", "aria-labelledby": "oorkop" }, el("h2", { id: "oorkop", text: t.bronkop }), el("p", { text: t.bronsê }), el("p", { text: t.proef }), el("p", { class: "telnota", text: t.tel }))];
  }

  /** Die tweede deel: al die speletjies as kentekens. Elkeen maak in sy eie storie oop, want daar hoort dit. */
  function speletjies(taal) {
    const t = T(), verdien = kentekens();
    const spel = sonar({
      T: t, wrakke: stories.filter((w) => w.soek !== false),
      gevind: (id) => stoor("gevind", [...gevindes().add(id)].join(",")),
      storie: (id) => { blad.querySelector(".maaktoe").click(); setTimeout(() => { location.hash = id; }, 220); }, // eers moet die laag klaar toemaak
    });
    const kaart = volspel({ inhoud: spel.inhoud, woorde: t.spel, eers: spel.begin, prent: "" });
    kaart.classList.add("netlaag"); // die kenteken is die knoppie; van die kaart wys net die laag
    hou(kaart, "soek");
    const lys = [{ soort: "soek", id: "soek", titel: t.spel.title, onder: t.spel.text }, ...(duikdata.wys ? [{ soort: "duiker", id: "duiker", adres: "#duikersboek", titel: t.duikboek.titel, onder: t.duikboek.onder }] : []), ...SPELE.flatMap((soort) => data.wrakke.filter((w) => w[soort]).map((w) => ({ soort, id: w.id, titel: t[soort].title, onder: skipnaam(w) })))];
    const totaal = el("p", { class: "totaal" }), rooster = el("ul", { class: "speletjies" });
    const wys = () => {
      const tel = lys.map((x) => sterre(x.soort, x.id)), n = tel.reduce((a, b) => a + b, 0);
      totaal.replaceChildren(ikoon("ster"), el("b", { text: `${n}` }), el("span", { text: vul(t.sterre[1], { n: lys.length * 3 }) }));
      rooster.replaceChildren(...lys.map((x, i) => {
        const soek = x.soort === "soek", e = el(soek ? "button" : "a", { class: `medalje${tel[i] ? " gewen" : ""}${soek ? " soekmedalje" : x.adres ? " boekmedalje" : ""}`, href: soek ? null : x.adres ?? `#${x.id}`, type: soek ? "button" : null },
          el("span", { class: "skyf" }, kenteken(x.id), tel[i] ? null : ikoon("speel")), el("span", { class: "medaljeteks" }, sterry(tel[i]), el("b", { text: x.titel }), el("small", { text: x.onder })));
        e.addEventListener("click", () => { if (soek) kaart.querySelector(".beginspel").click(); else if (!x.adres) speelNou = true; });
        return el("li", {}, e);
      }));
    };
    wys();
    kaart.querySelector("dialog").addEventListener("close", () => { wys(); rooster.querySelector(".soekmedalje").focus({ preventScroll: true }); });
    return [balk(taal, "speletjies"), el("header", { class: "kop" }, el("h1", { text: t.dele[1] }), el("p", { class: "onder", text: t.speletjies }), totaal), rooster, kaart];
  }

  const vondsry = (ids, teks) => el("a", { class: "vondsry", href: "#duikersboek" }, el("span", { class: "vondse" }, ...ids.map((v) => goedprent(v))), el("span", { text: teks }));
  /** Een stuk van ’n langer storie: ’n prent, ’n paar sinne, dalk iets om te leer, dalk vondse uit die duikersboek, en die bronne. */
  const deel = (d, x) => [x.prent && skildery(x.prent, "deelprent", "(max-width: 700px) 100vw, 580px"), d.prentsê && el("p", { class: "prentsê", text: d.prentsê }), el("h2", { class: "deelkop", text: d.kop }), ...d.teks.map((p) => el("p", { text: p })),
    d.weet && el("aside", { class: "weet" }, el("h3", { text: d.weet[0] }), el("p", { text: d.weet[1] })),
    x.vondse && duikdata.wys ? vondsry(x.vondse, T().duikna) : null,
    bronne(x.bronne)].filter(Boolean);

  function storieblad(w, taal) {
    const t = T(), s = t.wrakke[w.id];
    const kaarte = Object.entries({ bord, mis, kanon, ratte: ingenieur, myne: mynveer, storm: branders, duik }).filter(([soort]) => w[soort]).map(([soort, maak]) => {
      const d = maak({ T: t, wrak: w, tekste: s.duik, bronne, boek: vondse(duikdata, soort) });
      const kaart = volspel({ inhoud: d.inhoud, woorde: t[soort], opskrif: `${soort}kop`, eers: d.begin, stop: d.stop, prent: skildery(soort === "duik" ? `wrak-${w.romp}` : w.speelprent ?? `${soort}-${w.id}`) });
      if (soort !== "duik") hou(kaart, soort);
      if (soort === "storm") { // ná die duik: wat het jy gevind?
        const ry = el("div", { class: "naduik" }), wysry = () => { const het = vondse(duikdata, soort).het(); ry.replaceChildren(el("p", { class: "nota", text: t.storm.nota }), ...(het.length && duikdata.wys ? [vondsry(het, t.storm.kyk)] : [])); };
        wysry(); kaart.querySelector("dialog").addEventListener("close", wysry); kaart.naduik = ry;
      }
      return kaart;
    });
    const staat = el("p", { role: "status" });
    const wys = () => { const het = kentekens().has(w.id); staat.textContent = het ? t.kenteken.het : t.kenteken.hoe; blad.classList.toggle("verdien", het); };
    wys();
    if (w.kenteken) kaarte[0].addEventListener("spelklaar", () => { stoor("kentekens", [...kentekens().add(w.id)].join(",")); wys(); });
    const volgende = stories[(stories.indexOf(w) + 1) % stories.length], lig = w.uitgelig ?? [];
    const feite = (nommers) => el("ul", { class: "feite" }, ...nommers.map((i) => el("li", {}, el("p", { text: s.feite[i] }), bronne(w.feite[i]))));
    const speel = el("button", { class: "speelnou", type: "button" }, ikoon("speel"), t.speelnou);
    speel.addEventListener("click", () => kaarte[0].querySelector(".beginspel").click());
    stoor("gelees", [...gelees().add(w.id)].join(","));
    return [balk(taal, "stories", true), el("div", { class: "toneelkop" }, skildery(w.id, "groottoneel"), speel),
      el("header", { class: "kop" }, el("p", { class: "skipnaam", text: skipnaam(w) }), el("h1", { text: s.kop }), nota()),
      el("section", { class: "storie", "aria-label": t.storie }, ...s.storie.flatMap((d, i) => (typeof d === "string" ? [el("p", { text: d })] : deel(d, w.storie[i])))),
      kaarte[0], kaarte[0].naduik,
      w.kenteken && el("section", { class: "kenteken", "aria-labelledby": "kentekenkop" }, kenteken(w.id), el("div", {}, el("h2", { id: "kentekenkop", text: t.kenteken.kop }), el("p", { class: "skipkop", text: s.kenteken[0] }), staat, el("p", { text: s.kenteken[1] }))),
      lig.length ? el("section", { "aria-labelledby": "onthoukop" }, el("h2", { id: "onthoukop", text: t.onthou }), feite(lig)) : null,
      el("details", { class: "leesmeer" }, el("summary", { text: t.leesmeer }), ...kaarte.slice(1), w.feiteprent && skildery(w.feiteprent, "feiteprent"), feite(s.feite.map((_, i) => i).filter((i) => !lig.includes(i)))),
      el("a", { class: "volgende", href: `#${volgende.id}` }, skildery(volgende.id, null, KLEIN), el("span", {}, el("span", { class: "skipnaam", text: t.volgende }), el("span", { class: "skipkop", text: t.wrakke[volgende.id].kop }))),
      el("p", { class: "klein oor", text: t.proef })];
  }

  function teken() {
    const taal = woorde.taal, w = data.wrakke.find((x) => x.id === location.hash.slice(1)), kode = location.hash.match(/^#kas-(.+)$/)?.[1];
    if (kode) history.replaceState(history.state, "", "#duikersboek"); // ’n kode tel net een keer
    const boek = duikdata.wys && location.hash === "#duikersboek", speel = boek || location.hash === "#speletjies";
    document.documentElement.classList.remove("speloop");
    document.documentElement.classList.toggle("speeldeel", speel);
    document.documentElement.lang = taal;
    document.title = w ? `${T().wrakke[w.id].kop} – ${T().naam}` : boek ? `${T().duikboek.titel} – ${T().naam}` : speel ? `${T().dele[1]} – ${T().naam}` : T().naam;
    blad.replaceChildren(...(w ? storieblad(w, taal) : boek ? [balk(taal, "speletjies", "#speletjies"), ...duikboek({ T: T(), data: duikdata, kode, bronne, hou: (kaart) => hou(kaart, "duiker") })] : speel ? speletjies(taal) : rak(taal)).filter(Boolean));
  }
  if (history.state?.spel) history.back(); // herlaai terwyl ’n speletjie oop was: die speletjie se stap in die geskiedenis is nou leeg
  teken();
  let laaste = location.hash;
  addEventListener("popstate", () => { // vorentoe, terug en skakels; die speletjies se eie stappe hou dieselfde adres
    if (location.hash === laaste) return;
    teken();
    laaste = location.hash;
    scrollTo({ top: 0, behavior: "instant" });
    if (speelNou) blad.querySelector(".beginspel")?.click();
    speelNou = false;
  });
} catch (fout) {
  console.error(fout);
  // op stadige internet kan ou en nuwe lêers meng terwyl ’n nuwe weergawe inkom; sodra die nuwe dienswerker oorneem, laai weer
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
  blad.replaceChildren(el("p", { class: "nota", text: "Something went wrong while loading. Please refresh the page. / Iets het verkeerd gegaan. Maak die blad asseblief weer oop." }));
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch((fout) => console.warn(fout));
