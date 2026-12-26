// Die werf het twee dele: die stories (die tuisblad, ’n boekrak in tydsvolgorde) en die speletjies (#speletjies).
// Elke wrak het sy eie bladsy by #<id>, byvoorbeeld ?taal=af#osprey vir ’n QR-kode.
import { el, laai, lees, skildery, stoor } from "./gedeel.js";
import { ikoon, ikoonknop, stelIkoon } from "./ikone.js";
import { ingenieur } from "./ingenieur.js";
import { kanon } from "./kanon.js";
import { klankAan, stelKlank } from "./klank.js";
import { bord } from "./bord.js";
import { duik } from "./duik.js";
import { mis } from "./mis.js";
import { mynveer } from "./myne.js";
import { redding } from "./redding.js";
import { sonar } from "./sonar.js";
import { volspel } from "./volspel.js";

const blad = document.getElementById("blad");
const lys = (sleutel) => new Set((lees(sleutel) ?? "").split(",").filter(Boolean));
const gevindes = () => lys("gevind"), kentekens = () => lys("kentekens"), gelees = () => lys("gelees");
const teenblad = (id, klas) => el("img", { src: `beelde/kenteken-${id}.svg`, alt: "", width: 200, height: 200, class: klas });
const KLEIN = "(max-width: 700px) 100vw, 480px";

try {
  const woorde = await import("./taal.js"); // hier, sodat ’n fout met die laai hieronder gevang word
  const { kiesTaal, kodes, name, T } = woorde;
  const data = await laai("inhoud/wrakke.json");

  /** Skakels na die bronne van een feit. */
  const bronne = (lys) => el("p", { class: "bron" }, `${T().bron} `, ...lys.flatMap((b, i) => [i ? ", " : "",
    data.bronne[b][1] ? el("a", { href: data.bronne[b][1], rel: "noopener", target: "_blank", text: data.bronne[b][0] }) : data.bronne[b][0]]));

  const skipnaam = (w) => `${w.naam ?? T().wrakke[w.id].naam}, ${w.jaar}`;

  function balk(taal, deel, terug) {
    const t = T();
    const klank = ikoonknop("klank", t.klank, "klankknop");
    const wysKlank = () => { stelIkoon(klank, klankAan() ? "klank" : "stil", t.klank); klank.setAttribute("aria-pressed", String(klankAan())); };
    wysKlank();
    klank.addEventListener("click", () => { stelKlank(!klankAan()); wysKlank(); });
    const oortjie = (naam, prent, href, woord) => el("a", { href, class: "oortjie", "aria-current": deel === naam ? (terug ? "true" : "page") : null }, ikoon(prent), el("span", { text: woord }));
    return el("div", { class: "balk" }, el("nav", { class: "dele", "aria-label": t.naam }, oortjie("stories", "storie", "#", t.dele[0]), oortjie("speletjies", "speel", "#speletjies", t.dele[1])), terug ? el("a", { class: "terug", href: "#", text: t.tuis }) : null,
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

  /** Die eerste deel: ’n boekrak. Die oop boek bo is die eerste storie wat jy nog nie gelees het nie. */
  function rak(taal) {
    const t = T(), klaar = gelees(), verdien = kentekens();
    const oop = stories.find((w) => !klaar.has(w.id)) ?? stories[0], s = t.wrakke[oop.id];
    return [balk(taal, "stories"),
      el("header", { class: "kop" }, el("h1", { text: t.naam }), el("p", { class: "onder", text: t.onder }), nota()),
      el("a", { class: "oopboek", href: `#${oop.id}` }, el("span", { class: "linkerblad" }, skildery(oop.id, null, "(max-width: 760px) 100vw, 560px")),
        el("span", { class: "regterblad" }, el("span", { class: "boekjaar", text: String(oop.jaar) }), el("strong", { text: s.kop }), el("span", { text: s.kort }), el("span", { class: "leesverder", text: klaar.has(oop.id) ? t.lees : klaar.size ? t.leesverder : t.beginhier }))),
      el("section", { class: "boekrak", "aria-labelledby": "rakkop" }, el("h2", { id: "rakkop", text: t.rak[0] }), el("p", { class: "groepteks", text: t.rak[1] }),
        el("ol", { class: "boeke" }, ...stories.map((w, i) => el("li", {}, el("a", { class: `boek lap${i % 5}`, href: `#${w.id}` },
          el("span", { class: "boekprent" }, skildery(w.id, null, "(max-width: 700px) 45vw, 240px"), w.kenteken && verdien.has(w.id) ? el("span", { class: "tuiskenteken", role: "img", "aria-label": t.kenteken.merk }, teenblad(w.id)) : null),
          el("span", { class: "boektitel", text: t.wrakke[w.id].kop }), el("span", { class: "boekskip" }, w.naam ?? t.wrakke[w.id].naam, el("b", { text: String(w.jaar) })), klaar.has(w.id) ? el("span", { class: "lint" }, el("span", { class: "sr", text: t.gelees })) : null))),
          ...Array.from({ length: (4 - (stories.length % 4)) % 4 }, (_, k) => el("li", { "aria-hidden": "true", class: k < stories.length % 2 ? null : "breed" })))), // die leë plek op die laaste rak
      el("section", { class: "oor", "aria-labelledby": "oorkop" }, el("h2", { id: "oorkop", text: t.bronkop }), el("p", { text: t.bronsê }), el("p", { text: t.proef }))];
  }

  /** Die tweede deel: al die speletjies bymekaar. Elkeen maak in sy eie storie oop, want daar hoort dit. */
  function speletjies(taal) {
    const t = T(), verdien = kentekens();
    const spel = sonar({
      T: t, wrakke: data.wrakke.filter((w) => w.soek !== false),
      gevind: (id) => stoor("gevind", [...gevindes().add(id)].join(",")),
      storie: (id) => { blad.querySelector(".maaktoe").click(); setTimeout(() => { location.hash = id; }, 220); }, // eers moet die laag klaar toemaak
    });
    const kaart = volspel({ inhoud: spel.inhoud, woorde: t.spel, opskrif: "spelkop", eers: spel.begin, prent: skildery("tuis") });
    kaart.classList.add("eerste");
    return [balk(taal, "speletjies"), el("header", { class: "kop" }, el("h1", { text: t.dele[1] }), el("p", { class: "onder", text: t.speletjies })), kaart,
      el("ul", { class: "speletjies" }, ...SPELE.flatMap((soort) => data.wrakke.filter((w) => w[soort]).map((w) => {
        const a = el("a", { href: `#${w.id}` }, skildery(`${soort}-${w.id}`, null, KLEIN), el("span", { class: `spelteen${verdien.has(w.id) ? "" : " dof"}` }, teenblad(w.id)), el("b", { text: t[soort].title }), el("small", { text: skipnaam(w) }));
        a.addEventListener("click", () => { speelNou = true; });
        return el("li", {}, a);
      })))];
  }

  function storieblad(w, taal) {
    const t = T(), s = t.wrakke[w.id];
    const kaarte = Object.entries({ bord, mis, kanon, ratte: ingenieur, myne: mynveer, redding, duik }).filter(([soort]) => w[soort]).map(([soort, maak]) => {
      const d = maak({ T: t, wrak: w, tekste: s.duik, bronne });
      return volspel({ inhoud: d.inhoud, woorde: t[soort], opskrif: `${soort}kop`, eers: d.begin, stop: d.stop, prent: skildery(soort === "duik" ? `wrak-${w.romp}` : `${soort}-${w.id}`) });
    });
    const kenteken = Boolean(w.kenteken), staat = el("p", { role: "status" });
    const wys = () => { const het = kentekens().has(w.id); staat.textContent = het ? t.kenteken.het : t.kenteken.hoe; blad.classList.toggle("verdien", het); };
    wys();
    if (kenteken) kaarte[0].addEventListener("spelklaar", () => { stoor("kentekens", [...kentekens().add(w.id)].join(",")); wys(); });
    const volgende = stories[(stories.indexOf(w) + 1) % stories.length];
    stoor("gelees", [...gelees().add(w.id)].join(","));
    return [balk(taal, "stories", true), skildery(w.id, "groottoneel"),
      el("header", { class: "kop" }, el("p", { class: "skipnaam", text: skipnaam(w) }), el("h1", { text: s.kop }), nota()),
      el("section", { class: "storie", "aria-label": t.storie }, ...s.storie.map((p) => el("p", { text: p }))),
      kaarte[0],
      kenteken && el("section", { class: "kenteken", "aria-labelledby": "kentekenkop" }, teenblad(w.id), el("div", {}, el("h2", { id: "kentekenkop", text: t.kenteken.kop }), el("p", { class: "skipkop", text: s.kenteken[0] }), staat, el("p", { text: s.kenteken[1] }))),
      ...kaarte.slice(1),
      el("section", { "aria-labelledby": "feitekop" }, el("h2", { id: "feitekop", text: t.feite }), w.feiteprent && skildery(w.feiteprent, "feiteprent"),
        el("ul", { class: "feite" }, ...s.feite.map((f, i) => el("li", {}, el("p", { text: f }), bronne(w.feite[i]))))),
      el("a", { class: "volgende", href: `#${volgende.id}` }, skildery(volgende.id, null, KLEIN), el("span", {}, el("span", { class: "skipnaam", text: t.volgende }), el("span", { class: "skipkop", text: t.wrakke[volgende.id].kop }))),
      el("p", { class: "klein oor", text: t.proef })];
  }

  function teken() {
    const taal = woorde.taal, w = data.wrakke.find((x) => x.id === location.hash.slice(1)), speel = location.hash === "#speletjies";
    document.documentElement.classList.remove("speloop");
    document.documentElement.classList.toggle("speeldeel", speel);
    document.documentElement.lang = taal;
    document.title = w ? `${T().wrakke[w.id].kop} – ${T().naam}` : speel ? `${T().dele[1]} – ${T().naam}` : T().naam;
    blad.replaceChildren(...(w ? storieblad(w, taal) : speel ? speletjies(taal) : rak(taal)).filter(Boolean));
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
