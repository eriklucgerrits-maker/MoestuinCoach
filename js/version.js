/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.9.3', date: '2026-12-17',
  notes: {
    nl: ['Home: de knop Nieuwe plant staat nu als eerste in de rij Mijn plantvriendjes.', 'Beheer: nieuwe kaart Kennis aanvullen. Hij laat zien welke gewassen kennis missen en vult lege tips en oogsttips aan met cijfers uit de bronnen.', 'Beheer: de kaart Verzoeken van gebruikers staat nu onder de tabbladen in plaats van boven de titel.'],
    en: ['Home: the New plant button is now the first item in the My plant friends row.', 'Admin: new card Complete the knowledge. It shows which crops lack knowledge and fills empty tips and harvest tips with figures from the sources.', 'Admin: the User requests card now sits under the tabs instead of above the title.']
  }
};
