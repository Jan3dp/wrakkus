// Die redding met die broekboei: eers span jy die toue, dan trek jy mense een vir een tussen die golwe deur land toe.
// Trek jy in ’n golf, word die mens nat en skuur die tou deur. Drie keer, en die redding misluk: die broekboei gly eers terug skip toe,
// dan breek die tou. Regte mense het in dié storm gesterf, daarom wys ons nooit dat iemand val of verdrink nie.
import { el, skildery } from "./gedeel.js";
import { skommel } from "./reels.js";
import { ikoonknop, stelIkoon, vlakpil } from "./ikone.js";
import { kanse, maakVel, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

const NS = "http://www.w3.org/2000/svg";
const vorm = (n, a = {}, ...kinders) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...kinders); return e; };
// mense: hoeveel (0: span eers die toue). kalm: sekondes tussen golwe, van en tot. spoed: deel van die tou per sekonde.
const VLAKKE = [{ mense: 0 }, { mense: 4, kalm: [2.4, 3.4], spoed: 0.22 }, { mense: 5, kalm: [1.4, 3], spoed: 0.27 }];
const WAARSKU = 0.9, HOOGTY = 0.9, SAK = 0.7; // sekondes: die golf kom op, is hoog, en gaan lê
const KANSE = 3; // verkeerde keuses by die toue, of golwe wat die tou skuur
const STAPPE = ["dun", "katrol", "dik", "boei"];
const TOUPRENT = { // so lyk elke tou op sy knoppie
  dun: '<path d="M3 20Q32 8 61 14" stroke-width="1.500"/>',
  katrol: '<path d="M3 11H61M3 21H61" stroke-width="2.200"/><circle cx="32" cy="16" r="8" class="vol"/><circle cx="32" cy="16" r="2.500"/>',
  dik: '<path d="M3 15H61" stroke-width="8"/><path d="M12 11l-4 8M22 11l-4 8M32 11l-4 8M42 11l-4 8M52 11l-4 8" class="draad"/>',
  boei: '<path d="M3 4H61M32 4 22 15M32 4 42 15" stroke-width="2"/><path d="M24 17h16l-2 11h-4l-2-6-2 6h-4z" class="vol"/><ellipse cx="32" cy="16" rx="12" ry="4" stroke-width="3.500"/>',
};
const KLERE = ["#c0392b", "#2f5e78", "#d28a2e", "#5c6d3f", "#7a4a8a"];

const mens = (kleur, a = {}) => vorm("g", a, vorm("circle", { cx: 0, cy: -30, r: 8, fill: "#c98f63" }), vorm("path", { d: "M-8 -31Q-8 -41 0 -41Q8 -41 8 -31Z", fill: "#2a1d14" }), vorm("path", { d: "M-9 -20Q0 -25 9 -20L10 2H-10Z", fill: kleur }), vorm("path", { class: "arm", d: "M-8 -16L-13 -2M8 -16L13 -2" }));
const been = (kleur = "#33424c") => vorm("path", { d: "M-9 1H9L8 24H2L0 8L-2 24H-8Z", fill: kleur });

/** wrak.redding: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function redding({ T, wrak, bronne }) {
  const W = T.redding;
  let vlak = 0, plan = null, stap = 0, gered = 0, t = 0, trek = false, sedert = 0, terug = false, golf = null, laaste = 0, loop = 0, wag = null, nat = false, klaar = true, oor = 0, misluk = false;
  const pille = VLAKKE.map((_, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${W.vlakke[i]}`);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const sv = vorm("svg", { class: "bordtoneel storm", role: "img", "aria-label": W.title });
  const sê = el("p", { class: "bordsê", role: "status" });
  const knop = ikoonknop("trek", W.trek, "groot trek");
  const keuses = el("div", { class: "toue", role: "group", "aria-label": W.vlakke[0] });
  const telbord = kanse(W.kanse);
  const vel = maakVel();
  const veld = el("div", { class: "bordspel kanonspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), sv, telbord.e, el("div", { class: "bordvoet" }, sê, keuses, knop));

  const punt = (d) => { // ’n plek op die tou, wat in die middel effens hang
    const { a, b, hang } = plan;
    return [a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d + 4 * hang * d * (1 - d)];
  };
  const tou = (klas, laer = 0) => vorm("path", { class: `tou ${klas}`, d: `M${plan.a[0]} ${plan.a[1] + laer}Q${(plan.a[0] + plan.b[0]) / 2} ${(plan.a[1] + plan.b[1]) / 2 + 2 * plan.hang + laer} ${plan.b[0]} ${plan.b[1] + laer}` });

  function skik() {
    const w = sv.clientWidth, h = sv.clientHeight;
    if (!w || !h) return;
    const B = w / h < 1.1 ? 480 : 820, H = Math.max(300, (B * h) / w), see = Math.max(215, H * 0.62);
    plan = { B, see, a: [B === 480 ? 72 : 150, see - 162], b: [B - 74, see - 104], hang: 11 };
    sv.setAttribute("viewBox", `0 0 ${B} ${H.toFixed(0)}`);
    const { a, b } = plan, deining = (y, amp, klas) => vorm("path", { class: klas, d: `M-60 ${y}${`q25 ${-amp} 50 0t50 0`.repeat(Math.ceil(B / 100) + 2)}V${H + 60}H-60Z` });
    const strand = vorm("path", { class: "strand", d: `M${B - 190} ${H + 5}Q${B - 170} ${see + 34} ${B - 112} ${see + 6}Q${B - 60} ${see - 14} ${B + 5} ${see - 16}V${H + 5}Z` });
    const skip = vorm("g", { transform: `translate(${a[0] + 39} ${see}) rotate(-7)` },
      vorm("path", { class: "mas", d: "M-19 -20V-168M-78 -34V-128M-46 -122H8M-44 -88H6M-98 -92H-58M-19 -166L-78 -126M-19 -160L62 -52" }),
      vorm("path", { class: "romp", d: "M-190 -52Q-160 -34 -70 -32H40Q64 -36 84 -58Q74 -4 44 26H-190Z" }), vorm("path", { class: "streep", d: "M-190 -30Q-150 -18 -70 -17H42Q60 -20 74 -34" }));
    plan.aanboord = vorm("g", { transform: `translate(${a[0] + 39} ${see - 38})` });
    plan.toue = vorm("g");
    plan.brander = vorm("path", { class: "brander" });
    plan.skuim = vorm("path", { class: "skuim" });
    plan.boei = vorm("g", { class: "broekboei" });
    plan.land = vorm("g");
    const bok = vorm("path", { class: "bok", d: `M${b[0]} ${b[1] - 8}L${b[0] - 24} ${see + 6}M${b[0]} ${b[1] - 8}L${b[0] + 24} ${see + 2}M${b[0]} ${b[1]}L${B + 20} ${see - 30}` });
    const helper = (x, y, k) => { const m = mens(k, { transform: `translate(${x} ${y})` }); m.append(been()); return m; };
    sv.replaceChildren(vorm("rect", { class: "lug", width: B, height: H }),
      ...[[0.18, 0.13, 1.3], [0.55, 0.08, 1.6], [0.88, 0.16, 1.1]].map(([x, y, s]) => vorm("path", { class: "wolk", d: "M-90 14q-4 -26 26 -26q8 -30 42 -24q22 -26 52 -6q34 -6 34 26q28 2 24 30Z", transform: `translate(${B * x} ${see * y + 14}) scale(${s})` })),
      deining(see - 12, 9, "agtergolf"), skip, plan.aanboord, plan.toue, plan.boei, plan.brander, plan.skuim, deining(see + 14, 10, "voorgolf"), strand, bok,
      helper(B - 34, see - 24, "#33505f"), helper(B - 12, see - 22, "#8a6334"), plan.land);
    toue();
    skare();
    verf();
  }
  /** Die toue wat al gespan is. In die reddingsvlakke is alles reeds reg. */
  function toue() {
    const n = misluk && klaar ? 0 : VLAKKE[vlak].mense ? 4 : stap;
    plan.toue.replaceChildren(...[n > 0 && tou("dun", 12), n > 1 && tou("katrol", 7), n > 2 && tou("dik")].filter(Boolean));
    if (n > 1) plan.toue.append(...[plan.a, plan.b].map(([x, y]) => vorm("circle", { class: "wiel", cx: x, cy: y + 6, r: 7 })));
    if (n > 2 && oor < KANSE) { // die tou begin deurskuur
      const [x, y] = punt(0.5), k = KANSE - oor;
      plan.toue.append(vorm("path", { class: "rafel", d: Array.from({ length: k * 5 }, (_, i) => `M${(x + (i - k * 2.5) * 7).toFixed(0)} ${y.toFixed(0)}l${i % 2 ? 6 : -5} ${i % 3 ? -9 : 9}`).join("") }));
    }
    plan.boei.style.display = n > 3 ? "" : "none";
  }
  function skare() {
    const n = VLAKKE[vlak].mense || 4, wagtend = n - gered - (VLAKKE[vlak].mense && !terug && !klaar ? 1 : 0);
    plan.aanboord.replaceChildren(...Array.from({ length: Math.max(0, wagtend) }, (_, i) => mens(KLERE[(n - 1 - i) % 5], { transform: `translate(${26 - i * 25} ${4 + i * 1.5}) scale(.92)` })));
    plan.land.replaceChildren(...Array.from({ length: gered }, (_, i) => { const m = mens(KLERE[i % 5], { transform: `translate(${plan.B - 112 + i * 24} ${plan.see + 46 + (i % 2) * 7})` }); m.append(been(), vorm("path", { d: "M-11 -21Q0 -27 11 -21L13 8Q0 13 -13 8Z", fill: "#e9dcbb", stroke: "#a78a55", "stroke-width": 1.5 })); return m; }));
  }
  function boei() {
    const vol = VLAKKE[vlak].mense && !terug && !klaar;
    plan.boei.replaceChildren(vorm("path", { class: "band", d: "M0 0L-17 34M0 0L17 34" }), vorm("circle", { class: "wiel", cx: 0, cy: 0, r: 6 }),
      ...(vol ? [mens(KLERE[gered % 5], { transform: "translate(0 40)" })] : []), vorm("path", { class: "broek", d: "M-15 38H15L13 62H3L0 50L-3 62H-13Z" }), ...(vol ? [vorm("path", { class: "voete", d: "M-8 62V72M8 62V72" })] : []), vorm("ellipse", { class: "ring", cx: 0, cy: 38, rx: 19, ry: 7 }));
  }
  /** Hoe hoog die groot golf nou staan, 0 tot 1. */
  const hoogte = () => {
    if (!golf || golf.tyd < 0) return 0;
    const s = golf.tyd;
    return s < WAARSKU ? s / WAARSKU : s < WAARSKU + HOOGTY ? 1 : Math.max(0, 1 - (s - WAARSKU - HOOGTY) / SAK);
  };
  function verf() {
    const h = hoogte(), x = (plan.a[0] + plan.b[0]) / 2 + 8, b = (plan.b[0] - plan.a[0]) * 0.42, y = plan.see + 22, top = y - 100 * h;
    plan.brander.setAttribute("d", h ? `M${x - b} ${y}Q${x - b * 0.4} ${y - 6} ${x - b * 0.2} ${top + 18}Q${x} ${top - 16} ${x + b * 0.32} ${top + 10}Q${x + b * 0.2} ${top + 22} ${x + b * 0.4} ${y - 40 * h}Q${x + b * 0.7} ${y - 4} ${x + b} ${y}Z` : "");
    plan.skuim.setAttribute("d", h ? `M${x - b * 0.2} ${top + 18}Q${x} ${top - 16} ${x + b * 0.32} ${top + 10}` : "");
    const [px, py] = punt(0.06 + t * 0.86);
    plan.boei.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(nat ? 10 : trek ? -5 : 0)})`);
  }

  const nuweGolf = () => { const [van, tot] = VLAKKE[vlak].kalm; golf = { tyd: -(van + Math.random() * (tot - van)) }; };
  function rol(nou) {
    loop = 0;
    if (!sv.clientWidth || klaar) { laaste = 0; return; }
    const dt = Math.min(0.05, laaste ? (nou - laaste) / 1000 : 0), voor = golf.tyd;
    laaste = nou;
    golf.tyd += dt;
    if (voor < 0 && golf.tyd >= 0 && !terug && !misluk) sê.textContent = W.golf;
    if (golf.tyd > WAARSKU + HOOGTY + SAK) { nuweGolf(); nat = false; if (!terug && !misluk) sê.textContent = W.nou; }
    const hoog = golf.tyd > WAARSKU * 0.8 && golf.tyd < WAARSKU + HOOGTY;
    if (misluk) { // eers is die mens veilig terug aan boord, dan breek die tou
      t = Math.max(0, t - dt * 0.7);
      if (!t) {
        klaar = true;
        golf = null;
        skare();
        boei();
        toue();
        klank.kraak();
        wag = setTimeout(() => wysEinde(true), 1500);
      }
    } else if (terug) {
      t = Math.max(0, t - dt * 1.3);
      if (!t) { terug = false; skare(); boei(); }
    } else if (hoog && trek && !nat && t > 0.08 && t < 0.9) {
      nat = true;
      stelTrek(false);
      klank.plas();
      oor -= 1;
      telbord.wys(oor);
      toue();
      misluk = !oor;
      knop.disabled = misluk;
      sê.textContent = misluk ? W.breek : W.nat;
    } else if (nat && hoog) t = Math.max(0.02, t - dt * 0.13);
    else if (trek && !nat) {
      t = Math.min(1, t + dt * VLAKKE[vlak].spoed);
      if (t === 1) aanLand();
    }
    verf();
    if (!klaar) loop = requestAnimationFrame(rol);
  }
  function aanLand() {
    gered += 1;
    stelTrek(false);
    const nog = VLAKKE[vlak].mense - gered;
    terug = nog > 0;
    if (!nog) klaar = true;
    skare();
    boei();
    sê.textContent = nog > 1 ? vul(W.veilig, { n: nog }) : nog ? W.een : W.almal;
    if (nog) return;
    klank.brander();
    knop.disabled = true;
    wag = setTimeout(() => wysEinde(false), 1400);
  }
  function stelTrek(aan) {
    trek = aan;
    knop.setAttribute("aria-pressed", String(aan));
    stelIkoon(knop, aan ? "los" : "trek", aan ? W.los : W.trek);
  }

  function wysKeuses() {
    const naam = new Map(STAPPE.map((s, i) => [s, W.toue[i]]));
    keuses.replaceChildren(...skommel(STAPPE).map((s) => {
      const b = el("button", { class: "toukeuse", type: "button", "data-tou": s });
      b.innerHTML = `<svg viewBox="0 0 64 30" aria-hidden="true">${TOUPRENT[s]}</svg>`;
      b.append(el("span", { text: naam.get(s) }));
      b.addEventListener("click", () => {
        if (b.disabled || s !== STAPPE[stap]) {
          sê.textContent = W.nognie[stap];
          oor -= 1;
          telbord.wys(oor);
          if (oor) return;
          misluk = true;
          keuses.querySelectorAll("button").forEach((k) => { k.disabled = true; });
          toue();
          klank.kraak();
          wag = setTimeout(() => wysEinde(true), 1500);
          return;
        }
        stap += 1;
        b.disabled = true;
        klank.kraak();
        toue();
        sê.textContent = W.gespan[stap - 1];
        if (stap < 4) { keuses.querySelector("button:not(:disabled)").focus({ preventScroll: true }); return; }
        wag = setTimeout(() => wysEinde(false), 1900);
      });
      return b;
    }));
  }
  function bou(v = vlak) {
    vlak = v;
    clearTimeout(wag);
    cancelAnimationFrame(loop);
    vel.hidden = true;
    veld.inert = false;
    stap = gered = t = laaste = 0;
    terug = nat = misluk = false;
    oor = KANSE;
    telbord.wys(oor);
    const red = VLAKKE[v].mense > 0;
    klaar = !red;
    golf = null;
    if (red) nuweGolf(); else wysKeuses();
    keuses.hidden = red;
    knop.hidden = !red;
    knop.disabled = false;
    stelTrek(false);
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    sê.textContent = red ? W.hoe : W.hoetou;
    skik();
    boei();
    loop = requestAnimationFrame(rol);
  }
  function wysEinde(verloor) {
    slot({ veld, vel, W, teks: verloor ? W.verloor[vlak ? 1 : 0] : W.einde[vlak], verloor, laaste: vlak === VLAKKE.length - 1, prent: verloor ? skildery(`redding-${wrak.id}`, "heelbord") : el("img", { class: "heelbord", src: `beelde/kenteken-${wrak.id}.svg`, alt: "", width: 200, height: 200 }),
      bron: verloor ? null : bronne(wrak.redding[vlak]), verder: () => bou(vlak + 1), weer: () => bou() });
  }

  // Hou in om te trek, en los vir die golf. ’n Kort tik werk ook: tik om te begin, tik om te los.
  knop.addEventListener("pointerdown", (ev) => {
    if (klaar || misluk || ev.button) return;
    knop.setPointerCapture(ev.pointerId);
    if (trek) { stelTrek(false); sedert = 0; } else if (!nat) { stelTrek(true); sedert = performance.now(); }
  });
  for (const soort of ["pointerup", "pointercancel"]) knop.addEventListener(soort, () => { if (sedert && performance.now() - sedert > 280) stelTrek(false); sedert = 0; });
  knop.addEventListener("click", (ev) => { if (!ev.detail && !klaar && !nat && !misluk) stelTrek(!trek); }); // sleutelbord en skermleser
  knop.addEventListener("contextmenu", (ev) => ev.preventDefault());
  new ResizeObserver(() => {
    if (!plan && !sv.clientWidth) return;
    if (!sv.clientWidth) { stelTrek(false); return; }
    skik();
    boei();
    if (!loop && !klaar) { laaste = 0; loop = requestAnimationFrame(rol); }
  }).observe(sv);
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => stelTrek(false) };
}
