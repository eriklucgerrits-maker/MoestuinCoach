/* langs.js - versie 2.5: Deutsch, Français en Español als extra talen.
   - de taalpakketten (lang-pack-1..3.js) vullen MV.i18n.DEF.de / .fr / .es; ontbrekende teksten vallen terug op het Engels (dat is de bestaande terugvalketen)
   - namen van gewassen, plantfamilies en buurplanten worden bij het laden aan de gegevens toegevoegd (name.de/fr/es); langere kennisbanktekst blijft Engels/Nederlands
   - plaats zoeken werkt nu ook buiten Nederland (Open-Meteo, in de gekozen taal)
   Zie de rondleiding/uitleg: tutoyeren ("du", "tu", "tú"), zoals het Nederlands "je". */
(function () {
  const I = MV.i18n, DEF = I.DEF, t = (k, p) => I.t(k, p);
  const BUILTIN = [{ code: 'nl', name: 'Nederlands' }, { code: 'en', name: 'English' }, { code: 'de', name: 'Deutsch' }, { code: 'fr', name: 'Français' }, { code: 'es', name: 'Español' }];
  ['de', 'fr', 'es'].forEach((c) => { DEF[c] = DEF[c] || {}; });
  const IDX = { de: 1, fr: 2, es: 3 };
  I.addRows = (rows) => rows.forEach((r) => { Object.keys(IDX).forEach((c) => { const v = r[IDX[c]]; if (v != null && v !== '') DEF[c][r[0]] = v; }); });

  // de taallijst bevat altijd de ingebouwde talen (ook als de database een oudere lijst heeft opgeslagen)
  const origSet = I.setLanguages;
  I.setLanguages = function (arr) { const list = (Array.isArray(arr) && arr.length ? arr : []).slice(); BUILTIN.forEach((b) => { if (!list.some((x) => x.code === b.code)) list.push(b); }); return origSet.call(I, list); };
  I.setLanguages(I.langs);

  // ---------------------------------------------------------------- namen (DE, FR, ES)
  const NAMES = {
    'andijvie': ['Endivie', 'Chicorée frisée', 'Escarola'], 'aubergine': ['Aubergine', 'Aubergine', 'Berenjena'], 'bloemkool': ['Blumenkohl', 'Chou-fleur', 'Coliflor'], 'broccoli': ['Brokkoli', 'Brocoli', 'Brócoli'],
    'courgette-geel': ['Zucchini – Gelb', 'Courgette – Jaune', 'Calabacín – Amarillo'], 'courgette-groen': ['Zucchini – Grün', 'Courgette – Verte', 'Calabacín – Verde'], 'knolvenkel': ['Knollenfenchel', 'Fenouil bulbeux', 'Hinojo'],
    'komkommer': ['Gurke', 'Concombre', 'Pepino'], 'komkommer-klein': ['Gurke – Mini', 'Concombre – Mini', 'Pepino – Mini'], 'koolrabi': ['Kohlrabi', 'Chou-rave', 'Colinabo'], 'meloen-galia': ['Melone – Galia', 'Melon – Galia', 'Melón – Galia'],
    'meloen-cantaloupe': ['Melone – Cantaloupe', 'Melon – Cantaloup', 'Melón – Cantalupo'], 'paprika-rode-blok': ['Paprika – Rot, blockig', 'Poivron – Rouge, carré', 'Pimiento – Rojo, cuadrado'], 'paprika-hete-peper': ['Chili – Scharf', 'Piment – Fort', 'Pimiento – Picante'],
    'paprika-oranje-punt': ['Paprika – Orange, spitz', 'Poivron – Orange, pointu', 'Pimiento – Naranja, puntiagudo'], 'paprika-snack-oranje': ['Paprika – Snack, orange', 'Poivron – Snack, orange', 'Pimiento – Snack, naranja'],
    'pompoen-fles': ['Kürbis – Butternut', 'Courge – Butternut', 'Calabaza – Butternut'], 'pompoen-oranje': ['Kürbis – Orange', 'Citrouille – Orange', 'Calabaza – Naranja'], 'prei-herfst': ['Lauch – Herbst', 'Poireau – Automne', 'Puerro – Otoño'],
    'prei-winter': ['Lauch – Winter', 'Poireau – Hiver', 'Puerro – Invierno'], 'radijs': ['Radieschen', 'Radis', 'Rábano'], 'rucola': ['Rucola', 'Roquette', 'Rúcula'], 'sla-baby-leaf': ['Salat – Baby Leaf', 'Laitue – Jeunes pousses', 'Lechuga – Baby leaf'],
    'sla-boter': ['Salat – Butterkopf', 'Laitue – Beurre', 'Lechuga – Mantecosa'], 'sla-ijsberg': ['Salat – Eisberg', 'Laitue – Iceberg', 'Lechuga – Iceberg'], 'sla-pluk': ['Salat – Pflücksalat', 'Laitue – À couper', 'Lechuga – De hoja suelta'],
    'spinazie': ['Spinat', 'Épinard', 'Espinaca'], 'tomaat-cherry': ['Tomate – Cherry', 'Tomate – Cerise', 'Tomate – Cherry'], 'tomaat-cherry-kort': ['Tomate – Cherry, kompakt', 'Tomate – Cerise, compacte', 'Tomate – Cherry, compacto'],
    'tomaat-plum': ['Tomate – Pflaume', 'Tomate – Allongée', 'Tomate – Pera'], 'tomaat-rond': ['Tomate – Rund', 'Tomate – Ronde', 'Tomate – Redondo'], 'tomaat-vlees': ['Tomate – Fleischtomate', 'Tomate – Charnue', 'Tomate – Corazón de buey'],
    'veldsla': ['Feldsalat', 'Mâche', 'Canónigos'], 'bieslook': ['Schnittlauch', 'Ciboulette', 'Cebollino'], 'basilicum': ['Basilikum', 'Basilic', 'Albahaca'], 'dille': ['Dill', 'Aneth', 'Eneldo'], 'tijm': ['Thymian', 'Thym', 'Tomillo'],
    'peterselie': ['Petersilie', 'Persil', 'Perejil'], 'rode-biet': ['Rote Bete', 'Betterave rouge', 'Remolacha'], 'witte-kool': ['Weißkohl', 'Chou blanc', 'Col blanca'], 'sla-lollo-bionda': ['Salat – Lollo Bionda', 'Laitue – Lollo Bionda', 'Lechuga – Lollo Bionda'],
    'sla-lollo-rossa': ['Salat – Lollo Rosso', 'Laitue – Lollo Rossa', 'Lechuga – Lollo Rosso'], 'sla-mini-romaine': ['Salat – Mini-Romana', 'Laitue – Mini romaine', 'Lechuga – Mini romana'], 'boerenkool': ['Grünkohl', 'Chou frisé', 'Col rizada'],
    'wortel': ['Karotte', 'Carotte', 'Zanahoria'], 'sperzieboon': ['Buschbohne', 'Haricot vert nain', 'Judía verde enana'], 'peultjes': ['Zuckerschoten', 'Pois gourmands', 'Tirabeques'], 'plantui': ['Steckzwiebel', 'Oignon (bulbilles)', 'Cebolla (bulbillos)'],
    'knoflook': ['Knoblauch', 'Ail', 'Ajo'], 'aardbei': ['Erdbeere', 'Fraise', 'Fresa']
  };
  const LABELS = {
    'aardappel': ['Kartoffel', 'Pomme de terre', 'Patata'], 'afrikaantje': ['Studentenblume', 'Œillet d’Inde', 'Tagetes'], 'mais': ['Mais', 'Maïs', 'Maíz'], 'oost-indische-kers': ['Kapuzinerkresse', 'Capucine', 'Capuchina'],
    'rozemarijn': ['Rosmarin', 'Romarin', 'Romero'], 'pastinaak': ['Pastinake', 'Panais', 'Chirivía'], 'bonenkruid': ['Bohnenkraut', 'Sarriette', 'Ajedrea'], 'kamille': ['Kamille', 'Camomille', 'Manzanilla'], 'bernagie': ['Borretsch', 'Bourrache', 'Borraja'],
    'selderij': ['Sellerie', 'Céleri', 'Apio'], 'fruitbomen': ['Obstbäume', 'Arbres fruitiers', 'Árboles frutales'], 'wijnruit': ['Weinraute', 'Rue', 'Ruda'], 'salie': ['Salbei', 'Sauge', 'Salvia'], 'snijbiet': ['Mangold', 'Blette', 'Acelga'],
    'kool': ['Kohlarten', 'Choux', 'Coles'], 'ui': ['Zwiebel', 'Oignon', 'Cebolla'], 'boon': ['Bohnen', 'Haricots', 'Judías'], 'erwt': ['Erbsen', 'Pois', 'Guisantes'], 'biet': ['Rote Bete', 'Betterave', 'Remolacha'], 'venkel': ['Fenchel', 'Fenouil', 'Hinojo'],
    'look': ['Lauchgewächse', 'Alliacées', 'Aliáceas'], 'tomaat': ['Tomate', 'Tomate', 'Tomate'], 'wortel': ['Karotte', 'Carotte', 'Zanahoria'], 'sla': ['Salat', 'Laitue', 'Lechuga'], 'radijs': ['Radieschen', 'Radis', 'Rábano'], 'komkommer': ['Gurke', 'Concombre', 'Pepino'],
    'spinazie': ['Spinat', 'Épinard', 'Espinaca'], 'prei': ['Lauch', 'Poireau', 'Puerro'], 'knoflook': ['Knoblauch', 'Ail', 'Ajo'], 'aardbei': ['Erdbeere', 'Fraise', 'Fresa'], 'dille': ['Dill', 'Aneth', 'Eneldo'], 'basilicum': ['Basilikum', 'Basilic', 'Albahaca'],
    'peterselie': ['Petersilie', 'Persil', 'Perejil'], 'paprika': ['Paprika', 'Poivron', 'Pimiento'], 'courgette': ['Zucchini', 'Courgette', 'Calabacín'], 'bieslook': ['Schnittlauch', 'Ciboulette', 'Cebollino'], 'tijm': ['Thymian', 'Thym', 'Tomillo'], 'aubergine': ['Aubergine', 'Aubergine', 'Berenjena']
  };
  const FAM = {
    'nachtschade': ['Nachtschattengewächse', 'Solanacées', 'Solanáceas'], 'pompoenachtigen': ['Kürbisgewächse', 'Cucurbitacées', 'Cucurbitáceas'], 'composieten': ['Korbblütler', 'Astéracées', 'Asteráceas'], 'kruisbloemigen': ['Kreuzblütler', 'Brassicacées', 'Crucíferas'],
    'ganzenvoetachtigen': ['Gänsefußgewächse', 'Chénopodiacées', 'Quenopodiáceas'], 'schermbloemigen': ['Doldenblütler', 'Apiacées', 'Apiáceas'], 'look': ['Lauchgewächse', 'Alliacées', 'Aliáceas'], 'vlinderbloemigen': ['Hülsenfrüchtler', 'Fabacées', 'Leguminosas'],
    'rozenfamilie': ['Rosengewächse', 'Rosacées', 'Rosáceas'], 'lipbloemigen': ['Lippenblütler', 'Lamiacées', 'Lamiáceas'], 'valeriaan': ['Baldriangewächse', 'Valérianacées', 'Valerianáceas']
  };
  I.NAMES = NAMES; I.LABELS = LABELS; I.FAM = FAM;
  const put = (o, tr) => { if (!o || typeof o !== 'object') return; if (!o.de) o.de = tr[0]; if (!o.fr) o.fr = tr[1]; if (!o.es) o.es = tr[2]; };
  function apply() {
    const S = MV.store; const list = ((S && S.crops) || []).concat((MV.SEED && MV.SEED.crops) || []); list.forEach((c) => { const n = NAMES[c.id]; if (n && c.name) put(c.name, n); });
    const L = MV.SEED && MV.SEED.labels; if (L) Object.keys(LABELS).forEach((k) => put(L[k], LABELS[k])); const F = MV.SEED && MV.SEED.families; if (F) Object.keys(FAM).forEach((k) => put(F[k], FAM[k]));
  }
  I.applyNames = apply;
  const S0 = MV.store; if (S0 && typeof S0.loadPublic === 'function') { const lp = S0.loadPublic; S0.loadPublic = async function () { const r = await lp.apply(this, arguments); apply(); return r; }; }
  apply();

  // ---------------------------------------------------------------- plaats zoeken: ook buiten Nederland, in de gekozen taal
  if (MV.weather) MV.weather.geocode = async function (q) {
    const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(q) + '&count=8&language=' + encodeURIComponent(I.lang)); const d = await r.json();
    return (d.results || []).map((x) => ({ name: x.name, admin: [x.admin1, x.country].filter(Boolean).join(', '), lat: x.latitude, lon: x.longitude }));
  };

  // ---------------------------------------------------------------- Tekstcontrole (Testlab): talen vergelijken met het Engels
  const TC = MV.textcheck;
  if (TC && typeof TC.run === 'function') {
    const SKIP = /^(admin|lab|tc|ico|conn|boot|ai|doc|doctor|dm|cat|sev)\./;
    TC.langs = function () {
      const out = []; const en = DEF.en;
      ['de', 'fr', 'es'].forEach((c) => { const d = DEF[c]; const miss = [];
        Object.keys(en).forEach((k) => { if (SKIP.test(k)) return; if (d[k] == null) { miss.push(k); return; }
          const a = (String(en[k]).match(/\{\w+\}/g) || []).sort().join(), b = (String(d[k]).match(/\{\w+\}/g) || []).sort().join(); if (a !== b) out.push(t('tc.langPh', { lang: c.toUpperCase(), key: k, a: a || '-', b: b || '-' })); });
        if (miss.length) out.push(t('tc.langMissing', { lang: c.toUpperCase(), n: miss.length, ex: miss.slice(0, 4).join(', ') })); });
      return { id: 'langs', level: out.length ? 'warn' : 'ok', items: out };
    };
    const run = TC.run; TC.run = async function (o) { const res = await run.call(TC, o); res.push(TC.langs()); return res; };
  }
})();
