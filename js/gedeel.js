// Gedeelde hulpfunksies, gebaseer op Ons Helde v11.11.
// Ons deel die adres jan3dp.github.io met Ons Helde. Alles wat hier gestoor word, begin daarom met "skeepswrakke:".
const VOOR = "skeepswrakke:";
const netNou = new Map();

export function lees(sleutel) {
  try {
    const w = localStorage.getItem(VOOR + sleutel);
    if (w !== null) return w;
  } catch { /* berging is geblokkeer */ }
  return netNou.get(sleutel) ?? null;
}
export function stoor(sleutel, waarde) {
  netNou.set(sleutel, waarde);
  try { localStorage.setItem(VOOR + sleutel, waarde); } catch { /* geld dan net vir hierdie besoek */ }
}

export function el(naam, eienskappe = {}, ...kinders) {
  const e = document.createElement(naam);
  for (const [k, v] of Object.entries(eienskappe)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kinders.filter((k) => k !== null && k !== undefined));
  return e;
}

/** ’n Geskilderde prent, groot of klein na gelang van die skerm. sizes: hoe breed dit op die blad staan. */
export const skildery = (naam, klas = null, sizes = "(max-width: 700px) 100vw, 1000px") => el("img", { src: `beelde/${naam}.webp`, srcset: `beelde/${naam}-klein.webp 600w, beelde/${naam}.webp 1200w`, sizes, alt: "", width: 1200, height: 800, class: klas, draggable: "false" });

export async function laai(pad) {
  const r = await fetch(pad);
  if (!r.ok) throw new Error(`${pad}: ${r.status}`);
  return JSON.parse((await r.text()).replace(/’n /g, "’n\u00a0"));
}
