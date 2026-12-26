// Die paneel aan die einde van ’n vlak: ’n prent, een sin om te onthou, die bron, en wat volgende.
// ’n Mens kan ook verloor. Dan wys dieselfde paneel hoekom, met “Probeer weer” eerste, en daar is geen kenteken nie.
import { el } from "./gedeel.js";
import { ikoon, ikoonknop } from "./ikone.js";
import { vul } from "./taal.js";

/** W: die speletjie se woorde. verder() en weer() begin ’n vlak; laaste: daar is nie nog ’n vlak nie. verloor: die vlak is verloor. */
export function slot({ veld, vel, W, teks: [kop, teks], prent, bron, laaste, verloor = false, verder, weer }) {
  const w = ikoonknop("weer", verloor ? W.probeer : W.again, laaste || verloor ? "groot" : "groot lig");
  w.addEventListener("click", weer);
  const v = laaste || verloor ? ikoonknop("storie", W.back, "groot lig") : ikoonknop("speel", W.meer);
  v.addEventListener("click", () => { if (laaste || verloor) veld.closest("dialog").querySelector(".maaktoe").click(); else verder(); });
  const knoppe = laaste || verloor ? [w, v] : [v, w];
  vel.replaceChildren(prent, el("div", { class: "velteks" }, el("h2", { id: "slotkop", text: kop }), el("p", { text: teks }), bron, el("div", { class: "knopry" }, ...knoppe)));
  veld.inert = true;
  vel.classList.toggle("verloor", verloor);
  vel.hidden = false;
  vel.scrollTop = 0;
  if (!verloor) gewen(veld);
  knoppe[0].focus({ preventScroll: true });
}
/** Stoor die ster en kenteken dadelik as ’n vlak gewen is, voor die paneel wys. Anders raak dit weg as iemand intussen ’n ander vlak kies. */
export const gewen = (e) => e.dispatchEvent(new Event("spelklaar", { bubbles: true }));
export const maakVel = () => el("div", { class: "vel spelklaar", role: "dialog", "aria-modal": "true", "aria-labelledby": "slotkop", hidden: true });
/** Hoeveel kanse nog oor is, bo-oor die toneel: ’n prentjie en ’n getal. teks: met {n} daarin, vir ’n skermleser. */
export function kanse(teks, prent = "hart") {
  const getal = el("b", { "aria-hidden": "true" }), sr = el("span", { class: "sr" }), e = el("p", { class: "kanse" }, ikoon(prent), getal, sr);
  return { e, wys: (n) => { getal.textContent = n; sr.textContent = vul(teks, { n }); e.classList.toggle("min", n < 3); } };
}
