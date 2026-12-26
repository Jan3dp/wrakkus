// Die wrak-soektog, soos die ou speletjie met skepe op ruitjiespapier: kies ’n blok (B4), en hoor of dit raak of mis is.
// Raak wys groot op die bord. ’n Hele skip se naam wys net kort bo-oor die bord, en eers aan die einde kom al die skepe met hul prente.
// Oop water kos niks, maar tref jy ’n seemyn, kos dit ’n lewe. Niks wys waar die myne is nie. Is die lewens op, wys ons waar alles gelê het.
// Die reëls self is in js/reels.js.
import { el, lees, stoor, skildery } from "./gedeel.js";
import { maakOefening, maakSpel, skommel, VLAKKE } from "./reels.js";
import { vanBo } from "./skip.js";
import { ikoon, ikoonknop, stelIkoon, vlakpil } from "./ikone.js";
import { kanse, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

/** T: die woorde. wrakke: { id, naam, jaar, soort }. gevind(id): vir die merk op die tuisblad. storie(id): gaan na die storie. */
export function sonar({ T, wrakke, gevind, storie }) {
  const spelle = {}; // elke vlak hou sy eie spel, sodat ’n mens kan wissel sonder om te verloor
  let vlak = null, spel = null, knoppies = [], randjies = [], besig = false, wag = null, mik = null;
  const letter = (k) => String.fromCharCode(65 + k), naam = (s) => `${letter(s % spel.n)}${Math.floor(s / spel.n) + 1}`; // A1, B4

  const hoe = el("p", { class: "hoe" });
  const bord = el("div", { class: "bord", role: "group" });
  const sê = el("p", { class: "spelsê", role: "status" });
  const lewe = kanse(T.lewens);
  const roep = el("div", { class: "roep", "aria-hidden": "true" }); // kort oor die bord: Raak!, of die skip se naam
  const vloot = el("div", { class: "vloot", role: "img" });
  const einde = el("div", { class: "spelklaar", hidden: true });
  const vel = el("div", { class: "vel", role: "dialog", "aria-modal": "true", "aria-label": T.spel.title, hidden: true });
  const pille = Object.keys(VLAKKE).map((v, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${T.vlakke[v].join(", ")}`);
    b.addEventListener("click", () => kies(v));
    return b;
  });
  const vlakke = el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille);
  const wysHoe = ikoonknop("vraag", T.leerweer, "help");
  wysHoe.addEventListener("click", () => { if (vlak === "leer") kies("klein"); else oefen(); });
  const speelveld = el("div", { class: "speelveld" }, vlakke, el("div", { class: "lewery" }, lewe.e, sê), el("div", { class: "bordraam" }, bord, roep), vloot, einde, hoe, wysHoe, el("p", { class: "klein", text: T.nuweplek }));

  function nuut(v) {
    const s = maakSpel(v);
    s.name = skommel(wrakke).slice(0, s.wrakke.length);
    spelle[v] = s;
  }
  function kies(v) {
    stoor("geleer", "ja");
    if (!spelle[v] || spelle[v].verloor() || spelle[v].klaar()) nuut(v);
    begin(v, spelle[v], T.hoe);
    Object.keys(VLAKKE).forEach((x, i) => pille[i].setAttribute("aria-pressed", String(x === v)));
    einde.hidden = true;
  }
  function oefen() {
    begin("leer", { ...maakOefening(), name: [{ soort: "seil" }] }, T.leer[0]);
    einde.hidden = true;
    wysTeiken();
  }
  function begin(v, s, wat) {
    vlak = v;
    spel = s;
    speelveld.classList.toggle("leer", v === "leer");
    clearTimeout(wag);
    roep.replaceChildren();
    besig = false;
    vlakke.hidden = vloot.hidden = v === "leer";
    wysHoe.hidden = false;
    stelIkoon(wysHoe, v === "leer" ? "speel" : "vraag", v === "leer" ? T.leerskip : T.leerweer);
    if (v === "leer") hoe.textContent = wat;
    else hoe.replaceChildren(el("span", { class: "sr", text: wat }), el("span", { class: "sleutel", "aria-hidden": "true" }, ikoon("myn"), "−1", ikoon("hart")));
    sê.textContent = "";
    bou();
    verf();
  }
  const teiken = () => spel.pad?.find((s) => !spel.oop.has(s));
  function wysTeiken() {
    hoe.textContent = T.leer[spel.beurte];
    knoppies.forEach((b, s) => { b.classList.toggle("teiken", s === teiken()); b.tabIndex = s === teiken() ? 0 : -1; });
  }

  function bou() {
    const { n } = spel;
    bord.style.gridTemplateColumns = bord.style.gridTemplateRows = `.7fr repeat(${n}, 1fr)`;
    bord.setAttribute("aria-label", T.spel.title);
    const rand = (gebied, teks = "") => { const e = el("span", { class: "rand", "aria-hidden": "true", text: teks }); e.style.gridArea = gebied; return e; };
    randjies = [rand("1 / 1"), ...Array.from({ length: n }, (_, i) => [rand(`1 / ${i + 2}`, letter(i)), rand(`${i + 2} / 1`, String(i + 1))]).flat()];
    knoppies = Array.from({ length: n * n }, (_, s) => {
      const b = el("button", { class: "blok", type: "button", tabindex: s ? -1 : 0 });
      const ry = Math.floor(s / n), k = s % n;
      b.style.gridArea = `${ry + 2} / ${k + 2}`;
      // elke blok wys sy eie stukkie van een groot sandprent
      b.style.setProperty("--n", n);
      b.style.setProperty("--px", `${(k / (n - 1)) * 100}%`);
      b.style.setProperty("--py", `${(ry / (n - 1)) * 100}%`);
      b.dataset.s = s;
      b.addEventListener("click", (ev) => { if (!ev.detail) soek(s); }); // sleutelbord en skermleser; vingers en muis mik hier onder
      b.addEventListener("focus", () => { if (vlak !== "leer") knoppies.forEach((x) => { x.tabIndex = x === b ? 0 : -1; }); });
      b.addEventListener("keydown", (ev) => {
        const [dr, dk] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[ev.key] ?? [];
        if (dr === undefined) return;
        ev.preventDefault();
        if (ry + dr >= 0 && k + dk >= 0 && ry + dr < n && k + dk < n) knoppies[(ry + dr) * n + k + dk].focus();
      });
      return b;
    });
    bord.replaceChildren(...randjies, ...knoppies);
    spel.wrakke.forEach((w, i) => { if (spel.heel(w)) wysWrak(i, false); });
  }

  function wysWrak(i, nuutGevind) {
    const { selle, af } = spel.wrakke[i], n = spel.n;
    const v = vanBo(selle.length, spel.name[i].soort, af);
    v.style.gridArea = `${Math.floor(selle[0] / n) + 2} / ${(selle[0] % n) + 2} / span ${af ? selle.length : 1} / span ${af ? 1 : selle.length}`;
    if (nuutGevind) v.classList.add(nuutGevind === "gemis" ? "gemis" : "nuut");
    bord.append(v);
  }

  function wysMyn(b, s) {
    b.className = `blok oop seemyn${spel.geraak.has(s) ? " geraak" : ""}`;
    b.replaceChildren(ikoon("myn"));
    b.setAttribute("aria-label", `${naam(s)}, ${T.selmyn}`);
  }
  /** Aan die einde: wys ook die myne wat niemand gekry het nie. */
  const wysMyne = () => knoppies.forEach((b, s) => { if (spel.isMyn(s)) wysMyn(b, s); });

  function verf() {
    knoppies.forEach((b, s) => {
      if (!spel.oop.has(s)) { b.setAttribute("aria-label", `${naam(s)}, ${T.toe}`); return; }
      if (spel.isMyn(s)) { wysMyn(b, s); return; }
      const i = spel.by(s);
      b.className = `blok oop ${i < 0 ? "mis" : spel.heel(spel.wrakke[i]) ? "heel" : "raak"}`;
      b.setAttribute("aria-label", `${naam(s)}, ${i < 0 ? T.selleeg : T.selwrak}`);
    });
    lewe.wys(Math.max(0, spel.lewens));
    if (vlak === "leer") return;
    vloot.setAttribute("aria-label", vul(T.teller, { a: spel.wrakke.filter(spel.heel).length, b: spel.wrakke.length }));
    vloot.replaceChildren(...spel.wrakke.map((w, i) => {
      const e = el("span", { class: spel.heel(w) ? "gekry" : null }, vanBo(w.selle.length, spel.name[i].soort, false), el("small", { text: spel.heel(w) ? spel.name[i].naam : "?" }));
      e.style.setProperty("--l", w.selle.length);
      return e;
    }));
  }

  // Mik: druk op die bord, skuif na die regte blok, en laat los om te soek.
  function mikOp(ev) {
    const b = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".blok");
    const s = b && bord.contains(b) ? Number(b.dataset.s) : null;
    if (mik.s === s) return;
    mik.s = s;
    knoppies.forEach((x, i) => x.classList.toggle("mik", i === s && !spel.oop.has(s)));
    if (s !== null && !spel.oop.has(s)) sê.textContent = naam(s);
  }
  bord.addEventListener("pointerdown", (ev) => {
    if (besig || ev.button || !spel) return;
    mik = { id: ev.pointerId, s: null };
    bord.setPointerCapture(ev.pointerId);
    mikOp(ev);
  });
  bord.addEventListener("pointermove", (ev) => { if (mik?.id === ev.pointerId) mikOp(ev); });
  for (const soort of ["pointerup", "pointercancel"]) bord.addEventListener(soort, (ev) => {
    if (mik?.id !== ev.pointerId) return;
    const { s } = mik;
    mik = null;
    knoppies.forEach((x) => x.classList.remove("mik"));
    if (soort === "pointerup" && s !== null) soek(s);
  });

  function soek(s) {
    if (besig || spel.oop.has(s) || spel.verloor() || (vlak === "leer" && s !== teiken())) return;
    besig = true; // eers die pieng, dan die antwoord
    knoppies[s].classList.add("pieng");
    sê.textContent = `${naam(s)} …`;
    wag = setTimeout(() => { besig = false; antwoord(s); }, 420);
  }
  /** Wys kort iets oor die bord. Dit keer niemand om verder te speel nie. s: die blok waar dit hoort, of null vir die middel. */
  function skree(e, s = null) {
    if (s !== null) { const n = spel.n, k = s % n, ry = Math.floor(s / n); e.style.left = `${Math.min(84, Math.max(20, ((k + 1.2) / (n + 0.7)) * 100))}%`; e.style.top = `${((ry + 0.7) / (n + 0.7)) * 100}%`; e.classList.toggle("onder", ry < 1); }
    roep.replaceChildren(e);
  }
  const skud = (klas) => { bord.classList.remove("ruk", "groter"); bord.getBoundingClientRect(); bord.classList.add(klas); };
  function antwoord(s) {
    const uit = spel.soek(s);
    verf();
    if (uit.heel) { klank.brander(); wysWrak(uit.wrak, true); } else if (uit.myn) klank.brander(); else if (uit.wrak >= 0) klank.kraak(); else klank.plas();
    if (uit.heel) { skud("groter"); navigator.vibrate?.([60, 50, 60, 50, 140]); } else if (uit.wrak >= 0) { skud("ruk"); navigator.vibrate?.(90); }
    if (uit.wrak >= 0 && !uit.heel) { knoppies[s].classList.add("nou"); skree(el("b", { class: "raakwoord", text: T.raak }), s); }
    if (vlak === "leer") {
      if (!uit.heel) { wysTeiken(); knoppies[teiken()].focus({ preventScroll: true }); return; }
      hoe.textContent = T.leerklaar;
      const nou = ikoonknop("speel", T.leernou);
      nou.addEventListener("click", () => kies("klein"));
      einde.replaceChildren(nou);
      einde.hidden = false;
      wysHoe.hidden = true;
      nou.focus({ preventScroll: true });
      return;
    }
    if (uit.heel) {
      const w = spel.name[uit.wrak];
      gevind(w.id);
      sê.textContent = w.naam;
      skree(el("div", { class: "skipvlag" }, skildery(w.id, null, "160px"), el("span", {}, el("small", { text: T.gevind }), el("b", { text: w.naam }))));
      if (!spel.klaar()) return; // speel net aan
      wysMyne();
      besig = true;
      wag = setTimeout(() => { besig = false; wysVloot(); }, 2100);
      return;
    }
    sê.textContent = `${naam(s)}: ${uit.myn ? T.myn : uit.wrak >= 0 ? T.raak : T.leeg}`;
    if (uit.myn) knoppies[s].classList.add("pieng");
    if (!spel.verloor()) return;
    sê.textContent = T.op;
    wysMyne();
    spel.wrakke.forEach((w, i) => { if (!spel.heel(w)) wysWrak(i, "gemis"); });
    besig = true;
    wag = setTimeout(() => {
      besig = false;
      slot({ veld: speelveld, vel, W: { ...T.spel, probeer: T.bord.probeer }, teks: T.verloor, verloor: true, laaste: true, bron: null,
        prent: skildery("myne-helmspey"), weer: () => { vel.hidden = true; speelveld.inert = false; nuut(vlak); kies(vlak); } });
    }, 2600);
  }

  /** Die einde: al die skepe wat jy gekry het, elk met sy prent, naam en jaar. ’n Prent maak sy storie oop. */
  function wysVloot() {
    const sleutel = `beste:${vlak}`, vorige = Number(lees(sleutel)) || Infinity, vlakname = Object.keys(VLAKKE), na = vlakname[vlakname.indexOf(vlak) + 1];
    if (spel.beurte < vorige) stoor(sleutel, String(spel.beurte));
    const toe = (dan) => () => { vel.hidden = true; speelveld.inert = false; vel.classList.remove("vlootvel"); dan(); };
    const weer = ikoonknop("weer", T.weer, na ? "groot lig" : "groot");
    weer.addEventListener("click", toe(() => kies(vlak)));
    const verder = na ? ikoonknop("speel", T.spel.meer) : null;
    verder?.addEventListener("click", toe(() => kies(na)));
    vel.classList.remove("verloor");
    vel.classList.add("vlootvel");
    vel.replaceChildren(el("h2", { text: T.klaar }), el("ul", { class: "vlootprente" }, ...spel.name.map((w) => {
      const k = el("button", { type: "button" }, skildery(w.id, null, "(max-width: 700px) 45vw, 300px"), el("b", { text: w.naam }), el("small", { text: String(w.jaar) }));
      k.addEventListener("click", toe(() => storie(w.id)));
      return el("li", {}, k);
    })), el("p", { text: `${vul(T.beurte, { n: spel.beurte })} ${spel.beurte < vorige ? T.nuwebeste : vul(T.beste, { n: vorige })}` }), el("div", { class: "knopry" }, verder, weer));
    speelveld.inert = true;
    vel.hidden = false;
    vel.scrollTop = 0;
    speelveld.dispatchEvent(new Event("spelklaar", { bubbles: true }));
    (verder ?? weer).focus({ preventScroll: true });
  }

  return { inhoud: [speelveld, vel], begin: () => { klank.vooraf(); if (lees("geleer")) kies("klein"); else oefen(); } };
}
