/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner).
   LET OP: de eerste 'v:' in dit bestand moet het versienummer zijn (de updatecontrole leest die). De volledige geschiedenis staat in js/history.js. */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.8.1', date: '2026-12-16',
  notes: {
    nl: ['Tekstcontrole: fout-alarmen weggehaald (hashtags, technische namen, gewassen die je als plant koopt) en bij de planning-waarschuwingen staat nu wat de bronnen zeggen.', '“Plantendokter” in het plantlogboek heet nu “Planten scanner”.', 'Nieuw in de Tekstcontrole: de knop “Kopieer ontbrekende vertalingen”.'],
    en: ['Text check: false alarms removed (hashtags, technical names, crops you buy as plants) and the planning warnings now say what the sources say.', '“Plant doctor” in the plant log is now “Plant scanner”.', 'New in the Text check: the “Copy missing translations” button.']
  }
};
