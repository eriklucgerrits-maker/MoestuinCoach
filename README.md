# 🌱 Moestuinvriendje – PWA voor moestuinieren

Een persoonlijke digitale moestuincoach: van zaadje tot oogst, voor iPhone, iPad en desktop.
Gewone HTML/CSS/JS (geen build-stap), backend op **Appwrite**, AI-plantendokter via een **OpenAI-compatibel endpoint** (OpenAI óf gratis/open-source zoals Ollama).

## Direct proberen (demo-modus, zonder Appwrite)

```bash
cd moestuinvriendje
python3 -m http.server 8080      # of: npx serve .
# open http://localhost:8080
```

Zonder configuratie draait de app in **demo-modus**: alle data staat lokaal in de browser (localStorage + IndexedDB voor foto's), de 50 gewassen zitten ingebouwd, de plantendokter gebruikt een offline kennisbank. De demo-gebruiker is automatisch beheerder, zodat je het hele Beheerpaneel kunt uitproberen.
Voor installeren op het beginscherm en pushmeldingen is **HTTPS** nodig (localhost telt als veilig).

## Appwrite koppelen (productie)

1. **Project** maken in Appwrite (Cloud of self-hosted). Voeg onder *Overview → Platforms* een **Web-platform** toe met je domein (en `localhost` om te testen).
2. **API-sleutel** maken (alleen voor het setup-script) met scopes voor databases/tables, columns, indexes, rows, buckets en users.
3. Setup draaien (Node 18+, geen npm-pakketten nodig):
   ```bash
   node appwrite/setup.mjs --endpoint https://cloud.appwrite.io/v1 --project <PROJECT_ID> --key <API_KEY> --admin-email jij@mail.nl
   ```
   Dit maakt database `moestuin`, 9 tabellen (met kolommen, indexen en rechten), bucket `photos`, importeert de 50 gewassen en geeft jouw account het label `admin`. Herhaalbaar. Op een oudere self-hosted Appwrite valt het script automatisch terug op de legacy *databases/collections*-API.
   (Heb je nog geen account? Maak er eerst een in de app en draai het script dan opnieuw met `--admin-email`, of zet in de console bij de gebruiker het label **admin**.)
4. **Verbinding invullen**: in de app via *Profiel → Verbinding* (wordt lokaal bewaard) of vast in `js/config.js` (`endpoint`, `projectId`).
5. Optioneel: **Google/Apple-login** aanzetten onder *Auth → Settings*; **SMTP** instellen voor wachtwoord-herstelmails.

> **iOS-tip:** Safari blokkeert cookies van andere domeinen. De app gebruikt daarom hetzelfde `localStorage`-sessiemechanisme als de officiële Appwrite-SDK, maar het is het stabielst als Appwrite op een subdomein van je app draait (bv. `appwrite.jouwdomein.nl` + `app.jouwdomein.nl`).

Hosten kan op elke statische HTTPS-host (Appwrite Sites, Netlify, Cloudflare Pages, GitHub Pages…); upload de map zoals hij is.

## AI-plantendokter (foto-scanner)

| Modus | Wanneer | Instellen |
|---|---|---|
| `proxy` (aanbevolen) | Appwrite gekoppeld | Deploy `appwrite/functions/plant-doctor`, Execute access = *Users*, variabelen `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`. De sleutel blijft op de server. |
| `direct` | alleen lokaal testen | *Profiel → Verbinding*: modus `direct`, base URL `http://localhost:11434/v1`, model `llama3.2-vision`. |
| `demo` | niets ingesteld / fout | Ingebouwde kennisbank (12 veelvoorkomende problemen) op basis van je vraagtekst; de foto wordt dan **niet** geanalyseerd en dat staat ook zo in het scherm. |

**Gratis en open source:** draai [Ollama](https://ollama.com) (of LM Studio / vLLM) met een vision-model (`llama3.2-vision`, `qwen2.5vl`, `llava`) op een eigen server en zet `AI_BASE_URL` daarop. Een Appwrite-Cloud-function kan niet bij `localhost` – het model moet dus bereikbaar zijn vanaf internet of vanuit je self-hosted Appwrite. Kleine modellen zijn minder nauwkeurig dan GPT-4-klasse modellen; wissel gerust door alleen `AI_BASE_URL`/`AI_MODEL` aan te passen.
De app stuurt per scan mee: foto (verkleind tot ≤1024 px), plantsoort, groeifase, dagen sinds zaaien, recente water/voeding-check-ins, tuintype en weer.

## Meldingen

* **Zonder server (werkt direct):** in-app waarschuwingen op Home, lokale meldingen en app-badge zodra de app open is of wordt geopend (te laat-taken mét spoedadvies, taken van vandaag, nachtvorst/hitte/wind).
* **Echte achtergrond-push (iOS 16.4+ als app op beginscherm):** Web Push met VAPID. `npx web-push generate-vapid-keys`, publieke sleutel in *Verbinding → Push VAPID*, en deploy `appwrite/functions/notifier` (cron `0,30 * * * *`, variabelen `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`). De app zet zijn eerstvolgende meldingen in een wachtrij (`push_subs`), de function verstuurt ze en checkt 1×/dag de nachtvorst.
* Appwrite Messaging ondersteunt geen web-push voor iOS-PWA's; daarom deze open-source route.

## Hoe de planning werkt

Per plant: **zaaien → kiemen → verspenen → afharden (10 d) → uitplanten → opbinden → eerste oogst**, plus terugkerend **water / bijmesten / dieven**. Elke stap bevestig je zelf (met datum, notitie en optioneel foto); de volgende stappen en de oogstdatum schuiven mee met wanneer je het écht deed. Vorstgevoelige gewassen worden nooit vóór **15 mei** (kas: **15 april**, instelbaar in Beheer → Instellingen) uitgeplant. Stemming van het plantvriendje: 😊 blij · 💧 dorstig (water te laat) · ⚠️ aandacht (stap te laat, of recente "Pak het aan"-diagnose). Slechte/goede buren worden getoond op basis van wat al in je tuin staat.

## Beheerpaneel (zonder code)

* **Groenten:** toevoegen, bewerken, verwijderen; alle parameters (maanden voorzaaien/zaaien/uitplanten/oogsten, kiemduur & -temperatuur, dagen tot verspenen/uitplanten/oogst, water- en voedingsfrequentie, grond, zon, vorstgevoeligheid, goede/slechte buren, tips per taal). **Import/export CSV of Excel** (Excel laadt SheetJS vanaf een CDN). Kolommen: zie `appwrite/seed/crops.csv`; extra talen als `name_de`, `tip_de`, `harvest_tip_de`. Bij import van een bestaand `id` betekent een **lege cel: ongewijzigd**.
* **Vertalingen:** alle UI-teksten per taal bewerken, ontbrekende vertalingen filteren, nieuwe taal toevoegen (ontbrekende teksten vallen terug op Engels/Nederlands).
* **Gebruikers** (lijst + export) en **Statistieken** (meest voorkomende AI-vragen/diagnoses/gewassen, populaire gewassen).
* Admin worden = label `admin` op de gebruiker in de Appwrite console.

## Seed-data

50 gewassen (NL + EN): jouw lijst van 43 + de 7 gewassen uit de populaire-20 die daar niet in staan (wortel, sperzieboon, peultjes, boerenkool, plantui, knoflook, aardbei). Bronnen: *Nederlandse Moestuin Seed-Database*, *Makkelijke Moestuin Teeltgids*, IVN Zaaikalender/Verpotten/Tuinplan. Variant-specifieke waarden (bv. Cherry, Plum, Vlees, Galia, Prei herfst/winter) zijn **mijn inschatting op basis van de soort** – laat een ervaren teler ze nalopen; alles is in Beheer aan te passen.
Bewuste afwijkingen t.o.v. de Excel: *Prei* heeft geen "verspenen" maar uitplanten na ±70 dagen; *Aardbei* uitplanten na 56 en oogst na 150 dagen (Excel: 90, wat korter was dan een realistische planttijd); "dagen tot oogst" is gerekend vanaf zaaien. `python tools/build_seed.py` bouwt `js/seed.js`, `seed/crops.json` en `seed/crops.csv` opnieuw.

## Wat is getest – en wat niet

Getest in deze sessie (headless Chromium + Node):
* Planning-engine (15 controles: vorstblokkade, dynamische verschuiving, stemmingen, buren, alle 50 gewassen) – `node tools/test_engine.js`
* i18n-sleutels volledig NL/EN – `node tools/check_i18n.js`
* Volledige gebruikersstroom in demo-modus op iPhone-, iPad mini-, iPad- en desktop-formaat: onboarding, plant starten, check-ins, undo, foto's + timelapse, oogst, afronden, kalender, zaaddoos (incl. voorraad −1), plantendokter, instellingen, EN/NL/DE, Beheer (CRUD, CSV-export/-import, vertalingen, taal toevoegen, statistieken).
* Appwrite-koppeling tegen **een zelfgeschreven mock-server** (`tools/mock_appwrite.js`) die REST-routes én rechten (`read/create/update/delete` met `users`, `user:ID`, `label:admin`) nabootst, voor zowel TablesDB als de legacy-API: registreren/inloggen/uitloggen, sessie na herladen, wachtwoord-herstel, per-gebruiker data-isolatie, foto-upload, admin-rechten, `setup.mjs` (idempotent, incl. legacy-terugval).
* Beide Appwrite Functions met gestubde `fetch`/`web-push`.

**Niet getest** (kon ik hier niet): een échte Appwrite-instantie (schema/rechten volgens documentatie, maar niet tegen de echte server uitgevoerd), echte iPhone/iPad (emoji-weergave, camera, meldingen, beginscherm), een echt AI-model (OpenAI/Ollama), daadwerkelijke push-bezorging, Google/Apple-login, Excel-import/-export (CDN niet bereikbaar in de sandbox) en live Open-Meteo (gemockt). Test deze stappen eerst met een testproject.

## Bekende beperkingen
* E-mailverificatie en MFA zijn niet ingebouwd (wel te activeren in Appwrite).
* Gebruikersbeheer in de app is alleen-lezen (blokkeren/verwijderen doe je in de Appwrite console).
* Taalspecifieke datumnamen komen uit de browser; plantnamen en tips in nieuwe talen vul je zelf in (Beheer).
* Weer: Open-Meteo (gratis, niet-commercieel gebruik); KNMI-koppeling niet ingebouwd.

## Mappen
```
index.html · manifest.webmanifest · sw.js · css/app.css · icons/
js/  config, util, seed (gegenereerd), i18n, store (Local + Appwrite REST), engine (planning), weather, ai,
     ui, views-main (home/tuin/plant/start), views-tools (kalender/zaaddoos/dokter), views-account (login/onboarding/instellingen),
     views-admin (CMS), app (router, events, meldingen)
appwrite/  setup.mjs · seed/ · functions/plant-doctor · functions/notifier
tools/     build_seed.py · test_engine.js · check_i18n.js · mock_appwrite.js
```
