// Klanke: net regte opnames, uit Ons Helde se klankbank (sien README.md). Geen klanke wat die rekenaar self maak nie.
import { lees, stoor } from "./gedeel.js";

const bande = new Map();
let ac = null;
export const klankAan = () => lees("klank") !== "af";
export function stelKlank(aan) { stoor("klank", aan ? "aan" : "af"); }

function konteks() {
  if (!klankAan()) return null;
  if (!ac) {
    if (navigator.audioSession) navigator.audioSession.type = "playback"; // anders is ’n iPhone op stil stom
    ac = new AudioContext();
  }
  if (ac.state !== "running") ac.resume().catch(() => {});
  return ac;
}
function haal(naam) {
  if (!bande.has(naam)) {
    bande.set(naam, fetch(`klank/${naam}.mp3`).then((r) => r.arrayBuffer()).then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)));
    bande.get(naam).catch(() => bande.delete(naam));
  }
  return bande.get(naam);
}
async function speel(naam, krag = 1) {
  const begin = performance.now();
  try {
    const c = konteks();
    if (!c) return;
    const band = await haal(naam);
    if (performance.now() - begin > 900) return; // te laat
    const b = c.createBufferSource(), g = c.createGain();
    b.buffer = band;
    g.gain.value = krag;
    b.connect(g).connect(c.destination);
    b.start();
  } catch (fout) { console.warn("Klank:", fout); }
}
let beurt = 0;
export const plas = () => speel(`plas${(beurt = 1 - beurt) + 1}`, 0.7);
export const kraak = () => speel("kraak1", 0.9);
export const brander = () => speel("brander1", 0.8);
export const vooraf = () => ["plas1", "plas2", "kraak1", "brander1"].forEach((n) => haal(n).catch(() => {}));
