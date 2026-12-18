/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.9.6', date: '2026-12-17',
  notes: {
    nl: ['Vernieuwde rondleiding: 11 korte stappen over Home, je plantvriendjes, de Zaaiplanner, het menu, de Planten scanner en je profiel. De spotlight wijst nu altijd het juiste aan.', 'Je start de rondleiding opnieuw via Profiel. Tijdens de rondleiding kun je met de pijltjestoetsen bladeren en met Escape sluiten.'],
    en: ['Refreshed tour: 11 short steps about Home, your plant friends, the Sowing planner, the menu, the Plant scanner and your profile. The spotlight now always points at the right thing.', 'You restart the tour from Profile. During the tour you can page with the arrow keys and close with Escape.']
  }
};
