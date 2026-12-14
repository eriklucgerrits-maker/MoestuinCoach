# Moestuinvriendje 2.3.1 – profielfoto (en plantfoto's) worden weer getoond

## Wat er mis was
De foto werd wel **geüpload**, maar de app kon hem niet **ophalen**. Mijn code haalde foto's op via het Appwrite-adres `/preview` (verkleinen). Op **Appwrite Cloud Free** is dat geblokkeerd: de server antwoordt dan `403 storage_image_transformations_blocked`. Het kwam zichtbaar niet door je foto, maar door het abonnement. Hetzelfde gold voor de foto's in het plantdagboek en de timelapse.

## Wat er nu anders is
* Foto's worden opgehaald via `/view` (het originele bestand). Dat werkt op elk abonnement. Foto's worden al vóór het uploaden verkleind (profielfoto 320 px, plantfoto's max. 1024 px), dus ze blijven licht.
* Als het uploaden of ophalen toch mislukt, zie je nu **waarom** (bijv. "niet ingelogd", "fotomap bestaat niet", "geen verbinding") met een korte code tussen haakjes. Eerder kon de app "Foto opgeslagen" melden terwijl er niets te zien was.
* Is de foto opgeslagen op dit apparaat maar niet in je account, dan krijg je daar een waarschuwing over.

## Bijwerken
1. Pak de zip uit en upload de **inhoud** in GitHub (*Add file → Upload files*). Je `js/config.js` zit er niet in.
2. Open de app → **Profiel → Versie & verversen → Volledig verversen**. Onderaan staat dan **Versie 2.3.1**.
3. In Appwrite hoef je niets te doen.

Foto's die je eerder probeerde te uploaden staan vermoedelijk al in Appwrite Storage en in je voorkeuren; die verschijnen na de update vanzelf. Mislukte pogingen kunnen als losse bestanden in de map `photos` blijven staan (je hebt 2 GB gratis).

## Zo test je het
1. Profiel → **Aanpassen** → **Kies foto** (of **Maak foto**).
2. De foto verschijnt direct rechtsboven, in de profielkaart en in het bewerkscherm. Herlaad de pagina: de foto blijft staan.
3. Open een plant → Dagboek → foto toevoegen: ook die verschijnt nu.
4. Krijg je een melding met een code, stuur me die (zonder wachtwoorden).

## Wat is getest en wat niet
**Getest** (nagebootste Appwrite-server die zich gedraagt als Cloud Free: `/preview` geeft 403, `/view` werkt; dezelfde `req`/`putPhoto`-code als in de app; 33 controles): het probleem reproduceren zonder de fix, foto uploaden, tonen, herladen, vervangen (oude wordt verwijderd), verwijderen, plantfoto's, Pro-abonnement, alle foutmeldingen (401, 404, 400, 413, 429, geen netwerk, geen afbeelding, ophalen mislukt, account-opslag mislukt), NL en EN. Daarnaast liepen mijn eerdere 135 + 120 controles opnieuw zonder fouten.

**Niet getest:** een echte Appwrite-omgeving en een echte iPhone/iPad (camera, HEIC-foto's). Ik had je bestanden niet in mijn werkomgeving; de nieuwe code haakt zich aan op de verbinding die de app bij het opstarten maakt.
