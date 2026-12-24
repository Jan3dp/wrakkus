// Die reëls van die wrak-soektog, sonder enige skerm, sodat dit apart getoets kan word.
// Wrakke lê reguit, en raak nooit aan mekaar nie, ook nie skuins nie. Hulle lê elke keer op ’n nuwe plek:
// die rooster is nie ’n regte kaart nie en wys nooit waar ’n wrak werklik lê nie.
export const VLAKKE = {
  klein: { n: 5, lengtes: [3, 2], hulp: "kleur" },
  medium: { n: 6, lengtes: [3, 3, 2], hulp: "getal" },
  groot: { n: 8, lengtes: [4, 3, 3, 2, 2], hulp: "rande" },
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
  const { n, lengtes, hulp } = VLAKKE[vlak];
  return spelMet(n, hulp, plaas(n, lengtes, kans));
}
/** Die oefening: een wrak op ’n vaste plek, en die blokke wat die speler een vir een moet raak. */
export const maakOefening = () => ({ ...spelMet(4, "kleur", [{ selle: [9, 10], af: false }]), pad: [0, 5, 9, 10] });

function spelMet(n, hulp, wrakke) {
  const oop = new Set();
  const heel = (w) => w.selle.every((s) => oop.has(s));
  const by = (s) => wrakke.findIndex((w) => w.selle.includes(s));
  return {
    n, hulp, wrakke, oop, by, heel,
    beurte: 0,
    klaar: () => wrakke.every(heel),
    /** Stappe na die naaste wrak wat nog nie heeltemal gevind is nie; skuins tel ook as een stap. */
    stappe(s) {
      const oor = wrakke.filter((w) => !heel(w)).flatMap((w) => w.selle);
      return oor.length ? Math.min(...oor.map((a) => ver(n, a, s))) : null;
    },
    rand(i, kolom) {
      const s = wrakke.flatMap((w) => w.selle).filter((x) => (kolom ? x % n : Math.floor(x / n)) === i);
      return { almal: s.length, gevind: s.filter((x) => oop.has(x)).length };
    },
    /** Gee null as die blok reeds oop is, anders { wrak, heel }. Die blokke om ’n klaar wrak gaan vanself oop. */
    soek(s) {
      if (oop.has(s)) return null;
      oop.add(s);
      this.beurte += 1;
      const i = by(s);
      if (i < 0 || !heel(wrakke[i])) return { wrak: i, heel: false };
      for (let x = 0; x < n * n; x++) if (wrakke[i].selle.some((a) => ver(n, a, x) === 1)) oop.add(x);
      return { wrak: i, heel: true };
    },
  };
}
