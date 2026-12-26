// Wat albei duike deel: die duiker en die lugtenk, met die hand geteken op ’n canvas (c).
export function duikdele(c) {
  const sirkel = (x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  function tenk(x, y, b, h) {
    const g = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0); g.addColorStop(0, "#c98a10"); g.addColorStop(0.35, "#ffe27a"); g.addColorStop(1, "#a96a08");
    c.fillStyle = "#39454c"; c.fillRect(x - 2.5, y - h / 2 - 6, 5, 7); c.fillRect(x - 5, y - h / 2 - 7, 10, 3);
    c.fillStyle = g; c.beginPath(); c.roundRect(x - b / 2, y - h / 2, b, h, b / 2.2); c.fill();
    c.fillStyle = "rgb(40 30 10 / .5)"; c.fillRect(x - b / 2, y - h / 6, b, 2.5);
  }
  /** Die duiker. rig: 1 kyk regs, -1 links. skop: hoe ver die bene in hul skop is. flou: hy flikker, want hy het seergekry. */
  function duikman({ x, y, rig, hoek, skop, flou }) {
    c.save(); c.translate(x, y); c.scale(rig * 0.82, 0.82); c.rotate(hoek);
    if (flou) c.globalAlpha = 0.45;
    const a = Math.sin(skop) * 7;
    c.lineCap = "round"; c.lineJoin = "round";
    for (const [v, k] of [[-a, "#16242d"], [a, "#223642"]]) { // bene en vinne
      c.strokeStyle = k; c.lineWidth = 7.5; c.beginPath(); c.moveTo(-13, 3); c.quadraticCurveTo(-24, 3 + v * 0.5, -34, 3 + v); c.stroke();
      c.fillStyle = "#f0a52c"; c.beginPath(); c.moveTo(-33, 0 + v); c.quadraticCurveTo(-45, -3 + v * 1.5, -57, -4 + v * 2); c.quadraticCurveTo(-58, 3 + v * 2, -55, 8 + v * 2); c.quadraticCurveTo(-44, 8 + v * 1.5, -33, 6 + v); c.fill();
    }
    c.save(); c.translate(-3, -9.5); c.rotate(Math.PI / 2 + 0.05); tenk(0, 0, 9.5, 27); c.restore();
    const g = c.createLinearGradient(0, -8, 0, 11); g.addColorStop(0, "#3c5a6b"); g.addColorStop(1, "#14222b");
    c.fillStyle = g; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-10, -8, 8, -7); c.quadraticCurveTo(17, -6, 18, 1); c.quadraticCurveTo(15, 10, 0, 9); c.quadraticCurveTo(-14, 9, -17, 0); c.fill();
    c.strokeStyle = "#d6532f"; c.lineWidth = 3; c.beginPath(); c.moveTo(-9, 5.500); c.quadraticCurveTo(2, 7, 13, 3); c.stroke();
    c.strokeStyle = "#1f333f"; c.lineWidth = 6.5; c.beginPath(); c.moveTo(9, 4); c.quadraticCurveTo(20, 13, 32, 7); c.stroke(); // arm met die lamp
    sirkel(33, 6.5, 3.4, "#e0a981"); c.fillStyle = "#e9edf0"; c.beginPath(); c.roundRect(33, 2.500, 10, 7.5, 2); c.fill(); sirkel(43.500, 6.200, 3.900, "#fff7c4");
    sirkel(23, -5, 9, "#1d2f3a"); c.fillStyle = "#e3ad86"; c.beginPath(); c.ellipse(26.500, -4, 5.4, 6.8, 0, 0, 7); c.fill();
    c.fillStyle = "#101a20"; c.beginPath(); c.roundRect(24.500, -10.500, 9.500, 8.500, 3); c.fill(); c.fillStyle = "#9be0ee"; c.beginPath(); c.roundRect(26.500, -9, 6.600, 5.600, 2); c.fill(); c.fillStyle = "rgb(255 255 255 / .85)"; c.fillRect(28, -8.200, 1.600, 3.500);
    c.strokeStyle = "#121b20"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(30, 1.500); c.quadraticCurveTo(21, 10, 12, -9); c.stroke(); sirkel(31, 0.800, 3, "#2b3a42");
    c.restore();
  }
  return { sirkel, tenk, duikman };
}
