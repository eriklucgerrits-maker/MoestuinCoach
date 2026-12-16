# Moestuinvriendje 2.8.1 – herstel van de Tekstcontrole

## Wat ik wel en niet kon zien
* Ik zie **jouw rapport**, niet jouw bestanden of gegevens: niet `textcheck.js` zoals het nu bij jou staat, niet de teksten `lab.accountLive` en `plant.doctorLog`, niet de 18 ontbrekende vertalingen en niet de gegevens van je gewassen.
* Daarom **vervang ik geen bestanden van jou**. Het nieuwe `js/textfix.js` laadt na `textcheck.js`, omhult de controles en herstelt twee teksten. Zet je het weg, dan werkt alles weer als in 2.8.
* `index.html` en `sw.js` zijn opnieuw opgebouwd uit mijn 2.8-lijst (65 bestanden, cache `moestuin-v13`). Heb je daar zelf iets in aangepast, neem dat dan over.

## Je rapport, regel voor regel
| Melding | Wat het is | Wat ik deed |
|---|---|---|
| `sh.text.garden`, `sh.text.plant` (NL + EN): zin eindigt zonder leesteken | **Fout-alarm.** Deze delen-teksten eindigen bewust op `#Moestuinvriendje`. | De controle slaat teksten over die op een #hashtag eindigen. |
| `lab.accountLive`: “tester” (NL + EN), `pe.err404`: “photos” | **Fout-alarm** (aanname bij “tester”, zie onder). Dat zijn geen knoppen: “photos” is de naam van de fotomap in Appwrite. | Een woord tussen aanhalingstekens dat één klein-letterwoord is (“tester”, “photos”) geldt niet meer als knopnaam. Een echte knopnaam met hoofdletter, zoals “Start deze plant”, wordt nog wel gemeld. |
| `plant.doctorLog`: “Plantendokter” / “Plant doctor” | **Echte tekstfout.** | Vervangen door “Planten scanner” / “Plant scanner” (en door de Duitse, Franse en Spaanse naam als die tekst de oude naam bevat). De rest van de tekst en `{…}` blijven staan. |
| Framboos, Braam, Rode bes, Zwarte bes, Kruisbes, Blauwe bes: geen zaaimaanden | **Fout-alarm.** Je koopt struiken als plant; ze hebben uitplantmaanden, geen zaaimaanden. | Gewassen zonder zaai- maar mét uitplantmaanden worden hier niet meer gemeld. Een gewas zonder beide wordt nog wel gemeld. |
| Talen: 18 teksten vallen terug op het Engels (DE, FR, ES) | **Echt**, maar ik zie de 18 sleutels niet (zie onder). | Google/Apple-teksten vertaald; nieuwe knop om de rest te verzamelen. |
| Planning past bij de oogstkalender (12 regels) | **Echte afwijkingen in je gewasgegevens.** Daar mag ik niet blind aan draaien. | Elke regel krijgt nu de duiding uit de bronnen, zodat je kunt zien welke kant er niet klopt. |

Verwacht na de update, in jouw app: **0 fouten** en **15 waarschuwingen** (was 25): de 12 planningsregels, nu met een duiding, plus de 3 taalregels (DE, FR, ES). Die taalregels melden dan nog **16** teksten per taal in plaats van 18. In mijn testomgeving, die jouw rapport nabootst, kwam ik op dezelfde verbetering uit.

## De 12 planningsregels: mijn lezing (jij beslist)
Uit de bronnen van 2.7.1 en de De Bolster-gegevens van 2.8. Een wijziging doe je in **Beheer → Groenten**.
| Gewas | Wat de bronnen zeggen | Waarschijnlijke oorzaak | Suggestie |
|---|---|---|---|
| Prei – Herfst (3 regels) en Prei – Winter (2) | oogst juli–maart | Planning (juli–september) klopt met de bronnen; de oogstmaanden van het gewas (sep–nov, nov–mrt) zijn te smal. Alleen Prei – Herfst met voorzaaien in februari → juni is een maand vroeg. | Oogstmaanden verbreden, of het voorzaaien in februari weghalen. |
| Boerenkool | oogst augustus–maart (De Bolster Darkibor: aug–nov; gangbaar: okt–mrt) | Augustus klopt met Darkibor; de kalender (okt–feb) is smaller. | Augustus en september bij de oogstmaanden zetten. |
| Rode biet | oogst juni–november; 8–14 weken tot oogst | Voorzaaien in maart → mei ligt op de vroege rand (jonge bietjes). | Mei toevoegen of accepteren. |
| Sla – IJsberg | oogst april–oktober (sla in het algemeen, 40–70 dagen) | Planning klopt met de bronnen voor sla in het algemeen; de kalender (jun–okt) is smaller. Of IJsberg trager is dan sla in het algemeen, staat niet in mijn bronnen. | Oogstmaanden verbreden, of het voorzaaien in februari weghalen. |
| Pompoen – Oranje | oogst september–oktober; 100–160 dagen | Planning (juli) gebruikt het korte uiteinde. | `harvest_days` richting ± 150 (half april + 150 dagen = half september). Mijn rekensom, geen bron. |
| Tomaat – Cherry korte plant | oogst juli–oktober | Planning (mei) is te vroeg: `harvest_days` lijkt te laag. | Voorzaaien half maart → juli is ± 110–120 dagen. Mijn rekensom, geen bron. |
| Knolvenkel, Veldsla | **geen bron** in 2.7.1 | Kan ik niet beoordelen. | Ik zoek er bronnen voor als je dat wilt. |

## De 18 vertalingen
Ik vertaalde `auth.google` en `auth.apple`. De andere sleutels zie ik niet; de controle noemt alleen de eerste vier (`auth.google`, `auth.apple`, `auth.forgotSub`, `auth.forgotSend`). *Mijn vermoeden (niet gecontroleerd):* het zijn oude inlogteksten van vóór 2.3 en 2.5, toen Google/Apple en de oude “wachtwoord vergeten” verdwenen.
**Zo krijg ik ze:** Testlab → Tekstcontrole → **Kopieer ontbrekende vertalingen** en plak het resultaat in je volgende bericht; ik vertaal ze dan. De knop telt de teksten in onderdelen die al (deels) vertaald zijn en kan daardoor een ander aantal geven dan de controle.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.8.1**.
3. Testlab → Tekstcontrole → **Controleer teksten**, dan **Kopieer rapport** en stuur het naar me.
4. Appwrite: niets te doen.

## Getest en niet getest
**Getest** (43 controles): een testomgeving die letterlijk de meldingen uit jouw rapport teruggeeft (5 fouten, 25 waarschuwingen). Daarin: 5 fouten → 0, alle 12 planningsregels met duiding in 5 talen, echte fouten blijven gemeld (een zin zonder leesteken, een echte ontbrekende knop), de tekstreparatie in 5 talen zonder bestaande vertalingen te overschrijven, de knop voor ontbrekende vertalingen, dubbel laden, geen bronnen-module, pakket.
**Niet getest:**
* **Jouw echte app en jouw `textcheck.js`.** Ik heb de meldingsteksten gespiegeld; verschilt jouw versie daarvan, dan werkt een filter misschien niet. Stuur dan het nieuwe rapport.
* **De aanname bij “tester”:** ik ga ervan uit dat dit het Appwrite-label is en geen knop. Klopt dat niet, stuur dan de tekst van `lab.accountLive`.
* De Duitse, Franse en Spaanse oude naam in `plant.doctorLog`: ik zie de tekst niet en vervang een paar gangbare vormen. De controle zelf kijkt alleen naar NL en EN.
* De planningsduiding is zo goed als de bronnen; die zijn niet door een vakexpert beoordeeld.
