/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner). */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.3.1', date: '2026-12-14',
  notes: {
    nl: ['Foto’s (profielfoto en plantfoto’s) worden nu ook getoond op het gratis Appwrite-abonnement.', 'Plantendokter heet nu Planten scanner: herken een plant aan blad, bloem of vrucht. “Wat is er mis?” (gezondheid) is tijdelijk verborgen.', 'Uitloggen staat nu bovenaan in Profiel, direct onder je naam en e-mailadres.', 'Doorgaan met Google en Apple is van het inlogscherm gehaald (werkte nog niet). Google en Apple kun je los weer aanzetten in js/tweaks.js.'],
    en: ['Photos (profile photo and plant photos) are now also shown on the free Appwrite plan.', 'Plant doctor is now Plant scanner: identify a plant from a leaf, flower or fruit. “What’s wrong?” (health) is hidden for now.', 'Log out is now at the top of Profile, right under your name and email.', 'Continue with Google and Apple has been removed from the login screen (it did not work yet). You can switch Google and Apple back on separately in js/tweaks.js.']
  }
};
