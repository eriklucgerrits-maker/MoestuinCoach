# Moestuinvriendje 2.10.0 – momenten-carrousel, plantinstellingen en geen registratie met een bedrijfsadres

## Wat ik wel en niet kon zien
* **Gevonden en gelezen:** in je OneDrive staat `moestuinvriendje.zip` (de basis van 14 december). Daaruit heb ik de echte opslagfuncties van je app gelezen: `savePlant(p, patch)`, `deletePlant(p)`, `addPlant`, `addLog`, `deleteLog`, de structuur `state.done` per stap, `UI.confirmDlg`, `MV.afterChange` en de acties `finishPlant`, `reopenPlant`, `deletePlant`. De plantinstellingen zijn daarop gebouwd.
* **Niet gezien:** dat is de **basis van vóór het nieuwe ontwerp**. Hoe de huidige plantpagina (de tabs Plan, Dagboek, Kennis en de kop) en het inlogscherm er van binnen uitzien weet ik alleen van je screenshots. Zijn de opslagfuncties sindsdien veranderd, dan meldt de app “Opslaan is niet gelukt. Er is niets gewijzigd.” en blijft alles heel; stuur me dan `store.js` en `views-main.js`.
* `index.html` heb ik uit het bestand dat je meestuurde (2.9.6) gelaten zoals het was, met 6 regels erbij. `sw.js` en `history.js` heb ik opnieuw opgebouwd uit mijn eigen lijst (19 eerdere versies). **Heb je daar zelf iets in aangepast, neem dat dan over.**

## 1. Home: komende zaai- en plantmomenten als carrousel
* Zelfde idee als *Mijn plantvriendjes*: een rij kaarten die je zijwaarts scrolt en die **rondloopt** (na de laatste de eerste). Past alles al op het scherm, dan loopt hij niet rond.
* **Klein plus-knopje naast de titel**, in dezelfde stijl als bij Mijn plantvriendjes (dunne omlijning in potkleur), maar met een **agenda-icoon** zodat je het niet verwart met *Nieuwe plant* (dat start meteen een plant). Het opent de planner om er nog een moment bij te zetten.
* **Slim, zonder iets te verzinnen:**
  * volgorde op urgentie: eerst te laat, dan vandaag, dan binnenkort;
  * een chip met wat er speelt (*3 dagen te laat*, *Vandaag*, *Morgen*, *Over 43 dagen*); urgente kaarten krijgen een terracotta rand en een volle knop;
  * de knop zegt wat je gaat doen: **Nu voorzaaien**, **Nu zaaien**, **Nu planten**;
  * loopt het geadviseerde venster binnen twee weken af, dan staat er **Nog t/m 31 mei** (uit het advies van de planner zelf; bij een eigen datum buiten het advies staat er niets);
  * maximaal 12 kaarten; *Open planner* blijft rechts staan voor de rest.
* **Meer** opent een keuzeblad met *1 week later*, *Datum wijzigen*, *Klaar* en *Verwijderen* (met bevestiging). Dat zijn de bestaande acties van de planner; er komt geen eigen opslag bij.
* **Desktop:** pijltjes verschijnen zodra je met de muis over de rij gaat (een muis kan niet zijwaarts scrollen). **Telefoon:** geen pijltjes, je swipet.
* Heb je nog geen plan, dan blijft de uitnodigingskaart zoals hij was.

## 2. Plantpagina: knop Instellingen (wijzigen en herstellen)
Rechts naast het potlood en het deel-icoon staat een knop **Instellingen**. Die opent één blad met:
* **Wijzigen:** naam, methode (binnen voorzaaien / direct buiten), **Gezaaid op** (de startdatum) en de **datum van elke afgeronde stap** (Kiemen, Verspenen, …). Een datum in de toekomst maakt van zaaien weer een taak op die dag; de volgende stappen schuiven mee.
  * Het **logboek gaat mee**: de regel wordt verplaatst naar de nieuwe datum (notitie blijft). **Regels met een foto blijven staan** op hun oorspronkelijke datum, zodat een foto niet kan verdwijnen.
  * Duidelijke foutmeldingen, bijvoorbeeld als je de start voorbij een al afgeronde stap zet. Faalt het opslaan of het logboek halverwege, dan wordt **alles teruggedraaid**.
* **Acties:** *Plant afronden / heropenen* en *Plant verwijderen* (met de eigen bevestiging van de app). Dus ook **vanaf de eerste pagina**; de knoppen onderaan Dagboek blijven bestaan.
* **Herstellen:**
  * **Laatste wijziging ongedaan maken** (tot 20 wijzigingen worden onthouden). Het zet alleen terug wat sindsdien niet opnieuw is gewijzigd; staat er daardoor iets anders dan je verwacht, dan zegt de melding hoeveel onderdelen zijn blijven staan.
  * **Verwijderde planten:** elke verwijderde plant (ook via de oude knop onderaan Dagboek) staat **60 dagen in een prullenbak** met zijn logboek. Herstellen maakt de plant opnieuw aan (onder een nieuw id) met naam, startdatum, methode, stappen en logboek. In *Mijn tuin* staat onderaan *Verwijderde planten herstellen (n)* zodra er iets in zit.
* **Let op, eerlijk:**
  * De prullenbak en de ongedaan-lijst staan **op dit apparaat** (localStorage, per gebruiker), niet in je database. Wis je de browsergegevens, dan zijn ze weg.
  * **Foto's:** ik weet niet of `deletePlant` de foto's uit je opslag verwijdert. Bij herstellen komen de logboekregels met hun foto-id terug; of de foto er nog is hangt daarvan af. Dat staat ook in het scherm.

## 3. Geen registratie met een bedrijfsmailadres
Regel (letterlijk zoals jij hem noemde): een adres dat **`@enzazaden.`** bevat kan geen account aanmaken. Kleine/hoofdletters, spaties en volledig geschreven tekens tellen niet. Melding: *“Registreren met een bedrijfsaccount is niet toegestaan. Gebruik een ander e-mailadres.”* (EN: *“Not allowed to register with a company account, please use another email address.”* — ik schreef “another”; de rest in DE/FR/ES.)
* **Twee lagen in de app:** (1) de aanvraag naar Appwrite (account aanmaken, e-mailadres wijzigen, account via e-maillink) wordt onderschept en krijgt een foutmelding terug; (2) een registratieformulier toont de melding meteen onder het e-mailveld en verstuurt niets. **Inloggen blijft werken** voor bestaande accounts, ook met een bedrijfsadres. *Wachtwoord vergeten* ook.
* **Dit is een drempel, geen slot.** Het draait in de browser: iemand die de Appwrite-API rechtstreeks aanroept komt er wel door. Voor echte afdwinging staat in `docs/block-company-email/` een **Appwrite Function** die zulke accounts meteen verwijdert (en bij een gewijzigd adres blokkeert). **Die heb ik niet kunnen testen**; zet hem op en probeer eerst met een wegwerpadres (bijvoorbeeld `iets@enzazaden.test`). Hoe: zie de README daar.
* **Let op:** bestaande accounts met zo'n adres worden niet aangeraakt, en een subdomein zoals `x@mail.enzazaden.com` valt niet onder de letterlijke regel (zeg het als je dat ook wilt). Jij kunt je eigen werkadres dus niet meer gebruiken om een testaccount te maken.
* **Aanname:** laag 1 gaat ervan uit dat je app Appwrite via `fetch` aanroept (de officiële SDK doet dat). Doet hij dat anders, dan werkt laag 2 nog, maar niet laag 1. Dat kon ik niet nagaan zonder je `store.js` van nu.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.10.0**.
3. Appwrite: voor 1 en 2 niets te doen. De function bij 3 is optioneel (zie boven).
Nieuw: `js/i18n17.js`, `js/mailguard.js`, `js/homeplan.js`, `js/plantset.js`, `css/ext14.css`. Bijgewerkt: `index.html` (6 regels erbij), `sw.js` (cache `moestuin-v21`), `js/version.js`, `js/history.js`. **Zonder de vier scripts en ext14.css werkt de app als 2.9.6.**

## Controleer dit zelf (ik kon het niet)
1. **Home:** staat het agenda-plusje naast de titel en opent het de planner? Loopt de rij rond en werken *Nu zaaien* en *Meer*?
2. **Plantpagina:** staat *Instellingen* naast het potlood? Pas op een **testplant** de startdatum aan en kijk of de pagina, de stappen en het logboek kloppen; maak het daarna ongedaan.
3. **Verwijder een testplant** en herstel hem via *Mijn tuin*. Controleer logboek en foto's.
4. **Inlogscherm:** typ bij Registreren een adres met `@enzazaden.` en kijk of de melding verschijnt en niets wordt verstuurd. Probeer ook of **inloggen** met je bestaande account nog werkt.
5. Werkt iets niet of ziet het er anders uit, stuur dan een screenshot (en bij de plantpagina `store.js` en `views-main.js` van nu).

## Getest en niet getest
**Getest** (159 controles, in een nagebootste app met de opslagfuncties van je basisversie; ook vanuit de uitgepakte zip herhaald):
* **Carrousel:** volgorde en chips (te laat, vandaag, morgen, later), knoppen per soort, plus-knopje, *Nog t/m*, rondlopen (8.000 px door in beide richtingen), pijltjes (muis) en geen pijltjes (aanraking), kopieën, *Meer* met alle vier de acties en de bevestiging, de uitnodigingskaart, geen planner, en 5 talen.
* **Plantinstellingen:** alle wijzigingen en hun logboek (met en zonder foto), alle foutmeldingen, ongedaan maken (ook als er tussendoor iets is gewijzigd), mislukte opslag en mislukt logboek (alles teruggedraaid), afronden/heropenen, verwijderen en annuleren, prullenbak (herstellen, wissen, 60 dagen, maximaal 10, beschadigde opslag, per gebruiker).
* **Bedrijfsadres:** 8 geblokkeerde en 7 toegestane vormen, account aanmaken, adres wijzigen, e-maillink, Request/FormData/URLSearchParams, inloggen en wachtwoord vergeten niet geblokkeerd, het formulier (ook met een neutrale knop), geen dubbele omhulling, 5 talen.
* **Opmaak:** carrousel, keuzeblad, plantkop, instellingenblad en prullenbak op 7 breedtes (320–1280 px), licht en nacht: geen overlap, geen afgebroken knop, aanraakdoelen ≥ 44 px.
* **Daarbij gevonden en hersteld:** de melding bij een te late startdatum noemde de verkeerde stap; de methodekeuze was vervormd; het foutvak bleef als lege balk zichtbaar.
**Niet getest:** je echte app, een echte iPhone of iPad, een echte Appwrite-server, en de Appwrite Function. De vertalingen zijn niet door een moedertaalspreker nagelopen.
