/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.9.0', date: '2026-12-17',
  notes: {
    nl: ['Nieuw: Zaaiplanner. Plan wat je later wilt kweken: de app adviseert zaai- en plantmomenten, je kiest er een of meer, en je krijgt een herinnering.', 'Per gewas kies je meerdere plekken: volle grond, kas en bak of pot. De kas begint in het voorjaar ongeveer vier weken eerder.', 'Herinneringen op Home en als agenda-bestand (.ics) met meldingen buiten de app.'],
    en: ['New: Sowing planner. Plan what you want to grow later: the app advises sowing and planting moments, you choose one or more, and you get a reminder.', 'Per crop you choose several places: open ground, greenhouse and raised bed or pot. The greenhouse starts about four weeks earlier in spring.', 'Reminders on Home and as a calendar file (.ics) with notifications outside the app.']
  }
};
