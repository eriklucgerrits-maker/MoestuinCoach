# Moestuinvriendje 2.4 – bovenkant van het scherm, gewasiconen, uitlegteksten

## 1. Bovenkant van de iPhone/iPad-app (de “blur-overgang”)

**Wat er speelt.** Sinds iOS 26.1 (en ook in iOS 27) tekent iOS over de statusbalk van apps die met `black-translucent` zijn geïnstalleerd een donkere waas. Dat is de blur-overgang die je ziet. De pagina kan die waas niet uitzetten. Apple’s advies (genoemd in een WebKit-melding) is de meta-tag `apple-mobile-web-app-status-bar-style` te verwijderen: de statusbalk neemt dan de kleur van de pagina over en staat *boven* de pagina in plaats van erover.

**Wat ik heb aangepast**
* `index.html`: die meta-tag is verwijderd.
* **Alles een paar pixels lager** (+6 px) en de achtergrond loopt helemaal naar boven. De gloed in de achtergrond loopt bovenaan uit naar de effen paginakleur, zodat de statusbalk er naadloos op aansluit. `theme-color` wordt automatisch gelijkgetrokken met de paginakleur (licht én nacht).
* **iPad liggend**: daar ontbrak de ruimte voor de statusbalk in mijn eerdere opmaak helemaal (knoppen zaten in de statusbalk). Opgelost, de zijbalk schuift ook mee.
* De blur onder de balk bij scrollen is nu een zachte laag die uitloopt, zonder harde rand of schaduwlijn.
* Geen `100dvh`-hoogtes meer: zonder de meta-tag meet iOS die soms te groot, waardoor de pagina een stukje kan scrollen.

**Wat jij moet doen – eenmalig, op iPhone én iPad** (iOS leest de tag bij het installeren):
1. Verwijder de app van je beginscherm (lang indrukken → *Verwijder bladwijzer*/app verwijderen).
2. Open de site in **Safari**. iPhone: tik op **⋯** naast de adresbalk → **Deel** → **Zet op beginscherm**. iPad: **Deel** → **Meer weergeven** → **Zet op beginscherm**.
3. Laat **Open als web-app** aan en tik op **Voeg toe**. Je logt opnieuw in; je gegevens staan in je account.

Zolang een toestel nog de oude installatie heeft, ziet het in **Profiel** een melding “Netter bovenaan het scherm” met de stappen.

*Eerlijk:* dit is gebaseerd op Apple’s advies en op meldingen van andere ontwikkelaars; ik kan het niet op een echte iPhone/iPad zien. Is de bovenkant na opnieuw installeren nog niet goed, stuur me dan een screenshot.

## 2. Gewasiconen
Eigen SVG-iconen in één stijl voor **alle 50 standaardgewassen** (36 basis-iconen plus kleur- en vormvarianten, zoals geel/groen courgette, Galia/Cantaloupe, Lollo Rossa, butternut, hete peper). Ze vervangen de emoji in kaarten, chips, kalender, tijdlijn, seizoenswiel, buren-netwerk, oogstverwachting, zaaddoos en beheer. Zie `gewasiconen-overzicht.png`.
* Ik kon geen bestaande iconenset downloaden (mijn omgeving blokkeert externe sites), dus ik heb ze zelf getekend. Daardoor zijn er ook geen licentie-eisen.
* Zelf toegevoegde gewassen zonder icoon houden hun emoji. De gegevens (het veld `emoji`) blijven ongewijzigd.
* **Testlab → Gewasiconen**: overzicht en een schakelaar “Emoji gebruiken” als je liever terug wilt.

## 3. Uitlegteksten gecorrigeerd
| Tekst | Probleem | Nu |
|---|---|---|
| Installeren op het beginscherm | Verouderd: in iOS 26/27 zit **Deel** achter **⋯**; “Open als web-app” moet aan; iPad werkt anders | Nieuwe uitleg met iPhone/iPad-tabs en de juiste stappen |
| Rondleiding stap 4 | Beloofde dat zaaien niet vóór de nachtvorst gebeurt (alleen uitplanten/afharden wacht) | Klopt nu met de planning |
| Rondleiding stap 5 / 8 | Noemde “50 gewassen” (aantal kan door beheer wijzigen) en “meldingen aanzetten” | Neutraal |
| Meldingen | Beloofde achtergrondmeldingen; die zijn er nog niet | Zegt: zolang de app open is |
| Balkon-tip | “Minstens 10 liter” voor elk gewas, terwijl de kennisbank per gewas een potmaat geeft (tot 50 L) | Verwijst naar *Potmaat* |
| “Zaai 0 cm diep” (aardbei, tijm) | Onzin bij lichtkiemers | “Strooi het zaad op de grond en druk licht aan” |
| Testlab-verhaal | Noemde de knop “Start deze plant”; die heet “Plant starten” | Aangepast |

**Tekstcontrole (nieuw, Testlab → Tekstcontrole).** Draait op de echte gegevens van jouw app en controleert: NL/EN gelijk · knopnamen tussen “aanhalingstekens” bestaan echt · verouderde namen · getallen kloppen met de planning · de rondleiding vindt haar knoppen · de kennisbank spreekt zichzelf niet tegen (bijv. “3-4 weken” tegenover 35 dagen) · de planning past bij de oogstkalender · elk gewas heeft een icoon. **Kopieer rapport** geeft platte tekst om door te sturen.
In mijn eigen gegevens zie ik al twee verdachten: **Rucola** (tekst “3-4 weken”, planning 35 dagen) en **Prei – Herfst/Winter** (planning rekent ± 110/150 dagen, de oogstkalender zegt september–november). Pas die zo nodig aan in *Beheer → Groenten*.

## 4. Logica-controle
Gevonden en opgelost: statusbalk-ruimte op iPad liggend · `100dvh`-hoogtes · dubbele “Profiel aanpassen” (knop in de kaart én rij eronder) · een plant opende op het laatst gekozen tabblad van een *andere* plant (nu altijd op “Plan”) · de teksten hierboven.
Opgemerkt, niet aangepast: een uitplant-stap die nog op de vorst wacht staat ook onder “Vandaag te doen”, zonder vinkje (alleen een sneeuwvlok).

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). Je `js/config.js` zit er niet in.
2. Open de app → **Profiel → Versie & verversen → Volledig verversen**. Onderaan staat **Versie 2.4.0**.
3. Installeer de app opnieuw op je beginscherm (zie 1).
4. Appwrite: niets te doen.
Zorg dat 2.3.1 eerder is geüpload (`index.html` verwijst ook naar die bestanden).

## Wat is getest en wat niet
**Getest** (165 controles, headless Chromium): de opmaak met een letterlijke kopie van de relevante `app.css`-regels en een nagebootste statusbalk-zone (iPhone 47 px, iPad 24 px, desktop 0 px, licht en nacht): voor/na, naadloze bovenrij, zachte blur, geen overlap, geen dubbele ruimte · alle 50 iconen geldig en op elke plek vervangen (inclusief dubbelzinnige emoji zoals 🥬 en 🌱) · iOS-uitleg · de tekstcontrole met opzettelijk foute teksten · pakket (laadvolgorde, offline-lijst).
**Niet getest:** een echte iPhone/iPad (de statusbalk zelf, ook of het opnieuw installeren het gewenste effect geeft) · de volledige app (mijn werkomgeving is opnieuw leeggemaakt; de nieuwe onderdelen zijn getest in een nagebootste app met dezelfde structuur) · de “Tekstcontrole” op jouw echte teksten; die draai je zelf.

**Een volledige UX/UI-doorloop van alle schermen kan ik alleen met jouw bestanden.** Voeg een ZIP van je repository toe (GitHub → Code → Download ZIP), dan loop ik elk scherm langs op iPhone, iPad en desktop.
