/* i18n14.js - versie 2.9.4: teksten voor het bolletje met taken, het kleine plus-knopje en de diagnose (NL, EN, DE, FR, ES).
   Geen aanhalingstekens in de teksten (de Tekstcontrole zoekt die op als knopnamen); lange teksten eindigen op een leesteken. */
(function () {
  // [sleutel, nl, en, de, fr, es]
  const R = [
    ['ph.badge.one', '1 taak vandaag of verlopen', '1 task due today or overdue', '1 Aufgabe heute oder überfällig', '1 tâche pour aujourd’hui ou en retard', '1 tarea para hoy o atrasada'],
    ['ph.badge.many', '{n} taken vandaag of verlopen', '{n} tasks due today or overdue', '{n} Aufgaben heute oder überfällig', '{n} tâches pour aujourd’hui ou en retard', '{n} tareas para hoy o atrasadas'],
    ['ph.diag.title', 'Taakbolletjes', 'Task badges', 'Aufgaben-Punkte', 'Pastilles de tâches', 'Marcas de tareas'],
    ['ph.diag.intro', 'Zo bepaalt de app welke plantvriendjes een bolletje krijgen en in welke volgorde ze staan. Zie je geen bolletjes terwijl er taken zijn, kopieer dan deze regel en stuur hem mee.', 'This is how the app decides which plant friends get a badge and in which order they appear. If you see no badges although there are tasks, copy this line and send it along.', 'So entscheidet die App, welche Pflanzenfreunde einen Punkt bekommen und in welcher Reihenfolge sie stehen. Siehst du keine Punkte, obwohl es Aufgaben gibt, kopiere diese Zeile und sende sie mit.', 'Voici comment l’app décide quels amis-plantes reçoivent une pastille et dans quel ordre ils s’affichent. Si tu ne vois pas de pastilles alors qu’il y a des tâches, copie cette ligne et envoie-la.', 'Así decide la app qué amigos-planta reciben una marca y en qué orden aparecen. Si no ves marcas aunque haya tareas, copia esta línea y envíala.'],
    ['ph.diag.copy', 'Kopieer diagnose', 'Copy diagnosis', 'Diagnose kopieren', 'Copier le diagnostic', 'Copiar diagnóstico'],
    ['ph.diag.copied', 'Diagnose gekopieerd', 'Diagnosis copied', 'Diagnose kopiert', 'Diagnostic copié', 'Diagnóstico copiado'],
    ['ph.diag.line', 'bron: {source} · planten: {plants} · taakregels gevonden: {rows} · gekoppeld aan een plant: {matched} · planten met taken vandaag of verlopen: {with}.', 'source: {source} · plants: {plants} · task rows found: {rows} · linked to a plant: {matched} · plants with tasks due today or overdue: {with}.', 'Quelle: {source} · Pflanzen: {plants} · Aufgabenzeilen gefunden: {rows} · einer Pflanze zugeordnet: {matched} · Pflanzen mit Aufgaben heute oder überfällig: {with}.', 'source : {source} · plantes : {plants} · lignes de tâches trouvées : {rows} · liées à une plante : {matched} · plantes avec tâches pour aujourd’hui ou en retard : {with}.', 'fuente: {source} · plantas: {plants} · filas de tareas halladas: {rows} · vinculadas a una planta: {matched} · plantas con tareas para hoy o atrasadas: {with}.'],
    ['ph.diag.none', 'geen', 'none', 'keine', 'aucune', 'ninguna']
  ];
  const nl = {}, en = {}; R.forEach((r) => { nl[r[0]] = r[1]; en[r[0]] = r[2]; }); if (MV.i18n.extend) MV.i18n.extend(nl, en);
  const rows = R.map((r) => [r[0], r[3], r[4], r[5]]);
  if (typeof MV.i18n.addRows === 'function') MV.i18n.addRows(rows); else rows.forEach((r) => { ['de', 'fr', 'es'].forEach((l, i) => { (MV.i18n.DEF[l] = MV.i18n.DEF[l] || {})[r[0]] = r[i + 1]; }); });
  MV.i18n14 = { keys: R.map((r) => r[0]) };
})();
