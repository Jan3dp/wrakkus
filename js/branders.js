// Die storm se duik: ’n wrak in vlak water, waar branders jou rondgooi. Swem van houvas na houvas, waaier die sand weg, en kom terug na die boot.
// Anders as by die eerste duik is daar nie kamers of haaie nie. Die see self is die gevaar, en ’n mens sien elke brander vooraf kom.
// Die reëls (maakSwem) werk sonder enige skerm, sodat dit apart getoets kan word (simbrander.mjs).
// Die wrak is uitgedink. Die dinge lyk soos dinge van regte wrakke in Algoabaai, sien inhoud/duikboek.json. Niemand kom in hierdie spel om nie.
import { el, goedprent } from "./gedeel.js";
import { duikdele } from "./duikdele.js";
import { ikoon, vlakpil } from "./ikone.js";
import { gewen, maakVel, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

const VAART = 150, GOLF = 430, HOU = 34, GRAAF = 40;
// len: hoe lank die wrak lê. lug: sekondes. goed: hoeveel om te kry. seester: hopies sonder ’n ding. tussen: sekondes tussen branders. stel: hoeveel branders op ’n slag.
// grawe: sekondes om ’n ding oop te kry. roes: hoeveel houvaste breek ná een brander. val: ’n brander slaan ook ’n ding uit jou sak. mis: hoe troebel die water is.
export const VLAKKE = [
  { len: 1500, lug: 74, goed: 3, seester: 1, tussen: 7.4, stel: 1, grawe: 1.1, roes: 0, val: false, mis: 0 },
  { len: 1800, lug: 84, goed: 4, seester: 2, tussen: 7.2, stel: 2, grawe: 1.3, roes: 0, val: true, mis: 0.3 },
  { len: 2100, lug: 98, goed: 5, seester: 2, tussen: 6.6, stel: 2, grawe: 1.4, roes: 4, val: true, mis: 0.55 },
];
export const DIEP = 330;
const tussen = (x, a, b) => Math.max(a, Math.min(b, x));

/** ’n Duik. stap(dt, na): na is die plek waarheen die duiker swem, of null as die speler los. */
export function maakSwem(V, kans = Math.random) {
  const W = V.len, breek = W - 250, boot = W - 110;
  const skommel = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(kans() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const n = Math.round((breek - 160) / 215), stap = (breek - 160) / n;
  const houvas = Array.from({ length: n + 1 }, (_, i) => ({ x: 130 + i * stap + (kans() - 0.5) * 34, y: DIEP - 30, roes: false, stukkend: false }));
  for (const h of skommel(houvas.slice(1, -1)).slice(0, V.roes)) h.roes = true;
  // ’n hopie lê altyd tussen twee houvaste, sodat jy daarvoor moet los
  const plekke = skommel(houvas.slice(1).flatMap((h, i) => { const a = houvas[i].x, b = h.x, m = (a + b) / 2; return [m - 24 - kans() * 18, m + 24 + kans() * 18].slice(kans() < 0.5 ? 0 : 1).slice(0, 1); }));
  const soorte = [...Array.from({ length: V.goed }, (_, k) => ({ soort: "goed", k })), { soort: "bottel" }, ...Array.from({ length: V.seester }, () => ({ soort: "seester" }))];
  const hopies = soorte.slice(0, plekke.length).map((s, i) => ({ ...s, x: plekke[i], y: DIEP - 8, g: 0, oop: false, los: false }));
  const golwe = [];
  return {
    V, W, boot, breek, houvas, hopies, golwe, x: boot, y: 34, vx: 0, vy: 0, lug: 1, t: 0, klaar: false, seer: 0, tol: 0, terug: 0, volgende: 5.2, ondertoe: false, troebel: 0, vas: null,
    dra() { return hopies.filter((h) => h.soort === "goed" && h.oop).length; },
    /** Oor hoeveel sekondes die eerste brander by jou is, of Infinity. */
    kom() { return Math.min(Infinity, ...golwe.filter((g) => !g.raak).map((g) => (g.x - this.x) / GOLF).filter((s) => s > 0)); },
    naby() { return houvas.find((h) => !h.stukkend && Math.hypot(h.x - this.x, h.y - this.y) < HOU) ?? null; },
    /** Gee ’n lys van wat gebeur het: rol (’n brander begin), vat, bottel, seester, hou, gooi, verloor, breek (houvas), min, bo, op. */
    stap(dt, na) {
      const uit = [];
      if (this.klaar) return uit;
      this.t += dt; this.seer = Math.max(0, this.seer - dt); this.tol = Math.max(0, this.tol - dt); this.terug = Math.max(0, this.terug - dt); this.troebel = Math.max(0, this.troebel - dt * 0.22);
      if ((this.volgende -= dt) <= 0) {
        const m = V.stel === 1 ? 1 : 1 + Math.floor(kans() * V.stel);
        for (let i = 0; i < m; i++) golwe.push({ x: W + 60 + i * GOLF * 1.5, raak: false });
        this.volgende = V.tussen + (m - 1) * 1.5 + kans() * 1.4;
        uit.push("rol");
      }
      let wx = 0, wy = 0;
      if (na && !this.tol) { const dx = na.x - this.x, dy = na.y - this.y, d = Math.hypot(dx, dy); if (d > 7) { const s = Math.min(1, d / 34) * VAART; wx = (dx / d) * s; wy = (dy / d) * s; } }
      const k = Math.min(1, dt * (this.tol ? 1.5 : 6));
      this.vx += (wx - this.vx) * k; this.vy += (wy - this.vy) * k;
      this.vas = this.naby();
      const kom = this.kom(), trek = this.x > breek || this.vas ? 0 : this.terug > 0 ? 46 : kom < 1 ? 30 : 0; // die water trek terug see toe voor en ná ’n brander
      this.x = tussen(this.x + (this.vx + trek) * dt, 26, W - 24);
      this.y = tussen(this.y + this.vy * dt, 22, DIEP - 15);
      const voor = this.lug, vaart = Math.hypot(this.vx, this.vy);
      this.lug -= (dt / V.lug) * (vaart > 30 ? 1 : 0.75);
      for (const g of golwe) {
        g.x -= GOLF * dt;
        if (g.raak || g.x > this.x) continue;
        g.raak = true;
        if (this.x > breek) continue; // diep water: die golf rol verby
        this.terug = 1.9; this.troebel = 1;
        for (const h of hopies) if (!h.oop && !h.los && h.g > 0) h.g = 0; // die sand spoel weer toe
        if (this.vas) {
          uit.push("hou");
          if (this.vas.roes) { this.vas.stukkend = true; this.vas = null; uit.push("breek"); }
          continue;
        }
        const plat = this.y > DIEP - 44 ? 0.62 : 1; // teen die sand is die trek minder
        this.vx = -GOLF * plat; this.vy = -90 * plat; this.tol = 0.95 * plat; this.seer = 1.2; this.lug -= 0.11 * plat;
        uit.push("gooi");
        const laaste = V.val && hopies.filter((h) => h.soort === "goed" && h.oop).pop();
        if (laaste) { laaste.oop = false; laaste.los = true; laaste.g = 0; laaste.x = tussen(this.x - 60 - kans() * 90, 50, breek - 40); uit.push("verloor"); }
      }
      while (golwe.length && golwe[0].x < -500) golwe.shift();
      if (!this.tol) for (const h of hopies) {
        if (h.oop || Math.abs(h.x - this.x) > GRAAF || this.y < DIEP - 66 || vaart > 70) continue;
        h.g += dt / (h.los ? 0.35 : V.grawe);
        if (h.g < 1) break;
        h.oop = true;
        if (h.soort === "bottel") this.lug = Math.min(1, this.lug + 0.3);
        uit.push(h.soort === "goed" ? "vat" : h.soort);
        break;
      }
      if (voor >= 0.25 && this.lug < 0.25) uit.push("min");
      if (this.y > 110) this.ondertoe = true;
      if (this.lug <= 0) { this.lug = 0; this.klaar = true; uit.push("op"); } else if (this.ondertoe && this.dra() && this.y < 60 && Math.abs(this.x - boot) < 95) { this.klaar = true; uit.push("bo"); }
      return uit;
    },
  };
}

const PRENTE = { sand: "duik-sand", lug: "duik-lug", wier: "duik-wier", visse: "duik-visse", boeg: "brander-boeg", pyp: "brander-skoorsteen", agter: "brander-agter", paal: "brander-paal", seester: "brander-seester" };
const laaiPrent = (naam) => el("img", { src: `beelde/${naam}.webp`, alt: "" });

/** Die skerm. boek: { kies(n), bêre(ids) }, soos by die eerste duik. */
export function branders({ T, wrak, bronne, boek }) {
  const D = T.duiker, W = { ...D, ...T.storm }, B = T.duikboek, rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prent = Object.fromEntries(Object.entries(PRENTE).map(([k, n]) => [k, laaiPrent(n)])), dinge = {};
  let vlak = 0, s = null, ids = [], loop = false, raam = 0, vorige = 0, doel = null, wag = null, sk = 1, H = 420, wyd = 400, kx = 0, ky = 0, rig = -1, hoek = 0, skop = 0, flits = 0, blink = 0, bel = [], wolk = [], nuut = null, pas = null;
  const sleutels = new Set();
  const pille = VLAKKE.map((_, i) => { const b = vlakpil(i, `${T.graad[i]}: ${W.vlakke[i]}`); b.addEventListener("click", () => bou(i)); return b; });
  const doek = el("canvas", { class: "misdoek", tabindex: 0, role: "application", "aria-label": `${W.title}. ${W.sleutels}` }), c = doek.getContext("2d");
  const { sirkel, tenk, duikman } = duikdele(c);
  const lugbalk = el("i"), lugsr = el("span", { class: "sr" }), meter = el("div", { class: "lugmeter" }, ikoon("tenk"), el("span", { class: "lugbuis" }, lugbalk), lugsr);
  const vangs = el("div", { class: "vangs" }), plan = el("div", { class: "duikplan" });
  const toneel = el("div", { class: "bordtoneel mistoneel duiktoneel brandertoneel" }, doek, el("div", { class: "duikbo" }, meter, vangs), plan);
  const sê = el("p", { class: "bordsê", role: "status" }), vel = maakVel();
  const veld = el("div", { class: "bordspel misspel duikspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), toneel, el("div", { class: "bordvoet" }, sê));
  // sagte skuimkolle, een keer geverf
  const pof = Object.fromEntries([["wit", "236 250 248"], ["sand", "214 190 138"], ["groen", "96 168 160"]].map(([k, kleur]) => {
    const d = document.createElement("canvas"); d.width = d.height = 64; const x = d.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, `rgb(${kleur} / .85)`); g.addColorStop(0.5, `rgb(${kleur} / .4)`); g.addColorStop(1, `rgb(${kleur} / 0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return [k, d];
  }));

  function meet() {
    const b = toneel.clientWidth, h = toneel.clientHeight;
    if (!b || !h) return;
    const q = Math.max(0.5, Math.min(b / 330, h / 465)), p = Math.min(2, devicePixelRatio || 1);
    H = h / q; wyd = b / q; sk = q * p;
    doek.width = Math.round(b * p); doek.height = Math.round(h * p); doek.style.width = `${b}px`; doek.style.height = `${h}px`;
    if (s) { volg(1); verf(); }
  }
  function volg(k) { // kyk ’n bietjie see toe, want daar kom die branders vandaan
    const x = wyd > s.W ? (s.W - wyd) / 2 : tussen(s.x + 46 + s.vx * 0.22 - wyd / 2, 0, s.W - wyd), onder = DIEP + 62, y = H > onder + 60 ? onder - H : tussen(s.y - H * 0.55, -60, onder - H);
    kx += (x - kx) * k; ky += (y - ky) * k;
  }
  const klaar = (i) => i.complete && i.naturalWidth > 0;
  function teken(i, x, y, b, om = false, a = 1) { // x is die middel, y die onderkant
    if (!klaar(i) || x + b < kx || x - b > kx + wyd) return;
    const h = (b * i.naturalHeight) / i.naturalWidth;
    c.save(); c.globalAlpha = a; c.translate(x, y); if (om) c.scale(-1, 1); c.drawImage(i, -b / 2, -h, b, h); c.restore();
  }
  /** Hoe hoog die water by x staan. ’n Brander lig dit op. */
  function vlakte(x) {
    let y = 5 * Math.sin(x / 74 + s.t * 1.3) + 2.5 * Math.sin(x / 31 - s.t * 1.7);
    for (const g of s.golwe) { const d = x - g.x; if (d > -130 && d < 320) y -= 46 * Math.exp(-((d / (d < 0 ? 34 : 110)) ** 2)); }
    return y;
  }
  function agter() {
    const g = c.createLinearGradient(0, 0, 0, DIEP);
    g.addColorStop(0, "#5fb7a8"); g.addColorStop(0.35, "#2f8c8b"); g.addColorStop(1, "#1c6470");
    c.fillStyle = g; c.fillRect(kx - 6, -70, wyd + 12, DIEP + 140);
    c.save(); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 12; i++) { const x = i * 190 + 30 * Math.sin(s.t * 0.3 + i), a = 0.08 + 0.05 * Math.sin(s.t * 0.7 + i * 1.9); if (x < kx - 200 || x > kx + wyd + 200) continue; const r = c.createLinearGradient(0, 0, 0, DIEP); r.addColorStop(0, `rgb(210 250 220 / ${a.toFixed(3)})`); r.addColorStop(1, "rgb(210 250 220 / 0)"); c.fillStyle = r; c.beginPath(); c.moveTo(x, -80); c.lineTo(x + 46, -80); c.lineTo(x - 10, DIEP); c.lineTo(x - 110, DIEP); c.fill(); }
    c.restore();
    if (klaar(prent.sand)) for (let x = Math.floor(kx / 560) * 560, n = Math.floor(kx / 560); x < kx + wyd; x += 560, n += 1) { c.save(); c.translate(x + (n % 2 ? 560 : 0), DIEP - 34); if (n % 2) c.scale(-1, 1); c.drawImage(prent.sand, 0, 0, 561, 132); c.restore(); }
    if (klaar(prent.visse)) for (let k = 0; k < 6; k++) { // die vissies skiet weg as ’n brander kom
      const z = 22 + (k % 3) * 5, wy = s.W + 300, soort = [0, 2, 1, 3][k % 4], x = ((((k * 331 + s.t * (16 + k * 4) * (k % 2 ? 1 : -1)) % wy) + wy) % wy) - 150, y = 120 + ((k * 83) % 130) + 8 * Math.sin(s.t + k), kyk = soort === 0 || soort === 2 ? 1 : -1;
      c.save(); c.translate(x, y); c.scale((k % 2 ? 1 : -1) * kyk, 1); c.drawImage(prent.visse, soort * 104, 0, 98, 50, -z, -z / 2, z * 2, z); c.restore();
    }
  }
  function wrakke() { // die skip lê in drie stukke op die sandbank
    const p = s.breek / 3;
    for (const [x, y, b] of [[34, 20, 92], [p * 1.02, 14, 74], [s.breek + 26, 20, 88]]) { teken(prent.wier, x, DIEP + y, b, b < 80); if (Math.abs(x - kx - wyd / 2) < wyd) { c.save(); c.translate(x, DIEP + y + 2); c.scale(1, 0.24); kol("sand", 0, 0, b * 0.62, 1); kol("sand", 0, 0, b * 0.5, 1); c.restore(); } }
    teken(prent.boeg, p * 0.52, DIEP + 26, 330); teken(prent.pyp, p * 1.52, DIEP + 34, 250, true); teken(prent.agter, p * 2.5, DIEP + 26, 400);
    const w = c.createLinearGradient(0, DIEP - 20, 0, DIEP + 34); w.addColorStop(0, "rgb(40 120 122 / .34)"); w.addColorStop(1, "rgb(40 120 122 / 0)"); c.fillStyle = w; c.fillRect(kx - 6, -80, wyd + 12, DIEP + 114); // water tussen jou en die wrak
    const g = c.createLinearGradient(0, DIEP - 40, 0, DIEP + 4); g.addColorStop(0, "rgb(60 140 134 / 0)"); g.addColorStop(1, "rgb(120 170 140 / .28)"); c.fillStyle = g; c.fillRect(kx - 6, DIEP - 40, wyd + 12, 44);
  }
  function houvaste() {
    const gou = s.kom() < 3.2 || s.golwe.some((g) => g.x > s.x && g.x - s.x < 1500);
    for (const h of s.houvas) {
      if (h.x < kx - 60 || h.x > kx + wyd + 60) continue;
      c.save(); c.translate(h.x, DIEP + 9);
      if (h.stukkend) { c.rotate(1.35); c.globalAlpha = 0.75; } else if (h.roes) c.rotate(0.09 + 0.02 * Math.sin(s.t * 3 + h.x));
      if (klaar(prent.paal)) { c.drawImage(prent.paal, -23, -70, 46, 70.5); }
      c.restore();
      if (h.roes && !h.stukkend) { c.strokeStyle = "rgb(30 10 0 / .9)"; c.lineWidth = 2.4; c.lineJoin = "round"; c.beginPath(); c.moveTo(h.x - 12, h.y - 6); c.lineTo(h.x - 3, h.y + 1); c.lineTo(h.x + 2, h.y - 5); c.lineTo(h.x + 13, h.y + 3); c.stroke(); }
      if (h.stukkend) continue;
      const het = s.vas === h;
      if (het || gou) { c.strokeStyle = het ? "#ffe07a" : "rgb(255 255 255 / .75)"; c.lineWidth = het ? 4 : 2.5; c.setLineDash(het ? [] : [6, 6]); c.lineDashOffset = -s.t * 14; c.beginPath(); c.arc(h.x, h.y - 2, het ? 36 : 33, 0, 7); c.stroke(); c.setLineDash([]); }
    }
  }
  function ding(id, x, onder, maks) {
    const d = dinge[id]; if (!d || !klaar(d)) return;
    const f = maks / Math.max(d.naturalWidth, d.naturalHeight); c.drawImage(d, x - (d.naturalWidth * f) / 2, onder - d.naturalHeight * f, d.naturalWidth * f, d.naturalHeight * f);
  }
  function hopies() {
    for (const h of s.hopies) {
      if (h.x < kx - 70 || h.x > kx + wyd + 70) continue;
      if (h.oop) { if (h.soort === "seester" && klaar(prent.seester)) c.drawImage(prent.seester, h.x - 19, DIEP - 14, 38, 30); continue; }
      const g = h.los ? 0.7 : h.g, y = DIEP + 12;
      c.save(); c.beginPath(); c.rect(h.x - 60, y - 90, 120, 90); c.clip(); // dit kom stadig uit die sand op
      if (g > 0.05) { const op = 34 - 34 * g; if (h.soort === "goed") ding(ids[h.k], h.x, y + op, 44); else if (h.soort === "bottel") tenk(h.x, y - 12 + op, 12, 34); else if (klaar(prent.seester)) c.drawImage(prent.seester, h.x - 19, y - 28 + op, 38, 30); }
      c.restore();
      const hoog = 20 * (1 - 0.65 * g), q = c.createLinearGradient(0, y - hoog, 0, y + 6); q.addColorStop(0, "#efd9a4"); q.addColorStop(1, "#b7995f");
      c.fillStyle = "rgb(60 50 30 / .28)"; c.beginPath(); c.ellipse(h.x + 5, y + 3, 42, 7, 0, 0, 7); c.fill();
      c.fillStyle = q; c.beginPath(); c.moveTo(h.x - 40, y + 4); c.bezierCurveTo(h.x - 24, y, h.x - 20, y - hoog, h.x - 2, y - hoog); c.bezierCurveTo(h.x + 18, y - hoog, h.x + 22, y, h.x + 40, y + 4); c.quadraticCurveTo(h.x, y + 11, h.x - 40, y + 4); c.fill();
      if (h.g > 0 && !h.los) { c.strokeStyle = "rgb(8 40 48 / .6)"; c.lineWidth = 7; c.beginPath(); c.arc(h.x, y - 62, 15, 0, 7); c.stroke(); c.strokeStyle = "#ffe07a"; c.lineWidth = 4.5; c.beginPath(); c.arc(h.x, y - 62, 15, -1.57, -1.57 + 6.283 * h.g); c.stroke(); }
      else { const f = (s.t * 0.6 + h.x * 0.013) % 1, z = Math.sin(Math.min(1, f * 2.2) * Math.PI) * 9; if (z > 0.5) { c.fillStyle = "rgb(255 248 205 / .95)"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? z * 0.22 : z; c.lineTo(h.x + 8 + Math.cos(a) * r, y - 22 + Math.sin(a) * r); } c.fill(); } }
    }
  }
  function kol(naam, x, y, r, a) { c.globalAlpha = a; c.drawImage(pof[naam], x - r, y - r, r * 2, r * 2); }
  /** ’n Brander: wit water wat tot op die sand rol, met ’n skuimende kuif bo. */
  function golf(g) {
    if (g.x > kx + wyd + 160 || g.x < kx - 520 || g.x > s.breek + 330) return;
    const sterk = tussen((s.breek + 330 - g.x) / 260, 0, 1), rol = s.t * 5;
    c.save();
    for (let i = 0; i < 34; i++) { // die yl skuim wat agterna sleep
      const f = i / 34, y = 6 + (((i * 97) % 34) / 34) * (DIEP - 20) + 10 * Math.sin(s.t * 7 + i * 2);
      kol(y > DIEP - 80 ? "sand" : i % 4 === 0 ? "groen" : "wit", g.x + 50 + f * f * 300 + 14 * Math.sin(s.t * 9 + i), y, 48 - 20 * f, (0.42 - 0.36 * f) * sterk);
    }
    for (let k = 0; k < 6; k++) { // ses krulle bo-oor mekaar: die water draai om en om terwyl dit aankom
      const y = 8 + k * (DIEP / 5.6), m = g.x + 34 - 22 * Math.sin((k / 5) * 3.1) + 8 * Math.sin(rol + k), n = k > 4 ? "sand" : "wit";
      kol(n, m + 8, y, 54, 0.5 * sterk);
      for (let i = 0; i < 11; i++) { const h = rol * (k % 2 ? 1 : 1.25) + k * 1.7 + i * 0.571, q = 27 + 9 * Math.sin(i * 2.4 + k); kol(n, m + Math.cos(h) * q, y - Math.sin(h) * q * 1.05, 11 + (i % 4) * 4, 0.8 * sterk); }
    }
    c.restore();
  }
  function kuif(g) { // die wit kuif lê bo-op die golf en krul vorentoe
    if (g.x > kx + wyd + 160 || g.x < kx - 400) return;
    const sterk = tussen((s.breek + 330 - g.x) / 260, 0.3, 1);
    c.save();
    for (let i = 0; i < 30; i++) { const f = i / 30, x = g.x - 34 + f * 210; kol("wit", x, vlakte(x) + 3 + 5 * Math.sin(i * 3 + s.t * 10), 17 - 9 * f, (0.95 - 0.6 * f) * sterk); }
    for (let i = 0; i < 9; i++) { const h = ((s.t * 1.7 + i * 0.37) % 1), x = g.x - 26 - 30 * h; kol("wit", x, vlakte(g.x) + 4 - 16 * Math.sin(h * 3.1) + 34 * h, 13 - 5 * h, 0.9 * (1 - h * 0.5) * sterk); } // die lip
    c.restore();
  }
  function bo() { // die lug, die boot, en die water se rand
    c.save(); c.beginPath(); c.moveTo(kx - 6, ky - 6); c.lineTo(kx + wyd + 6, ky - 6); for (let x = kx + wyd + 6; x >= kx - 12; x -= 6) c.lineTo(x, vlakte(x)); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, ky, 0, 10); g.addColorStop(0, "#7ba9c4"); g.addColorStop(1, "#dbe9e8"); c.fillStyle = g; c.fillRect(kx - 6, ky - 6, wyd + 12, -ky + 60);
    if (klaar(prent.lug)) { const f = 0.92, b = 1300 * f, h = 208 * f, x = s.boot - 945 * f; c.drawImage(prent.lug, 0, 0, 1300, 200, x, 10 - 200 * f, b, 200 * f); for (let k = 0, z = 190 * f * 1.7; k < 6; k++) { c.save(); c.translate(x - k * z - (k % 2 ? z : 0), 10 - 200 * f); if (k % 2 === 0) c.scale(-1, 1); c.drawImage(prent.lug, 0, 0, 190, 200, 0, 0, z + 1, 200 * f); c.restore(); } /* verder strand toe: dieselfde heuwels, heen en weer, sonder ’n naat */ if (h < -ky) { c.fillStyle = "#4f9fe0"; c.fillRect(kx - 6, ky - 6, wyd + 12, -ky - 200 * f + 18); } c.fillStyle = "rgb(120 140 150 / .28)"; c.fillRect(kx - 6, ky - 6, wyd + 12, -ky + 60); }
    c.restore();
    c.strokeStyle = "rgb(240 253 250 / .9)"; c.lineWidth = 3; c.beginPath(); for (let x = kx - 6; x < kx + wyd + 8; x += 6) { const y = vlakte(x); if (x < kx) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
    for (const g of s.golwe) kuif(g);
  }
  function ankertou() { c.strokeStyle = "#d9c79a"; c.lineWidth = 3; c.beginPath(); c.moveTo(s.boot - 30, vlakte(s.boot - 30)); c.quadraticCurveTo(s.boot - 14, DIEP * 0.5, s.boot + 22, DIEP + 8); c.stroke(); }
  /** ’n Brander wat nog buite die skerm is: ’n teken aan die kant, met ’n ring wat leegloop. */
  function waarsku() {
    const kom = s.kom(); if (kom > 3.4 || s.x > s.breek || s.klaar) return;
    const x = kx + wyd - 34, y = ky + H * 0.46, g = s.golwe.find((q) => !q.raak); if (g && g.x < kx + wyd - 30) return;
    const p = 1 + 0.08 * Math.sin(s.t * 14); c.save(); c.translate(x, y); c.scale(p, p);
    sirkel(0, 0, 25, "rgb(6 36 46 / .86)"); c.strokeStyle = kom < 1.3 ? "#ff8a5c" : "#ffe07a"; c.lineWidth = 4.5; c.beginPath(); c.arc(0, 0, 25, -1.57, -1.57 + 6.283 * tussen(kom / 3.4, 0, 1)); c.stroke();
    c.strokeStyle = "#fff"; c.lineWidth = 3.6; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(15, 9); c.quadraticCurveTo(11, -12, -4, -11); c.quadraticCurveTo(-14, -9, -12, 1); c.quadraticCurveTo(-8, -5, -2, -2); c.moveTo(-15, 10); c.quadraticCurveTo(-8, 5, 0, 10); c.quadraticCurveTo(7, 14, 15, 9); c.stroke(); c.restore();
  }
  function verf() {
    c.setTransform(sk, 0, 0, sk, 0, 0);
    if (flits > 0 && !rustig) c.translate((Math.random() - 0.5) * 10 * flits, (Math.random() - 0.5) * 10 * flits);
    c.translate(-kx, -ky);
    agter(); wrakke(); ankertou(); hopies(); houvaste();
    const troebel = tussen(s.V.mis * 0.8 + s.troebel * 0.45, 0, 0.78); // die sand maak die water troebel
    if (troebel > 0.03) { const r = 250 - 90 * troebel, g = c.createRadialGradient(s.x, s.y, r * 0.45, s.x, s.y, r * 1.9); g.addColorStop(0, "rgb(150 172 132 / 0)"); g.addColorStop(1, `rgb(128 158 128 / ${troebel.toFixed(2)})`); c.fillStyle = g; c.fillRect(kx - 6, -60, wyd + 12, DIEP + 130); }
    for (const w of wolk) kol(w.n, w.x, w.y, w.r * (1 + w.d), 0.55 * (1 - w.d)); c.globalAlpha = 1;
    for (const b of bel) { c.strokeStyle = `rgb(235 252 250 / ${(0.8 * (1 - b.d)).toFixed(2)})`; c.lineWidth = 1.3; c.beginPath(); c.arc(b.x + Math.sin(b.d * 9 + b.r) * 4, b.y, b.r, 0, 7); c.stroke(); }
    for (const g of s.golwe) golf(g);
    duikman({ x: s.x, y: s.y, rig, hoek: s.tol ? -s.tol * 7 : hoek, skop, flou: s.seer > 0 && Math.floor(s.t * 11) % 2 === 1 });
    bo();
    if (s.dra() && s.lug > 0 && (s.dra() === s.V.goed || s.lug < 0.4) && !s.klaar) pyl();
    waarsku();
    if (nuut && s.t - nuut.t < 1.6) { const f = (s.t - nuut.t) / 1.6; c.globalAlpha = Math.min(1, 3 - 3 * f); ding(nuut.id, s.x, s.y - 34 - f * 26, 66 + 30 * Math.min(1, f * 5)); c.globalAlpha = 1; }
    if (pas && s.t - pas.t < 0.9) { const f = (s.t - pas.t) / 0.9; c.strokeStyle = `rgb(255 224 122 / ${(1 - f).toFixed(2)})`; c.lineWidth = 6 * (1 - f) + 1; c.beginPath(); c.arc(s.x, s.y, 34 + 46 * f, 0, 7); c.stroke(); }
    const rooi = s.lug < 0.25 && !s.klaar ? 0.26 + 0.16 * Math.sin(s.t * 6) : 0;
    if (rooi > 0.01) { const g = c.createRadialGradient(kx + wyd / 2, ky + H / 2, Math.min(wyd, H) * 0.3, kx + wyd / 2, ky + H / 2, Math.max(wyd, H) * 0.72); g.addColorStop(0, "rgb(200 30 20 / 0)"); g.addColorStop(1, `rgb(200 30 20 / ${rooi.toFixed(2)})`); c.fillStyle = g; c.fillRect(kx, ky, wyd, H); }
  }
  function pyl() { // die pad terug na die boot
    const op = Math.abs(s.x - s.boot) < 90, y = s.y - 50, x = s.x + 5 * Math.sin(s.t * 5) * (op ? 0 : 1); c.save(); c.translate(x, y); if (!op) c.rotate(1.57); c.fillStyle = "#ffe07a"; c.beginPath(); c.moveTo(0, -14); c.lineTo(13, 2); c.lineTo(5, 2); c.lineTo(5, 13); c.lineTo(-5, 13); c.lineTo(-5, 2); c.lineTo(-13, 2); c.fill(); c.restore();
  }
  function wysLug() { const n = Math.max(0, Math.round(s.lug * 100)); lugbalk.style.width = `${n}%`; meter.classList.toggle("min", s.lug < 0.25); if (n % 25 === 0) lugsr.textContent = vul(W.lug, { n }); }
  const goed = () => s.hopies.filter((h) => h.soort === "goed");
  function wysVangs() { vangs.replaceChildren(...goed().map((h) => el("span", { class: h.oop ? "het" : null }, h.oop ? goedprent(ids[h.k]) : "?"))); vangs.setAttribute("aria-label", vul(W.het, { n: s.dra(), m: s.V.goed })); }
  const stof = (n, x, y, naam) => { for (let i = 0; i < n; i++) wolk.push({ n: naam, x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.5) * 50, vy: -14 - Math.random() * 30, r: 9 + Math.random() * 14, d: Math.random() * 0.3 }); };
  function gebeur(u) {
    if (u === "rol") { klank.brander(); if (s.x < s.breek) sê.textContent = W.rol; }
    if (u === "vat") { const h = goed().find((g) => g.oop && !g.gewys); h.gewys = true; nuut = { id: ids[h.k], t: s.t }; klank.plas(); wysVangs(); sê.textContent = s.dra() === s.V.goed ? W.almal : vul(W.vat, { wat: B.goed[nuut.id].naam }); navigator.vibrate?.(30); }
    if (u === "bottel" || u === "seester") { klank.plas(); sê.textContent = W[u]; }
    if (u === "hou") { pas = { t: s.t }; sê.textContent = W.hou; navigator.vibrate?.(40); }
    if (u === "breek") { klank.kraak(); sê.textContent = W.breek; }
    if (u === "gooi") { flits = 1; klank.plas(); navigator.vibrate?.(140); sê.textContent = W.gooi; stof(14, s.x, s.y, "wit"); }
    if (u === "verloor") { for (const h of goed()) if (!h.oop) h.gewys = false; wysVangs(); sê.textContent = W.kwytgeraak; }
    if (u === "min") { sê.textContent = W.min; navigator.vibrate?.([60, 60, 60]); }
    if (u === "bo") { klank.brander(); const heel = s.dra() === s.V.goed; boek.bêre(goed().filter((h) => h.oop).map((h) => ids[h.k])); if (heel) gewen(veld); wag = setTimeout(() => wysEinde(!heel), 900); }
    if (u === "op") wag = setTimeout(() => wysEinde(true), 1300);
  }
  function tik(nou) {
    if (!loop) return;
    raam = requestAnimationFrame(tik);
    let dt = Math.min(0.05, (nou - vorige) / 1000); vorige = nou; flits = Math.max(0, flits - dt * 2.2);
    let na = doel && { x: kx + doel.x, y: ky + doel.y };
    if (sleutels.size) na = { x: s.x + 60 * (sleutels.has("ArrowRight") - sleutels.has("ArrowLeft")), y: s.y + 60 * (sleutels.has("ArrowDown") - sleutels.has("ArrowUp")) };
    const v = Math.hypot(s.vx, s.vy), rol = s.golwe.some((g) => g.raak && s.x - g.x < 420 && s.x < s.breek);
    skop += dt * (3 + v * 0.075);
    if (s.vas && (rol || s.kom() < 0.6)) { rig = 1; hoek += (0.12 * Math.sin(s.t * 16) - hoek) * 0.4; } // jy hang aan die paal en wapper soos ’n vlag
    else { if (Math.abs(s.vx) > 14 && !s.tol) rig = Math.sign(s.vx); hoek += ((v > 14 ? Math.atan2(s.vy, Math.abs(s.vx)) : -0.12) - hoek) * Math.min(1, dt * 7); }
    if ((blink += dt) > 0.5) { blink = 0; for (let i = 0; i < 3; i++) bel.push({ x: s.x + rig * 24, y: s.y - 6 - i * 5, r: 1.5 + Math.random() * 3, d: 0 }); }
    for (const b of bel) { b.y -= dt * (34 + b.r * 9); b.d += dt * 0.55; } bel = bel.filter((b) => b.d < 1 && b.y > 4);
    for (const h of s.hopies) if (!h.oop && h.g > 0 && Math.abs(h.x - s.x) < GRAAF && Math.random() < dt * 26) stof(1, h.x, DIEP, "sand");
    for (const g of s.golwe) if (g.x < kx + wyd + 40 && g.x > kx - 40 && g.x < s.breek && Math.random() < dt * 34) stof(1, g.x, DIEP - 4, "sand");
    for (const w of wolk) { w.x += w.vx * dt; w.y += w.vy * dt; w.d += dt * 0.9; } wolk = wolk.filter((w) => w.d < 1).slice(-90);
    if (s.klaar) { s.t += dt; if (!s.lug) s.y = Math.max(-150, s.y - dt * 150); }
    while (dt > 0) { for (const u of s.stap(Math.min(dt, 0.0167), na)) gebeur(u); dt -= 0.0167; }
    volg(0.1); wysLug(); verf();
  }
  function swem() { if (loop || !s || !vel.hidden) return; loop = true; plan.hidden = true; vorige = performance.now(); raam = requestAnimationFrame(tik); }
  function wagvir() { loop = false; cancelAnimationFrame(raam); doel = null; sleutels.clear(); if (s && !s.klaar) plan.hidden = false; }
  function bou(v = vlak) {
    vlak = v; clearTimeout(wag); wagvir(); vel.hidden = true; veld.inert = false;
    s = maakSwem(VLAKKE[v]); ids = boek.kies(VLAKKE[v].goed);
    for (const id of ids) if (!dinge[id]) { dinge[id] = laaiPrent(`goed-${id}`); dinge[id].addEventListener("load", () => { if (s && !loop) verf(); }); }
    flits = 0; bel = []; wolk = []; nuut = pas = null; hoek = 0; rig = -1;
    plan.replaceChildren(el("p", { class: "duikdoel" }, el("span", { class: "vraagtekens" }, ...ids.map(() => el("i", { text: "?" }))), ikoon("op"), ikoon("skip")), el("p", { class: "planteks", text: vul(W.doel, { n: ids.length }) }), el("p", { class: "planwenk", text: W.hoe[v] }), el("span", { class: "skippie", "aria-hidden": "true", text: "☝" }));
    plan.hidden = false;
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    sê.textContent = W.begin1;
    meet(); volg(1); wysLug(); wysVangs(); verf();
    doek.focus({ preventScroll: true });
  }
  function wysEinde(verloor) {
    wagvir();
    const het = goed().filter((h) => h.oop).map((h) => ids[h.k]), op = s.lug <= 0;
    slot({ veld, vel, W, teks: !verloor ? W.einde[vlak] : op ? W.verloor : [W.half[0], vul(W.half[1], { n: het.length, m: ids.length })], verloor, laaste: vlak === VLAKKE.length - 1,
      prent: el("div", { class: "vangsprent" }, ...ids.map((id) => el("span", { class: !op && het.includes(id) ? "het" : null }, !op && het.includes(id) ? goedprent(id) : "?"))),
      bron: verloor || !wrak.storm[vlak]?.length ? null : bronne(wrak.storm[vlak]), verder: () => bou(vlak + 1), weer: () => bou() });
  }
  let vinger = null;
  const waar = (ev) => { const r = doek.getBoundingClientRect(), q = r.width / wyd; doel = { x: (ev.clientX - r.left) / q, y: (ev.clientY - r.top) / q }; };
  toneel.addEventListener("pointerdown", (ev) => { if (ev.button || !s || s.klaar || doel) return; vinger = ev.pointerId; toneel.setPointerCapture(vinger); waar(ev); swem(); }); // net een vinger stuur
  toneel.addEventListener("pointermove", (ev) => { if (doel && ev.pointerId === vinger) waar(ev); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) toneel.addEventListener(n, (ev) => { if (ev.pointerId === vinger) doel = null; });
  toneel.addEventListener("contextmenu", (ev) => ev.preventDefault());
  doek.addEventListener("keydown", (ev) => { if (!ev.key.startsWith("Arrow")) return; ev.preventDefault(); if (!s || s.klaar) return; sleutels.add(ev.key); swem(); });
  doek.addEventListener("keyup", (ev) => sleutels.delete(ev.key));
  doek.addEventListener("blur", () => { doel = null; sleutels.clear(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && loop && !s.klaar) wagvir(); });
  new ResizeObserver(meet).observe(toneel);
  for (const i of Object.values(prent)) i.addEventListener("load", () => { if (s && !loop) verf(); });
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => { if (s && !s.klaar) wagvir(); } };
}
