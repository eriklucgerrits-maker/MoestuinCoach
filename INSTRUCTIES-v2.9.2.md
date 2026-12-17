# Moestuinvriendje 2.9.2 – reparaties na de doorloop van de Zaaiplanner

## Eerst: wat dit wel en niet is
Je vroeg om de **hele** app door te lopen op logica en vindbaarheid. Dat kan ik **nog niet**: ik heb van je repository alleen de planner-bestanden, `index.html`, `sw.js`, `history.js`, `version.js`, `i18n11.js`, `ext8.css` en de instructies van 2.9.1 gezien, niet `views-main.js`, `app.css` en de rest. Wat ik niet heb gezien, heb ik niet beoordeeld.
Deze versie is wel de doorloop van wat ik **wel** heb: de **Zaaiplanner**, gelezen in je echte `planner.js`. Alleen dat deel is hier gerepareerd.
`planner.js` en `i18n11.js` zijn **niet gewijzigd**. De reparaties staan in drie nieuwe bestanden die erna laden. Zet je ze weg, dan werkt alles weer als 2.9.1.

## Wat ik vond en nu heb opgelost
| # | Bevinding | Oplossing |
|---|---|---|
| 1 | De planner was slecht **vindbaar**: op Home alleen als er iets te doen was (of geen plan en ≤ 2 planten); in Profiel stond hij onder Bronnen en Melden | Home en **Mijn tuin** hebben nu altijd een ingang *Zaaiplanner* (op Home alleen als de planner-kaart er niet al staat, nooit twee). In Profiel staat hij nu **boven** Bronnen en Melden |
| 2 | **Vijf knoppen** per moment (ook op Home), 36 px hoog | Per moment zie je **Nu starten** en **Meer**. Onder *Meer*: 1 week later, Datum wijzigen, Klaar, Verwijderen. Knoppen in de planner zijn nu ≥ 44 px |
| 3 | **Verwijderen met één tik**, vlak naast Klaar | Eerst *Zeker weten?* (rood omlijnd); pas een tweede tik binnen 4 seconden verwijdert. *Verwijderen* staat bovendien apart aan de andere kant |
| 4 | "Tijd om te **zaaien**" op Home, in de melding en in het agenda-alarm, ook bij struiken die je als plant koopt | Nu *Tijd om te zaaien of te planten* (ook *Komende zaai- en plantmomenten* en de knoppen *Zaaien en planten plannen*), in 5 talen |
| 5 | Drie even zware knoppen in de kop van een gewaspagina | *Waarom dit advies?* is nu een rustige tekstknop; *Plan dit gewas* blijft de zichtbare actie. Dat is een stijlwijziging op de klasse `.swhy` (mijn eerdere `sources.js`); **kijk of het bij jou klopt** |

## Wat ik zie maar **niet** heb opgelost
* **De plek van een plant** staat alleen op de plantpagina, niet in *Mijn tuin*. Ik ken de plantkaarten daar niet. Stuur een screenshot van *Mijn tuin*, dan voeg ik hem toe.
* **De naam “Zaaiplanner”** dekt nu zaaien én planten. Ik heb hem niet hernoemd (dat raakt alle teksten in 5 talen); zeg het als je liever *Zaai- en plantplanner* wilt.
* **Het hele Profielscherm** is een lange lijst op laadvolgorde. Een herindeling per taak (Account · Beveiliging · App · Kennis) vraagt dat ik de hele pagina zie.
* Vier schermen met overlappende gegevens (*Slim zaaiadvies*, de kalender, de planner, *Waarom dit advies?*) en wisselende namen (*Gewassen*, *Groenten*, *Planten*; *Kennis*, *Kennisbank*; *Plan*, *Zaaiplanner*). Dat is een vermoeden uit de teksten die ik schreef; ik kan het pas bevestigen met de echte schermen.
* Of een scherm een **focusval** heeft (toetsenbord in pop-ups), dus of de pop-up de focus vasthoudt, kan ik zonder `ui.js` niet nagaan.

## Voor de volledige doorloop heb ik nodig
Een **ZIP van je repository** (GitHub → Code → Download ZIP) in dit gesprek. Dan loop ik de reizen na (eerste keer openen, plant starten en volgen, gewas opzoeken, plannen, delen, profiel en beveiliging, beheer, een fout of lege toestand) op iPhone, iPad en desktop, in licht en nacht, met screenshots, en lever een lijst op belang plus de fixes.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen**. Versie **2.9.2**.
3. Appwrite: niets te doen.
Nieuw: `js/ux-fix.js`, `js/i18n12.js`, `css/ext9.css`. Bijgewerkt: `index.html` (3 regels erbij, versienummers), `sw.js` (cache `moestuin-v16`; ook `icons/apple-touch-icon.png` staat nu in de offline-lijst), `js/version.js`, `js/history.js`.

## Controleer dit zelf (ik kon het niet)
1. **Home zonder taken:** staat de ingang *Zaaiplanner* onder de weerkaart? Met taken: staat de kaart *Tijd om te zaaien of te planten* er en geen tweede ingang?
2. **Mijn tuin:** staat de ingang direct onder de titel? (Zo niet: onderaan de pagina.)
3. **Een moment in de planner:** zie je alleen *Nu starten* en *Meer*? Werkt *Meer* → *Datum wijzigen*, *Klaar*, *1 week later*? Vraagt *Verwijderen* eerst *Zeker weten?*
4. **Profiel:** staat de planner boven *Bronnen & betrouwbaarheid*?
5. **Gewaspagina:** is *Waarom dit advies?* nu een rustige tekst en *Plan dit gewas* de duidelijke knop?

## Getest en niet getest
**Getest** (49 controles, in een nagebootste app die de **markup en acties van je echte `planner.js` nabootst**, niet het bestand zelf): rijen (twee zichtbare knoppen, vier onder *Meer*, elke actie precies één keer, juiste actie en juist moment bij elke knop, afgeronde rij, ≥ 44 px, opnieuw tekenen zonder dubbelen en zonder eindeloze lus), verwijderen met bevestiging (eerste tik, tweede tik, na 4 seconden terug, andere rij), de ingangen (Home met en zonder planner-kaart, Mijn tuin, Profielvolgorde, niet dubbel, geen planner = niets), de gewaspagina, de teksten in 5 talen (inclusief `{names}`/`{crop}`), geen overloop op 320–1200 px (licht en nacht) en het pakket.
**Niet getest:** je echte app en je echte `planner.js` (mogelijk wijkt de markup af); een echte iPhone of iPad; en alles wat ik niet heb gezien. De vertalingen zijn niet door een moedertaalspreker nagelopen.
