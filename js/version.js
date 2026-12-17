/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.9.4', date: '2026-12-17',
  notes: {
    nl: ['Home: je plantvriendjes staan gesorteerd op taken (meeste eerst) en krijgen een bolletje met het aantal taken van vandaag of verlopen. Hetzelfde bolletje staat in Mijn tuin.', 'De rij Mijn plantvriendjes loopt rond: na de laatste kaart volgt de eerste. Nieuwe plant is nu een klein plus-knopje naast de titel.', 'Introducties voor 49 gewassen die er nog geen hadden, op basis van de RHS.'],
    en: ['Home: your plant friends are sorted by tasks (most first) and get a badge with the number of tasks due today or overdue. The same badge appears in My garden.', 'The My plant friends row loops: after the last card comes the first. New plant is now a small plus button next to the title.', 'Introductions for 49 crops that had none yet, based on the RHS.']
  }
};
