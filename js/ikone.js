// Prentjies in plaas van woorde. Elke ikoonknoppie kry sy woord as aria-label en title, sodat ’n skermleser dit ook ken.
import { el } from "./gedeel.js";

const vol = (d) => `<path d="${d}" fill="currentColor"/>`;
const lyn = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const LUID = "M4.700 9h2.600l4.500-3.900c.700-.600 1.700-.100 1.700.800v12.200c0 .900-1 1.400-1.700.800L7.300 15H4.700C3.800 15 3 14.200 3 13.300v-2.600C3 9.800 3.800 9 4.700 9z";
const PRENTE = {
  speel: vol("M7 4.500v15l13-7.500z"),
  weer: lyn("M19.500 12a7.500 7.500 0 1 1-2.400-5.500M19.800 3v4.600h-4.600"),
  storie: lyn("M12 6.500Q8.500 4 3.500 4.800V18.500Q8.500 17.700 12 20.200Q15.500 17.700 20.500 18.500V4.800Q15.500 4 12 6.500V20", 2.2),
  hulp: lyn("M9 17.500h6M10 20.800h4M8.800 14.800Q5.500 12.500 5.500 9a6.500 6.500 0 0 1 13 0Q18.500 12.500 15.200 14.800z", 2.2),
  vraag: lyn("M8 8.500a4 4 0 1 1 6 3.500Q12 13.200 12 15.200") + '<circle cx="12" cy="19.500" r="1.700" fill="currentColor"/>',
  vuur: vol("M12.500 1.800Q13.500 6 17 9.200Q19.800 12 19.800 15a7.800 7.800 0 0 1-15.600 0Q4.200 10.800 8 8Q8 11 9.700 11.800Q9.300 6 12.500 1.800Z"),
  trek: lyn("M3 12h15.500M12.500 5.500 19 12l-6.500 6.500", 3.2),
  los: vol("M6.500 4.500h4v15h-4zM13.500 4.500h4v15h-4z"),
  stoom: lyn("M5 20.500h14M7 16.500Q4.500 13.500 7 10.500T7 4M12 16.500Q9.500 13.500 12 10.500T12 4M17 16.500Q14.500 13.500 17 10.500T17 4", 2.4),
  loop: lyn("M12 3.500v17M7.500 8 12 3.500 16.500 8M7.500 16l4.500 4.500 4.500-4.500", 2.4),
  hart: vol("M12 20.800Q3 14.500 3 8.700A4.700 4.700 0 0 1 12 6.700A4.700 4.700 0 0 1 21 8.700Q21 14.500 12 20.800Z"),
  koeël: '<circle cx="12" cy="12.500" r="8" fill="currentColor"/>',
  mis: '<circle cx="12" cy="12" r="7" fill="#fff" stroke="#35566a" stroke-width="2.500"/>',
  myn: '<circle cx="12" cy="12" r="6.800" fill="currentColor"/>' + lyn("M12 2v20M2 12h20M5 5l14 14M19 5 5 19", 2.2) + '<circle cx="9.800" cy="9.800" r="1.700" fill="#fff"/>',
  vlag: lyn("M6.500 21.500V3.500", 2.4) + vol("M7.500 3.500 20 8 7.500 12.500z") + lyn("M3 21.500h7.500", 2.4),
  klank: vol(LUID) + lyn("M16.300 9.200a4 4 0 0 1 0 5.600M18.900 6.400a8 8 0 0 1 0 11.200", 2.1),
  stil: vol(LUID) + '<path class="streep" d="M16.700 9.300l5.200 5.400M21.900 9.300l-5.200 5.400" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/>',
  ver: lyn("M13.500 4.500h6v6M19 5l-8.500 8.500M10 6H6.500A1.500 1.500 0 0 0 5 7.500v10A1.500 1.500 0 0 0 6.500 19h10a1.500 1.500 0 0 0 1.500-1.500V14", 2.200),
  draai: lyn("M4.500 12a7.500 7.500 0 0 1 13-5M18.500 2.800v5h-5M19.500 12a7.500 7.500 0 0 1-13 5M5.500 21.200v-5h5", 2.600),
  ster: vol("M12 2.500l2.900 6.300 6.900.800-5.100 4.700 1.400 6.800L12 17.700l-6.100 3.400 1.400-6.800L2.200 9.600l6.900-.800z"),
  leester: lyn("M12 3.500l2.600 5.600 6.100.700-4.500 4.200 1.200 6L12 17l-5.400 3 1.200-6L3.300 9.800l6.100-.700z", 1.500),
  mens: vol("M12 3.200a3.900 3.900 0 1 1 0 7.800a3.900 3.900 0 0 1 0-7.800zM4.500 21q0-8.500 7.500-8.500T19.500 21z"),
  rak: vol("M3.500 4.500h4v13h-4zM8.500 2.500h3.600v15H8.500zM13.300 6l3.500-1.100 4 12.300-3.500 1.100z") + lyn("M2 20.800h20", 2.600),
  links: lyn("M15 5l-7 7 7 7", 3),
  medalje: '<circle cx="12" cy="14.500" r="7" fill="currentColor"/>' + vol("M6 1.500h4.500l3 6.500H9.500zM18 1.500h-4.500L11 7l3 1.500z"),
  tenk: vol("M9.500 2h5v2.200h-1.300V6Q17 6.600 17 10v9.500a2.500 2.500 0 0 1-2.500 2.500h-5A2.500 2.500 0 0 1 7 19.500V10q0-3.400 3.800-4V4.200H9.500z"),
  op: vol("M12 2.500 20.500 12H15.500v9.500h-7V12H3.500z"),
  skip: vol("M2.500 13.500h19L18.500 20h-13zM11 3v9H4.800zM13 5.500l5.500 6.500H13z"),
};

export function ikoon(naam) {
  const s = el("span", { class: "ikoon", "aria-hidden": "true" });
  s.innerHTML = `<svg viewBox="0 0 24 24">${PRENTE[naam]}</svg>`;
  return s;
}
/** ’n Knoppie met net ’n prentjie. naam: wat dit doen, vir ’n skermleser en as die muis daaroor hang. */
export const ikoonknop = (prent, naam, klas = "groot") => el("button", { class: `${klas} ikoonknop`, type: "button", "aria-label": naam, title: naam }, ikoon(prent));
export function stelIkoon(knop, prent, naam) {
  knop.replaceChildren(ikoon(prent));
  knop.setAttribute("aria-label", naam);
  knop.title = naam;
}
/** Een, twee of drie sterre wys hoe moeilik ’n vlak is, oral dieselfde. Die woorde bly vir ’n skermleser. */
export function vlakpil(i, naam) {
  return el("button", { class: "pil", type: "button", "aria-label": naam, title: naam }, ...[0, 1, 2].map((k) => ikoon(k <= i ? "ster" : "leester")));
}
