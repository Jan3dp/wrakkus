// Die duikersboek: wat jy op ’n duik kry, kom as ’n grys prent met ’n leidraad in jou boek. Skandeer jy in die museum die kode by die kas (#kas-<kode>), kry die prent kleur, ’n goue stempel en die ware storie.
// kaste in inhoud/duikboek.json: "af" (die museum doen nie mee nie: wat jy vind, wys dadelik in kleur), "demo" (jy kan maak of jy skandeer, met ’n eerlike nota) of "aan" (regte kodes).
// Alles bly net op die foon self: duikboek:gevind en duikboek:stempels.
import { el, goedprent, kenteken, lees, skildery, stoor } from "./gedeel.js";
import { duiker } from "./duiker.js";
import { ikoonknop } from "./ikone.js";
import { vul } from "./taal.js";
import { volspel } from "./volspel.js";

const lys = (sleutel) => new Set((lees(`duikboek:${sleutel}`) ?? "").split(",").filter(Boolean));
const by = (sleutel, ids) => stoor(`duikboek:${sleutel}`, [...new Set([...lys(sleutel), ...ids])].join(","));
const skommel = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

/** data: inhoud/duikboek.json. kode: wat pas geskandeer is, of null. hou(kaart): tel die sterre. */
export function duikboek({ T, data, kode = null, bronne, hou }) {
  const B = T.duikboek, kaste = data.kaste !== "af", goed = data.goed;
  const gevind = () => lys("gevind"), gestempel = () => lys("stempels"), oop = (id) => (kaste ? gestempel().has(id) : gevind().has(id));
  const het = (id) => gevind().has(id) || gestempel().has(id);
  let nuut = [];
  const spel = duiker({ T, boek: {
    kies(n) { // eers wat nog nie in die boek is nie
      const ids = goed.map((g) => g.id);
      return skommel([...skommel(ids.filter((i) => !het(i))), ...skommel(ids.filter(het))].slice(0, n));
    },
    bêre(ids) { nuut = [...nuut, ...ids.filter((i) => !het(i))]; by("gevind", ids); },
  } });
  const kaart = volspel({ inhoud: spel.inhoud, woorde: T.duiker, opskrif: "duikerkop", eers: spel.begin, stop: spel.stop, prent: skildery("wrak-hout") });
  hou(kaart);
  const tel = el("p", { class: "boektel" }), gleuwe = el("ol", { class: "gleuwe" });
  const boek = el("section", { class: "duikboek", "aria-labelledby": "boekkop" }, el("h2", { id: "boekkop", text: B.binne }), tel, gleuwe);
  const penning = el("section", { class: "kenteken grootkenteken" });
  const blad = el("dialog", { class: "boekblad", "aria-labelledby": "dingkop" });
  blad.addEventListener("click", (ev) => { if (ev.target === blad) blad.close(); });
  const stempel = () => el("span", { class: "stempel", role: "img", "aria-label": B.stempel }, el("span", { "aria-hidden": "true", text: "★" }));
  const vraag = () => el("span", { class: "vraag", "aria-hidden": "true", text: "?" });

  function wys(sopas = []) {
    const n = goed.filter((x) => het(x.id)).length, vol = goed.filter((x) => oop(x.id)).length;
    tel.replaceChildren(vul(B.tel, { n, m: goed.length }), ...(kaste ? [el("br"), vul(B.stempels, { n: vol, m: goed.length })] : []));
    gleuwe.replaceChildren(...goed.map((x) => {
      const kry = het(x.id), kleur = oop(x.id);
      const k = el("button", { type: "button", class: ["gleuf", kry && "het", kleur && "kleur", sopas.includes(x.id) && "nuut"].filter(Boolean).join(" ") },
        el("span", { class: "raampie" }, kry ? goedprent(x.id) : vraag(), kleur && kaste ? stempel() : null),
        el("span", { text: kry ? B.goed[x.id].naam : B.leeg }), kry && !kleur ? el("span", { class: "sr", text: B.grys }) : null);
      k.addEventListener("click", () => maakOop(x));
      return el("li", {}, k);
    }));
    const p = kaste ? B.kenteken : B.kentekenaf, alles = vol === goed.length;
    penning.classList.toggle("het", alles);
    penning.replaceChildren(kenteken("duiker"), el("div", {}, el("h2", { text: p[0] }), el("p", { role: "status", text: alles ? p[2] : p[1] })));
  }
  const knop = (teks, klas, doen) => { const k = el("button", { class: klas, type: "button", text: teks }); k.addEventListener("click", doen); return k; };
  const raaisel = (t) => t.leidraad.replace(/\s[^.!?]*[.!?]$/, ""); // sonder die laaste sin, wat sê waar in die museum
  const volgende = (ry) => { const k = ikoonknop("speel", `${B.nog} (${ry.length})`); k.append(el("span", { text: String(ry.length), "aria-hidden": "true" })); k.addEventListener("click", () => maakOop(ry[0], true, ry.slice(1))); return k; };
  /** Een ding se bladsy. x is null as die kode verkeerd is. sopas: dit is nou net gestempel of gevind. ry: nuwe vondse wat hierna kom. */
  function maakOop(x, sopas = false, ry = []) {
    const t = x && B.goed[x.id], kry = x && het(x.id), kleur = x && oop(x.id), maakof = data.kaste === "demo" && kry && !kleur;
    const teks = !x ? [el("p", { text: B.onbekend })] : !kry ? [kaste ? null : el("p", { class: "leidraad", text: raaisel(t) }), el("p", { text: B.leeglang })]
      : kleur ? [el("p", { text: t.storie }), bronne(x.bronne, data.bronne), el("p", {}, el("a", { href: `#${x.skip}`, text: B.storie }))]
        : [el("p", { class: "leidraad", text: t.leidraad }), el("p", { text: B.soek })];
    blad.classList.toggle("sopas", sopas);
    blad.replaceChildren(...[
      x && el("div", { class: `grootding${kleur ? " kleur" : ""}` }, kry ? goedprent(x.id) : vraag(), kleur && kaste ? stempel() : null),
      el("h2", { id: "dingkop", tabindex: -1, text: !x ? B.titel : kry ? t.naam : B.leeg }), ...teks,
      maakof && el("p", { class: "nota", text: B.demo }),
      el("div", { class: "knopry" }, maakof ? knop(B.maakof, "groot", () => { by("stempels", [x.id]); wys(); maakOop(x, true); }) : null,
        ry.length ? volgende(ry) : null,
        kaste && sopas && !lees("sterre:duiker") ? knop(B.duik, "groot", () => { blad.close(); kaart.querySelector(".beginspel").click(); }) : null,
        knop(B.toe, "groot lig", () => blad.close())),
    ].filter(Boolean));
    if (!blad.open) blad.showModal();
    blad.querySelector("h2").focus({ preventScroll: true });
    blad.scrollTop = 0;
  }
  wys();
  kaart.querySelector("dialog").addEventListener("close", () => { // wys dadelik wat nuut in die boek is
    wys(nuut);
    const ry = kaste ? [] : goed.filter((x) => nuut.includes(x.id)); // sonder stempels is die ware storie self die beloning: blaai dadelik deur wat nuut is
    if (nuut.length) setTimeout(() => { boek.scrollIntoView({ block: "start" }); if (ry.length && blad.isConnected) maakOop(ry[0], true, ry.slice(1)); }, 260);
    nuut = [];
  });
  if (kode && kaste) {
    const x = goed.find((g) => g.kode === kode) ?? null;
    if (x) { by("stempels", [x.id]); wys([x.id]); }
    setTimeout(() => { if (blad.isConnected) maakOop(x, Boolean(x)); }, 60);
  }
  return [el("header", { class: "kop" }, el("h1", { text: B.titel }), el("p", { class: "onder", text: B.onder })), kaart, boek, penning,
    el("p", { class: "klein boeknota", text: B.wrak }), data.kaste === "demo" ? el("p", { class: "nota", text: B.demo }) : null, blad];
}
