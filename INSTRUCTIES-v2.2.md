# Moestuinvriendje 2.2 – compact weer, rondleiding, persoonlijk profiel, delen, demo

## Wat is nieuw
1. **Weerkaart compacter**: de 5-daagse voorspelling staat nu **naast** de temperatuur (in mijn test ruim 40% lager: 177 → 100 px), in licht en nacht, van 320 px tot desktop.
2. **Rondleiding bij de eerste keer** (9 stappen): donkere achtergrond, de besproken knop licht op, een tekstwolkje met **Overslaan · Terug · Volgende** en voortgangsstipjes. Ze loopt Home, Mijn tuin, Nieuwe plant, Ontdek, Inzicht, Plantendokter en Profiel langs en navigeert zelf mee. Escape en pijltoetsen werken ook.
   * Start vanzelf **één keer** voor nieuwe gebruikers (profiel jonger dan 3 dagen). Bestaande accounts, zoals het jouwe, zien haar dus niet vanzelf; start haar via **Profiel → Rondleiding opnieuw starten** of via de Demo & test-kaart.
   * “Gezien” wordt in de accountvoorkeuren bewaard, dus ook op een ander apparaat komt ze niet terug. In de demo-modus start ze niet vanzelf.
3. **Persoonlijk profiel** (Profiel → *Aanpassen*): **profielfoto** (camera of kiezen, vierkant bijgesneden), naam, korte omschrijving en **eigen kleur** (Salie, Terracotta, Blauw, Paars, Roze, Goud; werkt in licht én nacht). De foto verschijnt rechtsboven in de balk en in Profiel.
4. **Voortgang delen**: Profiel → *Deel je voortgang*, de knop **Delen** in Inzicht, en een deelknop naast de naam op elke plantpagina. De app tekent een plaatje (1080 × 1350) met je plantvriendje en cijfers (planten, oogsten, reeks, taken). Je kiest wat erop komt: naam, foto, plantnamen.
   * **Delen…** opent het deelmenu van je telefoon (WhatsApp, Instagram, Berichten, enz.) met het plaatje.
   * **Afbeelding opslaan** voor zelf plaatsen. **WhatsApp, Facebook, X, LinkedIn, E-mail** delen een tekst met link (via een link kan alleen tekst mee; Instagram heeft geen deel-link, gebruik daar *Delen…*).
   * Niets wordt verstuurd tot jij zelf tikt. Het plaatje wordt op je eigen apparaat gemaakt.
5. **Demo starten in één tik**: *Beheer → Instellingen*, het Testlab en Profiel (voor beheerders/testers) hebben nu de kaart **Demo & test**. **Start demo** opent een aparte demo met voorbeeldtuin, los van je echte gegevens. In de demo: *Voorbeeldtuin opnieuw laden* en *Terug naar echte gegevens*.

## Bijwerken (zelfde als vorige keer)
1. Pak de zip uit.
2. GitHub-repository → **Add file → Upload files** → sleep de **inhoud** van de map erin (`index.html`, `sw.js`, `css`, `js`, `tools`). Je `js/config.js` zit er niet in. **Commit changes**.
3. Open na ± 1 minuut de app → **Profiel → Versie & verversen → Volledig verversen** (of tik op *Nu bijwerken* als de updatemelding verschijnt). Onderaan Profiel staat dan **Versie 2.2.0**.
4. **Geen aanpassing in Appwrite nodig**: geen nieuwe tabellen, kolommen of functies. Persoonlijke voorkeuren staan in de standaard accountvoorkeuren van Appwrite.

> `index.html` en `sw.js` zijn vervangen en laden nu ook de nieuwe bestanden. Heb je 2.1 nog niet geüpload (`refresh.js`, `plantid.js`, `i18n3.js`, `ext.css`)? Doe dat eerst, anders mist de app die onderdelen.

## Zo test je het
| Onderdeel | Hoe |
|---|---|
| Weer | Home: voorspelling naast de temperatuur. Draai je telefoon en kijk ook in nachtmodus. |
| Rondleiding | Profiel → *Rondleiding opnieuw starten*. Test *Volgende*, *Terug*, *Overslaan* en de laatste knop *Aan de slag*. |
| Rondleiding als nieuwe gebruiker | Maak een nieuw account (bijv. `jij+test2@mail.nl`) → na de onboarding start ze vanzelf. |
| Profiel | Profiel → *Aanpassen*: kies een foto, naam, omschrijving, kleur. Wissel naar nachtmodus: de kleur past zich aan. |
| Delen | Profiel → *Deel je voortgang*. Probeer *Delen…* op je iPhone en kies WhatsApp of Instagram. |
| Demo | Beheer → Instellingen → **Start demo**. Terug via de link bovenin of *Terug naar echte gegevens*. |

## Wat is getest en wat niet
**Getest** (nagebootste app met dezelfde HTML-structuur en publieke contracten als de echte app; 135 controles): weerkaart op 7 breedtes in licht en nacht, profiel (foto, kleur, omschrijving, voorkeuren lokaal én via Appwrite-accountvoorkeuren, samenvoegen zonder iets te overschrijven, offline), het plaatje (pixels, cijfers, schakelaars, deelmenu, opslaan, links, kopiëren), alle 9 rondleidingsstappen op iPhone-, iPad mini- en desktopformaat (wolkje in beeld, markering om het doel, navigatie, toetsen, geen klikken/scrollen eronder), eenmalig starten, demo-kaart en autostart, NL/EN.

**Niet getest:**
* **De volledige app zelf.** Mijn werkomgeving was gereset en ik had je bestanden niet meer. De nieuwe onderdelen hangen zich aan de bestaande schermen via vaste elementen (zoals de weerkaart, de menubalk en het profielblok). Mocht iets er in de echte app anders uitzien of op een andere plek staan, stuur een screenshot.
* **Een echte iPhone/iPad**: het native deelmenu (met Instagram), de camera voor de profielfoto en het oplichten van de onderbalk bij de rondleiding.
* **Foto's opslaan in Appwrite Storage voor de profielfoto**: dat gebruikt dezelfde route als de plantfoto's, maar is niet tegen een echte server geprobeerd.
* **Een complete UX/UI-doorloop** van alle schermen. Dat kan alleen met jouw bestanden: voeg `moestuinvriendje-update-v2.zip` en `moestuinvriendje-update-2.1.zip` (of een ZIP van je repository via GitHub → Code → Download ZIP) toe aan het gesprek, dan loop ik elk scherm langs op iPhone, iPad en desktop.
