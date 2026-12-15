# Moestuinvriendje 2.5 – wachtwoord vergeten, nieuw wachtwoord via je eigen e-mail, extra beveiliging

## Hoe het voor een gebruiker werkt
1. Op het inlogscherm: **Wachtwoord vergeten?** → e-mailadres invullen → **Stuur link**.
2. De app zegt altijd hetzelfde: “Hoort dit e-mailadres bij een account, dan is er een e-mail onderweg (1 uur geldig, kijk ook in spam)”. Een onbekend adres geeft **exact dezelfde melding** en er gaat geen mail uit: niemand kan zo raden wie een account heeft. Opnieuw sturen kan pas na 60 seconden.
3. In de e-mail staat een link van Appwrite. Die opent de app op het scherm **Nieuw wachtwoord kiezen**: twee velden (met oogje), sterkte-meter, regels (minstens 10 tekens, geen veelgebruikt wachtwoord, geen naam/e-mailadres, beide gelijk).
4. Gelukt → melding “log nu in met je nieuwe wachtwoord”. Een link die al gebruikt of verlopen is, geeft “verlopen of al gebruikt” met een knop **Nieuwe link aanvragen**.
5. Extra in **Profiel → Beveiliging**: e-mailadres bevestigen, wachtwoord wijzigen, uitloggen op alle apparaten, en “Privacy in het kort”. Nieuwe accounts krijgen automatisch een bevestigingsmail.

## Wat ik voor de privacy heb ingebouwd
* **De geheime code verdwijnt direct uit de adresbalk** (`history.replaceState`), wordt alleen in het geheugen en in de `sessionStorage` van dat ene tabblad bewaard en na gebruik gewist. Nooit in `localStorage`, console of logboek. De service worker cachet nooit een adres met `?secret=`.
* **Het wachtwoord wordt nergens bewaard**, ook niet na het herstel. Velden worden geleegd.
* **Referrer-beleid `same-origin`** (`index.html`): adresgegevens gaan nooit naar andere sites (weerdienst, CDN).
* **Geen bevestiging van bestaande accounts** bij wachtwoord vergeten (zie hierboven).
* **Oude sessies vervallen na een nieuw wachtwoord.** Appwrite beëindigt de sessies op andere apparaten niet vanzelf (je moet dat zelf doen; zie de Appwrite-community). Daarom geldt in de app: een sessie die ouder is dan de laatste wachtwoordwijziging is ongeldig. Dat wordt bij de eerstvolgende start op elk apparaat opgeruimd (zelden: alleen als het tijdstip van de wijziging veranderd is). Wijzig je het wachtwoord in Profiel, dan gaan de andere apparaten er direct uit en logt dit apparaat opnieuw in met het nieuwe wachtwoord.
* Appwrite bewaart wachtwoorden gehasht met Argon2.

## Eenmalig te doen in Appwrite (jij)
1. **Hostnaam toegestaan?** De herstellink mag alleen naar een domein dat je bij **Apps** (Platforms) hebt staan. Jouw `eriklucgerrits-maker.github.io` staat er al. Zo niet, dan toont de app “Dit webadres is nog niet toegestaan”.
2. **Auth → Settings → Auth methods:** laat alleen **Email/Password** aan. Zet **Phone, Magic URL, Email OTP, Anonymous, Team Invites, JWT en QR code uit** (op je screenshot stonden ze aan). De app gebruikt ze niet; elk ongebruikt inlogmiddel is extra aanvalsoppervlak. Anonymous maakt bovendien “gastsessies” aan. Ik denk dat zo’n sessie ook de functie van de Planten scanner (Execute access = Users) zou kunnen aanroepen; uit zetten voorkomt dat.
3. **Auth → Policies (of Security):** Wachtwoordsterkte **minimale lengte 10**; **Password dictionary, Password history (5)** en **Personal data check** aan. De app controleert dit ook zelf, maar de server is de echte poort.
4. **Session alerts aan** (staat op Cloud standaard aan): de gebruiker krijgt een e-mail bij elke nieuwe inlog. Niet bij de allereerste, en niet zonder e-mailadres. Optioneel: **Sessions limit** op 5.
5. **GitHub → Settings → Pages → Enforce HTTPS** aan.

## Wat je moet weten (eerlijk)
* **De e-mail komt van Appwrite en is algemeen Engels.** Appwrite Cloud gebruikt een standaard-SMTP die generieke mails stuurt; eigen sjablonen (Nederlands, jouw huisstijl) kan alleen met een eigen SMTP-server, en dat is Pro of hoger. Daarom zegt de app van tevoren wat er komt en dat je in spam moet kijken. Geldigheid van de link: 1 uur.
* **iPhone/iPad:** de link in de e-mail opent in **Safari**, niet in de app op je beginscherm (apart geheugen). Kies daar het nieuwe wachtwoord, ga dan naar je app en log in.
* **Aanmelden verraadt of een e-mailadres al een account heeft** (“bestaat al”). Dat levert Appwrite zelf zo; ik kan dat in de app niet echt dichtzetten.
* **Een eigen test**: maak een testaccount met een adres dat jij kunt lezen, vraag een link aan, kies een nieuw wachtwoord en log opnieuw in. Controleer ook dat je tweede apparaat bij de eerstvolgende start wordt uitgelogd.

## Bijwerken
1. Pak de zip uit; upload de **inhoud** in GitHub (*Add file → Upload files*). `js/config.js` zit er niet in.
2. App: **Profiel → Versie & verversen → Volledig verversen** (en op iPhone/iPad eventueel de app sluiten en opnieuw openen).
3. Appwrite: de punten hierboven. Geen nieuwe tabellen of kolommen.
Zorg dat 2.4 eerder is geüpload (`index.html` verwijst ook naar die bestanden).

## Getest en niet getest
**Getest** (nagebootste Appwrite-server die zich gedraagt volgens de documentatie, plus een nagebootste app met dezelfde structuur; 97 controles): aanvragen met en zonder bekend adres, cooldown, de link uit de mail (code direct uit de adresbalk, niet in `localStorage`), nieuw wachtwoord met alle regels en servermeldingen (kort, veelgebruikt, persoonlijke gegevens, eerder gebruikt), verlopen/gebruikte link, geen wachtwoord in pagina of console, wachtwoord wijzigen, bevestigingsmail, uitloggen op alle apparaten, opruimen van oude sessies (eigen apparaat, ander apparaat, serverfouten, nieuwe sessie mislukt), referrer-beleid en `Origin`-kenmerk, smalle schermen (320–430 px), NL en EN.
**Niet getest:** een **echte Appwrite-omgeving** en een **echte e-mail** (die kan ik hier niet versturen of lezen) en een **echte iPhone**. Twee gedragingen van Appwrite heb ik uit de documentatie en uit mijn kennis afgeleid, niet uitgeprobeerd: dat een nieuwe inlog wordt geweigerd zolang er een sessie actief is (daarom logt de app eerst uit en dan opnieuw in) en dat `passwordUpdate` en de sessielijst die velden bevatten die ik gebruik. Gaat dat bij jou anders, dan blijft het inloggen en herstellen zelf werken en meldt de app dat je opnieuw moet inloggen.
De volledige app heb ik niet; de nieuwe code vervangt `MV.act.forgot`, `MV.form.forgot`, `MV.views.reset` en omhult `MV.form.auth`. Zie je iets afwijken, stuur dan een screenshot.

## Nog open uit je vorige bericht
Tips-pop-up na het starten van een plant, kennis per fase bij Plan, jaaroverzicht standaard open, zachtere markering van “deze maand” en de legenda op iPhone, kleinere foto’s, en Deutsch/Français/Español. Die lever ik los (getest) na deze beveiligingsupdate.
