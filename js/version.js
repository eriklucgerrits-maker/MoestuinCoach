/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner). */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.1.0', date: '2026-12-14',
  notes: {
    nl: ['Naar beneden trekken ververst de app (iPhone en iPad), op desktop de verversknop bovenin.', 'Volledig verversen: wist app-bestanden uit het geheugen en laadt alles opnieuw (ook in Beheer).', 'Versienummer en updatemelding.',
      'Plantendokter: nieuw tabblad “Welke plant?” herkent een plant aan blad, bloem of vrucht (Pl@ntNet).', 'Plantendokter: foto-diagnose werkt via de Appwrite-functie; verbindingstest in Beheer → Instellingen.'],
    en: ['Pull down to refresh the app (iPhone and iPad); on desktop use the refresh button at the top.', 'Full refresh: clears cached app files and reloads everything (also in Admin).', 'Version number and update notice.',
      'Plant doctor: new “Which plant?” tab identifies a plant from a leaf, flower or fruit (Pl@ntNet).', 'Plant doctor: photo diagnosis runs through the Appwrite function; connection test in Admin → Settings.']
  }
};
