# Moestuinvriendje 2.1 – verversen, versie en echte plantendokter

## Wat is nieuw
* **Naar beneden trekken = verversen** (iPhone/iPad). Op desktop staat er een verversknop bovenin.
* **Volledig verversen** in Profiel én bovenaan Beheer: wist de opgeslagen app-bestanden en laadt alles opnieuw. Je account, planten en foto’s blijven staan.
* **Versienummer + updatemelding**: Profiel → *Versie & verversen*. Staat er op GitHub een nieuwere versie, dan verschijnt er onderin een melding met *Nu bijwerken*.
* **Plantendokter, nu echt werkend** met twee tabbladen:
  * **Welke plant?** – foto van blad, bloem of vrucht (tot 4 foto’s) → de app zegt welke plant het is en koppelt dat aan jouw gewassen. Ook bereikbaar via *Nieuwe plant → Herken via foto*.
  * **Wat is er mis?** – foto-diagnose met stappenplan (zoals eerst, maar nu met duidelijke foutmeldingen).
* **Verbindingstest** in *Beheer → Instellingen* en in het Testlab: laat in één tik zien of de functie bereikbaar is en welke sleutels zijn ingesteld.

## 1. Bijwerken op GitHub
1. Pak de zip uit.
2. Open je repository → **Add file → Upload files** en sleep de **inhoud** van de uitgepakte map erin (ook de mappen `js`, `css`, `appwrite`). Bestanden met dezelfde naam worden vervangen. Jouw `js/config.js` zit er niet in en blijft dus staan. Klik **Commit changes**.
3. Je telefoon kan de nieuwe bestanden tot ± 10 minuten later zien (GitHub Pages bewaart ze kort). **Sneller:** open in Safari eenmalig `https://<jouw-naam>.github.io/moestuinvriendje/?v=2` (een ander adres, dus altijd vers). Daarna werkt alles vanzelf: *Volledig verversen* en de updatemelding doen dit voortaan voor je.
4. Controleer: Profiel → onderaan staat **Versie 2.1.0**.

## 2. Wordt versiebeheer bijgehouden?
* **Code (GitHub):** ja. Elke *Commit changes* is een versie. Bekijken: repository → **Commits**. Terugdraaien: open een oude commit → *Browse files* → het gewenste bestand → *Raw* kopiëren en opnieuw uploaden, of simpelweg de vorige zip weer uploaden. Optioneel een naam geven: **Releases → Draft a new release → tag `v2.1.0`**.
* **App-versie:** staat in `js/version.js` (`v: '2.1.0'`). De app vergelijkt dit met GitHub en toont de updatemelding. Bij een nieuwe release verhoog ik dit nummer.
* **Plantendokter-functie (Appwrite):** als je hem via Git koppelt (stap 3C), maakt elke push een nieuwe *deployment*; je kunt oudere deployments weer activeren.
* **Gegevens (Appwrite):** worden **niet** versiebeheerd. Backup: *Beheer → Instellingen → Alles exporteren* en per gebruiker *Profiel → Mijn gegevens exporteren*.

## 3. Plantendokter echt aan de praat krijgen
Je hebt twee gratis sleutels nodig en één functie in Appwrite. Reken op ± 20 minuten.

**Wat doet wat**
| Onderdeel | Dienst | Kosten |
|---|---|---|
| Welke plant is dit? | **Pl@ntNet** (gespecialiseerd in plantherkenning) | Gratis plan: 500 herkenningen per dag, geen creditcard |
| Wat is er mis? | Een **AI-model dat foto’s kan lezen**: Google Gemini (gratis laag), OpenAI (betaald) of Ollama (open source, eigen server) | Zie hieronder |

Pl@ntNet en Gemini zijn gratis te gebruiken, maar geen open-source-software. Volledig open source kan met Ollama, maar dan moet je zelf een server hebben die vanaf internet bereikbaar is; Appwrite Cloud kan niet bij een computer thuis.

### 3A. Pl@ntNet-sleutel
1. Ga naar **my.plantnet.org**, maak een gratis account en kies het **gratis plan**.
2. Kopieer je **API-sleutel** (bewaar hem; deel hem nooit in een chat of in GitHub).

### 3B. AI-sleutel (voor “Wat is er mis?”)
**Optie Gemini (gratis laag):**
1. Ga naar **aistudio.google.com** → **Get API key** → maak een sleutel.
2. Kies in AI Studio een **Flash-model** dat foto’s kan lezen en in de gratis laag zit. Noteer de **exacte model-ID** (in Google’s voorbeeldcode staat bijvoorbeeld `gemini-3.8-flash`; gebruik het ID dat je daar ziet).
3. Let op: bij gratis diensten kunnen foto’s gebruikt worden om modellen te verbeteren. Lees de voorwaarden van de gratis laag.

**Optie OpenAI (betaald, goedkoop):** sleutel op platform.openai.com; `AI_BASE_URL` = `https://api.openai.com/v1`, `AI_MODEL` = `gpt-4o-mini`. Stel een bestedingslimiet in.

### 3C. De functie maken in Appwrite (met Git, zonder iets te installeren)
Je repository bevat al `appwrite/functions/plant-doctor` (die map is net bijgewerkt).
1. Appwrite-console → **Functions** → **Create function**.
2. Kies **Connect Git repository**, koppel GitHub (geef Appwrite toegang) en kies je repository `moestuinvriendje`, branch `main`.
3. Vul in:
   * **Name:** Plantendokter
   * **Function ID:** `plant-doctor`  ← exact zo (klik op het potloodje/“Function ID” om hem aan te passen). De app zoekt precies deze naam.
   * **Runtime:** de nieuwste **Node.js** in de lijst
   * **Entrypoint:** `src/main.js`
   * **Root directory** (de map in je repository): `appwrite/functions/plant-doctor`
   * Build-commando: laat de standaard staan.
4. Maak de functie aan en wacht tot de eerste **deployment** de status *Ready/Active* heeft (tabblad *Deployments*).

> Lukt Git niet? Alternatief: in de wizard “create a function manually”, upload een `code.tar.gz` van de inhoud van de map `plant-doctor` (Windows 10/11: open de map in PowerShell en typ `tar --exclude code.tar.gz -czf code.tar.gz .`), entrypoint `src/main.js`.

### 3D. Variabelen instellen
Functie → **Settings → Environment variables**. Voeg toe (naam links, waarde rechts):

| Naam | Waarde |
|---|---|
| `PLANTNET_API_KEY` | je Pl@ntNet-sleutel |
| `AI_BASE_URL` | Gemini: `https://generativelanguage.googleapis.com/v1beta/openai` |
| `AI_MODEL` | de model-ID uit 3B |
| `AI_API_KEY` | je Google- (of OpenAI-)sleutel |
| `AI_REASONING_EFFORT` | `low` (alleen bij Gemini; bij OpenAI leeg laten) |

Sla op en **deploy opnieuw** (Deployments → Redeploy of een nieuwe push) zodat de variabelen actief worden.

### 3E. Toegang en time-out
In dezelfde **Settings**:
* **Execute access:** kies **Users** (alleen ingelogde gebruikers). Zet het niet op *Any*, anders kan iedereen jouw gratis limiet opmaken.
* **Timeout:** zet op **30** seconden (de standaard kan lager zijn). Bij Appwrite geldt voor directe uitvoeringen sowieso een harde grens van 30 seconden; de functie breekt externe aanvragen zelf na 22 seconden af.

### 3F. Testen
1. Open de app als beheerder → **Profiel → Beheer → Instellingen** → kaart **Plantendokter-status** → **Test verbinding**.
2. Je ziet: *Functie bereikbaar*, de versie en welke onderdelen **ingesteld** zijn (Pl@ntNet, AI-model).
3. Ga naar **Plantendokter → Welke plant?**, maak een foto van een blad (of kies een foto), tik **Herken mijn plant**.
4. Ga naar **Wat is er mis?**, kies een plant, voeg een foto toe en tik **Scan mijn plant**.

### 3G. Zo gebruik je het
* **Herkenning werkt het best** met een scherpe foto van één bloem, vrucht of blad, goed belicht. Meerdere foto’s van dezelfde plant (blad + vrucht) geven een beter resultaat. Kies vóór het toevoegen wat je fotografeert (Blad/Bloem/Vrucht).
* Staat de plant in jouw gewassenlijst (50 gewassen), dan zie je knoppen om direct een plant te starten. Anders staat er “Niet in je gewassenlijst”.
* Elke herkenning komt in **Beheer → Statistieken** (categorie *Herkenning*).

### 3H. Foutmeldingen en wat je doet
| Melding in de app | Oplossing |
|---|---|
| “functie is niet gevonden” | Function ID moet exact `plant-doctor` zijn; controleer of er een actieve deployment is. |
| “Geen toegang tot de functie” | Execute access op **Users**; log uit en weer in. |
| “nog de oude versie” | De nieuwe code is nog niet gedeployd: controleer in Appwrite of de laatste deployment van de nieuwe versie actief is. |
| “nog niet ingesteld” | Sleutel(s) ontbreken: voeg ze toe in 3D en deploy opnieuw. |
| “Pl@ntNet-sleutel klopt niet” / “AI-sleutel klopt niet” | Sleutel opnieuw kopiëren (zonder spaties). |
| “gratis limiet bereikt” | Wacht tot morgen (Pl@ntNet: 500 per dag) of gebruik een ander model. |
| “Het duurde te lang” | Probeer opnieuw; een lichter/sneller model kiezen helpt. |
| “AI gaf geen bruikbaar antwoord” | Opnieuw proberen; bij Gemini `AI_REASONING_EFFORT=low` controleren. |

## 4. Verversen
* **Naar beneden trekken** (bovenaan een pagina): ververst gegevens, gewassen, weer en controleert op een nieuwe versie.
* **Profiel → Versie & verversen**, of **bovenaan Beheer**: *Gegevens verversen* (zonder opnieuw laden) en *Volledig verversen* (wist app-bestanden uit het geheugen, laadt opnieuw).

## 5. Wat is getest en wat niet
**Getest** (nagebootste omgeving, geen echte diensten):
* De functie met nagebootste Pl@ntNet- en AI-antwoorden: 38 controles (herkenning, diagnose, foutcodes, limieten, geen sleutels in antwoorden).
* De nieuwe schermen in een nagebootste app: 93 controles (aanraken-en-trekken, verversen, volledig verversen, versiemelding, herkenning, koppeling aan gewassen, diagnose, verbindingstest, foutmeldingen, geen overloop op 3 schermbreedtes).

**Niet getest** (kon ik hier niet):
* Een **echte Pl@ntNet-aanvraag**, een **echt AI-model** (Gemini/OpenAI) en een **echte Appwrite-uitvoering**. De aanroepen volgen de documentatie van die diensten; test ze eerst met 3F.
* **Trekken-om-te-verversen op een echte iPhone/iPad** (de aanraakbeweging is nagebootst).
* De nieuwe onderdelen in de **volledige app**: mijn werkomgeving was gereset en ik had de bestaande bestanden niet meer. Daarom zijn de nieuwe onderdelen losse bestanden die zich aan de app hangen. Zie je ergens iets raars, stuur een screenshot.
