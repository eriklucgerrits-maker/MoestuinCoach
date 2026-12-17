/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.9.2', date: '2026-12-17',
  notes: {
    nl: ['Zaaiplanner: altijd een ingang op Home en in Mijn tuin, en in Profiel staat hij nu bovenaan.', 'Per moment nog twee knoppen in beeld (Nu starten en Meer); Verwijderen vraagt eerst of je het zeker weet.', 'Teksten zeggen nu zaaien of planten, zodat het ook klopt voor struiken.'],
    en: ['Sowing planner: always an entry on Home and in My garden, and in Profile it now sits higher up.', 'Per moment only two buttons in view (Start now and More); Delete first asks if you are sure.', 'Texts now say sow or plant, so they also fit shrubs.']
  }
};
