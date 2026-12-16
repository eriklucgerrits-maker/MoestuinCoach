# Moestuinvriendje 2.8 – nieuwe gewassen, rassen, meer bronnen, meldingen van gebruikers

## Eerst: wat dit pakket nodig heeft
Dit bouwt voort op **2.7.1** (de bronnen-module `js/sources.js`, die ik eerder leverde). Heb je die versie niet in je repository, upload dan eerst `moestuinvriendje-update-2.7.1.zip`. Zonder `sources.js` werkt 2.8 wel, maar zonder bronnenscherm.
`index.html` en `sw.js` zijn opnieuw opgebouwd uit mijn 2.7.1-lijst (nu 63 bestanden, cache `moestuin-v12`). Heb je daar zelf iets in aangepast, neem dat dan over.

## Een correctie op mijn eerdere poging
Mijn vorige poging werd afgebroken, en het bestand dat toen al klaar stond bevatte dingen die **niet op de De Bolster-pagina's staan**: bij paksoi “langedagplant” en “vruchtwisseling 4–6 jaar”, bij pastinaak “zaaien vanaf half maart”, bij zomerwortel een zaaidiepte van “1–3 cm”. Dat heb ik verwijderd of gecorrigeerd. Nu leest de test de cijfers rechtstreeks uit de originele paginatekst (`tools/fixtures_bolster.json`) en controleert dat elk getal in de rasnotities en gewasteksten daarin voorkomt.

## Wat is nieuw
**1. Nieuwe gewassen (hoofdnaam)** – knolselderij, paksoi, pastinaak, zaaiui (naast plantui), en zachtfruit: **framboos, braam, rode bes, zwarte bes, kruisbes, blauwe bes** (aardbei had je al). Alle namen in NL, EN, DE, FR en ES. Eigen SVG-icoontjes voor de nieuwe gewassen worden meegeleverd waar het icoon-bestand aanwezig is; anders de emoji.
* *Waarom deze soorten?* Volgens het CBS (via de Nederlandse Fruittelers Organisatie) zijn dit de meest geteelde kleinfruitsoorten in Nederland: blauwe bes 647 ha, rode bes 333, zwarte bes 195, framboos 174, braam 49 (2025). Kruisbes staat daar niet apart in (valt onder “overig kleinfruit”); ik heb hem toch toegevoegd omdat hij een gangbare tuinstruik is en RHS er een gids voor heeft. Zeg het als je hem liever weg wilt.

**2. Rassen zijn optioneel.** Op de plantpagina staat een regel **Ras → Ras kiezen (optioneel)**: kies een bekend ras, “geen ras”, of vul zelf een naam in. De planning blijft op de hoofdsoort gebaseerd. Bij het gewas zie je een sectie **Rassen**. Een ras opent een pop-up met de gegevens van De Bolster (botanische naam, zaden per gram, inhoud zakje, plantafstand, hoogte, maanden, notities), met bron, datum en link.
De zeven rassen: Boerenkool ‘Darkibor F1’, Knolselderij ‘Yara F1’, Paksoi ‘Bopak F1’, Ui ‘Red Baron’, Zomerwortel ‘Negovia F1’, Pastinaak ‘Tender and True’, Ui ‘Rijnsburger 4’.

**3. Meer bronnen in “Bronnen & betrouwbaarheid”** (34 nieuwe, samen 135):
* **Gevalideerd (groen, 10):** acht RHS-pagina's over zachtfruit, **Garden Organic** (rode/witte bes), en de seizoenskalender van het **Voedingscentrum**.
* **Praktijkbron (oranje, 24):** De Bolster (zaadleverancier) en drie webwinkels die zijn gegevens overnemen (staat erbij), Gardeners' World, Ashridge Trees, British Berries, Dr Forest, Grow Blueprint, growing.guide (naar RHS), Duurzamereten.nl (volgt het Voedingscentrum; staat erbij).
* Wat ik **niet** kon gebruiken: het WUR-rapport “De teelt van houtig kleinfruit” (1990, de inhoud kon ik niet lezen), en Louis Bolk (geen bruikbare cijfers gevonden).
* **Eerlijk over de niveaus:** waar ik geen bron vond, staat “nog geen bron vastgelegd”. Bijvoorbeeld kiemtemperatuur van knolselderij, paksoi en pastinaak. “Wordt als plant gekocht” bij struiken telt als *algemene steun* (oranje), niet als gevalideerd.

**4. Zelf iets toevoegen of melden.** Via **Profiel → Iets toevoegen of melden** of de link **Meld het** bij Nieuwe plant en bij een gewas. Soorten: een ontbrekend **gewas**, een **ras**, een **bron of link**, een **correctie**.
* *Ontbrekend gewas:* de gebruiker kiest een verwant gewas als sjabloon en kan het **meteen zelf gebruiken** (voorlopig schema van dat gewas, zonder zijn tekst). Max. 10 eigen gewassen, 30 eigen rassen, bewaard in de accountvoorkeuren.
* *Veiligheid en privacy:* naam 2–60 tekens, toelichting max. 300, alleen https-links, max. **5 meldingen per dag per apparaat**, dubbele meldingen geweigerd. De app voegt **zelf geen naam of e-mailadres** toe en vraagt geen persoonlijke gegevens in te vullen.

**5. De beheerder krijgt een bericht.** Meldingen gaan via hetzelfde kanaal als de plantherkenning (`logQuery`, categorie `suggest`). In **Beheer** staat bovenaan de kaart **Verzoeken van gebruikers** (met “n nieuw”). Open je de app als beheerder, dan krijg je eenmalig een melding “n nieuwe verzoeken”. Per verzoek: **Kopieer gegevens**, **Markeer als verwerkt** (onthouden op dat apparaat), en bij een gewas **Gewas aanmaken** (zet het in de database met het sjabloon; daarna vul je de kennis aan in Beheer → Groenten). Alles wat een gebruiker typt wordt als tekst getoond, nooit als HTML; een `javascript:`-link wordt niet klikbaar.
* Lukt versturen niet (offline), dan staat het in een wachtrij en gaat het later door; in “Mijn bijdragen” zie je de status.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.8.0**.
3. Appwrite: niets te doen, geen SQL.

## Controleer dit zelf (ik kon het niet)
1. **Een nieuw gewas plannen:** Nieuwe plant → kies bijvoorbeeld *Framboos* of *Knolselderij* → bekijk het plan. De nieuwe gewassen nemen de velden over van een bestaand gewas (framboos van aardbei, knolselderij van wortel, enz.). Ik ken je planningsmodule niet; kijk of de stappen logisch zijn en meld wat niet klopt.
2. **De beheerkaart:** stuur met een testaccount een melding en kijk of hij in Beheer verschijnt. Blijft de kaart leeg en staat er “konden niet worden opgehaald”, dan leest jouw store de statistieken anders uit dan ik verwachtte: kijk in Beheer → Statistieken (categorie `suggest`) en stuur me een screenshot of je repository-zip.
3. **“Gewas aanmaken”** werkt alleen als je store een opslagfunctie heeft (`saveCrop`, `upsertCrop`, `putCrop` of `updateCrop`). Zo niet, dan zegt de app dat en kopieert de gegevens; je maakt het gewas dan zelf in Beheer → Groenten.

## Wat staat er in de app als “vuistregel” (rood) en moet de beheerder aanvullen
De bronnen geven geen cijfers voor: kiemdagen, verspeendagen en dagen tot oogst van **paksoi, pastinaak en zaaiui** (placeholders voor de planning: 7/28/70, 21/180, 10/160 dagen); kiemdagen van **knolselderij** (21; De Bolster zegt alleen “erg traag”); en de **tijd tot eerste oogst van alle struiken** (540 dagen ≈ 18 maanden; alleen Garden Organic noemt dat voor rode bes). Het gaat om planningswaarden, geen adviezen uit een bron. De Bolster geeft voor knolselderij wél 10–12 weken voorzaaien + ca. 140 dagen na uitplanten (= 217 dagen); dat is verwerkt.

## Getest en niet getest
**Getest** (125 controles; nagebootste app met dezelfde publieke structuur):
* **Rassen tegen de originele paginatekst:** botanische naam, zaden per gram, inhoud zakje, plantafstand, hoogte, zaaidiepte, maanden en links voor alle zeven. Hierbij vond de test zelf dat Negovia “zaaidiepte 1–3 cm” fout was (het is 1 cm; “2–3 cm” is de afstand in de rij).
* Elk getal in alle rasnotities, gewasteksten en tips komt voor in de bron; beweringen die ik eerder had verzonnen zijn weg.
* Oogstmaanden van het zachtfruit tegen de Voedingscentrum-kalender (uit de tabel gelezen).
* Gewassen laden (niet dubbel, database wint, geen half sjabloon), namen in 5 talen, rassen kiezen/wijzigen/wissen/eigen ras, rassenpagina's, bronnen en niveaus.
* Meldingen: validatie, links, 5-per-dag, dubbelen, wachtrij bij offline, eigen gewas/ras, privacy (wat precies wordt verstuurd), beheerkaart (rechten, XSS, kopiëren, verwerkt, aanmaken, foutmeldingen), 5 talen, geen overloop (320–1200 px, licht en nacht), pakket.
**Niet getest:**
* **De echte app, je planningsmodule en je opslag** (zie “Controleer dit zelf”).
* **De nieuwe SVG-icoontjes** (ik heb ze getekend maar niet in de echte app bekeken) en de beheerknop **“In database zetten”** voor alle nieuwe gewassen tegelijk (Beheer/Testlab, alleen zichtbaar voor beheerders); die gebruikt dezelfde opslagfunctie als “Gewas aanmaken”.
* De bronpagina's veranderen of verdwijnen: de controledatum (16 december 2026) staat in de app. De cijfers uit de praktijkbronnen heb ik uit zoekresultaten gelezen; die tonen soms een deel van de pagina.
* **Geen vakexpert** heeft de inhoud beoordeeld. De vertalingen zijn niet door een moedertaalspreker nagelopen.
