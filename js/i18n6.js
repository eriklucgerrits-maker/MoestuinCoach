/* i18n6.js - versie 2.4: gecorrigeerde uitlegteksten (overschrijven oudere sleutels) + nieuwe teksten voor installeren, gewasiconen en tekstcontrole.
   Gecorrigeerd (bron: Apple Support / MacRumors / iOS 26-27 handleidingen en de werking van de app zelf):
   - Installeren: in iOS 26/27 zit "Deel" bij de compacte tabbalk achter ⋯ (Meer); "Open als web-app" moet aan; iPad: Deel → Meer weergeven.
   - Rondleiding: stap 4 beloofde dat zaaien niet vóór de nachtvorst gebeurt (alleen uitplanten/afharden en direct buiten zaaien van vorstgevoelige planten worden uitgesteld); stap 5 noemde "50 gewassen" (aantal kan door beheer wijzigen); stap 8 noemde meldingen aanzetten.
   - Balkon-tip noemde voor elk gewas "minstens 10 liter", terwijl de kennisbank per gewas een potmaat geeft (tot 50 liter).
   - "Zaai 0 cm diep" bij lichtkiemers (aardbei, tijm): nu "strooi op de grond" (zie tweaks2.js).
   - Meldingen: er is nog geen achtergrond-push; de tekst beloofde dat wel. */
MV.i18n.extend({
  'ios.why': 'Zet de app op je beginscherm: hij opent dan schermvullend, zonder Safari-balk.', 'ios.how': 'Laat zien hoe', 'ios.title': 'Zet op beginscherm', 'ios.intro': 'Zo staat Moestuinvriendje als app op je beginscherm:',
  'ios.tab.iphone': 'iPhone', 'ios.tab.ipad': 'iPad',
  'ios.ph1': 'Open deze pagina in Safari. In Chrome of in een andere app werkt dit niet.', 'ios.ph2': 'Tik op ⋯ (Meer / More) naast de adresbalk en kies Deel. Zie je onderin al een deelknop? Tik dan direct daarop.',
  'ios.ph3': 'Scrol omlaag en tik op Zet op beginscherm. Staat die er niet? Tik onderaan de lijst op Wijzig acties (Edit Actions) en voeg hem toe.', 'ios.ph4': 'Laat Open als web-app (Open as Web App) aan en tik op Voeg toe. Alleen dan opent de app schermvullend.',
  'ios.pd1': 'Open deze pagina in Safari.', 'ios.pd2': 'Tik op de deelknop (vierkantje met pijl omhoog) en kies Meer weergeven (View More).', 'ios.pd3': 'Tik op Zet op beginscherm.', 'ios.pd4': 'Laat Open als web-app (Open as Web App) aan en tik op Voeg toe.',
  'ios.outro': 'Open de app daarna vanaf je beginscherm. De namen van de knoppen kunnen per iOS-versie en taal iets afwijken.',
  'ios.mock.share': 'Deel', 'ios.mock.add': 'Zet op beginscherm', 'ios.mock.web': 'Open als web-app',
  'ios.reinstall.t': 'Netter bovenaan het scherm', 'ios.reinstall.p': 'Nieuwere iOS-versies tekenen een donkere waas over de statusbalk van apps die op de oude manier zijn geïnstalleerd. Verwijder de app van je beginscherm en zet hem opnieuw op je beginscherm. Je gegevens staan in je account; je logt opnieuw in.', 'ios.reinstall.later': 'Later',
  'tour.s4.p': 'Kies een gewas en een zaaidatum. De app maakt je planning en houdt rekening met nachtvorst: vorstgevoelige planten gaan pas na de laatste nachtvorst (standaard 15 mei) naar buiten.',
  'tour.s5.p': 'Wat kan ik deze maand zaaien of oogsten? Bekijk de kalender en de kennisbank met alle gewassen: seizoen, grond, buren, plagen en meer.',
  'tour.s8.p': 'Maak het persoonlijk met een foto en kleur, kies licht of nachtmodus en deel je voortgang. Hier start je ook deze rondleiding opnieuw.',
  'notif.desc': 'Herinneringen voor verzorging, te-laat-meldingen en weerswaarschuwingen verschijnen zolang de app open is. Meldingen op de achtergrond volgen in een latere versie.',
  'tip.balcony': 'Op balkon: kies een pot die groot genoeg is (zie Potmaat op de gewaspagina) en zet hem beschut tegen wind.',
  'tip.sowSurface': 'Strooi het zaad op de grond en druk het licht aan (niet afdekken). Houd het vochtig en warm ({temp} °C).',
  'ico.title': 'Gewasiconen', 'ico.intro': '{n} van {total} gewassen hebben een eigen icoon. Gewassen zonder icoon tonen hun emoji.', 'ico.missing': 'Zonder icoon: {names}.', 'ico.useEmoji': 'Emoji gebruiken in plaats van iconen (herlaadt de app)',
  'tc.title': 'Tekstcontrole', 'tc.intro': 'Controleert of de uitlegteksten kloppen met de app: NL/EN gelijk, knopnamen tussen “aanhalingstekens” bestaan echt, getallen kloppen met de instellingen, de rondleiding vindt haar knoppen, en de kennisbank spreekt zichzelf niet tegen.',
  'tc.run': 'Controleer teksten', 'tc.running': 'Bezig…', 'tc.copy': 'Kopieer rapport', 'tc.copied': 'Rapport gekopieerd', 'tc.allOk': 'Alles klopt.', 'tc.summary': '{err} fout(en), {warn} waarschuwing(en), {ok} onderdelen in orde',
  'tc.c.parity': 'NL en EN hebben dezelfde teksten', 'tc.c.hygiene': 'Geen lege, dubbele of kapotte teksten', 'tc.c.labels': 'Genoemde knoppen bestaan', 'tc.c.retired': 'Geen verouderde namen', 'tc.c.facts': 'Getallen in de uitleg kloppen met de app',
  'tc.c.tour': 'Rondleiding vindt haar knoppen', 'tc.c.crops': 'Kennisbank: gegevens kloppen met elkaar', 'tc.c.plan': 'Planning past bij de oogstkalender', 'tc.c.icons': 'Elk gewas heeft een icoon', 'tc.skip': 'Overgeslagen: {why}'
}, {
  'ios.why': 'Add the app to your Home Screen: it then opens full screen, without the Safari bar.', 'ios.how': 'Show me how', 'ios.title': 'Add to Home Screen', 'ios.intro': 'This is how Veggie Buddy becomes an app on your Home Screen:',
  'ios.tab.iphone': 'iPhone', 'ios.tab.ipad': 'iPad',
  'ios.ph1': 'Open this page in Safari. This does not work in Chrome or inside another app.', 'ios.ph2': 'Tap ⋯ (More) next to the address bar and choose Share. Already see a Share button at the bottom? Tap that directly.',
  'ios.ph3': 'Scroll down and tap Add to Home Screen. Not there? Tap Edit Actions at the bottom of the list and add it.', 'ios.ph4': 'Keep Open as Web App on and tap Add. Only then does the app open full screen.',
  'ios.pd1': 'Open this page in Safari.', 'ios.pd2': 'Tap the Share button (square with an arrow pointing up) and choose View More.', 'ios.pd3': 'Tap Add to Home Screen.', 'ios.pd4': 'Keep Open as Web App on and tap Add.',
  'ios.outro': 'Then open the app from your Home Screen. Button names can differ slightly per iOS version and language.',
  'ios.mock.share': 'Share', 'ios.mock.add': 'Add to Home Screen', 'ios.mock.web': 'Open as Web App',
  'ios.reinstall.t': 'Cleaner top of the screen', 'ios.reinstall.p': 'Newer iOS versions draw a dark haze over the status bar of apps installed the old way. Remove the app from your Home Screen and add it again. Your data is in your account; you log in again.', 'ios.reinstall.later': 'Later',
  'tour.s4.p': 'Pick a crop and a sowing date. The app builds your schedule and takes night frost into account: frost-tender plants only go outside after the last night frost (15 May by default).',
  'tour.s5.p': 'What can I sow or harvest this month? Browse the calendar and the knowledge base with all crops: season, soil, neighbours, pests and more.',
  'tour.s8.p': 'Make it personal with a photo and colour, choose light or night mode and share your progress. You can restart this tour here too.',
  'notif.desc': 'Care reminders, overdue alerts and weather warnings appear while the app is open. Background notifications follow in a later version.',
  'tip.balcony': 'On a balcony: choose a pot that is big enough (see Pot size on the crop page) and keep it sheltered from wind.',
  'tip.sowSurface': 'Scatter the seed on the soil and press it in lightly (do not cover). Keep it moist and warm ({temp} °C).',
  'ico.title': 'Crop icons', 'ico.intro': '{n} of {total} crops have their own icon. Crops without an icon show their emoji.', 'ico.missing': 'Without icon: {names}.', 'ico.useEmoji': 'Use emoji instead of icons (reloads the app)',
  'tc.title': 'Text check', 'tc.intro': 'Checks that the explanation texts match the app: NL/EN equal, button names between “quotes” really exist, numbers match the settings, the tour finds its buttons, and the knowledge base does not contradict itself.',
  'tc.run': 'Check texts', 'tc.running': 'Working…', 'tc.copy': 'Copy report', 'tc.copied': 'Report copied', 'tc.allOk': 'Everything is consistent.', 'tc.summary': '{err} error(s), {warn} warning(s), {ok} parts fine',
  'tc.c.parity': 'NL and EN have the same texts', 'tc.c.hygiene': 'No empty, doubled or broken texts', 'tc.c.labels': 'Mentioned buttons exist', 'tc.c.retired': 'No outdated names', 'tc.c.facts': 'Numbers in the explanations match the app',
  'tc.c.tour': 'The tour finds its buttons', 'tc.c.crops': 'Knowledge base: data is consistent', 'tc.c.plan': 'Planning fits the harvest calendar', 'tc.c.icons': 'Every crop has an icon', 'tc.skip': 'Skipped: {why}'
});
