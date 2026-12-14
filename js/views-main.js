/* views-main.js - Home, Mijn tuin, Plantdetail, Nieuwe plant */
window.MV = window.MV || {};
MV.views = MV.views || {}; MV.act = MV.act || {}; MV.form = MV.form || {}; MV.inp = MV.inp || {}; MV.chg = MV.chg || {};
MV.S = MV.S || { cache: new Map(), start: { cropId: '', method: '', date: '', name: '', seedId: '', q: '', group: '' }, weather: null };
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, EN = MV.engine, S = MV.S, ic = MV.icon;
  const lang = () => MV.i18n.lang;
  const garden = () => (st().profile && st().profile.garden) || 'bak';
  const ctx = () => ({ settings: st().settings, garden: garden(), today: U.today() });
  const calc = (p) => { if (!S.cache.has(p.$id)) S.cache.set(p.$id, EN.compute(p, st().crop(p.cropId) || MV.SEED.crops[0], ctx())); return S.cache.get(p.$id); };
  const active = () => st().plants.filter((p) => !(p.state && p.state.finished));
  const cname = (c) => c.name[lang()] || c.name.en || c.name.nl;
  const cropLabel = (c) => `<span class="em">${E(c.emoji || '🌱')}</span> ${E(cname(c))}`;
  const tagName = (tag) => { const l = MV.SEED.labels[tag]; const cc = st().crops.find((x) => x.species === tag); return l ? (l[lang()] || l.en) : cc ? cname(cc) : tag; };
  const titleRow = (text, right) => `<div class="title-row"><h1 class="large-title" data-title="${E(text)}">${E(text)}</h1>${right || ''}</div>`;
  const tenderOutside = () => active().filter((p) => { const c = st().crop(p.cropId); const r = calc(p); return c && c.hardiness === 'tender' && (p.method === 'direct' || r.steps.some((s) => s.key === 'transplant' && s.done)); });
  MV.helpers = { calc, active, cropLabel, cname, ctx, garden, tagName, titleRow, tenderOutside };

  function dueLabel(tk) {
    if (tk.waiting) return t('task.waiting', { date: U.fmtDate(tk.due, lang()) });
    if (tk.overdueDays > 0) return tk.late ? t('task.late', { n: tk.overdueDays }) : t('task.overdue', { n: tk.overdueDays });
    if (tk.overdueDays === 0) return t('task.today'); return t('task.inDays', { n: -tk.overdueDays, date: U.fmtDate(tk.due, lang()) });
  }
  function taskRow(tk, p, o) {
    o = o || {}; const c = st().crop(p.cropId); const r = calc(p); const quick = tk.kind === 'rec' ? ' data-quick="1"' : ''; const attrs = `data-plant="${p.$id}" data-key="${tk.key}" data-kind="${tk.kind}"`;
    return `<div class="row task ${tk.late ? 'late' : ''} ${tk.waiting ? 'waiting' : ''}">
      ${o.avatar ? `<a href="#/plant/${p.$id}" class="row-av">${UI.avatar(r.stage, r.mood, c && c.group, 48)}</a>` : `<span class="row-ic">${ic(MV.stepIconName(tk.key), 20)}</span>`}
      <div class="row-main"><b>${E(t('task.' + tk.key, { plant: p.name }))}</b><small>${o.avatar ? E(p.name) + ' · ' : ''}${E(dueLabel(tk))}</small>
        ${tk.late ? `<div class="rescue">${ic('lifebuoy', 16)}<span>${E(t('rescue.' + tk.key))}</span></div>` : ''}</div>
      ${tk.waiting ? `<span class="chip">${ic('snow', 14)}</span>` : `<button class="check" data-act="checkin" ${attrs}${quick} aria-label="${E(t('checkin.confirm'))}">${ic('check', 20)}</button>`}</div>`;
  }
  function allTasks(upTo) { const out = []; active().forEach((p) => { calc(p).actionable.forEach((tk) => { if (tk.overdueDays >= -upTo || tk.waiting) out.push({ tk, p }); }); }); return out.sort((a, b) => b.tk.late - a.tk.late || a.tk.due.localeCompare(b.tk.due)); }
  MV.helpers.allTasks = allTasks;

  function plantCard(p) {
    const c = st().crop(p.cropId); const r = calc(p); const fin = !!(p.state && p.state.finished); const ph = fin ? 'done' : r.phase;
    return `<a class="card plant-card" href="#/plant/${p.$id}"><div class="pc-av">${UI.avatar(r.stage, r.mood, c && c.group, 76)}</div>
      <div class="pc-main"><h3>${E(p.name)}</h3><small class="muted">${c ? cropLabel(c) : ''}</small>
        <div class="pc-chips">${fin ? '' : UI.moodChip(r.mood)}<span class="chip">${MV.phaseIcon(ph, 14)}<span>${E(t('phase.' + ph))}</span></span></div>${UI.bar(fin ? 1 : r.progress)}
        <small class="muted ell">${r.next && !fin ? E(t('task.' + r.next.key, { plant: p.name })) + ' · ' + E(dueLabel(r.next)) : ''}</small></div></a>`;
  }
  function miniCard(p) {
    const c = st().crop(p.cropId); const r = calc(p);
    return `<a class="mini" href="#/plant/${p.$id}"><div class="mini-av">${UI.avatar(r.stage, r.mood, c && c.group, 84)}</div><b class="ell">${E(p.name)}</b>${UI.ring(r.progress, 34, `<span class="mood-dot m-${r.mood}"></span>`)}</a>`;
  }

  // ---- slimme zaaisuggesties (Home + Inzicht)
  function suggestionRows(n) {
    const list = EN.suggestions(st().crops, st().plants, U.monthNow(), (id) => st().crop(id), n || 3);
    return list.map((s) => { const c = s.crop;
      const reasons = s.why.slice(0, 2).map((w) => w.kind === 'good' ? t('sug.good', { name: w.name }) : w.kind === 'easy' ? t('sug.easy') : t('sug.variety', { group: t('group.' + w.group) })).join(' · ');
      return `<a class="row link-row" href="#/start?crop=${c.id}&method=${s.method}"><span class="row-em">${E(c.emoji || '🌱')}</span><div class="row-main"><b>${E(cname(c))}</b><small>${E(reasons || t('sug.thisMonth'))}</small></div><span class="chip tint">${ic(s.method === 'indoor' ? 'pot' : 'seed', 14)}<span>${E(t('method.' + s.method))}</span></span></a>`; }).join('');
  }
  MV.helpers.suggestionRows = suggestionRows;

  // ---- weer
  const WXI = { frost: 'snow', groundfrost: 'thermo', heat: 'flame', warm: 'sun', wind: 'wind', ijsheiligen: 'snow' };
  function weatherCard() {
    const w = S.weather; if (!w) return '';
    const tender = tenderOutside(); const sim = U.simActive(); const al = MV.weather.alerts(sim ? null : w, U.today(), tender.length > 0); const info = MV.weather.todayInfo(w);
    const shown = S.wxAll ? al : al.slice(0, 2);
    const rows = shown.map((a) => { const names = (a.type === 'frost' || a.type === 'groundfrost' || a.type === 'ijsheiligen') && tender.length ? ' ' + t('alert.affected', { names: tender.map((p) => p.name).join(', ') }) : '';
      return `<div class="note ${a.level}">${ic(WXI[a.type], 20)}<div><b>${E(t('alert.' + a.type + '.title'))}</b><p>${E(t('alert.' + a.type, { date: U.fmtDate(a.date, lang()), value: a.value }))}${E(names)}</p></div></div>`; }).join('');
    const more = al.length > 2 && !S.wxAll ? `<button class="btn plain sm" data-act="wxAll">${E(t('wx.more', { n: al.length - 2 }))}</button>` : '';
    const days = w.daily && !sim ? w.daily.time.slice(0, 5).map((d, i) => `<div class="wd"><small>${E(U.fmtDate(d, lang(), { weekday: 'short' }))}</small>${MV.weather.ICON(w.daily.weather_code[i], 22)}<b>${Math.round(w.daily.temperature_2m_max[i])}°</b><small>${Math.round(w.daily.temperature_2m_min[i])}°</small></div>`).join('') : '';
    return `<section class="card wx"><div class="wx-head"><div class="wx-now">${info ? info.icon.replace(/width="20" height="20"/, 'width="34" height="34"') : ''}<div><b>${info ? info.temp + '°C' : ''}</b><small class="muted">${E((st().profile && st().profile.region) || '')}</small></div></div><div class="wx-days">${days}</div></div>${sim ? `<small class="muted">${E(t('wx.sim'))}</small>` : ''}${rows}${more}</section>`;
  }
  MV.act.allTasks = () => { S.allTasks = !S.allTasks; MV.render({ keepScroll: true }); };
  MV.act.wxAll = () => { S.wxAll = true; MV.render({ keepScroll: true }); };

  // ============================================================ HOME
  MV.views.home = function () {
    const name = (st().user && st().user.name) || ''; const hr = new Date().getHours();
    const greet = hr < 6 ? 'greet.night' : hr < 12 ? 'greet.morning' : hr < 18 ? 'greet.afternoon' : 'greet.evening';
    const tasks = allTasks(1); const pl = active().sort((a, b) => (calc(b).mood !== 'happy') - (calc(a).mood !== 'happy')); const m = U.monthNow(); const mc = EN.monthCrops(st().crops, m);
    const chips = (arr) => arr.slice(0, 8).map((c) => `<a class="chip crop" href="#/crop/${c.id}"><span class="em">${E(c.emoji || '🌱')}</span>${E(cname(c))}</a>`).join('');
    const sug = suggestionRows(3);
    return `<div class="page">
      <header class="page-head">${titleRow(t(greet, { name: name.split(' ')[0] }))}<p class="sub">${E(U.fmtDate(U.today(), lang(), { weekday: 'long', day: 'numeric', month: 'long' }))}</p></header>
      ${weatherCard()}
      <a class="sos" href="#/doctor"><span class="sos-ic">${ic('scan', 26)}</span><span class="sos-t"><b>${E(t('sos.title'))}</b><small>${E(t('sos.sub'))}</small></span>${ic('chevron-r', 20)}</a>
      <section class="sec"><div class="sec-head"><h2>${E(t('home.today'))}</h2><span class="muted">${tasks.length ? E(t('home.nTasks', { n: tasks.length })) : ''}</span></div>
        ${tasks.length ? `<div class="group">${tasks.slice(0, S.allTasks ? 99 : 5).map((x) => taskRow(x.tk, x.p, { avatar: true })).join('')}</div>${tasks.length > 5 ? `<button class="btn tonal sm block" data-act="allTasks">${E(t(S.allTasks ? 'home.showLess' : 'home.showAll', { n: tasks.length }))}</button>` : ''}` : UI.empty(pl.length ? 'check-circle' : 'sprout', t(pl.length ? 'home.allDone' : 'home.noPlants'), '', pl.length ? '' : `<a class="btn" href="#/start">${ic('plus', 18)}<span>${E(t('garden.firstPlant'))}</span></a>`)}
      </section>
      ${pl.length ? `<section class="sec"><div class="sec-head"><h2>${E(t('home.buddies'))}</h2><a class="link" href="#/garden">${E(t('home.all'))}</a></div><div class="hscroll">${pl.map(miniCard).join('')}<a class="mini add" href="#/start"><span>${ic('plus', 26)}</span><b>${E(t('garden.new'))}</b></a></div></section>` : ''}
      ${sug ? `<section class="sec"><div class="sec-head"><h2>${ic('sparkle', 18)} ${E(t('sug.title'))}</h2><a class="link" href="#/insights">${E(t('nav.insights'))}</a></div><div class="group">${sug}</div></section>` : ''}
      <section class="sec"><div class="sec-head"><h2>${E(t('home.thisMonth', { month: U.monthName(m, lang()) }))}</h2><a class="link" href="#/discover">${E(t('nav.discover'))}</a></div>
        <div class="card">${[['sow_indoor', 'pot'], ['sow_outdoor', 'seed'], ['harvest', 'basket']].map(([k, i]) => mc[k].length ? `<div class="mrow"><b>${ic(i, 16)} ${E(t('cal.' + k))}</b><div class="chips">${chips(mc[k])}${mc[k].length > 8 ? `<span class="muted">+${mc[k].length - 8}</span>` : ''}</div></div>` : '').join('') || `<p class="muted">${E(t('cal.none'))}</p>`}</div></section></div>`;
  };

  // ============================================================ MIJN TUIN
  MV.views.garden = function (arg) {
    const all = st().plants; const fin = all.filter((p) => p.state && p.state.finished); const act = active().sort((a, b) => (calc(b).mood !== 'happy') - (calc(a).mood !== 'happy'));
    const tab = ['active', 'done', 'seeds'].includes(arg) ? arg : 'active'; const list = tab === 'active' ? act : fin;
    let body;
    if (tab === 'seeds') body = MV.helpers.seedsBlock();
    else body = list.length ? `<div class="grid">${list.map(plantCard).join('')}</div>` : UI.empty('sprout', t(tab === 'active' ? 'garden.empty' : 'garden.emptyDone'), '', tab === 'active' ? `<a class="btn" href="#/start">${ic('plus', 18)}<span>${E(t('garden.firstPlant'))}</span></a>` : '');
    return `<div class="page wide">${titleRow(t('nav.garden'), `<a class="btn sm" href="#/start">${ic('plus', 16)}<span>${E(t('garden.new'))}</span></a>`)}
      <div class="seg" role="tablist"><a class="${tab === 'active' ? 'on' : ''}" href="#/garden/active">${E(t('garden.active'))} <small>${act.length}</small></a><a class="${tab === 'done' ? 'on' : ''}" href="#/garden/done">${E(t('garden.done'))} <small>${fin.length}</small></a><a class="${tab === 'seeds' ? 'on' : ''}" href="#/garden/seeds">${E(t('nav.seeds'))} <small>${st().seeds.length}</small></a></div>
      ${body}</div>`;
  };

  // ============================================================ PLANTDETAIL
  const stepDesc = (s) => t('task.' + s.key, { plant: '' }).trim();
  const logIcon = (l) => ({ note: 'pencil', doctor: 'scan', harvest_entry: 'basket', photo: 'camera' }[l.type] || MV.stepIconName(l.type));
  function problemsHtml(c, limit) {
    const lib = MV.SEED.problems || {}; const ids = (c.problems || []).filter((id) => lib[id]).slice(0, limit || 99);
    if (!ids.length) return `<p class="muted">–</p>`;
    return `<div class="group">${ids.map((id) => { const p = lib[id]; const tx = p[lang()] || p.en || p.nl; return `<details class="row prob"><summary><span class="row-ic ${p.kind}">${ic(p.kind === 'disease' ? 'leaf' : p.kind === 'cultural' ? 'drop' : 'bug', 18)}</span><div class="row-main"><b>${E(tx.t)}</b><small>${E(t('kind.' + p.kind))}</small></div>${ic('chevron-d', 16)}</summary><p>${E(tx.f)}</p></details>`; }).join('')}</div>`;
  }
  MV.helpers.problemsHtml = problemsHtml;

  MV.views.plant = function (id) {
    const p = st().plants.find((x) => x.$id === id);
    if (!p) return `<div class="page">${UI.empty('alert', t('plant.notFound'), '', `<a class="btn" href="#/garden">${E(t('nav.garden'))}</a>`)}</div>`;
    const c = st().crop(p.cropId) || MV.SEED.crops[0]; const r = calc(p); const logs = st().logsFor(p.$id); const fin = !!(p.state && p.state.finished); const ph = fin ? 'done' : r.phase;
    const tab = S.plantTab || 'plan';
    const nextKey = (r.steps.find((s) => !s.done && !EN.SIDE.includes(s.key)) || {}).key;
    const stepper = `<div class="stepper" aria-label="${E(t('plant.timeline'))}">${r.steps.filter((s) => !EN.SIDE.includes(s.key)).map((s) => `<div class="st ${s.done ? 'done' : s.key === nextKey && !fin ? 'now' : ''}"><i>${s.done ? ic('check', 12) : ''}</i><span>${E(t('step.' + s.key))}</span></div>`).join('')}</div>`;
    const head = `<section class="card ph-head"><div class="ph-av">${UI.avatar(r.stage, r.mood, c.group, 132)}</div>
      <div class="ph-info"><div class="ph-title"><h1 class="large-title" data-title="${E(p.name)}">${E(p.name)}</h1><button class="icon-btn" data-act="renamePlant" data-plant="${p.$id}" aria-label="${E(t('plant.rename'))}">${ic('pencil', 18)}</button></div>
        <p class="muted"><a href="#/crop/${c.id}">${cropLabel(c)}</a> · ${E(t('method.' + p.method))} · ${E(t('plant.sownOn', { date: U.fmtDate(p.startDate, lang(), { day: 'numeric', month: 'long' }) }))}</p>
        <div class="pc-chips">${fin ? '' : UI.moodChip(r.mood)}<span class="chip">${MV.phaseIcon(ph, 14)}<span>${E(t('phase.' + ph))}</span></span></div>
        ${UI.bar(fin ? 1 : r.progress)}<small class="muted">${fin ? '' : E(t('plant.harvestExp', { date: U.fmtDate(r.harvestDue, lang(), { day: 'numeric', month: 'long' }) }))}</small></div>${stepper}</section>`;
    const docStrip = `<a class="sos small" href="#/doctor?plant=${p.$id}"><span class="sos-ic">${ic('scan', 20)}</span><span class="sos-t"><b>${E(t('sos.plant'))}</b></span>${ic('chevron-r', 18)}</a>`;
    const tabs = `<div class="seg"><button class="${tab === 'plan' ? 'on' : ''}" data-act="plantTab" data-tab="plan">${E(t('tab.plan'))}</button><button class="${tab === 'diary' ? 'on' : ''}" data-act="plantTab" data-tab="diary">${E(t('tab.diary'))}</button><button class="${tab === 'know' ? 'on' : ''}" data-act="plantTab" data-tab="know">${E(t('tab.know'))}</button></div>`;
    let body = '';
    if (tab === 'plan') {
      const stepsHtml = r.steps.map((s) => {
        const tk = r.tasks.find((x) => x.key === s.key && x.kind === 'step'); const upcoming = !s.done && !(tk && !tk.upcoming);
        return `<li class="step ${s.done ? 'done' : upcoming ? 'up' : 'now'} ${tk && tk.late ? 'late' : ''}"><span class="dot">${s.done ? ic('check', 18) : ic(MV.stepIconName(s.key), 18)}</span>
          <div class="step-main"><b>${E(stepDesc(s))}</b><small>${s.done ? E(t('plant.doneOn', { date: U.fmtDate(s.done, lang()) })) : s.waiting ? E(t('plant.waitFrost', { date: U.fmtDate(s.due, lang()) })) : E(t('plant.expected', { date: U.fmtDate(s.due, lang()) }))}</small>
          ${tk && tk.late ? `<div class="rescue">${ic('lifebuoy', 16)}<span>${E(t('rescue.' + s.key))}</span></div>` : ''}</div>
          ${s.done ? `<button class="icon-btn sm" data-act="undoStep" data-plant="${p.$id}" data-key="${s.key}" data-kind="step" aria-label="${E(t('common.undo'))}">${ic('undo', 16)}</button>` : !upcoming && !s.waiting && !fin ? `<button class="btn sm" data-act="checkin" data-plant="${p.$id}" data-key="${s.key}" data-kind="step">${E(t('checkin.confirm'))}</button>` : ''}</li>`; }).join('');
      const recs = fin ? '' : r.recs.map((x) => `<div class="row rec"><span class="row-ic">${ic(MV.stepIconName(x.key), 20)}</span><div class="row-main"><b>${E(t('task.' + x.key, { plant: '' }).trim())}</b><small>${E(t('plant.lastNext', { last: U.fmtDate(x.last, lang()), next: U.fmtDate(x.due, lang()) }))}</small></div>
        <div class="row-end"><button class="btn sm" data-act="checkin" data-plant="${p.$id}" data-key="${x.key}" data-kind="rec" data-quick="1">${ic('check', 16)}<span>${E(t('checkin.done'))}</span></button><button class="icon-btn sm" data-act="checkin" data-plant="${p.$id}" data-key="${x.key}" data-kind="rec" aria-label="${E(t('checkin.withPhoto'))}">${ic('camera', 16)}</button></div></div>`).join('');
      body = `<div class="cols"><div class="stack">${r.next && !fin ? `<section class="card now"><div class="sec-head"><h2>${E(t('plant.now'))}</h2></div><div class="group flat">${taskRow(r.next, p)}</div></section>` : ''}
        <section class="card"><h2>${E(t('plant.timeline'))}</h2><ol class="timeline">${stepsHtml}</ol></section></div>
        <div class="stack">${recs ? `<section class="card"><h2>${E(t('plant.care'))}</h2><div class="group flat">${recs}</div></section>` : ''}
          <section class="card"><h2>${E(t('plant.neighbors'))}</h2>${nbHtml(p, c)}</section></div></div>`;
    } else if (tab === 'diary') {
      const photos = logs.filter((l) => l.photoId); const harvests = logs.filter((l) => l.type === 'harvest_entry');
      body = `<div class="cols"><div class="stack"><section class="card"><div class="sec-head"><h2>${E(t('plant.photos'))}</h2><div class="btn-row">${photos.length > 1 ? `<button class="btn tonal sm" data-act="timelapse" data-plant="${p.$id}">${ic('play', 14)}<span>${E(t('plant.timelapse'))}</span></button>` : ''}<button class="btn sm" data-act="addPhoto" data-plant="${p.$id}">${ic('camera', 16)}<span>${E(t('plant.addPhoto'))}</span></button></div></div>
          ${photos.length ? `<div class="gallery">${photos.map((l) => `<figure>${UI.photo(l.photoId)}<figcaption>${E(U.fmtDate(l.date, lang()))}</figcaption></figure>`).join('')}</div>` : `<p class="empty">${E(t('plant.noPhotos'))}</p>`}</section>
          <section class="card"><div class="sec-head"><h2>${E(t('plant.harvestLog'))}</h2><button class="btn sm" data-act="addHarvest" data-plant="${p.$id}">${ic('basket', 16)}<span>${E(t('plant.addHarvest'))}</span></button></div>
          ${harvests.length ? `<div class="group flat">${harvests.slice().reverse().map((l) => `<div class="row"><span class="row-ic">${ic('basket', 18)}</span><div class="row-main"><b>${E(l.value || '✓')}</b><small>${E(U.fmtDate(l.date, lang()))}${l.note ? ' · ' + E(l.note) : ''}</small></div></div>`).join('')}</div>` : `<p class="muted">${E(t('plant.noHarvest'))}</p>`}</section></div>
        <div class="stack"><section class="card"><div class="sec-head"><h2>${E(t('plant.logbook'))}</h2><button class="btn tonal sm" data-act="addNote" data-plant="${p.$id}">${ic('plus', 16)}<span>${E(t('plant.addNote'))}</span></button></div>
          ${logs.length ? `<div class="group flat">${logs.slice().reverse().slice(0, 40).map((l) => `<div class="row"><span class="row-ic">${ic(logIcon(l), 18)}</span><div class="row-main"><b>${E(l.type === 'note' ? t('plant.note') : l.type === 'doctor' ? t('plant.doctorLog') : l.type === 'harvest_entry' ? t('plant.harvestEntry') : l.type === 'photo' ? t('plant.photo') : t('task.' + l.type, { plant: '' }).trim())}</b><small>${E(U.fmtDate(l.date, lang()))}${l.note ? ' · ' + E(l.note) : ''}</small></div>${l.photoId ? UI.photo(l.photoId, 'ph xs') : ''}<button class="icon-btn sm" data-act="delLog" data-log="${l.$id}" aria-label="${E(t('common.delete'))}">${ic('x', 16)}</button></div>`).join('')}</div>` : `<p class="muted">${E(t('plant.noLogs'))}</p>`}</section>
          <section class="card"><div class="btn-row">${fin ? `<button class="btn tonal" data-act="reopenPlant" data-plant="${p.$id}">${ic('refresh', 16)}<span>${E(t('plant.reopen'))}</span></button>` : `<button class="btn tonal" data-act="finishPlant" data-plant="${p.$id}">${ic('check-circle', 16)}<span>${E(t('plant.finish'))}</span></button>`}<button class="btn tonal danger-t" data-act="deletePlant" data-plant="${p.$id}">${ic('trash', 16)}<span>${E(t('plant.delete'))}</span></button></div></section></div></div>`;
    } else {
      const phases = ['germination', 'pricking', 'hardening', 'transplant', 'care', 'harvest'].filter((x) => x !== 'pricking' || r.steps.some((s) => s.key === 'prick')).filter((x) => x !== 'hardening' || r.steps.some((s) => s.key === 'harden')).filter((x) => x !== 'transplant' || r.steps.some((s) => s.key === 'transplant'));
      body = `<div class="cols"><div class="stack"><section class="card"><h2>${E(t('plant.tips'))}</h2>${factsHtml(c)}${phases.map((x) => `<details class="acc" ${x === ph || (ph === 'done' && x === 'harvest') ? 'open' : ''}><summary>${MV.phaseIcon(x, 18)}<span>${E(t('phase.' + x))}</span>${ic('chevron-d', 16)}</summary><ul>${EN.tips(c, x, garden()).map((s) => `<li>${E(s)}</li>`).join('')}</ul></details>`).join('')}</section></div>
        <div class="stack"><section class="card"><h2>${E(t('plant.problems'))}</h2>${problemsHtml(c, 4)}</section><a class="btn tonal block" href="#/crop/${c.id}"><span>${E(t('plant.moreAbout', { name: cname(c) }))}</span>${ic('chevron-r', 16)}</a></div></div>`;
    }
    return `<div class="page plant-page">${head}${docStrip}${tabs}${body}</div>`;
  };
  function factsHtml(c) {
    const f = [['sun', 'sun.' + c.sun], ['pot', 'soil.' + c.soil], ['grid', null, `${c.spacing} cm`], ['thermo', 'hardy.' + c.hardiness], ['drop', null, t('plant.everyDays', { n: c.water_days })]];
    return `<div class="facts">${f.map(([i, k, txt]) => `<span>${ic(i, 15)}<span>${E(k ? t(k) : txt)}</span></span>`).join('')}</div>`;
  }
  MV.helpers.factsHtml = factsHtml;
  function nbHtml(p, c) {
    const nb = EN.neighbors(c, st().plants.filter((x) => x.$id !== p.$id), (cid) => st().crop(cid));
    return `${nb.bad.map((n) => `<div class="note high">${ic('alert', 18)}<p>${E(t('plant.nbBad', { a: n.plant.name, tag: tagName(n.tag) }))}</p></div>`).join('')}${nb.good.map((n) => `<div class="note low">${ic('heart', 18)}<p>${E(t('plant.nbGood', { a: n.plant.name, tag: tagName(n.tag) }))}</p></div>`).join('')}${!nb.bad.length && !nb.good.length ? `<p class="muted">${E(t('plant.nbNone'))}</p>` : ''}
      <div class="nb-lists"><div><b>${ic('heart', 14)} ${E(t('plant.goodNb'))}</b><p>${E((c.good || []).map(tagName).join(', ') || '–')}</p></div><div><b>${ic('alert', 14)} ${E(t('plant.badNb'))}</b><p>${E((c.bad || []).map(tagName).join(', ') || '–')}</p></div></div>`;
  }
  MV.helpers.nbHtml = nbHtml;
  MV.act.plantTab = (el) => { S.plantTab = el.dataset.tab; MV.render({ keepScroll: true }); };

  // ---- check-ins
  async function doCheckin(p, key, kind, date, note, blob) {
    const state = JSON.parse(JSON.stringify(p.state || {})); state.done = state.done || {}; state.rec = state.rec || {}; if (kind === 'step') state.done[key] = date; else state.rec[key] = date;
    let photoId = ''; if (blob) photoId = await st().savePhoto(blob);
    await st().savePlant(p, { state }); await st().addLog({ plantId: p.$id, type: key, date, note: note || '', photoId });
    if (key === 'harvest') UI.toast(t('toast.harvest')); else UI.toast(t('toast.logged')); MV.afterChange();
  }
  MV.helpers.doCheckin = doCheckin;
  const photoPick = () => `<div class="btn-row"><label class="btn tonal">${ic('camera', 18)}<span>${E(t('checkin.takePhoto'))}</span><input type="file" accept="image/*" capture="environment" name="photo1" hidden data-change="pickName"></label><label class="btn tonal">${ic('image', 18)}<span>${E(t('checkin.choosePhoto'))}</span><input type="file" accept="image/*" name="photo2" hidden data-change="pickName"></label></div><small class="muted" id="pickname"></small>`;
  MV.act.checkin = (el) => {
    const p = st().plants.find((x) => x.$id === el.dataset.plant); if (!p) return; const key = el.dataset.key, kind = el.dataset.kind;
    if (el.dataset.quick) return doCheckin(p, key, kind, U.today(), '', null);
    const hint = t('hint.' + key);
    UI.modal({ title: t('task.' + key, { plant: p.name }), body: `<form data-form="checkin" data-plant="${p.$id}" data-key="${key}" data-kind="${kind}" class="form">
      ${hint && hint !== 'hint.' + key ? `<p class="hint">${E(hint)}</p>` : ''}<label>${E(t('checkin.date'))}<input type="date" name="date" value="${U.today()}" max="${U.today()}"></label>
      <label>${E(t('checkin.note'))}<textarea name="note" rows="2" placeholder="${E(t('checkin.notePh'))}"></textarea></label>${photoPick()}<button class="btn block lg" type="submit">${E(t('checkin.confirm'))}</button></form>` });
  };
  MV.chg.pickName = (el) => { const n = document.getElementById('pickname'); if (n && el.files[0]) n.textContent = el.files[0].name; };
  const pickFile = (fd) => (fd.get('photo1') && fd.get('photo1').size ? fd.get('photo1') : null) || (fd.get('photo2') && fd.get('photo2').size ? fd.get('photo2') : null);
  MV.form.checkin = async (f) => {
    const fd = new FormData(f); const p = st().plants.find((x) => x.$id === f.dataset.plant); const file = pickFile(fd); f.querySelector('button[type=submit]').disabled = true;
    const blob = file ? await U.compressImage(file) : null; UI.closeModal(); await doCheckin(p, f.dataset.key, f.dataset.kind, fd.get('date') || U.today(), fd.get('note'), blob);
  };
  MV.act.undoStep = async (el) => {
    const p = st().plants.find((x) => x.$id === el.dataset.plant); if (!p) return; if (!(await UI.confirmDlg(t('plant.undoConfirm')))) return;
    const state = JSON.parse(JSON.stringify(p.state)); const key = el.dataset.key; const d = state.done[key]; delete state.done[key];
    const lg = st().logs.filter((l) => l.plantId === p.$id && l.type === key && l.date === d).pop(); if (lg) await st().deleteLog(lg); await st().savePlant(p, { state }); MV.afterChange();
  };
  MV.act.renamePlant = (el) => { const p = st().plants.find((x) => x.$id === el.dataset.plant); UI.modal({ title: t('plant.rename'), cls: 'small', body: `<form data-form="rename" data-plant="${p.$id}" class="form"><input name="name" value="${E(p.name)}" maxlength="40" required><button class="btn block">${E(t('common.save'))}</button></form>` }); };
  MV.form.rename = async (f) => { const p = st().plants.find((x) => x.$id === f.dataset.plant); const n = new FormData(f).get('name').trim(); if (n) await st().savePlant(p, { name: n }); UI.closeModal(); MV.afterChange(); };
  MV.act.finishPlant = async (el) => { const p = st().plants.find((x) => x.$id === el.dataset.plant); if (!(await UI.confirmDlg(t('plant.finishConfirm')))) return; await st().savePlant(p, { state: Object.assign({}, p.state, { finished: U.today() }) }); UI.toast(t('toast.finished')); MV.afterChange(); };
  MV.act.reopenPlant = async (el) => { const p = st().plants.find((x) => x.$id === el.dataset.plant); await st().savePlant(p, { state: Object.assign({}, p.state, { finished: null }) }); MV.afterChange(); };
  MV.act.deletePlant = async (el) => { const p = st().plants.find((x) => x.$id === el.dataset.plant); if (!(await UI.confirmDlg(t('plant.deleteConfirm', { name: p.name }), { danger: true, ok: t('common.delete') }))) return; await st().deletePlant(p); location.hash = '#/garden'; MV.afterChange(); };
  MV.act.delLog = async (el) => { const l = st().logs.find((x) => x.$id === el.dataset.log); if (l && (await UI.confirmDlg(t('plant.delLogConfirm'), { danger: true, ok: t('common.delete') }))) { await st().deleteLog(l); MV.afterChange(); } };
  function simpleLogModal(kind, title, withValue) {
    return (el) => UI.modal({ title: t(title), body: `<form data-form="simplelog" data-plant="${el.dataset.plant}" data-kind="${kind}" class="form">
      ${withValue ? `<label>${E(t('plant.amount'))}<input name="value" placeholder="${E(t('plant.amountPh'))}"></label>` : ''}<label>${E(t('checkin.date'))}<input type="date" name="date" value="${U.today()}" max="${U.today()}"></label>
      <label>${E(t('checkin.note'))}<textarea name="note" rows="2"></textarea></label>${photoPick()}<button class="btn block lg" type="submit">${E(t('common.save'))}</button></form>` });
  }
  MV.act.addPhoto = simpleLogModal('photo', 'plant.addPhoto'); MV.act.addNote = simpleLogModal('note', 'plant.addNote'); MV.act.addHarvest = simpleLogModal('harvest_entry', 'plant.addHarvest', true);
  MV.form.simplelog = async (f) => {
    const fd = new FormData(f); const p = st().plants.find((x) => x.$id === f.dataset.plant); const kind = f.dataset.kind; const file = pickFile(fd); f.querySelector('button[type=submit]').disabled = true;
    const photoId = file ? await st().savePhoto(await U.compressImage(file)) : ''; if (kind === 'photo' && !photoId) { UI.closeModal(); return; } const date = fd.get('date') || U.today();
    if (kind === 'harvest_entry' && !(p.state.done || {}).harvest) { const state = JSON.parse(JSON.stringify(p.state)); state.done = state.done || {}; state.done.harvest = date; await st().savePlant(p, { state }); }
    await st().addLog({ plantId: p.$id, type: kind, date, note: fd.get('note') || '', value: fd.get('value') || '', photoId }); UI.closeModal(); UI.toast(t('toast.logged')); MV.afterChange();
  };
  MV.act.timelapse = (el) => {
    const logs = st().logsFor(el.dataset.plant).filter((l) => l.photoId); let i = 0, timer = null;
    const m = UI.modal({ title: t('plant.timelapse'), body: `<div class="tl"><img id="tl-img" alt=""><div class="tl-bar"><button class="btn sm" id="tl-play" aria-label="pause">${ic('pause', 16)}</button><input type="range" id="tl-range" min="0" max="${logs.length - 1}" value="0"><small id="tl-date"></small></div></div>` });
    const show = async (n) => { i = n; const u = await st().backend.photoUrl(logs[n].photoId); m.querySelector('#tl-img').src = u; m.querySelector('#tl-range').value = n; m.querySelector('#tl-date').textContent = U.fmtDate(logs[n].date, lang(), { day: 'numeric', month: 'short', year: 'numeric' }); };
    const play = () => { timer = setInterval(() => { if (!document.getElementById('tl-img')) return clearInterval(timer); show((i + 1) % logs.length); }, 900); };
    show(0); play();
    m.querySelector('#tl-play').onclick = (e) => { const b = e.currentTarget; if (timer) { clearInterval(timer); timer = null; b.innerHTML = ic('play', 16); } else { play(); b.innerHTML = ic('pause', 16); } };
    m.querySelector('#tl-range').oninput = (e) => show(+e.target.value);
  };

  // ============================================================ NIEUWE PLANT
  function startState() { const s = S.start; const c = st().crop(s.cropId); if (c) { const ms = EN.methodsFor(c); if (!ms.includes(s.method)) s.method = ms[0] || 'direct'; } if (!s.date) s.date = U.today(); return s; }
  function cropList() {
    const s = S.start; const q = s.q.toLowerCase();
    const list = st().crops.filter((c) => c.enabled !== false && (!s.group || c.group === s.group) && (!q || (c.name.nl || '').toLowerCase().includes(q) || (c.name.en || '').toLowerCase().includes(q) || cname(c).toLowerCase().includes(q)));
    return `<div class="crop-grid">${list.map((c) => `<button type="button" class="crop-card ${c.id === s.cropId ? 'on' : ''}" data-act="pickCrop" data-crop="${c.id}"><span class="em">${E(c.emoji || '🌱')}</span><b>${E(cname(c))}</b>${st().seeds.some((x) => x.cropId === c.id) ? `<i title="${E(t('nav.seeds'))}">${ic('jar', 12)}</i>` : ''}</button>`).join('') || `<p class="muted">${E(t('common.noResults'))}</p>`}</div>`;
  }
  MV.views.start = function () {
    const s = startState(); const c = st().crop(s.cropId); const groups = [...new Set(st().crops.filter((x) => x.enabled !== false).map((x) => x.group))]; let detail = '';
    if (c) {
      const ms = EN.methodsFor(c); const seeds = st().seeds.filter((x) => x.cropId === c.id); const warns = EN.startWarnings(c, s.method, s.date, garden(), st().settings);
      const fake = { $id: 'preview', cropId: c.id, startDate: s.date, method: s.method, state: { done: s.date <= U.today() ? { sow: s.date } : {}, rec: {} } }; const r = EN.compute(fake, c, ctx());
      const nb = EN.neighbors(c, active(), (cid) => st().crop(cid)); const key = r.steps.filter((x) => ['prick', 'harden', 'transplant', 'harvest'].includes(x.key));
      detail = `<section class="card" id="startcard"><div class="sec-head"><h2>${E(t('start.details'))}</h2><a class="link" href="#/crop/${c.id}">${E(t('crop.about'))}</a></div><form data-form="startPlant" class="form" id="startform">
        <label>${E(t('start.name'))}<input name="name" id="st-name" value="${E(s.name)}" placeholder="${E(cname(c))}" maxlength="40" data-input="startName"></label>
        <div><b class="lbl">${E(t('start.method'))}</b><div class="radio-cards">${['indoor', 'direct'].map((m) => `<button type="button" class="rc ${s.method === m ? 'on' : ''}" ${ms.includes(m) ? '' : 'disabled'} data-act="pickMethod" data-method="${m}"><span>${ic(m === 'indoor' ? 'pot' : 'seed', 24)}</span><b>${E(t('method.' + m))}</b><small>${E(t('method.' + m + '.sub'))}</small></button>`).join('')}</div></div>
        <label>${E(t('start.date'))}<input type="date" name="date" value="${s.date}" data-change="startDate"></label>
        ${seeds.length ? `<div><b class="lbl">${E(t('start.seedFrom'))}</b><select name="seed" data-change="startSeed"><option value="">${E(t('start.noSeed'))}</option>${seeds.map((x) => `<option value="${x.$id}" ${s.seedId === x.$id ? 'selected' : ''}>${E([x.brand, x.variety].filter(Boolean).join(' – ') || cname(c))} (${x.qty || 0})</option>`).join('')}</select></div>` : ''}
        ${warns.map((w) => `<div class="note mid">${ic('alert', 18)}<p>${E(t(w.key, w.p))}</p></div>`).join('')}
        ${nb.bad.map((n) => `<div class="note high">${ic('alert', 18)}<p>${E(t('plant.nbBad', { a: n.plant.name, tag: tagName(n.tag) }))}</p></div>`).join('')}${nb.good.slice(0, 3).map((n) => `<div class="note low">${ic('heart', 18)}<p>${E(t('plant.nbGood', { a: n.plant.name, tag: tagName(n.tag) }))}</p></div>`).join('')}
        <div class="preview"><b class="lbl">${E(t('start.preview'))}</b>${key.map((x) => `<div class="pv"><span>${ic(MV.stepIconName(x.key), 16)}</span><b>${E(stepDesc(x))}</b><small>${E(U.fmtDate(x.due, lang(), { day: 'numeric', month: 'long' }))}${x.waiting ? ' ❄' : ''}</small></div>`).join('')}</div>
        <button class="btn block lg" type="submit">${ic('sprout', 20)}<span>${E(t('start.go'))}</span></button></form></section>`;
    }
    return `<div class="page">${titleRow(t('garden.new'))}
      <section class="card"><h2>${E(t('start.pick'))}</h2><input type="search" class="search" placeholder="${E(t('common.search'))}" value="${E(s.q)}" data-input="startSearch">
        <div class="chips scroll"><button class="chip ${!s.group ? 'on' : ''}" data-act="startGroup" data-group="">${E(t('common.all'))}</button>${groups.map((g) => `<button class="chip ${s.group === g ? 'on' : ''}" data-act="startGroup" data-group="${g}">${E(t('group.' + g))}</button>`).join('')}</div>
        <div id="crop-list">${cropList()}</div></section>${detail}</div>`;
  };
  MV.act.pickCrop = (el) => { S.start.cropId = el.dataset.crop; S.start.method = ''; S.start.seedId = ''; MV.render(); setTimeout(() => { const f = document.getElementById('startcard'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); };
  MV.act.pickMethod = (el) => { S.start.method = el.dataset.method; MV.render({ keepScroll: true }); };
  MV.act.startGroup = (el) => { S.start.group = el.dataset.group; MV.render({ keepScroll: true }); };
  MV.inp.startSearch = (el) => { S.start.q = el.value; document.getElementById('crop-list').innerHTML = cropList(); };
  MV.inp.startName = (el) => { S.start.name = el.value; };
  MV.chg.startDate = (el) => { S.start.date = el.value || U.today(); MV.render({ keepScroll: true }); };
  MV.chg.startSeed = (el) => { S.start.seedId = el.value; };
  MV.form.startPlant = async (f) => {
    const s = S.start; const c = st().crop(s.cropId); const name = (new FormData(f).get('name') || '').trim() || cname(c);
    const state = { done: s.date <= U.today() ? { sow: s.date } : {}, rec: {}, finished: null, alert: null }; f.querySelector('button[type=submit]').disabled = true;
    const p = await st().addPlant({ name, cropId: c.id, startDate: s.date, method: s.method, state }); await st().addLog({ plantId: p.$id, type: 'sow', date: s.date, note: '' });
    if (s.seedId) { const seed = st().seeds.find((x) => x.$id === s.seedId); if (seed) await st().saveSeed(Object.assign({}, seed, { qty: Math.max(0, (seed.qty || 0) - 1) })); }
    S.start = { cropId: '', method: '', date: '', name: '', seedId: '', q: '', group: '' }; S.plantTab = 'plan'; UI.toast(t('toast.started', { name })); MV.afterChange({ noRender: true }); location.hash = '#/plant/' + p.$id;
  };
})();
