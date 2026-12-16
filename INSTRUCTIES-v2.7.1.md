# Moestuinvriendje 2.7.1 – Bronnen & betrouwbaarheid

## Eerst: wat dit pakket wel en niet is
* Ik had deze versie **niet eerder gebouwd**: in dit gesprek leverde ik tot en met 2.7. Ik kan jouw repository ook niet openen, dus ik weet niet wat er in jouw `INSTRUCTIES-v2.7.1.md` of `js/sources.js` staat.
* Dit is **mijn eigen uitwerking** van wat je beschreef. Staat er in jouw repository al een `js/sources.js`, **maak daar dan eerst een kopie van**: mijn bestand heeft dezelfde naam en vervangt het.
* Elke bron hieronder heb ik **vandaag (16 december 2026) opgezocht**. Wat ik niet kon vinden of lezen, staat er niet in en toont de app als “nog geen bron vastgelegd”.

## Wat is nieuw
* **`js/sources.js`**: per gewas de herkomst van kiem-, zaai-, uitplant-, oogst-, afstands- en vorstadviezen, met bron, link, soort bron en niveau.
* **Onderlaag “Waarom krijg ik dit advies?”** met de onderbouwing van één gewas: zes onderdelen (Kiemen, Zaaien, Uitplanten, Oogst, Afstand, Vorst), ieder met niveau, bronnen naast elkaar, en wat **de app zelf gebruikt** (met een markering als dat buiten de bronnen valt).
* **Overzicht “Bronnen & betrouwbaarheid”** (Profiel, direct onder “Versie & verversen”): uitleg van de drie niveaus, alle 101 bronnen, en per gewas zes stipjes (één per onderdeel).
* **Tegenspraak**: lopen bronnen echt uiteen (bijvoorbeeld de kiemtemperatuur van tomaat: minimaal 10 °C bij UC en CSU, 16 °C bij Caribou Seed), dan staat dat erbij en staan ze naast elkaar. Kleine verschillen door afronden tellen niet.
* **Bron via een andere site**: staat erbij (“Overgenomen via …”).
* In **vijf talen** (NL, EN, DE, FR, ES); maandnamen en getallen volgen de taal.

## De drie niveaus (en een afwijking van jouw lijst)
| Niveau | Betekenis | Welke bronnen |
|---|---|---|
| Groen | onafhankelijke instantie of universiteit met een openbare methode | KNMI, RHS, University of California (UC ANR), Colorado State University Extension (via GrowersGuide.ca), datum.nl (KNMI-data) |
| Oranje | praktijkbron | moestuingidsen, tuincentra, zaadleveranciers, zaaikalenders |
| Rood | geen bron vastgelegd: vuistregel of ontwerpkeuze van de app | |

* **Alberta Agriculture heb ik niet gebruikt.** Ik vond twee publicaties (“Soil temperature for germination”, 1980, gearchiveerd, en “Commercial Vegetable Production on the Prairies”), maar kon er geen waarden uit lezen. Voor kiemtemperatuur staan er nu twee universitaire tabellen (UC ANR en CSU) voor in de plaats.
* **Een onderdeel is groen** zodra minstens één groene bron er cijfers voor geeft. Een groene bron die iets alleen *in algemene zin* ondersteunt (de RHS-pagina’s: “tomaten zijn vorstgevoelig”, “binnen zaaien kan”) telt als **oranje**.
* In de app staan **geen emoji** 🟢🟠🔴 maar gekleurde stippen met woorden erbij (emoji tonen per toestel anders, en kleur alleen is niet toegankelijk).

## Wat erin zit (19 gewassen, 334 bronregels)
Tomaat, paprika, aubergine, courgette, pompoen, komkommer, sla, spinazie, radijs, wortel, rode biet, snijbiet, erwt, sperzieboon, prei, boerenkool, broccoli, knoflook, ui.

| Onderdeel | Groen | Oranje | Rood |
|---|---|---|---|
| Kiemen | 19 | 0 | 0 |
| Zaaien | 0 | 19 | 0 |
| Uitplanten | 0 | 11 | 8 (spinazie, radijs, wortel, biet, snijbiet, erwt, broccoli, knoflook: deze worden meestal direct gezaaid/gepoot, of ik vond geen bron) |
| Oogst | 0 | 19 | 0 |
| Afstand | 0 | 19 | 0 |
| Vorst | 7 | 8 | 4 (sla, erwt, prei, broccoli) |

Samen: 26 onderdelen groen, 76 oranje, 12 rood (van 114). **Kiemen is het sterkst onderbouwd; de rest rust grotendeels op praktijkbronnen.** Gewassen die niet in de lijst staan (bijvoorbeeld suikermais): de app toont eerlijk “nog geen bron vastgelegd (vuistregel van de app)”.

## Hoe open je het
1. **Profiel**: de app zoekt zelf de kaart “Versie & verversen” en zet daaronder de knop **Bronnen & betrouwbaarheid**. *Niet getest in de echte app.*
2. **Gewaspagina**: de app zet onder de titel een knop **Waarom dit advies?** (zoekt `.crop-page .hero-main`). *Niet getest in de echte app.*
3. **Eigen knop of link**: `data-why="tomaat"` (of een gewas-id zoals `sla-boter`). Optioneel `data-topic="kiemen"` (kiemen, zaaien, uitplanten, oogst, afstand, vorst).
4. **Vanuit code**: `MV.sources.open('tomaat')` en `MV.sources.openAll()`.

## Bijwerken
1. **Maak eerst een kopie van een eventuele bestaande `js/sources.js`.**
2. Pak de zip uit en upload de inhoud in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
3. App: **Profiel → Versie & verversen → Volledig verversen**. Het versienummer is dan **2.7.1**.
4. Appwrite: niets te doen. Geen SQL nodig.

**`index.html` en `sw.js` zijn vervangen** (opnieuw opgebouwd uit mijn 2.7-lijst: alle 51 scripts + `sources.js` als laatste, cache `moestuin-v10` → `moestuin-v11`). Heb je zelf iets in die twee bestanden aangepast, neem dat dan over. `version.js` en `history.js` zijn bijgewerkt naar 2.7.1.

## Wat blijft ongewijzigd
Alle bestaande scripts, stijlen, plantendata, planningslogica en menu’s. Zonder `sources.js` werkt de app precies als 2.7.0.

## Getest en niet getest
**Getest** (81 controles, nagebootste app):
* **De cijfers tegen de brontabellen**: de UC-tabel (°F → °C, minimum/optimum/maximum) en de CSU-tabel (minimum, snelst, maximum, dagen, diepte) voor alle gewassen die erin staan. Pompoen en knoflook staan niet in de CSU-tabel en hebben dus geen CSU-regel.
* Gegevensintegriteit: alle 101 bronnen met naam, organisatie, soort, https-link en niveau; geen ongebruikte of ontbrekende bronnen; geldige maanden en bereiken.
* Niveaus (ook dat een algemene RHS-ondersteuning niet groen telt), tegenspraak en de vergelijking met wat de app gebruikt.
* Weergave: overzicht, gewas-pop-up, `data-why`/`data-topic`, gewas zonder bron, onbekend gewas, geen `undefined`/`NaN`/onvertaalde sleutels in 5 talen × 19 gewassen, geen overloop op 320–1200 px in licht en nacht, links openen in een nieuw tabblad met `noopener noreferrer`, geen dubbele knoppen, `index.html`/`sw.js`/versies.

**Niet getest en wat je moet weten:**
* **De echte app.** De knoppen hangen aan bestaande onderdelen (`[data-ext=ver]`, `.crop-page .hero-main`); de vergelijking met de app leest de velden `germ_days`, `sow_indoor`, `sow_outdoor`, `transplant`, `harvest`, `harvest_days` van een gewas. Heten die in jouw app anders, dan toont de pop-up “De app gebruikt” niet en gaat er niets stuk.
* **De inhoud is niet door een vakexpert beoordeeld.** De cijfers van de praktijkbronnen heb ik uit de zoekresultaten gelezen; die tonen soms maar een deel van de pagina, dus ik kan me bij een enkel cijfer hebben vergist. De groene tabellen zijn geautomatiseerd gecontroleerd; de oranje niet.
* **De oogstvergelijking** zet dagen naast dagen. Telt de app vanaf uitplanten en een bron vanaf zaaien (of andersom), dan kan een afwijkingsmelding onterecht zijn. Dat zie je bijvoorbeeld bij hete peper (app 110 dagen, bronnen 140–200).
* **De bronnen kunnen veranderen of verdwijnen.** De controledatum (16 december 2026) staat in de app.
