// Skyfskiet: lig of sak die loop tot die koeël die drywende teiken tref. Elke skoot leer jou iets vir die volgende een.
// Geen mense of ander skepe nie, en geen horlosie nie. Is die koeëls op voordat al die teikens raak is, verloor jy die vlak.
import { el, skildery } from "./gedeel.js";
import { ikoon, ikoonknop, vlakpil } from "./ikone.js";
import { kanse, maakVel, slot } from "./slot.js";
import * as klank from "./klank.js";

const NS = "http://www.w3.org/2000/svg";
const vorm = (n, a = {}, ...kinders) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...kinders); return e; };
const stil = matchMedia("(prefers-reduced-motion: reduce)");
const RAD = Math.PI / 180, HOOG = 62, LOOP = 58; // die kanon se hoogte bo die water, en hoe lank die loop is
// teikens: hoeveel. wys: watter deel van die pad ’n mens vooraf sien. half: hoe breed raak is. wieg: hoeveel grade die skip rol. koeëls: hoeveel skote.
const VLAKKE = [{ teikens: 3, wys: 0.55, half: 0.055, wieg: 0, koeëls: 8 }, { teikens: 4, wys: 0, half: 0.045, wieg: 0, koeëls: 14 }, { teikens: 4, wys: 0, half: 0.06, wieg: 6, koeëls: 14 }];

/** Die pad van ’n koeël. ver: die verste skoot by 45 grade. Gee { t, punt(deel), land }, relatief tot die kanon op die water. */
export function skoot(grade, ver) {
  const h = grade * RAD, vx = Math.cos(h), vy = Math.sin(h), g = 1 / ver; // spoed 1, sodat sin(2h) / g die afstand is
  const bx = LOOP * vx, by = HOOG + LOOP * vy, t = (vy + Math.sqrt(vy * vy + 2 * g * by)) / g;
  return { t, punt: (d) => ({ x: bx + vx * t * d, y: by + vy * t * d - (g * (t * d) ** 2) / 2 }), land: bx + vx * t };
}

/** wrak.kanon: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function kanon({ T, wrak, bronne }) {
  const W = T.kanon;
  let vlak = 0, teiken = null, plan = null, besig = false, mis = 0, oor = 0, koeëls = 0, begin = 0, loop = 0, wag = null;
  const pille = VLAKKE.map((_, i) => {
    const b = vlakpil(i, W.vlakke[i]);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const sv = vorm("svg", { class: "bordtoneel see", role: "img", "aria-label": W.title });
  const sê = el("p", { class: "bordsê", role: "status" });
  const skuif = el("input", { type: "range", min: 5, max: 45, step: 1, value: 8, "aria-label": W.loop });
  const vuur = ikoonknop("vuur", W.skiet, "groot vuur");
  const telbord = kanse(W.kanse, "koeël");
  const vel = maakVel();
  const veld = el("div", { class: "bordspel kanonspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), sv, telbord.e,
    el("div", { class: "bordvoet" }, sê, el("label", { class: "skuif" }, ikoon("loop"), skuif), vuur));

  const wieg = () => (VLAKKE[vlak].wieg ? VLAKKE[vlak].wieg * Math.sin(((performance.now() - begin) / (stil.matches ? 5200 : 3600)) * Math.PI * 2) : 0);
  const grade = () => Number(skuif.value) + wieg();
  const na = (p) => [plan.k + p.x, plan.see - p.y];

  /** Teken die toneel nuut: op ’n foon is die see smaller, so die skoot trek korter. */
  function skik() {
    const b = sv.clientWidth, h = sv.clientHeight;
    if (!b || !h) return;
    const B = b / h < 1.1 ? 480 : 1000, H = (B * h) / b, see = H * 0.66, k = B === 480 ? 84 : 130;
    plan = { k, see, ver: (B - k - 96) / 1.12 };
    sv.setAttribute("viewBox", `0 0 ${B} ${H.toFixed(0)}`);
    const golf = (y, amp, klas) => vorm("path", { class: klas, d: `M-60 ${y}${`q25 ${-amp} 50 0t50 0`.repeat(Math.ceil(B / 100) + 2)}V${H + 60}H-60Z` });
    plan.pad = vorm("path", { class: "pad" });
    plan.merke = vorm("g");
    plan.loop = vorm("g", {}, vorm("path", { class: "loop", d: `M-20 -11Q-26 0 -20 11L${LOOP} 7V-7Z` }), vorm("path", { class: "band", d: "M-4 -10V10M22 -9V9" }), vorm("rect", { class: "loop", x: LOOP - 5, y: -9, width: 7, height: 18, rx: 2 }));
    plan.skip = vorm("g", {},
      vorm("path", { class: "dek", d: `M${-k - 30} -34H34Q58 -36 76 -50Q66 4 42 34H${-k - 30}Z` }), vorm("path", { class: "streep", d: `M${-k - 30} -20H36Q54 -22 70 -34` }),
      vorm("path", { class: "affuit", d: "M-30 -34L-22 -54H16L26 -34Z" }), vorm("circle", { class: "wiel", cx: -20, cy: -36, r: 8 }), vorm("circle", { class: "wiel", cx: 16, cy: -36, r: 8 }),
      vorm("g", { transform: `translate(0 ${-HOOG})` }, plan.loop));
    plan.teiken = vorm("g", { class: "skyf" });
    plan.koeël = vorm("circle", { class: "koeël", r: 7 });
    plan.koeël.style.display = "none";
    plan.rook = vorm("g", { class: "rook" });
    sv.replaceChildren(vorm("rect", { class: "lug", width: B, height: H }), vorm("circle", { class: "son", cx: B * 0.8, cy: see * 0.28, r: 26 }), golf(see - 6, 7, "agtergolf"), plan.pad,
      vorm("g", { transform: `translate(${k} ${see})` }, plan.skip), plan.teiken, golf(see + 14, 8, "voorgolf"), ...[[0.3, 0.45, 1], [0.42, 0.7, 0.8], [0.72, 0.5, -1.1], [0.86, 0.8, 0.9]].map(([x, y, s]) => vorm("path", { class: "vissie", d: "M-18 0Q0 -13 20 0Q0 13 -18 0ZM-16 0L-30 -9V9Z", transform: `translate(${B * x} ${see + 20 + (H - see - 20) * y}) scale(${s} ${Math.abs(s)})` })), plan.merke, plan.koeël, plan.rook);
    wysTeiken();
    verf();
  }
  function verf() {
    if (!plan) return;
    plan.skip.setAttribute("transform", `rotate(${(-wieg()).toFixed(2)})`);
    plan.loop.setAttribute("transform", `rotate(${-skuif.value})`);
    const deel = mis > 2 ? 0.92 : VLAKKE[vlak].wys, s = skoot(grade(), plan.ver); // sukkel iemand, wys ons die pad
    plan.pad.setAttribute("d", deel && !besig ? Array.from({ length: 25 }, (_, i) => `${i ? "L" : "M"}${na(s.punt((i / 24) * deel)).map((x) => x.toFixed(1)).join(" ")}`).join("") : "");
  }
  const half = () => Math.max(20, VLAKKE[vlak].half * plan.ver);
  const afstand = () => skoot(teiken.grade, plan.ver).land;
  function wysTeiken() {
    const x = plan.k + afstand(), h = half(), g = h * 0.8, y = plan.see;
    plan.teiken.replaceChildren(vorm("path", { class: "vlot", d: `M${x - h} ${y - 4}H${x + h}L${x + h - 6} ${y + 16}H${x - h + 6}Z` }), vorm("path", { class: "paal", d: `M${x} ${y - 4}V${y - 14}` }),
      ...[1, 0.68, 0.34].map((d, i) => vorm("circle", { class: i % 2 ? "wit" : "rooi", cx: x, cy: y - 14 - g, r: g * d })));
  }
  function nuweTeiken() {
    const oud = teiken?.grade ?? 0;
    do teiken = { grade: 9 + Math.floor(Math.random() * 27) }; while (Math.abs(teiken.grade - oud) < 6 || Math.abs(teiken.grade - skuif.value) < 5);
    mis = 0;
    skik();
  }
  function bou(v = vlak) {
    vlak = v;
    besig = false;
    clearTimeout(wag);
    cancelAnimationFrame(loop);
    vel.hidden = true;
    veld.inert = false;
    vuur.disabled = false;
    oor = VLAKKE[v].teikens;
    koeëls = VLAKKE[v].koeëls;
    telbord.wys(koeëls);
    begin = performance.now();
    skuif.value = 6;
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    sê.textContent = VLAKKE[v].wieg ? W.hoewieg : W.hoe;
    nuweTeiken();
    loop = requestAnimationFrame(rol);
  }
  /** Net die skip se wieg; dit staan stil sodra die speletjie toe is. */
  function rol() {
    loop = 0;
    if (!sv.clientWidth || !VLAKKE[vlak].wieg) return;
    verf();
    loop = requestAnimationFrame(rol);
  }

  function skiet() {
    if (besig || !plan) return;
    besig = true;
    vuur.disabled = true;
    koeëls -= 1;
    telbord.wys(koeëls);
    const w = wieg(), g = grade(), s = skoot(g, plan.ver), P = plan, t0 = performance.now(), duur = stil.matches ? 350 : 500 + s.t * 0.9;
    const mond = na(s.punt(0));
    P.rook.replaceChildren(...[[0, 13], [16, 10], [28, 7]].map(([d, r]) => vorm("circle", { cx: mond[0] + d * Math.cos(g * RAD), cy: mond[1] - d * Math.sin(g * RAD), r })));
    P.koeël.style.display = "";
    const vlieg = (nou) => {
      if (P !== plan) return; // intussen ’n ander vlak gekies
      const d = Math.max(0, Math.min(1, (nou - t0) / duur)), [x, y] = na(s.punt(d));
      P.koeël.setAttribute("cx", x);
      P.koeël.setAttribute("cy", y);
      if (d < 1) { requestAnimationFrame(vlieg); return; }
      besig = false;
      vuur.disabled = false;
      P.koeël.style.display = "none";
      P.rook.replaceChildren();
      val(s.land, w);
    };
    verf();
    requestAnimationFrame(vlieg);
  }
  function val(land, w) {
    const verskil = land - afstand(), x = plan.k + land, y = plan.see;
    if (Math.abs(verskil) <= half() + 7) {
      oor -= 1;
      plan.teiken.classList.add("raak");
      besig = true;
      vuur.disabled = true;
      sê.textContent = W.raak;
      if (oor) klank.kraak(); else klank.brander();
      wag = setTimeout(() => {
        besig = false;
        vuur.disabled = false;
        if (!oor) wysEinde(false); else if (koeëls) nuweTeiken(); else wysEinde(true);
      }, 1100);
      return;
    }
    klank.plas();
    mis += 1;
    plan.merke.append(vorm("path", { class: "plas", d: `M${x - 13} ${y + 12}Q${x - 9} ${y - 14} ${x - 17} ${y - 24}M${x} ${y + 12}V${y - 34}M${x + 13} ${y + 12}Q${x + 9} ${y - 14} ${x + 17} ${y - 24}` }));
    while (plan.merke.children.length > 3) plan.merke.firstChild.remove();
    const gewieg = Math.abs(Number(skuif.value) - teiken.grade) <= 2 && Math.abs(w) > 2;
    sê.textContent = gewieg ? W.wieg : verskil < 0 ? W.kort : W.ver;
    verf();
    if (koeëls) return;
    besig = true;
    vuur.disabled = true;
    wag = setTimeout(() => wysEinde(true), 1400);
  }
  function wysEinde(verloor) {
    slot({ veld, vel, W, teks: verloor ? W.verloor : W.einde[vlak], verloor, laaste: vlak === VLAKKE.length - 1, prent: verloor ? skildery(`kanon-${wrak.id}`, "heelbord") : el("img", { class: "heelbord", src: `beelde/kenteken-${wrak.id}.svg`, alt: "", width: 200, height: 200 }),
      bron: verloor ? null : bronne(wrak.kanon[vlak]), verder: () => bou(vlak + 1), weer: () => bou() });
  }

  skuif.addEventListener("input", verf);
  vuur.addEventListener("click", skiet);
  new ResizeObserver(() => {
    if (!teiken || !sv.clientWidth) return;
    if (!besig) skik();
    if (!loop) loop = requestAnimationFrame(rol);
  }).observe(sv);
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => {} };
}
