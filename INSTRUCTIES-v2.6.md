# Moestuinvriendje 2.6 – tips na starten, kennis per fase, rustiger kalender, kleinere foto’s, Deutsch · Français · Español

Dit pakket bevat **alles** van 2.5 (wachtwoord vergeten / beveiliging, al eerder geleverd) plus de nieuwe onderdelen. Je kunt het zo over de vorige versie heen uploaden.

## Wat is nieuw

**1. Tips na het starten van een plant.** Direct na *Start mijn plantvriendje* verschijnt een rustige pop-up: *Nu* (wat je nu doet, met de hint), *Zo doe je het* (2 korte tips), *Wat verwacht je* (gezaaid op, de eerstvolgende stappen, de vorstwacht voor uitplanten, eerste oogst) en één regel over Home en het vinkje. Knoppen: **Meer tips** (opent Kennis bij de juiste fase) en **Begrepen**. Wie het niet meer wil, vinkt **“Niet meer tonen na een nieuwe plant”** aan; dat wordt onthouden (ook op een ander apparaat). Tijdens de rondleiding verschijnt de pop-up niet.

**2. Plan → kennis per fase.** Op de plantpagina heeft elke stap een klein **ⓘ**; ook de stappenbalk bovenaan is aanklikbaar. Je krijgt een pop-up met de fase, *Wat wordt er verwacht*, *Tips voor deze fase* en bij verzorging/oogst *Let hierop* (de plagen van dat gewas). Onderaan: **Meer in Kennis** (naar het tabblad Kennis, juiste fase open) en **Nu bevestigen** (zelfde bevestiging als het vinkje) — of, als de stap nog niet kan (wacht op vorst), **Alles over [gewas]**.

**3. Ontdek.** Het **jaaroverzicht staat standaard open** (sluiten kan; jouw keuze wordt onthouden).
**“Deze maand” zonder witte blokjes:** in de seizoensbalk een zachte kolomgloed met een getinte maandletter, in de kleine balkjes bij Gewassen een stipje onder de maand, in het jaaroverzicht een lichte tint. Zie `seizoen-voor-na.png`.

**4. Legenda.** In plaats van één regel die afbreekt: een nette **2 × 2** op iPhone en **4 naast elkaar** vanaf 520 px, met kleurtjes die exact de kleuren van de balk zijn (in het jaaroverzicht de letters V · Z · U · O).

**5. Foto’s klein.** Elke foto die wordt geüpload (plantfoto, dagboek, scanner, profielfoto) wordt op je apparaat verkleind naar maximaal **1024 px** en gecomprimeerd tot **± 140 KB of minder**. In mijn test werd een 12-megapixelfoto van 3,5 MB **37 KB** en zelfs extreem ruisige beelden van 5,7 MB gingen naar 115 KB. Een foto die al klein is, wordt niet nog eens opnieuw gecodeerd. Opnieuw coderen haalt ook **locatie (GPS) en cameragegevens** uit de foto, past de draairichting toe en maakt transparante PNG’s wit in plaats van zwart. *Al eerder geüploade foto’s blijven zoals ze zijn.*

**6. Talen: Deutsch, Français, Español.** Kies in Profiel (of op het inlogscherm) een taal. Alle schermen, uitleg, rondleiding, pop-ups, wachtwoord-herstel en privacy-uitleg zijn vertaald (683 teksten per taal, informeel “du / tu / tú”). De namen van de 50 gewassen, de 37 buurplanten en de 11 plantfamilies zijn vertaald. Plaats zoeken werkt nu ook buiten Nederland. Langere menulabels (Entdecken, Découvrir, Descubrir) passen op één regel.
**Wat nog in het Engels (of Nederlands) staat:** de lange kennisbanktekst per gewas (introductie, tips, bewaren, weetje), de beschrijving van plagen en ziekten, en de teksten in Beheer en Testlab. Die vallen terug op het Engels. Wil je ze vertalen: *Beheer → Groenten → CSV* heeft kolommen `intro_de`, `tip_fr`, `use_es` enz.; invullen en weer importeren.

**7. Beveiliging (uit 2.5, nu compleet).** Oudere sessies op andere apparaten worden beëindigd na een nieuw wachtwoord; zie het eerdere bericht voor de Appwrite-instellingen.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Onderaan staat **Versie 2.6.0**.
3. Appwrite: niets nieuws te doen (de instellingen uit het vorige bericht blijven gelden).
Zorg dat 2.4 eerder is geüpload (`index.html` verwijst ook naar die bestanden).

## Zo test je het
| Wat | Hoe |
|---|---|
| Tips-pop-up | Mijn tuin → Nieuwe plant → starten. Probeer ook een zaaidatum in de toekomst. |
| Kennis per fase | Open een plant → tik op ⓘ naast een stap of op een stap in de balk bovenaan. |
| Kalender | Ontdek → Kalender: jaaroverzicht open. Open een gewas: de seizoensbalk en legenda. |
| Foto’s | Voeg een foto toe aan een plant; controleer in Appwrite → Storage → photos dat het bestand klein is (meestal onder 150 KB). |
| Talen | Profiel → Taal. Loop Home, een plant, Ontdek en Inloggen langs. |

## Wat is getest en wat niet
**Getest** (nagebootste app met dezelfde HTML-structuur en publieke contracten als de echte; 114 controles voor de nieuwe onderdelen, plus 97 voor de beveiliging):
* Begeleiding: pop-up (NL/DE/FR/ES), vorstwacht, toekomstige zaaidatum, “niet meer tonen”, wegklikken, ⓘ-knoppen en stappenbalk (muis én toetsenbord), bevestigen, verzorging met plagen, Kennis-tab met juiste fase, geen dubbele knoppen na opnieuw tekenen.
* Kalender: standaard open, onthouden, gloed precies om de huidige maand (licht/nacht, ook na schermbreedte wijzigen), legenda in 5 talen × 5 breedtes.
* Foto’s: 12 MP, ruisfoto, kleine foto, draai-stand, transparante PNG, niet-afbeelding, upload-punt, EXIF/GPS weg.
* Talen: dekking, geen onvertaalde of gekopieerde teksten, namen, taalkeuze, menu zonder afkappen (≥ 360 px), inlogscherm, Engelse terugval, plaats zoeken.
**Niet getest:**
* **De volledige app zelf** (mijn werkomgeving was leeggemaakt; de nieuwe onderdelen hangen zich aan de bestaande schermen via de vaste onderdelen die ik daar kende, zoals de tijdlijn, de stappenbalk en de seizoensbalk). Zie je iets afwijken, stuur dan een screenshot.
* **Een echte iPhone/iPad.** De legenda- en menu-metingen zijn gedaan met een breder testlettertype dan het iPhone-lettertype; op een iPhone heeft dat eerder meer ruimte dan minder. Op 320 px (iPhone SE 1e generatie) kunnen enkele legenda-labels over twee regels gaan, netjes in hun eigen vak.
* **Foto’s van een echte camera** (HEIC e.d.); ik heb JPEG en PNG getest.
* **Taalkwaliteit**: de vertalingen zijn door mij gemaakt, niet door een moedertaalspreker gecontroleerd. Zie je een rare zin, geef hem door.


## Zelf de tests draaien (optioneel)
`python tools/make_fixtures.py` (maakt testfoto’s), dan `python -m http.server 8765` in de projectmap, en `python tools/test_guide_cal.py`, `python tools/test_photos_langs.py`; voor de beveiliging ook `node tools/mock_auth.js` en `python tools/test_security.py`. `node tools/check_packs.js` controleert de vertaalpakketten.
