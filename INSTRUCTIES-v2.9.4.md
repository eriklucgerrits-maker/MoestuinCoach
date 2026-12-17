# Moestuinvriendje 2.9.4 – plantvriendjes op taken, bolletje, rondlopende rij, klein plus-knopje, 49 introducties

Je antwoorden: **1a** (klein plus-knopje naast de titel), **2** bolletje met cijfer, **3** alleen taken van vandaag en verlopen, **4** één kleur. Dat is zo gebouwd.

## Wat ik wel en niet kon zien
Je schermen heb ik alleen van je screenshots. De bestanden die je meestuurde waren alleen afbeeldingen. `index.html`, `sw.js` en de geschiedenis heb ik daarom opnieuw opgebouwd uit mijn eigen 2.9.3-lijst (alle 78 bestanden, 16 eerdere versies). **Heb je daar zelf iets in aangepast, neem dat dan over.**
De app heeft geen taken-functie die ik ken, dus de bolletjes werken via **een aanname over je Home-scherm**: zie “Hoe de taken worden gevonden”.

## 1. Mijn plantvriendjes op Home
* **Gesorteerd op aandacht:** de plant met de meeste taken van vandaag of al verlopen staat vooraan. Bij gelijk aantal gaat de plant met de oudste taak voor, daarna je eigen volgorde. Dat gebeurt **één keer per bezoek aan Home**: vink je een taak af, dan springen de kaarten niet weg. Open je Home opnieuw, dan staat alles weer van meeste naar minste taken.
* **Bolletje met cijfer** rechtsboven op de kaart, alleen als er taken zijn. Kleur: **#C4704F**, de meest voorkomende potkleur in je screenshot (ik heb de pixels geteld). Het cijfer is donker (#14100D) omdat wit op die kleur maar 3,6:1 haalt en donker 5,2:1. Geen rood. Vanaf 100 taken staat er “99+”.
* **Rondlopend:** na de laatste kaart volgt de eerste, en andersom. Dat lukt door de kaarten twee keer extra te herhalen (alleen als ze niet op het scherm passen). De kopieën zijn verborgen voor schermlezers en niet bereikbaar met het toetsenbord, maar je kunt ze wel aantikken.
* **Nieuwe plant**: bij plantvriendjes is de grote kaart uit de rij verdwenen. Naast de titel staat nu een **klein knopje**: een dunne omlijning in potkleur met een miniatuurpotje en een plus. Het tikgebied is ± 46 px, het knopje zelf 30 px. **Heb je nog geen planten**, dan blijft de grote knop staan.

## 2. Mijn tuin
Elke plantkaart met taken krijgt hetzelfde bolletje rechtsboven. Mijn tuin wordt **niet** gesorteerd (alleen Home), en de knop “+ Nieuwe plant” rechtsboven blijft zoals hij was.

## Hoe de taken worden gevonden (en wanneer het niet werkt)
Ik lees de regels uit de lijst **Vandaag te doen** op Home: een regel telt als er het **plant-id** in zit (in een data-attribuut of in een link `#/plant/…`) en er een datum staat zoals `(18 dec)` of de woorden *te laat* / *vandaag*. Taken van morgen of later tellen niet mee. Op andere pagina’s (Mijn tuin) wordt dezelfde lijst opgebouwd uit de weergave van Home.
**Zit het plant-id niet in de taakregel, dan zie je geen bolletjes en geen sortering** (de rest werkt wel). Daarvoor staat in **Testlab** een kaart **Taakbolletjes** met een diagnoseregel en een knop **Kopieer diagnose**. Een voorbeeld: *bron: home-html · planten: 8 · taakregels gevonden: 9 · gekoppeld aan een plant: 9 · planten met taken vandaag of verlopen: 4.* Zie je daar `taakregels gevonden: 0`, kopieer die regel en stuur hem mee; dan koppel ik het goed.

## 3. Kennis aanvullen: 49 introducties (RHS)
Je rapport meldde: alle 98 velden missen, en dat is steeds **Introductie** (NL en EN) voor 49 gewassen. Voor alle 49 heb ik een tekst geschreven, op basis van de **RHS-pagina** van dat gewas. Cijfers staan er alleen in als ze op die pagina staan.
* Het aanvullen gebeurt **alleen als het veld leeg is**; een bestaande tekst blijft altijd staan, en er wordt **niets naar je database geschreven** (in het geheugen van de app, bij elk laden). De Kennis-kaart telt ze mee.
* **Alle 49 teksten staan in `docs/introducties.csv`** (kolommen `id; intro_nl; intro_en; bron`), zodat je ze kunt nalezen of via **Importeren** in Beheer → Groenten kunt vastleggen. *Dat importformaat heb ik niet getest; probeer het eerst met één gewas.*
* **Bronnen:** elke introductie heeft in de CSV de RHS-pagina waarop ze is gebaseerd. Gewassen die je rapport “geen bron” noemde (bloemkool, knolvenkel, koolrabi, meloen, rucola, veldsla, de kruiden, witte kool, aardbei) hebben nu dus wél een tekst, maar ze staan nog niet bij *Bronnen & betrouwbaarheid*; die lijst is alleen voor de cijfers (kiem, zaai, oogst).
* **Vorstgevoelige** gewassen (tomaat, aubergine, courgette, komkommer, paprika, peper, meloen, pompoen, basilicum, sperzieboon) noemen dat.
* **Wat ik niet heb gedaan:** de teksten zijn door mij geschreven (niet door een vakexpert beoordeeld) en de RHS-pagina’s heb ik vooral via zoekresultaten gelezen. Tijd- en maatsaanduidingen (bijv. “bloemkool”: geen knak in de groei; “koolrabi”: zes weken als babygroente; “peterselie”: vier weken of langer om te kiemen) controleert de test wel tegen letterlijke bronzinnen (`tools/fixtures_rhs.json`), maar lees ze zelf even door.
* **Tip en oogsttip** blijven door de Kennis-kaart (2.9.3) worden aangevuld voor gewassen waarvoor cijfers in de bronnen staan. Je rapport meldde alleen Introductie als ontbrekend; dat is nu aangevuld.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.9.4**.
3. Appwrite: niets te doen.
Nieuw: `js/i18n14.js`, `js/intros.js`, `css/ext11.css`. **Vervangen:** `js/homeadd.js` (de versie van 2.9.3 deed alleen de grote knop vooraan). Bijgewerkt: `index.html`, `sw.js` (cache `moestuin-v18`), `js/version.js`, `js/history.js`. Zonder de bestanden van 2.9.3/2.9.4 werkt de app als 2.9.2.

## Controleer dit zelf (ik kon het niet)
1. **Home:** staat de plant met de meeste taken vooraan, met een bolletje met het juiste aantal? Staat het knopje naast *Mijn plantvriendjes* en is de grote kaart uit de rij?
2. **Scroll door de rij**: kom je na de laatste kaart bij de eerste, en op de kopieën ook bij dezelfde planten?
3. **Afvinken** op Home: springt er niets? **Pagina opnieuw openen:** staat alles weer op volgorde?
4. **Mijn tuin:** staan dezelfde bolletjes op de kaarten, in dezelfde kleur?
5. **Geen bolletjes?** Open Testlab → *Taakbolletjes* en stuur de diagnoseregel mee.
6. **Lees** een paar introducties (bijv. tomaat, bloemkool, boerenkool) en meld wat niet klopt.

## Getest en niet getest
**Getest** (117 controles, in een nagebootste app die Home, Mijn tuin en Testlab van je screenshots nabootst; niet je echte app):
* **Taken lezen:** tellen vandaag en verlopen (niet morgen of later), jaarwisseling, taal (NL/EN/DE/FR/ES), plant-id in attribuut of link, een regel zonder plant-id, geen taken.
* **Sorteren:** meeste eerst, daarna oudste taak, daarna eigen volgorde; geen verspringing bij afvinken; opnieuw geopend = opnieuw gesorteerd; taken die pas later bekend worden.
* **Bolletje:** kleur en contrast, positie, label voor schermlezers, “99+”, Home en Mijn tuin, één kleur.
* **Rondlopen:** sprong is beeldidentiek (7.200 px doorscrollen in beide richtingen, 6 volle rondes), kopieën, toetsenbord, aantikken, scherm draaien, geen rondlopen als alles past, niet bij de oogst-chips.
* **Knopje:** positie, afmetingen, taal, tikgebied, lege tuin, 1 plant.
* **Introducties:** de 49 gewassen en de teksten, cijfers en maten tegen bronzinnen, alleen lege velden, bestaande tekst blijft, eigen en uitgeschakelde gewassen genegeerd, de Kennis-kaart telt mee.
* 320–1280 px, licht en nacht; NL/EN/DE/FR/ES; pakket.
* **Daarbij gevonden en hersteld:** een kop met het woord “Vandaag” werd als taak gezien; bij één plant in Mijn tuin hing het bolletje aan het hele raster; de rij sprong bij een precieze randwaarde niet terug.
**Niet getest:** je echte app (zie “Hoe de taken worden gevonden”), een echte iPhone of iPad (vooral het rondscrollen met je vinger en met de dock-balk), de werking van **Importeren** met de CSV, en een echte taak-lijst met jouw datum- en tekstopmaak. De vertalingen zijn niet door een moedertaalspreker nagelopen.
