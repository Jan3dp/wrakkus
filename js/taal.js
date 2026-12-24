// Die taal van die werf. ’n Nuwe taal: sit taal/<kode>.json by en sy kode in inhoud/tale.json. Niks anders nie.
// ’n QR-kode kan die taal vra: ?taal=xh. Anders geld wat laas gekies is, dan die foon se eie taal, dan Engels.
import { laai, lees, stoor } from "./gedeel.js";

export const kodes = await laai("inhoud/tale.json");
export const name = {};
const teks = {};
await Promise.all(kodes.map(async (k) => { teks[k] = await laai(`taal/${k}.json`); name[k] = teks[k]._naam; }));

const gevra = new URLSearchParams(location.search).get("taal");
const toestel = (navigator.languages ?? [navigator.language]).map((t) => t.slice(0, 2).toLowerCase()).find((t) => kodes.includes(t));
export let taal = [gevra, lees("taal"), toestel].find((t) => kodes.includes(t)) ?? "en";
export function kiesTaal(t) { taal = t; stoor("taal", t); }
export const T = () => teks[taal];

/** Vul {n} en so meer in. */
export const vul = (s, w = {}) => s.replace(/\{(\w+)\}/g, (_, k) => w[k]);
