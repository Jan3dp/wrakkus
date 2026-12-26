// Die porselein-legkaart: sleep die skerwe terug op die bord. Elke verkeerde plek, en elke bietjie hulp, bring die see nader.
// Is die kanse op, spoel die skerwe weg. Daar is geen horlosie nie. Met die sleutelbord tel net die hulp, want elke stap is ’n los.
import { el } from "./gedeel.js";
import { breek, C, f, R, rng } from "./bordprent.js";
import { ikoon, ikoonknop, vlakpil } from "./ikone.js";
import { gewen, kanse, maakVel, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

const NS = "http://www.w3.org/2000/svg";
const vorm = (n, a = {}, ...kinders) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...kinders); return e; };
// saad: watter breek. spook: hoe sterk die bord deurskyn. draai: skerwe lê gedraai. weg: een skerf ontbreek. kanse: hoeveel foute voor die see hier is.
const VLAKKE = [{ n: 6, saad: 11, spook: 0.22, kanse: 3 }, { n: 10, saad: 5, spook: 0.1, draai: true, kanse: 4 }, { n: 16, saad: 23, spook: 0, draai: true, weg: 1, kanse: 6 }];

/** T: die woorde. wrak.bord: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function bord({ T, wrak, bronne }) {
  const W = T.bord;
  let vlak = 0, skerwe = [], plan = null, klaar = false, sleep = null, wag = null, oor = 0, wysdraai = [];
  const pille = VLAKKE.map((V, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${vul(W.vlak, { n: V.n - (V.weg ?? 0) })}`);
    b.addEventListener("click", () => { vlak = i; bou(); });
    return b;
  });
  const sv = vorm("svg", { class: "bordtoneel", role: "group", "aria-label": W.title });
  const sê = el("p", { class: "bordsê", role: "status" });
  const help = ikoonknop("hulp", W.help, "help");
  const telbord = kanse(W.kanse);
  const vel = maakVel();
  const veld = el("div", { class: "bordspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), sv, telbord.e, el("div", { class: "bordvoet" }, sê, help));

  function uitleg(n) {
    const b = sv.clientWidth || 360, h = sv.clientHeight || 480;
    if (b / h < 1.05) { // foon regop: skerwe onder
      const H = Math.max(880, Math.min(1060, (520 * h) / b));
      return { vb: [0, 0, 520, H], tr: [8, 540, 504, H - 548], k: n <= 6 ? 3 : 5 };
    }
    const B = Math.max(900, Math.min(1250, (520 * b) / h));
    return { vb: [0, 0, B, 520], tr: [545, 8, B - 553, 504], k: n <= 6 ? 2 : n <= 10 ? 3 : 4 };
  }
  function plaas(s, x, y, g, gly) {
    Object.assign(s, { x, y, g });
    s.e.classList.toggle("gly", Boolean(gly));
    s.e.style.transform = `translate(${f(x)}px,${f(y)}px) scale(${g.toFixed(3)}) rotate(${s.h}deg)`;
  }
  /** Sit ’n skerf op sy plek in die sand. */
  function tuis(s, gly) {
    const { tr, k } = plan, b = tr[2] / k, h = tr[3] / Math.ceil(skerwe.length / k);
    plaas(s, tr[0] + ((s.i % k) + 0.5) * b, tr[1] + (Math.floor(s.i / k) + 0.5) * h, Math.min(0.72, (Math.min(b, h) * 0.47) / s.s), gly);
    s.vang.setAttribute("r", f(Math.min(b, h) / 2 / s.g));
    if (plan.gekies === s) kies(s);
  }
  /** Die draai-ikoon sit op die hoek van die skerf wat ’n mens laas aangeraak het. */
  function kies(s) {
    plan.gekies = s;
    plan.draaier.style.display = s && VLAKKE[vlak].draai ? "" : "none";
    if (!s) return;
    const [x0, y0, w, h] = plan.tr;
    plan.draaier.setAttribute("transform", `translate(${f(Math.min(x0 + w - 24, s.x + s.s * s.g * 0.72))} ${f(Math.max(y0 + 22, s.y - s.s * s.g * 0.72))})`);
    plan.los.append(plan.draaier);
  }
  /** Een skerf wieg een keer self heen en weer, sodat ’n mens sonder woorde sien dat skerwe draai. */
  function wysHoe() {
    const s = skerwe.find((k) => k.h % 360);
    kies(s);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    s.e.classList.add("gly");
    wysdraai = [40, -12, 40, 0].map((h, i) => setTimeout(() => { s.e.style.transform = `translate(${f(s.x)}px,${f(s.y)}px) scale(${s.g.toFixed(3)}) rotate(${s.h + h}deg)`; }, 700 + i * 380));
  }
  const stopWys = () => { wysdraai.forEach(clearTimeout); wysdraai = []; };
  function skik() {
    Object.assign(plan, uitleg(skerwe.length));
    sv.setAttribute("viewBox", plan.vb.join(" "));
    const lê = plan.vb[2] > plan.vb[3];
    plan.sand.setAttribute("x", lê ? 530 : -2000);
    plan.sand.setAttribute("y", lê ? -2000 : 530);
    gety();
    for (const s of skerwe) if (s.vas) plaas(s, s.cx, s.cy, 1); else tuis(s);
  }
  /** Die see kom oor die sand: van onder af op ’n foon, van regs af op ’n breë skerm. */
  function gety() {
    const [, , B, H] = plan.vb, deel = 1 - oor / VLAKKE[vlak].kanse, lê = B > H;
    plan.see.style.transform = lê ? `translate(${f(B + 14 - deel * (B - 516))}px,0px) rotate(-90deg)` : `translate(0px,${f(H + 14 - deel * (H - 516))}px)`;
  }
  /** Een kans minder. teks: wat ons sê as daar nog kanse is. */
  function golf(teks) {
    oor -= 1;
    telbord.wys(oor);
    help.disabled = oor < 2;
    gety();
    klank.plas();
    if (oor) { sê.textContent = teks; return; }
    klaar = true;
    sê.textContent = "";
    for (const s of skerwe) if (!s.vas) { s.e.classList.add("gly", "weggespoel"); s.e.removeAttribute("tabindex"); }
    wag = setTimeout(() => wysEinde(true), 1500);
  }
  const gips = (s) => vorm("g", { class: "gips" }, vorm("path", { d: s.d }), vorm("text", { x: s.cx, y: s.cy, "text-anchor": "middle", "dominant-baseline": "central" }, "✕"));
  function bou() {
    const V = VLAKKE[vlak];
    klaar = false;
    oor = V.kanse;
    telbord.wys(oor);
    help.disabled = false;
    sleep = null;
    vel.hidden = true;
    veld.inert = false;
    clearTimeout(wag);
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === vlak)));
    let st = breek(V.n, V.saad), weg = null;
    if (V.weg) { st.sort((a, b) => a.A - b.A); [weg] = st.splice(3, 1); }
    const r = rng(V.saad + 99);
    st = st.map((s) => [r(), s]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
    const prent = vorm("g", { id: "bordprent" }, vorm("circle", { cx: C, cy: C, r: R - 1, fill: "#eef3f1" }), vorm("image", { href: "beelde/porselein.webp", x: C - R, y: C - R, width: 2 * R, height: 2 * R }));
    const defs = vorm("defs", {}, prent);
    plan = { weg, sand: vorm("rect", { class: "sand", width: 5000, height: 5000 }), see: vorm("path", { class: "gety", d: `M-3000 0${"q25 -14 50 0t50 0".repeat(60)}V4000H-3000Z` }), vas: vorm("g"), los: vorm("g"), gekies: null, draaier: vorm("g", { class: "draaier", "aria-hidden": "true" }, vorm("circle", { class: "druk", r: 40 }), vorm("circle", { r: 24 })) };
    plan.draaier.addEventListener("pointerdown", (ev) => { if (plan.gekies) vat(ev, plan.gekies, true); });
    plan.draaier.insertAdjacentHTML("beforeend", `<g transform="translate(-16 -16) scale(1.33)">${ikoon("draai").querySelector("svg").innerHTML}</g>`);
    stopWys();
    sv.replaceChildren(defs, plan.sand, vorm("circle", { class: "plek", cx: C, cy: C, r: R + 4 }));
    if (V.spook) sv.append(vorm("use", { href: "#bordprent", opacity: V.spook }));
    if (weg) sv.append(gips(weg)); // soos ’n museum: gewone wit gips waar die stuk weg is
    sv.append(plan.see, plan.vas, plan.los);
    skerwe = st.map((s, i) => {
      defs.append(vorm("clipPath", { id: `skerf${i}` }, vorm("path", { d: s.d })));
      Object.assign(s, { i, h: V.draai ? [90, 180, 270, 0][i % 4] : 0, vas: false, vang: vorm("circle", { r: 60, fill: "transparent" }) });
      s.skadu = vorm("path", { class: "skadu", d: s.d, transform: "translate(3 6)" });
      s.e = vorm("g", { class: "skerf", tabindex: 0, role: "button", "aria-label": vul(W.skerf, { n: i + 1 }) }, s.vang,
        vorm("g", { transform: `translate(${f(-s.cx)} ${f(-s.cy)})` }, s.skadu, vorm("g", { "clip-path": `url(#skerf${i})` }, vorm("use", { href: "#bordprent" })), vorm("path", { class: "breuk", d: s.d })));
      s.e.addEventListener("pointerdown", (ev) => vat(ev, s));
      s.e.addEventListener("keydown", (ev) => toets(ev, s));
      plan.los.append(s.e);
      return s;
    });
    skik();
    sê.textContent = V.weg ? W.hoedraai : V.draai ? W.hoetik : W.hoe;
    kies(null);
    if (V.draai) wysHoe();
  }

  const punt = (ev) => new DOMPoint(ev.clientX, ev.clientY).matrixTransform(sv.getScreenCTM().inverse());
  /** ikoon: die vinger is op die draai-ikoon self. ’n Tik daar draai die skerf, net soos ’n tik op die skerf. */
  function vat(ev, s, ikoon = false) {
    if (s.vas || klaar || sleep || ev.button) return;
    ev.preventDefault();
    stopWys();
    if (plan.gekies && plan.gekies !== s) plaas(plan.gekies, plan.gekies.x, plan.gekies.y, plan.gekies.g, true);
    s.e.focus({ preventScroll: true });
    kies(s);
    sv.setPointerCapture(ev.pointerId);
    sleep = { s, id: ev.pointerId, x: ev.clientX, y: ev.clientY, weg: false, ver: ikoon ? 18 : ev.pointerType === "mouse" ? 6 : 12, op: ev.pointerType === "mouse" ? 0 : 46 }; // bo die vinger, sodat ’n mens kan sien
  }
  sv.addEventListener("pointermove", (ev) => {
    if (!sleep || ev.pointerId !== sleep.id || (!sleep.weg && Math.hypot(ev.clientX - sleep.x, ev.clientY - sleep.y) < sleep.ver)) return;
    if (!sleep.weg) { sleep.weg = true; plan.los.append(sleep.s.e); plan.draaier.style.display = "none"; }
    const p = punt(ev);
    plaas(sleep.s, p.x, p.y - sleep.op, 1);
  });
  function los(ev) {
    if (!sleep || ev.pointerId !== sleep.id) return;
    const { s, weg } = sleep;
    sleep = null;
    if (ev.type === "pointercancel") tuis(s, true);
    else if (!weg) draai(s);
    else if (!pas(s)) {
      const mis = Math.hypot(s.x - C, s.y - C) < R && Math.hypot(s.x - s.cx, s.y - s.cy) > 75; // amper reg, of terug op die sand, kos niks
      const opGips = plan.weg && Math.hypot(s.x - plan.weg.cx, s.y - plan.weg.cy) < plan.weg.s; // daar pas niks nie, en dit kos ook niks
      tuis(s, true);
      if (opGips) { sê.textContent = W.gips; klank.kraak(); } else if (mis) golf(W.mis);
    }
  }
  sv.addEventListener("pointerup", los);
  sv.addEventListener("pointercancel", los);

  function draai(s) {
    if (!VLAKKE[vlak].draai) { sê.textContent = W.sleep; return; }
    s.h += 90;
    plaas(s, s.x, s.y, s.g, true);
    kies(s);
  }
  function pas(s) {
    if (Math.hypot(s.x - s.cx, s.y - s.cy) > (vlak ? 42 : 60)) return false;
    if (s.h % 360) { sê.textContent = W.draai; return false; }
    s.vas = true;
    kies(null);
    s.e.classList.add("vas");
    s.e.removeAttribute("tabindex");
    s.skadu.remove();
    s.vang.remove();
    plaas(s, s.cx, s.cy, 1, true);
    plan.vas.append(s.e);
    const oor = skerwe.filter((k) => !k.vas).length;
    sê.textContent = oor > 1 ? vul(W.nog, { n: oor }) : oor ? W.een : "";
    if (!oor) { klaar = true; klank.brander(); gewen(veld); wag = setTimeout(() => wysEinde(false), 700); }
    return true;
  }
  function toets(ev, s) {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (s.vas || klaar || !(k || ev.key === "Enter" || ev.key === " ")) return;
    ev.preventDefault();
    stopWys();
    if (!k) { draai(s); return; }
    kies(null);
    const g = ev.shiftKey ? 8 : 26, tussen = (x, m) => Math.max(0, Math.min(m, x));
    plaas(s, tussen(s.x + k[0] * g, plan.vb[2]), tussen(s.y + k[1] * g, plan.vb[3]), 1);
    if (pas(s)) skerwe.find((x) => !x.vas)?.e.focus({ preventScroll: true });
  }
  help.addEventListener("click", () => {
    const s = skerwe.find((k) => !k.vas);
    if (!s || klaar || oor < 2) return;
    s.h = Math.ceil(s.h / 360) * 360;
    tuis(s, true);
    sv.querySelectorAll(".wenk").forEach((w) => w.remove());
    const daar = vorm("path", { class: "wenk daar", d: s.d }), hier = vorm("circle", { class: "wenk hier", cx: s.x, cy: s.y, r: f(s.s * s.g + 8) });
    plan.vas.append(daar);
    plan.los.prepend(hier);
    golf(W.wys);
    setTimeout(() => { daar.remove(); hier.remove(); }, 3200);
  });

  function wysEinde(verloor) {
    const heel = vorm("svg", { viewBox: "0 0 520 520", "aria-hidden": "true", class: "heelbord" });
    heel.innerHTML = `<circle class="agter" cx="${C}" cy="${C}" r="${R + 4}"/>${plan.weg && !verloor ? `<path class="gipsheel" d="${plan.weg.d}"/>` : ""}${verloor ? '<use href="#bordprent" opacity=".25"/>' : ""}${skerwe.map((s, i) => (!s.vas ? "" : `<g clip-path="url(#skerf${i})"><use href="#bordprent"/></g><path class="breuk" d="${s.d}"/>`)).join("")}`;
    slot({ veld, vel, W, teks: verloor ? W.verloor : W.einde[vlak], verloor, laaste: vlak === VLAKKE.length - 1, prent: heel, bron: !verloor && wrak.bord[vlak].length ? bronne(wrak.bord[vlak]) : null, verder: () => { vlak += 1; bou(); }, weer: bou });
  }
  new ResizeObserver(() => { if (plan && !sleep && sv.clientWidth) skik(); }).observe(sv);
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(); }, stop: () => {} };
}
