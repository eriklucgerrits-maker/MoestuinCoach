/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.10.0', date: '2026-12-20',
  notes: {
    nl: ['Home: de komende zaai- en plantmomenten staan nu in een carrousel (zoals Mijn plantvriendjes), met een klein plus-knopje om er nog een te plannen.', 'Plantpagina: nieuwe knop Instellingen. Daar pas je naam, methode, startdatum en de datum van afgeronde stappen aan, rond je een plant af of verwijder je hem, en je kunt wijzigingen ongedaan maken en verwijderde planten 60 dagen herstellen.', 'Registreren met een bedrijfsmailadres is niet meer toegestaan.'],
    en: ['Home: upcoming sowing and planting moments are now in a carousel (like My plant friends), with a small plus button to plan another one.', 'Plant page: new Settings button. Change name, method, start date and the date of finished steps, finish or delete a plant, undo changes and restore deleted plants for 60 days.', 'Registering with a company email address is no longer allowed.']
  }
};
