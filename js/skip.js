// Die wrakke op die speelbord. Al die ander prente is lêers in beelde/.
const NS = "http://www.w3.org/2000/svg";
const teken = (naam, a) => { const e = document.createElementNS(NS, naam); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };

/** Van bo gesien, l blokke lank: so lê dit op die seebodem. */
export function vanBo(l, soort, af) {
  const L = l * 100, s = teken("svg", { viewBox: af ? `0 0 100 ${L}` : `0 0 ${L} 100`, "aria-hidden": "true", class: "wrakvorm" });
  const g = teken("g", af ? { transform: "translate(100 0) rotate(90)" } : {});
  g.append(teken("path", { class: "romp", d: `M12 32 Q14 24 26 22 L${L * 0.6} 18 Q${L - 26} 22 ${L - 8} 50 Q${L - 26} 78 ${L * 0.6} 82 L26 78 Q14 76 12 68 Z` }));
  for (let x = 40; x < L - 45; x += 24) g.append(teken("path", { class: "rib", d: `M${x} 25 V75` }));
  g.append(teken("path", { class: "gat", d: `M${L * 0.52} 40 l22 -8 l14 12 l-6 18 l-20 6 l-14 -12 Z` }));
  if (soort === "stoom") g.append(teken("circle", { class: "ketel", cx: L * 0.3, cy: 50, r: 17 }), teken("circle", { class: "gat", cx: L * 0.3, cy: 50, r: 8 }));
  else g.append(teken("path", { class: "mas", d: `M${L * 0.22} 50 L${L * 0.46} 88 M${L * 0.3} 78 L${L * 0.42} 64` }));
  s.append(g);
  return s;
}
