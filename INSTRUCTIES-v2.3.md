# Moestuinvriendje 2.3 – Planten scanner, uitloggen in Profiel, inlogscherm

## Wat is er veranderd
1. **Plantendokter heet nu “Planten scanner”.** Overal waar de naam stond (menu, ronde knop onderaan, zijbalk, Home-kaart, rondleiding, statuskaart in Beheer) staat nu *Planten scanner*. De Home-kaart heet **Scan een plant**.
   * Alleen de **herkenning** (“Welke plant?”) is zichtbaar. Het tabblad **“Wat is er mis?”** (gezondheid/diagnose), de knop *Controleer de gezondheid* na een scan en de knop *Noodhulp voor deze plant* op de plantpagina zijn **verborgen**. Er is niets verwijderd.
   * In het Testlab is het verhaal “Plantendokter” vervangen door “Planten scanner”.
2. **Uitloggen bovenaan in Profiel**, direct onder je naam en e-mailadres, naast **Aanpassen**. De oude rij onderaan is weggehaald.
3. **“Doorgaan met Google / Apple” en de streep “of” zijn van het inlogscherm gehaald.** Inloggen, account maken, “Wachtwoord vergeten?” en de demo-link blijven.
4. Extra: op heel smalle schermen (320 px) kon het inlogscherm iets breder zijn dan het scherm; dat is gecorrigeerd.

## Bijwerken (zelfde stappen als eerder)
1. Pak de zip uit.
2. GitHub-repository → **Add file → Upload files** → sleep de **inhoud** van de map erin. Je `js/config.js` zit er niet in. **Commit changes**.
3. Open na ± 1 minuut de app → **Profiel → Versie & verversen → Volledig verversen**. Onderaan staat dan **Versie 2.3.0**.
4. **In Appwrite hoef je niets te doen.** De plant-doctor-functie blijft werken zoals nu.

Zorg dat 2.2 eerder is geüpload (`index.html` verwijst ook naar die bestanden).

## Terugzetten (als je het later weer wilt)
Bovenin `js/tweaks.js` staan twee vlaggen:
```js
const SHOW_HEALTH = false;   // true = "Wat is er mis?" (foto-diagnose) komt terug
const SHOW_OAUTH = false;    // true = "Doorgaan met Google/Apple" komt terug
```
Zet er `true` van en upload het bestand opnieuw. Google/Apple werken pas als je ze eerst in Appwrite instelt (Auth → Settings → OAuth2-providers).

## Wat is getest en wat niet
**Getest** (nagebootste app met dezelfde structuur als de echte; 116 controles): inlogscherm op 4 breedtes in licht en nacht (geen Google/Apple, geen losse “of”, rest blijft), uitlogknop op 7 breedtes in licht en nacht (onder naam en e-mail, binnen de kaart, ook bij een heel lange naam en e-mailadres, één tik = uitgelogd, alleen op Profiel), scannerpagina (alleen herkenning, ook als er eerder “diagnose” was gekozen, oude knoppen werken niet meer), overal de nieuwe naam in NL en EN, rondleiding en Testlab.

**Niet getest:**
* **De volledige app zelf** (ik heb je bestanden niet in mijn werkomgeving). De aanpassingen zoeken vaste elementen op (inlogkaart, profielkaart, scannerpagina). Staat iets anders dan verwacht, stuur een screenshot.
* **Een echte iPhone/iPad.**
