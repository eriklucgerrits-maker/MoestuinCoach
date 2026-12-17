# Moestuinvriendje 2.9.5 – pop-ups netjes op iPhone/iPad, uitlijning op desktop

## Wat ik wel en niet kon zien
Je schermafbeeldingen laten de iPhone-pop-up en Home, Mijn tuin en Profiel op desktop zien; de Testlab-pagina had ik niet, die heb ik nagebouwd zoals de andere pagina's. Mijn werkomgeving heeft geen iPhone-browser (alleen Chromium), dus het **iOS-gedrag van een datumveld bootst mijn test na**, het is niet gemeten op een iPhone. De echte `index.html`, `app.css` en pagina's heb ik niet; `index.html`, `sw.js` en de geschiedenis heb ik opnieuw opgebouwd uit mijn eigen 2.9.4-lijst (alle 81 bestanden, 17 eerdere versies). **Heb je daar zelf iets in aangepast, neem dat dan over.**

## Wat ik zag op je screenshot (iPhone)
* **Eigen datum:** het datumveld liep onder de keuzelijst “Voorzaaien (binnen)” door en de keuzelijst was afgekapt (“Voorzaaien (binner”). Een leeg datumveld is op iOS bovendien helemaal blanco.
* **“Opslaan in mijn plan (1)”** stond op twee regels.
* De **vijf plekken** (Volle grond, Kas, Bak of pot, Balkon, Vensterbank) vielen als 4 + 1 onregelmatig uit elkaar.

## Wat er nu anders is
**Pop-ups (alle 10 schermen van de planner, het meldformulier en de rassen)**
* **Eigen datum:** datum, soort en *Toevoegen* staan op een telefoon **netjes onder elkaar**, elk over de volle breedte (48 px hoog); vanaf 560 px (iPad, desktop) in één rij. Het datumveld kan niet meer uit zijn vak lopen. Een leeg veld toont **“Kies een datum”** (alleen op iPhone/iPad).
* **Plekken:** een **gelijk raster** (2 kolommen op een kleine iPhone, 3 op een iPhone 15/Pro Max, alle 5 naast elkaar op iPad en desktop), elke chip even breed en 44 px hoog.
* **Onderste knoppen:** nooit meer op twee regels. *Opslaan in mijn plan (3)* heet nu **Opslaan (3)** (in 5 talen). Passen twee knoppen niet naast elkaar (bijv. *Zet in agenda* en *Gewassen toevoegen* op een iPhone SE), dan staan ze onder elkaar over de volle breedte.
* **Aanraakdoelen:** op een telefoon is elke knop, keuzelijst en veld minstens **44 px** hoog en breed.
* **Gewassenlijst** in de planner: lange namen (“Meloen – Italian Cantaloupe”) blijven op twee regels.

**Desktop (vanaf 900 px)**
* **Home** is nu even breed als Mijn tuin en begint op dezelfde plek. Vanaf 1100 px staan **Vandaag te doen** en **In december** naast elkaar (even hoog), met de planten eronder. Onder 1100 px blijft Home één kolom.
* **Mijn plantvriendjes:** de eerste kaart staat precies onder de titel (hij stak 13 px uit). De rij loopt aan de zijkant door, met een zachte uitloop in plaats van een harde afsnijding. Op een iPhone loopt de rij nog steeds tot de schermrand.
* **Profiel** en **Testlab**: dezelfde breedte als Mijn tuin en **twee kolommen** vanaf 1180 px. Kaarten worden niet doormidden gesneden en de kop *Weergave* blijft boven zijn kaart. In de kaart *Weergave* staat nu ruimte boven **Glas** en **Taal** (die plakten tegen de regel erboven).
* **Mijn tuin** blijft ongemoeid.

## Hoe getest (en wat dat betekent)
Ik heb een **meting** gebouwd die op elk scherm controleert op: overlap van knoppen en velden, afgekapte of afgebroken knoptekst, buiten-beeld, te kleine aanraakdoelen en een datumveld dat breder is dan zijn vak. **Zonder 2.9.5 vindt die meting 67 problemen** op iPhone-breedtes, waaronder letterlijk die van je screenshot. **Met 2.9.5: 0**, op 10 schermformaten (iPhone SE tot Pro Max, iPad mini/Air/liggend, desktop 1280/1440/1920), in donker en licht.

## Wat ik niet zeker weet
* **Het datumveld op een echte iPhone.** Safari tekent een datumveld anders dan Chromium. Mijn reparatie dwingt het veld in zijn vak (`appearance:none`, `min-width:0`) en legt een tekst over een leeg veld; dat is een gangbare aanpak, maar **kijk op je iPhone** of het er goed uitziet, en stuur een screenshot als het nog niet klopt.
* **Of mijn herkenning van Home, Profiel en Testlab klopt.** Ik herken ze aan hun opbouw (kop, weerkaart, Vandaag te doen, plantenrij, In december). Wijkt jouw opbouw af, dan blijft de pagina gewoon zoals hij was; er verandert dan niets stuk. Wordt Home in jouw app **niet** twee kolommen, stuur dan een screenshot.
* **De exacte breedte** van Mijn tuin in jouw `app.css`. Ik gebruik de eigen klasse `wide` van de app; doet die niets, dan gebruik ik 1024 px (afgeleid uit je screenshot).
* **Het Testlab** heb ik niet gezien en dus nagebouwd; de tweekolomsindeling werkt op elke pagina met losse kaarten.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.9.5**. Op iPhone/iPad de app eventueel sluiten en opnieuw openen.
3. Appwrite: niets te doen.
Nieuw: `css/ext12.css`, `js/align.js`, `js/i18n15.js`. Bijgewerkt: `index.html` (3 regels erbij), `sw.js` (cache `moestuin-v19`), `js/version.js`, `js/history.js`. **Zonder die drie bestanden werkt de app als 2.9.4.**

## Controleer dit zelf (ik kon het niet)
1. **iPhone:** open de Zaaiplanner, kies een gewas, ga naar *Eigen datum*. Staan datum, soort en *Toevoegen* onder elkaar? Staat er “Kies een datum”? Staat *Opslaan (n)* op één regel?
2. **iPhone:** staan de vijf plekken in een gelijk raster?
3. **iPad:** hetzelfde, in staand én liggend.
4. **Desktop (breed venster):** staan *Vandaag te doen* en *In december* naast elkaar? Staat de eerste plantkaart precies onder de titel? Zijn Profiel en Testlab twee kolommen?
5. **Een smal desktopvenster** (< 1100 px): is Home weer één kolom, netjes?
6. Zie je ergens een **knop die nog niet mooi is**? Stuur een screenshot met de naam van het scherm.

## Getest en niet getest
**Getest** (89 controles, in een nagebootste app met je screenshots als maatstaf; niet je echte app):
* **Pop-ups:** de meting op 10 formaten × 10 schermen in donker, plus licht op een iPhone; het datumveld (voor/na, leeg/gevuld, iPhone-agent, desktop); alle 5 talen op een iPhone SE; plekken-raster per breedte; onderste knoppen naast of onder elkaar; aanraakdoelen.
* **Desktop:** Home op 900/1024/1099 (één kolom) en 1100/1280/1440/1920 (twee kolommen), gelijke randen, even hoge kaarten, rij en uitloop, extra blok op Home (blijft één kolom), de reserve-breedte, smaller maken van het venster, Profiel (twee kolommen, ruimte boven velden), Testlab, Mijn tuin onaangeroerd, geen lus in de code, pakket.
* **Daarbij gevonden en hersteld:** de eigen reserve-breedte werd door een andere regel overschreven; mijn eerste meting zag zichtbaar ingeklapte knoppen als “te klein”.
**Niet getest:** een echte iPhone of iPad, je echte app en `app.css`, het Testlab van jouw app, en Beheer (daar heb ik niets aan veranderd). De vertalingen zijn niet door een moedertaalspreker nagelopen.
