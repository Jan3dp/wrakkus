// Die speurder: sit die leidrade van ’n skipbreuk in die regte volgorde. In die laaste vlak is party stories vals.
// Elke fout laat die kers korter brand. Is die kers uit, verloor jy die vlak. Daar is geen horlosie nie.
import { el, skildery } from "./gedeel.js";
import { skommel } from "./reels.js";
import { vlakpil } from "./ikone.js";
import { kanse, maakVel, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

const KANSE = 3;
// reeks: wat gebeur het, in volgorde. vals: wat nooit gebeur het nie.
const VLAKKE = [{ reeks: ["mis", "rif", "almal", "boere"] }, { reeks: ["mis", "rif", "kers", "boot", "almal", "boere"] },
  { reeks: ["mis", "rif", "kers", "boot", "almal", "boere", "verkoop"], vals: ["brand", "son"] }];

/** wrak.leidrade: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function speurder({ T, wrak, bronne }) {
  const W = T.leidrade;
  let vlak = 0, stap = 0, oor = 0, klaar = true, wag = null, plekke = [];
  const pille = VLAKKE.map((_, i) => {
    const b = vlakpil(i, W.vlakke[i]);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const prent = (id) => el("img", { src: `beelde/leidraad-${id}.svg`, alt: "", width: 120, height: 90 });
  const kers = el("div", { class: "speurkers", "aria-hidden": "true" }, el("i", { class: "vlam" }), el("i", { class: "was" }), el("i", { class: "voetjie" }));
  const reeks = el("ol", { class: "reeks" });
  const kaarte = el("div", { class: "leidrade", role: "group", "aria-label": W.title });
  const tafel = el("div", { class: "bordtoneel tafel" }, el("div", { class: "tydlyn" }, kers, reeks), kaarte);
  const sê = el("p", { class: "bordsê", role: "status" });
  const telbord = kanse(W.kanse);
  const vel = maakVel();
  const veld = el("div", { class: "bordspel speurspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), tafel, el("div", { class: "bordvoet" }, telbord.e, sê));

  function wysKans() {
    telbord.wys(oor);
    kers.style.setProperty("--was", String(oor / KANSE));
    kers.classList.toggle("uit", !oor);
  }
  function kies(id, b) {
    if (klaar || b.disabled) return;
    const V = VLAKKE[vlak], reg = V.reeks[stap];
    if (id !== reg) {
      oor -= 1;
      wysKans();
      klank.plas();
      b.classList.remove("skud");
      void b.offsetWidth; // begin die skud van voor af
      b.classList.add("skud");
      sê.textContent = W.vals[id] ?? W.nognie[reg];
      if (V.vals?.includes(id)) { b.disabled = true; b.classList.add("vals"); }
      if (oor) return;
      klaar = true;
      wag = setTimeout(() => wysEinde(true), 1900);
      return;
    }
    plekke[stap].append(prent(id), el("span", { class: "sr", text: W.gebeur[id] }));
    plekke[stap].classList.add("vol");
    stap += 1;
    klank.kraak();
    const na = b.nextElementSibling ?? b.previousElementSibling;
    b.remove();
    if (stap < V.reeks.length) {
      sê.textContent = vul(W.reg, { n: V.reeks.length - stap });
      na?.focus({ preventScroll: true });
      return;
    }
    klaar = true;
    sê.textContent = W.klaar;
    kaarte.querySelectorAll("button").forEach((k) => { k.disabled = true; k.classList.add("vals"); });
    klank.brander();
    wag = setTimeout(() => wysEinde(false), 1500);
  }
  function bou(v = vlak) {
    vlak = v;
    clearTimeout(wag);
    vel.hidden = true;
    veld.inert = false;
    klaar = false;
    stap = 0;
    oor = KANSE;
    wysKans();
    const V = VLAKKE[v];
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    plekke = V.reeks.map((_, i) => el("li", { "data-n": i + 1 }));
    reeks.replaceChildren(...plekke);
    kaarte.replaceChildren(...skommel([...V.reeks, ...(V.vals ?? [])]).map((id) => {
      const b = el("button", { class: "leidraad", type: "button", "data-leidraad": id }, prent(id), el("span", { text: W.gebeur[id] }));
      b.addEventListener("click", () => kies(id, b));
      return b;
    }));
    kaarte.classList.toggle("baie", V.reeks.length > 6);
    tafel.scrollTop = 0;
    sê.textContent = V.vals ? W.hoevals : W.hoe;
  }
  function wysEinde(verloor) {
    const b = wrak.leidrade[vlak];
    slot({ veld, vel, W, teks: verloor ? W.verloor : W.einde[vlak], verloor, laaste: vlak === VLAKKE.length - 1,
      prent: verloor ? skildery(`leidrade-${wrak.id}`, "heelbord") : el("img", { class: "heelbord", src: `beelde/kenteken-${wrak.id}.svg`, alt: "", width: 200, height: 200 }),
      bron: !verloor && b.length ? bronne(b) : null, verder: () => bou(vlak + 1), weer: () => bou() });
  }
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => {} };
}
