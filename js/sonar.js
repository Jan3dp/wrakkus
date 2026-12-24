// Die wrak-soektog op die skerm: raak aan ’n blok, en die see wys wat daar lê.
// Geen tyd, straf of verloor nie. Die reëls self is in js/reels.js.
import { el, lees, stoor } from "./gedeel.js";
import { maakOefening, maakSpel, skommel, VLAKKE } from "./reels.js";
import { vanBo } from "./skip.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

/** T: die woorde. wrakke: { id, naam, jaar, soort }. gevind(id): vir die merk op die tuisblad. storie(id): gaan na die storie. */
export function sonar({ T, wrakke, gevind, storie }) {
  const spelle = {}; // elke vlak hou sy eie spel, sodat ’n mens kan wissel sonder om te verloor
  let vlak = null, spel = null, knoppies = [], randjies = [];

  const hoe = el("p", { class: "hoe" });
  const bord = el("div", { class: "bord", role: "group" });
  const sê = el("p", { class: "spelsê", role: "status" });
  const teller = el("p", { class: "teller" });
  const einde = el("div", { class: "spelklaar", hidden: true });
  const vel = el("div", { class: "vel", role: "dialog", "aria-modal": "true", "aria-labelledby": "velkop", hidden: true });
  const pille = Object.keys(VLAKKE).map((v) => {
    const b = el("button", { class: "pil", type: "button" }, el("b", { text: T.vlakke[v][0] }), el("small", { text: T.vlakke[v][1] }));
    b.addEventListener("click", () => kies(v));
    return b;
  });
  const vlakke = el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille);
  const wysHoe = el("button", { class: "skakel", type: "button" });
  wysHoe.addEventListener("click", () => { if (vlak === "leer") kies("klein"); else oefen(); });
  const speelveld = el("div", { class: "speelveld" }, vlakke, hoe, bord, sê, teller, einde, wysHoe, el("p", { class: "klein", text: T.nuweplek }));

  function nuut(v) {
    const s = maakSpel(v);
    s.name = skommel(wrakke).slice(0, s.wrakke.length);
    spelle[v] = s;
  }
  function kies(v) {
    stoor("geleer", "ja");
    if (!spelle[v]) nuut(v);
    begin(v, spelle[v], T.hoe[v]);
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
    vlakke.hidden = teller.hidden = v === "leer";
    wysHoe.textContent = v === "leer" ? T.leerskip : T.leerweer;
    hoe.textContent = wat;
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
    const { n, hulp } = spel, r = hulp === "rande" ? 1 : 0;
    bord.style.gridTemplateColumns = bord.style.gridTemplateRows = r ? `.7fr repeat(${n}, 1fr)` : `repeat(${n}, 1fr)`;
    bord.setAttribute("aria-label", T.spel.title);
    randjies = [];
    if (r) {
      const hoek = el("span", { class: "rand", "aria-hidden": "true" });
      hoek.style.gridArea = "1 / 1";
      randjies.push({ e: hoek });
      for (const kolom of [true, false]) for (let i = 0; i < n; i++) {
        const e = el("span", { class: "rand", role: "img" });
        e.style.gridArea = kolom ? `1 / ${i + 2}` : `${i + 2} / 1`;
        randjies.push({ e, i, kolom });
      }
    }
    knoppies = Array.from({ length: n * n }, (_, s) => {
      const b = el("button", { class: "blok", type: "button", tabindex: s ? -1 : 0 });
      const ry = Math.floor(s / n), k = s % n;
      b.style.gridArea = `${ry + 1 + r} / ${k + 1 + r}`;
      // elke blok wys sy eie stukkie van een groot sandprent
      b.style.setProperty("--n", n);
      b.style.setProperty("--px", `${(k / (n - 1)) * 100}%`);
      b.style.setProperty("--py", `${(ry / (n - 1)) * 100}%`);
      b.addEventListener("click", () => soek(s));
      b.addEventListener("focus", () => { if (vlak !== "leer") knoppies.forEach((x) => { x.tabIndex = x === b ? 0 : -1; }); });
      b.addEventListener("keydown", (ev) => {
        const [dr, dk] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[ev.key] ?? [];
        if (dr === undefined) return;
        ev.preventDefault();
        if (ry + dr >= 0 && k + dk >= 0 && ry + dr < n && k + dk < n) knoppies[(ry + dr) * n + k + dk].focus();
      });
      return b;
    });
    bord.replaceChildren(...randjies.map((x) => x.e), ...knoppies);
    spel.wrakke.forEach((w, i) => { if (spel.heel(w)) wysWrak(i, false); });
  }

  function wysWrak(i, nuutGevind) {
    const { selle, af } = spel.wrakke[i], n = spel.n, r = spel.hulp === "rande" ? 1 : 0;
    const v = vanBo(selle.length, spel.name[i].soort, af);
    v.style.gridArea = `${Math.floor(selle[0] / n) + 1 + r} / ${(selle[0] % n) + 1 + r} / span ${af ? selle.length : 1} / span ${af ? 1 : selle.length}`;
    if (nuutGevind) v.classList.add("nuut");
    bord.append(v);
  }

  /** Die hulp by ’n leë blok. Dit word oorgereken as ’n wrak klaar gevind is, want dan tel daardie een nie meer nie. */
  function verf() {
    const { n, hulp } = spel;
    knoppies.forEach((b, s) => {
      const plek = vul(T.sel, { r: Math.floor(s / n) + 1, k: (s % n) + 1 });
      if (!spel.oop.has(s)) { b.setAttribute("aria-label", `${plek}, ${T.toe}`); return; }
      const i = spel.by(s);
      b.className = "blok oop";
      if (i >= 0) {
        b.classList.add(spel.heel(spel.wrakke[i]) ? "heel" : "raak");
        b.setAttribute("aria-label", `${plek}, ${T.selwrak}`);
        return;
      }
      const d = hulp === "rande" ? null : spel.stappe(s);
      b.textContent = d && hulp === "getal" ? d : "";
      if (d && hulp === "kleur") b.classList.add(`ver${Math.min(d, 3)}`);
      b.setAttribute("aria-label", `${plek}, ${d ? wenk(d) : T.selleeg}`);
    });
    for (const { e, i, kolom } of randjies) {
      if (i === undefined) continue;
      const { almal, gevind: g } = spel.rand(i, kolom);
      e.textContent = almal;
      e.classList.toggle("vol", almal === g);
      e.setAttribute("aria-label", vul(kolom ? T.kolrand : T.ryrand, { r: i + 1, k: i + 1, n: almal }));
    }
    teller.textContent = vul(T.teller, { a: spel.wrakke.filter(spel.heel).length, b: spel.wrakke.length });
  }
  const wenk = (d) => (spel.hulp === "kleur" ? T.mis[Math.min(d, 3)] : d === 1 ? T.stap.een : vul(T.stap.meer, { n: d }));

  function soek(s) {
    if (vlak === "leer" && s !== teiken()) return;
    const uit = spel.soek(s);
    if (!uit) return;
    verf();
    knoppies[s].classList.add("pieng");
    if (uit.heel) { klank.brander(); wysWrak(uit.wrak, true); } else if (uit.wrak >= 0) klank.kraak(); else klank.plas();
    if (vlak === "leer") {
      if (!uit.heel) { wysTeiken(); knoppies[teiken()].focus({ preventScroll: true }); return; }
      hoe.textContent = T.leerklaar;
      wysHoe.textContent = T.leerweer;
      const nou = el("button", { class: "groot", type: "button", text: T.leernou });
      nou.addEventListener("click", () => kies("klein"));
      einde.replaceChildren(nou);
      einde.hidden = false;
      wysHoe.textContent = "";
      nou.focus({ preventScroll: true });
      return;
    }
    if (uit.heel) {
      gevind(spel.name[uit.wrak].id);
      wysVel(spel.name[uit.wrak], knoppies[s]);
      sê.textContent = T.gevind;
    } else sê.textContent = uit.wrak >= 0 ? T.raak : spel.hulp === "rande" ? T.leeg : wenk(spel.stappe(s));
  }

  function toeVel() {
    vel.hidden = true;
    speelveld.inert = false;
    if (spel.klaar()) wysEinde(true);
  }
  function wysVel(w, terug) {
    const t = T.wrakke[w.id];
    const verder = el("button", { class: "groot", type: "button", text: spel.klaar() ? T.spel.close : T.verder });
    verder.addEventListener("click", () => { toeVel(); if (!spel.klaar()) terug.focus({ preventScroll: true }); });
    const leesknop = el("button", { class: "groot lig", type: "button", text: T.lees });
    leesknop.addEventListener("click", () => { toeVel(); storie(w.id); });
    vel.replaceChildren(el("img", { src: `beelde/${w.id}.svg`, alt: "", width: 800, height: 500 }), el("div", { class: "velteks" },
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
    const weer = el("button", { class: "groot", type: "button", text: T.weer });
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
