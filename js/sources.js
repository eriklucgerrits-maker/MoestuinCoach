/* Moestuinvriendje – bronnen & herkomst van adviezen (sources.js)
   Wat doet dit bestand?
   - Bevat per gewas de herkomst van kiem-, zaai-, plant-, oogst- en afstandsadviezen, met bron, link, betrouwbaarheid en controledatum.
   - Toont "Waarom krijg ik dit advies?" (onderlaag) en een overzicht "Bronnen & betrouwbaarheid".
   - Zelfstandig: leest niets uit seed.js en past geen bestaande code aan. Zonder dit bestand werkt de rest van de app precies zoals voorheen.
   Aanroepen:
     MV.sources.open('tomaat')          -> onderbouwing van één gewas
     MV.sources.open('tomaat','kiemen') -> idem, springt naar dat onderwerp
     MV.sources.openAll()               -> overzicht van alle bronnen + uitleg betrouwbaarheid
     <button data-why="tomaat">Waarom dit advies?</button>   -> werkt automatisch (klik-delegatie)
     <button data-bronnen>Bronnen</button>                   -> idem voor het overzicht */
(function () {
  'use strict';
  var CHECKED = '16 december 2026';

  /* ---------- Betrouwbaarheidsniveaus ---------- */
  var LEVELS = {
    A: { icon: '🟢', label: 'Gevalideerde bron', hint: 'Overheid, voorlichtingsdienst of kennisinstituut (bv. KNMI, RHS, Alberta Agriculture).' },
    B: { icon: '🟠', label: 'Praktijkbron', hint: 'Veelgebruikte moestuingids of kalender; niet wetenschappelijk getoetst, wel consistent met andere bronnen.' },
    C: { icon: '🔴', label: 'Vuistregel / ontwerpregel', hint: 'Regel van de app of volksweerkunde zonder harde bron. Indicatief, geen garantie.' }
  };

  /* ---------- Bronnenregister (alleen pagina's die ik daadwerkelijk heb ingezien) ---------- */
  var SRC = {
    alberta: { naam: 'Alberta Agriculture and Forestry – Soil Temperature and Field Vegetable Germination (herzien 5 sep 2017)', via: 'Overgenomen via Tuinblogger.nl; de oorspronkelijke Alberta-pagina is niet rechtstreeks gecontroleerd.', url: 'https://tuinblogger.nl/2026/08/zaaien-zo-doe-je-het-goed-en-wanneer-is-het-slim/', niveau: 'A' },
    osu: { naam: 'Harrington (UC Davis) via OSU Extension – kiemtemperaturen groenten', via: 'Overgenomen via Leaftide; oorspronkelijke publicatie niet rechtstreeks gecontroleerd.', url: 'https://leaftide.com/nl/learn/kiemtemperaturen-groenten/', niveau: 'A' },
    rhs: { naam: 'RHS (Royal Horticultural Society) – Grow Your Own, teeltgidsen per gewas', via: '', url: 'https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own', niveau: 'A' },
    leaftide: { naam: 'RHS-teeltgidsen, samengevat in de tabel Plantafstand van Leaftide', via: 'Overgenomen via Leaftide; de afzonderlijke RHS-pagina\u2019s zijn niet allemaal rechtstreeks gecontroleerd.', url: 'https://leaftide.com/nl/learn/gids-plantafstand/', niveau: 'A' },
    knmi: { naam: 'KNMI – Laatste nachtvorst valt steeds vroeger (klimaatbericht 2017)', via: '', url: 'https://www.knmi.nl/over-het-knmi/nieuws/laatste-nachtvorst-valt-steeds-vroeger', niveau: 'A' },
    knmi2: { naam: 'KNMI – Vorst met IJsheiligen steeds zeldzamer (klimaatbericht 2020)', via: '', url: 'https://www.knmi.nl/over-het-knmi/nieuws/vorst-met-ijsheiligen-steeds-zeldzamer', niveau: 'A' },
    datum: { naam: 'Datum.nl – Nachtvorst in De Bilt (KNMI-gegevens, gemiddelde 1991–2020)', via: 'Bewerking van KNMI-metingen door Datum.nl.', url: 'https://www.datum.nl/weer/nachtvorst', niveau: 'B' },
    zaaikalender: { naam: 'Zaaikalender.com – Moestuin zaaikalender', via: '', url: 'https://zaaikalender.com/', niveau: 'B' },
    greenhappy: { naam: 'GreenHappy – Zaaikalender moestuin (bijgewerkt 17 okt 2026)', via: 'Naar eigen zeggen gebaseerd op de zaaischema\u2019s van Diana\u2019s mooie moestuin, aangevuld met de schoolmoestuinkalender van Velt.', url: 'https://greenhappy.nl/moestuin/zaaikalender.html', niveau: 'B' },
    moestuinmania: { naam: 'Moestuin Mania – Kiemtemperatuur per groente (16 feb 2026)', via: '', url: 'https://www.moestuinmania.nl/blogs/alle-moestuin-blogs/kiemtemperatuur-per-groente-handige-tabel', niveau: 'B' },
    eenmoestuin: { naam: 'EenMoestuin.nl – Plantafstand in de moestuin', via: '', url: 'https://www.eenmoestuin.nl/plantafstand-in-de-moestuin-hoeveel-ruimte-heeft-elke-groente-nodig/', niveau: 'B' },
    ijsheiligen: { naam: '14dagenweer.nl – IJsheiligen (regionale verschillen)', via: '', url: 'https://www.14dagenweer.nl/weerbegrippen/ijsheiligen', niveau: 'B' },
    velt: { naam: 'Velt – Moestuinkalender en Handboek ecologisch tuinieren', via: 'Aanvullende naslag. De kalender zelf is alleen via e-mail of de webwinkel verkrijgbaar en is voor dit overzicht niet ingezien; er is dus geen advies in de app op Velt gebaseerd.', url: 'https://velt.nu/downloads-over-tuinieren', niveau: 'B' },
    app: { naam: 'Ontwerpregel van de app', via: 'Geen externe bron gevonden of gecontroleerd.', url: '', niveau: 'C' },
    openmeteo: { naam: 'Open-Meteo – weerdata voor waarschuwingen', via: 'Actuele voorspelling, geen teeltadvies.', url: 'https://open-meteo.com/', niveau: 'B' }
  };

  var TOPICS = { kiemen: 'Kiemtemperatuur', zaaien: 'Zaaien en voorzaaien', uitplanten: 'Uitplanten', oogst: 'Oogsttijd', afstand: 'Plantafstand', vorst: 'Vorst en timing' };
  var TOPIC_ORDER = ['kiemen', 'zaaien', 'uitplanten', 'oogst', 'afstand', 'vorst'];

  /* helper: item = [onderwerp, tekst, bronsleutel, (optionele noot)] */
  function I(t, txt, s, note) { return { t: t, txt: txt, s: s, note: note || '' }; }

  /* Vorst-blok voor vorstgevoelige gewassen (zelfde bronnen, andere gewassen). */
  function vorst(extra) {
    var a = [
      I('vorst', 'Vorstgevoelige planten gaan pas na de IJsheiligen (11–14/15 mei) naar buiten. In De Bilt kwam er sinds 1901 in negen jaren nog vorst na 14 mei voor; de vuistregel klopte dus in circa 92% van de jaren.', 'knmi'),
      I('vorst', 'Aan de grond (10 cm) vriest het in De Bilt gemiddeld nog tot 18 mei (gemiddelde 1991–2020). Dek jonge planten dus af als er nachtvorst wordt verwacht.', 'datum', ''),
      I('vorst', 'Aan de kust is nachtvorst in mei zeldzamer dan op zandgronden in het binnenland; houd de nachttemperatuur in de verwachting in de gaten.', 'ijsheiligen')
    ];
    return extra ? a.concat(extra) : a;
  }

  /* ---------- Gewassen ---------- */
  var CROPS = {
    tomaat: { naam: 'Tomaat', alias: ['tomaten', 'tomaat (buiten)', 'cherrytomaat'], items: [
      I('kiemen', 'Minimaal 10 °C, beste 23–26 °C; opkomst na 7–14 dagen.', 'alberta'),
      I('kiemen', 'Zaaibereik 20–28 °C; opkomst na ongeveer 14 dagen bij 15 °C en 6 dagen bij 25 °C.', 'osu'),
      I('kiemen', 'Optimale kiemtemperatuur 20–25 °C.', 'zaaikalender', 'De bronnen verschillen een paar graden; het overlappende bereik is ongeveer 23–25 °C.'),
      I('zaaien', 'Binnen voorzaaien van begin maart tot begin april.', 'greenhappy'),
      I('uitplanten', 'Tomaten hebben een warme, zonnige, beschutte plek en bescherming tegen vorst nodig. In een kas geven ze meestal een eerdere en grotere oogst.', 'rhs'),
      I('uitplanten', 'Buiten uitplanten van half mei tot half juni.', 'greenhappy'),
      I('oogst', 'Oogst van half juli tot eind september (buitenteelt).', 'greenhappy', 'Indicatief: ras, weer en plek verschuiven dit met weken. Eerder oogsten kan in de kas.'),
      I('afstand', '45–60 cm tussen planten.', 'leaftide'),
      I('afstand', '50 × 80 cm (plant × rij).', 'zaaikalender')
    ].concat(vorst()) },
    paprika: { naam: 'Paprika', alias: ['paprika (in pot)', 'paprika\u2019s', 'paprikas'], items: [
      I('kiemen', 'Minimaal 15 °C, beste 23–29 °C; opkomst na circa 10 dagen.', 'alberta'),
      I('kiemen', 'Zaaibereik 21–30 °C; bij 10 °C weinig of geen kieming.', 'osu'),
      I('kiemen', 'Optimale kiemtemperatuur 22–28 °C.', 'zaaikalender'),
      I('zaaien', 'Binnen voorzaaien van eind januari tot eind maart.', 'greenhappy'),
      I('uitplanten', 'Uitplanten van half mei tot half juni.', 'greenhappy'),
      I('oogst', 'Oogst van augustus tot half oktober.', 'greenhappy', 'Indicatief.'),
      I('afstand', '38–45 cm tussen planten; compacte rassen 30 cm.', 'leaftide'),
      I('afstand', '40 × 60 cm (plant × rij).', 'zaaikalender')
    ].concat(vorst()) },
    aubergine: { naam: 'Aubergine', alias: ['aubergines'], items: [
      I('kiemen', 'Minimaal 15 °C, beste 21–29 °C; opkomst na circa 10 dagen.', 'alberta'),
      I('kiemen', 'Zaaibereik 21–30 °C; optimaal bereik 24–32 °C.', 'osu'),
      I('kiemen', 'Optimale kiemtemperatuur 24–28 °C.', 'zaaikalender'),
      I('afstand', '50 × 80 cm (plant × rij).', 'zaaikalender')
    ].concat(vorst()) },
    courgette: { naam: 'Courgette', alias: ['courgettes'], items: [
      I('kiemen', 'Zaaibereik 20–28 °C, minimaal 16 °C.', 'osu', 'In de tabel staat de groep \u201csquash\u201d; courgette is daarvan een onderdeel.'),
      I('zaaien', 'Binnen voorzaaien van half april tot begin mei; buiten zaaien half mei tot eind juni.', 'greenhappy'),
      I('uitplanten', 'Uitplanten van half mei tot begin juli.', 'greenhappy'),
      I('oogst', 'Oogst van eind juni tot begin oktober.', 'greenhappy', 'Indicatief.'),
      I('afstand', 'Minstens 90 cm tussen planten (ongeveer 1 m² per plant).', 'leaftide'),
      I('afstand', '80–100 cm naar alle kanten.', 'eenmoestuin')
    ].concat(vorst()) },
    pompoen: { naam: 'Pompoen', alias: ['pompoenen'], items: [
      I('kiemen', 'Minimaal 15 °C, beste 21–23 °C; opkomst na 7–10 dagen.', 'alberta'),
      I('kiemen', 'Zaaibereik 20–28 °C, minimaal 16 °C.', 'osu'),
      I('zaaien', 'Voorzaaien rond half april; buiten zaaien in mei.', 'greenhappy'),
      I('oogst', 'Oogst in september en oktober, vóór de nachtvorst.', 'greenhappy', 'Indicatief.'),
      I('afstand', '80–100 cm naar alle kanten.', 'eenmoestuin')
    ].concat(vorst()) },
    komkommer: { naam: 'Komkommer', alias: ['komkommers', 'komkommer (buiten)'], items: [
      I('kiemen', 'Minimaal 15 °C, beste 21–29 °C; opkomst na 7–10 dagen.', 'alberta'),
      I('kiemen', 'Zaaibereik 20–30 °C; ongeveer 4 dagen tot opkomst bij 25 °C.', 'osu'),
      I('zaaien', 'Binnen voorzaaien van eind maart tot eind april.', 'greenhappy'),
      I('uitplanten', 'Uitplanten van half mei tot begin juni.', 'greenhappy'),
      I('oogst', 'Oogst van half juli tot eind september.', 'greenhappy', 'Indicatief.'),
      I('afstand', 'Buiten 30 cm tussen planten.', 'leaftide'),
      I('afstand', '80–100 cm naar alle kanten.', 'eenmoestuin')
    ].concat(vorst()) },
    sla: { naam: 'Sla', alias: ['kropsla', 'pluksla', 'sla (kropsla)'], items: [
      I('kiemen', 'Minimaal 0 °C, beste 18–21 °C; opkomst na 7–10 dagen.', 'alberta'),
      I('kiemen', 'Kiemt goed bij 10–18 °C; opkomst na 5–10 dagen.', 'moestuinmania'),
      I('zaaien', 'Kropsla buiten vanaf eind maart; pluksla maart tot eind mei en eind juli tot eind augustus.', 'greenhappy'),
      I('oogst', 'Kropsla 8 tot 12 weken na het zaaien.', 'greenhappy', 'Indicatief.'),
      I('afstand', '15–30 cm; kropsla ongeveer 30 cm, pluksla ongeveer 15 cm.', 'leaftide'),
      I('afstand', '25 × 30 cm; bij pluksla dichter.', 'eenmoestuin')
    ] },
    spinazie: { naam: 'Spinazie', alias: [], items: [
      I('kiemen', 'Minimaal 0 °C, beste 21 °C; opkomst na 7–14 dagen.', 'alberta'),
      I('zaaien', 'Buiten zaaien in het voorjaar en de herfst; niet voorzaaien.', 'greenhappy'),
      I('oogst', 'Oogst in maart–april en oktober–november.', 'greenhappy', 'Indicatief.'),
      I('afstand', 'Uitdunnen tot 7,5 cm; rijafstand 20 cm.', 'leaftide'),
      I('afstand', '10 × 25 cm.', 'eenmoestuin')
    ] },
    radijs: { naam: 'Radijs', alias: ['radijsjes'], items: [
      I('kiemen', 'Minimaal 4 °C, beste 18–21 °C; opkomst na 5–7 dagen.', 'alberta'),
      I('kiemen', 'Kiemt goed bij 10–20 °C; opkomst na 4–8 dagen.', 'moestuinmania'),
      I('zaaien', 'Buiten zaaien van maart tot eind juli.', 'greenhappy'),
      I('oogst', 'Oogst van april tot half september.', 'greenhappy', 'Indicatief.'),
      I('afstand', '2,5–5 cm tussen planten; rijafstand 15 cm.', 'leaftide'),
      I('afstand', '5 × 15 cm.', 'eenmoestuin')
    ] },
    wortel: { naam: 'Wortel', alias: ['wortelen', 'wortels', 'peen'], items: [
      I('kiemen', 'Minimaal 4 °C, beste 23–26 °C; opkomst na 12–15 dagen.', 'alberta'),
      I('kiemen', 'Kiemt goed bij 10–18 °C; opkomst na 14–21 dagen.', 'moestuinmania'),
      I('zaaien', 'Buiten zaaien vanaf maart tot eind juli; elke 6 weken herhalen voor een doorlopende oogst.', 'greenhappy'),
      I('oogst', 'Oogst van juni tot oktober.', 'greenhappy', 'Indicatief.'),
      I('afstand', '5–7,5 cm tussen planten; rijafstand 15–30 cm.', 'leaftide'),
      I('afstand', '4–6 × 25 cm na uitdunnen; te dicht geeft dunne, vertakte wortels.', 'eenmoestuin')
    ] },
    biet: { naam: 'Biet', alias: ['bieten', 'rode biet', 'rode bieten'], items: [
      I('kiemen', 'Minimaal 4 °C, beste 23 °C; opkomst na 7–14 dagen.', 'alberta'),
      I('zaaien', 'Buiten zaaien van maart tot mei; in een koude kas vanaf februari.', 'greenhappy'),
      I('oogst', 'Oogst van juni tot in de herfst.', 'greenhappy', 'Indicatief.'),
      I('afstand', '10 cm tussen planten; rijafstand 30 cm.', 'leaftide'),
      I('afstand', '10 × 30 cm.', 'eenmoestuin')
    ] },
    snijbiet: { naam: 'Snijbiet', alias: [], items: [
      I('kiemen', 'Minimaal 4 °C, beste 20–23 °C; opkomst na 7–14 dagen.', 'alberta'),
      I('afstand', '30 cm tussen planten (5 cm voor babyblad); rijafstand 45 cm.', 'leaftide')
    ] },
    erwt: { naam: 'Erwt', alias: ['erwten', 'doperwt', 'doperwten', 'peulen', 'peultjes'], items: [
      I('kiemen', 'Minimaal 4 °C, beste 18–21 °C; opkomst na 7–14 dagen.', 'alberta'),
      I('zaaien', 'Doperwten en peulen buiten in maart en april; eventueel in februari in een onverwarmde kas.', 'greenhappy'),
      I('oogst', 'Oogst in juni en juli.', 'greenhappy', 'Indicatief.'),
      I('afstand', '7,5 cm tussen planten; dubbele rijen 30 cm uit elkaar.', 'leaftide'),
      I('afstand', '5–10 × 40 cm in dubbele rijtjes.', 'eenmoestuin')
    ] },
    sperzieboon: { naam: 'Sperzieboon', alias: ['sperziebonen', 'stamboon', 'stamboontjes', 'boon', 'bonen'], items: [
      I('kiemen', 'Minimaal 15 °C, beste 23–29 °C; opkomst na circa 7 dagen.', 'alberta'),
      I('kiemen', 'Zaaibereik 15–25 °C, minimaal 16 °C.', 'osu'),
      I('zaaien', 'Buiten zaaien na 12 mei tot eind juli; voorzaaien vanaf half april is risicovol.', 'greenhappy'),
      I('oogst', 'Oogst van eind juni tot half oktober.', 'greenhappy', 'Indicatief.'),
      I('afstand', 'Stambonen 15 cm, in blokken of dubbele rijen.', 'leaftide'),
      I('afstand', '5–10 × 40 cm in dubbele rijtjes.', 'eenmoestuin')
    ].concat(vorst()) },
    prei: { naam: 'Prei', alias: [], items: [
      I('zaaien', 'Voorzaaien in februari in een bak of kas.', 'greenhappy'),
      I('uitplanten', 'Uitplanten in mei en juni; winterprei ook in juli.', 'greenhappy'),
      I('oogst', 'Oogst van de zomer tot maart.', 'greenhappy', 'Indicatief.'),
      I('afstand', '15–20 cm tussen planten; rijafstand 30 cm.', 'leaftide'),
      I('afstand', '15 × 30 cm.', 'eenmoestuin')
    ] },
    boerenkool: { naam: 'Boerenkool', alias: [], items: [
      I('zaaien', 'Buiten zaaien van begin mei tot eind juli; uitplanten zodra de plant groot genoeg is.', 'greenhappy'),
      I('oogst', 'Oogst van november tot februari.', 'greenhappy', 'Indicatief.'),
      I('afstand', '30–60 cm tussen planten, afhankelijk van het ras; rijafstand minstens 45 cm.', 'leaftide'),
      I('afstand', '50 × 60 cm.', 'eenmoestuin')
    ] },
    broccoli: { naam: 'Broccoli', alias: [], items: [
      I('kiemen', 'Koolgewassen: minimaal 4 °C, beste 18–29 °C; opkomst na 5–10 dagen.', 'alberta'),
      I('afstand', '30 cm tussen planten (45 cm voor grote rassen); rijafstand 45 cm.', 'leaftide'),
      I('afstand', '50 × 60 cm.', 'eenmoestuin')
    ] },
    knoflook: { naam: 'Knoflook', alias: [], items: [
      I('zaaien', 'Planten eind oktober, of in februari en maart.', 'greenhappy'),
      I('oogst', 'Oogst in juli.', 'greenhappy', 'Indicatief.'),
      I('afstand', '15 cm tussen planten; rijafstand 30 cm.', 'leaftide'),
      I('afstand', '10–15 × 25 cm.', 'eenmoestuin')
    ] },
    ui: { naam: 'Ui', alias: ['uien', 'plantui', 'plantuien'], items: [
      I('kiemen', 'Minimaal 0 °C, beste 21–23 °C; opkomst na 10–14 dagen.', 'alberta'),
      I('zaaien', 'Plantuien poten vanaf begin maart.', 'greenhappy'),
      I('afstand', 'Plantuien 10–15 cm tussen planten; rijafstand 20–30 cm.', 'leaftide'),
      I('afstand', '10–15 × 25 cm.', 'eenmoestuin')
    ] }
  };

  /* ---------- Algemene uitspraken die géén bron hebben (eerlijk benoemd) ---------- */
  var APP_RULES = [
    { t: 'uitplanten', txt: 'Vaste uitplantdatum voor vorstgevoelige gewassen buiten: 15 mei.', s: 'knmi', note: 'In lijn met de IJsheiligen-regel. De datum is een ontwerpregel; de werkelijke kans op vorst verschilt per jaar en regio.' },
    { t: 'uitplanten', txt: 'Vaste uitplantdatum voor de kas: 15 april.', s: 'app', note: 'Hiervoor is geen externe bron gevonden. Zie dit als een praktische ontwerpregel.' },
    { t: 'oogst', txt: 'Verwachte oogstdatum die de app uitrekent.', s: 'app', note: 'Een berekening op basis van de zaai- en plantdatum en de periodes uit de tabellen. Het is een indicatie: ras, weer en plek verschuiven de oogst met weken.' },
    { t: 'weer', txt: 'Weerswaarschuwingen (vorst, hitte, droogte).', s: 'openmeteo', note: 'Een actuele voorspelling; geen teeltadvies. Voorspellingen kunnen afwijken van wat er daadwerkelijk gebeurt.' }
  ];

  /* ---------- Zoeken van een gewas ---------- */
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var INDEX = {};
  Object.keys(CROPS).forEach(function (k) {
    var c = CROPS[k];
    INDEX[norm(k)] = k;
    INDEX[norm(c.naam)] = k;
    (c.alias || []).forEach(function (a) { INDEX[norm(a)] = k; });
  });
  function findCrop(name) {
    var n = norm(name);
    if (!n) return null;
    if (INDEX[n]) return INDEX[n];
    var first = n.split(' ')[0];
    if (INDEX[first]) return INDEX[first];
    for (var key in INDEX) { if (n.indexOf(key) === 0 || key.indexOf(n) === 0) return INDEX[key]; }
    return null;
  }

  /* ---------- Hulpfuncties voor weergave ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  function levelOf(s) { return LEVELS[(SRC[s] && SRC[s].niveau) || 'C']; }

  function srcLine(key) {
    var s = SRC[key]; if (!s) return '';
    var lv = levelOf(key), u = safeUrl(s.url);
    var name = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(s.naam) + '</a>' : esc(s.naam);
    return '<div class="mvs-src"><span class="mvs-badge" title="' + esc(lv.hint) + '">' + lv.icon + ' ' + esc(lv.label) + '</span> ' + name +
      (s.via ? '<div class="mvs-via">' + esc(s.via) + '</div>' : '') + '</div>';
  }
  function itemHtml(it) {
    return '<li class="mvs-item"><div class="mvs-txt">' + esc(it.txt) + '</div>' + srcLine(it.s) + (it.note ? '<div class="mvs-note">' + esc(it.note) + '</div>' : '') + '</li>';
  }

  /* ---------- Stijl (eenmalig, volgt licht/nacht via data-theme) ---------- */
  function addStyle() {
    if (document.getElementById('mvs-style')) return;
    var st = document.createElement('style'); st.id = 'mvs-style';
    st.textContent =
      '.mvs-ov{--b:#fbfaf6;--t:#1f2a22;--m:#55625a;--l:#dcdacf;--a:#2f6b4a;--c:#f1f0e9;position:fixed;inset:0;z-index:2147483000;background:rgba(15,25,18,.55);display:flex;align-items:flex-end;justify-content:center;font:17px/1.5 -apple-system,system-ui,"Segoe UI",Roboto,sans-serif}' +
      '[data-theme="dark"] .mvs-ov{--b:#14201a;--t:#ecefe9;--m:#a9b5ad;--l:#2b3a31;--a:#7fc79d;--c:#1b2a22}' +
      '.mvs-sheet{background:var(--b);color:var(--t);width:100%;max-width:720px;max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;border-radius:22px 22px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.25)}' +
      '@media (min-width:760px){.mvs-ov{align-items:center}.mvs-sheet{border-radius:22px;max-height:86vh}}' +
      '.mvs-head{display:flex;align-items:flex-start;gap:12px;padding:18px 20px 10px;border-bottom:1px solid var(--l)}' +
      '.mvs-head h2{margin:0;font-size:1.2rem;line-height:1.3;flex:1}' +
      '.mvs-head small{display:block;color:var(--m);font-weight:400;font-size:.85rem;margin-top:2px}' +
      '.mvs-x{min-width:48px;min-height:48px;border:0;border-radius:24px;background:var(--c);color:var(--t);font-size:1.3rem;cursor:pointer}' +
      '.mvs-body{overflow:auto;-webkit-overflow-scrolling:touch;padding:8px 20px 24px;padding-bottom:max(24px,env(safe-area-inset-bottom))}' +
      '.mvs-body h3{font-size:1.02rem;margin:20px 0 6px;color:var(--a)}' +
      '.mvs-body ul{list-style:none;margin:0;padding:0}' +
      '.mvs-item{padding:12px 0;border-bottom:1px solid var(--l)}.mvs-item:last-child{border-bottom:0}' +
      '.mvs-txt{font-weight:600}' +
      '.mvs-src{margin-top:6px;font-size:.92rem;color:var(--m)}.mvs-src a{color:var(--a);word-break:break-word}' +
      '.mvs-badge{display:inline-block;padding:1px 8px;border-radius:12px;background:var(--c);color:var(--t);font-size:.82rem;margin-right:4px;white-space:nowrap}' +
      '.mvs-via,.mvs-note{margin-top:4px;font-size:.88rem;color:var(--m)}' +
      '.mvs-note:before{content:"Let op: ";font-weight:600}' +
      '.mvs-box{background:var(--c);border-radius:14px;padding:12px 14px;margin:14px 0;font-size:.95rem}' +
      '.mvs-box b{display:block;margin-bottom:2px}' +
      '.mvs-foot{color:var(--m);font-size:.88rem;margin-top:16px}' +
      '.mvs-btn{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:10px 16px;border-radius:14px;border:1px solid var(--l,#dcdacf);background:transparent;color:inherit;font:inherit;cursor:pointer}' +
      '.mvs-pick{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.mvs-pick button{min-height:44px;padding:8px 14px;border-radius:22px;border:1px solid var(--l);background:var(--c);color:var(--t);font:inherit;font-size:.95rem;cursor:pointer}' +
      '.mvs-x:focus-visible,.mvs-pick button:focus-visible,.mvs-btn:focus-visible,.mvs-body a:focus-visible{outline:3px solid var(--a);outline-offset:2px}';
    document.head.appendChild(st);
  }

  /* ---------- Onderlaag ---------- */
  var ov = null, lastFocus = null;
  function close() {
    if (!ov) return;
    document.removeEventListener('keydown', onKey, true);
    ov.parentNode && ov.parentNode.removeChild(ov);
    ov = null; document.documentElement.style.overflow = prevOverflow;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  var prevOverflow = '';
  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key === 'Tab' && ov) {
      var f = ov.querySelectorAll('button,a[href]'); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  function show(title, sub, html) {
    addStyle();
    var keepFocus = ov ? lastFocus : document.activeElement;
    if (ov) { ov.parentNode.removeChild(ov); ov = null; } else { prevOverflow = document.documentElement.style.overflow; }
    lastFocus = keepFocus;
    ov = document.createElement('div'); ov.className = 'mvs-ov';
    ov.innerHTML = '<div class="mvs-sheet" role="dialog" aria-modal="true" aria-labelledby="mvs-h"><div class="mvs-head"><h2 id="mvs-h">' + esc(title) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</h2><button type="button" class="mvs-x" aria-label="Sluiten">\u2715</button></div><div class="mvs-body">' + html + '</div></div>';
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.closest('.mvs-x')) { close(); return; }
      var p = e.target.closest('[data-mvs-crop]');
      if (p) { openCrop(p.getAttribute('data-mvs-crop')); return; }
      if (e.target.closest('[data-mvs-all]')) openAll();
    });
    document.body.appendChild(ov);
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey, true);
    var x = ov.querySelector('.mvs-x'); x && x.focus();
    return ov;
  }

  function legendHtml() {
    return '<div class="mvs-box"><b>Zo lees je de betrouwbaarheid</b>' +
      Object.keys(LEVELS).map(function (k) { var l = LEVELS[k]; return '<div>' + l.icon + ' <b style="display:inline">' + esc(l.label) + '</b> \u2013 ' + esc(l.hint) + '</div>'; }).join('') + '</div>';
  }
  var DISCLAIMER = '<div class="mvs-box"><b>Wat de app niet kan beloven</b>Zaai- en oogstperiodes zijn richtlijnen voor een gemiddelde Nederlandse moestuin. Exacte oogstdata, vaste uitplantdata en diagnoses van de plantendokter zijn indicaties, geen zekerheden. Kijk altijd ook naar de bodemtemperatuur, het weer van dit moment en je eigen plek.</div>';

  function openCrop(name, topic) {
    var key = findCrop(name);
    if (!key) {
      return show('Waarom dit advies?', String(name || ''),
        '<div class="mvs-box"><b>Voor dit gewas is nog geen bron vastgelegd</b>De adviezen voor ' + esc(name || 'dit gewas') + ' zijn praktijkregels van de app (\ud83d\udd34 vuistregel). Ze zijn nog niet gecontroleerd tegen een externe bron.</div>' + legendHtml() +
        '<div class="mvs-foot">Laatst gecontroleerd: nog niet. <button type="button" class="mvs-btn" data-mvs-all="1">Alle bronnen bekijken</button></div>');
    }
    var c = CROPS[key], groups = {};
    c.items.forEach(function (it) { (groups[it.t] = groups[it.t] || []).push(it); });
    var order = TOPIC_ORDER.slice(); if (topic && groups[topic]) order = [topic].concat(order.filter(function (t) { return t !== topic; }));
    var html = legendHtml(), missing = [];
    order.forEach(function (t) {
      if (!groups[t]) { if (t !== 'vorst') missing.push(TOPICS[t]); return; }
      html += '<h3>' + esc(TOPICS[t]) + '</h3><ul>' + groups[t].map(itemHtml).join('') + '</ul>';
    });
    html += '<h3>Berekeningen van de app</h3><ul>' + APP_RULES.filter(function (r) { return r.t === 'uitplanten' || r.t === 'oogst'; }).map(function (r) { return itemHtml({ txt: r.txt, s: r.s, note: r.note }); }).join('') + '</ul>';
    if (missing.length) html += '<div class="mvs-box"><b>Nog geen bron voor dit gewas</b>' + esc(missing.join(', ')) + '. Voor deze onderdelen geldt een vuistregel van de app (\ud83d\udd34).</div>';
    html += DISCLAIMER + '<div class="mvs-foot">Laatst gecontroleerd: ' + CHECKED + '. <button type="button" class="mvs-btn" data-mvs-all="1">Alle bronnen bekijken</button></div>';
    return show('Waarom krijg ik dit advies?', c.naam, html);
  }

  function openAll() {
    var used = {};
    Object.keys(CROPS).forEach(function (k) { CROPS[k].items.forEach(function (it) { used[it.s] = 1; }); });
    APP_RULES.forEach(function (r) { used[r.s] = 1; });
    used.velt = 1;
    var byLevel = { A: [], B: [], C: [] };
    Object.keys(SRC).forEach(function (k) { if (used[k]) byLevel[SRC[k].niveau].push(k); });
    var html = legendHtml();
    ['A', 'B', 'C'].forEach(function (l) {
      if (!byLevel[l].length) return;
      html += '<h3>' + LEVELS[l].icon + ' ' + esc(LEVELS[l].label) + '</h3><ul>' + byLevel[l].map(function (k) { return '<li class="mvs-item">' + srcLine(k).replace('<div class="mvs-src">', '<div class="mvs-src" style="margin-top:0">') + '</li>'; }).join('') + '</ul>';
    });
    html += '<h3>Gewassen met een bronverantwoording</h3><div class="mvs-pick">' +
      Object.keys(CROPS).map(function (k) { return '<button type="button" data-mvs-crop="' + esc(k) + '">' + esc(CROPS[k].naam) + '</button>'; }).join('') + '</div>' +
      '<div class="mvs-box"><b>Gewassen die hier nog niet staan</b>Voor de overige gewassen in de app is nog geen bron per advies vastgelegd. Daar geldt een vuistregel (\ud83d\udd34) tot ze zijn nagelopen.</div>' + DISCLAIMER +
      '<div class="mvs-foot">Laatst gecontroleerd: ' + CHECKED + '. Gegevens uit sites van derden zijn samengevat, niet overgenomen; volg de link voor het volledige artikel.</div>';
    return show('Bronnen & betrouwbaarheid', 'Waar komen de adviezen vandaan?', html);
  }

  /* ---------- Klik-delegatie: data-why="gewas" en data-bronnen ---------- */
  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('[data-why]');
    if (w) { e.preventDefault(); openCrop(w.getAttribute('data-why'), w.getAttribute('data-topic') || ''); return; }
    var b = e.target.closest && e.target.closest('[data-bronnen]');
    if (b) { e.preventDefault(); openAll(); }
  });

  /* ---------- Ingang in Profiel: knop onder "Versie & verversen" (alleen als die kaart gevonden wordt) ---------- */
  function hookProfile() {
    if (document.querySelector('[data-mvs-entry]')) return;
    var all = document.querySelectorAll('h1,h2,h3,h4,.card-title,.title,b,strong');
    for (var i = 0; i < all.length; i++) {
      if (all[i].children.length === 0 && /^\s*Versie\s*&\s*verversen\s*$/i.test(all[i].textContent)) {
        var card = all[i].closest('.card') || all[i].parentElement; if (!card || !card.parentNode) return;
        var wrap = document.createElement('div'); wrap.setAttribute('data-mvs-entry', '1'); wrap.style.cssText = 'margin:12px 0';
        wrap.innerHTML = '<button type="button" class="mvs-btn" data-bronnen="1">\ud83d\udcda Bronnen &amp; betrouwbaarheid</button>';
        card.parentNode.insertBefore(wrap, card.nextSibling); addStyle(); return;
      }
    }
  }
  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(hookProfile, 250); }
  function boot() { schedule(); try { new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);

  window.MV = window.MV || {};
  window.MV.sources = { open: openCrop, openAll: openAll, close: close, find: findCrop, data: { crops: CROPS, sources: SRC, levels: LEVELS }, checked: CHECKED };
})();
