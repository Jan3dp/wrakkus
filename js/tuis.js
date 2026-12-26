// Die werf: die tuisblad, en ’n bladsy vir elke wrak by #<id>, byvoorbeeld ?taal=af#osprey vir ’n QR-kode.
import { el, laai, lees, stoor } from "./gedeel.js";
import { ingenieur } from "./ingenieur.js";
import { kanon } from "./kanon.js";
import { klankAan, stelKlank } from "./klank.js";
import { bord } from "./bord.js";
import { duik } from "./duik.js";
import { mynveer } from "./myne.js";
import { redding } from "./redding.js";
import { sonar } from "./sonar.js";
import { speurder } from "./speurder.js";
import { volspel } from "./volspel.js";

const blad = document.getElementById("blad");
const lys = (sleutel) => new Set((lees(sleutel) ?? "").split(",").filter(Boolean));
const gevindes = () => lys("gevind"), kentekens = () => lys("kentekens");
const teenblad = (id, klas) => el("img", { src: `beelde/kenteken-${id}.svg`, alt: "", width: 200, height: 200, class: klas });
const prent = (naam, h = 500, klas = null) => el("img", { src: `beelde/${naam}.svg`, alt: "", width: 800, height: h, class: klas });

try {
  const woorde = await import("./taal.js"); // hier, sodat ’n fout met die laai hieronder gevang word
  const { kiesTaal, kodes, name, T } = woorde;
  const data = await laai("inhoud/wrakke.json");

  /** Skakels na die bronne van een feit. */
  const bronne = (lys) => el("p", { class: "bron" }, `${T().bron} `, ...lys.flatMap((b, i) => [i ? ", " : "",
    data.bronne[b][1] ? el("a", { href: data.bronne[b][1], rel: "noopener", target: "_blank", text: data.bronne[b][0] }) : data.bronne[b][0]]));

  const skipnaam = (w) => `${w.naam ?? T().wrakke[w.id].naam}, ${w.jaar}`;

  function balk(taal, terug) {
    const t = T();
    const klank = el("button", { class: "klankknop", type: "button", "aria-pressed": String(klankAan()), text: t.klank });
    klank.addEventListener("click", () => { stelKlank(!klankAan()); klank.setAttribute("aria-pressed", String(klankAan())); });
    return el("div", { class: "balk" }, terug ? el("a", { class: "terug", href: "#", text: t.tuis }) : null,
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

  const SPELE = ["bord", "leidrade", "kanon", "ratte", "myne", "redding"];
  let speelNou = false; // ’n speletjie wat op die tuisblad gekies is, gaan dadelik oop
  function speletjies() {
    const t = T();
    return el("section", { class: "speletjies", "aria-labelledby": "speletjieskop" }, el("h2", { id: "speletjieskop", text: t.speletjies[0] }), el("p", { class: "groepteks", text: t.speletjies[1] }),
      el("ul", {}, ...SPELE.flatMap((soort) => data.wrakke.filter((w) => w[soort]).map((w) => {
        const a = el("a", { href: `#${w.id}` }, teenblad(w.id), el("span", {}, el("b", { text: t[soort].title }), el("small", { text: skipnaam(w) })));
        a.addEventListener("click", () => { speelNou = true; });
        return el("li", {}, a);
      }))));
  }

  function tuisblad(taal) {
    const t = T(), het = gevindes(), verdien = kentekens(), merke = {};
    const spel = sonar({
      T: t, wrakke: data.wrakke.filter((w) => w.soek !== false),
      gevind: (id) => { stoor("gevind", [...gevindes().add(id)].join(",")); merke[id].hidden = false; },
      storie: (id) => { blad.querySelector(".maaktoe").click(); setTimeout(() => { location.hash = id; }, 220); }, // eers moet die laag klaar toemaak
    });
    const kaart = volspel({ inhoud: spel.inhoud, woorde: t.spel, opskrif: "spelkop", eers: spel.begin, prent: el("img", { src: "beelde/tuis.svg", alt: "", width: 900, height: 700 }) });
    kaart.classList.add("eerste");
    return [balk(taal), el("header", { class: "kop" }, el("h1", { text: t.naam }), el("p", { class: "onder", text: t.onder }), el("p", { class: "klein proef", text: t.proef }), nota()), kaart, speletjies(),
      ...Object.entries(t.groepe).map(([g, [kop, teks]]) => el("section", { "aria-labelledby": `kop-${g}` }, el("h2", { id: `kop-${g}`, text: kop }), el("p", { class: "groepteks", text: teks }), el("ul", { class: "skepe" }, ...data.wrakke.filter((w) => w.groep === g).map((w) => {
        merke[w.id] = el("span", { class: "merk", text: t.merk, hidden: !het.has(w.id) });
        return el("li", {}, el("a", { href: `#${w.id}` }, el("span", { class: "skipprent" }, prent(w.id), merke[w.id], w.kenteken && verdien.has(w.id) ? el("span", { class: "tuiskenteken", role: "img", "aria-label": t.kenteken.merk }, teenblad(w.id)) : null),
          el("span", { class: "skipkop", text: t.wrakke[w.id].kop }), el("span", { class: "skipnaam", text: skipnaam(w) })));
      })))),
      el("section", { class: "oor", "aria-labelledby": "oorkop" }, el("h2", { id: "oorkop", text: t.bronkop }), el("p", { text: t.bronsê }))];
  }

  function storieblad(w, taal) {
    const t = T(), s = t.wrakke[w.id];
    const kaarte = Object.entries({ bord, leidrade: speurder, kanon, ratte: ingenieur, myne: mynveer, redding, duik }).filter(([soort]) => w[soort]).map(([soort, maak]) => {
      const d = maak({ T: t, wrak: w, tekste: s.duik, bronne });
      return volspel({ inhoud: d.inhoud, woorde: t[soort], opskrif: `${soort}kop`, eers: d.begin, stop: d.stop, prent: prent(`${soort}-${w.id}`, 600) });
    });
    const kenteken = Boolean(w.kenteken), staat = el("p", { role: "status" });
    const wys = () => { const het = kentekens().has(w.id); staat.textContent = het ? t.kenteken.het : t.kenteken.hoe; blad.classList.toggle("verdien", het); };
    wys();
    if (kenteken) kaarte[0].addEventListener("spelklaar", () => { stoor("kentekens", [...kentekens().add(w.id)].join(",")); wys(); });
    const volgende = data.wrakke[(data.wrakke.indexOf(w) + 1) % data.wrakke.length];
    return [balk(taal, true), prent(w.id, 500, "groottoneel"),
      el("header", { class: "kop" }, el("p", { class: "skipnaam", text: skipnaam(w) }), el("h1", { text: s.kop }), nota()),
      el("section", { class: "storie", "aria-label": t.storie }, ...s.storie.map((p) => el("p", { text: p }))),
      kaarte[0],
      kenteken && el("section", { class: "kenteken", "aria-labelledby": "kentekenkop" }, teenblad(w.id), el("div", {}, el("h2", { id: "kentekenkop", text: t.kenteken.kop }), el("p", { class: "skipkop", text: s.kenteken[0] }), staat, el("p", { text: s.kenteken[1] }))),
      ...kaarte.slice(1),
      el("section", { "aria-labelledby": "feitekop" }, el("h2", { id: "feitekop", text: t.feite }),
        el("ul", { class: "feite" }, ...s.feite.map((f, i) => el("li", {}, el("p", { text: f }), bronne(w.feite[i]))))),
      el("a", { class: "volgende", href: `#${volgende.id}` }, prent(volgende.id), el("span", {}, el("span", { class: "skipnaam", text: t.volgende }), el("span", { class: "skipkop", text: t.wrakke[volgende.id].kop }))),
      el("p", { class: "klein oor", text: t.proef })];
  }

  function teken() {
    const taal = woorde.taal, w = data.wrakke.find((x) => x.id === location.hash.slice(1));
    document.documentElement.classList.remove("speloop");
    document.documentElement.lang = taal;
    document.title = w ? `${T().wrakke[w.id].kop} – ${T().naam}` : T().naam;
    blad.replaceChildren(...(w ? storieblad(w, taal) : tuisblad(taal)).filter(Boolean));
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
