// Die duik: ’n donker seebodem en ’n lig wat die vinger, muis of sleutelbord volg. Drie dinge vertel elk ’n ware feit.
import { el } from "./gedeel.js";
import { vul } from "./taal.js";
import * as klank from "./klank.js";

/** wrak.duik: [ding, x%, y%, bronne]. tekste: een sin by elke ding. bronne(lys): ’n element met die skakels. */
export function duik({ T, wrak, tekste, bronne }) {
  const veld = el("div", { class: "duikveld" }, el("img", { src: `beelde/duik-${wrak.id}.svg`, alt: "", width: 800, height: 600, draggable: "false" }));
  const donker = el("div", { class: "donker" });
  const wat = el("div", { class: "duikwat", role: "status" }, el("p", { text: T.duikhoe }));
  const teller = el("p", { class: "teller", text: vul(T.duiktel, { a: 0 }) });
  let aantal = 0, wag = null;

  const skyn = (x, y) => { donker.style.setProperty("--x", `${x}%`); donker.style.setProperty("--y", `${y}%`); };
  const volg = (ev) => {
    const r = veld.getBoundingClientRect();
    skyn(((ev.clientX - r.left) / r.width) * 100, ((ev.clientY - r.top) / r.height) * 100);
  };
  veld.addEventListener("pointermove", volg);
  veld.addEventListener("pointerdown", volg);

  const dinge = wrak.duik.map(([naam, x, y, bron], i) => {
    const b = el("button", { class: "ding", type: "button", "aria-label": T.duikding }, el("img", { src: `beelde/ding-${naam}.svg`, alt: "", width: 100, height: 100, draggable: "false" }));
    b.style.left = `${x}%`;
    b.style.top = `${y}%`;
    b.addEventListener("focus", () => skyn(x, y));
    b.addEventListener("click", () => {
      wat.replaceChildren(el("p", { class: "vonds", text: tekste[i] }), bronne(bron));
      if (b.classList.contains("gevind")) return;
      b.classList.add("gevind");
      b.setAttribute("aria-label", tekste[i]);
      aantal += 1;
      teller.textContent = aantal === dinge.length ? T.duikklaar : vul(T.duiktel, { a: aantal });
      if (aantal === dinge.length) {
        klank.brander();
        veld.classList.add("lig");
        clearTimeout(wag);
        veld.dispatchEvent(new Event("spelklaar", { bubbles: true }));
      } else { klank.plas(); wenk(); }
    });
    return b;
  });
  /** Kry die speler ’n rukkie niks nie, begin die volgende ding sag gloei. */
  function wenk() {
    clearTimeout(wag);
    for (const b of dinge) b.classList.remove("gloei");
    wag = setTimeout(() => dinge.find((b) => !b.classList.contains("gevind"))?.classList.add("gloei"), 12000);
  }
  veld.append(donker, ...dinge);
  skyn(50, 30);
  return {
    inhoud: [el("div", { class: "speelveld" }, veld, teller, wat, el("p", { class: "klein", text: T.duiknota }))],
    begin: () => { klank.vooraf(); wenk(); },
    stop: () => clearTimeout(wag),
  };
}
