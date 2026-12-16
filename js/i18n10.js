/* i18n10.js - versie 2.8.1: teksten voor de duiding in de Tekstcontrole en de knop voor ontbrekende vertalingen (NL, EN, DE, FR, ES). */
(function () {
  const R = [
    ['tc.plan.in', 'bronnen: oogst {m}. De planning ({p}) valt binnen de bronnen; de oogstmaanden van dit gewas zijn smaller. Overweeg ze aan te vullen in Beheer → Groenten.', 'sources: harvest {m}. The planning ({p}) falls within the sources; this crop’s harvest months are narrower. Consider extending them in Admin → Crops.', 'Quellen: Ernte {m}. Die Planung ({p}) liegt innerhalb der Quellen; die Erntemonate dieser Pflanze sind enger. Erwäge, sie unter Verwaltung → Gemüse zu ergänzen.', 'sources : récolte {m}. Le calendrier ({p}) est dans les sources ; les mois de récolte de ce légume sont plus étroits. Pense à les compléter dans Admin → Légumes.', 'fuentes: cosecha {m}. La planificación ({p}) está dentro de las fuentes; los meses de cosecha de este cultivo son más estrechos. Considera ampliarlos en Administración → Hortalizas.'],
    ['tc.plan.out', 'bronnen: oogst {m}. De planning ({p}) valt erbuiten: controleer de dagen tot oogst of de zaaimaand in Beheer → Groenten.', 'sources: harvest {m}. The planning ({p}) falls outside them: check the days to harvest or the sowing month in Admin → Crops.', 'Quellen: Ernte {m}. Die Planung ({p}) liegt außerhalb: prüfe die Tage bis zur Ernte oder den Aussaatmonat unter Verwaltung → Gemüse.', 'sources : récolte {m}. Le calendrier ({p}) est en dehors : vérifie les jours jusqu’à la récolte ou le mois de semis dans Admin → Légumes.', 'fuentes: cosecha {m}. La planificación ({p}) queda fuera: revisa los días hasta la cosecha o el mes de siembra en Administración → Hortalizas.'],
    ['tc.plan.nosrc', 'geen bron vastgelegd voor dit gewas', 'no source recorded for this crop', 'keine Quelle für diese Pflanze festgehalten', 'aucune source enregistrée pour ce légume', 'sin fuente registrada para este cultivo'],
    ['tc.plan.days', 'dagen', 'days', 'Tage', 'jours', 'días'],
    ['tc.plan.allYear', 'het hele jaar', 'all year', 'das ganze Jahr', 'toute l’année', 'todo el año'],
    ['tc.copyLangs', 'Kopieer ontbrekende vertalingen', 'Copy missing translations', 'Fehlende Übersetzungen kopieren', 'Copier les traductions manquantes', 'Copiar traducciones que faltan'],
    ['tc.copiedLangs', '{n} teksten gekopieerd (JSON)', '{n} texts copied (JSON)', '{n} Texte kopiert (JSON)', '{n} textes copiés (JSON)', '{n} textos copiados (JSON)'],
    ['tc.noLangs', 'Geen ontbrekende vertalingen gevonden.', 'No missing translations found.', 'Keine fehlenden Übersetzungen gefunden.', 'Aucune traduction manquante.', 'No faltan traducciones.']
  ];
  const nl = {}, en = {}; R.forEach((r) => { nl[r[0]] = r[1]; en[r[0]] = r[2]; }); MV.i18n.extend(nl, en);
  const rows = R.map((r) => [r[0], r[3], r[4], r[5]]);
  if (typeof MV.i18n.addRows === 'function') MV.i18n.addRows(rows); else rows.forEach((r) => { ['de', 'fr', 'es'].forEach((l, i) => { (MV.i18n.DEF[l] = MV.i18n.DEF[l] || {})[r[0]] = r[i + 1]; }); });
})();
