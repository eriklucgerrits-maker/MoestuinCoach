# Moestuinvriendje 2.9.3 – Nieuwe plant als eerste, kennis aanvullen, Beheer opgeruimd

## Wat ik wel en niet kon zien
Je schermafbeeldingen laten Home, Mijn tuin en Beheer van je echte app zien. Dat heeft me geholpen. De bestanden die je meestuurde zijn mijn eigen 2.9.2-bestanden; de schermen en de database van de app heb ik nog steeds niet. Wat hieronder staat is dus gebaseerd op je screenshots, niet op de code van je schermen.

## 1. “Nieuwe plant” staat als eerste (Home)
Op je Home-screenshot staat de rij *Mijn plantvriendjes* met de kaarten Coucougoooo, Andijvie, Tommie … De kaart om een nieuw plantvriendje toe te voegen zat helemaal achteraan, voorbij het scherm.
* Nu staat hij **als eerste kaart** in die rij, met een stippellijn en een groene plus-knop, op dezelfde hoogte als de plantkaarten. Tik erop → *Nieuwe plant*.
* Bestaat die kaart al in je rij, dan wordt hij **verplaatst** (niet gekopieerd). Bestaat hij niet, dan wordt er één gemaakt met de opmaak van de plantkaarten.
* In *Mijn tuin* staat de knop **+ Nieuwe plant** al rechtsboven, dus die laat ik zoals hij is. Staat er in het raster zelf ook een kaart voor, dan gaat die ook naar voren.
* **Hoe de rij wordt herkend:** een horizontaal scrollende rij waarvan de kaarten elk één link naar `#/plant/…` hebben. Heeft jouw rij een andere opbouw, dan doet dit stil niets; stuur dan een screenshot.

## 2. Kennis aanvullen voor gewassen in de database
Ik weet niet wat er in je database staat, dus ik kan niet zeggen welke gewassen kennis missen. Daarom heb ik het zo gebouwd dat je het **zelf in je app ziet** en dat het wat ik **wel uit bronnen weet** vanzelf aanvult.

**In Beheer staat nu onder de tabbladen een kaart “Kennis aanvullen”** (ingeklapt, met een badge als `16/24 compleet`). Hij leest de gewassen zoals ze in je app staan en meldt per gewas wat er mist:
* de tekstvelden *intro*, *tip* en *oogsttip* in NL en EN, plus elk ander tekstveld dat bij minstens 30% van je gewassen is ingevuld;
* kiemdagen, dagen tot oogst, zaai-/plantmaanden en oogstmaanden; en, als de meeste gewassen ze hebben, plagen en plantafstand;
* daarbij zie je of er voor dat gewas een **bron** is (de bronnen uit *Bronnen & betrouwbaarheid*).

**Het aanvullen** gebeurt voor de velden **tip** en **oogsttip**, alleen als ze **leeg** zijn, met cijfers uit de bronnen. Voorbeeld voor tomaat:
> *Uit de bronnen (4): kiemt in 6–14 dagen; optimale kiemtemperatuur 18–29 °C; zaaidiepte 0,6 cm; plantafstand 50–60 cm.*
* **Alleen wat in de bronnen staat**: kiemdagen, kiemtemperatuur, zaaidiepte, plant- en rijafstand, oogstmaanden en dagen tot oogst. Een bron die iets alleen *in algemene zin* ondersteunt (de RHS-pagina's) telt niet mee.
* **Nooit een tekst die er al staat.** Staat de Nederlandse tip er wel en de Engelse niet, dan wordt alleen de Engelse aangevuld. Duits, Frans en Spaans krijgen alleen een aanvulling als Nederlands én Engels allebei leeg waren.
* **Er wordt niets naar je database geschreven.** Het gebeurt in het geheugen van de app, bij elke keer laden. Wil je een aanvulling vastleggen: open het gewas in *Beheer → Groenten* en sla het op, en controleer daarna of de tekst er staat (ik kan niet nagaan of het formulier de aanvulling meeneemt).
* Knoppen in de kaart: **Kopieer rapport**, **Kopieer ontbrekend (JSON)** en een schakelaar **Aanvullen uit bronnen: aan/uit**.

**Wat dit níet doet (en waarom):**
* Alleen de **19 gewassen waarvoor bronnen zijn vastgelegd** kunnen worden aangevuld (tomaat, paprika, aubergine, courgette, pompoen, komkommer, sla, spinazie, radijs, wortel, biet, snijbiet, erwt, sperzieboon, prei, boerenkool, broccoli, knoflook, ui). Voor de rest staat er “geen bron”; verzin ik niets.
* *Introductie* kan ik niet uit cijfers afleiden; die blijft leeg tot er tekst is.
* Ik verander **geen planningswaarden** (kiem-, verspeen- en oogstdagen, maanden).

**Wat ik van je nodig heb om écht te vullen:** download in *Beheer → Groenten* de **CSV** (of Excel) en stuur hem mee. Dan zie ik de echte velden en wat er mist, en kan ik per gewas kennis opzoeken en aanleveren in het formaat van je database. Of plak het resultaat van **Kopieer ontbrekend (JSON)**.

## 3. Beheer: “Verzoeken van gebruikers” stond boven de titel
Op je Beheer-screenshot stond de kaart *Verzoeken van gebruikers* **boven** de titel *Beheer*. Dat was mijn fout. Hij staat nu **onder de tabbladen**.
**De kaart zegt ook “De verzoeken konden niet worden opgehaald.”** Dat betekent dat de meldingen van gebruikers de beheerder nu **nog niet bereiken** in jouw app. Mijn code kon ze niet lezen uit jouw opslag. Ik heb twee dingen gedaan:
* de app probeert nu **leesfuncties** van je store die op statistieken of logboeken lijken (alleen functies waarvan de naam met *list/load/get/fetch/read/all* begint en *quer/stat/log/request/suggest/feedback* bevat; **nooit** schrijf- of verwijderfuncties, elke functie met een time-out van 3 seconden);
* onder de foutmelding staat een **diagnoseregel** met de namen van de gevonden functies.
**Stuur me die regel** (of een screenshot) na de update; dan kan ik de lezer precies koppelen. Dit blijft een gok tot ik hem zie.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.9.3**.
3. Appwrite: niets te doen, geen SQL.
Nieuw: `js/homeadd.js`, `js/kennis.js`, `js/i18n13.js`, `css/ext10.css`. Bijgewerkt: `index.html` (4 regels erbij, versienummers), `sw.js` (cache `moestuin-v17`), `js/version.js`, `js/history.js`. **Zonder de drie nieuwe scripts werkt de app als 2.9.2.**

## Controleer dit zelf (ik kon het niet)
1. **Home:** staat *Nieuwe plant* vooraan in *Mijn plantvriendjes* en opent hij het scherm voor een nieuwe plant? Zie je hem niet of staat er een tweede kaart, stuur dan een screenshot.
2. **Beheer:** staat *Verzoeken van gebruikers* onder de tabbladen? Staat daar een diagnoseregel met functienamen? Staat *Kennis aanvullen* eronder?
3. **Open een gewas** waarvan je weet dat de tip leeg was (bijv. via de kaart *Kennis aanvullen* → lijst *Aangevulde gewassen*): staat er nu *Uit de bronnen (n): …*?
4. **De kaart *Kennis aanvullen*:** kloppen de aantallen met wat jij verwacht? Mist er iets wat hij niet meldt, dan heet het veld in jouw database misschien anders.

## Let op: de 10 gewassen uit 2.8 (alleen in een app-bestand)
Op je statistieken-screenshot staan knolselderij, paksoi, pastinaak, zaaiui en de zes soorten zachtfruit nog als **“alleen in app-bestand”**. Die zijn dus niet opgeslagen met *In database zetten*. Ze nemen de velden die ik niet kende (bijvoorbeeld grondsoort en zon) over van een verwant gewas: de blauwe bes bijvoorbeeld van de aardbei, terwijl de blauwe bes zure grond nodig heeft. De **teksten** (intro, tip) zijn wel van de bron; die overige velden niet. Controleer die gewassen in *Beheer → Groenten* voordat je ze opslaat.

## Getest en niet getest
**Getest** (97 controles, in een nagebootste app die Home, Mijn tuin en Beheer van je screenshots nabootst, incl. de kaart achteraan en de verzoekenkaart boven de titel; niet je echte app):
* **Home:** kaart eerst (verplaatst, niet gekopieerd), gemaakt als hij ontbreekt, lege toestand, herhaald tekenen, taalwissel, toetsenbord, de rij met oogst-chips onaangeroerd, Mijn tuin, 320–1280 px licht en nacht.
* **Kennis:** elk getal in de afgeleide teksten komt uit de brongegevens (6 gewassen gecontroleerd), bronnen die alleen algemeen steunen tellen niet mee, oogstmaanden over de jaarwisseling, 5 talen, alleen lege velden, nooit een bestaande tekst, een leeg object telt als leeg, eigen en uitgeschakelde gewassen genegeerd, niets geschreven, aan/uit, audit (per taal, per veld, struiken niet ten onrechte gemeld).
* **Beheer:** volgorde (titel, knoppen, tabbladen, verzoeken, kennis), geen tabbladen gevonden, lezer probeert functies één voor één (leeg, fout, hangend, goed) en roept nooit een schrijf- of verwijderfunctie aan, kaart in 5 talen, geen overloop.
* Daarbij vond de test een echt gat (een leeg object `{}` telde niet als leeg) en dat is hersteld.
**Niet getest:** je echte app en database (zie hierboven), de werking van *Beheer → Groenten → Opslaan* met een aangevulde tekst, een echte iPhone/iPad. De vertalingen zijn niet door een moedertaalspreker nagelopen.
