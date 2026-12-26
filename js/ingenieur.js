// Die ingenieur: sit ratte op die asse sodat die enjin die skroef draai. Raak die tande nie, of is ’n rat te groot, draai niks.
// In die laaste vlak moet die skroef vinniger as die enjin draai. Elke toets kos stoom. Is die stoom op, verloor jy die vlak.
import { el, skildery } from "./gedeel.js";
import { skommel } from "./reels.js";
import { ikoonknop, vlakpil } from "./ikone.js";
import { kanse, maakVel, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

const NS = "http://www.w3.org/2000/svg";
const vorm = (n, a = {}, ...kinders) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...kinders); return e; };
const stil = matchMedia("(prefers-reduced-motion: reduce)");
const KANSE = 3, DRAAI = Math.PI * 2;
// ry: die ratte van enjin tot skroef, in tande. Die asse staan so ver uitmekaar dat net die regte som van tande raak.
// los: watter plekke leeg begin. ekstra: ratte wat ook in die kis lê. doel: hoeveel keer die skroef vir elke draai van die enjin moet draai.
const LEGKAARTE = [
  [{ ry: [20, 12, 10], los: [1], ekstra: [8, 18] }, { ry: [22, 16, 8], los: [1], ekstra: [10, 22] }, { ry: [18, 9, 12], los: [1], ekstra: [15, 6] }],
  [{ ry: [20, 12, 16, 9], los: [1, 2], ekstra: [8, 20] }, { ry: [18, 15, 10, 12], los: [1, 2], ekstra: [7, 20] }, { ry: [22, 9, 14, 8], los: [1, 2], ekstra: [18, 6] }],
  [{ ry: [27, 9], los: [0, 1], ekstra: [12, 18, 18, 24], doel: 3 }, { ry: [24, 12], los: [0, 1], ekstra: [9, 18, 18, 27], doel: 2 }, { ry: [32, 8], los: [0, 1], ekstra: [10, 20, 20, 30], doel: 4 }],
];

/** Die omtrek van ’n rat met n tande. k: eenhede per tand in die straal, sodat alle ratte se tande ewe groot is. */
export function ratvorm(n, k) {
  const s = n * k, uit = s + k * 0.85, in_ = s - k * 1.05, stap = DRAAI / n, P = [];
  const punt = (q, h) => `${(q * Math.cos(h)).toFixed(2)} ${(q * Math.sin(h)).toFixed(2)}`;
  for (let i = 0; i < n; i++) { const h = i * stap; P.push(punt(in_, h - stap * 0.31), punt(uit, h - stap * 0.14), punt(uit, h + stap * 0.14), punt(in_, h + stap * 0.31)); }
  return `M${P.join("L")}Z`;
}
function rat(n, k, klas = "") {
  const s = n * k, speke = n > 10 ? Array.from({ length: 6 }, (_, i) => `M0 0L${(s * 0.72 * Math.cos((i * DRAAI) / 6)).toFixed(1)} ${(s * 0.72 * Math.sin((i * DRAAI) / 6)).toFixed(1)}`).join("") : "";
  const draai = vorm("g", {}, vorm("path", { class: "ratlyf", d: ratvorm(n, k) }), ...(speke ? [vorm("circle", { class: "ratgat", r: s * 0.76 }), vorm("path", { class: "speek", d: speke, "stroke-width": Math.max(3, k * 1.5) })] : []), vorm("circle", { class: "merkie", cx: s * 0.86, r: Math.max(1.6, k * 0.45) }));
  const naaf = Math.max(k * 3.4, 11);
  return { e: vorm("g", { class: `rat ${klas}` }, draai, vorm("circle", { class: "naaf", r: naaf }), Object.assign(vorm("text", { "text-anchor": "middle", y: naaf * 0.38, "font-size": naaf * 1.12 }), { textContent: n })), draai };
}

const MERK = 5; // die meter loop van 0 tot 5 draaie
const meterhoek = (n) => ((Math.min(MERK + 0.4, n) / MERK) * 270 - 135) * (Math.PI / 180);
/** Die spoedmeter: hoeveel keer die skroef vir elke draai van die enjin draai. Die pers stuk is die doel. wys(n) stel die wyser. */
function meter(doel) {
  const punt = (r, h) => `${(r * Math.sin(h)).toFixed(1)} ${(-r * Math.cos(h)).toFixed(1)}`;
  const boog = (r, a, b) => `M${punt(r, meterhoek(a))}A${r} ${r} 0 0 1 ${punt(r, meterhoek(b))}`;
  const wyser = vorm("path", { class: "wyser", d: "M-5 12L0 -78L5 12Z" });
  const e = vorm("g", { class: "meter" }, vorm("circle", { class: "meterring", r: 100 }), vorm("circle", { class: "metergesig", r: 86 }), vorm("path", { class: "meterdoel", d: boog(74, doel - 0.36, doel + 0.36) }),
    ...Array.from({ length: MERK + 1 }, (_, i) => Object.assign(vorm("text", { class: i === doel ? "doelgetal" : "", "text-anchor": "middle", x: 46 * Math.sin(meterhoek(i)), y: 9 - 46 * Math.cos(meterhoek(i)) }), { textContent: i })),
    wyser, vorm("circle", { class: "wyserpen", r: 10 }));
  const wys = (n) => wyser.setAttribute("transform", `rotate(${((meterhoek(n) * 180) / Math.PI).toFixed(1)})`);
  wys(0);
  return { e, wys };
}

/** wrak.ratte: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function ingenieur({ T, wrak, bronne }) {
  const W = T.ratte;
  let vlak = 0, L = null, asse = [], kis = [], gekies = null, oor = 0, besig = false, wag = null, loop = 0, plan = null, vorige = [-1, -1, -1], sleep = null, hoeke = [], gehaal = 0;
  const pille = W.vlakke.map((naam, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${naam}`);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const sv = vorm("svg", { class: "bordtoneel enjinkamer", role: "group", "aria-label": W.title });
  const sê = el("p", { class: "bordsê", role: "status" });
  const lade = el("div", { class: "ratkis", role: "group", "aria-label": W.kis });
  const stoom = ikoonknop("stoom", W.toets, "groot stoom");
  const telbord = kanse(W.kanse, "stoom");
  const vel = maakVel();
  const opdrag = el("div", { class: "opdrag", hidden: true }); // die doel, groot, voordat ’n mens begin
  const veld = el("div", { class: "bordspel kanonspel ratspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), sv, opdrag, telbord.e, el("div", { class: "bordvoet" }, sê, lade, stoom));

  /** Waar die asse staan: in ’n sagte sigsag, so groot as wat die toneel toelaat. */
  function skik() {
    const w = sv.clientWidth, h = sv.clientHeight;
    if (!w || !h || !L) return;
    const smal = w / h < 1.1, B = Math.max(480, Math.min(900, w * 1.35)), H = (B * h) / w, hoek = smal ? 0.62 : 0.3;
    let x = 0, y = 0;
    const P = [[0, 0]];
    for (let i = 1; i < L.ry.length; i++) { const d = L.ry[i - 1] + L.ry[i], a = i % 2 ? hoek : -hoek; x += d * Math.cos(a); y += d * Math.sin(a); P.push([x, y]); }
    const groot = L.los.length === L.ry.length ? Math.max(...L.ry, ...L.ekstra) : 0; // plek vir die grootste rat wat hier kan kom
    const R = L.ry.map((n, i) => Math.max(n, L.los.includes(i) ? groot : 0) + 1);
    const [x0, x1] = [Math.min(...P.map((p, i) => p[0] - R[i])), Math.max(...P.map((p, i) => p[0] + R[i]))], [y0, y1] = [Math.min(...P.map((p, i) => p[1] - R[i])), Math.max(...P.map((p, i) => p[1] + R[i]))];
    const water = smal ? 62 : Math.min(105, H * 0.24, B * 0.12), bo = 44, onder = smal ? 2 * water + 14 : 14, regs = smal ? 10 : 2 * water + 24;
    const k = Math.min((B - 14 - regs) / (x1 - x0), (H - bo - onder) / (y1 - y0), 9);
    const mx = (B - regs + 6) / 2 - (k * (x0 + x1)) / 2, my = bo + (H - bo - onder) / 2 - (k * (y0 + y1)) / 2;
    asse.forEach((a, i) => { a.x = mx + P[i][0] * k; a.y = my + P[i][1] * k; });
    const mr = smal ? water : Math.min(water, (H - 2 * water - 44) / 2); // die meter staan langs die skroef, of bo hom
    plan = { B, H, k, skroef: smal ? [B - water - 14, H - water - 8] : [B - water - 14, L.doel ? H - water - 8 : H / 2], water, smal, meter: smal ? [mr + 14, H - mr - 8, mr] : [B - water - 14, mr + 10, mr] };
    sv.setAttribute("viewBox", `0 0 ${B} ${H.toFixed(0)}`);
    teken();
  }
  function teken() {
    if (!plan) return;
    const { B, H, k, skroef: [sx, sy], water: s } = plan, eind = asse.at(-1);
    plan.blad = vorm("g", {}, ...[0, 120, 240].map((d) => vorm("path", { class: "blad", d: `M0 0Q${-s * 0.42} ${-s * 0.42} ${-s * 0.1} ${-s * 0.8}Q${s * 0.36} ${-s * 0.62} 0 0Z`, transform: `rotate(${d})` })), vorm("circle", { class: "naaf", r: s * 0.15 }));
    asse.forEach((a, i) => {
      a.g = vorm("g", { class: "as", "data-as": i, transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})` });
      const vry = L.los.includes(i);
      if (a.n) {
        a.rat = rat(a.n, k, vry ? "los" : i ? "koper" : "yster");
        a.g.append(a.rat.e);
      } else {
        a.rat = null;
        a.g.append(vorm("circle", { class: "asring", r: Math.max(30, k * 6) }), vorm("circle", { class: "aspen", r: Math.max(6, k * 1.4) }));
      }
      if (vry) {
        a.g.setAttribute("tabindex", 0);
        a.g.setAttribute("role", "button");
        a.g.setAttribute("aria-label", a.n ? vul(W.haalaf, { n: a.n }) : vul(W.leeg, { n: i + 1 }));
        a.g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tikAs(i); sv.querySelector(`[data-as="${i}"]`)?.focus(); } });
      }
    });
    const ribbes = Array.from({ length: Math.ceil(B / 120) + 1 }, (_, i) => `M${i * 120 - 20} 0V${H}`).join("");
    sv.replaceChildren(vorm("rect", { class: "wand", width: B, height: H }), vorm("path", { class: "rib", d: ribbes }),
      vorm("path", { class: "dryfas", d: `M${eind.x} ${eind.y}L${sx} ${sy}` }),
      vorm("circle", { class: "patrys", cx: sx, cy: sy, r: s }), vorm("path", { class: "borrels", d: `M${sx - s * 0.7} ${sy + s * 0.5}h.1M${sx + s * 0.6} ${sy + s * 0.45}h.1M${sx + s * 0.45} ${sy - s * 0.62}h.1` }), vorm("g", { transform: `translate(${sx} ${sy})` }, plan.blad),
      ...asse.map((a) => a.g),
      Object.assign(vorm("text", { class: "naamplaat", x: Math.max(8, asse[0].x - 30), y: Math.min(H - 8, asse[0].y + ((asse[0].n || 12) + 3) * k + 12) }), { textContent: W.enjin }),
      Object.assign(vorm("text", { class: "naamplaat", x: sx, y: sy - s - 7, "text-anchor": "middle" }), { textContent: W.skroef }));
    if (L.doel) {
      const [x, y, r] = plan.meter;
      plan.wyser = meter(L.doel);
      plan.wyser.wys(gehaal); // hier het jy laas gekom
      sv.append(vorm("g", { transform: `translate(${x} ${y}) scale(${r / 100})` }, plan.wyser.e));
    }
    fases();
    draai(0);
  }
  /** Laat die tande van elke rat tussen die vorige een s’n val. */
  function fases() {
    hoeke = [0];
    for (let i = 1; i < asse.length; i++) {
      const a = asse[i - 1], b = asse[i];
      if (!a.n || !b.n) { hoeke[i] = 0; continue; }
      const f = Math.atan2(b.y - a.y, b.x - a.x), p = ((f - hoeke[i - 1]) * a.n) / DRAAI;
      hoeke[i] = f + Math.PI + ((p - 0.5) * DRAAI) / b.n;
    }
  }
  const pas = (i) => (asse[i].n && asse[i - 1].n ? Math.sign(asse[i].n + asse[i - 1].n - L.ry[i] - L.ry[i - 1]) : null); // 0: die tande raak net reg
  /** Hoeveel ratte van links af draai saam as die enjin loop. */
  function ketting() {
    if (!asse[0].n) return 0;
    let i = 1;
    while (i < asse.length && pas(i) === 0) i += 1;
    return i;
  }
  function draai(h, saam = asse.length) {
    asse.forEach((a, i) => {
      if (!a.rat) return;
      const g = i < saam ? h * (asse[0].n / a.n) * (i % 2 ? -1 : 1) : 0;
      a.rat.draai.setAttribute("transform", `rotate(${(((hoeke[i] + g) * 360) / DRAAI).toFixed(2)})`);
      if (i === asse.length - 1) plan.blad.setAttribute("transform", `rotate(${((g * 360) / DRAAI).toFixed(1)})`);
    });
  }

  function wysKis() {
    lade.replaceChildren(...kis.map((r) => {
      const b = el("button", { class: "ratkeuse", type: "button", "aria-pressed": String(r === gekies), "aria-label": vul(W.rat, { n: r.n }), disabled: r.op, "data-tande": r.n });
      const k = 23 / 22, p = vorm("svg", { viewBox: "-36 -36 72 72", "aria-hidden": "true" });
      p.append(rat(r.n, k, "los").e);
      b.append(p);
      b.addEventListener("click", () => { if (sleep?.weg || besig) return; tikRat(r); });
      b.addEventListener("pointerdown", (ev) => { if (!besig && !r.op && !ev.button) sleep = { r, b, id: ev.pointerId, x: ev.clientX, y: ev.clientY, weg: false }; });
      return b;
    }));
    stoom.disabled = besig || asse.some((a) => !a.n);
  }
  function tikRat(r) {
    const leeg = L.los.filter((i) => !asse[i].n);
    if (leeg.length === 1) { sit(r, leeg[0]); return; }
    gekies = gekies === r ? null : r;
    if (gekies) sê.textContent = W.waar;
    wysKis();
    lade.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }
  function sit(r, i) {
    haal(i);
    asse[i].n = r.n;
    asse[i].r = r;
    r.op = true;
    gekies = null;
    klank.kraak();
    teken();
    wysKis();
    if (!stoom.disabled) sê.textContent = W.gereed;
  }
  function haal(i) {
    if (asse[i].r) asse[i].r.op = false;
    asse[i].n = 0;
    asse[i].r = null;
  }
  function tikAs(i) {
    if (besig) return;
    if (gekies) { sit(gekies, i); return; }
    if (!asse[i].n) { sê.textContent = W.kies; return; }
    haal(i);
    sê.textContent = W.hoe;
    teken();
    wysKis();
  }
  // Sleep werk ook: die rat volg die vinger, en val op die naaste as.
  veld.addEventListener("pointermove", (ev) => {
    if (!sleep || sleep.verby || ev.pointerId !== sleep.id || (!sleep.weg && Math.hypot(ev.clientX - sleep.x, ev.clientY - sleep.y) < 9)) return;
    if (!sleep.weg) {
      sleep.weg = true;
      sleep.b.setPointerCapture(ev.pointerId);
      sleep.spook = sleep.b.firstChild.cloneNode(true);
      sleep.spook.classList.add("ratspook");
      veld.append(sleep.spook);
    }
    sleep.spook.style.transform = `translate(${ev.clientX - 40}px,${ev.clientY - 40}px)`;
  });
  function los(ev) {
    if (!sleep || ev.pointerId !== sleep.id) return;
    const { r, weg, spook } = sleep;
    sleep.verby = true;
    spook?.remove();
    if (weg && ev.type === "pointerup" && !besig) {
      const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(sv.getScreenCTM().inverse());
      const [d, i] = L.los.map((j) => [Math.hypot(asse[j].x - p.x, asse[j].y - p.y), j]).sort((a, b) => a[0] - b[0])[0];
      if (d < 90) sit(r, i);
    }
    setTimeout(() => { sleep = null; }, 0); // eers ná die klik wat die blaaier self stuur
  }
  veld.addEventListener("pointerup", los);
  veld.addEventListener("pointercancel", los);

  /** Wys die doel groot: een draai van die enjin moet soveel draaie van die skroef gee. */
  function wysOpdrag() {
    const n = L.doel, m = vorm("svg", { viewBox: "-104 -104 208 208", "aria-hidden": "true" }), M = meter(n);
    m.append(M.e);
    const skets = vorm("svg", { viewBox: "0 0 300 90", "aria-hidden": "true", class: "opdragskets" });
    const g = rat(12, 3.1, "yster"), blad = vorm("g", {}, ...[0, 120, 240].map((d) => vorm("path", { class: "blad", d: "M0 0Q-17 -17 -4 -32Q15 -25 0 0Z", transform: `rotate(${d})` })), vorm("circle", { class: "naaf", r: 6 }));
    g.e.querySelector("text").remove();
    skets.append(vorm("g", { transform: "translate(45 45)" }, g.e), Object.assign(vorm("text", { x: 96, y: 56 }), { textContent: "×1" }), Object.assign(vorm("text", { x: 137, y: 56 }), { textContent: "→" }), vorm("g", { transform: "translate(212 45)" }, vorm("circle", { class: "patrys", r: 38 }), blad), Object.assign(vorm("text", { class: "doelgetal", x: 256, y: 56 }), { textContent: `×${n}` }));
    const reg = ikoonknop("speel", W.begin, "groot");
    reg.addEventListener("click", () => { opdrag.hidden = true; veld.classList.remove("wag"); lade.querySelector("button")?.focus({ preventScroll: true }); });
    opdrag.replaceChildren(m, el("p", { text: vul(W.opdrag, { n }) }), skets, reg);
    opdrag.hidden = false;
    veld.classList.add("wag");
    M.wys(n);
    const t0 = performance.now(), leef = (nou) => { // die skroef draai n keer vir elke draai van die enjin
      if (opdrag.hidden || !opdrag.isConnected || !opdrag.contains(m)) return;
      const h = ((nou - t0) / 1000) * 80;
      g.draai.setAttribute("transform", `rotate(${h.toFixed(1)})`);
      blad.setAttribute("transform", `rotate(${(h * n).toFixed(1)})`);
      if (opdrag.clientWidth) requestAnimationFrame(leef);
    };
    if (!stil.matches) requestAnimationFrame(leef);
    reg.focus({ preventScroll: true });
  }

  function toets() {
    if (besig || asse.some((a) => !a.n)) return;
    besig = true;
    oor -= 1;
    telbord.wys(oor);
    wysKis();
    const saam = ketting(), heel = saam === asse.length, keer = asse[0].n / asse.at(-1).n, wen = heel && (!L.doel || keer === L.doel);
    const fout = heel ? (keer < L.doel ? W.stadig : W.vinnig) : pas(saam) < 0 ? W.gaping : W.knel;
    sê.textContent = W.loop;
    klank.kraak();
    const t0 = performance.now(), duur = heel ? 3400 : 1500, P = plan, spoed = (stil.matches ? 0.35 : 1.15) * DRAAI;
    if (!heel && pas(saam) > 0) asse[saam].g.classList.add("klem"); // te groot: die rat sit vas en niks draai nie
    const beweeg = (nou) => {
      const s = Math.min(duur, nou - t0) / 1000;
      if (plan === P && (heel || pas(saam) < 0)) draai(Math.max(0, s - 0.15) * spoed / Math.max(1, keer / 1.6), saam);
      if (L.doel && plan === P) { gehaal = heel ? keer * Math.min(1, s / 1.1) : 0; P.wyser.wys(gehaal); }
      if (nou - t0 < duur) { loop = requestAnimationFrame(beweeg); return; }
      if (wen) { klank.brander(); wysEinde(false); return; }
      sê.textContent = fout;
      asse.forEach((a) => a.g.classList.remove("klem"));
      klank.plas();
      if (!oor) { wag = setTimeout(() => wysEinde(true), 1900); return; }
      besig = false;
      wysKis();
    };
    loop = requestAnimationFrame(beweeg);
  }
  function bou(v = vlak) {
    vlak = v;
    clearTimeout(wag);
    cancelAnimationFrame(loop);
    vel.hidden = true;
    veld.inert = false;
    besig = false;
    gekies = null;
    gehaal = 0;
    oor = KANSE;
    telbord.wys(oor);
    const keuse = skommel(LEGKAARTE[v].map((_, i) => i)).find((i) => i !== vorige[v]); // nie twee keer agtermekaar dieselfde nie
    vorige[v] = keuse;
    L = LEGKAARTE[v][keuse];
    asse = L.ry.map((n, i) => ({ n: L.los.includes(i) ? 0 : n, r: null, x: 0, y: 0 }));
    kis = skommel([...L.los.map((i) => L.ry[i]), ...L.ekstra]).map((n) => ({ n, op: false }));
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    sê.textContent = L.doel ? vul(W.hoedoel, { n: L.doel }) : W.hoe;
    wysKis();
    skik();
    opdrag.hidden = true;
    veld.classList.remove("wag");
    if (L.doel) wysOpdrag();
  }
  function wysEinde(verloor) {
    slot({ veld, vel, W, teks: verloor ? W.verloor[vlak === 2 ? 1 : 0] : W.einde[vlak], verloor, laaste: vlak === LEGKAARTE.length - 1,
      prent: verloor ? skildery(`ratte-${wrak.id}`, "heelbord") : el("img", { class: "heelbord", src: `beelde/kenteken-${wrak.id}.svg`, alt: "", width: 200, height: 200 }),
      bron: verloor || !wrak.ratte[vlak].length ? null : bronne(wrak.ratte[vlak]), verder: () => bou(vlak + 1), weer: () => bou() });
  }
  sv.addEventListener("click", (ev) => { // die naaste as, want die toneel kan tussen druk en los oorgeteken word
    if (!plan || !L) return;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(sv.getScreenCTM().inverse());
    const [d, i] = L.los.map((j) => [Math.hypot(asse[j].x - p.x, asse[j].y - p.y), j]).sort((a, b) => a[0] - b[0])[0];
    if (d < Math.max(42, asse[i].n * plan.k)) tikAs(i);
  });
  stoom.addEventListener("click", toets);
  new ResizeObserver(() => { if (sv.clientWidth) skik(); }).observe(sv);
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => {} };
}
