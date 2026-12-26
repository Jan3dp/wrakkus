// Die eerste duik van die duikersboek: swem met ’n lamp in ’n ou wrak in, vat die dinge wat daar lê, en kom weer op voor jou lug op is.
// Haaie in die oop water kyk eers vir jou: hou stil, en hulle swem weg. Kwalle steek, en palings skiet by die wrak se deure uit. In die wrak kom ’n haai nooit in nie.
// Is jou lug op, trek die boot jou veilig op, maar wat jy gedra het, bly onder. Die reëls (maakDuik) werk sonder enige skerm, sodat dit apart getoets kan word (simduik.mjs).
// Die wrak self is uitgedink, en elke keer anders. Die dinge is regte museumdinge, sien inhoud/duikboek.json.
import { el, goedprent } from "./gedeel.js";
import { ikoon, vlakpil } from "./ikone.js";
import { maakVel, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

const R = 13, VAART = 138;
// kol: kamers langs mekaar (dek: hoeveel dekke). diep: water bo die wrak. lug: sekondes. goed: hoeveel om te kry. haaie, kwalle: gevare in die oop water. palings: hulle woon by deure in die wrak.
// luike: gate in die dek. ekstra: kans op nog ’n deur tussen kamers. lig: hoe ver jy sien. stroom: hoe hard die see trek. Sien simduik.mjs vir hoe moeilik elke vlak is.
export const VLAKKE = [
  { kol: 4, dek: 2, diep: 430, lug: 56, goed: 3, haaie: 1, kwalle: 0, palings: 0, luike: 2, ekstra: 0.6, lig: 135, stroom: 0, oplet: 175 },
  { kol: 5, dek: 2, diep: 560, lug: 66, goed: 4, haaie: 2, kwalle: 3, palings: 2, luike: 2, ekstra: 0.35, lig: 118, stroom: 0, oplet: 190 },
  { kol: 5, dek: 3, diep: 640, lug: 82, goed: 5, haaie: 2, kwalle: 4, palings: 4, luike: 2, ekstra: 0.2, lig: 106, stroom: 20, oplet: 200 },
];
export const KW = 150, KH = 118, RAND = 230, MUUR = 12, GAT = 66;
const tussen = (x, a, b) => Math.max(a, Math.min(b, x));

/** ’n Duik: ’n wrak met kamers, elke keer anders. Elke kamer is altyd bereikbaar. stap(dt, na): na is die plek waarheen die duiker swem, of null as die speler los. */
export function maakDuik(V, kans = Math.random) {
  const { kol, dek } = V, x0 = RAND, y0 = V.diep, W = kol * KW + 2 * RAND, bodem = y0 + dek * KH + 14, N = kol * dek;
  const skommel = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(kans() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const gate = []; // waar ’n mens van buite af kan inswem
  const muurtjies = [], deure = []; // elke muur met die gat daarin, as daar een is
  const lê = (x, y, plat, gat) => {
    const len = plat ? KW : KH, h = MUUR / 2, blok = (a, b) => { if (b - a > 1) muurtjies.push(plat ? { x: x + a, y: y - h, b: b - a, h: MUUR } : { x: x - h, y: y + a, b: MUUR, h: b - a }); };
    if (!gat) { blok(plat ? -h : 0, len + (plat ? h : 0)); return; }
    const g = GAT / 2 + 14 + kans() * (len - GAT - 28);
    if (gat === true) gate.push(plat ? [x + g, y, GAT / 2, 24] : [x, y + g, 24, GAT / 2]);
    if (gat === "deur") deure.push(plat ? { x: x + g, y, plat } : { x, y: y + g, plat });
    blok(plat ? -h : 0, g - GAT / 2); blok(g + GAT / 2, len + (plat ? h : 0));
  };
  // ’n boom van deure, sodat niks toe is nie; dan ’n paar ekstra
  const rande = skommel([...Array.from({ length: kol * (dek - 1) }, (_, k) => [k, k + kol]), ...Array.from({ length: dek }, (_, i) => i).flatMap((r) => Array.from({ length: kol - 1 }, (_, k) => [r * kol + k, r * kol + k + 1]))]);
  const groep = Array.from({ length: N }, (_, i) => i), oop = new Set();
  const wie = (i) => (groep[i] === i ? i : wie(groep[i]));
  for (const [a, b] of rande) if (wie(a) !== wie(b)) { groep[wie(a)] = wie(b); oop.add(`${a}-${b}`); } else if (kans() < V.ekstra) oop.add(`${a}-${b}`);
  const luike = new Set(skommel(Array.from({ length: kol }, (_, i) => i)).slice(0, V.luike)), kant = kans() < 0.5 ? 0 : 1;
  for (let k = 0; k < kol; k++) {
    lê(x0 + k * KW, y0, true, luike.has(k));
    for (let r = 1; r < dek; r++) lê(x0 + k * KW, y0 + r * KH, true, oop.has(`${(r - 1) * kol + k}-${r * kol + k}`) && "deur");
    lê(x0 + k * KW, y0 + dek * KH, true, false);
  }
  for (let r = 0; r < dek; r++) for (let k = 0; k <= kol; k++) {
    const buite = k === 0 || k === kol, i = r * kol + k;
    lê(x0 + k * KW, y0 + r * KH, false, buite ? r === dek - 1 && (k ? 1 : 0) === kant : oop.has(`${i - 1}-${i}`) && "deur");
  }
  const kamers = skommel(Array.from({ length: N }, (_, i) => i));
  const plek = (i) => ({ x: x0 + (i % kol) * KW + 40 + kans() * (KW - 80), y: y0 + (Math.floor(i / kol) + 1) * KH - 24 });
  const goed = kamers.slice(0, V.goed).map((i, k) => ({ ...plek(i), k, het: false }));
  const bottel = { ...plek(kamers[V.goed]), weg: false };
  const haaie = Array.from({ length: V.haaie }, (_, i) => ({ x: kans() < 0.5 ? 40 : W - 40, y: V.diep * (V.haaie === 1 ? 0.6 : 0.38 + i * 0.36), vx: 0, vy: 0, na: i % 2 ? 1 : -1, moed: 0, let: 0, weg: 0, jaag: false }));
  const kwalle = Array.from({ length: V.kwalle }, (_, i) => ({ bx: W * ((i + 0.5) / V.kwalle), by: V.diep * (0.35 + kans() * 0.45), f: kans() * 6.28, x: 0, y: 0 }));
  // ’n paling lê in die kant van ’n deur, en kom op vaste tye daaruit: uit is 0 (weg) tot 1 (heeltemal in die pad)
  const palings = skommel(deure).slice(0, V.palings).map((d) => ({ ...d, f: kans() * 3.4, uit: 0 }));
  return {
    palings, V, W, bodem, muurtjies, goed, bottel, haaie, kwalle, wrak: { x: x0, y: y0, b: kol * KW, h: dek * KH }, boot: W * 0.73, gate, kant, vry: Array.from({ length: kol }, (_, i) => i).filter((i) => !luike.has(i)),
    x: W * 0.73, y: 34, vx: 0, vy: 0, lug: 1, t: 0, klaar: false, seer: 0, ondertoe: false, bult: 0,
    binne() { return this.x > x0 && this.x < x0 + kol * KW && this.y > y0; },
    dra() { return goed.filter((g) => g.het).length; },
    /** Gee ’n lys van wat gebeur het: vat, bottel, haai (hy kyk vir jou), kwyt (verloor jou spoor), stamp, kwal, min (min lug), bo, op. */
    stap(dt, na) {
      const uit = [];
      if (this.klaar) return uit;
      this.t += dt;
      this.seer = Math.max(0, this.seer - dt);
      let wx = 0, wy = 0;
      if (na) { const dx = na.x - this.x, dy = na.y - this.y, d = Math.hypot(dx, dy); if (d > 9) { const s = Math.min(1, d / 34) * VAART; wx = (dx / d) * s; wy = (dy / d) * s; } }
      const k = Math.min(1, dt * 6);
      this.vx += (wx - this.vx) * k; this.vy += (wy - this.vy) * k;
      const stroom = this.binne() ? 0 : V.stroom * Math.sin(this.t * 0.5);
      this.x = tussen(this.x + (this.vx + stroom) * dt, 18, W - 18);
      this.y = tussen(this.y + this.vy * dt, 20, bodem - R);
      for (const m of muurtjies) { // skuif langs die planke
        const px = tussen(this.x, m.x, m.x + m.b), py = tussen(this.y, m.y, m.y + m.h), dx = this.x - px, dy = this.y - py, d = Math.hypot(dx, dy);
        if (d >= R || d === 0) continue;
        this.x = px + (dx / d) * R; this.y = py + (dy / d) * R;
      }
      const vaart = Math.hypot(this.vx, this.vy), voor = this.lug;
      this.lug -= (dt / V.lug) * (vaart > 30 ? 1 : 0.7);
      for (const g of goed) if (!g.het && Math.hypot(g.x - this.x, g.y - this.y) < 32) { g.het = true; uit.push("vat"); }
      if (!bottel.weg && Math.hypot(bottel.x - this.x, bottel.y - this.y) < 32) { bottel.weg = true; this.lug = Math.min(1, this.lug + 0.3); uit.push("bottel"); }
      for (const h of haaie) {
        const dx = this.x - h.x, dy = this.y - h.y, d = Math.hypot(dx, dy) || 1;
        h.weg = Math.max(0, h.weg - dt);
        const sien = !h.weg && !this.binne() && this.y > 70 && d < V.oplet;
        // eers draai hy en kyk (let). Hou jy dan stil, swem hy weg; swem jy aan, kom hy, en hy is vinniger as jy
        if (sien && vaart > 38) { if (!h.let && !h.jaag) uit.push("haai"); h.let += dt; h.moed = 0.4; } else h.moed -= dt;
        if (h.let > 0.95 && !h.jaag && sien && vaart > 38) h.jaag = true;
        if (h.let && (h.moed <= 0 || !sien)) { h.let = 0; h.jaag = false; h.weg = 3.5; h.na = dx > 0 ? -1 : 1; uit.push("kwyt"); }
        if (h.x < 60) h.na = 1; else if (h.x > W - 60) h.na = -1;
        const wil = h.jaag ? 225 : h.let ? 14 : h.weg ? 120 : 76, ty = (dy / d) * wil;
        const hy = V.diep * (V.haaie === 1 ? 0.6 : 0.38 + haaie.indexOf(h) * 0.36) + Math.sin(this.t * 0.6 + h.x * 0.004) * 60;
        const kx = Math.min(1, dt * (h.jaag ? 3.4 : h.let ? 5 : 2));
        h.vx += ((h.jaag ? (dx / d) * wil : h.na * wil) - h.vx) * kx; h.vy += ((h.jaag ? ty : tussen(hy - h.y, -40, 40)) - h.vy) * kx;
        h.x += h.vx * dt; h.y = Math.min(h.y + h.vy * dt, V.diep - 34);
        if (h.jaag && d < 34 && !this.seer) {
          this.seer = 2; h.jaag = false; h.let = 0; h.weg = 4.5; h.na = dx > 0 ? -1 : 1;
          this.lug -= 0.18; this.vx += (dx / d) * 260; this.vy += (dy / d) * 260;
          const laaste = goed.filter((g) => g.het).pop();
          if (laaste) { laaste.het = false; laaste.x = tussen(this.x + (kans() - 0.5) * 120, 50, W - 50); laaste.y = laaste.x > x0 - 10 && laaste.x < x0 + kol * KW + 10 ? y0 - 22 : bodem - 16; }
          uit.push("stamp");
        }
      }
      for (const q of kwalle) {
        q.x = q.bx + Math.sin(this.t * 0.35 + q.f) * 55; q.y = q.by + Math.sin(this.t * 0.8 + q.f * 2) * 46;
        if (!this.seer && Math.hypot(q.x - this.x, q.y - this.y) < 27) { this.seer = 1.6; this.lug -= 0.09; uit.push("kwal"); }
      }
      for (const p of palings) {
        const f = (this.t + p.f) % 3.4;
        p.uit = f < 1.7 ? 0 : f < 2 ? (f - 1.7) / 0.3 : f < 2.9 ? 1 : (3.4 - f) / 0.5;
        const px = p.plat ? p.x - GAT / 2 + p.uit * GAT * 0.8 : p.x, py = p.plat ? p.y : p.y - GAT / 2 + p.uit * GAT * 0.8;
        if (p.uit > 0.35 && !this.seer && Math.hypot(tussen(this.x, Math.min(px, p.x - (p.plat ? GAT / 2 : 0)), px) - this.x, tussen(this.y, Math.min(py, p.y - (p.plat ? 0 : GAT / 2)), py) - this.y) < R + 7) { this.seer = 1.6; this.lug -= 0.09; uit.push("paling"); }
      }
      if (voor >= 0.25 && this.lug < 0.25) uit.push("min");
      if (this.y > 110) this.ondertoe = true;
      if (this.lug <= 0) { this.lug = 0; this.klaar = true; uit.push("op"); } else if (this.ondertoe && this.y < 46 && this.dra()) { this.klaar = true; uit.push("bo"); }
      return uit;
    },
  };
}

const PRENTE = ["lug", "sand", "plank", "boeg", "mas", "wier", "visse", "buite"];
const laaiPrent = (naam) => el("img", { src: `beelde/${naam}.webp`, alt: "" });

/** Die skerm. boek: { kies(n): watter dinge lê hierdie keer in die wrak, bêre(ids): hulle is bo en gaan in die boek }. */
export function duiker({ T, boek }) {
  const W = T.duiker, B = T.duikboek, rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prent = Object.fromEntries(PRENTE.map((n) => [n, laaiPrent(`duik-${n}`)]));
  const dinge = new Map(); // elke ding se prent, met ’n groen waas van jare onder die see
  let vlak = 0, s = null, ids = [], loop = false, raam = 0, vorige = 0, doel = null, wys = null, wag = null, sk = 1, H = 420, wyd = 400, kx = 0, ky = 0, rig = 1, hoek = 0, skop = 0, flits = 0, bel = [], blink = 0, nuut = null, oop = 0;
  const sleutels = new Set();
  const pille = VLAKKE.map((_, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${W.vlakke[i]}`);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const doek = el("canvas", { class: "misdoek", tabindex: 0, role: "application", "aria-label": `${W.title}. ${W.sleutels}` });
  const c = doek.getContext("2d"), donker = document.createElement("canvas"), dc = donker.getContext("2d");
  const lugbalk = el("i"), lugsr = el("span", { class: "sr" }), meter = el("div", { class: "lugmeter" }, ikoon("tenk"), el("span", { class: "lugbuis" }, lugbalk), lugsr);
  const vangs = el("div", { class: "vangs" });
  const plan = el("div", { class: "duikplan" });
  const toneel = el("div", { class: "bordtoneel mistoneel duiktoneel" }, doek, el("div", { class: "duikbo" }, meter, vangs), plan);
  const sê = el("p", { class: "bordsê", role: "status" });
  const vel = maakVel();
  const veld = el("div", { class: "bordspel misspel duikspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), toneel, el("div", { class: "bordvoet" }, sê));

  function meet() {
    const b = toneel.clientWidth, h = toneel.clientHeight;
    if (!b || !h) return;
    const q = Math.max(0.62, Math.min(b / 390, h / 430)), p = Math.min(2, devicePixelRatio || 1);
    H = h / q; wyd = b / q; sk = q * p;
    doek.width = Math.round(b * p); doek.height = Math.round(h * p);
    doek.style.width = `${b}px`; doek.style.height = `${h}px`;
    donker.width = Math.ceil(wyd / 2); donker.height = Math.ceil(H / 2);
    if (s) { volg(1); verf(); }
  }
  /** Die kamera kyk ’n bietjie vooruit, en bly tussen die lug en die sand. */
  function volg(k) {
    const x = wyd > s.W ? (s.W - wyd) / 2 : tussen(s.x + s.vx * 0.35 - wyd / 2, 0, s.W - wyd), y = tussen(s.y + s.vy * 0.4 - H * 0.5, -130, s.bodem + 56 - H);
    kx += (x - kx) * k; ky += (y - ky) * k;
  }
  const klaar = (i) => i.complete && i.naturalWidth > 0;
  const sirkel = (x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const patroon = {};
  function vul2(naam, x, y, b, h, skaal) { // vul ’n vlak met ’n geverfde tekstuur
    const i = prent[naam];
    if (!klaar(i)) { c.fillStyle = "#4a3222"; c.fillRect(x, y, b, h); return; }
    patroon[naam] ??= c.createPattern(i, "repeat");
    c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip(); c.translate(x, y); c.scale(skaal, skaal); c.fillStyle = patroon[naam]; c.fillRect(0, 0, b / skaal, h / skaal); c.restore();
  }
  const teken = (naam, x, y, b, om = false, a = 1) => { // y is die onderkant
    const i = prent[naam];
    if (!klaar(i)) return;
    const h = (b * i.naturalHeight) / i.naturalWidth;
    c.save(); c.globalAlpha = a; c.translate(x, y); if (om) c.scale(-1, 1); c.drawImage(i, 0, -h, b, h); c.restore();
  };

  function see() {
    const g = c.createLinearGradient(0, 0, 0, s.bodem);
    g.addColorStop(0, "#4fb3b0"); g.addColorStop(0.18, "#1f8290"); g.addColorStop(0.55, "#11566f"); g.addColorStop(1, "#0d4259");
    c.fillStyle = g; c.fillRect(kx - 5, Math.max(0, ky - 5), wyd + 10, H + 10);
    if (ky < 0 && klaar(prent.lug)) { // die geverfde lug, met die duikboot op die water
      const b = Math.max(s.W, wyd), x = (s.W - b) / 2, h = (b * prent.lug.naturalHeight) / prent.lug.naturalWidth;
      c.fillStyle = "#6fb2ea"; c.fillRect(kx, ky, wyd, -ky);
      c.drawImage(prent.lug, x, 6 - h, b, h);
    }
    c.save(); c.globalCompositeOperation = "lighter"; // sonstrale
    for (let i = 0; i < 9; i++) {
      const x = ((i * 173) % (s.W + 200)) - 60, z = 26 + ((i * 37) % 40), a = 0.10 + 0.05 * Math.sin(s.t * 0.5 + i * 1.9);
      const r = c.createLinearGradient(0, 0, 0, 380); r.addColorStop(0, `rgb(190 240 215 / ${a.toFixed(3)})`); r.addColorStop(1, "rgb(190 240 215 / 0)");
      c.fillStyle = r; c.beginPath(); c.moveTo(x, 2); c.lineTo(x + z, 2); c.lineTo(x + z * 1.5 - 90, 380); c.lineTo(x - 130, 380); c.fill();
    }
    c.restore();
    c.strokeStyle = "rgb(235 252 250 / .8)"; c.lineWidth = 2.5; c.beginPath();
    for (let x = kx - 5; x < kx + wyd + 8; x += 7) { const y = 3 + 2.4 * Math.sin(x / 27 + s.t * 1.6) + 1.5 * Math.sin(x / 11 - s.t); if (x < kx) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    if (klaar(prent.visse)) for (let k = 0; k < 10; k++) { // geverfde vissies in klein skole
      const z = 24 + (k % 3) * 6, wy = s.W + 260, t = s.t * (13 + (k % 4) * 5) * (k % 2 ? 1 : -1), x = ((((k * 211 + t) % wy) + wy) % wy) - 130, y = 90 + ((k * 97) % Math.max(60, s.V.diep - 150)) + 9 * Math.sin(s.t + k), soort = [0, 2, 1, 3][k % 4], kyk = soort === 0 || soort === 2 ? 1 : -1;
      c.save(); c.translate(x, y); c.scale((k % 2 ? 1 : -1) * kyk, 1); c.drawImage(prent.visse, soort * 104, 0, 98, 50, -z, -z / 2, z * 2, z); c.restore();
    }
    if (klaar(prent.sand)) { const b = 620, h = 146; for (let x = Math.floor(kx / b) * b, n = Math.floor(kx / b); x < kx + wyd; x += b, n += 1) { c.save(); c.translate(x + (n % 2 ? b : 0), s.bodem - 26); if (n % 2) c.scale(-1, 1); c.drawImage(prent.sand, 0, 0, b + 1, h); c.restore(); } }
    for (const [x, b, om] of [[10, 105, false], [s.W - 12, 118, true], [92, 70, false], [s.W - 96, 66, true]]) teken("wier", x + Math.sin(s.t * 0.7 + x) * 2, s.bodem + 14, b, om);
  }
  function wrak() {
    const w = s.wrak, regs = s.kant === 0; // die boeg staan aan die toe kant
    const bh = w.h * 1.28, bb = bh * 0.63;
    teken("boeg", regs ? w.x + w.b - 8 : w.x + 8, w.y + w.h + 24, bb, !regs);
    s.vry.forEach((k, i) => { if (i < 2) teken("mas", w.x + k * KW + (i ? 150 : 4), w.y + 6, i ? 92 : 126, i === 1); });
    vul2("plank", w.x, w.y, w.b, w.h, 0.55);
    c.fillStyle = "rgb(8 26 34 / .46)"; c.fillRect(w.x, w.y, w.b, w.h);
    for (let x = w.x + 25; x < w.x + w.b; x += 50) { // die skip se ribbes
      const g = c.createLinearGradient(x - 6, 0, x + 6, 0); g.addColorStop(0, "rgb(20 12 7 / .55)"); g.addColorStop(0.4, "rgb(150 104 64 / .42)"); g.addColorStop(1, "rgb(12 8 5 / .6)");
      c.fillStyle = g; c.fillRect(x - 6, w.y, 12, w.h);
    }
    for (const m of s.muurtjies) {
      c.fillStyle = "rgb(4 10 14 / .5)"; c.fillRect(m.x + 3, m.y + 4, m.b, m.h);
      vul2("plank", m.x, m.y, m.b, m.h, 0.4);
      c.fillStyle = "rgb(214 172 112 / .34)"; c.fillRect(m.x, m.y, m.b, m.h);
      c.fillStyle = "rgb(255 226 170 / .4)"; c.fillRect(m.x, m.y, m.b > m.h ? m.b : 2.5, m.b > m.h ? 2.5 : m.h);
      c.fillStyle = "rgb(10 6 3 / .55)"; if (m.b > m.h) c.fillRect(m.x, m.y + m.h - 3, m.b, 3); else c.fillRect(m.x + m.b - 3, m.y, 3, m.h);
      if (m.b > m.h && Math.abs(m.y + m.h / 2 - w.y) < 1) for (let x = m.x + 6; x < m.x + m.b - 4; x += 9) { const l = 4 + ((x * 7) % 9); c.fillStyle = (x | 0) % 2 ? "#5d7a2c" : "#7f9a35"; c.beginPath(); c.moveTo(x, m.y + 1); c.quadraticCurveTo(x + 3 * Math.sin(s.t + x), m.y - l, x + 5 * Math.sin(s.t * 0.9 + x), m.y - l * 1.7); c.quadraticCurveTo(x + 6, m.y - l * 0.6, x + 5, m.y + 1); c.fill(); }
    }
  }
  /** Van buite af sien jy die romp se planke. Kom jy naby of swem jy in, raak hulle deurskynend. */
  function romp() {
    const w = s.wrak, i = prent.buite;
    if (oop > 0.98 || !klaar(i)) return;
    const h = w.h + 6, b = Math.min(260, (h * i.naturalWidth) / i.naturalHeight), n = Math.ceil(w.b / b);
    c.save(); c.globalAlpha = 1 - oop; c.beginPath(); c.rect(w.x - 4, w.y + 6, w.b + 8, h); c.clip();
    for (let k = 0; k < n; k++) { c.save(); c.translate(w.x + (k + (k % 2)) * b, w.y); if (k % 2) c.scale(-1, 1); c.drawImage(i, 0, 0, b + 1, h); c.restore(); }
    const g = c.createLinearGradient(0, w.y, 0, w.y + h); g.addColorStop(0, "rgb(8 30 42 / .1)"); g.addColorStop(1, "rgb(4 18 28 / .55)"); c.fillStyle = g; c.fillRect(w.x - 4, w.y, w.b + 8, h);
    c.fillStyle = "#040c12"; // die gate waar jy kan inswem
    for (const [x, y, rx, ry] of s.gate) { c.beginPath(); for (let a = 0; a < 12; a++) { const q = a % 2 ? 1.14 : 0.9; c.lineTo(x + Math.cos(a * 0.5236) * rx * q, y + Math.sin(a * 0.5236) * ry * q); } c.fill(); }
    c.restore();
  }
  function ding(id, x, onder, maks) {
    const d = dinge.get(id);
    if (!d) return;
    const f = maks / Math.max(d.width, d.height);
    c.drawImage(d, x - (d.width * f) / 2, onder - d.height * f, d.width * f, d.height * f);
  }
  function goedjies() {
    for (const g of s.goed) if (!g.het) ding(ids[g.k], g.x, g.y + 17, 40);
    const b = s.bottel;
    if (!b.weg) { c.save(); c.translate(b.x, b.y + 2); c.rotate(0.16); tenk(0, 0, 11, 34); c.restore(); }
  }
  function tenk(x, y, b, h) {
    const g = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0); g.addColorStop(0, "#c98a10"); g.addColorStop(0.35, "#ffe27a"); g.addColorStop(1, "#a96a08");
    c.fillStyle = "#39454c"; c.fillRect(x - 2.5, y - h / 2 - 6, 5, 7); c.fillRect(x - 5, y - h / 2 - 7, 10, 3);
    c.fillStyle = g; c.beginPath(); c.roundRect(x - b / 2, y - h / 2, b, h, b / 2.2); c.fill();
    c.fillStyle = "rgb(40 30 10 / .5)"; c.fillRect(x - b / 2, y - h / 6, b, 2.5);
  }
  function haai(h, spook) {
    const l = Math.sign(h.kyk || 1), sw = Math.sin(s.t * (h.jaag ? 13 : 5) + h.y) * 6;
    c.save(); c.translate(h.x, h.y); c.scale(l * 0.86, 0.86); c.rotate(tussen(h.vy / 300, -0.35, 0.35));
    const g = c.createLinearGradient(0, -24, 0, 20);
    if (spook) { g.addColorStop(0, "rgb(120 170 185 / .34)"); g.addColorStop(1, "rgb(120 170 185 / .12)"); } else { g.addColorStop(0, "#33505f"); g.addColorStop(0.5, "#5f7f8c"); g.addColorStop(0.62, "#c9d8da"); g.addColorStop(1, "#eef4f2"); }
    c.fillStyle = g;
    c.beginPath(); // stert, rugvin en lyf in een vorm
    c.moveTo(72, -2); c.bezierCurveTo(56, -17, 34, -22, 14, -22);
    c.quadraticCurveTo(4, -40, -8, -47); c.quadraticCurveTo(-7, -30, -13, -19);
    c.bezierCurveTo(-34, -13, -48, -8, -64, -4 + sw * 0.5);
    c.quadraticCurveTo(-78, -22, -94, -32 + sw); c.quadraticCurveTo(-84, -10, -80, 0 + sw); c.quadraticCurveTo(-86, 10, -90, 19 + sw); c.quadraticCurveTo(-76, 12, -64, 4 + sw * 0.5);
    c.bezierCurveTo(-46, 7, -30, 11, -10, 14); c.bezierCurveTo(16, 18, 48, 15, 62, 6); c.quadraticCurveTo(68, 3, 72, -2);
    c.fill();
    if (!spook) {
      c.fillStyle = "#3d5b69"; c.beginPath(); c.moveTo(22, 8); c.quadraticCurveTo(12, 26, -6, 34); c.quadraticCurveTo(0, 18, 4, 9); c.fill();
      c.beginPath(); c.moveTo(-34, 9); c.lineTo(-46, 18); c.lineTo(-42, 7); c.fill();
      c.strokeStyle = "rgb(25 45 55 / .75)"; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(34 - i * 5, -8); c.quadraticCurveTo(31 - i * 5, 0, 34 - i * 5, 7); } c.stroke();
      c.strokeStyle = "#33444c"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(66, 4); c.quadraticCurveTo(57, 6, 50, h.jaag ? 13 : 10); c.stroke();
      sirkel(54, -5, 3, "#0c1418"); sirkel(55, -6, 0.9, "#fff");
    } else sirkel(54, -5, 2.6, "rgb(240 250 210 / .75)");
    c.restore();
    if (h.let && !h.jaag) oog(h.x, h.y - 52, Math.min(1, h.let / 0.95), "#ffd76a");
    if (h.jaag) oog(h.x, h.y - 52, 1, "#ff6a4a");
  }
  /** ’n Oog bo die haai: die ring loop vol terwyl hy kyk. Is dit vol, kom hy. */
  function oog(x, y, vol, k) {
    sirkel(x, y, 16, "rgb(8 26 36 / .85)"); c.strokeStyle = k; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, 16, -1.57, -1.57 + vol * 6.283); c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x, y - 9, x + 9, y); c.quadraticCurveTo(x, y + 9, x - 9, y); c.fill(); sirkel(x, y, 3.6, "#13252e");
  }
  function kwal(q) {
    const p = Math.sin(s.t * 2.4 + q.f) * 2;
    c.save(); c.translate(q.x, q.y); c.lineWidth = 1.7; c.strokeStyle = "rgb(255 190 214 / .6)"; c.beginPath();
    for (let i = -3; i <= 3; i++) { c.moveTo(i * 4.4, 3); c.bezierCurveTo(i * 4.4 + 5 * Math.sin(s.t * 2 + i), 14, i * 3.4 - 5 * Math.sin(s.t * 2 + i), 24, i * 3.6 + 4 * Math.sin(s.t * 1.6 + i), 34 + (i % 2) * 6); }
    c.stroke();
    const g = c.createRadialGradient(-4, -9, 2, 0, -2, 20); g.addColorStop(0, "rgb(255 236 244 / .95)"); g.addColorStop(0.6, "rgb(240 140 184 / .8)"); g.addColorStop(1, "rgb(196 70 134 / .72)");
    c.fillStyle = g; c.beginPath(); c.moveTo(-18 - p, 5); c.bezierCurveTo(-17, -22 + p, 17, -22 + p, 18 + p, 5); c.quadraticCurveTo(12, 1, 9, 5); c.quadraticCurveTo(4, 1, 0, 5); c.quadraticCurveTo(-4, 1, -9, 5); c.quadraticCurveTo(-13, 1, -18 - p, 5); c.fill();
    c.restore();
  }
  function paling(p) {
    const l = GAT * 0.8 * p.uit + 5;
    c.save(); c.translate(p.x, p.y); if (!p.plat) c.rotate(Math.PI / 2); c.translate(-GAT / 2 - 4, 0);
    c.lineCap = "round"; c.lineJoin = "round";
    const pad = () => { c.beginPath(); c.moveTo(-6, 0); for (let x = 0; x <= l; x += 4) c.lineTo(x, Math.sin(x / 9 + s.t * 5) * 3.4 * Math.min(1, x / 16)); };
    c.strokeStyle = "#2f3a12"; c.lineWidth = 17; pad(); c.stroke(); c.strokeStyle = "#7f8f2f"; c.lineWidth = 13; pad(); c.stroke(); c.strokeStyle = "rgb(214 214 110 / .55)"; c.lineWidth = 4; c.setLineDash([1, 8]); pad(); c.stroke(); c.setLineDash([]);
    const y = Math.sin(l / 9 + s.t * 5) * 3.4;
    if (p.uit > 0.02) { c.fillStyle = "#8d9d38"; c.beginPath(); c.ellipse(l + 3, y, 11, 8.5, 0, 0, 7); c.fill(); c.strokeStyle = "#1c240a"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(l + 13, y + 1); c.lineTo(l + 4, y + 4); c.stroke(); sirkel(l + 6, y - 4, 2.7, "#fff6c0"); sirkel(l + 7, y - 4, 1.4, "#111"); }
    c.restore();
  }
  function duikman() {
    c.save(); c.translate(s.x, s.y); c.scale(rig * 0.82, 0.82); c.rotate(hoek);
    if (s.seer && Math.floor(s.t * 11) % 2) c.globalAlpha = 0.45;
    const a = Math.sin(skop) * 7;
    c.lineCap = "round"; c.lineJoin = "round";
    for (const [v, k] of [[-a, "#16242d"], [a, "#223642"]]) { // bene en vinne
      c.strokeStyle = k; c.lineWidth = 7.5; c.beginPath(); c.moveTo(-13, 3); c.quadraticCurveTo(-24, 3 + v * 0.5, -34, 3 + v); c.stroke();
      c.fillStyle = "#f0a52c"; c.beginPath(); c.moveTo(-33, 0 + v); c.quadraticCurveTo(-45, -3 + v * 1.5, -57, -4 + v * 2); c.quadraticCurveTo(-58, 3 + v * 2, -55, 8 + v * 2); c.quadraticCurveTo(-44, 8 + v * 1.5, -33, 6 + v); c.fill();
    }
    c.save(); c.translate(-3, -9.5); c.rotate(Math.PI / 2 + 0.05); tenk(0, 0, 9.5, 27); c.restore();
    const g = c.createLinearGradient(0, -8, 0, 11); g.addColorStop(0, "#3c5a6b"); g.addColorStop(1, "#14222b");
    c.fillStyle = g; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-10, -8, 8, -7); c.quadraticCurveTo(17, -6, 18, 1); c.quadraticCurveTo(15, 10, 0, 9); c.quadraticCurveTo(-14, 9, -17, 0); c.fill();
    c.strokeStyle = "#d6532f"; c.lineWidth = 3; c.beginPath(); c.moveTo(-9, 5.500); c.quadraticCurveTo(2, 7, 13, 3); c.stroke();
    c.strokeStyle = "#1f333f"; c.lineWidth = 6.5; c.beginPath(); c.moveTo(9, 4); c.quadraticCurveTo(20, 13, 32, 7); c.stroke(); // arm met die lamp
    sirkel(33, 6.5, 3.4, "#e0a981"); c.fillStyle = "#e9edf0"; c.beginPath(); c.roundRect(33, 2.500, 10, 7.5, 2); c.fill(); sirkel(43.500, 6.200, 3.900, "#fff7c4");
    sirkel(23, -5, 9, "#1d2f3a"); c.fillStyle = "#e3ad86"; c.beginPath(); c.ellipse(26.500, -4, 5.4, 6.8, 0, 0, 7); c.fill();
    c.fillStyle = "#101a20"; c.beginPath(); c.roundRect(24.500, -10.500, 9.500, 8.500, 3); c.fill(); c.fillStyle = "#9be0ee"; c.beginPath(); c.roundRect(26.500, -9, 6.600, 5.600, 2); c.fill(); c.fillStyle = "rgb(255 255 255 / .85)"; c.fillRect(28, -8.200, 1.600, 3.500);
    c.strokeStyle = "#121b20"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(30, 1.500); c.quadraticCurveTo(21, 10, 12, -9); c.stroke(); sirkel(31, 0.800, 3, "#2b3a42");
    c.restore();
  }
  /** Die donker, met ’n gat waar jou lamp skyn. */
  function nag() {
    const w = s.wrak, V = s.V, b = donker.width, h = donker.height;
    dc.setTransform(1, 0, 0, 1, 0, 0); dc.globalCompositeOperation = "source-over"; dc.clearRect(0, 0, b, h);
    dc.setTransform(0.5, 0, 0, 0.5, -kx / 2, -ky / 2);
    const g = dc.createLinearGradient(0, 30, 0, V.diep); g.addColorStop(0, "rgb(4 20 32 / 0)"); g.addColorStop(0.45, "rgb(4 20 32 / .34)"); g.addColorStop(1, "rgb(3 15 25 / .74)");
    dc.fillStyle = g; dc.fillRect(kx, Math.max(0, ky), wyd, H + 5);
    dc.fillStyle = `rgb(2 9 15 / ${(0.84 * oop).toFixed(2)})`; dc.fillRect(w.x - 4, w.y - 2, w.b + 8, w.h + 8);
    dc.globalCompositeOperation = "destination-out";
    const R0 = V.lig * (s.lug < 0.25 && !rustig ? 0.93 + 0.05 * Math.sin(s.t * 9) : 1), kol = (x, y, r, a) => { const q = dc.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgb(0 0 0 / ${a})`); q.addColorStop(0.55, `rgb(0 0 0 / ${a * 0.82})`); q.addColorStop(1, "rgb(0 0 0 / 0)"); dc.fillStyle = q; dc.beginPath(); dc.arc(x, y, r, 0, 7); dc.fill(); };
    kol(s.x, s.y, R0, 1);
    const hh = Math.cos(hoek), hv = Math.sin(hoek); kol(s.x + rig * hh * R0 * 0.62, s.y + hv * R0 * 0.62, R0 * 0.86, 0.85);
    c.imageSmoothingEnabled = true; c.drawImage(donker, 0, 0, b, h, kx, ky, b * 2, h * 2);
    const q = c.createRadialGradient(s.x + rig * 40, s.y, 5, s.x + rig * 40, s.y, R0 * 1.1); q.addColorStop(0, `rgb(255 236 170 / ${(0.2 * tussen(s.y / V.diep, 0, 1)).toFixed(2)})`); q.addColorStop(1, "rgb(255 236 170 / 0)"); c.fillStyle = q; c.fillRect(s.x - R0 * 2, s.y - R0 * 1.2, R0 * 4, R0 * 2.4);
  }
  function glinster(x, y, k) { // ’n flikker in die donker, sodat jy weet waar om te soek
    const f = (s.t * 0.55 + k * 0.37) % 1, z = Math.sin(Math.min(1, f * 2.4) * Math.PI) * 8;
    if (z < 0.5) return;
    c.fillStyle = "rgb(255 244 190 / .95)"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? z * 0.22 : z; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill();
  }
  function verf() {
    c.setTransform(sk, 0, 0, sk, 0, 0);
    if (flits > 0 && !rustig) c.translate((Math.random() - 0.5) * 9 * flits, (Math.random() - 0.5) * 9 * flits);
    c.translate(-kx, -ky);
    see(); wrak(); goedjies();
    s.palings.forEach(paling); romp(); s.kwalle.forEach(kwal);
    for (const h of s.haaie) haai(h, false);
    for (const b of bel) { c.strokeStyle = `rgb(225 248 250 / ${(0.75 * (1 - b.d)).toFixed(2)})`; c.lineWidth = 1.3; c.beginPath(); c.arc(b.x + Math.sin(b.d * 9 + b.r) * 4, b.y, b.r, 0, 7); c.stroke(); }
    duikman();
    nag();
    for (const h of s.haaie) haai(h, true);
    for (const g of s.goed) if (!g.het && (oop > 0.5 || g.y < s.wrak.y)) glinster(g.x + 12, g.y - 12, g.k);
    if (!s.bottel.weg && oop > 0.5) glinster(s.bottel.x + 6, s.bottel.y - 14, 5);
    if (s.dra() && s.lug > 0 && (s.dra() === s.goed.length || s.lug < 0.4) && !s.binne()) { // die pad terug na bo
      const y = s.y - 52 + Math.sin(s.t * 5) * 4; c.fillStyle = "#ffe07a"; c.beginPath(); c.moveTo(s.x, y - 13); c.lineTo(s.x + 13, y + 3); c.lineTo(s.x + 5, y + 3); c.lineTo(s.x + 5, y + 13); c.lineTo(s.x - 5, y + 13); c.lineTo(s.x - 5, y + 3); c.lineTo(s.x - 13, y + 3); c.fill();
    }
    if (nuut && s.t - nuut.t < 1.5) { const f = (s.t - nuut.t) / 1.5; c.globalAlpha = Math.min(1, 3 - 3 * f); ding(nuut.id, s.x, s.y - 34 - f * 26, 64 + 26 * Math.min(1, f * 5)); c.globalAlpha = 1; }
    const rooi = Math.max(flits * 0.6, s.lug < 0.25 && !s.klaar ? 0.26 + 0.16 * Math.sin(s.t * 6) : 0);
    if (rooi > 0.01) { const g = c.createRadialGradient(kx + wyd / 2, ky + H / 2, Math.min(wyd, H) * 0.3, kx + wyd / 2, ky + H / 2, Math.max(wyd, H) * 0.72); g.addColorStop(0, "rgb(200 30 20 / 0)"); g.addColorStop(1, `rgb(200 30 20 / ${rooi.toFixed(2)})`); c.fillStyle = g; c.fillRect(kx, ky, wyd, H); }
  }
  function wysLug() {
    const n = Math.max(0, Math.round(s.lug * 100));
    lugbalk.style.width = `${n}%`;
    meter.classList.toggle("min", s.lug < 0.25);
    if (n % 25 === 0) lugsr.textContent = vul(W.lug, { n });
  }
  function wysVangs() {
    vangs.replaceChildren(...s.goed.map((g) => el("span", { class: g.het ? "het" : null }, g.het ? goedprent(ids[g.k]) : "?")));
    vangs.setAttribute("aria-label", vul(W.het, { n: s.dra(), m: s.goed.length }));
  }
  function gebeur(u) {
    if (u === "vat") { nuut = { id: ids[s.goed.filter((g) => g.het && !g.gewys).map((g) => { g.gewys = true; return g.k; })[0]], t: s.t }; klank.plas(); wysVangs(); sê.textContent = s.dra() === s.goed.length ? W.almal : vul(W.vat, { wat: B.goed[nuut.id].naam }); navigator.vibrate?.(30); }
    if (u === "bottel") { klank.plas(); sê.textContent = W.bottel; }
    if (u === "haai") sê.textContent = W.haai;
    if (u === "kwyt") sê.textContent = W.kwyt;
    if (u === "stamp" || u === "kwal" || u === "paling") { flits = 1; klank.kraak(); navigator.vibrate?.(140); s.goed.forEach((g) => { if (!g.het) g.gewys = false; }); wysVangs(); sê.textContent = W[u]; }
    if (u === "min") { sê.textContent = W.min; navigator.vibrate?.([60, 60, 60]); }
    if (u === "bo") { klank.brander(); const heel = s.dra() === s.goed.length; boek.bêre(s.goed.filter((g) => g.het).map((g) => ids[g.k])); wag = setTimeout(() => wysEinde(!heel), 900); }
    if (u === "op") wag = setTimeout(() => wysEinde(true), 1300);
  }
  function tik(nou) {
    if (!loop) return;
    raam = requestAnimationFrame(tik);
    let dt = Math.min(0.05, (nou - vorige) / 1000);
    vorige = nou;
    flits = Math.max(0, flits - dt * 2.2);
    let na = doel && { x: kx + doel.x, y: ky + doel.y };
    if (sleutels.size) na = { x: s.x + 60 * (sleutels.has("ArrowRight") - sleutels.has("ArrowLeft")), y: s.y + 60 * (sleutels.has("ArrowDown") - sleutels.has("ArrowUp")) };
    const v = Math.hypot(s.vx, s.vy);
    skop += dt * (3 + v * 0.075);
    if (Math.abs(s.vx) > 14) rig = Math.sign(s.vx);
    hoek += ((v > 14 ? Math.atan2(s.vy, Math.abs(s.vx)) : -0.12) - hoek) * Math.min(1, dt * 7);
    for (const h of s.haaie) { const w = h.let && !h.jaag ? s.x - h.x : h.vx; if (Math.abs(w) > 6) h.kyk = w; }
    if ((blink += dt) > 0.5) { blink = 0; for (let i = 0; i < 3; i++) bel.push({ x: s.x + rig * 24, y: s.y - 6 - i * 5, r: 1.5 + Math.random() * 3, d: 0 }); }
    for (const b of bel) { b.y -= dt * (34 + b.r * 9); b.d += dt * 0.55; }
    bel = bel.filter((b) => b.d < 1 && b.y > 4);
    if (s.klaar) { s.t += dt; if (!s.lug) s.y = Math.max(-200, s.y - dt * 150); } // lug op: die boot se tou trek jou veilig op
    while (dt > 0) { for (const u of s.stap(Math.min(dt, 0.0167), na)) gebeur(u); dt -= 0.0167; }
    const w = s.wrak, naby = Math.hypot(Math.max(w.x - s.x, 0, s.x - w.x - w.b), Math.max(w.y - s.y, 0)) < 46;
    oop += ((naby ? 1 : 0) - oop) * 0.09;
    volg(0.09); wysLug(); verf();
  }
  function swem() {
    if (loop || !s || !vel.hidden) return;
    loop = true;
    plan.hidden = true;
    vorige = performance.now();
    raam = requestAnimationFrame(tik);
  }
  function wagvir() { loop = false; cancelAnimationFrame(raam); doel = null; sleutels.clear(); if (s && !s.klaar) plan.hidden = false; }

  function bou(v = vlak) {
    vlak = v;
    clearTimeout(wag);
    wagvir();
    vel.hidden = true;
    veld.inert = false;
    s = maakDuik(VLAKKE[v]);
    ids = boek.kies(VLAKKE[v].goed);
    flits = 0; oop = 0; bel = []; nuut = null; hoek = 0; rig = -1;
    plan.replaceChildren(el("p", { class: "duikdoel" }, el("span", { class: "vraagtekens" }, ...ids.map(() => el("i", { text: "?" }))), ikoon("op"), ikoon("skip")), el("p", { class: "planteks", text: vul(W.doel, { n: ids.length }) }), el("p", { class: "planwenk", text: W.hoe[v] }), el("span", { class: "skippie", "aria-hidden": "true", text: "☝" }));
    plan.hidden = false;
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    sê.textContent = W.begin1;
    meet(); volg(1); wysLug(); wysVangs(); verf();
    doek.focus({ preventScroll: true });
  }
  function wysEinde(verloor) {
    wagvir();
    const het = s.goed.filter((g) => g.het).map((g) => ids[g.k]), op = s.lug <= 0;
    slot({ veld, vel, W, teks: !verloor ? W.einde[vlak] : op ? W.verloor : [W.half[0], vul(W.half[1], { n: het.length, m: ids.length })], verloor, laaste: vlak === VLAKKE.length - 1,
      prent: el("div", { class: "vangsprent" }, ...ids.map((id) => el("span", { class: !op && het.includes(id) ? "het" : null }, !op && het.includes(id) ? goedprent(id) : "?"))),
      bron: null, verder: () => bou(vlak + 1), weer: () => bou() });
  }

  // Hou jou vinger waar jy wil swem. Los, en jy hang stil in die water.
  const waar = (ev) => { const r = doek.getBoundingClientRect(), q = r.width / wyd; doel = { x: (ev.clientX - r.left) / q, y: (ev.clientY - r.top) / q }; };
  toneel.addEventListener("pointerdown", (ev) => { if (ev.button || !s || s.klaar) return; toneel.setPointerCapture(ev.pointerId); waar(ev); swem(); });
  toneel.addEventListener("pointermove", (ev) => { if (doel) waar(ev); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) toneel.addEventListener(n, () => { doel = null; });
  toneel.addEventListener("contextmenu", (ev) => ev.preventDefault());
  doek.addEventListener("keydown", (ev) => { if (!ev.key.startsWith("Arrow")) return; ev.preventDefault(); if (!s || s.klaar) return; sleutels.add(ev.key); swem(); });
  doek.addEventListener("keyup", (ev) => sleutels.delete(ev.key));
  doek.addEventListener("blur", () => { doel = null; sleutels.clear(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && loop && !s.klaar) wagvir(); });
  new ResizeObserver(meet).observe(toneel);
  for (const i of Object.values(prent)) i.addEventListener("load", () => { if (s && !loop) verf(); });
  for (const id of Object.keys(B.goed)) {
    const i = laaiPrent(`goed-${id}`);
    i.addEventListener("load", () => {
      const f = 200 / Math.max(i.naturalWidth, i.naturalHeight), d = document.createElement("canvas");
      d.width = Math.round(i.naturalWidth * f); d.height = Math.round(i.naturalHeight * f);
      const x = d.getContext("2d");
      x.drawImage(i, 0, 0, d.width, d.height); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgb(70 120 100 / .28)"; x.fillRect(0, 0, d.width, d.height);
      dinge.set(id, d);
      if (s && !loop) verf();
    });
  }
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => { if (s && !s.klaar) wagvir(); } };
}
