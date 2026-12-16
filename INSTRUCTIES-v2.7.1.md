## Moestuinvriendje 2.7.1 – bronnen & herkomst van adviezen

### Wat is nieuw
- **Nieuw bestand `js/sources.js`**: per gewas de herkomst van kiem-, zaai-, uitplant-, oogst- en afstandsadviezen, met bron, link, betrouwbaarheid en controledatum (16 december 2026).
- **Onderlaag "Waarom krijg ik dit advies?"** met de onderbouwing van één gewas.
- **Overzicht "Bronnen & betrouwbaarheid"** met alle bronnen, uitleg van de drie niveaus en een lijst met gewassen.
- **Drie niveaus:** 🟢 gevalideerde bron (KNMI, RHS, Alberta Agriculture), 🟠 praktijkbron (moestuingidsen en kalenders), 🔴 vuistregel of ontwerpregel van de app.
- **Gewassen met bronnen (19):** tomaat, paprika, aubergine, courgette, pompoen, komkommer, sla, spinazie, radijs, wortel, biet, snijbiet, erwt, sperzieboon, prei, boerenkool, broccoli, knoflook, ui. Voor alle andere gewassen toont de app eerlijk: "nog geen bron vastgelegd (🔴 vuistregel)".
- Waar bronnen elkaar tegenspreken (bijvoorbeeld de kiemtemperatuur van tomaat) staan ze naast elkaar.
- Waar een bron via een andere site is overgenomen, staat dat erbij.

### Hoe open je het?
1. **Profiel:** de app zoekt zelf de kaart "Versie & verversen" en zet daaronder de knop **Bronnen & betrouwbaarheid**. Dit is *niet* getest in de echte app (zie hieronder).
2. **Per gewas:** elke knop of link met `data-why="tomaat"` opent de onderbouwing. Bijvoorbeeld: `<button data-why="tomaat">Waarom dit advies?</button>`. Optioneel `data-topic="kiemen"` (kiemen, zaaien, uitplanten, oogst, afstand, vorst).
3. **Vanuit code:** `MV.sources.open('tomaat')` of `MV.sources.openAll()`.

### Bijwerken
- Pak de zip uit en upload de **inhoud** in GitHub (_Add file → Upload files_). `js/config.js` zit er niet in.
- **index.html en sw.js zijn aangepast** op basis van jouw 2.7-bestanden: één scriptregel erbij en in sw.js `js/sources.js` toegevoegd en de cache van `moestuin-v10` naar `moestuin-v11`.
- App: **Profiel → Versie & verversen → Volledig verversen**.
- Appwrite: niets te doen. Geen SQL nodig.

### Wat blijft ongewijzigd
Alle bestaande scripts, stijlen, plantendata, planningslogica en menu's. Zonder `sources.js` werkt de app precies als 2.7.0.

### Getest en niet getest
**Getest** (headless Chromium met een nagebootste pagina, niet de echte app): openen via `data-why` en via de knop, sluiten met kruisje, Escape en klik ernaast, scrollen van de onderlaag, doorklikken tussen overzicht en gewas, onbekend gewas, licht en nacht, breedtes 320, 390 en 1200 px zonder zijwaarts scrollen, en geen scriptfouten.

**Niet getest:**
- **De echte app.** Ik had `seed.js`, `ui.js` en de weergavebestanden niet. De knop onder "Versie & verversen" werkt alleen als die kaart bestaat met precies die titel. Zo niet, dan verschijnt de knop niet (er gaat niets stuk). De knoppen "Waarom krijg ik dit advies?" in het plan, bij Ontdek of in Kennis **zijn nog niet aangebracht**. Daarvoor heb ik die bestanden nodig.
- **Versienummer en versiegeschiedenis.** `version.js` en `history.js` waren niet bijgevoegd, dus de app toont nog **2.7.0**. Voeg daar een blok 2.7.1 toe, of laat mij dat doen als je ze uploadt.
- **Een echte iPhone of iPad.**
- **De bronteksten** zijn door mij samengevat uit zoekresultaten van 16 december 2026. Alberta en Harrington zijn alleen via andere sites gelezen. De Velt-kalender is niet ingezien en wordt daarom nergens als bron voor een getal gebruikt. Een inhoudelijke controle door een kenner is nog aan te raden.
- **Alleen Nederlands.** In Deutsch, Français, Español en English zie je de Nederlandse tekst.
- **Wageningen UR:** in deze zoekronde vond ik geen gewasspecifieke teeltdata, alleen een rapport over bodemtemperatuur. WUR staat daarom niet als bron in de app.
