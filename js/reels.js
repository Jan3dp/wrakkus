// Die reëls van die wrak-soektog, sonder enige skerm, sodat dit apart getoets kan word.
// Wrakke lê reguit, en raak nooit aan mekaar nie, ook nie skuins nie. Hulle lê elke keer op ’n nuwe plek:
// die rooster is nie ’n regte kaart nie en wys nooit waar ’n wrak werklik lê nie.
// Tussen die wrakke lê seemyne, en niks wys waar nie. Oop water kos niks, ’n myn kos ’n lewe. Net die eerste blok is altyd veilig.
// Sien sim3.mjs: wie net alles tik, wen omtrent 3 uit 10 keer op die maklike vlak en byna nooit op die ander nie.
export const VLAKKE = {
  klein: { n: 6, lengtes: [4, 3, 2], myne: 8, lewens: 4 },
  medium: { n: 8, lengtes: [5, 4, 3, 3, 2], myne: 11, lewens: 4 },
  groot: { n: 10, lengtes: [5, 4, 3, 3, 2], myne: 13, lewens: 5 },
};

export function skommel(ry, kans = Math.random) {
  const r = [...ry];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(kans() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
const ver = (n, a, b) => Math.max(Math.abs(Math.floor(a / n) - Math.floor(b / n)), Math.abs((a % n) - (b % n)));

/** Gee [{ selle: [...], af: bool }] in dieselfde volgorde as lengtes. */
export function plaas(n, lengtes, kans = Math.random) {
  for (;;) {
    const uit = [];
    for (const l of lengtes) {
      const kan = [];
      for (const af of [false, true]) for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
        if ((af ? r : k) + l > n) continue;
        const selle = Array.from({ length: l }, (_, i) => (af ? (r + i) * n + k : r * n + k + i));
        if (uit.every((w) => w.selle.every((a) => selle.every((b) => ver(n, a, b) > 1)))) kan.push({ selle, af });
      }
      if (!kan.length) break;
      uit.push(kan[Math.floor(kans() * kan.length)]);
    }
    if (uit.length === lengtes.length) return uit;
  }
}

export function maakSpel(vlak, kans = Math.random) {
  const { n, lengtes, lewens, myne } = VLAKKE[vlak];
  return spelMet(n, plaas(n, lengtes, kans), lewens, myne, null, kans);
}
/** Die oefening: een wrak en een myn, elk op ’n vaste plek, en die blokke wat die speler een vir een moet raak. */
export const maakOefening = () => ({ ...spelMet(4, [{ selle: [9, 10], af: false }], 3, 1, new Set([3])), pad: [4, 3, 9, 10] });

function spelMet(n, wrakke, lewens, aantal, vas = null, kans = Math.random) {
  const oop = new Set(), geraak = new Set();
  let myne = vas;
  const heel = (w) => w.selle.every((s) => oop.has(s));
  const by = (s) => wrakke.findIndex((w) => w.selle.includes(s));
  const alle = Array.from({ length: n * n }, (_, i) => i);
  return {
    n, wrakke, oop, geraak, by, heel, lewens,
    beurte: 0,
    isMyn: (s) => Boolean(myne?.has(s)),
    klaar: () => wrakke.every(heel),
    verloor() { return this.lewens < 1; },
    /** Gee null as die blok reeds oop is, anders { wrak, heel, myn }. Die blokke om ’n klaar wrak gaan vanself oop, en ’n myn daar kos niks. */
    soek(s) {
      if (oop.has(s) || this.verloor()) return null;
      myne ??= new Set(skommel(alle.filter((x) => by(x) < 0 && x !== s), kans).slice(0, aantal));
      oop.add(s);
      this.beurte += 1;
      if (myne.has(s)) { geraak.add(s); this.lewens -= 1; return { wrak: -1, heel: false, myn: true }; }
      const i = by(s);
      if (i < 0 || !heel(wrakke[i])) return { wrak: i, heel: false, myn: false };
      for (const x of alle) if (wrakke[i].selle.some((a) => ver(n, a, x) === 1)) oop.add(x);
      return { wrak: i, heel: true, myn: false };
    },
  };
}
