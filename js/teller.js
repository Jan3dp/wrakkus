// Tel anoniem hoeveel keer die blaaie en speletjies oopgaan. Geen koekies nie, en niks wat sê wie dit is nie.
// Alles oor die tellerdiens staan net hier. Ruil van diens: verander DIENS en KODE. ’n Nuwe diens kry ’n funksie in DIENSTE,
// en sy adres in die Content-Security-Policy bo-aan elke bladsy wat hierdie lêer laai.
// Is KODE leeg, of is daar geen internet nie, gebeur hier niks. Geen ander lêer het hierdie een nodig nie, so dit kan nooit ’n storie breek nie.
const DIENS = "goatcounter";
const KODE = "verhale"; // die deel voor .goatcounter.com

/** Elke diens kry { pad, titel, spel, van }. spel: dit is ’n gebeurtenis, nie ’n blad nie. van: die ander webwerf waarvandaan iemand kom. */
const DIENSTE = {
  goatcounter({ pad, titel, spel, van }) { // https://www.goatcounter.com/help/pixel
    const v = new URLSearchParams({ p: pad, t: titel, s: screen.width, rnd: Math.random().toString(36).slice(2, 8) });
    if (spel) v.set("e", "true");
    if (van) v.set("r", van);
    const prent = new Image();
    prent.referrerPolicy = "no-referrer";
    prent.src = `https://${KODE}.goatcounter.com/count?${v}`;
  },
};

const WERF = location.pathname.split("/")[1]; // verhale-om-te-ontdek of wrakkus
const MERKE = { "verhale-om-te-ontdek": "verhale-ontdek:tel", wrakkus: "skeepswrakke:tel" }; // elke werf hou by sy eie voorvoegsel

/** Maak die werf een keer met ?tel=nee oop, dan tel hierdie toestel op albei werwe nie meer nie. ?tel=ja sit dit weer aan. */
function telHierdieToestel() {
  try {
    const keuse = new URLSearchParams(location.search).get("tel");
    if (keuse === "nee" || keuse === "ja") {
      for (const m of Object.values(MERKE)) if (keuse === "nee") localStorage.setItem(m, "nee"); else localStorage.removeItem(m);
      alert(keuse === "nee" ? "Reg so. Hierdie toestel word nie meer getel nie." : "Reg so. Hierdie toestel word weer getel.");
    }
    return !Object.values(MERKE).some((m) => localStorage.getItem(m) === "nee");
  } catch {
    return true; // berging is geblokkeer
  }
}

const mag = telHierdieToestel() && KODE && MERKE[WERF] && location.hostname === "jan3dp.github.io" && !navigator.webdriver;

if (mag) {
  document.documentElement.dataset.tel = "aan"; // wys die sin vir ouers

  const gestuur = new Set();
  let van = "";
  try { if (new URL(document.referrer).host !== location.host) van = document.referrer; } catch { /* niemand het hulle gestuur nie */ }
  const stuur = (pad, titel, spel = false) => {
    if (!navigator.onLine) return;
    try { DIENSTE[DIENS]({ pad, titel, spel, van }); } catch (fout) { console.warn("Die teller werk nie nou nie:", fout); }
    van = "";
  };
  /** ’n Gebeurtenis tel een keer per besoek aan ’n blad, al speel die kind tien keer. */
  const gebeur = (pad, titel) => {
    if (gestuur.has(pad)) return;
    gestuur.add(pad);
    stuur(pad, titel, true);
  };

  // Blaaie. Wrakkus se blaaie is #osprey en so aan; ’n museumkode (#kas-…) tel net as die duikersboek.
  const blad = () => {
    const deel = location.pathname.split("/").slice(2).filter((d) => d && d !== "index.html");
    const h = location.hash.slice(1);
    if (WERF === "wrakkus" && /^[a-z0-9-]+$/.test(h)) deel.push(h.startsWith("kas-") ? "duikersboek" : h);
    stuur(`/${[WERF, ...deel].join("/")}`, [WERF === "wrakkus" ? "Wrakkus" : "Ons Helde", deel.at(-1) ?? "tuisblad"].join(": "));
  };
  blad();
  if (WERF === "wrakkus") addEventListener("hashchange", () => { gestuur.clear(); blad(); });

  // Speletjies: js/volspel.js se Begin-knoppie, en die "spelklaar" wat elke speletjie aan die einde roep.
  const spelnaam = (e) => {
    const kop = e.closest(".spelkaart")?.querySelector(".kaartkop");
    if (!kop) return null;
    if (WERF === "wrakkus") return kop.id.replace(/kop$/, "") || "soek"; // dieselfde naam in elke taal
    return kop.textContent.normalize("NFD").toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  };
  const spel = (wat, e) => {
    const naam = e instanceof Element && spelnaam(e);
    if (naam) gebeur(`${WERF}-speletjie-${wat}-${naam}`, `Speletjie ${wat}: ${naam}`);
  };
  document.addEventListener("click", (ev) => { const b = ev.target.closest?.(".beginspel"); if (b) spel("begin", b); });
  document.addEventListener("spelklaar", (ev) => spel("klaar", ev.target));
  document.addEventListener("verhaalklaar", () => { // js/verhaal.js
    const id = document.body.dataset.verhaal;
    gebeur(`${WERF}-verhaal-klaar-${id}`, `Verhaal klaar: ${id}`);
  });
}
