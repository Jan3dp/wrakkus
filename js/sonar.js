// Die wrak-soektog, soos die ou speletjie met skepe op ruitjiespapier: kies ’n blok (B4), en hoor of dit raak of mis is.
// Oop water kos niks, maar tref jy ’n seemyn, kos dit ’n lewe. Niks wys waar die myne is nie. Is die lewens op, wys ons waar alles gelê het.
// Die reëls self is in js/reels.js.
import { el, lees, stoor, skildery } from "./gedeel.js";
import { maakOefening, maakSpel, skommel, VLAKKE } from "./reels.js";
import { vanBo } from "./skip.js";
import { ikoon, ikoonknop, stelIkoon, vlakpil } from "./ikone.js";
import { kanse, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

/** T: die woorde. wrakke: { id, naam, jaar, soort }. gevind(id): vir die merk op die tuisblad. storie(id): gaan na die storie. oprak(id): is sy storie op die rak? */
export function sonar({ T, wrakke, gevind, storie, oprak }) {
  const spelle = {}; // elke vlak hou sy eie spel, sodat ’n mens kan wissel sonder om te verloor
  let vlak = null, spel = null, knoppies = [], randjies = [], besig = false, wag = null, mik = null;
  const letter = (k) => String.fromCharCode(65 + k), naam = (s) => `${letter(s % spel.n)}${Math.floor(s / spel.n) + 1}`; // A1, B4

  const hoe = el("p", { class: "hoe" });
  const bord = el("div", { class: "bord", role: "group" });
  const sê = el("p", { class: "spelsê", role: "status" });
  const lewe = kanse(T.lewens);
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
  const speelveld = el("div", { class: "speelveld" }, vlakke, el("div", { class: "lewery" }, lewe.e, sê), bord, vloot, einde, hoe, wysHoe, el("p", { class: "klein", text: T.nuweplek }));

  function nuut(v) {
    const s = maakSpel(v);
    s.name = skommel(wrakke).slice(0, s.wrakke.length);
    spelle[v] = s;
  }
  function kies(v) {
    stoor("geleer", "ja");
    if (!spelle[v] || spelle[v].verloor()) nuut(v);
    begin(v, spelle[v], T.hoe);
    Object.keys(VLAKKE).forEach((x, i) => pille[i].setAttribute("aria-pressed", String(x === v)));
    wysEinde();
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
  function antwoord(s) {
    const uit = spel.soek(s);
    verf();
    if (uit.heel) { klank.brander(); wysWrak(uit.wrak, true); } else if (uit.myn) klank.brander(); else if (uit.wrak >= 0) klank.kraak(); else klank.plas();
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
      gevind(spel.name[uit.wrak].id);
      sê.textContent = T.gevind;
      if (spel.klaar()) wysMyne();
      besig = true;
      wag = setTimeout(() => { besig = false; wysVel(spel.name[uit.wrak], knoppies[s]); }, 900);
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

  function toeVel() {
    vel.hidden = true;
    speelveld.inert = false;
    if (spel.klaar()) wysEinde(true);
  }
  function wysVel(w, terug) {
    const t = T.wrakke[w.id];
    const verder = ikoonknop("speel", spel.klaar() ? T.spel.close : T.verder);
    verder.addEventListener("click", () => { toeVel(); if (!spel.klaar()) terug.focus({ preventScroll: true }); });
    const leesknop = ikoonknop("storie", T.lees, "groot lig");
    leesknop.addEventListener("click", () => { toeVel(); storie(w.id); });
    leesknop.hidden = !oprak(w.id);
    vel.classList.remove("verloor");
    vel.replaceChildren(skildery(w.id), el("div", { class: "velteks" },
      el("p", { class: "etiket", text: `${w.naam}, ${w.jaar}` }), el("h2", { id: "velkop", text: t.kop }), el("p", { text: t.kort }),
      el("div", { class: "knopry" }, verder, leesknop)));
    speelveld.inert = true;
    vel.hidden = false;
    vel.scrollTop = 0;
    verder.focus({ preventScroll: true });
  }

  function wysEinde(nou = false) {
    einde.hidden = !spel.klaar();
    if (einde.hidden) return;
    const sleutel = `beste:${vlak}`, vorige = Number(lees(sleutel)) || Infinity;
    if (spel.beurte < vorige) stoor(sleutel, String(spel.beurte));
    const weer = ikoonknop("weer", T.weer);
    weer.addEventListener("click", () => { nuut(vlak); kies(vlak); knoppies[0].focus({ preventScroll: true }); });
    einde.replaceChildren(el("p", { class: "eindkop", text: T.klaar }), el("p", { text: `${vul(T.beurte, { n: spel.beurte })} ${
      nou && spel.beurte < vorige ? T.nuwebeste : vul(T.beste, { n: Math.min(vorige, spel.beurte) })}` }), weer);
    sê.textContent = "";
    if (!nou) return;
    speelveld.dispatchEvent(new Event("spelklaar", { bubbles: true })); // eers dit: die Terug-knoppie vat plek
    weer.focus({ preventScroll: true });
    einde.scrollIntoView({ block: "end" });
  }

  return { inhoud: [speelveld, vel], begin: () => { klank.vooraf(); if (lees("geleer")) kies("klein"); else oefen(); } };
}
