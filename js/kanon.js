// Skyfskiet: jy staan agter die Osprey se kanon. Die teikens dryf sywaarts, en die golwe wieg die kanon op en af.
// Die koeël vlieg ’n rukkie, so ’n mens mik voor ’n teiken wat beweeg. Is die koeëls op voordat al die teikens raak is, verloor jy die vlak.
// Geen mense of ander skepe nie. Die reëls (maakSkietsee) werk sonder enige skerm, sodat dit apart getoets kan word.
import { el, kenteken, skildery } from "./gedeel.js";
import { ikoonknop, vlakpil } from "./ikone.js";
import { gewen, kanse, maakVel, slot } from "./slot.js";
import * as klank from "./klank.js";

export const B = 400, DIEP = 170; // die see is 400 breed; diepte loop van 0 (die horison) tot 170 (naby)
// koeëls: hoeveel skote. teikens: hoe diep elkeen lê. groot: die straal van die naaste teiken. spoed: per sekonde.
// wieg: hoe ver die golwe die skoot op en af swaai. swaai: hoe ver sywaarts. Sien simskiet.mjs vir hoe moeilik elke vlak is.
export const VLAKKE = [
  { koeëls: 7, teikens: [120, 85, 52], groot: 27, spoed: 14, wieg: 0, swaai: 0 },
  { koeëls: 8, teikens: [125, 95, 68, 42], groot: 23, spoed: 44, wieg: 16, swaai: 0 },
  { koeëls: 9, teikens: [128, 104, 80, 58, 38], groot: 24, spoed: 55, wieg: 24, swaai: 16 },
];
const tussen = (x, a, b) => Math.max(a, Math.min(b, x));
/** Hoe groot iets op hierdie diepte lyk. */
export const verklein = (v) => 0.42 + (0.58 * v) / DIEP;

/** ’n Skietsee. mik: waarheen die speler die kanon draai. punt(): waar die koeël nou sou val, met die wieg by. */
export function maakSkietsee(V, kans = Math.random) {
  const teikens = V.teikens.map((v, i) => ({ v, r: V.groot * verklein(v), x: 70 + kans() * 260, rig: (i % 2 ? -1 : 1) * (kans() < 0.5 ? -1 : 1), s: V.spoed * (0.8 + kans() * 0.4) * (0.6 + 0.4 * verklein(v)), f: kans() * 6.28, raak: 0 }));
  return {
    V, teikens, mik: { x: B / 2, v: 100 }, t: kans() * 6, koeëls: V.koeëls, koeël: null, klaar: false,
    wieg() { return { x: V.swaai * Math.sin(this.t * 1.13 + 1), v: V.wieg * Math.sin(this.t * 1.75) }; },
    punt() { const w = this.wieg(); return { x: tussen(this.mik.x + w.x, 4, B - 4), v: tussen(this.mik.v + w.v, 6, DIEP) }; },
    draai(dx, dv) { this.mik.x = tussen(this.mik.x + dx, 10, B - 10); this.mik.v = tussen(this.mik.v + dv, 14, DIEP - 8); },
    skiet() {
      if (this.koeël || this.klaar || !this.koeëls) return false;
      this.koeëls -= 1;
      const p = this.punt();
      this.koeël = { ...p, t: 0, duur: 0.4 + 0.5 * (1 - p.v / DIEP) }; // ver skote vlieg langer
      return true;
    },
    /** Gee null, of { uit: "raak" | "kort" | "ver" | "agter" | "voor", x, v, teiken, wen, verloor } wanneer ’n koeël val. */
    stap(dt) {
      this.t += dt;
      for (const q of teikens) {
        if (q.raak) { q.raak += dt; continue; }
        q.x += q.rig * q.s * dt * (V.wieg ? 0.75 + 0.45 * Math.sin(this.t * 0.9 + q.f) : 1); // die wind is nie altyd ewe sterk nie
        const rand = q.r + 14;
        if (q.x < rand || q.x > B - rand) { q.x = tussen(q.x, rand, B - rand); q.rig = -q.rig; }
      }
      const k = this.koeël;
      if (!k) return null;
      k.t += dt;
      if (k.t < k.duur) return null;
      this.koeël = null;
      const oor = teikens.filter((q) => !q.raak);
      const q = oor.map((z) => [Math.hypot(z.x - k.x, z.v - k.v) - z.r, z]).sort((a, b) => a[0] - b[0])[0];
      const uit = { x: k.x, v: k.v, teiken: q[1], uit: "raak", wen: false, verloor: false };
      if (q[0] <= 3) { q[1].raak = 0.001; uit.wen = oor.length === 1; }
      else {
        const dx = (k.x - q[1].x) * q[1].rig, dv = k.v - q[1].v;
        uit.uit = Math.abs(dv) > Math.abs(dx) ? (dv > 0 ? "kort" : "ver") : dx < 0 ? "agter" : "voor";
      }
      uit.verloor = !uit.wen && !this.koeëls;
      this.klaar = uit.wen || uit.verloor;
      return uit;
    },
  };
}

/** wrak.kanon: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function kanon({ T, wrak, bronne }) {
  const W = T.kanon, rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vlak = 0, see = null, raam = 0, vorige = 0, wag = null, sk = 1, H = 400, hor = 100, links = 0, breed = B, skop = 0, rook = [], spatte = [], vinger = null;
  const pille = VLAKKE.map((_, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${W.vlakke[i]}`);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const doek = el("canvas", { class: "misdoek", tabindex: 0, role: "application", "aria-label": `${W.title}. ${W.sleutels}` });
  const c = doek.getContext("2d");
  const toneel = el("div", { class: "bordtoneel mistoneel skiettoneel" }, doek);
  const sê = el("p", { class: "bordsê", role: "status" });
  const vuur = ikoonknop("vuur", W.skiet, "groot vuur");
  const telbord = kanse(W.kanse, "koeël");
  const vel = maakVel();
  const veld = el("div", { class: "bordspel kanonspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), toneel, telbord.e, el("div", { class: "bordvoet" }, sê, vuur));

  function meet() {
    const b = toneel.clientWidth, h = toneel.clientHeight;
    if (!b || !h) return;
    const s = Math.min(b / B, h / 330), p = Math.min(2, devicePixelRatio || 1);
    H = h / s; breed = b / s; links = (breed - B) / 2;
    hor = Math.max(74, H * 0.27);
    sk = s * p;
    doek.width = Math.round(b * p); doek.height = Math.round(h * p);
    doek.style.width = `${b}px`; doek.style.height = `${h}px`;
    if (see) verf();
  }
  const Y = (v) => hor + 22 + v * 0.98; // die middel van ’n teiken op hierdie diepte
  const sirkel = (x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };

  function agter() {
    const g = c.createLinearGradient(0, 0, 0, hor);
    g.addColorStop(0, "#5fa9d6"); g.addColorStop(1, "#d8edf2");
    c.fillStyle = g; c.fillRect(-links, 0, breed, hor + 1);
    for (const [x, y, r] of [[0.16, 0.42, 17], [0.22, 0.34, 23], [0.29, 0.43, 16], [0.7, 0.24, 14], [0.75, 0.17, 19], [0.81, 0.25, 13]]) sirkel(x * breed - links, y * hor, r, "rgb(255 255 255 / .72)");
    c.fillStyle = "#6f8f63"; c.beginPath(); c.moveTo(breed * 0.42 - links, hor); c.quadraticCurveTo(breed * 0.6 - links, hor - 20, breed * 0.78 - links, hor - 11); c.lineTo(breed - links, hor - 24); c.lineTo(breed - links, hor); c.fill();
    c.fillStyle = "#d9cda4"; c.fillRect(breed * 0.42 - links, hor - 3, breed, 3);
    const s = c.createLinearGradient(0, hor, 0, H);
    s.addColorStop(0, "#4f9fb0"); s.addColorStop(0.35, "#237488"); s.addColorStop(1, "#0f4257");
    c.fillStyle = s; c.fillRect(-links, hor, breed, H - hor);
    c.lineCap = "round";
    for (let i = 0; i < 17; i++) { // golwe wat nader groter word
      const d = i / 16, y = hor + 5 + (H - hor) * d ** 1.5, w = 14 + 60 * d, sy = Math.sin(see.t * 0.8 + i * 1.9) * (4 + 14 * d);
      c.lineWidth = 0.8 + 2.4 * d;
      for (let k = 0; k * w * 2.3 < breed + 90; k++) {
        const x = k * w * 2.3 - links - 40 + ((i * 53) % 60) + sy;
        c.strokeStyle = (i + k) % 3 ? "rgb(170 222 226 / .34)" : "rgb(255 255 255 / .5)";
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - w * 0.16, x + w, y); c.stroke();
      }
    }
  }
  function vlot(q) {
    const s = q.r, y = Y(q.v) + Math.sin(see.t * 1.6 + q.f) * 1.6, weg = Math.min(1, q.raak / 1.1);
    if (weg >= 1) return;
    c.save();
    c.translate(q.x, y);
    c.globalAlpha = 1 - weg * 0.75;
    c.rotate(Math.sin(see.t * 1.3 + q.f) * 0.05 + weg * 1.1);
    c.translate(0, weg * s * 1.6);
    c.strokeStyle = "#5d3b20"; c.lineWidth = s * 0.16;
    c.beginPath(); c.moveTo(-s * 0.72, s * 1.5); c.lineTo(-s * 0.3, s * 0.5); c.moveTo(s * 0.72, s * 1.5); c.lineTo(s * 0.3, s * 0.5); c.stroke();
    c.fillStyle = "rgb(255 255 255 / .55)"; c.beginPath(); c.ellipse(0, s * 1.68, s * 1.7, s * 0.26, 0, 0, 7); c.fill();
    c.fillStyle = "#9a6b3c"; c.strokeStyle = "#3b2413"; c.lineWidth = Math.max(0.8, s * 0.06);
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.rect(i * s * 0.58 - s * 0.29, s * 1.34, s * 0.58, s * 0.3); c.fill(); c.stroke(); }
    [["#7a1d14", 1.06], ["#c8372d", 1], ["#fbf5e6", 0.76], ["#c8372d", 0.52], ["#fbf5e6", 0.3], ["#c8372d", 0.13]].forEach(([k, d]) => sirkel(0, 0, s * d, k));
    c.fillStyle = "rgb(255 255 255 / .16)"; c.beginPath(); c.arc(0, 0, s, 2.4, 5.1); c.fill();
    c.restore();
  }
  const voet = () => [B / 2, H + 6];
  /** Die kanon van agter: hy draai na die mikpunt, en wys hoër vir ’n ver skoot. */
  function loop(p) {
    const [x, y] = voet(), hoek = Math.atan2(p.x - x, y - Y(p.v)) * 0.8, lank = Math.min(118, (H - hor) * 0.42) + (1 - p.v / DIEP) * 16;
    return { hoek, lank, mond: [x + Math.sin(hoek) * lank, y - Math.cos(hoek) * lank] };
  }
  function kanonprent(p) {
    const { hoek, lank } = loop(p), [x, y] = voet();
    c.save();
    c.translate(x, y + skop * 16);
    c.rotate(hoek);
    c.fillStyle = "#6b4125"; c.strokeStyle = "#2a1a0e"; c.lineWidth = 2.5; // die onderstel
    c.beginPath(); c.moveTo(-46, 12); c.lineTo(-36, -46); c.lineTo(36, -46); c.lineTo(46, 12); c.fill(); c.stroke();
    c.fillStyle = "#8a5a33"; c.fillRect(-35, -43, 9, 60); c.fillRect(26, -43, 9, 60);
    for (const s of [-1, 1]) { c.fillStyle = "#4a2d18"; c.beginPath(); c.roundRect(s * 50 - 7, -34, 14, 44, 6); c.fill(); c.stroke(); }
    const g = c.createLinearGradient(-26, 0, 26, 0);
    g.addColorStop(0, "#0d1114"); g.addColorStop(0.32, "#66747b"); g.addColorStop(0.48, "#39444a"); g.addColorStop(1, "#0b0e10");
    c.fillStyle = g; c.strokeStyle = "#07090a"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-25, -4); c.quadraticCurveTo(-26, -40, -15, -lank + 10); c.lineTo(-17, -lank + 4); c.lineTo(-15, -lank - 3); c.lineTo(15, -lank - 3); c.lineTo(17, -lank + 4); c.lineTo(15, -lank + 10); c.quadraticCurveTo(26, -40, 25, -4); c.quadraticCurveTo(0, 14, -25, -4); c.fill(); c.stroke();
    c.strokeStyle = "rgb(190 205 210 / .5)"; c.lineWidth = 2.4;
    for (const [q, b] of [[0.3, 23.5], [0.62, 19.5], [0.84, 16]]) { c.beginPath(); c.moveTo(-b, -lank * q); c.quadraticCurveTo(0, -lank * q + 5, b, -lank * q); c.stroke(); }
    c.restore();
  }
  function verf() {
    const p = see.punt(), nou = see.t;
    c.setTransform(sk, 0, 0, sk, links * sk, 0);
    agter();
    for (const q of [...see.teikens].sort((a, b) => a.v - b.v)) vlot(q);
    spatte = spatte.filter((s) => nou - s.t < 1.1);
    for (const s of spatte) {
      const d = (nou - s.t) / 1.1, g = verklein(s.v) * 1.15, h = Math.sin(Math.min(1, d * 1.25) * Math.PI) * 58 * g;
      c.fillStyle = `rgb(255 255 255 / ${(0.95 * (1 - d * d)).toFixed(2)})`;
      for (const [x, q] of [[-9, 0.55], [0, 1], [9, 0.62]]) { c.beginPath(); c.moveTo(s.x + x * g - 5 * g, s.y); c.quadraticCurveTo(s.x + x * g * 1.6, s.y - h * q * 1.7, s.x + x * g + 5 * g, s.y); c.fill(); }
      c.strokeStyle = `rgb(255 255 255 / ${(0.7 * (1 - d)).toFixed(2)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(s.x, s.y, 10 + 30 * d * g, (10 + 30 * d * g) * 0.3, 0, 0, 7); c.stroke();
    }
    if (!see.klaar) { // waar die koeël sal val: die ring wieg saam met die skip
      const y = Y(p.v), r = 20 * verklein(p.v) + 3;
      c.globalAlpha = see.koeël ? 0.35 : 1;
      for (const [k, w] of [["rgb(15 35 48 / .75)", 5], ["#ffe58a", 2.4]]) {
        c.strokeStyle = k; c.lineWidth = w;
        c.beginPath(); c.arc(p.x, y, r, 0, 7);
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(p.x + a * (r - 5), y + b * (r - 5)); c.lineTo(p.x + a * (r + 7), y + b * (r + 7)); }
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    kanonprent(p);
    rook = rook.filter((r) => nou - r.t < 1.2);
    for (const r of rook) { const d = (nou - r.t) / 1.2; sirkel(r.x + r.dx * d, r.y - 26 * d, r.r * (0.6 + 1.4 * d), `rgb(236 238 236 / ${(0.75 * (1 - d)).toFixed(2)})`); }
    const k = see.koeël;
    if (k) {
      const d = k.t / k.duur, [mx, my] = k.mond, y = my + (Y(k.v) - my) * d - Math.sin(d * Math.PI) * (26 + 60 * (1 - k.v / DIEP));
      sirkel(mx + (k.x - mx) * d, y, 10 - 7.5 * d, "#14191c");
    }
  }

  function tik(nou) {
    raam = 0;
    if (!sigbaar()) return;
    const dt = Math.min(0.05, (nou - vorige) / 1000);
    vorige = nou;
    if (sleutels.size && !see.klaar) see.draai(((sleutels.has("ArrowRight") ? 1 : 0) - (sleutels.has("ArrowLeft") ? 1 : 0)) * 150 * dt, ((sleutels.has("ArrowDown") ? 1 : 0) - (sleutels.has("ArrowUp") ? 1 : 0)) * 95 * dt);
    skop = Math.max(0, skop - dt * 3.2);
    const u = see.stap(dt);
    if (u) val(u);
    verf();
    raam = requestAnimationFrame(tik);
  }
  const sigbaar = () => see && toneel.clientWidth && !document.hidden && vel.hidden;
  function loopaan() { if (raam || !sigbaar()) return; vorige = performance.now(); raam = requestAnimationFrame(tik); }

  function val(u) {
    vuur.disabled = see.klaar;
    sê.textContent = W[u.uit];
    if (u.uit === "raak") { if (u.wen) klank.brander(); else klank.kraak(); navigator.vibrate?.(80); }
    else { klank.plas(); spatte.push({ x: u.x, v: u.v, y: Y(u.v) + 8, t: see.t }); }
    if (see.klaar) { if (!u.verloor) gewen(veld); wag = setTimeout(() => wysEinde(u.verloor), 1500); }
  }
  function skiet() {
    if (!see || !vel.hidden || !see.skiet()) return;
    const p = { x: see.koeël.x, v: see.koeël.v }, { mond } = loop(p);
    see.koeël.mond = mond;
    vuur.disabled = true;
    telbord.wys(see.koeëls);
    skop = rustig ? 0 : 1;
    rook.push(...[[-16, 11], [0, 16], [16, 12], [6, 9]].map(([dx, r]) => ({ x: mond[0], y: mond[1], dx, r, t: see.t })));
  }

  function bou(v = vlak) {
    vlak = v;
    clearTimeout(wag);
    vel.hidden = true;
    veld.inert = false;
    vuur.disabled = false;
    see = maakSkietsee(VLAKKE[v]);
    rook = []; spatte = []; skop = 0; vinger = null; sleutels.clear();
    telbord.wys(see.koeëls);
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    sê.textContent = W.hoe[v];
    meet();
    loopaan();
    doek.focus({ preventScroll: true });
  }
  function wysEinde(verloor) {
    slot({ veld, vel, W, teks: verloor ? W.verloor : W.einde[vlak], verloor, laaste: vlak === VLAKKE.length - 1, prent: verloor ? skildery(`kanon-${wrak.id}`, "heelbord") : kenteken(wrak.id, "heelpenning"),
      bron: verloor ? null : bronne(wrak.kanon[vlak]), verder: () => bou(vlak + 1), weer: () => bou() });
  }

  // ’n Vinger sleep die ring saam, sonder om dit toe te maak. ’n Muis wys self waar, en ’n klik skiet.
  const plek = (ev) => { const r = doek.getBoundingClientRect(), s = r.height / H; return [(ev.clientX - r.left) / s - links, (ev.clientY - r.top) / s]; };
  const na = (ev) => { const [x, y] = plek(ev); see.mik.x = 0; see.mik.v = 0; see.draai(x, (y - hor - 22) / 0.98); };
  toneel.addEventListener("pointerdown", (ev) => {
    if (ev.button || !see) return;
    if (ev.pointerType === "mouse") { na(ev); skiet(); return; }
    if (vinger) return;
    vinger = { id: ev.pointerId, p: plek(ev) };
    toneel.setPointerCapture(ev.pointerId);
  });
  toneel.addEventListener("pointermove", (ev) => {
    if (!see || see.klaar) return;
    if (ev.pointerType === "mouse") { na(ev); return; }
    if (vinger?.id !== ev.pointerId) return;
    const q = plek(ev);
    see.draai((q[0] - vinger.p[0]) * 1.25, (q[1] - vinger.p[1]) * 1.25);
    vinger.p = q;
  });
  for (const s of ["pointerup", "pointercancel"]) toneel.addEventListener(s, (ev) => { if (vinger?.id === ev.pointerId) vinger = null; });
  const sleutels = new Set();
  doek.addEventListener("keydown", (ev) => {
    if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); if (!ev.repeat) skiet(); return; }
    if (!ev.key.startsWith("Arrow")) return;
    ev.preventDefault();
    sleutels.add(ev.key);
  });
  doek.addEventListener("keyup", (ev) => sleutels.delete(ev.key));
  doek.addEventListener("blur", () => sleutels.clear());
  // ’n tweede duim kry nie ’n click van die blaaier nie, daarom pointerdown; click is net vir die sleutelbord en skermlesers
  vuur.addEventListener("pointerdown", (ev) => { if (!ev.button && !vuur.disabled) skiet(); });
  vuur.addEventListener("click", (ev) => { if (!ev.detail) skiet(); });
  document.addEventListener("visibilitychange", loopaan);
  new ResizeObserver(() => { meet(); loopaan(); }).observe(toneel);
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => {} };
}
