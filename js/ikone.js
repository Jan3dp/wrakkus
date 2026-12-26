// Prentjies in plaas van woorde. Elke ikoonknoppie kry sy woord as aria-label en title, sodat ’n skermleser dit ook ken.
import { el } from "./gedeel.js";

const vol = (d) => `<path d="${d}" fill="currentColor"/>`;
const lyn = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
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
/** Vlakke is net 1, 2 en 3; die woord bly vir ’n skermleser. */
export const vlakpil = (i, naam) => el("button", { class: "pil", type: "button", "aria-label": naam, title: naam, text: String(i + 1) });
