/* i18n12.js - versie 2.9.2: teksten voor de planner-reparaties (NL, EN, DE, FR, ES). Overschrijft een paar teksten uit i18n11.js.
   De waarden gaan rechtstreeks in MV.i18n.DEF, zodat ze ook de bestaande teksten vervangen (addRows overschrijft niet overal).
   Geen aanhalingstekens in de teksten (de Tekstcontrole zoekt die op als knopnamen). */
(function () {
  // [sleutel, nl, en, de, fr, es]
  const R = [
    ['pl.act.more', 'Meer', 'More', 'Mehr', 'Plus', 'Más'],
    ['pl.del.confirm', 'Zeker weten?', 'Sure?', 'Sicher?', 'Sûr ?', '¿Seguro?'],
    ['pl.home.due', 'Tijd om te zaaien of te planten', 'Time to sow or plant', 'Zeit zum Säen oder Pflanzen', 'C’est le moment de semer ou de planter', 'Es hora de sembrar o plantar'],
    ['pl.home.next', 'Komende zaai- en plantmomenten', 'Upcoming sowing and planting moments', 'Kommende Aussaat- und Pflanztermine', 'Prochains semis et plantations', 'Próximas siembras y plantaciones'],
    ['pl.toast.due', 'Tijd om te zaaien of te planten: {names}', 'Time to sow or plant: {names}', 'Zeit zum Säen oder Pflanzen: {names}', 'C’est le moment de semer ou de planter : {names}', 'Es hora de sembrar o plantar: {names}'],
    ['pl.ics.alarm', 'Tijd om te zaaien of te planten: {crop}', 'Time to sow or plant: {crop}', 'Zeit zum Säen oder Pflanzen: {crop}', 'C’est le moment de semer ou de planter : {crop}', 'Es hora de sembrar o plantar: {crop}'],
    ['pl.home.invite.btn', 'Zaaien en planten plannen', 'Plan sowing and planting', 'Aussaat und Pflanzung planen', 'Planifier semis et plantations', 'Planificar siembra y plantación'],
    ['pl.start.btn', 'Zaaien en planten plannen', 'Plan sowing and planting', 'Aussaat und Pflanzung planen', 'Planifier semis et plantations', 'Planificar siembra y plantación']
  ];
  const D = MV.i18n.DEF; ['nl', 'en', 'de', 'fr', 'es'].forEach((l, i) => { D[l] = D[l] || {}; R.forEach((r) => { D[l][r[0]] = r[i + 1]; }); });
  MV.i18n12 = { keys: R.map((r) => r[0]) };
})();
