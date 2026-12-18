# Moestuinvriendje 2.9.6 – vernieuwde rondleiding

## Wat er mis was
Op je screenshot staat stap 2 van 9: de kaart zegt **“Home: je dag in één blik”** (weer, taken), maar de spotlight staat op de **Zaaiplanner**. De oude rondleiding zoekt zijn elementen op een vaste plek en de pagina is sindsdien flink veranderd (Zaaiplanner, plantenrij met bolletjes, klein plus-knopje, nieuwe menu’s, nieuwe teksten). Ook staat er nog niets in over onder meer de Zaaiplanner, de rassen of de bronnen.

## Wat ik niet kon zien
**De oude rondleiding (`tour.js`) heb ik nooit gezien**, en mijn eerdere bestanden zijn niet meer beschikbaar. Daarom pas ik hem niet aan, maar **vervang ik hem door een eigen, op zichzelf staande rondleiding** die de oude overneemt. Hoe dat gaat staat hieronder. `index.html`, `sw.js` en de geschiedenis heb ik opnieuw opgebouwd uit mijn eigen 2.9.5-lijst (84 bestanden, 18 eerdere versies). **Heb je daar zelf iets in aangepast, neem dat dan over.**

## De nieuwe rondleiding
**11 korte stappen** (de oude had er 9), vriendelijk en informeel verteld, in NL, EN, DE, FR en ES:

| # | Stap | Wat wordt aangewezen |
|---|---|---|
| 1 | Welkom bij Moestuinvriendje! | – (kaart in het midden) |
| 2 | Je dag in één blik | de weerkaart |
| 3 | Vandaag te doen | de taken (vinkje) |
| 4 | Mijn plantvriendjes | de plantenrij (volgorde op aandacht, bolletje, rij loopt rond) |
| 5 | Een nieuw plantvriendje | het kleine potje met plusje |
| 6 | Zaaiplanner | de Zaaiplanner-kaart (plekken, herinnering, agenda) |
| 7 | Mijn tuin | het menu |
| 8 | Ontdek en Inzicht | die twee menu-onderdelen samen (kennisbank, Waarom dit advies?, overzichten) |
| 9 | Profiel | het menu (thema, taal, delen, beveiliging, melden) |
| 10 | Planten scanner | de scanner (zijbalk of ronde knop) |
| 11 | Veel plezier met je plantvriendjes! | – (waar je het versienummer en de rondleiding terugvindt) |

**Alle teksten staan in `docs/rondleiding-teksten.md`**, per stap en per taal, zodat je ze rustig kunt nalezen. Zeg het als je een toon of zin anders wilt.

**Hoe hij werkt**
* **De spotlight wijst altijd het juiste aan:** elke stap zoekt zijn element op de pagina zelf (op opbouw, niet op een vaste plek). Is een element er niet (bijvoorbeeld geen klein plus-knopje), dan wijst de stap het dichtstbijzijnde blok aan of wordt het een gewone kaart in het midden. Er staat dus nooit iets bij een verkeerd element.
* **Blijft op Home** en wijst het menu aan voor de andere onderdelen: geen sprongen naar andere pagina’s.
* **iPhone:** de kaart staat boven of onder het element, nooit eroverheen. Past dat op een klein scherm (iPhone SE) niet, dan omcirkelt de spotlight alleen het stuk naast de kaart. **iPad en desktop:** de kaart staat naast of onder het element; bij het menu rechts ervan.
* **Bediening:** *Volgende*, *Terug*, *Overslaan*; pijl links/rechts bladeren; Escape sluit; stapnummer met stippen. Op een iPhone met ‘minder beweging’ geen animatie.
* **Toegankelijk:** de kaart is een dialoog, de focus gaat naar de hoofdknop, Tab blijft binnen de kaart, de stap wordt voorgelezen en de focus gaat bij het sluiten terug.
* **Taal en thema:** volgt je taal; licht en donker met voldoende contrast (tekst, titel en hoofdknop ≥ 4,5:1).

## De oude rondleiding wordt overgenomen (dit is het deel waar ik jouw bestanden voor nodig zou hebben)
Omdat ik `tour.js` niet ken, gebruik ik drie vangnetten:
1. **Alle acties en functies van de oude rondleiding** (alles met *tour* in de naam, zoals een start-actie) wijzen nu naar de nieuwe; ‘volgende’, ‘overslaan’ enz. van de oude doen niets.
2. **De rij in Profiel *Rondleiding opnieuw starten*** start de nieuwe, ook als de actie anders heet (herkend aan de tekst).
3. **Duikt de oude weergave toch op** (een element of markering met *tour* in zijn naam, zoals de witte omlijning rond de Zaaiplanner op je screenshot), dan wordt hij verwijderd en start de nieuwe. Dat geldt ook voor een automatische start bij het eerste gebruik.
**Wie de nieuwe al gezien heeft, krijgt hem niet opnieuw**, ook al probeert de oude zich te starten. Wie hem nog niet gezien heeft en de oude al had, krijgt één keer een rustige aanwijzing op Home: *Nieuw: een vernieuwde rondleiding. Je start hem via Profiel.*
Wil je de oude helemaal weg, haal dan `js/tour.js` uit `index.html`; dat heb ik niet zelf gedaan omdat andere onderdelen er mogelijk van afhangen (bijvoorbeeld de uitleg-pop-up na het starten van een plant).

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.9.6**.
3. Appwrite: niets te doen.
Nieuw: `css/ext13.css`, `js/tour3.js`, `js/i18n16.js`. Bijgewerkt: `index.html` (3 regels erbij), `sw.js` (cache `moestuin-v20`), `js/version.js`, `js/history.js`. **Zonder die drie bestanden werkt de app als 2.9.5 (met de oude rondleiding).**

## Controleer dit zelf (ik kon het niet)
1. **Profiel → Rondleiding opnieuw starten:** start de nieuwe (kaart met *1 van 11*), en verschijnt de oude niet?
2. **Stap voor stap:** wijst de spotlight bij elke stap het genoemde aan (weer, taken, planten, plus-knopje, Zaaiplanner, dan het menu)? Bij **Ontdek en Inzicht** moeten **beide** menu-onderdelen omcirkeld zijn.
3. **Een nieuw account of gewist profiel:** start de rondleiding vanzelf bij het eerste gebruik, zonder dat er twee tegelijk staan?
4. **iPhone:** past de kaart, staan de knoppen netjes (ook in het Duits en Frans), en wijst stap 10 de ronde knop rechtsonder aan?
5. **Tekstcontrole (Testlab):** meldt die iets over de rondleiding? De oude rondleidingteksten (*tour…*) blijven in de app staan maar worden niet meer gebruikt; de controle *Rondleiding vindt haar knoppen* kijkt mogelijk nog naar de oude stappen. Stuur dan het rapport.
6. **Lees de teksten** (`docs/rondleiding-teksten.md`) en meld wat je anders wilt.

## Getest en niet getest
**Getest** (100 controles, in een nagebootste app met menu, Home en Profiel van je screenshots en een **nagebootste oude rondleiding** die dezelfde fout maakt als op je screenshot; niet je echte app):
* **Elke stap** op 9 schermformaten (iPhone SE tot Pro Max, iPad mini/Air staand en liggend, desktop 1280/1440/1920), donker en licht: de spotlight omsluit het juiste element (8 px ruimte), de kaart staat in beeld en overlapt de spotlight niet.
* **Bediening:** knoppen, pijltjes, Escape, Tab en Shift+Tab, focus erin en terug, klikken op de pagina erachter geblokkeerd, scrollen en verkleinen van het venster, laatste stap, onthouden.
* **Overname van de oude rondleiding:** de actie in Profiel, een andere actienaam, een oude rondleiding die zichzelf start (via de vervangen functie én via een interne functie waar ik niet bij kan), de oude overlay en markering verwijderd, niet opnieuw na gezien/overslaan, één aanwijzing.
* **Ontbrekende elementen:** geen plus-knopje, geen Zaaiplanner-kaart, geen planten, geen weerkaart, geen menu.
* **Taal:** 5 talen × 2 breedtes × 11 kaarten passen zonder scrollen; knoppen naast elkaar of netjes onder elkaar; geen cijfers in de teksten; geen aanhalingstekens; contrast; ‘minder beweging’.
* **Daarbij gevonden en hersteld:** op een kleine iPhone overlapte kaart en spotlight; knoppen staken in het Duits buiten de kaart; zonder planten vond de stap zijn blok niet.
**Niet getest:** je echte app en `tour.js`, een echte iPhone of iPad, en de Testlab-controle van je rondleiding. De vertalingen zijn niet door een moedertaalspreker nagelopen.
