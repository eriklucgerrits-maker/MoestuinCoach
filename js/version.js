/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.9.5', date: '2026-12-17',
  notes: {
    nl: ['Pop-ups van de Zaaiplanner netjes op iPhone, iPad en desktop: het datumveld past in zijn vak, de plekken staan in een gelijk raster en de onderste knoppen breken niet meer af.', 'Home, Profiel en Testlab hebben op desktop dezelfde breedte en uitlijning als Mijn tuin; Home en Testlab in twee kolommen.', 'Knoppen zijn op een telefoon minstens 44 px hoog.'],
    en: ['Sowing planner pop-ups tidy on iPhone, iPad and desktop: the date field fits its box, the places sit in an even grid and the bottom buttons no longer wrap.', 'Home, Profile and Test lab have the same width and alignment as My garden on desktop; Home and Test lab in two columns.', 'Buttons are at least 44 px high on a phone.']
  }
};
