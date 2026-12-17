/* i18n13.js - versie 2.9.3: teksten voor "Nieuwe plant als eerste" en "Kennis aanvullen" (NL, EN, DE, FR, ES).
   Geen aanhalingstekens in de teksten (de Tekstcontrole zoekt die op als knopnamen); lange teksten eindigen op een leesteken. */
(function () {
  // [sleutel, nl, en, de, fr, es]
  const R = [
    ['ph.add', 'Nieuwe plant', 'New plant', 'Neue Pflanze', 'Nouvelle plante', 'Nueva planta'],
    ['ph.add.aria', 'Nieuwe plant toevoegen', 'Add a new plant', 'Neue Pflanze hinzufügen', 'Ajouter une nouvelle plante', 'Añadir una planta nueva'],
    ['kn.title', 'Kennis aanvullen', 'Complete the knowledge', 'Wissen ergänzen', 'Compléter les connaissances', 'Completar el conocimiento'],
    ['kn.intro', 'Controleert welke gewassen in de database nog kennis missen. Lege velden worden aangevuld uit de bronnen, alleen als ze leeg zijn. Er wordt niets naar de database geschreven.', 'Checks which crops in the database still lack knowledge. Empty fields are filled from the sources, only when they are empty. Nothing is written to the database.', 'Prüft, welchen Pflanzen in der Datenbank noch Wissen fehlt. Leere Felder werden aus den Quellen ergänzt, nur wenn sie leer sind. Es wird nichts in die Datenbank geschrieben.', 'Vérifie quels légumes de la base manquent encore de connaissances. Les champs vides sont complétés à partir des sources, seulement s’ils sont vides. Rien n’est écrit dans la base.', 'Comprueba qué cultivos de la base aún carecen de conocimiento. Los campos vacíos se completan con las fuentes, solo si están vacíos. No se escribe nada en la base de datos.'],
    ['kn.summary', '{ok} van {n} gewassen compleet. {fx} velden aangevuld uit bronnen, {miss} velden missen nog.', '{ok} of {n} crops complete. {fx} fields filled from sources, {miss} fields still missing.', '{ok} von {n} Pflanzen vollständig. {fx} Felder aus Quellen ergänzt, {miss} Felder fehlen noch.', '{ok} légumes sur {n} complets. {fx} champs complétés par les sources, {miss} champs manquent encore.', '{ok} de {n} cultivos completos. {fx} campos completados con fuentes, {miss} campos aún faltan.'],
    ['kn.badge', '{ok}/{n} compleet', '{ok}/{n} complete', '{ok}/{n} vollständig', '{ok}/{n} complets', '{ok}/{n} completos'],
    ['kn.field.intro', 'Introductie', 'Introduction', 'Einleitung', 'Introduction', 'Introducción'],
    ['kn.field.tip', 'Tip', 'Tip', 'Tipp', 'Astuce', 'Consejo'],
    ['kn.field.harvest_tip', 'Oogsttip', 'Harvest tip', 'Erntetipp', 'Astuce de récolte', 'Consejo de cosecha'],
    ['kn.field.germ_days', 'Kiemdagen', 'Germination days', 'Keimtage', 'Jours de germination', 'Días de germinación'],
    ['kn.field.harvest_days', 'Dagen tot oogst', 'Days to harvest', 'Tage bis zur Ernte', 'Jours jusqu’à la récolte', 'Días hasta la cosecha'],
    ['kn.field.months', 'Zaai- of plantmaanden', 'Sowing or planting months', 'Aussaat- oder Pflanzmonate', 'Mois de semis ou de plantation', 'Meses de siembra o plantación'],
    ['kn.field.harvest', 'Oogstmaanden', 'Harvest months', 'Erntemonate', 'Mois de récolte', 'Meses de cosecha'],
    ['kn.field.problems', 'Plagen en ziekten', 'Pests and diseases', 'Schädlinge und Krankheiten', 'Ravageurs et maladies', 'Plagas y enfermedades'],
    ['kn.field.spacing', 'Plantafstand', 'Plant spacing', 'Pflanzabstand', 'Distance entre plants', 'Distancia entre plantas'],
    ['kn.filled', 'Aangevuld uit bronnen', 'Filled from sources', 'Aus Quellen ergänzt', 'Complété par les sources', 'Completado con fuentes'],
    ['kn.missing', 'Mist nog', 'Still missing', 'Fehlt noch', 'Manque encore', 'Aún falta'],
    ['kn.none', 'Alle gewassen zijn compleet.', 'All crops are complete.', 'Alle Pflanzen sind vollständig.', 'Tous les légumes sont complets.', 'Todos los cultivos están completos.'],
    ['kn.list', 'Gewassen met ontbrekende kennis ({n})', 'Crops with missing knowledge ({n})', 'Pflanzen mit fehlendem Wissen ({n})', 'Légumes avec connaissances manquantes ({n})', 'Cultivos con conocimiento que falta ({n})'],
    ['kn.listFilled', 'Aangevulde gewassen ({n})', 'Crops filled in ({n})', 'Ergänzte Pflanzen ({n})', 'Légumes complétés ({n})', 'Cultivos completados ({n})'],
    ['kn.nosrc', 'geen bron', 'no source', 'keine Quelle', 'pas de source', 'sin fuente'],
    ['kn.copy', 'Kopieer rapport', 'Copy report', 'Bericht kopieren', 'Copier le rapport', 'Copiar informe'],
    ['kn.copied', 'Rapport gekopieerd', 'Report copied', 'Bericht kopiert', 'Rapport copié', 'Informe copiado'],
    ['kn.copyJson', 'Kopieer ontbrekend (JSON)', 'Copy missing (JSON)', 'Fehlendes kopieren (JSON)', 'Copier les manques (JSON)', 'Copiar lo que falta (JSON)'],
    ['kn.copiedJson', '{n} gewassen gekopieerd (JSON)', '{n} crops copied (JSON)', '{n} Pflanzen kopiert (JSON)', '{n} légumes copiés (JSON)', '{n} cultivos copiados (JSON)'],
    ['kn.toggle.on', 'Aanvullen uit bronnen: aan', 'Fill from sources: on', 'Aus Quellen ergänzen: an', 'Compléter par les sources : activé', 'Completar con fuentes: activado'],
    ['kn.toggle.off', 'Aanvullen uit bronnen: uit', 'Fill from sources: off', 'Aus Quellen ergänzen: aus', 'Compléter par les sources : désactivé', 'Completar con fuentes: desactivado'],
    ['kn.note.db', 'Vastleggen in de database kan per gewas in Beheer → Groenten: open het gewas en sla het op. Controleer daarna of de tekst er staat.', 'You can save it to the database per crop in Admin → Crops: open the crop and save it. Then check that the text is there.', 'Du kannst es pro Pflanze in Verwaltung → Gemüse in der Datenbank speichern: Öffne die Pflanze und speichere sie. Prüfe danach, ob der Text da ist.', 'Tu peux l’enregistrer dans la base pour chaque légume via Admin → Légumes : ouvre le légume et enregistre-le. Vérifie ensuite que le texte est bien là.', 'Puedes guardarlo en la base de datos por cultivo en Administración → Hortalizas: abre el cultivo y guárdalo. Después comprueba que el texto esté ahí.'],
    ['kn.t.src', 'Uit de bronnen ({n}):', 'From the sources ({n}):', 'Aus den Quellen ({n}):', 'D’après les sources ({n}) :', 'Según las fuentes ({n}):'],
    ['kn.t.germ', 'kiemt in {r} dagen', 'germinates in {r} days', 'keimt in {r} Tagen', 'germe en {r} jours', 'germina en {r} días'],
    ['kn.t.topt', 'optimale kiemtemperatuur {r} °C', 'optimal germination temperature {r} °C', 'optimale Keimtemperatur {r} °C', 'température de germination optimale {r} °C', 'temperatura óptima de germinación {r} °C'],
    ['kn.t.depth', 'zaaidiepte {r} cm', 'sowing depth {r} cm', 'Saattiefe {r} cm', 'profondeur de semis {r} cm', 'profundidad de siembra {r} cm'],
    ['kn.t.gap', 'plantafstand {r} cm', 'plant spacing {r} cm', 'Pflanzabstand {r} cm', 'distance entre plants {r} cm', 'distancia entre plantas {r} cm'],
    ['kn.t.row', 'rijafstand {r} cm', 'row spacing {r} cm', 'Reihenabstand {r} cm', 'écart entre rangs {r} cm', 'distancia entre filas {r} cm'],
    ['kn.t.harvestM', 'oogst {m}', 'harvest {m}', 'Ernte {m}', 'récolte {m}', 'cosecha {m}'],
    ['kn.t.harvestD', 'ongeveer {r} dagen tot oogst', 'about {r} days to harvest', 'etwa {r} Tage bis zur Ernte', 'environ {r} jours jusqu’à la récolte', 'unos {r} días hasta la cosecha'],
    ['kn.t.allYear', 'het hele jaar', 'all year', 'das ganze Jahr', 'toute l’année', 'todo el año'],
    ['kn.diag', 'Diagnose: functies in de store die lijken op statistieken of logboeken: {found}. Stuur deze regel mee als je hulp vraagt.', 'Diagnosis: store functions that look like statistics or logs: {found}. Include this line when you ask for help.', 'Diagnose: Funktionen im Store, die nach Statistik oder Protokoll aussehen: {found}. Sende diese Zeile mit, wenn du Hilfe brauchst.', 'Diagnostic : fonctions du store qui ressemblent à des statistiques ou des journaux : {found}. Joins cette ligne si tu demandes de l’aide.', 'Diagnóstico: funciones del store que parecen estadísticas o registros: {found}. Incluye esta línea si pides ayuda.'],
    ['kn.diag.none', 'geen', 'none', 'keine', 'aucune', 'ninguna']
  ];
  const nl = {}, en = {}; R.forEach((r) => { nl[r[0]] = r[1]; en[r[0]] = r[2]; }); if (MV.i18n.extend) MV.i18n.extend(nl, en);
  const rows = R.map((r) => [r[0], r[3], r[4], r[5]]);
  if (typeof MV.i18n.addRows === 'function') MV.i18n.addRows(rows); else rows.forEach((r) => { ['de', 'fr', 'es'].forEach((l, i) => { (MV.i18n.DEF[l] = MV.i18n.DEF[l] || {})[r[0]] = r[i + 1]; }); });
  MV.i18n13 = { keys: R.map((r) => r[0]) };
})();
