# Wreck Coast / Wrakkus (proef 0.17)

’n Proefwebwerf oor skeepswrakke om Kaap St Francis, in Afrikaans en Engels. Dit is **nie** ’n amptelike museumwebwerf nie. Die feite moet nog deur kenners nagegaan word.

Gewone statiese werf: geen bediener, rekening of analitika nie. Kyk plaaslik met `python -m http.server 8000` in hierdie vouer, en maak `http://localhost:8000/` oop.

## Aanlyn sit

Die lêers in hierdie vouer is die webwerf self. Maak ’n repo met die naam `wrakkus`, stoot dit, en kies by Settings > Pages die tak `main` en die vouer `/ (root)`. Verander die repo se naam? Verander dan ook `id` in `manifest.webmanifest`.

## Tale

- Elke taal is een lêer: `taal/<kode>.json`. ’n Nuwe taal: kopieer `taal/en.json`, vertaal dit, sit die kode in `inhoud/tale.json` en die lêer in `LÊERS` in `sw.js`.
- `_nota` is die boodskap dat ’n vertaling nog nagegaan moet word. Maak dit leeg (`""`) as ’n moedertaalspreker klaar gekyk het.

## QR-kodes

- Een wrak: `…/wrakkus/#osprey`. Met ’n taal: `…/wrakkus/?taal=af#osprey`. Los die taal liewer uit, dan kies die foon self.
- Op die boekrak staan ses: `sacramento`, `zeepaard`, `osprey`, `bosphorus`, `storm-1902`, `helmspey`. Die ander skepe staan as klein prentblokkies onder die rak.
- Die wrakke: `sacramento`, `zeepaard`, `osprey`, `bosphorus`, `storm-1902`, `lady-head`, `helmspey`, `cape-recife`, `lyngenfjord`, `eliza-alice`, `suffolk`.

## Waar is wat

- `inhoud/wrakke.json`: die wrakke, die bronne by elke feit en die dinge op die duik. Die woorde self is in `taal/`; elke lys daar het dieselfde volgorde.
- ’n Lang storie bestaan uit stukke. Elke stuk se woorde (`kop`, `teks`, en `weet` vir ’n leerblokkie) is by `storie` in `taal/`, en sy `prent`, `vondse` en `bronne` by `storie` in `inhoud/wrakke.json`, in dieselfde volgorde.
- `groep` in `inhoud/wrakke.json` is `museum` (die museum wys iets van die skip) of `kus`. Watter stories op die boekrak staan, en in watter volgorde, is die lys `rak` bo-aan. Om ’n skip terug te sit, voeg sy id by `rak` en gee sy band ’n kleur by `.b-<id>` in `css/styl.css`. `uitgelig` is die feite wat onder Onthou dit staan (tel van 0 af); die res staan agter Lees meer.
- `inhoud/duikboek.json`: die duikersboek (`#duikersboek`). `wys` sit die duikersboek aan of af. `kaste` is nou `af`: wat jy vind, kry dadelik kleur en sy ware storie. Sit dit eers op `aan` as die museum ja gesê het. `kaste` is die skakelaar vir die QR-kodes: `af` (die museum doen nie mee nie, en wat jy vind, wys dadelik in kleur), `demo` (jy kan maak of jy skandeer, met ’n nota dat dit ’n demo is) of `aan` (regte QR-kodes). Moenie `aan` kies voor die museum ja gesê het nie. Elke ding se QR-kode is `…/wrakkus/#kas-<kode>`; dit werk ook vir iemand wat nog nooit gespeel het nie. Die woorde is by `duikboek` in `taal/`.
- `beelde/goed-*.webp` is voorlopig uit ons ander prente gesny. Pakprent 39 vervang die skerf, en 41 die kandelaar, kruik, kam en lepel. Die katrol, duiker, haai, jellievis en paling het nog nie ’n pakprent nie; die laaste vier word in `js/duiker.js` geteken.
- `beelde/brander-{boeg,skoorsteen,agter}.webp` is uit ons eie prent van ’n stoomskip se wrak gesny. `brander-paal`, `brander-seester` en die ses `goed-` van die storm se duik (stoomfluit, patryspoort, kraan, doodsoog, dolfynvoet, roerbeslag) is met ons eie 3D-program gemaak. Hulle is nie foto’s van die museum se dinge nie.
- `inhoud/agtergrond.json`: die ou temaboeke, met al hul woorde en skakels. Die webwerf laai dit nie. ’n Boek sonder skepe wys “Binnekort”, en `plan` wys wat nog kom. Die speletjies het hulle eie deel by `#speletjies`. ’n Wrak het ’n `duik`, `bord`, `mis`, `kanon`, `ratte`, `myne` of `storm`, of twee daarvan. `"soek": false` hou dit uit die soektog. Met `kenteken` verdien die eerste een die kenteken.
- `js/reels.js`: die reëls van die soektog. `js/sonar.js`: die soektog op die skerm. `js/duik.js`: die duik. `js/bord.js` en `js/bordprent.js`: die porselein-legkaart. `js/kanon.js`: die skyfskiet. `js/branders.js`: die storm se duik tussen die branders (sleutel `storm`). `js/duikdele.js`: die duiker en die lugtenk, wat albei duike gebruik. `js/mis.js`: die Zeepaard deur die mis. `js/ingenieur.js`: die ratte. `js/myne.js`: die mynveër. `js/ikone.js`: die prentjies op die knoppies. `js/slot.js`: die paneel aan die einde van ’n vlak. `js/tuis.js`: die bladsye.
- `js/volspel.js`: die volskermraam, oorgeneem uit Ons Helde v11.11.
- `beelde/`: die `.webp`-prente is met ChatGPT gemaak volgens ons eie sketse en opdragte. Elkeen het ’n groot (1200) en ’n `-klein` (600) weergawe. Die kentekens gebruik dieselfde prente, in ’n koperring wat `css/styl.css` teken (`kenteken` in `js/gedeel.js`). Die `ding-*.svg` is ons eie tekeninge. `romp` in `inhoud/wrakke.json` (`hout` of `yster`) kies die wrak onder die see.
- Verander jy lêers, verhoog `WEERGAWE` in `sw.js`.

## Besoekers tel

`js/teller.js` tel anoniem, met GoatCounter en sonder koekies. Die diens en die kode staan net daar; die diens se adres staan ook in die Content-Security-Policy in `index.html`. Is `KODE` leeg, tel dit niks. Maak die werf een keer met `?tel=nee` oop om jou eie toestel uit te laat (`?tel=ja` sit dit weer aan).

## Sterre

Die beste vlak wat iemand by ’n speletjie gewen het, is sy sterre: 1, 2 of 3. Dit bly net op die foon self (`skeepswrakke:sterre:<speletjie>`).

## Vaste reëls

- ’n Wrak kom net in as minstens twee bronne dit noem, en elke feit wys sy bron. Verskil bronne, sê ons so.
- Die speelbord is nie ’n kaart nie. Moenie duikplekke of koördinate wys nie.
- Net regte opnames as klank.
- Alles wat in die blaaier gestoor word, begin met `skeepswrakke:`, want Ons Helde is op dieselfde adres.
- Geen foto’s met mense, nommerplate of ander private besonderhede in hierdie repo nie.

## Lisensies

- Fonts: Literata (vir die stories, `css/literata-LISENSIE.txt`) en Rokkitt (vir die speletjies), SIL Open Font License 1.1 (`css/rokkitt-LISENSIE.txt`).
- `plas1-2`, `kraak1`: [CC0 Public Domain Sounds](https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds), via Robj1925/free-sfx-library, CC0 1.0.
- `brander1`: [Moodist](https://github.com/remvze/moodist), volgens Moodist Pixabay Content License of CC0.
