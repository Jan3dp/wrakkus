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

/** Een duik se dinge: watter om weg te steek, en waar om dit te bêre. soort: "storm" vir die duik in Algoabaai, anders die eerste duik. sopas(ids): wat nuut is. */
export function vondse(data, soort, sopas = () => {}) {
  const ids = data.goed.filter((g) => g.duik === (soort === "storm" ? soort : undefined)).map((g) => g.id), het = (id) => lys("gevind").has(id) || lys("stempels").has(id);
  return {
    ids, het: () => ids.filter(het),
    kies: (n) => skommel([...skommel(ids.filter((i) => !het(i))), ...skommel(ids.filter(het))].slice(0, n)), // eers wat nog nie in die boek is nie
    bêre(nuwe) { sopas(nuwe.filter((i) => !het(i))); by("gevind", nuwe); },
  };
}

/** data: inhoud/duikboek.json. kode: wat pas geskandeer is, of null. hou(kaart): tel die sterre. */
export function duikboek({ T, data, kode = null, bronne, hou }) {
  const B = T.duikboek, kaste = data.kaste !== "af", goed = data.goed.filter((g) => !g.duik), baai = data.goed.filter((g) => g.duik === "storm");
  const gevind = () => lys("gevind"), gestempel = () => lys("stempels"), oop = (id) => (kaste ? gestempel().has(id) : gevind().has(id));
  const het = (id) => gevind().has(id) || gestempel().has(id);
  let nuut = [];
  const spel = duiker({ T, boek: vondse(data, "duiker", (ids) => { nuut = [...nuut, ...ids]; }) });
  const kaart = volspel({ inhoud: spel.inhoud, woorde: T.duiker, opskrif: "duikerkop", eers: spel.begin, stop: spel.stop, prent: skildery("wrak-hout") });
  hou(kaart);
  const tel = el("p", { class: "boektel" }), gleuwe = el("ol", { class: "gleuwe" });
  const boek = el("section", { class: "duikboek", "aria-labelledby": "boekkop" }, el("h2", { id: "boekkop", text: B.binne }), tel, gleuwe);
  const baaitel = el("p", { class: "boektel" }), baaigleuwe = el("ol", { class: "gleuwe" });
  const baaiboek = el("section", { class: "duikboek baaiboek", "aria-labelledby": "baaikop" }, el("h2", { id: "baaikop", text: B.baai[0] }), baaitel, baaigleuwe);
  const baaiskakel = el("a", { class: "groot baaiskakel", href: "#storm-1902" }, B.baai[2]);
  const penning = el("section", { class: "kenteken grootkenteken" });
  const blad = el("dialog", { class: "boekblad", "aria-labelledby": "dingkop" });
  blad.addEventListener("click", (ev) => { if (ev.target === blad) blad.close(); });
  const stempel = () => el("span", { class: "stempel", role: "img", "aria-label": B.stempel }, el("span", { "aria-hidden": "true", text: "★" }));
  const vraag = () => el("span", { class: "vraag", "aria-hidden": "true", text: "?" });

  function wys(sopas = []) {
    const vol = goed.filter((x) => oop(x.id)).length;
    for (const [e, l] of [[tel, goed], [baaitel, baai]]) e.replaceChildren(vul(B.tel, { n: l.filter((x) => het(x.id)).length, m: l.length }), ...(kaste ? [el("br"), vul(B.stempels, { n: l.filter((x) => oop(x.id)).length, m: l.length })] : []));
    for (const [e, l] of [[gleuwe, goed], [baaigleuwe, baai]]) e.replaceChildren(...l.map((x) => {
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
      : kleur ? [el("p", { text: t.storie }), el("p", { text: t.meer }), bronne(x.bronne, data.bronne), ...(x.skip ? [el("p", {}, el("a", { href: `#${x.skip}`, text: B.storie }))] : [])]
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
  const lesse = el("section", { class: "seelesse" }, el("h2", { text: B.see[0] }), el("dl", {}, ...B.see[1].map(([a, b]) => el("div", {}, el("dt", { text: a }), el("dd", { text: b })))), bronne(data.see, data.bronne),
    el("div", { class: "vatles" }, el("h2", { text: B.vat[0] }), el("p", { text: B.vat[1] }), bronne(data.vat, data.bronne)));
  wys();
  kaart.querySelector("dialog").addEventListener("close", () => { // wys dadelik wat nuut in die boek is
    wys(nuut);
    const ry = kaste ? [] : goed.filter((x) => nuut.includes(x.id)); // sonder stempels is die ware storie self die beloning: blaai dadelik deur wat nuut is
    if (nuut.length) setTimeout(() => { boek.scrollIntoView({ block: "start" }); if (ry.length && blad.isConnected) maakOop(ry[0], true, ry.slice(1)); }, 260);
    nuut = [];
  });
  if (kode && kaste) {
    const x = data.goed.find((g) => g.kode === kode) ?? null;
    if (x) { by("stempels", [x.id]); wys([x.id]); }
    setTimeout(() => { if (blad.isConnected) maakOop(x, Boolean(x)); }, 60);
  }
  return [el("header", { class: "kop" }, el("h1", { text: B.titel }), el("p", { class: "onder", text: B.onder }), ...B.inleiding.map((p) => el("p", { class: "duikin", text: p })), el("p", { class: "duikin", text: B.wrak })), kaart, boek, penning, el("p", { class: "duikin baai-in", text: B.baai[1] }), baaiboek, el("p", { class: "baai-in" }, baaiskakel), lesse,
    data.kaste === "demo" ? el("p", { class: "nota", text: B.demo }) : null, blad];
}
