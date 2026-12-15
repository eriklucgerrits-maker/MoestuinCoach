# Moestuinvriendje 2.7 – versienummer in het menu, versiegeschiedenis, Home zonder scan-kaart

## Wat is nieuw
1. **Versienummer onderin het menu.**
   * **Zijbalk** (iPad liggend, desktop): onderaan, onder je naam: *Versie 2.7.0*.
   * **iPhone en iPad staand:** een klein label direct **onder de zwevende tabbalk**, in de ruimte boven de home-indicator. Dit verschijnt alleen op toestellen die daar genoeg ruimte hebben (minstens 14 px onder de tabbalk; een iPhone met home-indicator heeft er 34). Zonder die ruimte (oudere toestellen met thuisknop) staat het versienummer alleen in **Profiel → Versie & verversen**.
   * Een klein **stipje** naast het nummer laat zien dat je de notities van de nieuwe versie nog niet hebt bekeken. Tik erop en het stipje verdwijnt.
2. **Versiegeschiedenis.** Tik op het versienummer: een pop-up toont wat er in de huidige versie is veranderd, met daaronder alle eerdere versies (2.6.0 t/m 2.0.0, ingeklapt, elk met datum). Onderin staat *Controleer op updates*; is er een nieuwere versie, dan verschijnt bovenaan *Nu bijwerken*. Ook bereikbaar via **Profiel → Versie & verversen → Versiegeschiedenis**.
   * De notities bestaan in Nederlands en Engels. In Deutsch, Français en Español zie je de Engelse notities, met een korte uitleg erbij; de knoppen en kopjes zijn wel vertaald.
3. **Home zonder “Scan een plant”-kaart.** De Planten scanner staat al in de zijbalk (“Planten scanner”) en als ronde knop naast de tabbalk. Ook de Testlab-checklist verwijst daar nu naar.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Het versienummer onderin het menu is dan **2.7.0**.
3. Appwrite: niets te doen.

**Let op – `index.html` en `sw.js` zijn vervangen.** Ik moest ze opnieuw opbouwen uit mijn eigen eerdere versies (mijn werkbestanden zijn gewist). Alle 52 bestaande scripts en stijlbestanden uit 2.6 staan er nog in plus de 5 nieuwe. Heb je zelf iets in `index.html` of `sw.js` aangepast, neem dat dan over.

## Bij elke volgende versie (voor mij en voor jou)
Voeg bovenaan `js/history.js` één blok toe en verhoog `v` in `js/version.js` (de eerste regel moet hetzelfde nummer zijn). De app toont dan vanzelf de nieuwe notities en het stipje. Ik doe dit bij elke update.

## Getest en niet getest
**Getest** (85 controles, headless Chromium, nagebootste app met dezelfde menu-structuur als de echte; de ruimte onder de tabbalk is nagebootst met 0, 10, 14, 20 en 34 px): versienummer in de zijbalk en onder de tabbalk (positie, midden in de vrije ruimte, raakt tabbalk en ronde knop niet, tikgebied, licht en nacht), geen label als er geen ruimte is, het stipje (verschijnen, verdwijnen, onthouden), alle 5 talen, de pop-up (huidige + 8 eerdere versies, data, ingeklapt, update-melding, geen overloop op 390 px en desktop), foutgevallen (geschiedenis ontbreekt, versie verhoogd zonder geschiedenis, lege notitie, HTML in een notitie), Home zonder kaart (390, 744 en 1200 px, geen lege plek, scanner nog in het menu), en het pakket (alle bestanden aanwezig, juiste laadvolgorde, offline-lijst, versie 2.7.0).
**Niet getest:**
* **Een echte iPhone/iPad.** Vooral het label onder de tabbalk: ik kan niet zien hoe dicht het bij de home-indicator staat. Het staat in het midden van de vrije ruimte; zit het je in de weg of lijkt het raar, stuur een screenshot, dan pas ik het aan of verplaats ik het naar Profiel.
* **De volledige app**: de nieuwe onderdelen hangen zich aan de zijbalk, de tabbalk en de Profiel-kaart “Versie & verversen”. Zie je iets afwijken, stuur dan een screenshot.
* De Duitse, Franse en Spaanse kopjes zijn door mij vertaald, niet door een moedertaalspreker nagelopen.
