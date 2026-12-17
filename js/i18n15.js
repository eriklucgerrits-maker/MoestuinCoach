/* i18n15.js - versie 2.9.5: twee korte teksten voor de pop-ups (NL, EN, DE, FR, ES). Overschrijft pl.save uit i18n11.js: de lange tekst kwam op een iPhone op twee regels. */
(function () {
  // [sleutel, nl, en, de, fr, es]
  const R = [
    ['pl.save', 'Opslaan ({n})', 'Save ({n})', 'Speichern ({n})', 'Enregistrer ({n})', 'Guardar ({n})'],
    ['pl.custom.ph', 'Kies een datum', 'Pick a date', 'Datum wählen', 'Choisir une date', 'Elegir una fecha']
  ];
  const D = MV.i18n.DEF; ['nl', 'en', 'de', 'fr', 'es'].forEach((l, i) => { D[l] = D[l] || {}; R.forEach((r) => { D[l][r[0]] = r[i + 1]; }); });
  MV.i18n15 = { keys: R.map((r) => r[0]) };
})();
