/* history.js - versiegeschiedenis (nieuwste bovenaan). Bij elke release hier één regel bovenaan toevoegen; de eerste regel moet gelijk zijn aan MV.VERSION.v in version.js.
   Notities bestaan in nl en en; in Deutsch, Français en Español wordt de Engelse tekst getoond. */
window.MV = window.MV || {};
MV.HISTORY = [
  { v: '2.7.0', date: '2026-12-15',
    nl: ['Versiegeschiedenis: tik onderin het menu op het versienummer om te zien wat er in elke versie is veranderd.', 'Het versienummer staat nu onderin het menu (in de zijbalk en onder de tabbalk).', 'De kaart “Scan een plant” is van Home gehaald; de Planten scanner staat in het menu.'],
    en: ['Version history: tap the version number at the bottom of the menu to see what changed in each version.', 'The version number now sits at the bottom of the menu (in the sidebar and below the tab bar).', 'The “Scan a plant” card was removed from Home; the Plant scanner is in the menu.'] },
  { v: '2.6.0', date: '2026-12-15',
    nl: ['Na het starten van een plant: een rustige pop-up met wat je nu doet en wat je kunt verwachten.', 'Plan: tik op de ⓘ bij een stap voor tips en kennis per fase, met een link naar Kennis.', 'Ontdek: jaaroverzicht staat open, “deze maand” zonder witte blokjes en een nette legenda op iPhone.', 'Foto’s worden op je apparaat verkleind (± 140 KB) en zonder locatiegegevens opgeslagen.', 'Nieuwe talen: Deutsch, Français en Español.', 'Na een nieuw wachtwoord worden oudere sessies op andere apparaten beëindigd.'],
    en: ['After starting a plant: a calm pop-up with what to do now and what to expect.', 'Plan: tap the ⓘ on a step for tips and knowledge per phase, with a link to Know-how.', 'Discover: year overview is open, “this month” without white blocks and a tidy legend on iPhone.', 'Photos are shrunk on your device (± 140 KB) and stored without location data.', 'New languages: Deutsch, Français and Español.', 'After a new password, older sessions on other devices are ended.'] },
  { v: '2.5.0', date: '2026-12-15',
    nl: ['Wachtwoord vergeten: een link via je eigen e-mail (1 uur geldig), zonder te verraden of een adres een account heeft.', 'Nieuw wachtwoord kiezen met sterkte-meter en regels; wachtwoord wijzigen in Profiel.', 'E-mailadres bevestigen, uitloggen op alle apparaten en “Privacy in het kort”.'],
    en: ['Forgot password: a link via your own email (valid 1 hour), without revealing whether an address has an account.', 'Choose a new password with strength meter and rules; change password in Profile.', 'Confirm your email, log out on all devices and “Privacy in short”.'] },
  { v: '2.4.0', date: '2026-12-15',
    nl: ['Bovenkant van het scherm op iPhone/iPad: geen blur-waas meer, alles een paar pixels lager (opnieuw installeren op het beginscherm nodig).', 'Eigen SVG-iconen voor alle gewassen in plaats van emoji.', 'Uitlegteksten gecorrigeerd (installeren op iOS 26/27, rondleiding, potmaat) en een Tekstcontrole in het Testlab.'],
    en: ['Top of the screen on iPhone/iPad: no more blur haze, everything a few pixels lower (re-adding to the Home Screen needed).', 'Own SVG icons for all crops instead of emoji.', 'Explanation texts corrected (installing on iOS 26/27, tour, pot size) and a Text check in the Test lab.'] },
  { v: '2.3.1', date: '2026-12-14',
    nl: ['Foto’s (profielfoto en plantfoto’s) worden nu ook getoond op het gratis Appwrite-abonnement.', 'Duidelijke foutmeldingen als het uploaden van een foto niet lukt.'],
    en: ['Photos (profile photo and plant photos) are now also shown on the free Appwrite plan.', 'Clear error messages when uploading a photo fails.'] },
  { v: '2.3.0', date: '2026-12-14',
    nl: ['Plantendokter heet nu Planten scanner: herken een plant aan blad, bloem of vrucht.', 'Uitloggen staat bovenaan in Profiel, onder je naam en e-mailadres.', '“Doorgaan met Google/Apple” is van het inlogscherm gehaald.'],
    en: ['Plant doctor is now Plant scanner: identify a plant from a leaf, flower or fruit.', 'Log out is at the top of Profile, under your name and email.', '“Continue with Google/Apple” was removed from the login screen.'] },
  { v: '2.2.0', date: '2026-12-14',
    nl: ['Compactere weerkaart: de 5-daagse voorspelling naast de temperatuur.', 'Rondleiding bij de eerste keer openen, met overslaan en volgende.', 'Persoonlijk profiel: foto, omschrijving en eigen kleur.', 'Deel je voortgang (of één plant) als plaatje; demo starten in één tik.'],
    en: ['More compact weather card: the 5-day forecast next to the temperature.', 'Guided tour on first launch, with skip and next.', 'Personal profile: photo, description and your own colour.', 'Share your progress (or one plant) as an image; start a demo in one tap.'] },
  { v: '2.1.0', date: '2026-12-14',
    nl: ['Naar beneden trekken ververst de app; volledig verversen in Profiel en Beheer.', 'Versienummer en updatemelding.', 'Plantendokter werkt echt: plantherkenning via Pl@ntNet en een verbindingstest in Beheer.'],
    en: ['Pull down to refresh the app; full refresh in Profile and Admin.', 'Version number and update notice.', 'Plant doctor really works: plant identification via Pl@ntNet and a connection test in Admin.'] },
  { v: '2.0.0', date: '2026-12-14',
    nl: ['Nieuw ontwerp (Liquid Glass-stijl) met nachtmodus en een aparte menubalk voor iPad en desktop.', 'Kennisbank voor 50 gewassen, seizoenskalender en slim zaaiadvies.', 'Inzichten: seizoenswiel, tijdlijn, oogstverwachting en buren-netwerk.', 'Testlab met tijdreizen, voorbeeldtuin en data wissen.'],
    en: ['New design (Liquid Glass style) with night mode and a separate menu bar for iPad and desktop.', 'Knowledge base for 50 crops, season calendar and smart sowing advice.', 'Insights: season wheel, timeline, harvest forecast and neighbour network.', 'Test lab with time travel, demo garden and wiping data.'] }
];
