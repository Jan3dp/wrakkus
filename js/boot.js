// Reddingsboot deur die branders: hou in om te roei, los om terug te hou. Te vinnig oor ’n kruin, en die boot slaan om; te stadig, en die brander gooi haar terug.
// By die skip klim mense een vir een in terwyl jy wag. Jy kies self wanneer jy omdraai: elke mens maak die boot swaarder, maar met elke rit word die see wilder.
// Slaan die boot om, rol sy self weer regop en almal hou vas. Niemand verdrink nie. Die reëls (maakStorm) werk sonder enige skerm, sodat dit apart getoets kan word.
import { el, kenteken, skildery } from "./gedeel.js";
import { ikoon, vlakpil } from "./ikone.js";
import { kanse, maakVel, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

const G = 320, VAL = 205, DUIK = 125; // swaartekrag, hoe hard die boot mag val, en hoe vinnig sy voor ’n golf uit mag gly
// mense: hoeveel wag op die skip. plek: hoeveel pas in die boot. ver: hoe ver die skip is. hoog: die golwe, van en tot. groei: hoeveel hoër elke rit is.
// golf: hoe ver uitmekaar. loop: hoe vinnig hulle strand toe loop. Sien simboot.mjs vir hoe moeilik elke vlak is.
export const VLAKKE = [
  { mense: 4, plek: 4, ver: 1500, hoog: [24, 58], groei: 4, golf: [270, 380], loop: 62 },
  { mense: 6, plek: 4, ver: 1900, hoog: [25, 54], groei: 5, golf: [240, 350], loop: 70 },
  { mense: 8, plek: 5, ver: 2300, hoog: [27, 56], groei: 5, golf: [215, 330], loop: 78 },
];
const tussen = (x, a, b) => Math.max(a, Math.min(b, x));

/** Een storm: die strand lê by 0 en die skip by V.ver. stap(dt, roei) gee ’n lys van wat gebeur het. */
export function maakStorm(V, kans = Math.random) {
  const golwe = [];
  const nuwe = (x) => { const d = kans(); golwe.push({ x, h: V.hoog[0] + (V.hoog[1] - V.hoog[0]) * d, w: 50 + 16 * kans(), wit: d > 0.55 }); };
  for (let x = 330; x < V.ver + 900;) { nuwe(x); x += V.golf[0] + kans() * (V.golf[1] - V.golf[0]); }
  return {
    V, golwe, t: 0, x: 20, v: 0, y: 0, vy: 0, lug: false, rig: 1, aan: 0, wal: 0, wag: V.mense, lewens: 3, ritte: 0, dop: 0, gooi: 0, by: false, instap: 0, klaar: false, hoek: 0,
    /** Hoe hoog ’n golf op ’n plek is: vlak by die strand, en stiller agter die wrak. */
    krag(x) { return tussen((x - 40) / 260, 0, 1) * (1 - 0.62 * tussen((x - V.ver + 330) / 200, 0, 1)); },
    hoogte(g) { return (g.h + this.ritte * V.groei) * this.krag(g.x); },
    see(x) { let y = 3 * Math.sin(x / 41 + this.t * 1.7); for (const g of golwe) { const d = (x - g.x) / g.w; if (d > -3 && d < 3) y += this.hoogte(g) * Math.exp(-d * d); } return y; },
    helling(x) { return (this.see(x + 7) - this.see(x - 7)) / 14; },
    /** Die golf wat volgende by die boot is, en hoe ver sy kruin is. */
    volgende() { let b = null; for (const g of golwe) { const d = g.x - this.x; if (d > -25 && (!b || d < b.d)) b = { g, d }; } return b; },
    stap(dt, roei) {
      const uit = [];
      if (this.klaar) return uit;
      this.t += dt;
      for (const g of golwe) g.x -= V.loop * dt;
      while (golwe[0].x < -150) golwe.shift();
      while (golwe.at(-1).x < V.ver + 700) nuwe(golwe.at(-1).x + V.golf[0] + kans() * (V.golf[1] - V.golf[0]));
      if (this.dop > 0) { // omgeslaan: die boot rol self weer regop, en almal hou vas
        this.dop -= dt;
        this.v = 0;
        this.x = Math.max(12, this.x - 45 * dt);
        this.y = this.see(this.x);
        if (this.dop <= 0) { this.lug = false; this.vy = 0; if (!this.lewens) { this.klaar = true; uit.push("verloor"); } }
        return uit;
      }
      if (this.by) { // langs die skip: wag en neem mense, of roei terug
        this.x += (V.ver - 60 - this.x) * Math.min(1, dt * 2);
        this.y = this.see(this.x);
        this.instap += dt;
        if (this.wag && this.aan < V.plek && this.instap > 1) { this.instap = 0; this.wag -= 1; this.aan += 1; uit.push("instap"); }
        if (roei && this.aan) { this.by = false; this.rig = -1; this.v = -25; uit.push("terug"); }
        return uit;
      }
      const m = 1 + this.aan * 0.09, s = this.helling(this.x);
      if (this.lug) {
        this.vy -= G * dt;
        this.y += this.vy * dt;
        this.x += this.v * dt;
        const w = this.see(this.x);
        if (this.y <= w) {
          const op = (this.see(this.x + this.v * 0.02) - w) / 0.02 + V.loop * this.helling(this.x); // hoe vinnig die water self styg
          const slag = op - this.vy;
          this.lug = false; this.y = w; this.vy = op;
          if (slag > VAL) return this.slaanom(uit, "val");
          if (slag > 90) uit.push("plons");
        }
      } else {
        let a = -G * s * 0.8;
        if (this.gooi > 0) this.gooi -= dt; else if (roei) a += (this.rig * 205) / m;
        a -= this.v * (roei ? 1.45 : 2.9);
        this.v = tussen(this.v + a * dt, -260, 200);
        const oud = this.see(this.x);
        this.x += this.v * dt;
        const w = this.see(this.x), vy = (w - oud) / dt + V.loop * s;
        if (vy < this.vy - G * dt * 1.15 && this.v > 20) { this.lug = true; this.vy -= G * dt; this.y += this.vy * dt; if (this.y < w) { this.y = w; this.lug = false; this.vy = vy; } } else { this.y = w; this.vy = vy; }
        if (this.rig < 0 && s > 0.28 && this.v < -DUIK) return this.slaanom(uit, "duik");
        for (const g of golwe) if (g.wit && !g.klap && this.krag(this.x) > 0.55 && Math.abs(g.x - this.x) < 20 && this.rig > 0) { g.klap = true; if (this.v < 42) { this.v = -190; this.gooi = 0.9; uit.push("gooi"); } }
      }
      if (this.x < 12) { this.x = 12; this.v = Math.max(0, this.v); }
      if (this.rig < 0 && this.x < 70) {
        this.wal += this.aan; this.aan = 0; this.rig = 1; this.ritte += 1; this.v = 0; this.lug = false;
        uit.push("strand");
        if (!this.wag) { this.klaar = true; uit.push("wen"); }
      }
      if (this.rig > 0 && this.x > V.ver - 90) { this.by = true; this.v = 0; this.lug = false; this.instap = 0.4; uit.push("skip"); }
      return uit;
    },
    slaanom(uit, hoe) { this.lewens -= 1; this.dop = 2; this.v = 0; uit.push(hoe); return uit; },
  };
}

const KOMBERS = ["#a8322a", "#2f5e88", "#d6a62f", "#4f7a48", "#8a4f7d", "#c4703a", "#4a8a8c", "#8d8f4a"];

/** wrak.redding: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function boot({ T, wrak, bronne }) {
  const W = T.redding, rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vlak = 0, s = null, loop = false, raam = 0, vorige = 0, roei = false, wag = null, sk = 1, H = 420, wyd = 400, kam = -90, skud = 0, riem = 0, spat = [];
  const pille = VLAKKE.map((_, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${W.vlakke[i]}`);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const doek = el("canvas", { class: "misdoek", tabindex: 0, role: "application", "aria-label": `${W.title}. ${W.sleutels}` });
  const c = doek.getContext("2d");
  const begin = el("p", { class: "misbegin hou", "aria-hidden": "true" }, el("span", { class: "skippie", text: "☝" }));
  const getal = el("b"), gered = el("p", { class: "geredtel" }, ikoon("mens"), getal);
  const merkie = el("i"), roete = el("div", { class: "roete", "aria-hidden": "true" }, merkie, ikoon("skip"));
  const telbord = kanse(W.kanse);
  const toneel = el("div", { class: "bordtoneel mistoneel boottoneel" }, doek, begin, roete, gered);
  const sê = el("p", { class: "bordsê", role: "status" });
  const vel = maakVel();
  const veld = el("div", { class: "bordspel misspel" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), toneel, telbord.e, el("div", { class: "bordvoet" }, sê));

  function meet() {
    const b = toneel.clientWidth, h = toneel.clientHeight;
    if (!b || !h) return;
    const q = Math.min(b / 400, h / 300), p = Math.min(2, devicePixelRatio || 1);
    H = h / q; wyd = b / q; sk = q * p;
    doek.width = Math.round(b * p); doek.height = Math.round(h * p);
    doek.style.width = `${b}px`; doek.style.height = `${h}px`;
    if (s) verf();
  }
  const see0 = () => Math.max(H * 0.66, H - 175); // waar stil water op die skerm lê
  const sirkel = (x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  function lug() {
    const w0 = see0(), g = c.createLinearGradient(0, 0, 0, w0);
    g.addColorStop(0, "#33454f"); g.addColorStop(0.62, "#6f8792"); g.addColorStop(0.9, "#dcb877"); g.addColorStop(1, "#c7ab7d");
    c.fillStyle = g; c.fillRect(0, 0, wyd, H);
    for (let i = 0; i < 9; i++) { // wolke, wat stadiger as die see verbyskuif
      const x = ((((i * 151 - kam * 0.12 + s.t * 4) % (wyd + 260)) + wyd + 260) % (wyd + 260)) - 130, y = w0 * (0.08 + ((i * 37) % 50) / 130);
      c.fillStyle = i % 2 ? "rgb(45 62 72 / .55)" : "rgb(125 146 156 / .5)";
      c.beginPath(); c.ellipse(x, y, 95, 24, 0, 0, 7); c.ellipse(x + 48, y + 11, 66, 18, 0, 0, 7); c.ellipse(x - 52, y + 9, 58, 16, 0, 0, 7); c.fill();
    }
    c.strokeStyle = "rgb(220 232 236 / .2)"; c.lineWidth = 1.2; c.beginPath(); // reën
    for (let i = 0; i < 46; i++) { const x = (i * 97 + s.t * 150) % (wyd + 60), y = (i * 61 + s.t * 380) % w0; c.moveTo(wyd - x + 30, y); c.lineTo(wyd - x + 22, y + 15); }
    c.stroke();
  }
  function mens(x, y, k, g = 1) {
    c.save(); c.translate(x, y); c.scale(g, g);
    c.fillStyle = k; c.beginPath(); c.moveTo(-7, 2); c.quadraticCurveTo(-8, -13, 0, -14); c.quadraticCurveTo(8, -13, 7, 2); c.fill();
    sirkel(0, -18, 4.6, "#d19a70");
    c.fillStyle = "#2a1d14"; c.beginPath(); c.arc(0, -19, 4.8, 3.3, 6.2); c.fill();
    c.restore();
  }
  function skip(x, y) {
    c.save(); c.translate(x, y); c.rotate(0.07);
    c.strokeStyle = "#3b2615"; c.lineWidth = 5; c.beginPath(); for (const [m, t] of [[45, 150], [105, 178], [165, 142]]) { c.moveTo(m, -48); c.lineTo(m, -t); } c.stroke();
    c.lineWidth = 2.5; c.beginPath(); for (const [m, a] of [[45, 122], [45, 92], [105, 146], [105, 108], [165, 116], [165, 88]]) { c.moveTo(m - 27, -a); c.lineTo(m + 27, -a + 3); } c.stroke();
    c.fillStyle = "#e9dfc6"; c.beginPath(); c.moveTo(80, -145); c.quadraticCurveTo(105, -128, 131, -143); c.lineTo(128, -112); c.lineTo(112, -121); c.lineTo(98, -109); c.lineTo(80, -116); c.fill();
    c.strokeStyle = "rgb(30 20 12 / .6)"; c.lineWidth = 1; c.beginPath(); c.moveTo(-14, -52); c.lineTo(45, -148); c.lineTo(105, -176); c.lineTo(165, -140); c.lineTo(214, -56); c.stroke();
    c.fillStyle = "#26343d"; c.strokeStyle = "#10171b"; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -56); c.quadraticCurveTo(0, -44, 60, -45); c.lineTo(200, -45); c.lineTo(218, -56); c.lineTo(206, 45); c.lineTo(14, 45); c.quadraticCurveTo(-10, 0, -20, -56); c.fill(); c.stroke();
    c.fillStyle = "#7d3a2c"; c.fillRect(8, 4, 200, 40);
    for (let i = 0; i < s.wag; i++) mens(28 + i * 20, -46, KOMBERS[i % 8], 0.95);
    sirkel(12, -58, 4, "#ffe08a"); c.strokeStyle = "#d9bd84"; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, -46); c.lineTo(2, 18); c.moveTo(8, -46); c.lineTo(12, 18); for (let i = 0; i < 6; i++) { c.moveTo(-3 + i, -38 + i * 10); c.lineTo(9 + i, -38 + i * 10); } c.stroke();
    c.restore();
  }
  function reddingsboot(x, y) {
    c.save(); c.translate(x, y - 5); c.scale(s.rig, 1);
    const om = s.dop > 0 ? (1 - s.dop / 2) * 6.283 : 0;
    c.rotate(s.hoek * -s.rig + om);
    for (let i = 0; i < s.aan; i++) mens(-9 - i * 9.5, -3, KOMBERS[(VLAKKE[vlak].mense - s.wag - s.aan + i) % 8], 0.86);
    for (let i = 0; i < 4; i++) { mens(41 - i * 12 + Math.sin(riem) * 1.6, -2, "#d9a441", 0.8); }
    mens(-57, -7, "#33424c", 0.95);
    c.fillStyle = "#f6f3ea"; c.strokeStyle = "#1d1410"; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(-68, -16); c.quadraticCurveTo(-52, -4, -34, -4); c.lineTo(42, -4); c.quadraticCurveTo(58, -4, 72, -19); c.quadraticCurveTo(68, 7, 47, 12); c.lineTo(-44, 12); c.quadraticCurveTo(-65, 7, -68, -16); c.fill(); c.stroke();
    c.strokeStyle = "#1f3d5c"; c.lineWidth = 4; c.beginPath(); c.moveTo(-64, -7); c.quadraticCurveTo(-51, 2, -34, 2); c.lineTo(44, 2); c.quadraticCurveTo(58, 1, 68, -10); c.stroke();
    c.strokeStyle = "#8a5a33"; c.lineWidth = 2.4; c.beginPath(); // die roeispane
    for (let i = 0; i < 4; i++) { const a = Math.sin(riem + i * 0.12) * 0.55; c.moveTo(38 - i * 12, -6); c.lineTo(38 - i * 12 - Math.sin(a) * 25, 15 - Math.max(0, Math.cos(riem)) * 8); }
    c.stroke();
    c.restore();
  }
  function water(diep, kleur, wit) {
    const y0 = see0() + diep;
    c.fillStyle = kleur; c.beginPath(); c.moveTo(-5, H + 5);
    for (let x = -5; x <= wyd + 8; x += 5) c.lineTo(x, y0 - s.see(kam + x));
    c.lineTo(wyd + 8, H + 5); c.fill();
    if (!wit) return;
    c.lineWidth = 2; c.strokeStyle = "rgb(220 240 238 / .65)"; c.beginPath();
    for (let x = -5; x <= wyd + 8; x += 5) { const y = y0 - s.see(kam + x); if (x < 0) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    for (const g of s.golwe) { // ’n wit kruin is ’n brander wat breek
      const x = g.x - kam;
      if (!g.wit || x < -80 || x > wyd + 80 || s.krag(g.x) < 0.3) continue;
      const h = s.hoogte(g);
      c.fillStyle = "rgb(250 253 252 / .94)"; c.beginPath(); c.moveTo(x + 24, y0 - s.see(g.x + 24));
      for (let d = 24; d >= -30; d -= 6) c.lineTo(x + d, y0 - s.see(g.x + d) - 2);
      for (let d = -30; d <= 24; d += 9) c.quadraticCurveTo(x + d + 2, y0 - s.see(g.x + d) + h * 0.26 + Math.sin(s.t * 9 + d) * 3, x + d + 8, y0 - s.see(g.x + d + 8) + h * 0.1);
      c.fill();
    }
  }
  function verf() {
    const V = VLAKKE[vlak], y0 = see0();
    c.setTransform(sk, 0, 0, sk, 0, 0);
    if (skud > 0 && !rustig) c.translate((Math.random() - 0.5) * 8 * skud, (Math.random() - 0.5) * 8 * skud);
    lug();
    if (V.ver + 260 > kam && V.ver - 40 < kam + wyd) skip(V.ver + 17 - kam, y0 - 6);
    if (kam < 120) { // die strand, met almal wat reeds veilig is
      const x = -kam;
      for (let i = 0; i < 3; i++) mens(x - 62 - i * 17, y0 - 25 - i * 3, "#33424c", 1);
      sirkel(x - 52, y0 - 38, 4, "#ffe08a");
    }
    reddingsboot(s.x - kam, y0 - s.y);
    water(0, "#1d6270", true);
    water(26, "rgb(16 70 84 / .75)"); water(58, "rgb(10 50 64 / .8)");
    if (kam < 120) {
      const x = -kam;
      c.fillStyle = "#cdb478"; c.beginPath(); c.moveTo(x - 400, H + 5); c.lineTo(x - 400, y0 - 50); c.quadraticCurveTo(x - 80, y0 - 32, x - 20, y0 - 6); c.quadraticCurveTo(x + 25, y0 + 12, x + 95, H + 5); c.fill();
      for (let i = 0; i < s.wal; i++) mens(x - 34 - (i % 6) * 15, y0 + 14 + Math.floor(i / 6) * 22, KOMBERS[i % 8], 1.05);
    }
    spat = spat.filter((p) => s.t - p.t < 0.8);
    for (const p of spat) { const d = s.t - p.t; sirkel(p.x + p.vx * d - kam, y0 - p.y - p.vy * d + 190 * d * d, p.r * (1 - d), `rgb(255 255 255 / ${(0.9 - d).toFixed(2)})`); }
    merkie.style.left = `${Math.max(0, Math.min(100, (s.x / (V.ver - 60)) * 100))}%`;
  }
  const spatter = (n) => { for (let i = 0; i < n; i++) spat.push({ x: s.x + (Math.random() - 0.5) * 60, y: s.y, vx: (Math.random() - 0.5) * 120, vy: 60 + Math.random() * 90, r: 2 + Math.random() * 4, t: s.t }); };
  const wysTel = () => { getal.textContent = `${s.wal}/${VLAKKE[vlak].mense}`; };

  function gebeur(u) {
    if (u === "val" || u === "duik") { skud = 1; klank.kraak(); spatter(26); telbord.wys(s.lewens); sê.textContent = W[u]; navigator.vibrate?.(140); }
    if (u === "gooi") { klank.brander(); spatter(20); sê.textContent = W.gooi; skud = 0.5; }
    if (u === "plons") { klank.plas(); spatter(10); }
    if (u === "skip") { roei = false; sê.textContent = W.skip; } // los eers, dan klim hulle in
    if (u === "instap") { klank.plas(); sê.textContent = s.aan === VLAKKE[vlak].plek || !s.wag ? W.vol : W.skip; }
    if (u === "terug") sê.textContent = W.terug;
    if (u === "strand") { klank.brander(); wysTel(); if (s.wag) sê.textContent = vul(W.strand, { n: s.wag }); }
    if (u === "wen") { sê.textContent = W.almal; wag = setTimeout(() => wysEinde(false), 1700); }
    if (u === "verloor") wag = setTimeout(() => wysEinde(true), 500);
  }
  function tik(nou) {
    if (!loop) return;
    raam = requestAnimationFrame(tik);
    let dt = Math.min(0.05, (nou - vorige) / 1000);
    vorige = nou;
    skud = Math.max(0, skud - dt * 2.4);
    if (roei && !s.dop) riem += dt * 8;
    const doel = s.x - wyd * (s.rig > 0 ? 0.3 : 0.56);
    while (dt > 0) { for (const u of s.stap(Math.min(dt, 0.0167), roei)) gebeur(u); dt -= 0.0167; }
    kam += (doel - kam) * 0.06;
    const h = s.lug ? Math.max(-0.7, Math.min(0.7, s.vy / 260)) * s.rig : Math.atan(s.helling(s.x));
    s.hoek += (h - s.hoek) * 0.22;
    if (s.klaar) s.t += 0.016;
    verf();
  }
  function vaar() {
    if (loop || !s || !vel.hidden) return;
    loop = true;
    begin.hidden = true;
    vorige = performance.now();
    raam = requestAnimationFrame(tik);
  }
  function wagvir() { loop = false; cancelAnimationFrame(raam); roei = false; if (s && !s.klaar) begin.hidden = false; }

  function bou(v = vlak) {
    vlak = v;
    clearTimeout(wag);
    wagvir();
    vel.hidden = true;
    veld.inert = false;
    s = maakStorm(VLAKKE[v]);
    kam = -110; skud = 0; spat = [];
    begin.hidden = false;
    telbord.wys(s.lewens);
    wysTel();
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    sê.textContent = W.hoe[v];
    meet();
    doek.focus({ preventScroll: true });
  }
  function wysEinde(verloor) {
    wagvir();
    const b = wrak.redding[vlak];
    slot({ veld, vel, W, teks: verloor ? W.verloor : W.einde[vlak], verloor, laaste: vlak === VLAKKE.length - 1,
      prent: verloor ? skildery(wrak.id, "heelbord") : kenteken(wrak.id, "heelpenning"),
      bron: !verloor && b.length ? bronne(b) : null, verder: () => bou(vlak + 1), weer: () => bou() });
  }

  // Een duim: hou enige plek op die toneel in om te roei. Met die sleutelbord is dit die spasiebalk of die pyltjie na regs.
  toneel.addEventListener("pointerdown", (ev) => { if (ev.button || !s || s.klaar) return; toneel.setPointerCapture(ev.pointerId); roei = true; vaar(); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) toneel.addEventListener(n, () => { roei = false; });
  toneel.addEventListener("contextmenu", (ev) => ev.preventDefault());
  const roeisleutel = (ev) => ev.key === " " || ev.key === "ArrowRight" || ev.key === "Enter";
  doek.addEventListener("keydown", (ev) => { if (!roeisleutel(ev)) return; ev.preventDefault(); if (ev.repeat || !s || s.klaar) return; roei = true; vaar(); });
  doek.addEventListener("keyup", (ev) => { if (roeisleutel(ev)) roei = false; });
  doek.addEventListener("blur", () => { roei = false; });
  document.addEventListener("visibilitychange", () => { if (document.hidden && loop && !s.klaar) wagvir(); });
  new ResizeObserver(meet).observe(toneel);
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: () => { if (s && !s.klaar) wagvir(); } };
}
