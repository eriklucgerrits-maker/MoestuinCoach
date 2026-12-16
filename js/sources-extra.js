/* sources-extra.js - versie 2.8: bronnen voor de nieuwe gewassen (knolselderij, paksoi, pastinaak, zaaiui, zachtfruit) en de zeven De Bolster-rassen.
   Voegt alleen gegevens toe aan MV.sources.data / MV.sources.sources (uit js/sources.js, versie 2.7.1). Zonder dat bestand doet dit niets.
   Gecontroleerd op 16 december 2026. De waarden zijn overgenomen uit de genoemde pagina's; niet door een vakexpert beoordeeld.
   Wat ik niet kon lezen of vinden staat er NIET in (dan toont de app “nog geen bron vastgelegd”). Dat geldt onder meer voor de kiemtemperatuur van knolselderij, paksoi en pastinaak. */
(function () {
  const SRC = MV.sources; if (!SRC || !SRC.data || !SRC.sources) return;
  const S = SRC.sources, C = SRC.data;
  // [naam, organisatie, soort, url, niveau, via]
  const add = {
    // ---- zaadleverancier De Bolster (praktijkbron); De Bolster is zelf de leverancier van deze rassen
    bol_dark: ['Boerenkool ‘Darkibor F1’', 'De Bolster biologische zaden', 'zaadleverancier', 'https://www.bolster.nl/boerenkool-darkibor-f1-brassica-oleracea/p10766', 'orange'],
    bol_neg: ['Zomerwortel ‘Negovia F1’', 'De Bolster biologische zaden', 'zaadleverancier', 'https://www.bolster.nl/zomerwortel-negovia-f1-daucus-carota/p9163', 'orange'],
    bol_yara: ['Knolselderij ‘Yara F1’', 'De Bolster biologische zaden', 'zaadleverancier', 'https://www.bolster.nl/knolselderij-yara-f1-apium-graveolens/p15250', 'orange'],
    bol_celeriac: ['Knolselderij (zaden en teelt)', 'De Bolster biologische zaden', 'zaadleverancier', 'https://www.bolster.nl/knolselderij/c536', 'orange'],
    bol_bopak: ['Paksoi ‘Bopak F1’', 'De Bolster biologische zaden', 'zaadleverancier', 'https://www.bolster.nl/paksoi-bopak-f1-brassica-rapa/p14713', 'orange'],
    bol_red: ['Ui ‘Red Baron’', 'De Bolster biologische zaden', 'zaadleverancier', 'https://www.bolster.nl/ui-red-baron-allium-cepa/p8481', 'orange'],
    bol_rijn: ['Ui ‘Rijnsburger 4’', 'De Bolster biologische zaden', 'zaadleverancier', 'https://www.bolster.nl/ui-rijnsburger-4-allium-cepa/p94', 'orange'],
    bol_tender: ['Pastinaak ‘Tender and True’', 'De Bolster biologische zaden', 'zaadleverancier', 'https://www.bolster.nl/pastinaak-tender-and-true-pastinaca-sativa/p57', 'orange'],
    // webwinkels die De Bolster-gegevens overnemen (alleen gebruikt waar De Bolster zelf geen maanden noemt)
    pl_tender: ['Pastinaak Tender and True BIO zaden', 'Plukkers', 'webwinkel', 'https://plukkers.com/products/pastinaak-tender-and-true-bio-zaden', 'orange', 'De Bolster (herverkoper)'],
    tg_tender: ['Pastinaak Tender and True BIO De Bolster (1630)', 'TessGruun', 'webwinkel', 'https://tessgruun.eu/wortel-knolgewassen/pastinaak-tender-and-true-bio', 'orange', 'De Bolster (herverkoper)'],
    pl_red: ['Ui Red Baron BIO zaden', 'Plukkers', 'webwinkel', 'https://plukkers.com/products/ui-red-baron-bio-zaden', 'orange', 'De Bolster (herverkoper)'],
    pl_rijn: ['Ui Rijnsburger 4 BIO zaden', 'Plukkers', 'webwinkel', 'https://plukkers.com/products/ui-rijnsburger-4-bio-zaden', 'orange', 'De Bolster (herverkoper)'],
    // ---- zachtfruit: gevalideerd
    rhs_rasp: ['How to grow raspberries – RHS Guide', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/fruit/raspberries/grow-your-own', 'green'],
    rhs_bcur: ['How to grow blackcurrants – RHS Guide', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/fruit/blackcurrants/grow-your-own', 'green'],
    rhs_rcur: ['How to grow redcurrants – RHS Guide', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/fruit/redcurrants/grow-your-own', 'green'],
    rhs_cur: ['How to choose and grow currants – RHS Gardening', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/advice/grow-your-own/features/choosing-and-growing-currants', 'green'],
    rhs_goose: ['How to grow gooseberries – RHS Guide', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/fruit/gooseberries/grow-your-own', 'green'],
    rhs_blue: ['How to grow blueberries – RHS Guide', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/fruit/blueberries/grow-your-own', 'green'],
    rhs_blue2: ['Blueberry facts and growing tips – RHS Gardening', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/advice/grow-your-own/features/fascinating-facts-blueberries', 'green'],
    rhs_black: ['How to grow blackberries and hybrid berries – RHS Guide', 'Royal Horticultural Society (RHS)', 'tuinbouwvereniging', 'https://www.rhs.org.uk/fruit/blackberries-and-hybrid-berries/grow-your-own', 'green'],
    go_rcur: ['Redcurrant and whitecurrant – growing guide', 'Garden Organic', 'tuinbouwvereniging', 'https://www.gardenorganic.org.uk/expert-advice/how-to-grow/growing-guides/fruit-guides/how-to-grow-redcurrants_whitecurrants', 'green'],
    vc_cal: ['Wat zijn seizoensgroente en seizoensfruit? (seizoenskalender)', 'Voedingscentrum', 'seizoenskalender (verkoopseizoen Nederlandse teelt, indicatie)', 'https://www.voedingscentrum.nl/nl/service/vraag-en-antwoord/gezonde-voeding-en-voedingsstoffen/wat-zijn-seizoensgroenten-en-seizoensfruit.aspx', 'green'],
    // ---- zachtfruit: praktijkbronnen
    dz_cal: ['Fruit van het seizoen per maand', 'Duurzamereten.nl', 'seizoenskalender (tabel volgt het Voedingscentrum)', 'https://www.duurzamereten.nl/duurzaam/fruit-van-het-seizoen/', 'orange', 'Voedingscentrum'],
    gw_rasp: ['How to grow raspberries', 'BBC Gardeners’ World Magazine', 'tijdschrift', 'https://www.gardenersworld.com/how-to/grow-plants/how-to-grow-raspberries/', 'orange'],
    gw_bcur: ['How to grow blackcurrants', 'BBC Gardeners’ World Magazine', 'tijdschrift', 'https://www.gardenersworld.com/how-to/grow-plants/how-to-grow-blackcurrants/', 'orange'],
    gw_goose: ['How to grow gooseberries', 'BBC Gardeners’ World Magazine', 'tijdschrift', 'https://www.gardenersworld.com/how-to/grow-plants/how-to-grow-gooseberries/', 'orange'],
    gw_black: ['How to grow blackberries', 'BBC Gardeners’ World Magazine', 'tijdschrift', 'https://www.gardenersworld.com/how-to/grow-plants/how-to-grow-blackberries/', 'orange'],
    gg_rasp: ['How to Grow Raspberries (Growing Guide)', 'growing.guide', 'tuinsite', 'https://www.growing.guide/guides/berries/raspberries', 'orange', 'RHS (genoemd door growing.guide)'],
    ashr_rasp: ['How to Grow Raspberry Bushes', 'Ashridge Trees', 'kwekerij', 'https://www.ashridgetrees.co.uk/blogs/fruit/how-grow-raspberry-bushes/', 'orange'],
    ashr_rcur: ['Growing Redcurrants & Whitecurrants', 'Ashridge Trees', 'kwekerij', 'https://www.ashridgetrees.co.uk/blogs/fruit/growing-redcurrants-whitecurrants-soil-pots/', 'orange'],
    bb_bcur: ['How to Plant Blackcurrant Bushes', 'British Berries', 'tuinsite', 'https://britishberries.co.uk/blog/how-to-plant-blackcurrant-bushes/', 'orange'],
    drf_rcur: ['How to grow redcurrants and whitecurrants', 'Dr Forest', 'tuinsite', 'https://www.drforest.co.uk/pages/how-to-grow-redcurrants-and-whitecurrants', 'orange'],
    gb_goose: ['How to Grow Gooseberries: Complete Reference Guide', 'Grow Blueprint', 'tuinsite', 'https://growblueprint.org/plant-guides/gooseberry/', 'orange'],
    gb_blue: ['How to Grow Blueberries: Complete Reference Guide', 'Grow Blueprint', 'tuinsite', 'https://growblueprint.org/plant-guides/blueberry/', 'orange']
  };
  Object.keys(add).forEach((k) => { if (!S[k]) S[k] = add[k]; });

  // ---- gegevens per gewas. Maanden: [a,b] of [[a,b],[c,d]]. q:1 = ondersteunt alleen in algemene zin.
  const U = (k) => (C.ui && C.ui[k]) || [];
  const NEW = {
    knolselderij: {
      kiemen: [['bol_celeriac', { topt: [20] }], ['bol_yara', { q: 1 }]],
      zaaien: [['bol_celeriac', { sowIn: [3, 3] }], ['bol_yara', { q: 1 }]],
      uitplanten: [['bol_yara', { plant: [5, 6] }], ['bol_celeriac', { plant: [5, 5] }]],
      oogst: [['bol_yara', { harvest: [8, 10], days: [217], plantRule: 'naPlanten140' }]],
      afstand: [['bol_yara', { gap: [40], row: [50] }], ['bol_celeriac', { gap: [40], row: [50] }]]
    },
    paksoi: {
      zaaien: [['bol_bopak', { sowIn: [4, 8], depth: [1, 2] }]],
      uitplanten: [['bol_bopak', { plant: [5, 8], plantRule: 'mei10' }]],
      oogst: [['bol_bopak', { harvest: [6, 10] }]],
      afstand: [['bol_bopak', { gap: [25], row: [30] }]]
    },
    pastinaak: {
      zaaien: [['bol_tender', { sowOut: [4, 5], depth: [1] }], ['pl_tender', { sowOut: [4, 5] }]],
      oogst: [['pl_tender', { harvest: [9, 11] }], ['tg_tender', { harvest: [9, 11] }]],
      afstand: [['bol_tender', { gap: [10, 15], row: [35] }]],
      vorst: [['bol_tender', { tender: 0 }]]
    },
    'ui-zaad': {
      kiemen: U('kiemen'),
      zaaien: [['bol_red', { sowOut: [3, 4], depth: [0.5] }], ['bol_rijn', { sowOut: [3, 4] }]],
      oogst: [['bol_red', { harvest: [8, 9] }], ['pl_red', { harvest: [9, 10] }], ['bol_rijn', { harvest: [9, 9] }], ['pl_rijn', { harvest: [9, 10] }]],
      afstand: [['bol_red', { gap: [5, 10], row: [25, 30] }], ['bol_rijn', { gap: [5, 10], row: [25, 30] }]]
    },
    framboos: {
      kiemen: [['rhs_rasp', { plantRule: 'alsPlant', q: 1 }]], zaaien: [['rhs_rasp', { plantRule: 'alsPlant', q: 1 }]],
      uitplanten: [['gg_rasp', { plant: [[11, 12], [1, 3]] }]],
      oogst: [['dz_cal', { harvest: [6, 10] }], ['gw_rasp', { harvest: [6, 10] }], ['gg_rasp', { harvest: [6, 10] }], ['rhs_rasp', { plantRule: 'framboosTweeSoorten', q: 1 }]],
      afstand: [['gw_rasp', { gap: [45], row: [180] }], ['ashr_rasp', { gap: [60, 75] }]],
      vorst: [['rhs_rasp', { tender: 0 }]]
    },
    braam: {
      kiemen: [['gw_black', { plantRule: 'alsPlant', q: 1 }]], zaaien: [['gw_black', { plantRule: 'alsPlant', q: 1 }]],
      uitplanten: [['gw_black', { plant: [[10, 12], [1, 3]] }]],
      oogst: [['dz_cal', { harvest: [7, 10] }], ['gw_black', { harvest: [7, 9] }], ['rhs_black', { q: 1 }]],
      afstand: [['gw_black', { gap: [150], row: [200] }]]
    },
    'rode-bes': {
      kiemen: [['rhs_rcur', { plantRule: 'alsPlant', q: 1 }]], zaaien: [['rhs_rcur', { plantRule: 'alsPlant', q: 1 }]],
      uitplanten: [['go_rcur', { plant: [[10, 12], [1, 2]] }], ['ashr_rcur', { plant: [[11, 12], [1, 3]] }], ['drf_rcur', { plant: [[11, 12], [1, 3]] }], ['rhs_rcur', { q: 1 }]],
      oogst: [['dz_cal', { harvest: [6, 7] }], ['go_rcur', { harvest: [7, 9] }], ['drf_rcur', { harvest: [7, 8] }]],
      afstand: [['go_rcur', { gap: [100, 150] }], ['rhs_cur', { gap: [150, 180] }], ['ashr_rcur', { gap: [150], row: [150] }], ['drf_rcur', { gap: [150] }]],
      vorst: [['drf_rcur', { tender: 0 }]]
    },
    'zwarte-bes': {
      kiemen: [['rhs_bcur', { plantRule: 'alsPlant', q: 1 }]], zaaien: [['rhs_bcur', { plantRule: 'alsPlant', q: 1 }]],
      uitplanten: [['gw_bcur', { plant: [[10, 12], [1, 3]] }], ['bb_bcur', { plant: [[11, 12], [1, 3]] }], ['rhs_bcur', { q: 1 }]],
      oogst: [['dz_cal', { harvest: [6, 8] }], ['gw_bcur', { harvest: [7, 8] }], ['rhs_bcur', { q: 1 }]],
      afstand: [['gw_bcur', { gap: [150], row: [180] }], ['bb_bcur', { gap: [150] }], ['rhs_cur', { gap: [150, 180] }]],
      vorst: [['rhs_bcur', { plantRule: 'bloeivorst', q: 1 }]]
    },
    kruisbes: {
      kiemen: [['gw_goose', { plantRule: 'alsPlant', q: 1 }]], zaaien: [['gw_goose', { plantRule: 'alsPlant', q: 1 }]],
      uitplanten: [['gw_goose', { q: 1 }]],
      oogst: [['gw_goose', { harvest: [7, 8] }], ['rhs_goose', { harvest: [6, 8] }]],
      afstand: [['gw_goose', { gap: [150], row: [150] }], ['gb_goose', { gap: [120, 150] }]],
      vorst: [['rhs_goose', { tender: 0 }]]
    },
    'blauwe-bes': {
      kiemen: [['rhs_blue', { plantRule: 'alsPlant', q: 1 }]], zaaien: [['rhs_blue', { plantRule: 'alsPlant', q: 1 }]],
      uitplanten: [['rhs_blue2', { plant: [[10, 12], [1, 2]] }], ['rhs_blue', { plantRule: 'ph45' }]],
      oogst: [['dz_cal', { harvest: [6, 9] }], ['rhs_blue2', { harvest: [7, 9] }], ['gb_blue', { harvest: [7, 9] }]],
      afstand: [['gb_blue', { gap: [120, 150] }]],
      vorst: [['gb_blue', { plantRule: 'bloeivorst', q: 1 }]]
    }
  };
  ['framboos', 'braam', 'rode-bes', 'zwarte-bes', 'blauwe-bes'].forEach((k) => { NEW[k].oogst.push(['vc_cal', { q: 1 }]); });
  Object.keys(NEW).forEach((k) => { if (!C[k]) C[k] = NEW[k]; });
  // De Bolster-rassen van gewassen die al in de app staan (boerenkool, wortel) zijn ook een bron voor dat gewas
  const ensure = (k, t) => { C[k] = C[k] || {}; C[k][t] = C[k][t] || []; return C[k][t]; };
  const has = (arr, src) => arr.some((e) => e[0] === src);
  if (!has(ensure('boerenkool', 'zaaien'), 'bol_dark')) { ensure('boerenkool', 'zaaien').push(['bol_dark', { sowIn: [4, 5] }]); ensure('boerenkool', 'uitplanten').push(['bol_dark', { plant: [5, 7] }]); ensure('boerenkool', 'oogst').push(['bol_dark', { harvest: [8, 11] }]); ensure('boerenkool', 'afstand').push(['bol_dark', { gap: [60, 65], row: [75] }]); }
  if (!has(ensure('wortel', 'zaaien'), 'bol_neg')) { ensure('wortel', 'zaaien').push(['bol_neg', { sowOut: [4, 6], depth: [1] }]); ensure('wortel', 'oogst').push(['bol_neg', { harvest: [9, 12] }]); ensure('wortel', 'afstand').push(['bol_neg', { gap: [2, 3], row: [15, 20] }]); }

  // ---- rassen: welke bron hoort bij welk ras (voor een rij "Herkomst" in de rasinformatie)
  SRC.varietySources = { 'darkibor-f1': 'bol_dark', 'negovia-f1': 'bol_neg', 'yara-f1': 'bol_yara', 'bopak-f1': 'bol_bopak', 'red-baron': 'bol_red', 'rijnsburger-4': 'bol_rijn', 'tender-and-true': 'bol_tender' };
  SRC.extraChecked = '2026-12-16';
})();
