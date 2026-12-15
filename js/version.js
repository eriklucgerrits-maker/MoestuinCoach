/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.7.0', date: '2026-12-15',
  notes: {
    nl: ['Versiegeschiedenis: tik onderin het menu op het versienummer om te zien wat er in elke versie is veranderd.', 'Het versienummer staat nu onderin het menu (in de zijbalk en onder de tabbalk).', 'De kaart “Scan een plant” is van Home gehaald; de Planten scanner staat in het menu.'],
    en: ['Version history: tap the version number at the bottom of the menu to see what changed in each version.', 'The version number now sits at the bottom of the menu (in the sidebar and below the tab bar).', 'The “Scan a plant” card was removed from Home; the Plant scanner is in the menu.']
  }
};
