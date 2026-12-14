/* views-test.js - Testlab: tijdreizen, voorbeeldtuin, gebruikersverhalen (checklist) en data wissen */
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, S = MV.S, H = MV.helpers, ic = MV.icon; const lang = () => MV.i18n.lang;

  const STORIES = [
    { id: 'start', url: '#/settings', nl: { t: 'Eerste keer starten', who: 'Als nieuwe gebruiker wil ik snel kunnen beginnen.', steps: ['Ga naar Profiel en kies Uitloggen.', 'Kies op het inlogscherm “Start leeg” (demo) of maak een account (Appwrite).', 'Doorloop de onboarding: naam, plaats, type tuin.', 'Tik op “Naar mijn tuin”.'], ok: 'Je ziet Home met een begroeting, het weer en de Noodhulp-knop.' },
      en: { t: 'First start', who: 'As a new user I want to get going quickly.', steps: ['Go to Profile and choose Log out.', 'On the login screen choose “Start empty” (demo) or create an account (Appwrite).', 'Complete onboarding: name, town, garden type.', 'Tap “Go to my garden”.'], ok: 'You see Home with a greeting, the weather and the Emergency button.' } },
    { id: 'plant', url: '#/start?crop=tomaat-rond&method=indoor', nl: { t: 'Plant starten met vorstwacht', who: 'Als tuinier wil ik zien wanneer ik veilig mag uitplanten.', steps: ['Open Nieuwe plant (link rechts) met Tomaat – Rond.', 'Kies Binnen voorzaaien en zet de zaaidatum in maart.', 'Bekijk “Zo ziet je planning eruit”.', 'Start het plantvriendje.'], ok: 'Uitplanten staat pas na 16 mei (sneeuwvlok); de plant verschijnt in Mijn tuin.' },
      en: { t: 'Start a plant with frost guard', who: 'As a gardener I want to know when it is safe to plant out.', steps: ['Open New plant (link on the right) with Tomato – Round.', 'Choose Pre-sow indoors and set the sowing date in March.', 'Look at “Your schedule”.', 'Start the plant buddy.'], ok: 'Planting out only comes after 16 May (snowflake); the plant appears in My garden.' } },
    { id: 'seedbox', url: '#/garden/seeds', nl: { t: 'Starten vanuit de zaaddoos', who: 'Als tuinier wil ik mijn zaadvoorraad bijhouden.', steps: ['Open Mijn tuin → Zaaddoos en voeg zaad toe (Courgette, 5 stuks, vervalt over 2 maanden).', 'Let op de badge “Bijna verlopen”.', 'Tik op Starten en bevestig.'], ok: 'De voorraad daalt naar 4 en het zaadje is voorgeselecteerd.' },
      en: { t: 'Start from the seed box', who: 'As a gardener I want to track my seed stock.', steps: ['Open My garden → Seed box and add seeds (Courgette, 5, expiring in 2 months).', 'Note the “Expires soon” badge.', 'Tap Start and confirm.'], ok: 'Stock drops to 4 and the packet is preselected.' } },
    { id: 'tasks', url: '#/home', nl: { t: 'Dagelijkse taken afvinken', who: 'Als tuinier wil ik met één tik vastleggen dat ik water gaf.', steps: ['Laad de voorbeeldtuin (hieronder).', 'Tik op Home bij “Water geven” op het vinkje.', 'Open de plant → tab Dagboek.'], ok: 'De taak verdwijnt, je ziet “Vastgelegd” en een regel in het logboek.' },
      en: { t: 'Tick off daily tasks', who: 'As a gardener I want to log watering with one tap.', steps: ['Load the demo garden (below).', 'On Home tap the check on “Water”.', 'Open the plant → Diary tab.'], ok: 'The task disappears, you see “Logged” and a logbook line.' } },
    { id: 'late', url: '#/home', nl: { t: 'Te laat → spoedadvies', who: 'Als tuinier wil ik gewaarschuwd worden als ik iets mis.', steps: ['Zet hierboven de testdatum 7 dagen vooruit.', 'Ga naar Home.', 'Open een plant met “Aandacht nodig”.'], ok: 'Taken zijn “Te laat” mét spoedadvies; het plantvriendje kijkt bezorgd. Reset daarna de datum.' },
      en: { t: 'Late → rescue advice', who: 'As a gardener I want a warning when I miss something.', steps: ['Move the test date 7 days ahead above.', 'Go to Home.', 'Open a plant that “Needs attention”.'], ok: 'Tasks are “Late” with rescue advice; the plant buddy looks worried. Reset the date afterwards.' } },
    { id: 'shift', url: '#/garden', nl: { t: 'Late bevestiging verschuift de planning', who: 'Als tuinier wil ik dat de planning meebeweegt met wat ik echt doe.', steps: ['Open een plant en noteer de verwachte oogstdatum.', 'Bevestig een stap met een datum die 5 dagen later ligt.', 'Vergelijk de oogstdatum.'], ok: 'De volgende stappen en de oogstdatum schuiven mee; “Ongedaan maken” zet het terug.' },
      en: { t: 'Late confirmation shifts the plan', who: 'As a gardener I want the plan to follow what I actually did.', steps: ['Open a plant and note the expected harvest date.', 'Confirm a step with a date 5 days later.', 'Compare the harvest date.'], ok: 'Next steps and harvest date shift; “Undo” restores them.' } },
    { id: 'photos', url: '#/garden', nl: { t: 'Fotodagboek en timelapse', who: 'Als tuinier wil ik mijn plant zien groeien.', steps: ['Open een plant → Dagboek.', 'Voeg 3 foto’s toe.', 'Tik op Timelapse.'], ok: 'De foto’s spelen achter elkaar af; je kunt pauzeren en schuiven.' },
      en: { t: 'Photo diary and timelapse', who: 'As a gardener I want to watch my plant grow.', steps: ['Open a plant → Diary.', 'Add 3 photos.', 'Tap Timelapse.'], ok: 'The photos play in sequence; you can pause and scrub.' } },
    { id: 'doctor', url: '#/doctor', nl: { t: 'Plantendokter', who: 'Als tuinier wil ik hulp als er iets mis is met mijn plant.', steps: ['Kies Noodhulp en een plant.', 'Tik op “Gele bladeren” en scan.', 'Open daarna de plant → Dagboek.'], ok: 'Je krijgt diagnose, oorzaak en stappen; er staat een regel “Plantendokter” in het logboek.' },
      en: { t: 'Plant doctor', who: 'As a gardener I want help when something is wrong with my plant.', steps: ['Choose Emergency and a plant.', 'Tap “Yellow leaves” and scan.', 'Then open the plant → Diary.'], ok: 'You get diagnosis, cause and steps; a “Plant doctor” line appears in the logbook.' } },
    { id: 'calendar', url: '#/discover/calendar', nl: { t: 'Wat kan ik nu zaaien?', who: 'Als tuinier wil ik per maand zien wat kan.', steps: ['Open Ontdek → Kalender.', 'Kies een andere maand.', 'Tik op een gewas onder “Binnen voorzaaien”.', 'Open het jaaroverzicht.'], ok: 'De chip opent Nieuwe plant met de juiste methode; het jaaroverzicht toont V/Z/U/O.' },
      en: { t: 'What can I sow now?', who: 'As a gardener I want to see what is possible each month.', steps: ['Open Discover → Calendar.', 'Pick another month.', 'Tap a crop under “Pre-sow indoors”.', 'Open the year overview.'], ok: 'The chip opens New plant with the right method; the overview shows V/Z/U/O.' } },
    { id: 'crops', url: '#/discover/crops', nl: { t: 'Gewassen-kennisbank', who: 'Als tuinier wil ik alles over een gewas weten.', steps: ['Open Ontdek → Gewassen.', 'Zoek “tomaat” en open een ras.', 'Bekijk seizoensbalk, feiten, problemen en buren.'], ok: 'Alle onderdelen zijn gevuld; “Start deze plant” werkt.' },
      en: { t: 'Crop knowledge base', who: 'As a gardener I want to know everything about a crop.', steps: ['Open Discover → Crops.', 'Search “tomato” and open a variety.', 'Look at season bar, facts, problems and neighbours.'], ok: 'All sections are filled; “Start this plant” works.' } },
    { id: 'insights', url: '#/insights', nl: { t: 'Inzichten', who: 'Als tuinier wil ik in één oogopslag zien hoe het gaat.', steps: ['Laad de voorbeeldtuin.', 'Open Inzicht.', 'Schuif de tijdlijn en tik op een balk.', 'Bekijk wiel, oogstverwachting, activiteit en buren-netwerk.'], ok: 'Alle grafieken tonen data; tikken op een plant opent die plant.' },
      en: { t: 'Insights', who: 'As a gardener I want to see at a glance how things are going.', steps: ['Load the demo garden.', 'Open Insights.', 'Scroll the timeline and tap a bar.', 'Look at wheel, harvest forecast, activity and neighbour network.'], ok: 'All charts show data; tapping a plant opens it.' } },
    { id: 'night', url: '#/settings', nl: { t: 'Nachtmodus en glas', who: 'Als tuinier wil ik de app ’s avonds rustig kunnen gebruiken.', steps: ['Open Profiel → Thema en kies Nacht.', 'Loop Home, Tuin, Inzicht en een plant langs.', 'Schuif “Glas” van helder naar getint.'], ok: 'Alles blijft leesbaar; kaarten, grafieken en sheets zijn donker.' },
      en: { t: 'Night mode and glass', who: 'As a gardener I want to use the app calmly in the evening.', steps: ['Open Profile → Theme and choose Night.', 'Walk through Home, Garden, Insights and a plant.', 'Slide “Glass” from clear to tinted.'], ok: 'Everything stays legible; cards, charts and sheets are dark.' } },
    { id: 'lang', url: '#/settings', nl: { t: 'Taal wisselen', who: 'Als gebruiker wil ik de app in mijn taal.', steps: ['Open Profiel → Taal en kies English.', 'Bekijk Home en een gewas.', 'Zet het terug op Nederlands.'], ok: 'Menu’s, teksten en gewasnamen volgen de taal.' },
      en: { t: 'Switch language', who: 'As a user I want the app in my language.', steps: ['Open Profile → Language and choose Nederlands.', 'Look at Home and a crop.', 'Switch back to English.'], ok: 'Menus, texts and crop names follow the language.' } },
    { id: 'harvest', url: '#/garden', nl: { t: 'Oogsten en afronden', who: 'Als tuinier wil ik mijn oogst vastleggen.', steps: ['Open een plant → Dagboek → Oogst registreren (350 g).', 'Controleer de voortgang (100%).', 'Kies Plant afronden.', 'Open Mijn tuin → Afgerond.'], ok: 'De plant staat onder Afgerond met zijn oogstlogboek.' },
      en: { t: 'Harvest and finish', who: 'As a gardener I want to log my harvest.', steps: ['Open a plant → Diary → Log harvest (350 g).', 'Check progress (100%).', 'Choose Finish plant.', 'Open My garden → Finished.'], ok: 'The plant is under Finished with its harvest log.' } },
    { id: 'devices', url: '#/home', nl: { t: 'iPhone, iPad en desktop', who: 'Als gebruiker wil ik dat alles op elk scherm klopt.', steps: ['Maak het venster smal (< 900 px): menu onderaan.', 'Maak het breed (≥ 900 px): zijbalk links.', 'Open Home, Inzicht en een plant.'], ok: 'Geen knoppen buiten hun vak, niets overlapt, tekst blijft leesbaar.' },
      en: { t: 'iPhone, iPad and desktop', who: 'As a user I want everything to fit on every screen.', steps: ['Make the window narrow (< 900 px): menu at the bottom.', 'Make it wide (≥ 900 px): sidebar on the left.', 'Open Home, Insights and a plant.'], ok: 'No buttons outside their area, nothing overlaps, text stays legible.' } },
    { id: 'admin', url: '#/admin/crops', nl: { t: 'Beheer (admin)', who: 'Als beheerder wil ik zonder code gewassen en teksten aanpassen.', steps: ['Open Profiel → Beheer → Groenten en bewerk een gewas.', 'Exporteer CSV en importeer hem weer.', 'Pas bij Vertalingen een tekst aan.', 'Bekijk Statistieken.'], ok: 'Wijzigingen zijn direct zichtbaar in de app.' },
      en: { t: 'Admin', who: 'As an admin I want to edit crops and texts without code.', steps: ['Open Profile → Admin → Vegetables and edit a crop.', 'Export CSV and import it again.', 'Edit a text under Translations.', 'Look at Statistics.'], ok: 'Changes are visible in the app right away.' } },
    { id: 'wipe', url: '#/testlab', nl: { t: 'Alles weer wissen', who: 'Als tester wil ik schoon opnieuw kunnen beginnen.', steps: ['Tik hieronder op “Wis mijn plantdata”.', 'Controleer Mijn tuin en Inzicht.'], ok: 'Planten, logboek, foto’s en zaden zijn weg; je account en profiel blijven.' },
      en: { t: 'Wipe everything again', who: 'As a tester I want to start clean again.', steps: ['Tap “Wipe my plant data” below.', 'Check My garden and Insights.'], ok: 'Plants, logbook, photos and seeds are gone; your account and profile stay.' } }
  ];
  const doneMap = () => U.jparse(localStorage.getItem('mv.stories'), {}) || {};
  MV.act.storyToggle = (el) => { const m = doneMap(); if (el.checked) m[el.dataset.id] = 1; else delete m[el.dataset.id]; localStorage.setItem('mv.stories', JSON.stringify(m)); MV.render({ keepScroll: true }); };
  MV.act.storyReset = () => { localStorage.removeItem('mv.stories'); MV.render({ keepScroll: true }); };

  MV.views.testlab = function () {
    if (!st().labsEnabled()) return `<div class="page">${UI.empty('shield', t('admin.noAccess'), '', `<a class="btn" href="#/home">${E(t('nav.home'))}</a>`)}</div>`;
    const n = st().counts(); const dm = doneMap(); const nDone = STORIES.filter((s) => dm[s.id]).length; const sim = U.simActive(); const L = lang() === 'en' ? 'en' : 'nl';
    const shift = (d) => `<button class="btn tonal sm" data-act="simShift" data-d="${d}">${d > 0 ? '+' : ''}${d} ${E(t('unit.d'))}</button>`;
    return `<div class="page testlab">${H.titleRow(t('lab.title'))}<p class="sub">${E(t('lab.intro'))}</p>
      <section class="card"><h2>${ic('clock', 18)} ${E(t('lab.date'))}</h2><div class="sim-now ${sim ? 'on' : ''}"><b>${E(U.fmtDate(U.today(), lang(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</b><small>${E(sim ? t('lab.simOn', { n: U.simOffset() }) : t('lab.simOff'))}</small></div>
        <div class="btn-row">${[-30, -7, -1, 1, 7, 30].map(shift).join('')}</div><div class="two"><label>${E(t('lab.pickDate'))}<input type="date" id="sim-date" value="${U.today()}" data-change="simSet"></label><div class="end"><button class="btn tonal" data-act="simReset" ${sim ? '' : 'disabled'}>${ic('refresh', 16)}<span>${E(t('lab.simReset'))}</span></button></div></div><p class="muted">${E(t('lab.dateHint'))}</p></section>
      <section class="card"><h2>${ic('sprout', 18)} ${E(t('lab.demo'))}</h2><p class="muted">${E(t('lab.demoText'))}</p><div class="btn-row"><button class="btn" data-act="loadScenario">${ic('wand', 16)}<span>${E(t('lab.loadGarden'))}</span></button><button class="btn tonal" data-act="loadSeedsOnly">${ic('jar', 16)}<span>${E(t('lab.loadSeeds'))}</span></button></div></section>
      <section class="card"><div class="sec-head"><h2>${ic('check-circle', 18)} ${E(t('lab.stories'))}</h2><span class="muted">${nDone}/${STORIES.length}</span></div>${UI.bar(nDone / STORIES.length, t('lab.stories'))}
        <div class="group flat stories">${STORIES.map((s) => { const x = s[L]; return `<details class="row story ${dm[s.id] ? 'done' : ''}"><summary><label class="chk" data-stop><input type="checkbox" data-act="storyToggle" data-id="${s.id}" ${dm[s.id] ? 'checked' : ''}></label><div class="row-main"><b>${E(x.t)}</b><small>${E(x.who)}</small></div>${ic('chevron-d', 16)}</summary>
          <ol>${x.steps.map((a) => `<li>${E(a)}</li>`).join('')}</ol><p class="ok">${ic('check', 14)} ${E(x.ok)}</p><a class="btn tonal sm" href="${s.url}">${ic('chevron-r', 14)}<span>${E(t('lab.open'))}</span></a></details>`; }).join('')}</div>
        <div class="btn-row"><button class="btn tonal sm" data-act="storyReset">${E(t('lab.storyReset'))}</button></div></section>
      <section class="card danger-zone"><h2>${ic('trash', 18)} ${E(t('lab.wipe'))}</h2><p class="muted">${E(t('lab.wipeText', n))}</p><div class="btn-row"><button class="btn tonal danger-t" data-act="wipeData">${ic('trash', 16)}<span>${E(t('lab.wipeData'))}</span></button><button class="btn danger" data-act="wipeAll">${ic('refresh', 16)}<span>${E(t('lab.wipeAll'))}</span></button></div></section>
      <section class="card"><h2>${ic('user', 18)} ${E(t('lab.account'))}</h2><div class="group flat"><div class="row"><div class="row-main"><small class="muted">${E(t('auth.email'))}</small><b>${E((st().user || {}).email || '')}</b></div></div><div class="row"><div class="row-main"><small class="muted">${E(t('settings.account'))}</small><b>${E(t('settings.mode.' + st().mode()))}</b></div></div></div><p class="muted">${E(t(st().mode() === 'local' ? 'lab.accountDemo' : 'lab.accountLive'))}</p></section></div>`;
  };

  // ---- tijdreizen
  const refresh = () => { S.cache.clear(); MV.afterChange(); };
  MV.act.simShift = (el) => { U.setSim(U.simOffset() + +el.dataset.d); refresh(); };
  MV.chg.simSet = (el) => { if (!el.value) return; U.setSim(U.diffDays(el.value, U.realToday())); refresh(); };
  MV.act.simReset = () => { U.setSim(0); refresh(); };

  // ---- voorbeeldtuin
  function fakePhoto(stage) {
    const c = document.createElement('canvas'); c.width = 480; c.height = 360; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, '#cfe8f5'); g.addColorStop(0.62, '#eaf3e1'); g.addColorStop(0.62, '#7a5a3a'); g.addColorStop(1, '#5a3f27'); x.fillStyle = g; x.fillRect(0, 0, 480, 360);
    const h = [14, 56, 112, 172][stage] || 14; x.strokeStyle = '#3f7a47'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(240, 222); x.lineTo(240, 222 - h); x.stroke();
    for (let k = 0; k <= stage; k++) { const y = 222 - (h * (k + 1)) / (stage + 1.2); [[-1, '#4f9a5a'], [1, '#63ad6b']].forEach(([s, col]) => { x.fillStyle = col; x.beginPath(); x.ellipse(240 + s * (18 + k * 7), y, 20 + k * 6, 9 + k * 2, s * -0.5, 0, Math.PI * 2); x.fill(); }); }
    if (stage === 3) { x.fillStyle = '#d9534f'; [[214, 120], [268, 100], [250, 150]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); }); }
    return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.82));
  }
  const DEFS = [
    { name: 'Tommie', crop: 'tomaat-rond', method: 'indoor', ago: 55, done: { germinate: 7, prick: 21 }, water: 1, photos: [[10, 0], [32, 1], [50, 2]] },
    { name: 'Basil', crop: 'basilicum', method: 'indoor', ago: 30, done: { germinate: 7 }, water: 2, doctor: 'Gele bladeren' },
    { name: 'Krokant', crop: 'sla-boter', method: 'direct', ago: 24, done: { germinate: 6 }, water: 5, photos: [[8, 0], [22, 1]] },
    { name: 'Radijsje', crop: 'radijs', method: 'direct', ago: 27, done: { germinate: 5, thin: 19 }, water: 1 },
    { name: 'Courgetta', crop: 'courgette-groen', method: 'indoor', ago: 21, done: { germinate: 6, prick: 14 }, water: 2 },
    { name: 'Lange Jan', crop: 'prei-herfst', method: 'indoor', ago: 70, done: { germinate: 14 }, water: 3 },
    { name: 'Venkel', crop: 'knolvenkel', method: 'indoor', ago: 10, done: {}, water: 1 },
    { name: 'Boontje', crop: 'sperzieboon', method: 'direct', ago: 4, done: {}, water: 2 },
    { name: 'Pop', crop: 'spinazie', method: 'direct', ago: 60, done: { germinate: 8, harvest: 45 }, water: 20, finished: 8, harvests: [[45, '180 g'], [52, '250 g']] }
  ];
  const SEEDS = [{ cropId: 'tomaat-rond', brand: 'Bolster', variety: 'Moneymaker', qty: 20, expiry: '' }, { cropId: 'courgette-groen', brand: 'Enza Zaden', variety: '', qty: 6, expiry: '+2' }, { cropId: 'radijs', brand: 'De Bolster', variety: 'Cherry Belle', qty: 150, expiry: '-3' },
    { cropId: 'basilicum', brand: 'Rijk Zwaan', variety: 'Genovese', qty: 40, expiry: '+14' }, { cropId: 'wortel', brand: 'Vreeken', variety: 'Nantes', qty: 200, expiry: '+9' }, { cropId: 'bieslook', brand: '', variety: '', qty: 0, expiry: '+6' }];
  const monthOffset = (n) => { const d = U.fromISO(U.today()); d.setMonth(d.getMonth() + n); return U.toISO(d).slice(0, 7); };
  async function loadSeeds() { for (const s of SEEDS) await st().saveSeed({ cropId: s.cropId, brand: s.brand, variety: s.variety, qty: s.qty, expiry: s.expiry ? monthOffset(+s.expiry) : '', note: '' }); }
  MV.act.loadSeedsOnly = async (el) => { el.disabled = true; await loadSeeds(); UI.toast(t('toast.saved')); MV.afterChange(); };
  MV.act.loadScenario = async (el) => {
    if (el) el.disabled = true; UI.toast(t('lab.loading'));
    const y = U.monthNow() > 7 ? U.yearNow() + 1 : U.yearNow(); const D = y + '-05-08'; U.setSim(U.diffDays(D, U.realToday())); S.cache.clear();
    const ago = (n) => U.addDays(D, -n); const touchLogs = [];
    for (const d of DEFS) {
      const start = ago(d.ago); const done = { sow: start }; Object.keys(d.done).forEach((k) => { done[k] = U.addDays(start, d.done[k]); });
      const state = { done, rec: { water: ago(d.water) }, finished: d.finished ? ago(d.finished) : null, alert: null };
      const p = await st().addPlant({ name: d.name, cropId: d.crop, startDate: start, method: d.method, state }); touchLogs.push({ plantId: p.$id, type: 'sow', date: start, note: '' });
      Object.keys(d.done).forEach((k) => touchLogs.push({ plantId: p.$id, type: k, date: done[k], note: '' })); touchLogs.push({ plantId: p.$id, type: 'water', date: ago(d.water), note: '' });
      (d.photos || []).forEach(([off, stg]) => touchLogs.push({ plantId: p.$id, type: 'photo', date: U.addDays(start, off), note: '', _stage: stg })); if (d.doctor) touchLogs.push({ plantId: p.$id, type: 'doctor', date: ago(3), note: d.doctor });
      (d.harvests || []).forEach(([off, v]) => touchLogs.push({ plantId: p.$id, type: 'harvest_entry', date: U.addDays(start, off), note: '', value: v }));
      if (d.name === 'Tommie' || d.name === 'Krokant') for (let k = 3; k < 66; k += 3 + (k % 4)) touchLogs.push({ plantId: p.$id, type: 'water', date: ago(k), note: '' });
    }
    for (let i = 0; i < touchLogs.length; i += 6) await Promise.all(touchLogs.slice(i, i + 6).map(async (l) => { const stage = l._stage; delete l._stage; if (stage != null) l.photoId = await st().savePhoto(await fakePhoto(stage)); return st().addLog(l); }));
    await loadSeeds(); S.cache.clear(); UI.toast(t('lab.loaded')); MV.afterChange(); location.hash = '#/home';
  };

  // ---- wissen
  MV.act.wipeData = async () => { const n = st().counts(); if (!(await UI.confirmDlg(t('lab.wipeText', n), { danger: true, ok: t('lab.wipeData') }))) return; await st().wipeData(); S.cache.clear(); UI.toast(t('lab.wiped')); MV.afterChange(); };
  MV.act.wipeAll = async () => {
    if (!(await UI.confirmDlg(t('lab.wipeAllText'), { danger: true, ok: t('lab.wipeAll') }))) return;
    await st().wipeData({ profile: true }); U.setSim(0); localStorage.removeItem('mv.stories'); await st().signOut(); S.cache.clear(); location.hash = ''; MV.render();
  };
})();
