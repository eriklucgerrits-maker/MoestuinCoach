# Moestuinvriendje 2.9.1 – plekken bij de plant, balkon en vensterbank, datum wijzigen

Dit bouwt voort op **2.9.0** (de Zaaiplanner). Je hoeft niets te verwijderen: upload de bestanden uit dit pakket over de vorige versie heen.

## Je bericht
Je noemde drie punten en een vierde dat **leeg** was (alleen een streepje). Ik heb de drie gebouwd. Had je bij het vierde iets bedoeld, stuur het dan nog even.

## Wat is nieuw
**1. De plek gaat mee naar de plant.**
* **Nu starten** opent *Nieuwe plant* zoals eerst. Heb je bij dat moment **meer dan één plek** gekozen (bijv. volle grond én kas), dan vraagt de app eerst **Op welke plek start je dit?**.
* Op *Nieuwe plant* staat dan een regel *Plek uit je Zaaiplanner: Kas (Tomaat – Rond). Die wordt bij de nieuwe plant bewaard.*
* Zodra je de plant hebt gestart, krijgt de **nieuwe plant van dat gewas** die plek. Op de **plantpagina** staat een regel **Plek** (onder de regel *Ras*), waar je de plek ook zelf kunt kiezen of wijzigen, ook voor planten die je niet via de planner startte.
* **Eerlijk:** de app heeft zelf geen veld voor een plek. Ik bewaar hem in je accountvoorkeuren (`plantPlace`) en toon hem op de plantpagina. De **planning van de plant verandert er niet door**; het is informatie. In de lijst **Mijn tuin** staat hij nog niet (ik ken die kaarten niet).
* **Hoe de koppeling werkt:** bij *Nu starten* onthoudt de app *gewas + plek + welke planten er al waren*. De eerste **nieuwe plant van dat gewas** erna krijgt de plek. Dat verzoek vervalt na **3 uur**. Start je dus in die tijd iets anders van hetzelfde gewas, dan kan dat de plek krijgen; wijzig het dan op de plantpagina.

**2. Twee extra plekken: Balkon en Vensterbank** (naast volle grond, kas en bak of pot).
* **Balkon:** rekent exact als *bak of pot buiten* (dezelfde momenten, dezelfde vorstregel). Een beschutte plek kan iets eerder; dat reken ik niet mee.
* **Vensterbank:** alleen **voorzaaien (binnen)**. Gewassen zonder voorzaai-maanden in de kennisbank (bijv. radijs, struiken) krijgen daar geen moment; dat staat er duidelijk bij.
* *Dit zijn ontwerpregels, geen bronnen.* Ik heb voor balkon en vensterbank geen bron gezocht; dat staat ook in de uitleg *Waarom dit advies?*. Wil je op de vensterbank ook buiten-zaaien of een heel jaar telen, dan moeten daar eerst maanden voor in de kennisbank staan.

**3. De datum van een gepland moment wijzigen.**
* Per open moment een knop **Datum wijzigen** (in het overzicht én op Home). Je kiest een nieuwe datum, vanaf vandaag tot twee jaar vooruit.
* Valt de nieuwe datum **buiten de geadviseerde periode** voor die plek (bijv. een vorstgevoelig gewas buiten vóór de laatste vorst), dan krijg je een **waarschuwing**, maar je mag hem wel kiezen. Voor een gewas zonder zaai- of plantmaanden geeft de app geen oordeel.
* Een verlopen moment een nieuwe datum geven maakt het weer actief. *1 week later* telt ook als wijziging.

**4. Agenda: een gewijzigde datum werkt het bestaande agenda-item bij.** De agenda-UID bevat sinds nu geen datum meer en elk bestand krijgt een `SEQUENCE`-teller. Importeer je het bestand na een wijziging opnieuw, dan hoort je agenda het bestaande item bij te werken in plaats van een tweede toe te voegen.
* **Let op:** dit is **niet op een toestel getest**. En agenda-items die je **vóór deze update** importeerde, hebben nog de oude UID. Bij je eerste nieuwe export krijg je die dus dubbel: verwijder de oude items uit je agenda.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.9.1**.
3. Appwrite: niets te doen (geen tabel of kolom). Ik voeg twee dingen toe aan je accountvoorkeuren: `plantPlace` (max. 200 planten) en per moment een wijzigteller.
Gewijzigd t.o.v. 2.9.0: `js/planner.js`, `js/i18n11.js` (nu 114 teksten, 24 nieuwe in 5 talen), `css/ext8.css`, `js/version.js`, `js/history.js`, `index.html` (alleen het versienummer achter de bestanden), `sw.js` (cache `moestuin-v15`).

## Controleer dit zelf (ik kon het niet)
1. **Nu starten met twee plekken** → kies een plek → start de plant. Staat daarna op de plantpagina de gekozen plek?
2. **Plantpagina:** staat de regel *Plek* onder *Ras*? Zo niet (andere opbouw van jouw plantpagina), dan staat hij direct onder de titel.
3. **Datum wijzigen** op Home en in het overzicht.
4. **Plantlijst:** wil je de plek ook in *Mijn tuin* zien? Stuur een screenshot van een kaart, dan pas ik het aan.
5. **Agenda op je iPhone:** exporteer, wijzig een datum, exporteer opnieuw en kijk of het item wordt bijgewerkt of dubbel komt.

## Getest en niet getest
**Getest** (74 nieuwe + 140 eerdere controles = 214, in een nagebootste app met dezelfde publieke structuur):
* Balkon rekent exact als bak/volle grond; vensterbank alleen voorzaaien (ook gemengd met andere plekken, bij struiken en bij gewassen zonder voorzaaien).
* Plek meegeven: één plek (direct), twee plekken (eerst kiezen), nieuwe plant van hetzelfde gewas wel/van een ander gewas niet, slechts één plant per start, verzoek ouder dan 3 uur vervalt, beschadigd of onbekend verzoek, voorkeuren nog niet geladen, begrensde lijst, zelf een plek kiezen/wijzigen/wissen, volgorde onder de rasregel.
* Datum wijzigen: grenzen (verleden, > 2 jaar, leeg), waarschuwing binnen/buiten het venster (ook het vorstvenster van courgette), verlopen moment, vanaf Home, wijzigteller.
* Agenda: UID blijft gelijk, SEQUENCE loopt op, nieuwe datum erin en de oude eruit.
* NL/EN/DE/FR/ES, geen overloop op 320–1200 px (licht en nacht), pakket.
* **Daarbij gevonden en hersteld:** een ongeldige plek wiste eerst de bestaande plek van een plant (nu: niets wijzigt); in het datumscherm zat te veel lucht.
**Niet getest:** je echte app (zie hierboven), een echte iPhone/iPad (agenda), en of jouw plantpagina een `.ph-title` heeft (dat gebruiken mijn eerdere onderdelen ook).
