// Die mynveër: maak die see oop, blok vir blok. Die getal sê hoeveel van die agt blokke rondom ’n myn het.
// Een myn, en jy begin weer. Die eerste blok is altyd veilig, en elke bord kan met dink alleen opgelos word: ’n mens hoef nooit te raai nie. Niemand kom seer nie.
import { el, kenteken, skildery } from "./gedeel.js";
import { ikoon, ikoonknop, vlakpil } from "./ikone.js";
import { skommel } from "./reels.js";
import { gewen, kanse, maakVel, slot } from "./slot.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

// slim: op die moeiliker vlakke moet jy soms twee getalle met mekaar vergelyk
export const VLAKKE = [{ n: 6, myne: 4 }, { n: 8, myne: 9, slim: true }, { n: 9, myne: 13, slim: true }];

export const bure = (n, s) => {
  const r = Math.floor(s / n), k = s % n, uit = [];
  for (let a = Math.max(0, r - 1); a <= Math.min(n - 1, r + 1); a++) for (let b = Math.max(0, k - 1); b <= Math.min(n - 1, k + 1); b++) if (a !== r || b !== k) uit.push(a * n + b);
  return uit;
};
/** Kan ’n mens hierdie bord oplos sonder om te raai? Dieselfde stappe as ’n speler: een getal op ’n slag, en met slim ook twee getalle langs mekaar. */
export function losbaar(n, myne, eerste, slim = false) {
  const oop = new Set(), seker = new Set();
  const maakOop = (s) => { const ry = [s]; while (ry.length) { const x = ry.pop(); if (oop.has(x)) continue; oop.add(x); const b = bure(n, x); if (!b.some((y) => myne.has(y))) ry.push(...b); } };
  maakOop(eerste);
  for (let gaan = true; gaan && oop.size < n * n - myne.size;) {
    gaan = false;
    const reels = [];
    for (const x of oop) {
      const b = bure(n, x), toe = b.filter((y) => !oop.has(y) && !seker.has(y));
      if (toe.length) reels.push([toe, b.filter((y) => myne.has(y)).length - b.filter((y) => seker.has(y)).length]);
    }
    if (slim) for (const [a, k] of [...reels]) for (const [b, m] of reels) if (a.length < b.length && a.every((y) => b.includes(y))) reels.push([b.filter((y) => !a.includes(y)), m - k]);
    for (const [toe, k] of reels) {
      if (k === 0) { toe.forEach(maakOop); gaan = true; } else if (k === toe.length) toe.forEach((y) => { if (!seker.has(y)) { seker.add(y); gaan = true; } });
      if (gaan) break;
    }
  }
  return oop.size === n * n - myne.size;
}
/** Lê die myne, maar nooit op of langs die eerste blok nie, en net so dat ’n mens dit kan uitdink. */
export function leMyne({ n, myne: aantal, slim }, eerste, kans = Math.random) {
  const veilig = new Set([eerste, ...bure(n, eerste)]), oor = Array.from({ length: n * n }, (_, i) => i).filter((i) => !veilig.has(i));
  let myne;
  for (let k = 0; k < 400; k++) { myne = new Set(skommel([...oor], kans).slice(0, aantal)); if (losbaar(n, myne, eerste, slim)) break; }
  return myne;
}

/** wrak.myne: die bronne by elke vlak se slotsin. bronne(lys): ’n element met die skakels. */
export function mynveer({ T, wrak, bronne }) {
  const W = T.myne;
  let vlak = 0, n = 6, myne = null, oop = new Set(), boeie = new Set(), geraak = new Set(), klaar = true, merk = false, knoppies = [], druk = null, wag = null;
  const pille = VLAKKE.map((_, i) => {
    const b = vlakpil(i, `${T.graad[i]}: ${W.vlakke[i]}`);
    b.addEventListener("click", () => bou(i));
    return b;
  });
  const oor = kanse(W.oor, "myn");
  oor.e.classList.add("mynteller");
  const sê = el("p", { class: "spelsê", role: "status" });
  const bord = el("div", { class: "bord mynbord", role: "group", "aria-label": W.title });
  const veeg = ikoonknop("skip", W.veeg, "help wyse"), boei = ikoonknop("vlag", W.boei, "help wyse");
  const vel = maakVel();
  const veld = el("div", { class: "speelveld" }, el("div", { class: "vlakke", role: "group", "aria-label": T.vlak }, ...pille), el("div", { class: "lewery" }, oor.e), sê, bord, el("div", { class: "wyses", role: "group", "aria-label": W.wyses }, veeg, boei));

  function wyse(m) {
    merk = m;
    veeg.setAttribute("aria-pressed", String(!m));
    boei.setAttribute("aria-pressed", String(m));
  }
  veeg.addEventListener("click", () => wyse(false));
  boei.addEventListener("click", () => wyse(true));

  const getal = (s) => bure(n, s).filter((x) => myne.has(x)).length;
  function verf() {
    knoppies.forEach((b, s) => {
      const plek = vul(W.blok, { r: Math.floor(s / n) + 1, k: (s % n) + 1 });
      const wysMyn = geraak.has(s) || (klaar && myne?.has(s));
      b.className = "blok";
      b.replaceChildren();
      let wat = W.toe;
      if (wysMyn) {
        b.classList.add("myn", geraak.has(s) ? "geraak" : "rustig");
        b.append(ikoon("myn"));
        wat = W.myn;
      } else if (oop.has(s)) {
        const g = getal(s);
        b.classList.add("vry", `g${g}`);
        b.textContent = g || "";
        wat = String(g);
      } else if (boeie.has(s)) {
        b.append(ikoon("vlag"));
        b.classList.add("boei");
        wat = W.boei;
      }
      b.setAttribute("aria-label", `${plek}, ${wat}`);
    });
    oor.wys(Math.max(0, VLAKKE[vlak].myne - boeie.size - geraak.size));
    oor.e.classList.remove("min");
  }
  function stelBoei(s) {
    if (klaar || oop.has(s) || geraak.has(s)) return;
    if (boeie.has(s)) boeie.delete(s); else boeie.add(s);
    sê.textContent = "";
    klank.kraak();
    verf();
  }
  function maakOop(s) {
    if (klaar || oop.has(s) || boeie.has(s) || geraak.has(s)) return;
    myne ??= leMyne(VLAKKE[vlak], s);
    if (myne.has(s)) {
      geraak.add(s);
      klank.brander();
      sê.textContent = W.boem;
      eindig(true);
      verf();
      knoppies[s].classList.add("pieng");
      return;
    }
    const ry = [s];
    while (ry.length) {
      const x = ry.pop();
      if (oop.has(x)) continue;
      oop.add(x);
      boeie.delete(x);
      if (!getal(x)) ry.push(...bure(n, x).filter((y) => !oop.has(y)));
    }
    klank.plas();
    sê.textContent = "";
    if (oop.size === n * n - myne.size) { sê.textContent = W.klaar; eindig(false); }
    verf();
  }
  function eindig(verloor) {
    klaar = true;
    if (!verloor) bord.classList.add("veilig"); // die skepe vaar deur
    if (!verloor) gewen(veld);
    wag = setTimeout(() => slot({ veld, vel, W, teks: verloor ? W.verloor : W.einde[vlak], verloor, laaste: vlak === VLAKKE.length - 1,
      prent: verloor ? skildery(`myne-${wrak.id}`, "heelbord") : kenteken(wrak.id, "heelpenning"),
      bron: verloor || !wrak.myne[vlak].length ? null : bronne(wrak.myne[vlak]), verder: () => bou(vlak + 1), weer: () => bou() }), verloor ? 2200 : 2600);
  }

  // Kort druk: maak oop (of sit ’n boei, as die boei gekies is). Lang druk of regs klik: altyd ’n boei.
  const blokBy = (ev) => { const b = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".blok"); return b && bord.contains(b) ? Number(b.dataset.s) : null; };
  const vergeet = () => { clearTimeout(druk?.wag); druk = null; };
  bord.addEventListener("pointerdown", (ev) => {
    vergeet();
    const s = blokBy(ev);
    if (s === null || ev.button) return;
    druk = { s, id: ev.pointerId, wag: setTimeout(() => { stelBoei(s); druk = null; }, 420) };
  });
  bord.addEventListener("pointerup", (ev) => {
    if (druk?.id !== ev.pointerId) return;
    const { s } = druk, daar = blokBy(ev);
    vergeet();
    if (s === daar) (merk ? stelBoei : maakOop)(s);
  });
  bord.addEventListener("pointercancel", vergeet);
  bord.addEventListener("contextmenu", (ev) => {
    ev.preventDefault();
    if (ev.pointerType === "touch") return; // die lang druk het dit reeds gedoen
    const s = blokBy(ev);
    if (s !== null) stelBoei(s);
  });

  function bou(v = vlak) {
    vlak = v;
    n = VLAKKE[v].n;
    clearTimeout(wag);
    vergeet();
    vel.hidden = true;
    veld.inert = false;
    myne = null;
    oop = new Set();
    boeie = new Set();
    geraak = new Set();
    klaar = false;
    bord.classList.remove("veilig");
    pille.forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    bord.style.gridTemplateColumns = bord.style.gridTemplateRows = `repeat(${n}, 1fr)`;
    knoppies = Array.from({ length: n * n }, (_, s) => {
      const b = el("button", { class: "blok", type: "button", tabindex: s ? -1 : 0, "data-s": s });
      b.style.setProperty("--n", n);
      b.style.setProperty("--px", `${((s % n) / (n - 1)) * 100}%`);
      b.style.setProperty("--py", `${(Math.floor(s / n) / (n - 1)) * 100}%`);
      b.addEventListener("click", (ev) => { if (!ev.detail) (merk ? stelBoei : maakOop)(s); }); // sleutelbord en skermleser
      b.addEventListener("focus", () => knoppies.forEach((x) => { x.tabIndex = x === b ? 0 : -1; }));
      b.addEventListener("keydown", (ev) => {
        if (ev.key === "f" || ev.key === "F") { stelBoei(s); return; }
        const [dr, dk] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[ev.key] ?? [];
        if (dr === undefined) return;
        ev.preventDefault();
        const r = Math.floor(s / n) + dr, k = (s % n) + dk;
        if (r >= 0 && k >= 0 && r < n && k < n) knoppies[r * n + k].focus();
      });
      return b;
    });
    const konvooi = el("div", { class: "konvooi", "aria-hidden": "true" }, ikoon("skip"), ikoon("skip"), ikoon("skip"));
    bord.replaceChildren(...knoppies, konvooi);
    wyse(false);
    sê.textContent = W.hoe;
    verf();
  }
  return { inhoud: [veld, vel], begin: () => { klank.vooraf(); bou(0); }, stop: vergeet };
}
