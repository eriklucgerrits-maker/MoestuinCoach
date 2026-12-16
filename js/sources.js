/* sources.js - versie 2.7.1: herkomst van de adviezen ("Waarom krijg ik dit advies?") + overzicht "Bronnen & betrouwbaarheid".
   Alles in één bestand: gegevens (bronnen en per gewas wat ze zeggen), weergave, teksten (NL/EN/DE/FR/ES) en stijl.
   Gecontroleerd op 16 december 2026: elke bron hieronder is op die dag opgezocht; de waarden zijn overgenomen uit de bron en niet door een vakexpert beoordeeld.
   Zonder dit bestand werkt de app precies als 2.7.0.
   Niveaus:  green  = onafhankelijke instantie of universiteit met openbare methode (KNMI, RHS, universitaire voorlichting)
             orange = praktijkbron (kwekers, tuincentra, moestuingidsen, zaaikalenders)
             red    = geen bron vastgelegd: vuistregel of ontwerpkeuze van de app
   Een onderdeel (kiemen, zaaien, ...) krijgt green zodra minstens één groene bron er cijfers voor geeft; een groene bron die alleen "in algemene zin" ondersteunt (q) telt als orange. */
(function () {
  const CHECKED = '2026-12-16';
  const LV = { green: 3, orange: 2, red: 1 };
  const TOPICS = ['kiemen', 'zaaien', 'uitplanten', 'oogst', 'afstand', 'vorst'];

  // ------------------------------------------------------------------ bronnen  [naam, organisatie, soort, url, niveau, via]
  const S = {
    knmi1: ['Laatste nachtvorst valt steeds vroeger', 'KNMI', 'klimaatbericht', 'https://www.knmi.nl/over-het-knmi/nieuws/laatste-nachtvorst-valt-steeds-vroeger', 'green'],
    datum: ['Nachtvorst: wanneer is de laatste nachtvorst?', 'datum.nl (KNMI-meetreeks De Bilt)', 'bewerking van KNMI-data', 'https://www.datum.nl/weer/nachtvorst', 'green', 'datum.nl'],
    uc: ['Seed Germination Temperature and Timing (UC ANR 3382, tabel 5.2)', 'University of California – Master Gardener Program', 'universitaire voorlichting', 'https://ucanr.edu/program/uc-master-gardener-program/seed-germination-temperature-and-timing', 'green'],
    csu: ['Seed Germination Chart (gebaseerd op Colorado State University Extension, Vegetable Planting Guide)', 'GrowersGuide.ca, naar CSU Extension', 'universitaire voorlichting, via andere site', 'https://growersguide.ca/blog/seed-germination-chart', 'green', 'GrowersGuide.ca'],
    rhs_in: ['How to sow seeds indoors', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/propagation/how-to-sow-seeds-indoors', 'green'],
    rhs_tom: ['How to grow Tomatoes – RHS Guide', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own', 'green'],
    // praktijkbronnen
    eenm_tom: ['Tomaten kweken: de complete gids', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/tomaten/', 'orange'],
    intra_tom: ['Tomaten kweken in de moestuin', 'Intratuin', 'tuincentrum', 'https://www.intratuin.nl/inspiratie/moestuin-tomaten', 'orange'],
    tuinier_tom: ['Moestuin tomaten: zaaien, planten, dieven', 'Tuiniertijd', 'moestuinblog', 'https://tuiniertijd.nl/moestuin-tomaten/', 'orange'],
    gw_tom: ['Tomaten zaaien voor beginners', 'Gardeners’ World Magazine NL', 'tijdschrift', 'https://www.gardenersworldmagazine.nl/groene-school/moestuin/tomaten-zaaien-voor-beginners/', 'orange'],
    caribou: ['Soil Temperature Chart for Canadian Growers', 'Caribou Seed Company', 'zaadleverancier', 'https://www.caribouseedcompany.com/blogs/in-the-garden/soil-temperature-chart-for-canadian-growers', 'orange'],
    eenm_pap: ['Paprika en peper kweken: de complete gids', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/paprika/', 'orange'],
    eenm_pp: ['Tips voor het kweken van een puntpaprika', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/tips-voor-het-kweken-van-een-puntpaprika-gezonde-oogst/', 'orange'],
    klvp_pap: ['Paprika kweken: van zaadje tot oogst', 'Kleinevoetprint', 'moestuinblog', 'https://www.kleinevoetprint.nl/paprika-kweken-van-zaadje-tot-oogst/', 'orange'],
    groei_pap: ['Paprika kweken, verzorgen en oogsten', 'Groei & Bloei', 'tijdschrift', 'https://groei.nl/artikel/paprika-kweken-verzorgen-en-oogsten', 'orange'],
    robbie_pap: ['Paprika kweken in de moestuin', 'Robbies Moestuin', 'moestuingids', 'https://www.robbiesmoestuin.nl/groenten-a-z/paprika', 'orange'],
    mmp_pap: ['Paprika kweken – zaaien, planten & oogsten', 'Mijn Moestuinplan', 'moestuinplanner', 'https://mijnmoestuinplan.nl/gewassen/paprika', 'orange'],
    mmp_aub: ['Aubergine kweken – zaaien, planten & oogsten', 'Mijn Moestuinplan', 'moestuinplanner', 'https://mijnmoestuinplan.nl/gewassen/aubergine', 'orange'],
    mmeisje_aub: ['Aubergine kweken in pot', 'Moesmeisje', 'moestuinblog', 'https://moesmeisje.nl/aubergine-kweken/', 'orange'],
    juffers_aub: ['Aubergine in de moestuin kweken', 'De groene juffers', 'moestuinblog', 'https://degroenejuffers.nl/tuin-moestuin/aubergine-in-de-moestuin-kweken-zo-doe-je-het-stap-voor-stap/', 'orange'],
    kweekg_aub: ['Aubergine kweken: zaaien, verzorgen en oogsten in Nederland', 'Kweekgeheimen', 'moestuinblog', 'https://kweekgeheimen.nl/aubergine-kweken/', 'orange'],
    eenm_cou: ['Courgette kweken: de complete gids', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/courgette/', 'orange'],
    eenm_couu: ['Courgette uitplanten: beste tijd, afstand en verzorging', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/courgette-uitplanten-beste-tijd-afstand-en-verzorging-in-de-tuin/', 'orange'],
    happy_cou: ['Courgette kweken: van zaaien tot dagelijks oogsten', 'TuinHappy', 'moestuinblog', 'https://www.tuinhappy.nl/courgette-kweken/', 'orange'],
    pedia_cou: ['Courgette kweken: zaaien, uitplanten en oogsten', 'Tuinpedia', 'tuinsite', 'https://www.tuinpedia.nl/courgette-kweken/', 'orange'],
    tuinier_cou: ['Courgette moestuin: zaaien, planten, verzorgen en oogsten', 'Tuiniertijd', 'moestuinblog', 'https://tuiniertijd.nl/courgette-moestuin/', 'orange'],
    mmp_cou: ['Courgette kweken – zaaien, planten & oogsten', 'Mijn Moestuinplan', 'moestuinplanner', 'https://mijnmoestuinplan.nl/gewassen/courgette', 'orange'],
    intra_pom: ['Pompoen kweken in de moestuin', 'Intratuin', 'tuincentrum', 'https://www.intratuin.nl/inspiratie/moestuin-pompoen', 'orange'],
    happy_pom: ['Pompoen kweken: zaaien, ruimte en oogsten', 'TuinHappy', 'moestuinblog', 'https://www.tuinhappy.nl/pompoen-kweken/', 'orange'],
    juffers_pom: ['Pompoen in de moestuin: van zaad tot oogst', 'De groene juffers', 'moestuinblog', 'https://degroenejuffers.nl/tuin-moestuin/pompoen-in-de-moestuin-zo-kweek-je-hem-van-zaad-tot-oogst/', 'orange'],
    mmp_pom: ['Pompoen kweken – zaaien, planten & oogsten', 'Mijn Moestuinplan', 'moestuinplanner', 'https://mijnmoestuinplan.nl/gewassen/pompoen', 'orange'],
    mmeisje_pom: ['Pompoen kweken: van zaaien tot uitplanten en oogsten', 'Moesmeisje', 'moestuinblog', 'https://moesmeisje.nl/pompoen-kweken-van-zaaien-tot-uitplanten-en-oogsten/', 'orange'],
    klvp_kom: ['Komkommer kweken: van zaaien tot oogsten', 'Kleinevoetprint', 'moestuinblog', 'https://www.kleinevoetprint.nl/komkommer-kweken/', 'orange'],
    groei_kom: ['Komkommer kweken: zaaien in april, planten na IJsheiligen', 'Groei & Bloei', 'tijdschrift', 'https://groei.nl/artikel/komkommer-kweken', 'orange'],
    bio_kom: ['Komkommers kweken: zaaien, uitplanten en oogsten', 'BioGarden365', 'moestuinblog', 'https://www.biogarden365.com/nl/komkommer-telen-bio-intensieve-teeltgids-stap-voor-stap/', 'orange'],
    tuinier_kom: ['Komkommer zaaien en kweken', 'Tuiniertijd', 'moestuinblog', 'https://tuiniertijd.nl/komkommer-moestuin/', 'orange'],
    mmp_kom: ['Komkommer kweken – zaaien, planten & oogsten', 'Mijn Moestuinplan', 'moestuinplanner', 'https://mijnmoestuinplan.nl/gewassen/komkommer', 'orange'],
    gw_kom: ['Komkommer kweken: van zaaien tot oogsten', 'Gardeners’ World Magazine NL', 'tijdschrift', 'https://www.gardenersworldmagazine.nl/planten/komkommer/', 'orange'],
    eenm_sla: ['Sla kweken: de complete gids', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/sla/', 'orange'],
    groei_sla: ['Sla kweken: van zaaien tot oogsten', 'Groei & Bloei', 'tijdschrift', 'https://groei.nl/artikel/hoe-kweek-ik-sla', 'orange'],
    zt_sla: ['Sla zaaien – wanneer en hoe', 'Zaaitijden.nl', 'zaaikalender', 'https://zaaitijden.nl/sla', 'orange'],
    gw_sla: ['Sla zaaien: het hele jaar sla kweken', 'Gardeners’ World Magazine NL', 'tijdschrift', 'https://www.gardenersworldmagazine.nl/groene-school/moestuin/sla-zaaien/', 'orange'],
    vorden_sla: ['Sla zaaien, planten en oogsten: wanneer?', 'Volkstuin Vorden', 'zaaikalender', 'https://www.volkstuinvorden.nl/zaaikalender/sla', 'orange'],
    robbie_spi: ['Spinazie kweken in de moestuin', 'Robbies Moestuin', 'moestuingids', 'https://www.robbiesmoestuin.nl/groeten-a-z/spinazie', 'orange'],
    eenm_spi: ['Spinazie in de moestuin: zaaien, verzorgen en oogsten', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/spinazie-in-de-moestuin-zaaien-verzorgen-en-oogsten-voor-beginners/', 'orange'],
    mm_spi: ['Spinazie zaaien en kweken', 'Makkelijke Moestuin', 'kweker/winkel', 'https://makkelijkemoestuin.nl/kennisbank/spinazie-zaaien-en-kweken', 'orange'],
    eco_spi: ['Wanneer spinazie zaaien? Zaaitijd, diepte en afstand', 'EcoTuinen', 'zaaikalender', 'https://ecotuinen.com/zaaikalender/gewas/spinazie', 'orange'],
    vorden_spi: ['Spinazie zaaien en oogsten: wanneer?', 'Volkstuin Vorden', 'zaaikalender', 'https://www.volkstuinvorden.nl/zaaikalender/spinazie', 'orange'],
    intra_rad: ['Radijs kweken in de moestuin', 'Intratuin', 'tuincentrum', 'https://www.intratuin.nl/inspiratie/moestuin-radijs', 'orange'],
    eco_rad: ['Wanneer radijs zaaien? Zaaitijd, diepte en afstand', 'EcoTuinen', 'zaaikalender', 'https://ecotuinen.com/zaaikalender/gewas/radijs', 'orange'],
    mooie_rad: ['Radijs zaaien en oogsten: wanneer en hoe', 'Diana’s mooie moestuin', 'moestuinblog', 'https://www.mooiemoestuin.nl/groenteteelt/koolgewassen/radijs/', 'orange'],
    uitleg_rad: ['Radijs zaaien: wanneer, hoe diep en in een bak', 'Tuinuitleg', 'tuinsite', 'https://tuinuitleg.nl/moestuin/radijs/', 'orange'],
    mmeisje_rad: ['Radijs kweken: van zaaien tot oogsten', 'Moesmeisje', 'moestuinblog', 'https://moesmeisje.nl/radijs-kweken-van-zaaien-tot-oogsten-stap-voor-stap-uitgelegd/', 'orange'],
    mmeisje_wor: ['Wortel kweken: zaaien, uitdunnen en oogsten', 'Moesmeisje', 'moestuinblog', 'https://moesmeisje.nl/wortel-zaaien/', 'orange'],
    eco_wor: ['Wanneer wortel zaaien? Zaaitijd, diepte en afstand', 'EcoTuinen', 'zaaikalender', 'https://ecotuinen.com/zaaikalender/gewas/wortel', 'orange'],
    intra_wor: ['Wortels kweken in de moestuin', 'Intratuin', 'tuincentrum', 'https://www.intratuin.nl/inspiratie/moestuin-wortel', 'orange'],
    lav_wor: ['Wortels zaaien in Nederland: wanneer, diepte en afstand', 'Lavendeltuin', 'tuinsite', 'https://lavendeltuin.nl/blog/wortels-zaaien/', 'orange'],
    gw_wor: ['Wortels zaaien: zo doe je dat stap voor stap', 'Gardeners’ World Magazine NL', 'tijdschrift', 'https://www.gardenersworldmagazine.nl/groene-school/moestuin/wortelen-zaaien/', 'orange'],
    intra_bie: ['Rode biet kweken in de moestuin', 'Intratuin', 'tuincentrum', 'https://www.intratuin.nl/inspiratie/moestuin-rodebiet', 'orange'],
    eco_bie: ['Wanneer rode biet zaaien? Zaaitijd, diepte en afstand', 'EcoTuinen', 'zaaikalender', 'https://ecotuinen.com/zaaikalender/gewas/biet', 'orange'],
    robbie_bie: ['Rode biet kweken in de moestuin', 'Robbies Moestuin', 'moestuingids', 'https://www.robbiesmoestuin.nl/groenten-a-z/rode-biet', 'orange'],
    pluk_bie: ['Rode biet kweken – van zaaien tot oogsten', 'Plukkers', 'moestuinplanner', 'https://plukkers.com/blogs/gewasinfo/rode-biet-kweken', 'orange'],
    eenm_bie: ['Hoe lang groeien rode bieten?', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/hoe-lang-groeien-rode-bieten-groeitijd-tips-en-oogsten/', 'orange'],
    intra_sni: ['Snijbiet kweken in de moestuin', 'Intratuin', 'tuincentrum', 'https://www.intratuin.nl/inspiratie/moestuin-snijbiet', 'orange'],
    mmeisje_sni: ['Snijbiet zaaien, uitplanten en oogsten', 'Moesmeisje', 'moestuinblog', 'https://moesmeisje.nl/snijbiet-zaaien-uitplanten-en-oogsten/', 'orange'],
    tuind_sni: ['Snijbiet zaaien en oogsten: zaaikalender', 'Tuindesigner', 'zaaikalender', 'https://www.tuindesigner.nl/planten/beta-vulgaris-cicla', 'orange', 'RHS (genoemd door Tuindesigner)'],
    mm_sni: ['Snijbiet zaaien, kweken en oogsten', 'Makkelijke Moestuin', 'kweker/winkel', 'https://makkelijkemoestuin.nl/kennisbank/snijbiet-zaaien-en-kweken', 'orange'],
    eenm_erw: ['Wanneer doperwten oogsten?', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/wanneer-doperwten-oogsten-in-je-moestuin-beste-tijd-en-tips/', 'orange'],
    robbie_erw: ['Doperwten kweken in de moestuin', 'Robbies Moestuin', 'moestuingids', 'https://www.robbiesmoestuin.nl/groenten-a-z/doperwten', 'orange'],
    groei_erw: ['Doperwten zaaien: begin in februari', 'Groei & Bloei', 'tijdschrift', 'https://groei.nl/artikel/doperwt', 'orange'],
    juffers_erw: ['Doperwten in de moestuin: zo zaai, teel en oogst je ze', 'De groene juffers', 'moestuinblog', 'https://degroenejuffers.nl/tuin-moestuin/doperwten-in-de-moestuin-zo-zaai-teelt-en-oogst-je-ze-zelf/', 'orange'],
    blog_spe: ['Sperziebonen zaaien: wanneer en hoe doe je het goed?', 'De leukste tuinblog van Nederland', 'moestuinblog', 'https://tuinblogger.nl/2026/08/sperziebonen-zaaien-wanneer-en-hoe-doe-je-het-goed/', 'orange'],
    groei_spe: ['Sperziebonen zaaien: vanaf half mei', 'Groei & Bloei', 'tijdschrift', 'https://groei.nl/artikel/hoe-kweek-ik-sperziebonen', 'orange'],
    juffers_spe: ['Sperziebonen in de moestuin: van zaad tot oogst', 'De groene juffers', 'moestuinblog', 'https://degroenejuffers.nl/tuin-moestuin/sperziebonen-in-de-moestuin-zo-teelt-je-ze-van-zaad-tot-oogst/', 'orange'],
    ottema_spe: ['Bonen zaaien: sperziebonen en stokbonen', 'Tuincentrum Ottema', 'tuincentrum', 'https://tuincentrumottema.nl/tuincentrum/tuintips/bonen-zaaien', 'orange'],
    mm_spe: ['Bonen zaaien en planten na IJsheiligen', 'Makkelijke Moestuin', 'kweker/winkel', 'https://makkelijkemoestuin.nl/blog/bonen-zaaien-en-zomergroentes-afharden', 'orange'],
    eenm_prei: ['Prei kweken: de complete gids', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/prei/', 'orange'],
    eenm_preib: ['Prei kweken voor beginners', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/prei-kweken-voor-beginners-van-zaadje-tot-oogst/', 'orange'],
    kweken_prei: ['Prei kweken (2026)', 'Kweken.net', 'tuinsite', 'https://kweken.net/prei/', 'orange'],
    robbie_prei: ['Prei kweken in de moestuin', 'Robbies Moestuin', 'moestuingids', 'https://www.robbiesmoestuin.nl/groenten-a-z/prei', 'orange'],
    blomea_prei: ['Hoe prei planten?', 'Blomea', 'kweker/winkel', 'https://blomea.nl/blogs/guides/prei-zaaien', 'orange'],
    mmeisje_boe: ['Boerenkool zaaien, uitplanten en oogsten', 'Moesmeisje', 'moestuinblog', 'https://moesmeisje.nl/boerenkool-zaaien-uitplanten-en-oogsten/', 'orange'],
    juffers_boe: ['Boerenkool in de moestuin: zo zaai, plant en oogst je hem', 'De groene juffers', 'moestuinblog', 'https://degroenejuffers.nl/tuin-moestuin/boerenkool-in-de-moestuin-zo-zaai-plant-en-oogst-je-hem-succesvol/', 'orange'],
    happy_boe: ['Boerenkool kweken: zaaien, planten en oogsten na de vorst', 'TuinHappy', 'moestuinblog', 'https://www.tuinhappy.nl/boerenkool-kweken/', 'orange'],
    zaden_boe: ['Hoe kun je zelf boerenkool zaaien, kweken en oogsten?', 'Zadenhof', 'zadenhandel', 'https://zadenhof.nl/boerenkool-kweken/', 'orange'],
    mooie_boe: ['Boerenkool zaaien en planten: wanneer en hoe', 'Diana’s mooie moestuin', 'moestuinblog', 'https://www.mooiemoestuin.nl/groenteteelt/koolgewassen/boerenkool/', 'orange'],
    mmeisje_bro: ['Broccoli kweken: van zaaien en uitplanten tot oogsten', 'Moesmeisje', 'moestuinblog', 'https://moesmeisje.nl/broccoli-kweken-van-zaaien-en-uitplanten-tot-oogsten/', 'orange'],
    tuinier_bro: ['Broccoli kweken in de moestuin', 'Tuiniertijd', 'moestuinblog', 'https://tuiniertijd.nl/broccoli-moestuin/', 'orange'],
    pluk_bro: ['Broccoli kweken en oogsten', 'Plukkers', 'moestuinplanner', 'https://plukkers.com/blogs/gewasinfo/broccoli-kweken-van-broccoli-zaaien-tot-oogsten', 'orange'],
    kweken_bro: ['Hoe moet je broccoli kweken? (2026)', 'Kweken.net', 'tuinsite', 'https://kweken.net/broccoli/', 'orange'],
    intra_bro: ['Broccoli kweken in de moestuin', 'Intratuin', 'tuincentrum', 'https://www.intratuin.nl/inspiratie/moestuin-broccoli', 'orange'],
    eenm_knof: ['Knoflook planten: wanneer en hoe doe je het?', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/knoflook-planten-wanneer-en-hoe-je-het-beste-resultaat-behaalt/', 'orange'],
    eenm_knofb: ['Knoflook in de moestuin voor beginners', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/knoflook-in-de-moestuin-planten-verzorgen-en-oogsten-voor-beginners/', 'orange'],
    tuinier_knof: ['Knoflook kweken in de moestuin', 'Tuiniertijd', 'moestuinblog', 'https://tuiniertijd.nl/knoflook-moestuin/', 'orange'],
    keuze_knof: ['Knoflook planten: wanneer, hoe diep en waar', 'TuinKeuzeHulp', 'tuinsite', 'https://tuinkeuzehulp.nl/moestuin/knoflook-planten/', 'orange', 'RHS (genoemd door TuinKeuzeHulp)'],
    dt_knof: ['Knoflook oogsten – wanneer en hoe', 'Digitale Tuinman', 'tuinsite', 'https://digitaletuinman.nl/planten/knoflook/oogsten', 'orange'],
    happy_ui: ['Uien kweken uit plantuitjes of zaad', 'TuinHappy', 'moestuinblog', 'https://www.tuinhappy.nl/uien-kweken/', 'orange'],
    eco_ui: ['Wanneer ui (zaaiui) zaaien?', 'EcoTuinen', 'zaaikalender', 'https://ecotuinen.com/zaaikalender/gewas/ui', 'orange'],
    eenm_ui: ['Uien kweken: van plantuitje tot oogst', 'Een Moestuin', 'moestuingids', 'https://www.eenmoestuin.nl/uien-kweken-van-zaadje-tot-oogst/', 'orange'],
    gw_ui: ['Uien planten: wanneer en hoe doe je dat?', 'Gardeners’ World Magazine NL', 'tijdschrift', 'https://www.gardenersworldmagazine.nl/groene-school/moestuin/plantuien-planten-herfst/', 'orange'],
    mmeisje_ui: ['Plantuitjes: planten, verzorgen en oogsten', 'Moesmeisje', 'moestuinblog', 'https://moesmeisje.nl/plantuitjes-planten-verzorgen-en-oogsten/', 'orange']
  };

  // ------------------------------------------------------------------ gegevens per gewas
  // [bron, waarden]. Maanden: [a,b] (a > b = over de jaarwisseling) of [[a,b],[c,d]]. Alle cijfers zijn in °C/cm/dagen/weken.
  // q:1 = ondersteunt alleen in algemene zin. note: korte opmerkingstoetsen (zie N hieronder).
  const FR = [['knmi1', { frostPct: [92, 1901], endWinter: ['05-08', '1981–2010'] }], ['datum', { lastGround: ['05-18', '1991–2020'] }]];
  const C = {
    tomaat: {
      kiemen: [['uc', { tmin: 10, topt: [18, 29], tmax: 35, d: [6, 8] }], ['csu', { tmin: 10, tfast: 27, tmax: 38, d: [6, 14], depth: [0.6] }], ['eenm_tom', { topt: [20, 25], d: [7, 10] }], ['intra_tom', { topt: [20, 25], d: [5, 10] }], ['caribou', { tmin: 16, topt: [21, 27] }]],
      zaaien: [['eenm_tom', { sowIn: [2, 4], depth: [0.5] }], ['intra_tom', { sowIn: [2, 4], depth: [0.5, 1] }], ['tuinier_tom', { sowIn: [2, 3] }], ['gw_tom', { sowIn: [3, 4] }], ['rhs_in', { q: 1 }]],
      uitplanten: [['eenm_tom', { plantRule: 'ijsheiligen' }], ['tuinier_tom', { plantRule: 'nachtvorst' }]],
      oogst: [['eenm_tom', { harvest: [7, 10] }]],
      afstand: [['tuinier_tom', { gap: [50, 60] }]],
      vorst: [['rhs_tom', { tender: 1, q: 1 }], ...FR]
    },
    paprika: {
      kiemen: [['uc', { tmin: 16, topt: [18, 24], tmax: 35 }], ['csu', { tmin: 16, tfast: 27, tmax: 32, d: [10, 20], depth: [0.6] }], ['eenm_pp', { topt: [25, 28], d: [7, 21] }], ['klvp_pap', { topt: [20, 25], d: [14, 22] }], ['groei_pap', { tmin: 18, tmax: 30, tfast: 26, d: [7, 21] }]],
      zaaien: [['eenm_pap', { sowIn: [2, 3] }], ['klvp_pap', { sowIn: [2, 3] }], ['groei_pap', { sowIn: [1, 3] }], ['robbie_pap', { sowIn: [1, 2] }], ['rhs_in', { q: 1, note: 'chilli' }]],
      uitplanten: [['eenm_pap', { plantRule: 'ijsheiligen' }], ['eenm_pp', { plantRule: 'ijsheiligen', nightMin: [10, 12] }], ['klvp_pap', { plantRule: 'ijsheiligen', nightMin: [15] }], ['robbie_pap', { plantRule: 'ijsheiligen' }]],
      oogst: [['mmp_pap', { harvest: [7, 10], days: [140, 200] }], ['klvp_pap', { days: [150, 180] }]],
      afstand: [['klvp_pap', { gap: [40, 50] }]],
      vorst: [['groei_pap', { tender: 1 }], ...FR]
    },
    aubergine: {
      kiemen: [['uc', { tmin: 16, topt: [24, 29], tmax: 35 }], ['csu', { tmin: 16, tfast: 27, tmax: 32, d: [7, 14], depth: [0.6] }], ['mmeisje_aub', { topt: [23, 25], d: [7, 21] }], ['juffers_aub', { topt: [22, 28], d: [7, 21], depth: [0.5] }], ['kweekg_aub', { topt: [24, 28], d: [14, 21], depth: [0.5, 1] }]],
      zaaien: [['mmp_aub', { sowIn: [2, 3] }], ['mmeisje_aub', { sowIn: [1, 2] }], ['juffers_aub', { sowIn: [1, 3] }], ['kweekg_aub', { sowIn: [1, 2] }]],
      uitplanten: [['mmp_aub', { plant: [5, 6] }], ['juffers_aub', { plant: [5, 6], nightMin: [12] }], ['kweekg_aub', { plant: [5, 6] }]],
      oogst: [['mmp_aub', { harvest: [8, 10], days: [140, 200] }]],
      afstand: [['juffers_aub', { gap: [50] }], ['kweekg_aub', { gap: [50, 60] }]],
      vorst: [['mmp_aub', { tender: 1 }], ...FR]
    },
    courgette: {
      kiemen: [['uc', { tmin: 16, topt: [29, 35], tmax: 41, note: 'rowSquash' }], ['csu', { tmin: 16, tfast: 32, tmax: 38, d: [3, 12], depth: [2.5, 4], note: 'rowSquash' }], ['eenm_cou', { d: [7], depth: [2] }], ['happy_cou', { topt: [20], d: [7], depth: [2, 3] }], ['tuinier_cou', { tabove: 20, d: [7, 14], depth: [2] }]],
      zaaien: [['eenm_cou', { sowIn: [4, 5] }], ['happy_cou', { sowIn: [4, 5] }], ['pedia_cou', { sowIn: [4, 6] }], ['mmp_cou', { sowIn: [4, 5], sowOut: [5, 6] }], ['tuinier_cou', { sowIn: [4, 5], sowOut: [5, 5] }], ['rhs_in', { q: 1 }]],
      uitplanten: [['eenm_couu', { plantRule: 'ijsheiligen', soilMin: [12, 15], nightMin: [8, 10] }], ['pedia_cou', { plantRule: 'ijsheiligen', plant: [5, 5] }], ['happy_cou', { plantRule: 'ijsheiligen' }]],
      oogst: [['eenm_cou', { harvest: [7, 9] }], ['happy_cou', { harvest: [6, 10] }], ['pedia_cou', { harvest: [6, 10] }], ['mmp_cou', { harvest: [7, 10], days: [70, 110] }]],
      afstand: [['eenm_cou', { gap: [100] }], ['eenm_couu', { gap: [80, 100] }], ['happy_cou', { gap: [80, 100] }]],
      vorst: [['eenm_couu', { tender: 1 }], ...FR]
    },
    pompoen: {
      kiemen: [['uc', { tmin: 16, topt: [29, 35], tmax: 41 }], ['intra_pom', { topt: [20, 25], d: [5, 10], depth: [2, 3] }], ['juffers_pom', { tmin: 18, d: [5, 10], depth: [2] }], ['mmeisje_pom', { tabove: 20, d: [7], depth: [1.5, 3] }], ['happy_pom', { topt: [20], depth: [2, 3] }]],
      zaaien: [['intra_pom', { sowIn: [4, 5], sowOut: [5, 5] }], ['happy_pom', { sowIn: [4, 5], sowOut: [5, 6] }], ['juffers_pom', { sowIn: [4, 4] }], ['mmp_pom', { sowIn: [4, 5], sowOut: [5, 6] }], ['mmeisje_pom', { sowIn: [4, 5] }]],
      uitplanten: [['happy_pom', { plantRule: 'ijsheiligen' }], ['juffers_pom', { plant: [5, 5] }], ['mmp_pom', { plant: [5, 6] }]],
      oogst: [['happy_pom', { harvest: [9, 10] }], ['mmp_pom', { harvest: [9, 10], days: [100, 160] }]],
      afstand: [['happy_pom', { gap: [150, 200] }], ['juffers_pom', { gap: [100, 150] }], ['mmeisje_pom', { gap: [100], row: [200] }]],
      vorst: [['mmeisje_pom', { tender: 1 }], ...FR]
    },
    komkommer: {
      kiemen: [['uc', { tmin: 16, topt: [18, 35], tmax: 41 }], ['csu', { tmin: 16, tfast: 32, tmax: 38, d: [6, 10], depth: [2.5] }], ['groei_kom', { d: [7, 14] }], ['gw_kom', { topt: [20] }], ['bio_kom', { topt: [25] }], ['tuinier_kom', { topt: [20, 22] }]],
      zaaien: [['klvp_kom', { sowIn: [4, 5] }], ['groei_kom', { sowIn: [4, 5] }], ['bio_kom', { sowIn: [4, 5] }], ['mmp_kom', { sowIn: [4, 5], sowOut: [5, 6] }], ['tuinier_kom', { sowIn: [4, 5] }], ['gw_kom', { sowIn: [2, 4] }]],
      uitplanten: [['klvp_kom', { plantRule: 'ijsheiligen' }], ['groei_kom', { plantRule: 'ijsheiligen' }], ['bio_kom', { plantRule: 'ijsheiligen', soilMin: [15] }], ['tuinier_kom', { plant: [6, 6] }], ['mmp_kom', { plant: [5, 6] }]],
      oogst: [['groei_kom', { harvest: [7, 9] }], ['mmp_kom', { harvest: [7, 9], days: [90, 140] }]],
      afstand: [['tuinier_kom', { gap: [40] }]],
      vorst: [['groei_kom', { tender: 1 }], ...FR]
    },
    sla: {
      kiemen: [['uc', { tmin: 0, topt: [16, 24], tmax: 29 }], ['csu', { tmin: 2, tfast: 21, tmax: 21, d: [4, 10], depth: [0.6] }], ['zt_sla', { topt: [15, 20], d: [5, 10] }], ['eenm_sla', { topt: [10, 20] }], ['gw_sla', { tmin: 6, tmax: 25 }]],
      zaaien: [['eenm_sla', { sowIn: [2, 2], sowOut: [3, 8] }], ['groei_sla', { sowOut: [3, 7] }], ['zt_sla', { sowIn: [1, 3], sowOut: [3, 8] }], ['vorden_sla', { sowIn: [2, 4], sowOut: [3, 8] }], ['gw_sla', { sowIn: [1, 3], sowOut: [4, 8] }]],
      uitplanten: [['vorden_sla', { plant: [4, 9] }], ['gw_sla', { plant: [3, 9] }]],
      oogst: [['vorden_sla', { harvest: [5, 10] }], ['gw_sla', { harvest: [5, 10] }], ['zt_sla', { harvest: [4, 10], days: [40, 60] }], ['groei_sla', { weeks: [10] }]],
      afstand: [['eenm_sla', { gap: [25, 30] }], ['groei_sla', { gap: [35] }], ['zt_sla', { gap: [25] }]]
    },
    spinazie: {
      kiemen: [['uc', { tmin: 0, topt: [18, 24], tmax: 24 }], ['csu', { tmin: 4, tfast: 21, tmax: 21, d: [6, 14], depth: [1.3] }], ['eco_spi', { tmin: 4, d: [7, 14], depth: [2] }], ['mm_spi', { topt: [10, 16], d: [7, 16], depth: [1] }], ['robbie_spi', { d: [7, 14] }]],
      zaaien: [['robbie_spi', { sowOut: [[2, 4], [8, 10]] }], ['eenm_spi', { sowOut: [[3, 5], [8, 10]] }], ['mm_spi', { sowOut: [[3, 4], [8, 10]] }], ['eco_spi', { sowOut: [[3, 4], [8, 9]] }], ['vorden_spi', { sowOut: [[3, 4], [8, 9]] }]],
      oogst: [['robbie_spi', { harvest: [[3, 6], [9, 11]], weeks: [4, 6] }], ['eco_spi', { harvest: [[5, 6], [10, 11]], weeks: [6, 8] }], ['mm_spi', { weeks: [6, 8] }], ['vorden_spi', { harvest: [[4, 6], [9, 11]] }]],
      afstand: [['eco_spi', { gap: [5], row: [20] }]],
      vorst: [['eco_spi', { tender: 0 }]]
    },
    radijs: {
      kiemen: [['uc', { tmin: 4, topt: [18, 29], tmax: 35 }], ['csu', { tmin: 4, tfast: 27, tmax: 32, d: [3, 10], depth: [1.3] }], ['intra_rad', { tmin: 8, d: [4, 8], depth: [1, 2] }], ['eco_rad', { tmin: 7, d: [4, 7], depth: [1] }], ['mooie_rad', { d: [5, 14] }]],
      zaaien: [['intra_rad', { sowOut: [2, 9] }], ['eco_rad', { sowOut: [3, 9] }], ['uitleg_rad', { sowOut: [3, 8], depth: [0.5, 1] }], ['mmeisje_rad', { sowOut: [[3, 3], [7, 8]] }]],
      oogst: [['eco_rad', { harvest: [4, 10], weeks: [4, 6] }], ['mooie_rad', { weeks: [6, 8] }]],
      afstand: [['eco_rad', { gap: [3], row: [10] }], ['mmeisje_rad', { gap: [3, 5], row: [10] }], ['uitleg_rad', { gap: [2, 5] }]],
      vorst: [['eco_rad', { tender: 0 }]]
    },
    wortel: {
      kiemen: [['uc', { tmin: 4, topt: [18, 29], tmax: 35 }], ['csu', { tmin: 4, tfast: 27, tmax: 32, d: [10, 17], depth: [0.6] }], ['eco_wor', { tmin: 7, d: [10, 20], depth: [1] }], ['intra_wor', { topt: [10, 20], d: [14, 21], depth: [1] }], ['lav_wor', { d: [21, 28], depth: [0.5] }]],
      zaaien: [['mmeisje_wor', { sowOut: [3, 7], depth: [0.5, 1] }], ['eco_wor', { sowOut: [3, 7] }], ['intra_wor', { sowOut: [3, 7] }], ['gw_wor', { sowOut: [3, 6] }], ['lav_wor', { sowOut: [3, 7] }]],
      oogst: [['eco_wor', { harvest: [6, 11], weeks: [12, 18] }], ['gw_wor', { weeks: [10, 16] }]],
      afstand: [['mmeisje_wor', { gap: [3], row: [15, 20] }], ['eco_wor', { gap: [4], row: [25] }], ['intra_wor', { gap: [3], row: [15] }], ['lav_wor', { gap: [3], row: [30] }]],
      vorst: [['eco_wor', { tender: 0 }]]
    },
    biet: {
      kiemen: [['uc', { tmin: 4, topt: [18, 29], tmax: 35 }], ['csu', { tmin: 4, tfast: 27, tmax: 32, d: [7, 10], depth: [2, 2.5] }], ['intra_bie', { topt: [10, 20], d: [7, 21], depth: [2, 3] }], ['eco_bie', { tmin: 7, d: [7, 14], depth: [2] }], ['pluk_bie', { tmin: 7, d: [5, 8], depth: [1] }]],
      zaaien: [['intra_bie', { sowOut: [4, 7] }], ['eco_bie', { sowOut: [4, 7] }], ['robbie_bie', { sowOut: [4, 7] }], ['pluk_bie', { sowIn: [2, 3], sowOut: [3, 7] }]],
      oogst: [['eco_bie', { harvest: [6, 11], weeks: [10, 14] }], ['robbie_bie', { harvest: [7, 10] }], ['eenm_bie', { weeks: [8, 14] }], ['pluk_bie', { days: [45, 60] }]],
      afstand: [['intra_bie', { gap: [8, 10] }], ['eco_bie', { gap: [10], row: [25] }], ['pluk_bie', { gap: [10, 15], row: [30] }]],
      vorst: [['eco_bie', { tender: 0 }]]
    },
    snijbiet: {
      kiemen: [['uc', { tmin: 4, topt: [18, 29], tmax: 35 }], ['csu', { tmin: 4, tfast: 29, tmax: 35, d: [7, 10], depth: [2.5] }], ['intra_sni', { tmin: 10, d: [10, 14], depth: [2, 3] }], ['mmeisje_sni', { tabove: 18, d: [5, 10], depth: [1, 2] }], ['tuind_sni', { topt: [10, 29], d: [10, 20], depth: [2] }]],
      zaaien: [['intra_sni', { sowIn: [2, 2], sowOut: [3, 7] }], ['mmeisje_sni', { sowOut: [3, 8] }], ['tuind_sni', { sowOut: [3, 8] }], ['mm_sni', { sowOut: [4, 8] }]],
      oogst: [['tuind_sni', { harvest: [5, 11] }], ['mm_sni', { weeks: [7] }]],
      afstand: [['tuind_sni', { gap: [30], row: [45] }]],
      vorst: [['tuind_sni', { tender: 0 }]]
    },
    erwt: {
      kiemen: [['uc', { tmin: 4, topt: [18, 24], tmax: 29 }], ['csu', { tmin: 4, tfast: 21, tmax: 21, d: [6, 15], depth: [2.5] }], ['juffers_erw', { tmin: 5, d: [14, 21], depth: [3, 5] }], ['groei_erw', { topt: [10, 15], d: [14], depth: [1.5] }], ['eenm_erw', { depth: [3, 5] }]],
      zaaien: [['eenm_erw', { sowOut: [3, 6] }], ['robbie_erw', { sowIn: [2, 3], sowOut: [3, 5] }], ['groei_erw', { sowIn: [2, 4] }], ['juffers_erw', { sowIn: [2, 2], sowOut: [3, 5] }]],
      oogst: [['groei_erw', { harvest: [6, 7] }]],
      afstand: [['juffers_erw', { gap: [5, 8], row: [40] }], ['groei_erw', { gap: [5] }]]
    },
    sperzieboon: {
      kiemen: [['uc', { tmin: 16, topt: [24, 29], tmax: 35 }], ['csu', { tmin: 13, tfast: 27, tmax: 32, d: [6, 14], depth: [2.5, 4] }], ['blog_spe', { tmin: 10, topt: [12, 15], d: [7, 10], depth: [3, 4] }], ['juffers_spe', { tmin: 12, d: [7, 14], depth: [3, 4] }]],
      zaaien: [['blog_spe', { sowOut: [5, 7] }], ['groei_spe', { sowIn: [4, 5], sowOut: [5, 7] }], ['juffers_spe', { sowOut: [5, 7] }], ['ottema_spe', { sowOut: [5, 7] }], ['mm_spe', { sowOut: [5, 6] }]],
      uitplanten: [['groei_spe', { plant: [5, 5] }], ['ottema_spe', { plantRule: 'ijsheiligen' }], ['mm_spe', { plantRule: 'ijsheiligen' }]],
      oogst: [['groei_spe', { harvest: [7, 8] }], ['blog_spe', { weeks: [6, 8] }], ['juffers_spe', { weeks: [8, 10] }]],
      afstand: [['blog_spe', { gap: [5, 8], row: [40, 50] }], ['juffers_spe', { gap: [5, 8], row: [40, 50] }], ['groei_spe', { gap: [5, 8] }]],
      vorst: [['blog_spe', { tender: 1 }], ...FR]
    },
    prei: {
      kiemen: [['uc', { tmin: 0, topt: [18, 29], tmax: 35 }], ['csu', { tmin: 4, tfast: 27, tmax: 32, d: [7, 12], depth: [0.6] }], ['kweken_prei', { tabove: 18, d: [21], depth: [0.5, 1] }], ['eenm_preib', { d: [14] }]],
      zaaien: [['eenm_prei', { sowIn: [1, 5] }], ['eenm_preib', { sowIn: [2, 3], sowOut: [4, 4] }], ['robbie_prei', { sowIn: [2, 4] }], ['kweken_prei', { sowIn: [2, 2] }]],
      uitplanten: [['eenm_prei', { plant: [4, 7] }], ['eenm_preib', { plant: [5, 6] }], ['robbie_prei', { plant: [5, 7] }]],
      oogst: [['eenm_prei', { harvest: [7, 3] }], ['robbie_prei', { harvest: [7, 3] }], ['blomea_prei', { mgrow: [4, 6] }]],
      afstand: [['eenm_prei', { gap: [15] }], ['eenm_preib', { gap: [10, 15], row: [30] }], ['kweken_prei', { gap: [10, 15], row: [30] }]]
    },
    boerenkool: {
      kiemen: [['uc', { tmin: 4, topt: [16, 29], tmax: 35, note: 'rowCabbage' }], ['csu', { tmin: 4, tfast: 27, tmax: 32, d: [3, 10], depth: [1.3], note: 'rowCabbage' }], ['mmeisje_boe', { topt: [15], depth: [0.5, 1.5] }], ['happy_boe', { tmin: 10, depth: [1] }], ['zaden_boe', { d: [7, 10], depth: [1] }]],
      zaaien: [['mmeisje_boe', { sowIn: [5, 6] }], ['juffers_boe', { sowIn: [4, 6], sowOut: [4, 6] }], ['happy_boe', { sowIn: [4, 4], sowOut: [4, 6] }], ['zaden_boe', { sowOut: [6, 9] }]],
      uitplanten: [['happy_boe', { plant: [6, 7] }]],
      oogst: [['happy_boe', { harvest: [10, 3] }], ['mooie_boe', { harvest: [11, 2] }], ['zaden_boe', { harvest: [10, 3] }]],
      afstand: [['juffers_boe', { gap: [50, 70] }], ['happy_boe', { gap: [50, 60], row: [50, 60] }], ['zaden_boe', { gap: [35, 50] }]],
      vorst: [['mooie_boe', { hardy: -15 }]]
    },
    broccoli: {
      kiemen: [['uc', { tmin: 4, topt: [16, 29], tmax: 35 }], ['csu', { tmin: 4, tfast: 27, tmax: 32, d: [3, 10], depth: [1.3] }], ['pluk_bro', { tmin: 7, d: [7, 10], depth: [1.25] }], ['kweken_bro', { topt: [15], d: [10], depth: [0.5] }], ['intra_bro', { topt: [15, 20], d: [5, 10], depth: [1] }]],
      zaaien: [['mmeisje_bro', { sowIn: [3, 6] }], ['tuinier_bro', { sowIn: [3, 6] }], ['pluk_bro', { sowIn: [2, 3], sowOut: [3, 5] }], ['kweken_bro', { sowIn: [3, 8] }], ['intra_bro', { sowIn: [3, 6], sowOut: [4, 4] }], ['rhs_in', { q: 1 }]],
      oogst: [['tuinier_bro', { harvest: [8, 10] }], ['kweken_bro', { harvest: [8, 10] }], ['pluk_bro', { harvest: [7, 8], days: [140] }]],
      afstand: [['pluk_bro', { gap: [35, 45], row: [60] }], ['kweken_bro', { gap: [50] }]]
    },
    knoflook: {
      kiemen: [['uc', { tmin: 0, topt: [18, 29], tmax: 35, note: 'cloves' }]],
      zaaien: [['eenm_knof', { sowOut: [[10, 11], [2, 3]], depth: [3, 5] }], ['tuinier_knof', { sowOut: [[9, 11], [2, 4]], depth: [5] }], ['keuze_knof', { sowOut: [10, 11], depth: [2.5, 5] }], ['eenm_knofb', { sowOut: [[10, 12], [2, 3]], depth: [5, 7] }]],
      oogst: [['eenm_knof', { harvest: [6, 7] }], ['tuinier_knof', { harvest: [6, 7] }], ['dt_knof', { harvest: [6, 7] }], ['keuze_knof', { harvest: [6, 7] }]],
      afstand: [['eenm_knof', { gap: [10, 15], row: [25, 30] }], ['keuze_knof', { gap: [10, 15], row: [20, 30] }], ['eenm_knofb', { gap: [10, 15], row: [25, 30] }], ['tuinier_knof', { gap: [10] }]],
      vorst: [['keuze_knof', { coldMonths: [1, 2] }]]
    },
    ui: {
      kiemen: [['uc', { tmin: 0, topt: [18, 29], tmax: 35 }], ['csu', { tmin: 2, tfast: 27, tmax: 32, d: [7, 12], depth: [0.6] }], ['eco_ui', { tmin: 5, d: [10, 14], depth: [1.5] }]],
      zaaien: [['happy_ui', { sowIn: [2, 3], sowOut: [3, 4] }], ['eco_ui', { sowIn: [2, 3], sowOut: [3, 4], depth: [1.5] }]],
      uitplanten: [['happy_ui', { plant: [3, 4] }], ['eenm_ui', { plant: [[3, 4], [9, 11]] }], ['gw_ui', { plant: [[2, 4], [9, 11]] }], ['eco_ui', { plant: [3, 4] }]],
      oogst: [['happy_ui', { harvest: [7, 8] }], ['eco_ui', { harvest: [7, 9], weeks: [20, 28] }], ['eenm_ui', { harvest: [7, 8] }]],
      afstand: [['happy_ui', { gap: [8, 10], row: [25, 30] }], ['eco_ui', { gap: [8], row: [25] }], ['eenm_ui', { gap: [10], row: [25, 30] }], ['mmeisje_ui', { gap: [10, 15], row: [20] }]],
      vorst: [['eco_ui', { tender: 0 }]]
    }
  };

  // ------------------------------------------------------------------ hulpfuncties
  const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p); const lang = () => (MV.i18n && MV.i18n.lang) || 'nl';
  const ic = (n, s) => (MV.icon ? MV.icon(n, s) : '');
  const isMonthPair = (a) => Array.isArray(a) && typeof a[0] === 'number';
  const ranges = (m) => (m == null ? [] : isMonthPair(m) ? [m] : m);
  const expand = (m) => { const out = new Set(); ranges(m).forEach((r) => { const a = r[0], b = r[1] == null ? r[0] : r[1]; if (a <= b) for (let i = a; i <= b; i++) out.add(i); else { for (let i = a; i <= 12; i++) out.add(i); for (let i = 1; i <= b; i++) out.add(i); } }); return out; };
  const mname = (n) => { try { return new Intl.DateTimeFormat(lang(), { month: 'long' }).format(new Date(2027, n - 1, 15)); } catch (e) { return String(n); } };
  const mrange = (m) => ranges(m).map((r) => { const a = r[0], b = r[1] == null ? r[0] : r[1]; return a === b ? mname(a) : mname(a) + '–' + mname(b); }).join(', ');
  const num = (n) => String(n).replace('.', lang() === 'en' ? '.' : ',');
  const rg = (a) => (!a ? '' : a.length < 2 || a[0] === a[1] || a[1] == null ? num(a[0]) : num(a[0]) + '–' + num(a[1]));
  const dateFmt = (md) => { const [m, d] = md.split('-').map(Number); try { return new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'long' }).format(new Date(2027, m - 1, d)); } catch (e) { return md; } };
  const dateLong = (iso) => { try { const [y, m, d] = iso.split('-').map(Number); return new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m - 1, d)); } catch (e) { return iso; } };

  // ------------------------------------------------------------------ opzoeken en niveau
  const ALIAS = { boon: 'sperzieboon', 'rode-biet': 'biet', plantui: 'ui' };
  const keyOf = (idOrSpecies) => {
    if (!idOrSpecies) return null; let id = String(idOrSpecies).toLowerCase(); if (C[id]) return id; if (ALIAS[id] && C[ALIAS[id]]) return ALIAS[id];
    let crop = null; try { crop = MV.store && MV.store.crop && MV.store.crop(idOrSpecies); } catch (e) { /* ignore */ }
    if (crop) { const sp = String(crop.species || '').toLowerCase(); if (C[sp]) return sp; if (ALIAS[sp] && C[ALIAS[sp]]) return ALIAS[sp]; const cid = String(crop.id || '').toLowerCase(); if (C[cid]) return cid; if (ALIAS[cid]) return ALIAS[cid]; const pre = cid.split('-')[0]; if (C[pre]) return pre; }
    const pre = id.split('-')[0]; return C[pre] ? pre : null;
  };
  const entryLevel = (e) => { const s = S[e[0]]; if (!s) return 'red'; return s[4] === 'green' && e[1].q ? 'orange' : s[4]; };
  const topicLevel = (key, topic) => { const arr = key && C[key] && C[key][topic]; if (!arr || !arr.length) return 'red'; return arr.map(entryLevel).sort((a, b) => LV[b] - LV[a])[0]; };
  // spreiding: geen gemeenschappelijke waarde tussen bronnen voor dezelfde grootheid, met een marge zodat afrondingen (°F → °C) of kleine verschillen niet als tegenspraak gelden
  const TOL = (k, hi) => (['tmin', 'topt'].includes(k) ? 4 : k === 'tmax' ? 6 : k === 'd' ? Math.max(2, 0.3 * hi) : k === 'depth' ? Math.max(0.7, 0.5 * hi) : 0.25 * hi);
  const conflicts = (arr) => {
    const out = []; ['d', 'topt', 'tmin', 'tmax', 'depth', 'gap', 'row', 'days', 'weeks'].forEach((k) => {
      const rs = (arr || []).map((e) => e[1][k]).map((x) => (typeof x === 'number' ? [x] : x)).filter((x) => Array.isArray(x) && x.length); if (rs.length < 2) return;
      const lo = Math.max(...rs.map((r) => r[0])), hi = Math.min(...rs.map((r) => (r[1] == null ? r[0] : r[1]))); if (lo - hi > TOL(k, hi)) out.push(k);
    }); return out;
  };

  // ------------------------------------------------------------------ waarden → tekst
  const VAL = (k, v) => {
    switch (k) {
      case 'tmin': return t('src.v.tmin', { n: num(v) }); case 'topt': return t('src.v.topt', { r: rg(v) }); case 'tmax': return t('src.v.tmax', { n: num(v) });
      case 'tfast': return t('src.v.tfast', { n: num(v) }); case 'tabove': return t('src.v.tabove', { n: num(v) }); case 'd': return t('src.v.d', { r: rg(v) }); case 'depth': return t('src.v.depth', { r: rg(v) });
      case 'sowIn': return t('src.v.sowIn', { m: mrange(v) }); case 'sowOut': return t('src.v.sowOut', { m: mrange(v) }); case 'plant': return t('src.v.plant', { m: mrange(v) });
      case 'plantRule': return t('src.v.rule.' + v); case 'nightMin': return t('src.v.nightMin', { r: rg(v) }); case 'soilMin': return t('src.v.soilMin', { r: rg(v) });
      case 'harvest': return t('src.v.harvest', { m: mrange(v) }); case 'weeks': return t('src.v.weeks', { r: rg(v) }); case 'days': return t('src.v.days', { r: rg(v) }); case 'mgrow': return t('src.v.mgrow', { r: rg(v) });
      case 'gap': return t('src.v.gap', { r: rg(v) }); case 'row': return t('src.v.row', { r: rg(v) }); case 'tender': return t(v ? 'src.v.tender' : 'src.v.hardyYes');
      case 'hardy': return t('src.v.hardy', { n: num(v) }); case 'coldMonths': return t('src.v.cold', { r: rg(v) });
      case 'frostPct': return t('src.v.frostPct', { n: v[0], y: v[1] }); case 'endWinter': return t('src.v.endWinter', { d: dateFmt(v[0]), p: v[1] }); case 'lastGround': return t('src.v.lastGround', { d: dateFmt(v[0]), p: v[1] });
      default: return '';
    }
  };
  const ORDER = ['tmin', 'topt', 'tfast', 'tabove', 'tmax', 'd', 'depth', 'sowIn', 'sowOut', 'plantRule', 'plant', 'nightMin', 'soilMin', 'harvest', 'weeks', 'days', 'mgrow', 'gap', 'row', 'tender', 'hardy', 'coldMonths', 'frostPct', 'endWinter', 'lastGround'];
  const vals = (o) => ORDER.filter((k) => o[k] != null).map((k) => VAL(k, o[k])).filter(Boolean);

  // ------------------------------------------------------------------ wat de app zelf gebruikt (alleen velden die het gewas in de app heeft)
  const appCrop = (id) => { try { return (MV.store && MV.store.crop && MV.store.crop(id)) || null; } catch (e) { return null; } };
  const wk = (e) => (e[1].weeks ? e[1].weeks.map((x) => x * 7) : null);
  function appInfo(id, key, topic) {
    const c = appCrop(id); if (!c || !C[key]) return null; const arr = C[key][topic] || []; const lines = []; const diff = [];
    const cmpMonths = (months, field) => {
      if (!Array.isArray(months) || !months.length) return; lines.push(t(field === 'sowIn' ? 'src.v.sowIn' : field === 'sowOut' ? 'src.v.sowOut' : field === 'plant' ? 'src.v.plant' : 'src.v.harvest', { m: mrange(monthsToRanges(months)) }));
      const src = new Set(); arr.forEach((e) => { if (e[1][field]) expand(e[1][field]).forEach((m) => src.add(m)); }); if (!src.size) return;
      const off = months.filter((m) => !src.has(m)); if (off.length) diff.push(t('src.diff.months', { m: off.map(mname).join(', ') }));
    };
    if (topic === 'kiemen' && c.germ_days) { lines.push(t('src.v.d', { r: num(c.germ_days) })); const rs = arr.map((e) => e[1].d).filter(Boolean); if (rs.length) { const lo = Math.min(...rs.map((r) => r[0])), hi = Math.max(...rs.map((r) => (r[1] == null ? r[0] : r[1]))); if (c.germ_days < lo || c.germ_days > hi) diff.push(t('src.diff.days', { r: lo === hi ? lo : lo + '–' + hi })); } }
    if (topic === 'zaaien') { cmpMonths(c.sow_indoor, 'sowIn'); cmpMonths(c.sow_outdoor, 'sowOut'); }
    if (topic === 'uitplanten') cmpMonths(c.transplant, 'plant');
    if (topic === 'oogst') { cmpMonths(c.harvest, 'harvest'); if (c.harvest_days) { lines.push(t('src.v.days', { r: num(c.harvest_days) })); const rs = arr.map((e) => e[1].days || wk(e)).filter(Boolean); if (rs.length) { const lo = Math.min(...rs.map((r) => r[0])), hi = Math.max(...rs.map((r) => (r[1] == null ? r[0] : r[1]))); if (c.harvest_days < lo * 0.8 || c.harvest_days > hi * 1.2) diff.push(t('src.diff.days', { r: lo === hi ? lo : lo + '–' + hi })); } } }
    if (topic === 'vorst' && MV.store && MV.store.settings && MV.store.settings.frostDate) { lines.push(t('src.v.appFrost', { d: dateFmt(MV.store.settings.frostDate) })); }
    return lines.length ? { lines, diff } : null;
  }
  function monthsToRanges(ms) { const s = Array.from(new Set(ms)).sort((a, b) => a - b); const out = []; s.forEach((m) => { const l = out[out.length - 1]; if (l && l[1] + 1 === m) l[1] = m; else out.push([m, m]); }); return out; }

  // ------------------------------------------------------------------ weergave
  const dot = (lv) => `<span class="sdot ${lv}" aria-hidden="true"></span>`;
  const lvlLabel = (lv) => t('src.lvl.' + lv);
  const lvChip = (lv) => `<span class="slv ${lv}">${dot(lv)}${E(lvlLabel(lv))}</span>`;
  const NOTES = ['rowSquash', 'rowCabbage', 'cloves', 'chilli'];
  const entryHtml = (e) => {
    const s = S[e[0]]; if (!s) return ''; const lv = entryLevel(e); const v = vals(e[1]);
    return `<li class="sent ${lv}"><div class="sent-h">${lvChip(lv)}<a href="${E(s[3])}" target="_blank" rel="noopener noreferrer" class="sent-a">${E(s[0])}</a></div><div class="sent-o">${E(s[1])} · ${E(s[2])}</div>
      ${v.length ? `<div class="sent-v">${v.map((x) => `<span class="sv">${E(x)}</span>`).join('')}</div>` : ''}
      ${e[1].q ? `<div class="sent-n">${E(t('src.q'))}</div>` : ''}${s[5] ? `<div class="sent-n">${E(t('src.via', { site: s[5] }))}</div>` : ''}${e[1].note && NOTES.includes(e[1].note) ? `<div class="sent-n">${E(t('src.note.' + e[1].note))}</div>` : ''}</li>`;
  };
  const topicHtml = (id, key, topic, open) => {
    const arr = (C[key] && C[key][topic]) || []; const lv = topicLevel(key, topic); const app = appInfo(id, key, topic); const cf = conflicts(arr);
    return `<details class="stopic ${lv}" data-topic="${topic}" ${open ? 'open' : ''}><summary><span class="st-t">${E(t('src.t.' + topic))}</span>${lvChip(lv)}${ic('chevron-d', 16)}</summary>
      <div class="st-b">${arr.length ? '' : `<p class="muted">${E(t('src.none'))}</p>`}
      ${app ? `<div class="sapp"><b>${E(t('src.app'))}</b> ${app.lines.map((x) => `<span class="sv">${E(x)}</span>`).join('')}${app.diff.map((x) => `<div class="sdiff">${ic('alert', 14)} ${E(x)}</div>`).join('')}</div>` : ''}
      ${cf.length ? `<div class="sconf">${ic('info', 14)} ${E(t('src.conflict'))}</div>` : ''}
      ${arr.length ? `<ul class="slist">${arr.map(entryHtml).join('')}</ul>` : ''}</div></details>`;
  };
  const cropName = (id, key) => { const c = appCrop(id); if (c && c.name) return c.name[lang()] || c.name.en || c.name.nl || key; return key && C[key] ? t('src.crop.' + key) : String(key || id); };
  const legend = () => ['green', 'orange', 'red'].map((lv) => `<div class="slg ${lv}">${lvChip(lv)}<p>${E(t('src.lvl.' + lv + '.d'))}</p></div>`).join('');
  const disclaimer = () => `<p class="muted small">${E(t('src.disc', { date: dateLong(CHECKED) }))}</p>`;

  function open(idOrSpecies, topic) {
    const key = keyOf(idOrSpecies); const id = idOrSpecies; const name = cropName(id, key || id);
    let body;
    if (!key) body = `<div class="note mid">${ic('info', 18)}<p>${E(t('src.crop.none', { name }))}</p></div>${TOPICS.map((tp) => `<div class="stopic red static"><span class="st-t">${E(t('src.t.' + tp))}</span>${lvChip('red')}</div>`).join('')}<div class="btn-row"><button class="btn tonal sm" data-act="srcOpenAll">${E(t('src.overview'))}</button></div>`;
    else body = `<div class="srcw"><p class="muted">${E(t('src.intro', { name }))}</p>${TOPICS.map((tp) => topicHtml(id, key, tp, tp === topic)).join('')}<details class="slegend"><summary>${E(t('src.levels'))}</summary>${legend()}</details>${disclaimer()}</div>`;
    MV.ui.modal({ title: t('src.title') + ' · ' + name, cls: 'src-sheet', body, foot: `<button class="btn tonal" data-act="srcOpenAll">${E(t('src.overview'))}</button><button class="btn" data-act="closeModal">${E(t('common.close'))}</button>` });
    if (topic) { const d = document.querySelector(`#modal details[data-topic="${topic}"]`); if (d) setTimeout(() => d.scrollIntoView({ block: 'nearest' }), 30); }
  }
  function openAll() {
    const crops = (MV.store && MV.store.crops || []).filter((c) => c.enabled !== false); const seen = new Set(); const rows = [];
    crops.forEach((c) => { const k = keyOf(c.id); const id = c.id; rows.push({ id, key: k, name: cropName(id, k || id), emoji: c }); if (k) seen.add(k); });
    Object.keys(C).forEach((k) => { if (!seen.has(k)) rows.push({ id: k, key: k, name: cropName(k, k), only: true }); });
    const withSrc = rows.filter((r) => r.key).sort((a, b) => a.name.localeCompare(b.name, lang())); const without = rows.filter((r) => !r.key).sort((a, b) => a.name.localeCompare(b.name, lang()));
    const rowHtml = (r) => `<button type="button" class="srow" data-act="srcOpen" data-why="${E(r.id)}"><span class="srow-n">${MV.cropIcon && r.emoji && !r.only ? MV.cropIcon(r.emoji, 22) : ''}<b>${E(r.name)}</b></span><span class="sdots">${r.key ? TOPICS.map((tp) => `<span class="sdot ${topicLevel(r.key, tp)}" title="${E(t('src.t.' + tp))}"></span>`).join('') : TOPICS.map(() => '<span class="sdot red"></span>').join('')}</span></button>`;
    const used = {}; Object.keys(C).forEach((k) => TOPICS.forEach((tp) => (C[k][tp] || []).forEach((e) => { used[e[0]] = (used[e[0]] || 0) + 1; })));
    const srcs = Object.keys(S).filter((k) => used[k]).sort((a, b) => LV[S[b][4]] - LV[S[a][4]] || S[a][1].localeCompare(S[b][1]));
    const srcHtml = (lv) => srcs.filter((k) => S[k][4] === lv).map((k) => `<li><a href="${E(S[k][3])}" target="_blank" rel="noopener noreferrer">${E(S[k][0])}</a><div class="muted small">${E(S[k][1])} · ${E(S[k][2])}${S[k][5] ? ' · ' + E(t('src.via', { site: S[k][5] })) : ''}</div></li>`).join('');
    const body = `<div class="srcw"><p class="muted">${E(t('src.ovIntro'))}</p>${legend()}${disclaimer()}
      <h3 class="cl-h">${E(t('src.crops'))} (${withSrc.length})</h3><div class="sgrid">${withSrc.map(rowHtml).join('')}</div>
      ${without.length ? `<h3 class="cl-h">${E(t('src.noSrc'))} (${without.length})</h3><p class="muted small">${E(t('src.noSrcP'))}</p><div class="sgrid">${without.map(rowHtml).join('')}</div>` : ''}
      <h3 class="cl-h">${E(t('src.sources'))} (${srcs.length})</h3>${['green', 'orange'].map((lv) => `<details class="stopic ${lv}"><summary><span class="st-t">${E(lvlLabel(lv))}</span>${lvChip(lv)}${ic('chevron-d', 16)}</summary><ul class="ssrc">${srcHtml(lv)}</ul></details>`).join('')}</div>`;
    MV.ui.modal({ title: t('src.overview'), cls: 'src-sheet', body, foot: `<button class="btn" data-act="closeModal">${E(t('common.close'))}</button>` });
  }

  // ------------------------------------------------------------------ koppelen aan de app
  MV.sources = { open, openAll, data: C, sources: S, topics: TOPICS, checked: CHECKED, keyOf, topicLevel, entryLevel, conflicts, expand, vals };
  MV.act = MV.act || {};
  MV.act.srcOpen = (el) => open(el.dataset.why, el.dataset.topic); MV.act.srcOpenAll = () => openAll(); MV.act.srcWhy = MV.act.srcOpen;
  document.addEventListener('click', (e) => { const el = e.target.closest && e.target.closest('[data-why]'); if (!el || el.dataset.act) return; e.preventDefault(); open(el.dataset.why, el.dataset.topic); });

  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }
  MV.onRender(function () {
    // Profiel: knop onder de kaart "Versie & verversen"
    const ver = document.querySelector('#view [data-ext=ver]');
    if (ver && !document.querySelector('#view [data-ext=srcbtn]')) ver.insertAdjacentHTML('afterend', `<section class="sec" data-ext="srcbtn"><div class="group"><button class="row link-row" type="button" data-act="srcOpenAll"><span class="row-ic">${ic('book', 18)}</span><div class="row-main"><b>${E(t('src.overview'))}</b><small class="muted">${E(t('src.btnSub'))}</small></div>${ic('chevron-r', 16)}</button></div></section>`);
    // gewaspagina: knop "Waarom dit advies?"
    if ((document.body.dataset.route || '') === 'crop') {
      const m = /#\/crop\/([^/?#]+)/.exec(location.hash); const host = document.querySelector('#view .crop-page .hero-main');
      if (m && host && !host.querySelector('[data-ext=srcwhy]')) host.insertAdjacentHTML('beforeend', `<button type="button" class="btn tonal sm swhy" data-ext="srcwhy" data-why="${E(decodeURIComponent(m[1]))}">${ic('info', 14)}<span>${E(t('src.btn'))}</span></button>`);
    }
  });

  // ------------------------------------------------------------------ stijl
  const css = `.sdot{display:inline-block;width:10px;height:10px;border-radius:50%;flex:none;vertical-align:middle}.sdot.green{background:#4F9A5F}.sdot.orange{background:#E0A030}.sdot.red{background:#C0463C}
.slv{display:inline-flex;align-items:center;gap:6px;font-size:.74rem;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--surface2);color:var(--text);white-space:nowrap}
.slv.green{background:rgba(79,154,95,.16)}.slv.orange{background:rgba(224,160,48,.18)}.slv.red{background:rgba(192,70,60,.15)}
.srcw{display:flex;flex-direction:column;gap:10px}.slg{display:flex;flex-direction:column;gap:4px;padding:8px 0}.slg p{margin:0;font-size:.88rem;line-height:1.4}
.stopic{border-radius:var(--r-md);background:var(--surface2);overflow:hidden}.stopic>summary{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 14px;cursor:pointer;list-style:none}.stopic>summary::-webkit-details-marker{display:none}
.stopic .st-t{flex:1 1 90px;font-weight:700;min-width:0}.stopic>summary svg:last-child{color:var(--muted);transition:transform .2s}.stopic[open]>summary svg:last-child{transform:rotate(180deg)}
.stopic.static{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 14px}.st-b{padding:0 14px 12px}
.slist,.ssrc{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}.ssrc{padding:0 14px 12px}
.sent{padding:10px 12px;border-radius:12px;background:var(--surface);border-left:4px solid var(--line)}.sent.green{border-left-color:#4F9A5F}.sent.orange{border-left-color:#E0A030}
.sent-h{display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap}.sent-a{font-weight:650;overflow-wrap:anywhere;flex:1 1 180px;min-width:0}.sent-o{font-size:.78rem;color:var(--muted);margin:2px 0 6px;overflow-wrap:anywhere}
.sent-v,.sapp{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.sv{font-size:.8rem;background:var(--tint-soft);color:var(--text);padding:3px 9px;border-radius:999px}.sent-n{font-size:.76rem;color:var(--muted);margin-top:6px}
.sapp{background:var(--tint-soft);border-radius:12px;padding:8px 10px;margin:4px 0}.sapp b{font-size:.82rem}.sapp .sv{background:var(--surface)}.sdiff,.sconf{flex-basis:100%;font-size:.8rem;display:flex;gap:6px;align-items:flex-start;color:var(--warn)}.sconf{margin:6px 0;padding:6px 10px;border-radius:10px;background:var(--warn-soft)}
.slegend{border-top:1px solid var(--line);padding-top:6px}.slegend>summary{cursor:pointer;font-weight:650;padding:6px 0}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.srow{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:10px 12px;border-radius:var(--r-md);background:var(--surface2);border:0;color:var(--text);font:inherit;text-align:left;cursor:pointer;min-width:0}
.srow-n{display:flex;align-items:center;gap:6px;min-width:0;max-width:100%}.srow-n b{font-size:.88rem;overflow-wrap:anywhere}.sdots{display:flex;gap:4px}
.swhy{align-self:flex-start;margin-top:8px}.src-sheet .sheet-body{max-height:70dvh}`;
  const st = document.createElement('style'); st.id = 'mv-src-css'; st.textContent = css; document.head.appendChild(st);

  // ------------------------------------------------------------------ teksten
  const ROWS = [
    ['src.title', 'Waarom krijg ik dit advies?', 'Why am I getting this advice?', 'Warum bekomme ich diesen Rat?', 'Pourquoi ce conseil ?', '¿Por qué recibo este consejo?'],
    ['src.overview', 'Bronnen & betrouwbaarheid', 'Sources & reliability', 'Quellen & Zuverlässigkeit', 'Sources et fiabilité', 'Fuentes y fiabilidad'],
    ['src.btnSub', 'Waar de adviezen vandaan komen', 'Where the advice comes from', 'Woher die Ratschläge kommen', 'D’où viennent les conseils', 'De dónde vienen los consejos'],
    ['src.btn', 'Waarom dit advies?', 'Why this advice?', 'Warum dieser Rat?', 'Pourquoi ce conseil ?', '¿Por qué este consejo?'],
    ['src.intro', 'Zo komt het advies voor {name} tot stand, per onderdeel. Tik op een onderdeel voor de bronnen.', 'This is where the advice for {name} comes from, per topic. Tap a topic for the sources.', 'So entsteht der Rat für {name}, pro Bereich. Tippe auf einen Bereich für die Quellen.', 'Voici d’où vient le conseil pour {name}, par sujet. Touche un sujet pour voir les sources.', 'Así se llega al consejo para {name}, por tema. Toca un tema para ver las fuentes.'],
    ['src.ovIntro', 'Elk advies in de app (kiemen, zaaien, uitplanten, oogst, afstand, vorst) is gekoppeld aan zijn bron, met een niveau van betrouwbaarheid. Waar bronnen elkaar tegenspreken, staan ze naast elkaar.', 'Every advice in the app (germination, sowing, planting out, harvest, spacing, frost) is linked to its source, with a reliability level. Where sources contradict each other, they are shown side by side.', 'Jeder Rat in der App (Keimen, Säen, Auspflanzen, Ernte, Abstand, Frost) ist mit seiner Quelle und einer Zuverlässigkeitsstufe verknüpft. Widersprechen sich Quellen, stehen sie nebeneinander.', 'Chaque conseil de l’app (germination, semis, plantation, récolte, distance, gel) est lié à sa source, avec un niveau de fiabilité. Quand les sources se contredisent, elles sont côte à côte.', 'Cada consejo de la app (germinación, siembra, trasplante, cosecha, distancia, helada) está vinculado a su fuente, con un nivel de fiabilidad. Si las fuentes se contradicen, aparecen una al lado de otra.'],
    ['src.levels', 'Wat betekenen de niveaus?', 'What do the levels mean?', 'Was bedeuten die Stufen?', 'Que signifient les niveaux ?', '¿Qué significan los niveles?'],
    ['src.lvl.green', 'Gevalideerde bron', 'Validated source', 'Geprüfte Quelle', 'Source validée', 'Fuente validada'],
    ['src.lvl.orange', 'Praktijkbron', 'Practice source', 'Praxisquelle', 'Source pratique', 'Fuente práctica'],
    ['src.lvl.red', 'Vuistregel van de app', 'Rule of thumb of the app', 'Faustregel der App', 'Règle empirique de l’app', 'Regla general de la app'],
    ['src.lvl.green.d', 'Onafhankelijke instantie of universiteit met een openbare methode (KNMI, RHS, universitaire voorlichting).', 'Independent body or university with a public method (KNMI, RHS, university extension).', 'Unabhängige Stelle oder Universität mit öffentlicher Methode (KNMI, RHS, Universitätsberatung).', 'Organisme indépendant ou université avec une méthode publique (KNMI, RHS, vulgarisation universitaire).', 'Organismo independiente o universidad con método público (KNMI, RHS, extensión universitaria).'],
    ['src.lvl.orange.d', 'Kwekers, tuincentra, moestuingidsen en zaaikalenders. Bruikbaar, maar niet onafhankelijk gecontroleerd en onderling soms verschillend.', 'Growers, garden centres, vegetable-garden guides and sowing calendars. Useful, but not independently checked and sometimes different from each other.', 'Züchter, Gartencenter, Gemüsegarten-Ratgeber und Aussaatkalender. Brauchbar, aber nicht unabhängig geprüft und untereinander manchmal verschieden.', 'Producteurs, jardineries, guides de potager et calendriers de semis. Utiles, mais pas vérifiés de façon indépendante et parfois différents entre eux.', 'Productores, centros de jardinería, guías de huerto y calendarios de siembra. Útiles, pero sin verificación independiente y a veces distintos entre sí.'],
    ['src.lvl.red.d', 'Er is voor dit onderdeel nog geen bron vastgelegd: dit is een vuistregel of ontwerpkeuze van de app.', 'No source has been recorded for this topic yet: it is a rule of thumb or design choice of the app.', 'Für diesen Bereich ist noch keine Quelle festgehalten: Es ist eine Faustregel oder Entwurfsentscheidung der App.', 'Aucune source n’est encore enregistrée pour ce sujet : c’est une règle empirique ou un choix de conception de l’app.', 'Aún no hay fuente registrada para este tema: es una regla general o decisión de diseño de la app.'],
    ['src.disc', 'Gecontroleerd op {date}. De waarden zijn overgenomen uit de bronnen en niet door een vakexpert beoordeeld. Twijfel je, kijk dan ook op het zaadzakje.', 'Checked on {date}. The values were taken from the sources and not reviewed by a horticultural expert. If in doubt, also check the seed packet.', 'Geprüft am {date}. Die Werte stammen aus den Quellen und wurden nicht von einem Fachexperten beurteilt. Im Zweifel auch die Samentüte prüfen.', 'Vérifié le {date}. Les valeurs sont reprises des sources et n’ont pas été revues par un expert. En cas de doute, regarde aussi le sachet de graines.', 'Comprobado el {date}. Los valores proceden de las fuentes y no los ha revisado un experto. En caso de duda, mira también el sobre de semillas.'],
    ['src.crops', 'Gewassen met bronnen', 'Crops with sources', 'Gemüse mit Quellen', 'Légumes avec sources', 'Hortalizas con fuentes'],
    ['src.noSrc', 'Nog geen bron vastgelegd', 'No source recorded yet', 'Noch keine Quelle festgehalten', 'Pas encore de source', 'Aún sin fuente'],
    ['src.noSrcP', 'Voor deze gewassen is het advies een vuistregel van de app (rood).', 'For these crops the advice is a rule of thumb of the app (red).', 'Für diese Pflanzen ist der Rat eine Faustregel der App (rot).', 'Pour ces légumes, le conseil est une règle empirique de l’app (rouge).', 'Para estas hortalizas el consejo es una regla general de la app (rojo).'],
    ['src.sources', 'Alle bronnen', 'All sources', 'Alle Quellen', 'Toutes les sources', 'Todas las fuentes'],
    ['src.none', 'Nog geen bron vastgelegd (vuistregel van de app).', 'No source recorded yet (rule of thumb of the app).', 'Noch keine Quelle festgehalten (Faustregel der App).', 'Pas encore de source (règle empirique de l’app).', 'Aún sin fuente (regla general de la app).'],
    ['src.crop.none', 'Voor {name} is nog geen bron vastgelegd. Het advies is een vuistregel van de app.', 'No source has been recorded for {name} yet. The advice is a rule of thumb of the app.', 'Für {name} ist noch keine Quelle festgehalten. Der Rat ist eine Faustregel der App.', 'Aucune source n’est encore enregistrée pour {name}. Le conseil est une règle empirique de l’app.', 'Aún no hay fuente registrada para {name}. El consejo es una regla general de la app.'],
    ['src.conflict', 'De bronnen spreken elkaar tegen. Ze staan hieronder naast elkaar.', 'The sources contradict each other. They are shown side by side below.', 'Die Quellen widersprechen sich. Sie stehen unten nebeneinander.', 'Les sources se contredisent. Elles sont côte à côte ci-dessous.', 'Las fuentes se contradicen. Aparecen una al lado de otra más abajo.'],
    ['src.via', 'Overgenomen via {site}', 'Taken over via {site}', 'Übernommen über {site}', 'Repris via {site}', 'Tomado de {site}'],
    ['src.q', 'Ondersteunt dit alleen in algemene zin (geen cijfers).', 'Supports this only in general terms (no figures).', 'Stützt dies nur allgemein (keine Zahlen).', 'Ne soutient cela qu’en termes généraux (sans chiffres).', 'Lo respalda solo en términos generales (sin cifras).'],
    ['src.note.rowSquash', 'Tabelrij “Squash”; geldt als indicatie voor courgette.', 'Table row “Squash”; an indication for courgette.', 'Tabellenzeile „Squash“; gilt als Anhaltspunkt für Zucchini.', 'Ligne « Squash » du tableau ; indicative pour la courgette.', 'Fila «Squash» de la tabla; orientativa para el calabacín.'],
    ['src.note.rowCabbage', 'Tabelrij “kool” (dezelfde soort, Brassica oleracea).', 'Table row “cabbage” (same species, Brassica oleracea).', 'Tabellenzeile „Kohl“ (gleiche Art, Brassica oleracea).', 'Ligne « chou » du tableau (même espèce, Brassica oleracea).', 'Fila «col» de la tabla (misma especie, Brassica oleracea).'],
    ['src.note.cloves', 'Tabelwaarde voor knoflook; je plant teentjes, geen zaad.', 'Table value for garlic; you plant cloves, not seed.', 'Tabellenwert für Knoblauch; man pflanzt Zehen, keinen Samen.', 'Valeur du tableau pour l’ail ; on plante des gousses, pas des graines.', 'Valor de la tabla para el ajo; se plantan dientes, no semillas.'],
    ['src.note.chilli', 'Noemt chilipepers; paprika is dezelfde soort (Capsicum annuum).', 'Mentions chillies; sweet pepper is the same species (Capsicum annuum).', 'Nennt Chilis; Paprika ist dieselbe Art (Capsicum annuum).', 'Mentionne les piments ; le poivron est la même espèce (Capsicum annuum).', 'Menciona chiles; el pimiento es la misma especie (Capsicum annuum).'],
    ['src.app', 'De app gebruikt:', 'The app uses:', 'Die App verwendet:', 'L’app utilise :', 'La app usa:'],
    ['src.diff.days', 'Valt buiten de bronnen ({r} dagen).', 'Outside the sources ({r} days).', 'Außerhalb der Quellen ({r} Tage).', 'En dehors des sources ({r} jours).', 'Fuera de las fuentes ({r} días).'],
    ['src.diff.months', 'Niet in de bronnen: {m}.', 'Not in the sources: {m}.', 'Nicht in den Quellen: {m}.', 'Absent des sources : {m}.', 'No está en las fuentes: {m}.'],
    ['src.t.kiemen', 'Kiemen', 'Germination', 'Keimen', 'Germination', 'Germinación'], ['src.t.zaaien', 'Zaaien', 'Sowing', 'Säen', 'Semis', 'Siembra'], ['src.t.uitplanten', 'Uitplanten', 'Planting out', 'Auspflanzen', 'Plantation', 'Trasplante'],
    ['src.t.oogst', 'Oogst', 'Harvest', 'Ernte', 'Récolte', 'Cosecha'], ['src.t.afstand', 'Afstand', 'Spacing', 'Abstand', 'Distance', 'Distancia'], ['src.t.vorst', 'Vorst', 'Frost', 'Frost', 'Gel', 'Helada'],
    ['src.v.tmin', 'Minimum {n} °C', 'Minimum {n} °C', 'Minimum {n} °C', 'Minimum {n} °C', 'Mínimo {n} °C'], ['src.v.topt', 'Optimaal {r} °C', 'Optimum {r} °C', 'Optimal {r} °C', 'Optimal {r} °C', 'Óptimo {r} °C'], ['src.v.tmax', 'Maximum {n} °C', 'Maximum {n} °C', 'Maximum {n} °C', 'Maximum {n} °C', 'Máximo {n} °C'],
    ['src.v.tfast', 'Snelst bij {n} °C', 'Fastest at {n} °C', 'Am schnellsten bei {n} °C', 'Le plus rapide à {n} °C', 'Más rápido a {n} °C'], ['src.v.tabove', 'Vlot boven {n} °C', 'Quick above {n} °C', 'Zügig über {n} °C', 'Rapide au-dessus de {n} °C', 'Rápido por encima de {n} °C'],
    ['src.v.d', 'Kiemt in {r} dagen', 'Germinates in {r} days', 'Keimt in {r} Tagen', 'Germe en {r} jours', 'Germina en {r} días'], ['src.v.depth', 'Zaaidiepte {r} cm', 'Sowing depth {r} cm', 'Saattiefe {r} cm', 'Profondeur de semis {r} cm', 'Profundidad de siembra {r} cm'],
    ['src.v.sowIn', 'Binnen zaaien: {m}', 'Sow indoors: {m}', 'Drinnen säen: {m}', 'Semer à l’intérieur : {m}', 'Sembrar dentro: {m}'], ['src.v.sowOut', 'Buiten zaaien/poten: {m}', 'Sow/plant outside: {m}', 'Draußen säen/stecken: {m}', 'Semer/planter dehors : {m}', 'Sembrar/plantar fuera: {m}'],
    ['src.v.plant', 'Uitplanten/poten: {m}', 'Plant out: {m}', 'Auspflanzen: {m}', 'Planter : {m}', 'Trasplantar: {m}'],
    ['src.v.rule.ijsheiligen', 'Buiten na de IJsheiligen (half mei)', 'Outside after the Ice Saints (mid-May)', 'Draußen nach den Eisheiligen (Mitte Mai)', 'Dehors après les Saints de glace (mi-mai)', 'Fuera después de los Santos de Hielo (mediados de mayo)'],
    ['src.v.rule.nachtvorst', 'Buiten na de laatste nachtvorst', 'Outside after the last night frost', 'Draußen nach dem letzten Nachtfrost', 'Dehors après le dernier gel nocturne', 'Fuera después de la última helada nocturna'],
    ['src.v.nightMin', 'Nacht ≥ {r} °C', 'Night ≥ {r} °C', 'Nacht ≥ {r} °C', 'Nuit ≥ {r} °C', 'Noche ≥ {r} °C'], ['src.v.soilMin', 'Bodem ≥ {r} °C', 'Soil ≥ {r} °C', 'Boden ≥ {r} °C', 'Sol ≥ {r} °C', 'Suelo ≥ {r} °C'],
    ['src.v.harvest', 'Oogst: {m}', 'Harvest: {m}', 'Ernte: {m}', 'Récolte : {m}', 'Cosecha: {m}'], ['src.v.weeks', 'Tot oogst: {r} weken', 'To harvest: {r} weeks', 'Bis zur Ernte: {r} Wochen', 'Jusqu’à la récolte : {r} semaines', 'Hasta la cosecha: {r} semanas'],
    ['src.v.days', 'Tot oogst: {r} dagen', 'To harvest: {r} days', 'Bis zur Ernte: {r} Tage', 'Jusqu’à la récolte : {r} jours', 'Hasta la cosecha: {r} días'], ['src.v.mgrow', 'Groeiperiode {r} maanden', 'Growing period {r} months', 'Wachstumszeit {r} Monate', 'Période de croissance {r} mois', 'Periodo de crecimiento {r} meses'],
    ['src.v.gap', 'Plantafstand {r} cm', 'Plant spacing {r} cm', 'Pflanzabstand {r} cm', 'Distance entre plants {r} cm', 'Distancia entre plantas {r} cm'], ['src.v.row', 'Rijafstand {r} cm', 'Row spacing {r} cm', 'Reihenabstand {r} cm', 'Écart entre rangs {r} cm', 'Distancia entre filas {r} cm'],
    ['src.v.tender', 'Vorstgevoelig', 'Frost-tender', 'Frostempfindlich', 'Sensible au gel', 'Sensible a las heladas'], ['src.v.hardyYes', 'Niet vorstgevoelig', 'Not frost-tender', 'Nicht frostempfindlich', 'Pas sensible au gel', 'No sensible a las heladas'],
    ['src.v.hardy', 'Winterhard tot ca. {n} °C (winterrassen)', 'Hardy to about {n} °C (winter varieties)', 'Winterhart bis ca. {n} °C (Wintersorten)', 'Rustique jusqu’à environ {n} °C (variétés d’hiver)', 'Resistente hasta unos {n} °C (variedades de invierno)'],
    ['src.v.cold', 'Heeft {r} maanden kou nodig (0–10 °C)', 'Needs {r} months of cold (0–10 °C)', 'Braucht {r} Monate Kälte (0–10 °C)', 'Besoin de {r} mois de froid (0–10 °C)', 'Necesita {r} meses de frío (0–10 °C)'],
    ['src.v.frostPct', '{n}% van de jaren geen vorst na 14 mei (De Bilt, sinds {y})', 'No frost after 14 May in {n}% of years (De Bilt, since {y})', 'In {n}% der Jahre kein Frost nach dem 14. Mai (De Bilt, seit {y})', 'Pas de gel après le 14 mai dans {n}% des années (De Bilt, depuis {y})', 'Sin heladas tras el 14 de mayo en el {n}% de los años (De Bilt, desde {y})'],
    ['src.v.endWinter', 'Winterse periode eindigde gemiddeld op {d} ({p})', 'The wintry period ended on average on {d} ({p})', 'Die winterliche Periode endete im Mittel am {d} ({p})', 'La période hivernale se terminait en moyenne le {d} ({p})', 'El periodo invernal terminaba de media el {d} ({p})'],
    ['src.v.lastGround', 'Gemiddeld laatste nachtvorst (10 cm): {d} ({p})', 'Average last ground frost (10 cm): {d} ({p})', 'Durchschnittlich letzter Bodenfrost (10 cm): {d} ({p})', 'Dernier gel au sol moyen (10 cm) : {d} ({p})', 'Última helada media a ras de suelo (10 cm): {d} ({p})'],
    ['src.v.appFrost', 'Laatste vorstdatum in de app: {d}', 'Last-frost date in the app: {d}', 'Letztes Frostdatum in der App: {d}', 'Date du dernier gel dans l’app : {d}', 'Fecha de última helada en la app: {d}'],
    ['src.crop.tomaat', 'Tomaat', 'Tomato', 'Tomate', 'Tomate', 'Tomate'],
    ['src.crop.paprika', 'Paprika', 'Pepper', 'Paprika', 'Poivron', 'Pimiento'],
    ['src.crop.aubergine', 'Aubergine', 'Aubergine', 'Aubergine', 'Aubergine', 'Berenjena'],
    ['src.crop.courgette', 'Courgette', 'Courgette', 'Zucchini', 'Courgette', 'Calabacín'],
    ['src.crop.pompoen', 'Pompoen', 'Pumpkin', 'Kürbis', 'Citrouille', 'Calabaza'],
    ['src.crop.komkommer', 'Komkommer', 'Cucumber', 'Gurke', 'Concombre', 'Pepino'],
    ['src.crop.sla', 'Sla', 'Lettuce', 'Salat', 'Laitue', 'Lechuga'],
    ['src.crop.spinazie', 'Spinazie', 'Spinach', 'Spinat', 'Épinard', 'Espinaca'],
    ['src.crop.radijs', 'Radijs', 'Radish', 'Radieschen', 'Radis', 'Rábano'],
    ['src.crop.wortel', 'Wortel', 'Carrot', 'Möhre', 'Carotte', 'Zanahoria'],
    ['src.crop.biet', 'Rode biet', 'Beetroot', 'Rote Bete', 'Betterave', 'Remolacha'],
    ['src.crop.snijbiet', 'Snijbiet', 'Swiss chard', 'Mangold', 'Blette', 'Acelga'],
    ['src.crop.erwt', 'Erwt', 'Pea', 'Erbse', 'Pois', 'Guisante'],
    ['src.crop.sperzieboon', 'Sperzieboon', 'French bean', 'Grüne Bohne', 'Haricot vert', 'Judía verde'],
    ['src.crop.prei', 'Prei', 'Leek', 'Lauch', 'Poireau', 'Puerro'],
    ['src.crop.boerenkool', 'Boerenkool', 'Kale', 'Grünkohl', 'Chou frisé', 'Col rizada'],
    ['src.crop.broccoli', 'Broccoli', 'Broccoli', 'Brokkoli', 'Brocoli', 'Brócoli'],
    ['src.crop.knoflook', 'Knoflook', 'Garlic', 'Knoblauch', 'Ail', 'Ajo'],
    ['src.crop.ui', 'Ui', 'Onion', 'Zwiebel', 'Oignon', 'Cebolla']
  ];
  const nl = {}, en = {}; ROWS.forEach((r) => { nl[r[0]] = r[1]; en[r[0]] = r[2]; }); MV.i18n.extend(nl, en);
  if (typeof MV.i18n.addRows === 'function') MV.i18n.addRows(ROWS.map((r) => [r[0], r[3], r[4], r[5]]));
  else ROWS.forEach((r) => { ['de', 'fr', 'es'].forEach((l, i) => { (MV.i18n.DEF[l] = MV.i18n.DEF[l] || {})[r[0]] = r[i + 3]; }); });
})();
