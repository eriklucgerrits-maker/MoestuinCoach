/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.9.1', date: '2026-12-17',
  notes: {
    nl: ['Zaaiplanner: twee extra plekken, balkon en vensterbank.', 'De plek die je in de planner kiest wordt bij de plant bewaard en staat op de plantpagina, waar je hem kunt aanpassen.', 'Je kunt nu de datum van een gepland moment wijzigen.'],
    en: ['Sowing planner: two extra places, balcony and windowsill.', 'The place you choose in the planner is saved with the plant and shown on the plant page, where you can change it.', 'You can now change the date of a planned moment.']
  }
};
