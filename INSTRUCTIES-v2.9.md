# Moestuinvriendje 2.9 – Zaaiplanner

## Wat je vroeg (uit de feedback)
1. Bij het toevoegen van nieuwe plantjes ook dingen **in de toekomst plannen**: “ik wil dit allemaal in mijn moestuin doen”.
2. De app **adviseert het zaaimoment**; je **selecteert** er een of meer en krijgt een **herinnering** dat het tijd is om te zaaien.
3. Een **multiselect op volle grond of kas**, **per gewas**.

## Wat het doet
**Zaaiplanner** (pop-up in 3 stappen) – te openen via **Profiel → Zaaiplanner**, via de kaart op **Home**, via **Nieuwe plant → Zaaien plannen** (het gewas dat je daar had gekozen staat al aangevinkt) en via de knop **Plan dit gewas** op een gewaspagina.
1. **Kies je gewassen** (zoeken, meerdere) en **waar** je ze kweekt: *Volle grond*, *Kas*, *Bak of pot*. Meerdere plekken tegelijk kan; per gewas kun je dat in stap 2 aanpassen.
2. **Kies je momenten.** Per gewas en plek staan de aanbevolen zaai- of plantmomenten met venster (“Geschikt van … tot …”), een indicatie van de eerste oogst, en uitleg. Het vroegste aanbevolen moment is al aangevinkt; vink er meer aan (bij sla en radijs: opvolgende zaaiingen om de 3–4 weken) of voeg een **eigen datum** toe. Kies hoe je herinnerd wilt worden: op de dag zelf, 3 dagen of 1 week ervoor.
3. **Opslaan.** Je plan staat daarna gegroepeerd per maand, met per moment **Nu starten**, **1 week later**, **Klaar** en **Verwijderen**.

**Herinneringen**
* **In de app:** op **Home** staat een kaart **Tijd om te zaaien** (vandaag, binnenkort of verlopen) of **Komende zaaimomenten**, en bij het openen van Home krijg je één keer per dag een melding.
* **Buiten de app:** **Zet in agenda** maakt een agenda-bestand (`.ics`) met meldingen om 09:00 (op de dag zelf en de gekozen dagen ervoor). Daarmee gaat het wél af als de app dicht is.
* **Eerlijk:** meldingen op de achtergrond van de app zelf bestaan nog niet (dat vraagt een push-server). Dat staat ook in de app.
* **Nu starten** opent het gewone scherm *Nieuwe plant* met het gewas en de methode al ingevuld. Heb je al een plant van dat gewas gestart binnen 21 dagen van het geplande moment, dan zie je het moment als *Gestart*.

## Hoe het advies wordt berekend (en wat daarvan bron is en wat vuistregel)
Basis zijn de gegevens van het gewas in de kennisbank: `sow_indoor` (voorzaaien), `sow_outdoor` (buiten zaaien), `transplant` (alleen gebruikt als het gewas géén zaaimaanden heeft, zoals struiken die je als plant koopt), `harvest_days`, en de **laatste vorstdatum uit je instellingen** (standaard 15 mei).
* **Vorstgevoelige gewassen** gaan buiten pas na die datum (volle grond/bak: vanaf de dag erna). Vorstgevoelig = een vlag in het gewas, of `tender` in de bronnenmodule (2.7.1), of een soortenlijst (tomaat, paprika, aubergine, courgette, pompoen, komkommer, meloen, mais, bonen, basilicum). *Dat laatste is mijn aanname.*
* **Kas** (de verwarming niet meegerekend): voor niet-vorstgevoelige gewassen **buiten zaaien en planten tot 28 dagen eerder, maar niet vóór 1 februari, en alleen in het voorjaar**; voor vorstgevoelige gewassen vanaf **3 weken vóór de laatste vorst**. Voorzaaien (binnen) verandert niet.
  * *Bronnen:* de RHS zegt dat een kas (ook onverwarmd) helpt om winterharde planten eerder dan buiten te starten en dat onder glas vanaf februari gezaaid kan worden (gevalideerd, maar zonder aantal weken). De **4 weken / 3–4 weken** komen uit **praktijkbronnen** (EcoTuinen: ± 4 weken eerder, tomaat en paprika ± 1 maand eerder uitplanten; Greenhouse Stores: onverwarmd uitplanten tomaat eind april–half mei tegenover eind mei–begin juni buiten; Tuinkassenwinkel: een onverwarmde kas is niet vorstvrij). **Het zijn dus vuistregels**, geen gemeten Nederlandse gegevens.
  * *Wat ik niet heb overgenomen:* EcoTuinen noemt ook een cijfer van “Wageningen UR Vollegrond”; dat kon ik niet terugvinden en heb ik dus niet gebruikt.
  * Dat een kas in het **najaar** het seizoen verlengt, heb ik **niet** verwerkt.
* De RHS adviseert ook **op het weer te zaaien en niet alleen op de kalender** (soms drie tot vier weken later). Dat staat in het scherm *Waarom dit advies?*.
* **Opvolgende zaaiingen:** gewassen met ≤ 45 dagen tot oogst om de 3 weken, ≤ 75 dagen om de 4 weken (maximaal 6 per venster); bij een breed venster en een langere teelt: begin en midden.
* Het advies verandert de **planning van je planten niet**; die begint pas als je een plant start.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.9.0**.
3. Appwrite: **niets te doen**. Je plan staat in de accountvoorkeuren (geen tabel of kolom, ± 6 KB bij 60 momenten, het maximum).
`index.html` is gelijk aan het bestand dat je meestuurde (2.8.1) plus 2 scripts (`i18n11.js`, `planner.js`) en 1 stijl (`ext8.css`); `sw.js` is bijgewerkt (cache `moestuin-v14`). Zonder die drie bestanden werkt de app als 2.8.1.

## Controleer dit zelf (ik kon het niet)
De planner hangt zich aan je echte schermen. Ik ken die niet, alleen hun gedrag uit eerdere onderdelen. Loop dit langs:
1. **Home:** staat de kaart direct onder de weerkaart (zo niet: onderaan de pagina)?
2. **Nieuwe plant:** staat de regel *Wil je dit later doen?* onder de titel, en neemt hij het gekozen gewas over (zoekt `select[name=crop]`)?
3. **Nu starten:** worden gewas en methode op *Nieuwe plant* voorgevuld? Dat gebruikt het adres `#/start?crop=…&method=indoor|direct`, zoals de bestaande kaart *Slim zaaiadvies*. Wordt het niet voorgevuld, dan opent het scherm wel, alleen zonder invulling.
4. **Gewaspagina:** staat *Plan dit gewas* bij de titel?
5. **Tijdreizen (Testlab):** zet de datum rond een gepland moment: verschijnt dan *Tijd om te zaaien* op Home?
6. **Agenda:** tik *Zet in agenda* op je iPhone. Komt er een venster om de gebeurtenissen toe te voegen aan Agenda, en gaan de meldingen af? Dat heb ik alleen met een validatie van het bestand gecontroleerd, niet op een toestel.
7. **Opslag:** open het plan op een tweede apparaat (zelfde account): staat het er ook?

## Wat nog niet zit in 2.9 (zeg het als je het wilt)
* Plek *Vensterbank/binnen* of *Balkon*; je vroeg “enz.” — nu zijn het drie plekken. De plek wordt niet doorgegeven aan de plant die je start (de app heeft daar geen veld voor).
* Datum van een moment wijzigen (nu: 1 week later of verwijderen en opnieuw toevoegen).
* Echte achtergrondmeldingen (vraagt een push-server).

## Getest en niet getest
**Getest** (144 controles, nagebootste app met dezelfde publieke structuur als de echte):
* **Advieslogica met een bevroren datum:** maandenreeksen (ook over de jaarwisseling), vorstregel en een aangepaste/ongeldige vorstdatum, kas (voorjaar wel, najaar niet: dat was in een eerste versie fout en is gevonden en hersteld), opvolgende zaaiingen, lopende en verlopen vensters, struiken, gewassen zonder maanden, vorstgevoelig dat alleen in april kan, tijdreizen.
* **Opslag:** opschoning van aangepaste voorkeuren (onbekende gewassen, onmogelijke datums zoals 30 februari, ongeldige plekken), maximaal 60, terugval op localStorage, eenmalige verhuizing.
* **Schermen:** wizard (meerdere gewassen en plekken, per gewas aanpassen, eigen datum, geen stille verdwijning van je keuze bij een plekwissel — ook dat is gevonden en hersteld), overzicht per maand, acties (start, 1 week later, klaar, verwijderen), dubbelen, Home-kaart (vandaag/binnenkort/verlopen, één melding per dag), Start- en gewaspagina, de gebruikersreis uit de feedback.
* **Agenda-bestand:** RFC 5545-regels (CRLF, regels ≤ 75 bytes, vouwen op tekengrenzen, UID, UTC-DTSTAMP, hele dagen met exclusief einde, alarmen op de juiste tijd, speciale tekens).
* NL/EN/DE/FR/ES zonder Nederlandse resten; geen overloop op 320–1200 px (licht en nacht); pakket.
**Niet getest:** de echte app (zie de lijst hierboven), een echte iPhone/iPad (agenda-import, meldingen), en de inhoud van de kennisbank zelf: het advies is zo goed als de maanden die in Beheer bij een gewas staan. De vertalingen zijn niet door een moedertaalspreker nagelopen.
