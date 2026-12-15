/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner). */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.4.0', date: '2026-12-15',
  notes: {
    nl: ['Bovenkant van het scherm: statusbalk zonder blur-waas, alles een paar pixels lager en de achtergrond loopt helemaal naar boven (ook op iPad liggend). Voor iPhone/iPad: eenmalig de app opnieuw op je beginscherm zetten.', 'Eigen SVG-iconen voor alle gewassen, in plaats van emoji.',
      'Uitlegteksten gecorrigeerd (installeren op iOS 26/27, rondleiding, balkon-tip, “Zaai 0 cm diep”) en een Tekstcontrole in het Testlab.', 'Profiel: dubbele “Profiel aanpassen” weggehaald; een plant opent weer op het tabblad Plan.'],
    en: ['Top of the screen: status bar without the blur haze, everything a few pixels lower and the background runs all the way up (iPad landscape too). On iPhone/iPad: re-add the app to your Home Screen once.', 'Own SVG icons for all crops instead of emoji.',
      'Explanation texts corrected (installing on iOS 26/27, tour, balcony tip, “Sow 0 cm deep”) and a Text check in the Test lab.', 'Profile: duplicate “Edit profile” removed; a plant opens on the Plan tab again.']
  }
};
