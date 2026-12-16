/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.7.1', date: '2026-12-16',
  notes: {
    nl: ['Nieuw: “Waarom krijg ik dit advies?” – per gewas de herkomst van kiem-, zaai-, uitplant-, oogst-, afstands- en vorstadviezen, met bron, link en betrouwbaarheid.', 'Nieuw overzicht “Bronnen & betrouwbaarheid” in Profiel: alle bronnen, uitleg van de niveaus en welke gewassen een bron hebben.', 'Waar bronnen elkaar tegenspreken staan ze naast elkaar.'],
    en: ['New: “Why am I getting this advice?” – per crop the origin of germination, sowing, planting-out, harvest, spacing and frost advice, with source, link and reliability.', 'New overview “Sources & reliability” in Profile: all sources, an explanation of the levels and which crops have a source.', 'Where sources contradict each other they are shown side by side.']
  }
};
