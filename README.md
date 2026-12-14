# 🌱 Moestuinvriendje – versie 2 (design, kennisbank, inzichten, Testlab)

Dit is een **update-pakket**: alleen de bestanden die veranderd zijn. `js/config.js` (jouw endpoint en project-ID), `appwrite/setup.mjs`, de Appwrite-functions en de GitHub-workflow zitten er bewust **niet** in en blijven ongemoeid.

## Wat is nieuw

* **Nieuw ontwerp (Liquid Glass-taal)**: zwevende glazen tabbalk met aparte Noodhulp-knop (iPhone/iPad mini), glazen zijbalk (iPad liggend/desktop), grote titels die bij scrollen in de balk landen, terug-knop, bottom sheets die je naar beneden kunt vegen, capsule-knoppen, eigen SVG-iconen, vloeiende paginaovergangen (View Transitions).
  *Eerlijk over “iOS 27.2”*: ik bouw met de Liquid Glass-designtaal zoals Apple die sinds iOS 26 hanteert en in iOS 27 verfijnt (leesbaarder glas, donkerder randje, helderder highlights, gebruikersschuif voor transparantie). Een webapp kan het systeemmateriaal niet 1-op-1 gebruiken; het is een zorgvuldige CSS-benadering.
* **Knoppen vallen niet meer uit hun vak**: knoppen groeien mee of laten tekst afbreken, rijen wrappen. Een automatische controle loopt alle schermen langs op iPhone, iPad mini, iPad liggend en desktop, licht én nacht (0 overschrijdingen bij oplevering).
* **Nachtmodus**: Profiel → Thema: *Auto* (volgt je toestel) · *Licht* · *Nacht* · *Avond* (20:00–07:00). Snelknop (maan/zon) in de balk. Schuif **Glas** van helder naar getint (zoals de transparantieschuif van iOS 27).
* **Navigatie**: Home · Mijn tuin (Actief / Afgerond / Zaaddoos) · Ontdek (Kalender / Gewassen) · Inzicht · Profiel, plus Noodhulp.
* **Kennisbank (50 gewassen, NL/EN)**: per gewas intro, rasomschrijving, moeilijkheid, pH, voedingsbehoefte, potmaat, opbrengst, herhaalzaai, plantfamilie + wisselteelt, plagen & ziekten met aanpak (21 problemen), bewaren, gebruik en weetje. Seizoensbalk, kerngegevens en buren op de gewaspagina (`#/crop/<id>`).
* **Inzichten**: seizoenswiel (elke ring = plant, vandaag-streep, vorstband), tuintijdlijn (Gantt), oogstverwachting (6 maanden), activiteit + reeks, gezondheid, plantfamilies met wisselteelt, buren-netwerk (groen/rood) en slim zaaiadvies.
* **Testlab** (Profiel → Testlab): tijdreizen (testdatum), voorbeeldtuin laden (9 planten in verschillende fases, zaden, foto’s), 17 gebruikersverhalen als checklist, en data wissen.

## Bijwerken op GitHub

1. Pak de zip uit.
2. Open je repository → **Add file → Upload files** en sleep de **inhoud** van de uitgepakte map erin (`index.html`, `sw.js`, `manifest.webmanifest`, mappen `css`, `js`, `icons`, `appwrite`, `tools`). Bestanden met dezelfde naam worden vervangen. **Commit changes**.
3. Wacht ± 1 minuut, open de site en ververs hard (iPhone-app: sluit hem helemaal en open opnieuw).
4. Open in de app **Profiel → Beheer → Instellingen → Standaardgewassen bijwerken**. Dit zet de 50 gewassen met de nieuwe kennisbank in Appwrite. Er zijn **geen nieuwe tabellen of kolommen** nodig. (Overschrijft eigen wijzigingen aan die 50 gewassen; zelf toegevoegde gewassen blijven.)

## Testen

| Wat | Hoe |
|---|---|
| **Los testen zonder je echte gegevens** | Open de site met `?demo=1` achter de URL, bv. `…/moestuinvriendje/?demo=1`. Je krijgt de demo-modus met de knop **Testaccount met voorbeeldtuin**. Alles blijft in die browser; je Appwrite-data blijft onaangeroerd. Terug met `?demo=0` of de link in de balk. |
| **Tijdreizen** | Testlab → Testdatum: ±1/7/30 dagen of kies een datum. Taken, “te laat”, vorstwacht (16 mei), kalender en inzichten volgen die datum. Oranje balk toont dat het actief is. Het echte weer blijft echt. |
| **Voorbeeldtuin** | Testlab → Voorbeeldtuin laden. Zet de datum op 8 mei en maakt o.a. een te late plant, een dorstige, een oogstklare, een afgeronde, plus 6 zaadzakjes en 5 foto’s. |
| **Gebruikersverhalen** | Testlab → Gebruikersverhalen: per verhaal stappen + verwacht resultaat + knop Open + vinkje (blijft bewaard). |
| **Data wissen** | Testlab → *Wis mijn plantdata* (planten, logboek, foto’s, zaden, AI-vragen van jouw account; profiel blijft) of *Wis alles en begin opnieuw* (ook profiel, testdatum en vinkjes; je wordt uitgelogd). Wist alleen jouw eigen rijen. |
| **Testaccount op de echte omgeving** | Maak een tweede account (bv. `jij+test1@mail.nl`) en geef het in Appwrite (Auth → gebruiker → Labels) het label `tester`. Dat account ziet het Testlab zonder beheerrechten. Admins zien het Testlab altijd. |

## Tests die ik heb gedraaid (headless Chromium + Node)
```
node tools/test_engine.js      # planning-engine (19 controles)
node tools/check_i18n.js       # NL/EN-sleutels compleet
python tools/e2e_flows.py      # gebruikersverhalen in demo-modus (53 controles)
python tools/e2e_audit.py      # knoppen/overloop-audit: 4 formaten x licht/nacht x 21 schermen + 3 sheets
node tools/mock_appwrite.js &  python tools/e2e_appwrite.py   # Appwrite-pad tegen een nagebootste server
```
(Alle e2e-tests verwachten `python -m http.server 8765` in de projectmap.)

## Wat niet getest is
* Een **echte Appwrite-server**: alleen tegen mijn eigen nabootsing (zonder rechtenmodel). Wissen/bijwerken gebruiken dezelfde calls als de rest van de app, maar test het eerst met een testaccount.
* **Echte iPhone/iPad**: camera, Safari-gedrag, haptiek. Emoji (gewasiconen) rendert in mijn testomgeving als vierkantjes; op Apple-toestellen zijn het gewone Apple-emoji.
* Excel-import/-export (CDN), AI-foto-analyse met een echt model, pushmeldingen (volgt in een latere fase).
* De vloeiende paginaovergangen en het wegvegen van sheets zijn handmatig te beoordelen op een echt toestel.

## Technische notities
* Kennisbank staat in het bestaande JSON-veld van de tabel `crops` (±2,4 KB per gewas, limiet 20 000): geen schemawijziging.
* Nieuwe CSV-kolommen (Beheer → Groenten → CSV): `family, difficulty, ph, feeder, pot_l, succession, problems, desc_*, intro_*, storage_*, use_*, fun_*, yield_*`. Een lege cel bij import = ongewijzigd.
* `python tools/build_seed.py` bouwt `js/seed.js`, `appwrite/seed/crops.json` en `crops.csv` opnieuw uit `tools/build_seed.py` + `tools/seed_extra.py`.
