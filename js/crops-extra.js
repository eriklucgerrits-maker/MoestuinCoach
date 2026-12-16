/* crops-extra.js - versie 2.8: nieuwe gewassen (hoofdnaam) + rassen (optioneel) + eigen gewassen van gebruikers.
   - Gewassen worden bij het laden aan MV.store.crops toegevoegd (als ze niet al in de database staan). Een verwant gewas uit je eigen gegevens dient als sjabloon voor
     velden die ik niet ken (bijv. grondsoort); tekstvelden van dat sjabloon worden weggelaten zodat er geen verkeerde tips staan.
   - Rassen (De Bolster) zijn optioneel en staan per plant in je accountvoorkeuren (prefs.plantVar). De planning blijft op de hoofdsoort gebaseerd.
   - Gecontroleerd op 16 december 2026 (zie js/sources-extra.js voor de bronnen). */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = (n, s) => (MV.icon ? MV.icon(n, s) : ''); const st = () => MV.store; const P = () => MV.prefs;
  const lang = () => (MV.i18n && MV.i18n.lang) || 'nl'; const CHECKED = '2026-12-16';
  const X = MV.extra = { CHECKED };

  // ------------------------------------------------------------------ gewassen  (names: nl, en, de, fr, es)
  const DEFS = [
    { id: 'knolselderij', species: 'knolselderij', group: 'wortelgewas', emoji: '🥔', donor: ['wortel', 'biet'], names: ['Knolselderij', 'Celeriac', 'Knollensellerie', 'Céleri-rave', 'Apio nabo'],
      sow_indoor: [3, 4], sow_outdoor: [], transplant: [5, 6], harvest: [8, 9, 10], germ_days: 21, prick_days: 30, transplant_days: 77, harvest_days: 217, gap: 40, row: 50,
      intro: { nl: 'Knolselderij heeft een lange groeitijd: voorzaaien in maart, uitplanten vanaf half mei en oogsten van eind augustus tot begin oktober.', en: 'Celeriac needs a long season: pre-sow in March, plant out from mid-May and harvest from late August to early October.' },
      tip: { nl: 'Kiemt erg traag: voorzaaien op een warme plek (± 20 °C), het zaad niet afdekken en de potgrond vochtig houden. Na ongeveer een maand verspenen in potjes. Uitplanten vanaf half mei op 50×40 cm; hij heeft veel water en stikstof nodig.', en: 'Very slow to germinate: pre-sow somewhere warm (about 20 °C), do not cover the seed and keep the compost moist. Prick out into pots after about a month. Plant out from mid-May at 50×40 cm; it needs plenty of water and nitrogen.' },
      harvest_tip: { nl: 'Oogst eind augustus tot begin oktober (ca. 140 dagen na uitplanten). Na een paar dagen net boven het vriespunt wordt de knol zoeter; koel en vochtig bewaren.', en: 'Harvest from late August to early October (about 140 days after planting out). After a few days just above freezing the root gets sweeter; store cool and moist.' }, varieties: ['yara-f1'] },
    { id: 'paksoi', species: 'paksoi', group: 'koolgewas', emoji: '🥬', donor: ['broccoli', 'boerenkool'], names: ['Paksoi', 'Pak choi', 'Pak Choi', 'Pak-choï', 'Pak choi'],
      sow_indoor: [4, 5, 6, 7, 8], sow_outdoor: [], transplant: [5, 6, 7, 8], harvest: [6, 7, 8, 9, 10], germ_days: 7, prick_days: 14, transplant_days: 28, harvest_days: 70, gap: 25, row: 30,
      intro: { nl: 'Snelle bladkool met knapperige stelen; voorzaaien van april tot augustus, uitplanten vanaf 10 mei.', en: 'A fast leaf cabbage with crunchy stems; pre-sow from April to August, plant out from 10 May.' },
      tip: { nl: 'Niet te vroeg in het voorjaar zaaien: warm opkweken en vanwege schietgevoeligheid niet vóór 10 mei uitplanten (onder vlies of klimaatdoek iets eerder). Zaaidiepte 1–2 cm. Rechtstreeks zaaien (juni–augustus) is bedoeld voor babyleaf.', en: 'Do not sow too early in spring: grow on warm and, because it bolts easily, do not plant out before 10 May (a little earlier under fleece or climate cloth). Sowing depth 1–2 cm. Direct sowing (June–August) is meant for baby leaf.' },
      harvest_tip: { nl: 'Oogst van juni tot oktober; tijdig oogsten komt de smaak ten goede.', en: 'Harvest from June to October; harvesting on time improves the flavour.' }, varieties: ['bopak-f1'] },
    { id: 'pastinaak', species: 'pastinaak', group: 'wortelgewas', emoji: '🥕', donor: ['wortel', 'biet'], names: ['Pastinaak', 'Parsnip', 'Pastinake', 'Panais', 'Chirivía'],
      sow_indoor: [], sow_outdoor: [4, 5], transplant: [], harvest: [9, 10, 11, 12, 1, 2], germ_days: 21, harvest_days: 180, gap: 12, row: 35,
      intro: { nl: 'Wortelgroente die vrij veel vorst verdraagt en weinig bemesting vraagt; de knollen lijken op peen maar zijn wit.', en: 'A root vegetable that tolerates quite a lot of frost and needs little feeding; the roots look like carrots but are white.' },
      tip: { nl: 'Ter plaatse zaaien vanaf april tot half mei, 1 cm diep. Rijafstand 35 cm; dun de planten in de rij uit op 10 à 15 cm. Let op bij zonnig weer: aanraking met de plant kan brandwonden veroorzaken.', en: 'Sow in place from April to mid-May, 1 cm deep. Row spacing 35 cm; thin the plants in the row to 10–15 cm. Take care in sunny weather: touching the plant can cause burns.' },
      harvest_tip: { nl: 'Oogst vanaf september; de Nederlandse seizoenskalender noemt pastinaak ook in de wintermaanden.', en: 'Harvest from September; the Dutch season calendar also lists parsnip in the winter months.' }, varieties: ['tender-and-true'] },
    { id: 'ui-zaad', species: 'ui', group: 'bolgewas', emoji: '🧅', donor: ['plantui', 'prei', 'knoflook'], names: ['Ui (zaaiui)', 'Onion (from seed)', 'Zwiebel (Saatzwiebel)', 'Oignon (semis)', 'Cebolla (de semilla)'],
      sow_indoor: [], sow_outdoor: [3, 4], transplant: [], harvest: [8, 9, 10], germ_days: 10, harvest_days: 160, gap: 10, row: 30,
      intro: { nl: 'Zaaiuien hebben veel tijd nodig om te groeien en goed af te rijpen: zaai vroeg, van maart tot uiterlijk half april.', en: 'Onions from seed need plenty of time to grow and ripen: sow early, from March to mid-April at the latest.' },
      tip: { nl: 'Zaai ondiep (± 5 mm) op een rijafstand van 25 cm en dun uit op 5–10 cm in de rij. Uien groeien het best op relatief zware, kleiige grond. Sterk geurende planten als kamille, bonenkruid en wortel in de buurt kunnen de uienvlieg verstoren.', en: 'Sow shallow (about 5 mm) in rows 25 cm apart and thin to 5–10 cm in the row. Onions grow best on relatively heavy, clay soil. Strong-smelling plants such as chamomile, savory and carrot nearby can disturb onion fly.' },
      harvest_tip: { nl: 'In augustus–september strijkt het loof en sterft het af: trek de uien dan met loof en al uit de grond en laat ze drogen op een luchtige plek, niet in de volle zon. Koel en droog bewaren.', en: 'In August–September the foliage flops over and dies back: then pull the onions with the foliage and let them dry in an airy place, not in full sun. Store cool and dry.' }, varieties: ['red-baron', 'rijnsburger-4'] },
    { id: 'framboos', species: 'framboos', group: 'fruit', emoji: '🍓', donor: ['aardbei'], names: ['Framboos', 'Raspberry', 'Himbeere', 'Framboise', 'Frambuesa'], perennial: true,
      sow_indoor: [], sow_outdoor: [], transplant: [11, 12, 1, 2, 3], harvest: [6, 7, 8, 9, 10], harvest_days: 540, gap: 45, row: 180,
      intro: { nl: 'Frambozen zijn zelfbestuivend: één plant geeft al vrucht. Zomerframbozen dragen vanaf de tweede zomer, herfstframbozen al in het eerste jaar.', en: 'Raspberries are self-fertile: one plant gives fruit. Summer raspberries fruit from the second summer, autumn raspberries in the first year.' },
      tip: { nl: 'Plant de stekken 45 cm uit elkaar met 1,8 m tussen de rijen, in vochtige maar goed doorlatende, vruchtbare grond op een open, zonnige plek (halfschaduw kan). Zomerframbozen: knip na de oogst de gedragen stengels weg; herfstframbozen: snoei in de winter alles terug tot net boven de grond.', en: 'Plant the canes 45 cm apart with 1.8 m between rows, in moist but free-draining, fertile soil in an open, sunny spot (partial shade is fine). Summer raspberries: cut out the fruited canes after harvest; autumn raspberries: cut everything back to just above the ground in winter.' },
      harvest_tip: { nl: 'Pluk zodra de vruchten rijp zijn; de oogst loopt van juni tot oktober, afhankelijk van het ras.', en: 'Pick as soon as the fruit is ripe; harvest runs from June to October, depending on the variety.' }, varieties: [] },
    { id: 'braam', species: 'braam', group: 'fruit', emoji: '🫐', donor: ['aardbei'], names: ['Braam', 'Blackberry', 'Brombeere', 'Mûre', 'Mora'], perennial: true,
      sow_indoor: [], sow_outdoor: [], transplant: [10, 11, 12, 1, 2, 3], harvest: [7, 8, 9, 10], harvest_days: 540, gap: 150, row: 200,
      intro: { nl: 'Tuinbramen zijn groter en zoeter dan wilde bramen; sommige rassen zijn doornloos. Ze dragen vrucht op de ranken van het voorgaande jaar.', en: 'Garden blackberries are bigger and sweeter than wild ones; some varieties are thornless. They fruit on last year’s canes.' },
      tip: { nl: 'Leid de ranken langs horizontale draden (30 cm uit elkaar, de laagste op 90 cm). Plant bij voorkeur in het najaar, 1,5 m uit elkaar met 2 m tussen de rijen, in de zon op vruchtbare grond. Snoei na de oogst de gedragen ranken bij de grond weg en bind de nieuwe op.', en: 'Train the canes along horizontal wires (30 cm apart, the lowest at 90 cm). Plant preferably in autumn, 1.5 m apart with 2 m between rows, in sun on fertile soil. After harvest cut the fruited canes out at the base and tie in the new ones.' },
      harvest_tip: { nl: 'De oogst loopt van midzomer tot begin herfst (juli–oktober).', en: 'Harvest runs from midsummer to early autumn (July–October).' }, varieties: [] },
    { id: 'rode-bes', species: 'rode-bes', group: 'fruit', emoji: '🍒', donor: ['aardbei'], names: ['Rode bes', 'Redcurrant', 'Rote Johannisbeere', 'Groseille rouge', 'Grosella roja'], perennial: true,
      sow_indoor: [], sow_outdoor: [], transplant: [10, 11, 12, 1, 2, 3], harvest: [6, 7, 8], harvest_days: 540, gap: 150, row: 150,
      intro: { nl: 'Rode en witte bessen zijn dezelfde soort (Ribes rubrum) en worden op dezelfde manier geteeld; ze zijn zelfbestuivend.', en: 'Red and white currants are the same species (Ribes rubrum) and are grown the same way; they are self-fertile.' },
      tip: { nl: 'Plant de struiken 1–1,5 m uit elkaar (de RHS noemt 1,5–1,8 m) op een zonnige tot halfbeschaduwde, beschutte plek in vruchtbare, goed doorlatende grond. Vogels zijn gek op de bessen: gebruik netten zodra ze rijpen. Ze dragen aan oud hout: snoei als een kruisbes, niet als een zwarte bes.', en: 'Plant the bushes 1–1.5 m apart (the RHS says 1.5–1.8 m) in a sunny to partly shaded, sheltered spot in fertile, free-draining soil. Birds love the berries: use netting once they ripen. They fruit on old wood: prune like a gooseberry, not like a blackcurrant.' },
      harvest_tip: { nl: 'Pluk hele trossen als de bessen volledig gekleurd en rijp maar nog stevig zijn.', en: 'Pick whole trusses when the berries are fully coloured and ripe but still firm.' }, varieties: [] },
    { id: 'zwarte-bes', species: 'zwarte-bes', group: 'fruit', emoji: '🫐', donor: ['aardbei'], names: ['Zwarte bes', 'Blackcurrant', 'Schwarze Johannisbeere', 'Cassis', 'Grosella negra'], perennial: true,
      sow_indoor: [], sow_outdoor: [], transplant: [10, 11, 12, 1, 2, 3], harvest: [6, 7, 8], harvest_days: 540, gap: 150, row: 180,
      intro: { nl: 'Zwarte bessen worden ongeveer 1,5 m hoog en breed en vragen na het aangroeien weinig onderhoud behalve jaarlijks snoeien.', en: 'Blackcurrants grow about 1.5 m tall and wide and need little care once established apart from yearly pruning.' },
      tip: { nl: 'Plant 1,5 m uit elkaar met 1,8 m tussen de rijen op een zonnige plek (een beetje schaduw kan). Moderne rassen bloeien later, wat in koude streken beter is: nachtvorst tijdens de bloei geeft een slechte oogst. Geef voldoende water en voeding en snoei elk jaar in de winter.', en: 'Plant 1.5 m apart with 1.8 m between rows in a sunny spot (a little shade is fine). Modern varieties flower later, which is better in cold areas: frost at flowering gives a poor crop. Give enough water and feed and prune every winter.' },
      harvest_tip: { nl: 'Bij moderne rassen rijpen de meeste bessen van een tros tegelijk: pluk dan de hele tros.', en: 'With modern varieties most berries in a cluster ripen at the same time: pick the whole cluster.' }, varieties: [] },
    { id: 'kruisbes', species: 'kruisbes', group: 'fruit', emoji: '🍈', donor: ['aardbei'], names: ['Kruisbes', 'Gooseberry', 'Stachelbeere', 'Groseille à maquereau', 'Grosella espinosa'], perennial: true,
      sow_indoor: [], sow_outdoor: [], transplant: [10, 11, 3, 4], harvest: [6, 7, 8], harvest_days: 540, gap: 150, row: 150,
      intro: { nl: 'Robuuste, winterharde struik die minstens 10–15 jaar rijk draagt; de bessen zijn rood, groen of geel en enkele rassen zijn (bijna) doornloos. Kruisbes valt bij het CBS onder “overig kleinfruit”.', en: 'A robust, hardy shrub that crops abundantly for at least 10–15 years; the berries are red, green or yellow and a few varieties are (almost) thornless. In CBS statistics gooseberry falls under “other small fruit”.' },
      tip: { nl: 'Plant 1,5 m uit elkaar (1,5 m tussen de rijen) in vruchtbare, goed doorlatende grond, bij voorkeur in de zon (lichte schaduw kan), in het voorjaar of najaar. Snoei jaarlijks en houd het hart open tegen meeldauw; dun in juni de trossen uit voor grotere bessen.', en: 'Plant 1.5 m apart (1.5 m between rows) in fertile, free-draining soil, preferably in sun (light shade is fine), in spring or autumn. Prune yearly and keep the centre open against mildew; thin the bunches in June for bigger berries.' },
      harvest_tip: { nl: 'Meestal oogstrijp in juli of augustus (RHS: late juni tot begin augustus); voor jam iets eerder (stevig), om vers te eten volledig rijp.', en: 'Usually ready in July or August (RHS: late June to early August); a little earlier (firm) for jam, fully ripe for eating fresh.' }, varieties: [] },
    { id: 'blauwe-bes', species: 'blauwe-bes', group: 'fruit', emoji: '🫐', donor: ['aardbei'], names: ['Blauwe bes', 'Blueberry', 'Heidelbeere', 'Myrtille', 'Arándano'], perennial: true,
      sow_indoor: [], sow_outdoor: [], transplant: [10, 11, 12, 1, 2], harvest: [6, 7, 8, 9], harvest_days: 540, gap: 150,
      intro: { nl: 'Blauwe bessen hebben zure grond nodig (pH 4,5–5,5); is je grond niet geschikt, kies dan een grote pot met veenvrije, zure potgrond. Volgens het CBS is de blauwe bes het meest geteelde kleinfruit van Nederland (647 ha in 2025).', en: 'Blueberries need acid soil (pH 4.5–5.5); if your soil is unsuitable, use a large pot of peat-free ericaceous compost. According to CBS the blueberry is the most grown small fruit in the Netherlands (647 ha in 2025).' },
      tip: { nl: 'Plant minstens twee, liefst drie rassen voor een grotere oogst. Houd de grond vochtig, mulch in het voorjaar en gebruik netten tegen vogels zodra de bessen rijpen. Het kan een paar jaar duren voor de struik volop draagt.', en: 'Plant at least two, preferably three varieties for a bigger harvest. Keep the soil moist, mulch in spring and use netting against birds once the berries ripen. It can take a few years before the bush crops fully.' },
      harvest_tip: { nl: 'Pluk als de bessen volledig blauw zijn; de oogst loopt van juni/juli tot september.', en: 'Pick when the berries are fully blue; harvest runs from June/July to September.' }, varieties: [] }
  ];

  // ------------------------------------------------------------------ rassen (De Bolster; gecontroleerd 16 december 2026). Maanden [van, tot].
  const B = 'De Bolster biologische zaden';
  const VARS = [
    { id: 'darkibor-f1', crop: 'boerenkool', name: 'Darkibor F1', type: 'f1', org: B, url: 'https://www.bolster.nl/boerenkool-darkibor-f1-brassica-oleracea/p10766',
      facts: { botanic: 'Brassica oleracea', sowIn: [4, 5], plant: [5, 7], harvest: [8, 11], gap: [60, 65], row: [75], height: [40, 60], seeds: 200, pack: { n: 40, m: 17 }, sun: 'sun' },
      notes: { nl: ['Zeer productief ras voor de herfstteelt; het donkergroene, sterk gekrulde blad is goed bestand tegen bladvergeling.', 'Kleur en smaak worden vooral versterkt door koud weer, zoals bij alle boerenkoolrassen.', 'Voorzaaien 4 weken voor het uitplanten. Oogst ca. 105 dagen na uitplanten.', 'Grond: vruchtbaar, met voldoende organische stof, kalkhoudend en niet te zwaar; een paar keer bijmesten met een biologische meststof kan helpen.', 'De Bolster noemt 75×65 cm (productgegevens) en 75×60 cm (teeltadvies) als plantafstand.'],
        en: ['Very productive variety for autumn cultivation; the dark green, tightly curled leaves resist yellowing well.', 'Colour and flavour are enhanced by cold weather, as with all kale varieties.', 'Pre-sow 4 weeks before planting out. Harvest about 105 days after planting out.', 'Soil: fertile, with enough organic matter, lime-containing and not too heavy; feeding a few times with an organic fertiliser can help.', 'De Bolster gives both 75×65 cm (product data) and 75×60 cm (growing advice) as spacing.'] } },
    { id: 'negovia-f1', crop: 'wortel', name: 'Negovia F1 (zomerwortel)', type: 'f1', org: B, url: 'https://www.bolster.nl/zomerwortel-negovia-f1-daucus-carota/p9163',
      facts: { botanic: 'Daucus carota', sowOut: [4, 6], harvest: [9, 12], gap: [2, 3], row: [15, 20], depth: [1], height: [30, 40], seeds: 620, pack: { n: 750, m: 3 }, sun: 'sun' },
      notes: { nl: ['Nantes-type voor de late zomer- en herfstteelt; zeer uniform, met een goede smaak en een knapperige structuur.', 'Later oogsten kan: verwijder het loof en dek af met een laag stro.', 'Zaai op rijen van 15–20 cm en 2–3 cm in de rij (of zaai op 1 cm en dun uit op 2–3 cm); bij een grotere afstand wordt de wortel ook groter en grover.', 'Zorg voor voldoende vocht tijdens de kieming. Op zware grond (klei): maak ruggen (rijafstand 50–75 cm) en zaai in de punt van de rug.', 'Zaad met een biologisch gecertificeerde coating, wat het zaaien vergemakkelijkt.'],
        en: ['Nantes type for late-summer and autumn cultivation; very uniform, with good flavour and a crunchy texture.', 'Later harvesting is possible: remove the foliage and cover with a layer of straw.', 'Sow in rows 15–20 cm apart and 2–3 cm in the row (or sow at 1 cm and thin to 2–3 cm); with a larger spacing the root gets bigger and coarser.', 'Keep moist during germination. On heavy soil (clay): make ridges (row spacing 50–75 cm) and sow at the top of the ridge.', 'Seed with an organically certified coating, which makes sowing easier.'] } },
    { id: 'yara-f1', crop: 'knolselderij', name: 'Yara F1', type: 'f1', org: B, url: 'https://www.bolster.nl/knolselderij-yara-f1-apium-graveolens/p15250',
      facts: { botanic: 'Apium graveolens', sowIn: [3, 4], plant: [5, 6], harvest: [8, 10], gap: [40], row: [50], height: [30, 50], seeds: 2000, pack: { n: 50, m: 8 }, sun: 'sunshade' },
      notes: { nl: ['Snelgroeiend, productief ras met ronde, gladde knollen met weinig zijwortels en stevig wit vruchtvlees; goede resistentie tegen Septoria-bladvlekken.', 'Kiemt erg traag: voorzaaien 10–12 weken voor het uitplanten, het zaad niet afstrooien en de potgrond vochtig houden.', 'Rond 15 mei geplant is hij eind september oogstrijp. Eerder uitplanten wordt afgeraden (risico op zijscheuten); later planten (begin tot half juni) geeft een goed bewaarbare knol.', 'Grond: voldoende organisch materiaal en stikstof, pH 6,5–7. Hij heeft tijdens de teelt veel water nodig en presteert het best onder koele, natte omstandigheden.', 'Oogst ca. 140 dagen na uitplanten. Het blad kan huidirritatie geven: draag bij gevoeligheid handschoenen. Koel en vochtig bewaren.'],
        en: ['Fast-growing, productive variety with round, smooth roots with few side roots and firm white flesh; good resistance to Septoria leaf spot.', 'Very slow to germinate: pre-sow 10–12 weeks before planting out, do not cover the seed and keep the compost moist.', 'Planted around 15 May it is ready to harvest at the end of September. Earlier planting out is discouraged (risk of side shoots); later planting (early to mid-June) gives a root that stores well.', 'Soil: sufficient organic matter and nitrogen, pH 6.5–7. It needs plenty of water during growth and does best in cool, wet conditions.', 'Harvest about 140 days after planting out. The foliage can irritate the skin: wear gloves if sensitive. Store cool and moist.'] } },
    { id: 'bopak-f1', crop: 'paksoi', name: 'Bopak F1', type: 'f1', org: B, url: 'https://www.bolster.nl/paksoi-bopak-f1-brassica-rapa/p14713',
      facts: { botanic: 'Brassica rapa', sowIn: [4, 8], sowOut: [6, 8], plant: [5, 8], harvest: [6, 10], gap: [25], row: [30], depth: [1, 2], height: [23, 35], seeds: 400, pack: { n: 40, m: 2 }, sun: 'sun' },
      notes: { nl: ['Hoge resistentie tegen knolvoet; gladde, spierwitte, opgaande stelen en breed, glanzend donkergroen blad. Sterk tegen bladbreuk en heel makkelijk te oogsten.', 'Niet te vroeg in het voorjaar zaaien: warm opkweken en vanwege schietgevoeligheid niet vóór 10 mei uitplanten (onder vlies of klimaatdoek kan iets eerder).', 'Buiten zaaien (juni–augustus) is bedoeld voor babyleaf.', 'Tijdig oogsten komt de smaak ten goede. Grond: alle soorten grond, zonnige standplaats.'],
        en: ['High resistance to clubroot; smooth, snow-white, upright stems and broad, glossy dark green leaves. Strong against leaf breakage and very easy to harvest.', 'Do not sow too early in spring: grow on warm and, because it bolts easily, do not plant out before 10 May (a little earlier under fleece or climate cloth).', 'Sowing outdoors (June–August) is meant for baby leaf.', 'Harvesting on time improves the flavour. Soil: all soil types, sunny position.'] } },
    { id: 'red-baron', crop: 'ui-zaad', name: 'Red Baron', type: 'open', org: B, url: 'https://www.bolster.nl/ui-red-baron-allium-cepa/p8481',
      facts: { botanic: 'Allium cepa', sowOut: [3, 4], harvest: [8, 9], gap: [5, 10], row: [25, 30], depth: [0.5], height: [40, 50], seeds: 275, pack: { g: 4, m: 15 }, sun: 'sun' },
      notes: { nl: ['Iets afgeplatte rode ui met een pittige smaak en relatief hoge opbrengst; goed bewaarbaar (tot in het voorjaar, koel en droog) en ook geschikt om te bossen.', 'Zaaien van maart tot uiterlijk half april; rijafstand 25 cm, uitdunnen op 5–10 cm in de rij; zaaidiepte ongeveer 5 mm.', 'Groeit het best op zwaardere, kleiige grond.', 'In augustus–september strijkt het loof en sterft het af: trek de uien dan met loof en al uit de grond en laat ze drogen op een luchtige plek, niet in de volle zon.', 'Sterk geurende planten als kamille, bonenkruid en wortel in de buurt kunnen de uienvlieg verstoren.'],
        en: ['Slightly flattened red onion with a pungent flavour and relatively high yield; stores well (until spring, cool and dry) and also suits bunching.', 'Sow from March to mid-April at the latest; row spacing 25 cm, thin to 5–10 cm in the row; sowing depth about 5 mm.', 'Grows best on heavier, clay soil.', 'In August–September the foliage flops over and dies back: then pull the onions with the foliage and let them dry in an airy place, not in full sun.', 'Strong-smelling plants such as chamomile, savory and carrot nearby can disturb onion fly.'] } },
    { id: 'rijnsburger-4', crop: 'ui-zaad', name: 'Rijnsburger 4', type: 'open', org: B, url: 'https://www.bolster.nl/ui-rijnsburger-4-allium-cepa/p94',
      facts: { botanic: 'Allium cepa', sowOut: [3, 4], harvest: [9, 9], gap: [5, 10], row: [25, 30], height: [40, 50], seeds: 275, pack: { g: 4, m: 15 }, sun: 'sun' },
      notes: { nl: ['Ronde, strogele uien die uitstekend te bewaren zijn: tot in het voorjaar, mits koel en droog.', 'Lange groeiperiode: zaai vroeg (maart tot uiterlijk half april). Later zaaien geeft meer kans op uien met verdikte stengels (“dikhalzen”); houd die apart en eet ze als eerste op.', 'Rijafstand 25 cm, uitdunnen op 5–10 cm. Trek de uien zodra het loof in september afsterft en laat de bollen goed drogen.', 'Sterk geurende planten als kamille, bonenkruid en wortel in de buurt kunnen de uienvlieg verstoren.'],
        en: ['Round, straw-yellow onions that store excellently: until spring, provided they are kept cool and dry.', 'Long growing period: sow early (March to mid-April at the latest). Later sowing gives more onions with thickened necks (“thick-necks”); keep those apart and eat them first.', 'Row spacing 25 cm, thin to 5–10 cm. Pull the onions as soon as the foliage dies back in September and let the bulbs dry well.', 'Strong-smelling plants such as chamomile, savory and carrot nearby can disturb onion fly.'] } },
    { id: 'tender-and-true', crop: 'pastinaak', name: 'Tender and True', type: 'open', org: B, url: 'https://www.bolster.nl/pastinaak-tender-and-true-pastinaca-sativa/p57',
      facts: { botanic: 'Pastinaca sativa', sowOut: [4, 5], harvest: [9, 11], gap: [10, 15], row: [35], depth: [1], height: [25, 40], seeds: 200, pack: { g: 2, m: 7 }, sun: 'sun' },
      notes: { nl: ['Gemakkelijk te telen, verdraagt vrij veel vorst en vraagt weinig bemesting. De knollen lijken op peen, maar zijn wit.', 'Ter plaatse zaaien vanaf april tot half mei, 1 cm diep.', 'Rijafstand 35 cm; dun de planten in de rij uit op 10 à 15 cm.', 'Let op bij zonnig weer: aanraking met de plant kan brandwonden veroorzaken.', 'De oogstmaanden (september–november) komen van webwinkels die De Bolster verkopen; De Bolster zelf toont alleen een kalender.'],
        en: ['Easy to grow, tolerates quite a lot of frost and needs little feeding. The roots look like carrots but are white.', 'Sow in place from April to mid-May, 1 cm deep.', 'Row spacing 35 cm; thin the plants in the row to 10–15 cm.', 'Take care in sunny weather: touching the plant can cause burns.', 'The harvest months (September–November) come from web shops that sell De Bolster seed; De Bolster itself only shows a calendar.'] } }
  ];
  X.DEFS = DEFS; X.VARS = VARS;

  // ------------------------------------------------------------------ icoontjes (eigen SVG, zelfde stijl als js/cropicons.js)
  const f1 = (n) => +n.toFixed(2); const SV = (b) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" overflow="visible">${b}</svg>`;
  const el = (cx, cy, rx, ry, fill, x) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${x ? ' ' + x : ''}/>`; const ci = (cx, cy, r, fill, x) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${x ? ' ' + x : ''}/>`;
  const pa = (d, fill, x) => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`; const ln = (d, s, w, x) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x ? ' ' + x : ''}/>`;
  const hi = (d, w) => ln(d, '#fff', w || 2.8, 'opacity=".55"'); const lf = (x, y, len, w, a, fill) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${w} ${f1(-len * .25)} ${w} ${f1(-len * .75)} 0 ${-len}C${-w} ${f1(-len * .75)} ${-w} ${f1(-len * .25)} 0 0Z" fill="${fill}"/><path d="M0 -2L0 ${f1(-len * .8)}" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".5" fill="none"/></g>`;
  const star = (cx, cy, R, r, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (-90 + i * 180 / n) * Math.PI / 180; const rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + f1(cx + rr * Math.cos(a)) + ' ' + f1(cy + rr * Math.sin(a)); } return d + 'Z'; };
  const G = { g1: '#92CF7D', g2: '#5EB063', g3: '#3A8B4F', g4: '#256B40' };
  const drupe = (cols, c1, c2, hiC) => { const rows = [[24, [26, 32, 38]], [30, [22, 28, 34, 40]], [36, [24, 30, 36, 42]], [42, [27, 33, 39]], [48, [31, 37]]]; let s = ''; rows.forEach(([y, xs], i) => xs.forEach((x, j) => { s += ci(x, y + 4, 5.4, (i + j) % 2 ? c2 : c1) + ci(x - 1.6, y + 2.2, 1.5, hiC, 'opacity=".6"'); })); return s; };
  const berry = (x, y, r, c, d, hc) => ci(x, y, r, c) + ci(x + r * .15, y + r * .35, r * .55, d, 'opacity=".25"') + ci(x - r * .35, y - r * .38, r * .28, hc, 'opacity=".7"') + ci(x, y + r * .62, r * .16, d);
  const sprig = (c, d, hc) => SV(ln('M10 14C24 8 40 10 54 16', G.g4, 3) + [[16, 14, 21], [25, 11, 31], [35, 12, 22], [44, 14, 33], [30, 12, 43], [20, 13, 44]].map(([x, y, by]) => ln(`M${x} ${y}L${x} ${by - 6}`, G.g3, 1.6)).join('') + [[16, 27], [25, 34], [35, 26], [44, 36], [30, 46], [20, 47]].map(([x, y]) => berry(x, y, 6.6, c, d, hc)).join('') + lf(54, 18, 11, 4, 70, G.g2) + lf(10, 16, 11, 4, -70, G.g2));
  const DRAW = {
    pastinaak: () => SV(lf(26, 22, 17, 5, -24, G.g2) + lf(32, 22, 21, 6, 0, G.g3) + lf(38, 22, 17, 5, 24, G.g2) + pa('M23 24c0-5 4-8 9-8s9 3 9 8c0 11-6 28-8 37-.4 1.6-.9 2.2-1 2.2s-.6-.6-1-2.2C29 52 23 35 23 24z', '#F2E6C6') + ln('M26 30h6M35 36h5M27 43h5M34 49h4', '#D4C08A', 1.8, 'opacity=".7"') + hi('M27 27c0 6 2 13 4 20')),
    knolselderij: () => SV(ln('M28 26L21 12M32 24V8M36 26L43 12', G.g3, 2.6) + lf(21, 14, 10, 5, -35, G.g2) + lf(32, 10, 12, 5, 0, G.g1) + lf(43, 14, 10, 5, 35, G.g2) + ln('M24 54l-3 7M30 56v7M36 56l1 7M41 54l4 6', '#B9A57A', 1.8) + ci(32, 40, 18, '#EADFC3') + el(22, 46, 6, 4, '#D2C39A', 'opacity=".7"') + el(42, 44, 5, 4, '#D2C39A', 'opacity=".7"') + pa('M15 46c2 8 9 13 17 13s15-5 17-13c-4 4-9 6-17 6s-13-2-17-6z', '#B79F6D', 'opacity=".4"') + hi('M21 34c2-5 6-8 11-9')),
    paksoi: () => SV(el(17, 28, 8, 14, G.g2, 'transform="rotate(-18 17 28)"') + el(47, 28, 8, 14, G.g2, 'transform="rotate(18 47 28)"') + pa('M12 38c4 6 7 12 9 20h7c-1-8-3-14-5-21z', '#F4F6E6') + pa('M52 38c-4 6-7 12-9 20h-7c1-8 3-14 5-21z', '#F4F6E6') + el(32, 22, 13, 18, G.g3) + ln('M32 8v30', '#fff', 1.6, 'opacity=".5"') + ln('M32 22l-7-7M32 26l8-8', '#fff', 1.2, 'opacity=".4"') + pa('M23 36c0 10 2 17 3 24h12c1-7 3-14 3-24z', '#F8FAEC') + ln('M28 40v18M32 40v19M36 40v18', '#DCE3C4', 1.6)),
    framboos: () => SV(drupe(1, '#D9345A', '#C42A4E', '#fff') + pa(star(32, 20, 12, 5, 5), G.g3) + ci(32, 20, 3, G.g4) + ln('M32 20c0-4 1-7 5-10', G.g4, 2.6)),
    braam: () => SV(drupe(1, '#3E2A5E', '#2E1F49', '#A98BDD') + pa(star(32, 20, 12, 5, 5), G.g3) + ci(32, 20, 3, G.g4) + ln('M32 20c0-4 1-7 5-10', G.g4, 2.6)),
    'rode-bes': () => sprig('#E23B4E', '#8E2230', '#fff'),
    'zwarte-bes': () => sprig('#3B2A4F', '#1B1226', '#9B82C4'),
    kruisbes: () => SV(ln('M32 16c0-5 2-8 6-10', G.g4, 2.6) + lf(46, 22, 14, 6, 50, G.g2) + el(32, 38, 17, 20, '#B9D77A') + ln('M32 19c-9 5-12 22-3 39M32 19c9 5 12 22 3 39M32 19v40', '#8DB04F', 1.8, 'opacity=".8"') + pa(star(32, 19, 5, 2, 5), '#5C6B2A') + hi('M21 30c1-5 4-8 8-9')),
    'blauwe-bes': () => SV(lf(50, 18, 12, 5, 55, G.g2) + berry(32, 37, 15, '#4C6FB5', '#1D2E5F', '#C9D7F5') + berry(15, 44, 10, '#4560A8', '#1D2E5F', '#C9D7F5') + berry(49, 45, 10, '#5577BE', '#1D2E5F', '#C9D7F5') + [[32, 25, 4.6], [15, 37, 3.2], [49, 38, 3.2]].map(([x, y, r]) => pa(star(x, y, r, r * .45, 5), '#26397A')).join(''))
  };
  X.DRAW = DRAW;
  function registerIcons() { const I = MV.cropIcons; if (!I || !I.draw) return; Object.keys(DRAW).forEach((k) => { I.draw[k] = DRAW[k]; }); if (I.byId) I.byId['ui-zaad'] = ['ui']; }
  registerIcons();

  // ------------------------------------------------------------------ gewas bouwen (uit definitie + sjabloon)
  const strip = (o) => { Object.keys(o).forEach((k) => { if (k.charAt(0) === '$') delete o[k]; }); return o; };
  const isText = (v) => v && typeof v === 'object' && !Array.isArray(v) && ('nl' in v || 'en' in v);
  function setSpacing(c, gap, row) {
    if (gap == null && row == null) return;
    Object.keys(c).forEach((k) => {
      const v = c[k];
      if (/^(spacing|space|plant_?spacing|plant_?distance|distance|afstand|plantafstand)$/i.test(k) && Array.isArray(v) && v.length === 2 && typeof v[0] === 'number') c[k] = [gap != null ? gap : v[0], row != null ? row : v[1]];
      else if (typeof v === 'number' && /^(gap|plant_?gap|plant_?dist(ance)?|in_?row)$/i.test(k) && gap != null) c[k] = gap;
      else if (typeof v === 'number' && /^(row|row_?gap|row_?dist(ance)?|between_?rows?)$/i.test(k) && row != null) c[k] = row;
    });
  }
  function build(def) {
    const crops = (st() && st().crops) || []; const donor = (def.donor || []).map((id) => crops.find((c) => c.id === id)).find(Boolean) || null;
    const c = donor ? strip(JSON.parse(JSON.stringify(donor))) : {};
    Object.keys(c).forEach((k) => { if (isText(c[k])) delete c[k]; });
    const nm = def.names || []; const O = { id: def.id, species: def.species || def.id, enabled: true, extra: true };
    if (nm.length) O.name = { nl: nm[0], en: nm[1], de: nm[2] || nm[1], fr: nm[3] || nm[1], es: nm[4] || nm[1] };
    ['emoji', 'group', 'sow_indoor', 'sow_outdoor', 'transplant', 'harvest', 'germ_days', 'prick_days', 'transplant_days', 'harvest_days', 'intro', 'tip', 'harvest_tip', 'perennial', 'varieties'].forEach((k) => { if (def[k] !== undefined) O[k] = def[k]; });
    Object.assign(c, O); if (Array.isArray(c.problems) || def.problems) c.problems = def.problems || [];
    if (!c.group && donor) c.group = donor.group; c.sort = def.sort != null ? def.sort : 900 + (DEFS.indexOf(def) >= 0 ? DEFS.indexOf(def) : 50);
    if (def.perennial) ['sow_indoor', 'sow_outdoor'].forEach((k) => { c[k] = []; });
    if (!donor) { ['germ_days', 'prick_days', 'transplant_days', 'harvest_days'].forEach((k) => { if (c[k] == null) c[k] = def[k] != null ? def[k] : 0; }); }
    setSpacing(c, def.gap, def.row); return c;
  }
  X.build = build;
  function inject() {
    const S = st(); if (!S || !Array.isArray(S.crops) || !S.crops.length) return 0; const have = new Set(S.crops.map((c) => c.id)); let n = 0;
    DEFS.forEach((d) => { if (!have.has(d.id)) { const c = build(d); S.crops.push(c); have.add(d.id); n++; if (MV.SEED && Array.isArray(MV.SEED.crops) && !MV.SEED.crops.some((x) => x.id === d.id)) MV.SEED.crops.push(JSON.parse(JSON.stringify(c))); } });
    return n;
  }
  X.inject = inject;
  // eigen gewassen van gebruikers (prefs.userCrops): {id, name, tpl}
  let userFor = null;
  function injectUser() {
    const S = st(), p = P(); if (!S || !p || !p.ready || !p.ready() || !Array.isArray(S.crops)) return 0; const list = p.get('userCrops', []); let n = 0;
    (Array.isArray(list) ? list : []).forEach((u) => { if (!u || !u.id || S.crops.some((c) => c.id === u.id)) return; const nm = String(u.name || '').slice(0, 60); const c = build({ id: u.id, species: 'user', donor: [u.tpl, 'sla', 'radijs'], names: [nm, nm, nm, nm, nm], sort: 990 }); c.user = true; delete c.extra; S.crops.push(c); n++; });
    return n;
  }
  X.injectUser = injectUser;
  const S0 = st();
  if (S0 && typeof S0.loadPublic === 'function' && !S0.loadPublic.__extra) { const lp = S0.loadPublic; S0.loadPublic = async function () { const r = await lp.apply(this, arguments); inject(); userFor = null; return r; }; S0.loadPublic.__extra = true; }
  inject();

  // ------------------------------------------------------------------ namen voor de bronnenlijst (src.crop.*) in alle talen
  (function () { const rows = DEFS.map((d) => ['src.crop.' + d.id, ...d.names.map((x) => x)]); const nl = {}, en = {}; rows.forEach((r) => { nl[r[0]] = r[1]; en[r[0]] = r[2]; }); MV.i18n.extend(nl, en); const r3 = rows.map((r) => [r[0], r[3], r[4], r[5]]); if (typeof MV.i18n.addRows === 'function') MV.i18n.addRows(r3); })();

  // ------------------------------------------------------------------ rassen: opzoeken en per plant bewaren
  const userVars = () => { const p = P(); const l = p && p.ready && p.ready() ? p.get('userVars', []) : []; return Array.isArray(l) ? l : []; };
  const V = MV.varieties = {
    all: () => VARS.concat(userVars().map((u) => ({ id: u.id, crop: u.crop, name: u.name, user: true }))),
    list: (cropId) => V.all().filter((v) => v.crop === cropId),
    get: (id) => V.all().find((v) => v.id === id) || null,
    forPlant: (plantId) => { const p = P(); const map = p && p.ready && p.ready() ? p.get('plantVar', {}) : {}; const v = map && map[plantId]; if (!v) return null; if (String(v).indexOf('text:') === 0) return { id: v, name: String(v).slice(5), text: true }; return V.get(v); },
    set: async (plantId, value) => { const p = P(); if (!p || !p.save) return; const map = Object.assign({}, p.get('plantVar', {})); if (value) map[plantId] = value; else delete map[plantId]; await p.save({ plantVar: map }); }
  };
  const mname = (n) => { try { return new Intl.DateTimeFormat(lang(), { month: 'long' }).format(new Date(2027, n - 1, 15)); } catch (e) { return String(n); } };
  const mrange = (a) => (!a ? '' : a[0] === a[1] || a.length < 2 ? mname(a[0]) : mname(a[0]) + '–' + mname(a[1]));
  const num = (n) => String(n).replace('.', lang() === 'en' ? '.' : ','); const rg = (a) => (a.length < 2 || a[0] === a[1] ? num(a[0]) : num(a[0]) + '–' + num(a[1]));
  const date = (iso) => { try { const [y, m, d] = iso.split('-').map(Number); return new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m - 1, d)); } catch (e) { return iso; } };
  const cname = (id) => { const c = st() && st().crop ? st().crop(id) : null; return c && c.name ? c.name[lang()] || c.name.en || c.name.nl : id; };
  const notes = (v) => (v.notes && (v.notes[lang()] || v.notes.en || v.notes.nl)) || [];
  function factsHtml(v) {
    const f = v.facts || {}; const rows = []; const row = (k, val) => { if (val) rows.push(`<div class="vf-r"><dt>${E(t('vf.' + k))}</dt><dd>${E(val)}</dd></div>`); };
    row('botanic', f.botanic); row('sowIn', f.sowIn && mrange(f.sowIn)); row('sowOut', f.sowOut && mrange(f.sowOut)); row('plant', f.plant && mrange(f.plant)); row('harvest', f.harvest && mrange(f.harvest));
    row('gap', f.gap && t('vf.cm', { r: rg(f.gap) })); row('row', f.row && t('vf.cm', { r: rg(f.row) })); row('depth', f.depth && t('vf.cm', { r: rg(f.depth) })); row('height', f.height && t('vf.cm', { r: rg(f.height) })); row('seeds', f.seeds && num(f.seeds));
    row('pack', f.pack && (f.pack.n ? t('vf.packFmt', { n: num(f.pack.n), m: num(f.pack.m) }) : t('vf.packG', { n: num(f.pack.g), m: num(f.pack.m) }))); row('sun', f.sun && t('vf.sun.' + f.sun)); return `<dl class="vf">${rows.join('')}</dl>`;
  }
  MV.act.varInfo = function (el) {
    const v = V.get(el.dataset.var); if (!v) return;
    if (!v.facts) { MV.ui.modal({ title: v.name, body: `<p class="muted">${E(cname(v.crop))}</p>`, foot: `<button class="btn" data-act="closeModal">${E(t('common.close'))}</button>` }); return; }
    const nt = notes(v);
    MV.ui.modal({ title: t('var.info') + ' · ' + v.name, cls: 'var-sheet', body: `<div class="vi"><div class="chips"><span class="chip">${E(cname(v.crop))}</span><span class="chip tint">${E(t('var.type.' + v.type))}</span><span class="chip warn">${E(t('var.level'))}</span></div>${factsHtml(v)}
      ${nt.length ? `<h3 class="cl-h">${E(t('vf.notes'))}</h3><ul class="cl-list">${nt.map((x) => `<li>${E(x)}</li>`).join('')}</ul>` : ''}<p class="muted small">${E(t('var.source', { org: v.org, date: date(CHECKED) }))}</p></div>`,
      foot: `<a class="btn tonal" href="${E(v.url)}" target="_blank" rel="noopener noreferrer">${E(t('var.link', { org: 'De Bolster' }))}</a><button class="btn" data-act="closeModal">${E(t('common.close'))}</button>` });
  };
  MV.act.pickVariety = function (el) {
    const pid = el.dataset.plant; const pl = (st().plants || []).find((x) => x.$id === pid); if (!pl) return; const cur = (P() && P().get('plantVar', {}) || {})[pid] || ''; const list = V.list(pl.cropId);
    const radio = (val, label, sub, chk) => `<label class="var-opt"><input type="radio" name="variety" value="${E(val)}" ${chk ? 'checked' : ''}><span><b>${E(label)}</b>${sub ? `<small class="muted">${E(sub)}</small>` : ''}</span></label>`;
    const isText = String(cur).indexOf('text:') === 0;
    MV.ui.modal({ title: t('var.title'), body: `<form data-form="saveVariety" data-plant="${E(pid)}" class="form"><p class="muted">${E(t('var.intro'))}</p>
      ${radio('', t('var.none'), '', !cur)}${list.length ? `<b class="lbl">${E(t('var.known'))}</b>` : ''}${list.map((v) => radio(v.id, v.name, v.facts ? t('var.type.' + v.type) : '', cur === v.id)).join('')}
      ${radio('custom', t('var.custom'), '', isText)}<input name="custom" maxlength="40" placeholder="${E(t('var.customPh'))}" value="${E(isText ? String(cur).slice(5) : '')}" aria-label="${E(t('var.customPh'))}">
      <button class="btn block" type="submit">${E(t('var.save'))}</button><button type="button" class="btn plain sm" data-act="suggest" data-kind="variety" data-crop="${E(pl.cropId)}">${E(t('var.missing'))}</button></form>` });
  };
  MV.form.saveVariety = async function (f) {
    const fd = new FormData(f); const pid = f.dataset.plant; let val = String(fd.get('variety') || ''); if (val === 'custom') { const c = String(fd.get('custom') || '').trim().slice(0, 40); val = c ? 'text:' + c : ''; }
    await V.set(pid, val); MV.ui.closeModal(); MV.ui.toast(t('var.saved')); MV.render({ keepScroll: true });
  };

  // ------------------------------------------------------------------ in de app tekenen: rij op de plantpagina, kaart op de gewaspagina, beheerkaart
  const hashId = (re) => { const m = re.exec(location.hash); return m ? decodeURIComponent(m[1]) : null; };
  MV.onRender(function () {
    const route = document.body.dataset.route || ''; const S = st();
    if (S && Array.isArray(S.crops) && S.crops.length && !S.crops.some((c) => c.id === 'framboos') && inject()) { MV.render({ keepScroll: true }); return; }
    if (S && P() && P().ready && P().ready() && userFor !== P()._for) { userFor = P()._for; if (injectUser()) { MV.render({ keepScroll: true }); return; } }
    if (route === 'plant') {
      const id = hashId(/#\/plant\/([^/?#]+)/); const pl = id && (S.plants || []).find((x) => x.$id === id); const title = document.querySelector('#view .ph-title');
      if (pl && title && !document.querySelector('#view [data-ext=varrow]') && P() && P().ready && P().ready()) {
        const v = V.forPlant(id); const lbl = `<span class="var-lbl">${E(t('var.row'))}</span>`;
        const inner = v ? `${lbl}<button type="button" class="chip tint var-chip" ${v.text ? '' : `data-act="varInfo" data-var="${E(v.id)}"`}>${E(v.name)}</button><button type="button" class="btn plain sm" data-act="pickVariety" data-plant="${E(id)}">${E(t('var.change'))}</button>`
          : `${lbl}<button type="button" class="btn tonal sm" data-act="pickVariety" data-plant="${E(id)}">${ic('plus', 14)}<span>${E(t('var.pick'))}</span></button>`;
        title.insertAdjacentHTML('afterend', `<div class="var-row" data-ext="varrow">${inner}</div>`);
      }
    }
    if (route === 'crop') {
      const id = hashId(/#\/crop\/([^/?#]+)/); const page = document.querySelector('#view .crop-page');
      if (id && page && !page.querySelector('[data-ext=rassen]')) {
        const list = V.list(id); const rows = list.map((v) => `<button type="button" class="row link-row" data-act="varInfo" data-var="${E(v.id)}"><span class="row-main"><b>${E(v.name)}</b><small class="muted">${E(v.facts ? t('var.type.' + v.type) : '')}</small></span>${ic('chevron-r', 16)}</button>`).join('');
        page.insertAdjacentHTML('beforeend', `<section class="sec" data-ext="rassen"><div class="sec-head"><h2>${E(t('crop.rassen'))}</h2></div>${list.length ? `<div class="group">${rows}</div>` : `<p class="muted">${E(t('crop.rassenEmpty'))}</p>`}<button type="button" class="btn plain sm" data-act="suggest" data-kind="variety" data-crop="${E(id)}">${E(t('ct.link'))}</button></section>`);
      }
    }
    if ((route === 'testlab' || route === 'admin') && S && (S.isAdmin || (S.user && (S.user.labels || []).includes('admin'))) && !document.querySelector('#view [data-ext=excrops]')) {
      const page = document.querySelector('#view .page'); const mine = (S.crops || []).filter((c) => c.extra); if (page && mine.length) {
        const inDb = (c) => !!c.$id; page.insertAdjacentHTML('beforeend', `<section class="card" data-ext="excrops"><div class="sec-head"><h2>${E(t('ex.title'))}</h2></div><p class="muted">${E(t('ex.intro'))}</p>
          <div class="chips">${mine.map((c) => `<span class="chip ${inDb(c) ? 'tint' : ''}">${E(c.name[lang()] || c.name.en)} · ${E(t(inDb(c) ? 'ex.fromDb' : 'ex.fromApp'))}</span>`).join('')}</div><div class="btn-row"><button class="btn tonal" data-act="exSave">${E(t('ex.save'))}</button></div></section>`);
      }
    }
  });
  const saver = () => { const S = st(); return ['saveCrop', 'upsertCrop', 'putCrop', 'updateCrop'].map((k) => S && typeof S[k] === 'function' ? S[k].bind(S) : null).find(Boolean) || null; };
  X.saver = saver;
  MV.act.exSave = async function (el) {
    const fn = saver(); if (!fn) { MV.ui.toast(t('ct.a.noSave'), 'warn'); return; } if (el) el.disabled = true; let n = 0;
    for (const c of (st().crops || []).filter((x) => x.extra && !x.$id)) { try { await fn(JSON.parse(JSON.stringify(c))); n++; } catch (e) { console.warn('exSave', c.id, e); } }
    if (el) el.disabled = false; MV.ui.toast(t('ex.saved', { n })); try { if (st().loadPublic) await st().loadPublic(); } catch (e) { /* ignore */ } MV.render({ keepScroll: true });
  };
})();
