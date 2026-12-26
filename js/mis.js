// Deur die mis: stuur die Zeepaard tussen die rotse deur. ’n Mens sien net wat in die lig van die lantern is, en die kers brand op.
// Drie stampe en die skip sit vas. Gryp ’n lantern vir meer lig. Die reëls (maakVaart) werk sonder enige skerm, sodat dit apart getoets kan word.
import { el, skildery } from "./gedeel.js";
import { vlakpil } from "./ikone.js";
import { kanse, maakVel, slot } from "./slot.js";
import * as klank from "./klank.js";

export const B = 400; // die see is 400 breed; die hoogte hang van die skerm af
const LEWENS = 3, SKIP = 15, SY = 250;
// ver: hoe ver tot by die oop see. spoed: per sekonde. lig: van tot. gat: hoe wyd die veilige pad is. ry: hoe ver die rye rotse uitmekaar lê.
// stroom: hoe hard die see jou eenkant toe trek. draai: hoe skerp die pad draai. Sien simmis2.mjs vir hoe moeilik elke vlak is.
export const VLAKKE = [
  { ver: 3900, spoed: 125, lig: [205, 160], gat: 150, ry: 160, stroom: 0, draai: 0.31 },
  { ver: 5400, spoed: 150, lig: [195, 135], gat: 135, ry: 155, stroom: 0, draai: 0.36 },
  { ver: 7200, spoed: 172, lig: [190, 122], gat: 130, ry: 165, stroom: 28, draai: 0.4 },
];
const tussen = (x, a, b) => Math.max(a, Math.min(b, x));

/** ’n Vaart: rotse om ’n pad wat altyd moontlik is. stap(dt, na): na is waarheen die speler stuur, 0 tot B, of null. */
export function maakVaart(V, kans = Math.random) {
  const rotse = [], lanterns = [];
  let pad = B / 2, sy = kans() < 0.5 ? -1 : 1;
  for (let y = 420, i = 0; y < V.ver - 150; y += V.ry, i++) {
    if (kans() < 0.3) sy = -sy;
    const skuif = V.ry * (SY / V.spoed) * V.draai; // nooit verder as wat die skip in die tyd kan draai nie
    pad += sy * skuif * (0.35 + kans() * 0.65);
    if (pad < 75 || pad > B - 75) { pad = tussen(pad, 75, B - 75); sy = -sy; }
    for (const kant of [-1, 1]) {
      const rand = pad + (kant * V.gat) / 2, plek = kant < 0 ? rand : B - rand; // hoeveel see oor is aan hierdie kant
      if (plek < 14) continue;
      const r = tussen(20 + kans() * 26, 14, Math.max(16, plek / 1.6));
      rotse.push({ x: rand + kant * r, y: y + (kans() - 0.5) * 36, r, v: Math.floor(kans() * 6), h: kans() * 6.28 });
      const oor = plek - 2 * r;
      if (oor > 60) rotse.push({ x: rand + kant * (2 * r + oor / 2), y: y + (kans() - 0.5) * 70, r: tussen(oor * 0.3, 16, 40), v: Math.floor(kans() * 6), h: kans() * 6.28 });
    }
    if (i % 9 === 6) lanterns.push({ x: tussen(pad + (kans() - 0.5) * 40, 30, B - 30), y: y + V.ry / 2, weg: false });
  }
  return {
    V, rotse, lanterns, x: B / 2, vx: 0, y: 0, t: 0, lewens: LEWENS, kers: 1, veilig: 0, klaar: false,
    /** Hoe ver ’n mens sien. */
    lig() { return V.lig[1] + (V.lig[0] - V.lig[1]) * this.kers; },
    stroom() { return V.stroom * Math.sin(this.t * 0.7); },
    /** Gee "raak", "lig", "wen", "verloor" of null. */
    stap(dt, na) {
      if (this.klaar) return null;
      this.t += dt;
      this.y += V.spoed * dt;
      this.kers = Math.max(0, this.kers - dt / ((V.ver / V.spoed) * 0.55));
      this.veilig = Math.max(0, this.veilig - dt);
      const wil = na === null ? 0 : tussen((na - this.x) * 7, -SY, SY);
      this.vx += (wil - this.vx) * Math.min(1, dt * 11);
      this.x = tussen(this.x + (this.vx + this.stroom()) * dt, 16, B - 16);
      if (this.y >= V.ver) { this.klaar = true; return "wen"; }
      for (const l of lanterns) if (!l.weg && Math.hypot(l.x - this.x, l.y - this.y) < 34) { l.weg = true; this.kers = Math.min(1, this.kers + 0.6); return "lig"; }
      if (this.veilig) return null;
      // die romp is lank en smal: toets die boeg en die agterstewe
      if (!rotse.some((r) => Math.abs(r.y - this.y) < 90 && [18, -14].some((d) => Math.hypot(r.x - this.x, r.y - this.y - d) < r.r * 0.88 + SKIP - 3))) return null;
      this.lewens -= 1;
      this.veilig = 1.6;
      if (this.lewens) return "raak";
      this.klaar = true;
      return "verloor";
    },
  };
}

/** wrak.mis: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function mis({ T, wrak, bronne }) {
  const W = T.mis, rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vlak = 0, vaart = null, loop = false, raam = 0, vorige = 0, na = null, vinger = null, wag = null, skud = 0, oop = 0, H = 600, sk = 1;
  const pille = VLAKKE.map((_, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${W.vlakke[i]}`);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const doek = el("canvas", { class: "misdoek", tabindex: 0, role: "application", "aria-label": `${W.title}. ${W.sleutels}` });
  const c = doek.getContext("2d"), misdoek = document.createElement("canvas"), m = misdoek.getContext("2d");
  const begin = el("p", { class: "misbegin", "aria-hidden": "true" }, el("b", { text: "←" }), el("span", { class: "skippie" }), el("b", { text: "→" }));
  begin.querySelector(".skippie").textContent = "☝";
  const balk = el("div", { class: "misvordering", "aria-hidden": "true" }, el("i"));
  const telbord = kanse(W.kanse);
  const toneel = el("div", { class: "bordtoneel mistoneel" }, doek, begin, balk);
  const sê = el("p", { class: "bordsê", role: "status" });
  const vel = maakVel();
  const veld = el("div", { class: "bordspel misspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), toneel, telbord.e, el("div", { class: "bordvoet" }, sê));
  const rotsprent = new Image();
  rotsprent.src = "beelde/rots.webp";
  let rotsvorms = [];

  /** Ses rotse, een keer geteken, met die geskilderde klip daarop. */
  function maakRotse() {
    rotsvorms = Array.from({ length: 6 }, (_, k) => {
      const d = document.createElement("canvas"), g = d.getContext("2d");
      d.width = d.height = 200;
      g.translate(100, 100);
      const pad = (s) => { g.beginPath(); for (let i = 0; i < 18; i++) { const h = (i / 18) * 6.283, r = s * (0.88 + 0.08 * Math.sin(h * 3 + k * 1.7) + 0.05 * Math.sin(i * 2.6 + k * 3)); g.lineTo(Math.cos(h) * r, Math.sin(h) * r); } g.closePath(); };
      g.fillStyle = "rgb(255 255 255 / .35)"; pad(96); g.fill();
      g.fillStyle = "rgb(255 255 255 / .8)"; pad(87); g.fill();
      g.fillStyle = "#2b2a28"; pad(78); g.fill();
      g.save();
      pad(76);
      g.clip();
      if (rotsprent.naturalWidth) { g.rotate(k); g.drawImage(rotsprent, -110, -110, 220, 220); }
      g.restore();
      const l = g.createRadialGradient(-22, -30, 8, 0, 0, 84);
      l.addColorStop(0, "rgb(255 240 205 / .3)"); l.addColorStop(1, "rgb(5 14 20 / .6)");
      g.fillStyle = l; pad(78); g.fill();
      return d;
    });
  }
  rotsprent.addEventListener("load", () => { maakRotse(); if (vaart) verf(); });

  function meet() {
    const b = toneel.clientWidth, h = toneel.clientHeight;
    if (!b || !h) return;
    const w = Math.min(b, h * 1.3), p = Math.min(2, devicePixelRatio || 1);
    H = (B * h) / w;
    sk = (w / B) * p;
    doek.width = Math.round(w * p); doek.height = Math.round(h * p);
    doek.style.width = `${w}px`; doek.style.height = `${h}px`;
    misdoek.width = 200; misdoek.height = Math.ceil(H / 2);
    if (vaart) verf();
  }
  const skipY = () => H - Math.min(150, H * 0.27); // plek onder vir die duim

  function skip(x, y) {
    c.save();
    c.translate(x, y);
    c.rotate(tussen(vaart.vx / SY, -1, 1) * 0.42);
    if (vaart.veilig && Math.floor(vaart.veilig * 9) % 2) c.globalAlpha = 0.45;
    c.fillStyle = "rgb(255 255 255 / .5)"; // die skuim agter haar
    c.beginPath(); c.moveTo(-9, 22); c.quadraticCurveTo(-18, 52, -25, 74); c.lineTo(25, 74); c.quadraticCurveTo(18, 52, 9, 22); c.fill();
    c.fillStyle = "#4a2d1a"; c.strokeStyle = "#1f120a"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -38); c.quadraticCurveTo(15, -18, 13, 12); c.lineTo(10, 30); c.lineTo(-10, 30); c.lineTo(-13, 12); c.quadraticCurveTo(-15, -18, 0, -38); c.fill(); c.stroke();
    c.fillStyle = "#a9794a";
    c.beginPath(); c.moveTo(0, -29); c.quadraticCurveTo(9, -14, 8, 12); c.lineTo(6, 25); c.lineTo(-6, 25); c.lineTo(-8, 12); c.quadraticCurveTo(-9, -14, 0, -29); c.fill();
    for (const [sy, b] of [[-13, 19], [3, 23], [18, 17]]) { // drie seile
      c.fillStyle = "#f4ecd6"; c.strokeStyle = "#8a7a58"; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(-b, sy + 3); c.quadraticCurveTo(0, sy - 16, b, sy + 3); c.quadraticCurveTo(0, sy - 1, -b, sy + 3); c.fill(); c.stroke();
    }
    c.fillStyle = "#ffe08a"; c.beginPath(); c.arc(0, -36, 4, 0, 7); c.fill();
    c.restore();
  }
  function verf() {
    const y0 = skipY(), sy = (y) => y0 - (y - vaart.y), t = vaart.t;
    c.setTransform(sk, 0, 0, sk, 0, 0);
    if (skud > 0 && !rustig) c.translate((Math.random() - 0.5) * 9 * skud, (Math.random() - 0.5) * 9 * skud);
    c.fillStyle = "#175a63"; c.fillRect(-10, -10, B + 20, H + 20);
    c.lineWidth = 2; c.lineCap = "round"; // golfies wat verbyskuif
    for (let i = Math.floor((vaart.y - 160) / 34); i * 34 < vaart.y + H; i++) for (let k = 0; k < 4; k++) {
      const x = ((((i * 137 + k * 103) % 440) + 440) % 440) - 20 + Math.sin(t + i) * 5, y = sy(i * 34);
      c.strokeStyle = (i + k) % 3 ? "rgb(120 196 196 / .28)" : "rgb(225 245 240 / .42)";
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 6, x + 18, y); c.stroke();
    }
    for (const r of vaart.rotse) {
      const y = sy(r.y);
      if (y < -60 || y > H + 60 || !rotsvorms.length) continue;
      const s = r.r * 1.28;
      c.save(); c.translate(r.x, y); c.rotate(r.h); c.drawImage(rotsvorms[r.v], -s, -s, 2 * s, 2 * s); c.restore();
    }
    skip(vaart.x, y0);
    // die mis: alles toe, behalve die lig om die skip
    const L = vaart.lig() * (rustig ? 1 : 1 + Math.sin(t * 9) * 0.012) + oop * 900, h = misdoek.height;
    m.globalCompositeOperation = "source-over";
    m.clearRect(0, 0, 200, h);
    m.fillStyle = "#b9c4c6"; m.fillRect(0, 0, 200, h);
    for (let i = 0; i < 9; i++) { // wolke wat dryf
      const x = ((i * 71 + t * (6 + (i % 3) * 5)) % 300) - 50, y = ((i * 97 + vaart.y * 0.16) % (h + 120)) - 60, w = m.createRadialGradient(x, y, 4, x, y, 62);
      w.addColorStop(0, i % 2 ? "rgb(238 241 240 / .75)" : "rgb(148 163 168 / .55)"); w.addColorStop(1, "rgb(190 200 202 / 0)");
      m.fillStyle = w; m.fillRect(x - 62, y - 62, 124, 124);
    }
    m.globalCompositeOperation = "destination-out";
    const gx = vaart.x / 2, gy = (y0 - 40) / 2, g = m.createRadialGradient(gx, gy, 0, gx, gy, L / 2);
    g.addColorStop(0, "rgb(0 0 0 / 1)"); g.addColorStop(0.72, "rgb(0 0 0 / .96)"); g.addColorStop(1, "rgb(0 0 0 / 0)");
    m.fillStyle = g; m.fillRect(0, 0, 200, h);
    c.drawImage(misdoek, 0, 0, B, h * 2);
    const w = c.createRadialGradient(vaart.x, y0 - 36, 4, vaart.x, y0 - 36, L * 0.8);
    w.addColorStop(0, "rgb(255 205 110 / .3)"); w.addColorStop(1, "rgb(255 205 110 / 0)");
    c.fillStyle = w; c.fillRect(0, 0, B, H);
    for (const l of vaart.lanterns) { // ’n lantern skyn deur die mis
      const y = sy(l.y);
      if (l.weg || y < -40 || y > H + 40) continue;
      const q = c.createRadialGradient(l.x, y, 2, l.x, y, 40);
      q.addColorStop(0, "rgb(255 214 110 / .95)"); q.addColorStop(0.3, "rgb(255 190 80 / .5)"); q.addColorStop(1, "rgb(255 190 80 / 0)");
      c.fillStyle = q; c.fillRect(l.x - 40, y - 40, 80, 80);
      c.fillStyle = "#6b3f12"; c.fillRect(l.x - 8, y - 12, 16, 24); c.fillStyle = "#ffe9a8"; c.fillRect(l.x - 5, y - 8, 10, 16);
    }
    balk.firstChild.style.width = `${Math.min(100, (vaart.y / vaart.V.ver) * 100)}%`;
  }

  function tik(nou) {
    if (!loop) return;
    raam = requestAnimationFrame(tik);
    let dt = Math.min(0.05, (nou - vorige) / 1000); // ’n blad wat gehang het, laat die skip nie spring nie
    vorige = nou;
    skud = Math.max(0, skud - dt * 2.5);
    if (vaart.klaar) { oop = vaart.lewens ? Math.min(1, oop + dt * 0.8) : 0; if (vaart.lewens) { vaart.y += vaart.V.spoed * dt; vaart.t += dt; } verf(); return; }
    while (dt > 0) {
      const uit = vaart.stap(Math.min(dt, 0.0167), na);
      dt -= 0.0167;
      if (uit === "raak" || uit === "verloor") { skud = 1; klank.kraak(); telbord.wys(vaart.lewens); sê.textContent = uit === "raak" ? W.raak : W.vas; navigator.vibrate?.(120); }
      if (uit === "lig") { klank.plas(); sê.textContent = W.lig; }
      if (uit === "wen") { klank.brander(); sê.textContent = W.oop; }
      if (uit === "wen" || uit === "verloor") { wag = setTimeout(() => wysEinde(uit === "verloor"), 1700); break; }
    }
    verf();
  }
  function vaar() {
    if (loop || !vaart || !vel.hidden) return;
    loop = true;
    begin.hidden = true;
    vorige = performance.now();
    raam = requestAnimationFrame(tik);
  }
  function wagvir() { loop = false; cancelAnimationFrame(raam); na = null; vinger = null; if (vaart && !vaart.klaar) begin.hidden = false; }

  function bou(v = vlak) {
    vlak = v;
    clearTimeout(wag);
    wagvir();
    vel.hidden = true;
    veld.inert = false;
    vaart = maakVaart(VLAKKE[v]);
    skud = oop = 0;
    begin.hidden = false;
    telbord.wys(LEWENS);
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    sê.textContent = W.hoe[v];
    meet();
    doek.focus({ preventScroll: true });
  }
  function wysEinde(verloor) {
    wagvir();
    const b = wrak.mis[vlak];
    slot({ veld, vel, W, teks: verloor ? W.verloor : W.einde[vlak], verloor, laaste: vlak === VLAKKE.length - 1,
      prent: verloor ? skildery(`mis-${wrak.id}`, "heelbord") : el("img", { class: "heelbord", src: `beelde/kenteken-${wrak.id}.svg`, alt: "", width: 200, height: 200 }),
      bron: b.length ? bronne(b) : null, verder: () => bou(vlak + 1), weer: () => bou() });
  }

  // Een duim: die skip volg jou vinger links en regs. ’n Mens kan enige plek op die see druk.
  const plek = (ev) => { const r = doek.getBoundingClientRect(); return ((ev.clientX - r.left) / r.width) * B; };
  toneel.addEventListener("pointerdown", (ev) => { if (ev.button || vinger !== null) return; vinger = ev.pointerId; toneel.setPointerCapture(ev.pointerId); na = plek(ev); vaar(); });
  toneel.addEventListener("pointermove", (ev) => { if (ev.pointerId === vinger) na = plek(ev); else if (loop && ev.pointerType === "mouse" && vinger === null) na = plek(ev); });
  for (const s of ["pointerup", "pointercancel"]) toneel.addEventListener(s, (ev) => { if (ev.pointerId !== vinger) return; vinger = null; if (ev.pointerType !== "mouse") na = null; });
  const af = new Set();
  const stuur = () => { const d = (af.has("ArrowRight") ? 1 : 0) - (af.has("ArrowLeft") ? 1 : 0); na = d ? (d > 0 ? B * 3 : -B * 2) : null; };
  doek.addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    af.add(ev.key);
    stuur();
    vaar();
  });
  doek.addEventListener("keyup", (ev) => { if (af.delete(ev.key)) stuur(); });
  doek.addEventListener("blur", () => { if (af.size) { af.clear(); na = null; } });
  document.addEventListener("visibilitychange", () => { if (document.hidden && loop && !vaart.klaar) wagvir(); });
  new ResizeObserver(meet).observe(toneel);
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => { if (vaart && !vaart.klaar) wagvir(); } };
}
