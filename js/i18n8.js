/* i18n8.js - versie 2.7: teksten voor versiegeschiedenis + aangepaste Testlab-stap voor de Planten scanner. */
MV.i18n.extend({
  'cl.title': 'Versiegeschiedenis', 'cl.current': 'Huidige versie', 'cl.earlier': 'Eerdere versies', 'cl.chip': 'Versie {v}', 'cl.chipAria': 'Versie {v}. Tik om te zien wat er nieuw is.', 'cl.new': 'Nieuw',
  'cl.noNotes': 'Geen notities voor deze versie.', 'cl.langNote': 'De versienotities zijn er in het Nederlands en Engels; hier in het Engels.', 'cl.newer': 'Nieuwere versie {v} beschikbaar',
  'lab.story.scan.s1': 'Tik op de ronde scanknop onderaan (iPhone/iPad) of op “Planten scanner” in de zijbalk (iPad liggend/desktop).'
}, {
  'cl.title': 'Version history', 'cl.current': 'Current version', 'cl.earlier': 'Earlier versions', 'cl.chip': 'Version {v}', 'cl.chipAria': 'Version {v}. Tap to see what’s new.', 'cl.new': 'New',
  'cl.noNotes': 'No notes for this version.', 'cl.langNote': 'Version notes are available in Dutch and English.', 'cl.newer': 'Newer version {v} available',
  'lab.story.scan.s1': 'Tap the round scan button at the bottom (iPhone/iPad) or “Plant scanner” in the sidebar (iPad landscape/desktop).'
});
(function () {
  const rows = [
    ['cl.title', 'Versionsverlauf', 'Historique des versions', 'Historial de versiones'],
    ['cl.current', 'Aktuelle Version', 'Version actuelle', 'Versión actual'],
    ['cl.earlier', 'Frühere Versionen', 'Versions précédentes', 'Versiones anteriores'],
    ['cl.chip', 'Version {v}', 'Version {v}', 'Versión {v}'],
    ['cl.chipAria', 'Version {v}. Tippen, um Neuigkeiten zu sehen.', 'Version {v}. Touche pour voir les nouveautés.', 'Versión {v}. Toca para ver las novedades.'],
    ['cl.new', 'Neu', 'Nouveau', 'Nuevo'],
    ['cl.noNotes', 'Keine Notizen zu dieser Version.', 'Aucune note pour cette version.', 'Sin notas para esta versión.'],
    ['cl.langNote', 'Die Versionshinweise gibt es auf Niederländisch und Englisch; hier auf Englisch.', 'Les notes de version existent en néerlandais et en anglais ; ici en anglais.', 'Las notas de versión existen en neerlandés e inglés; aquí en inglés.'],
    ['cl.newer', 'Neuere Version {v} verfügbar', 'Version plus récente {v} disponible', 'Versión más reciente {v} disponible']
  ];
  const I = MV.i18n; if (typeof I.addRows === 'function') I.addRows(rows);
  else rows.forEach((r) => { ['de', 'fr', 'es'].forEach((l, i) => { (I.DEF[l] = I.DEF[l] || {})[r[0]] = r[i + 1]; }); });
})();
