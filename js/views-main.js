/* views-main.js - Home, Mijn tuin, Plantdetail, Nieuwe plant starten */
window.MV = window.MV || {};
MV.views = MV.views || {}; MV.act = MV.act || {}; MV.form = MV.form || {}; MV.inp = MV.inp || {}; MV.chg = MV.chg || {};
MV.S = MV.S || { cache: new Map(), start: { cropId: '', method: '', date: '', name: '', seedId: '', q: '', group: '' }, weather: null };
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, EN = MV.engine, S = MV.S;
  const lang = () => MV.i18n.lang;
  const garden = () => (st().profile && st().profile.garden) || 'bak';
  const ctx = () => ({ settings: st().settings, garden: garden(), today: U.today() });
  const calc = (p) => { if (!S.cache.has(p.$id)) S.cache.set(p.$id, EN.compute(p, st().crop(p.cropId) || MV.SEED.crops[0], ctx())); return S.cache.get(p.$id); };
  const active = () => st().plants.filter((p) => !(p.state && p.state.finished));
  const cropLabel = (c) => `${E(c.emoji || '🌱')} ${E(c.name[lang()] || c.name.en || c.name.nl)}`;
  const cname = (c) => c.name[lang()] || c.name.en || c.name.nl;
  MV.helpers = { calc, active, cropLabel, cname, ctx, garden };

  // ------------------------------------------------------------ taken
  function dueLabel(tk) {
    if (tk.waiting) return t('task.waiting', { date: U.fmtDate(tk.due, lang()) });
    if (tk.overdueDays > 0) return tk.late ? t('task.late', { n: tk.overdueDays }) : t('task.overdue', { n: tk.overdueDays });
    if (tk.overdueDays === 0) return t('task.today');
    return t('task.inDays', { n: -tk.overdueDays, date: U.fmtDate(tk.due, lang()) });
  }
  function taskRow(tk, p, o) {
    o = o || {}; const c = st().crop(p.cropId); const r = calc(p);
    const quick = tk.kind === 'rec' ? ' data-quick="1"' : '';
    const attrs = `data-plant="${p.$id}" data-key="${tk.key}" data-kind="${tk.kind}"`;
    return `<div class="task ${tk.late ? 'late' : ''} ${tk.waiting ? 'waiting' : ''}">
      ${o.avatar ? `<a href="#/plant/${p.$id}" class="task-av">${UI.avatar(r.stage, r.mood, c && c.group, 44)}</a>` : `<span class="task-ic">${UI.phaseIcon[tk.phase] || '•'}</span>`}
      <div class="task-main"><b>${E(t('task.' + tk.key, { plant: p.name }))}</b>
        <small>${o.avatar ? E(p.name) + ' · ' : ''}${E(dueLabel(tk))}</small>
        ${tk.late ? `<div class="rescue">🛟 ${E(t('rescue.' + tk.key))}</div>` : ''}</div>
      ${tk.waiting ? '<span class="chip">❄️</span>' : `<button class="check" data-act="checkin" ${attrs}${quick} aria-label="${E(t('checkin.confirm'))}">✓</button>`}</div>`;
  }
  function allTasks(upTo) {
    const out = [];
    active().forEach((p) => { calc(p).actionable.forEach((tk) => { if (tk.overdueDays >= -upTo || tk.waiting) out.push({ tk, p }); }); });
    return out.sort((a, b) => b.tk.late - a.tk.late || a.tk.due.localeCompare(b.tk.due));
  }
  MV.helpers.allTasks = allTasks;

  // ------------------------------------------------------------ plantkaart
  function plantCard(p) {
    const c = st().crop(p.cropId); const r = calc(p);
    const ph = p.state && p.state.finished ? 'done' : r.phase;
    return `<a class="card plant-card" href="#/plant/${p.$id}">
      <div class="pc-av">${UI.avatar(r.stage, r.mood, c && c.group, 84)}</div>
      <div class="pc-main"><h3>${E(p.name)}</h3><small>${c ? cropLabel(c) : ''}</small>
        <div class="pc-chips">${UI.moodChip(r.mood)} <span class="chip">${UI.phaseIcon[ph]} ${E(t('phase.' + ph))}</span></div>
        ${UI.bar(r.progress)}
        <small class="muted">${r.next && !(p.state && p.state.finished) ? E(t('task.' + r.next.key, { plant: p.name })) + ' · ' + E(dueLabel(r.next)) : ''}</small></div></a>`;
  }

  // ------------------------------------------------------------ weer
  const tenderOutside = () => active().filter((p) => { const c = st().crop(p.cropId); const r = calc(p); return c && c.hardiness === 'tender' && (p.method === 'direct' || r.steps.some((s) => s.key === 'transplant' && s.done)); });
  MV.helpers.tenderOutside = tenderOutside;
  function weatherCard() {
    const w = S.weather; if (!w) return '';
    const tender = tenderOutside(); const al = MV.weather.alerts(w, null, tender.length > 0); const info = MV.weather.todayInfo(w);
    const rows = al.map((a) => {
      const names = (a.type === 'frost' || a.type === 'groundfrost' || a.type === 'ijsheiligen') && tender.length ? ' ' + t('alert.affected', { names: tender.map((p) => p.name).join(', ') }) : '';
      return `<div class="alert ${a.level}"><b>${{ frost: '🥶', groundfrost: '🌡️', heat: '🔥', warm: '☀️', wind: '💨', ijsheiligen: '🧊' }[a.type]} ${E(t('alert.' + a.type + '.title'))}</b><p>${E(t('alert.' + a.type, { date: U.fmtDate(a.date, lang()), value: a.value }))}${E(names)}</p></div>`;
    }).join('');
    const days = w.daily ? w.daily.time.slice(0, 5).map((d, i) => `<div class="wd"><small>${E(U.fmtDate(d, lang(), { weekday: 'short' }))}</small><span>${MV.weather.ICON(w.daily.weather_code[i])}</span><b>${Math.round(w.daily.temperature_2m_max[i])}°</b><small>${Math.round(w.daily.temperature_2m_min[i])}°</small></div>`).join('') : '';
    return `<section class="card weather"><div class="wx-head"><div><small class="muted">${E((st().profile && st().profile.region) || '')}</small><h3>${info ? info.icon + ' ' + info.temp + '°C' : ''}</h3></div><div class="wx-days">${days}</div></div>${rows}</section>`;
  }

  // ------------------------------------------------------------ HOME
  MV.views.home = function () {
    const name = (st().user && st().user.name) || ''; const hr = new Date().getHours();
    const greet = hr < 6 ? 'greet.night' : hr < 12 ? 'greet.morning' : hr < 18 ? 'greet.afternoon' : 'greet.evening';
    const tasks = allTasks(1); const pl = active();
    const m = new Date().getMonth() + 1; const mc = EN.monthCrops(st().crops, m);
    const chips = (arr) => arr.slice(0, 8).map((c) => `<a class="chip crop" href="#/start?crop=${c.id}">${cropLabel(c)}</a>`).join('');
    return `<div class="stack">
      <div class="hello"><div><h1>${E(t(greet, { name: name.split(' ')[0] }))}</h1><p class="muted">${E(U.fmtDate(U.today(), lang(), { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div></div>
      ${weatherCard()}
      <a class="sos" href="#/doctor"><span class="sos-ic">🩺</span><span><b>${E(t('sos.title'))}</b><small>${E(t('sos.sub'))}</small></span><span class="sos-go">›</span></a>
      <section class="card"><div class="sec-head"><h2>${E(t('home.today'))}</h2><span class="muted">${tasks.length ? E(t('home.nTasks', { n: tasks.length })) : ''}</span></div>
        ${tasks.length ? tasks.slice(0, 8).map((x) => taskRow(x.tk, x.p, { avatar: true })).join('') + (tasks.length > 8 ? `<a class="more" href="#/garden">${E(t('common.more'))} ›</a>` : '') : `<p class="empty">${E(pl.length ? t('home.allDone') : t('home.noPlants'))}</p>`}
      </section>
      <section><div class="sec-head"><h2>${E(t('home.buddies'))}</h2><a class="link" href="#/garden">${E(t('home.all'))} ›</a></div>
        ${pl.length ? `<div class="grid">${pl.slice(0, 4).map(plantCard).join('')}</div>` : ''}
        <a class="btn block" href="#/start">＋ ${E(t('garden.new'))}</a></section>
      <section class="card"><div class="sec-head"><h2>${E(t('home.thisMonth', { month: U.monthName(m, lang()) }))}</h2><a class="link" href="#/calendar">${E(t('nav.calendar'))} ›</a></div>
        ${[['sow_indoor', '🏠'], ['sow_outdoor', '🌱'], ['harvest', '🧺']].map(([k, ic]) => mc[k].length ? `<div class="mrow"><b>${ic} ${E(t('cal.' + k))}</b><div class="chips">${chips(mc[k])}${mc[k].length > 8 ? `<span class="muted">+${mc[k].length - 8}</span>` : ''}</div></div>` : '').join('')}
      </section></div>`;
  };

  // ------------------------------------------------------------ MIJN TUIN
  MV.views.garden = function () {
    const all = st().plants; const fin = all.filter((p) => p.state && p.state.finished); const act = active();
    const tab = S.gardenTab || 'active'; const list = tab === 'active' ? act : fin;
    return `<div class="stack"><div class="sec-head"><h1>${E(t('nav.garden'))}</h1><a class="btn" href="#/start">＋ ${E(t('garden.new'))}</a></div>
      <div class="seg"><button class="${tab === 'active' ? 'on' : ''}" data-act="gardenTab" data-tab="active">${E(t('garden.active'))} (${act.length})</button><button class="${tab === 'done' ? 'on' : ''}" data-act="gardenTab" data-tab="done">${E(t('garden.done'))} (${fin.length})</button></div>
      <a class="sos small" href="#/doctor"><span class="sos-ic">🩺</span><span><b>${E(t('sos.title'))}</b></span><span class="sos-go">›</span></a>
      ${list.length ? `<div class="grid">${list.map(plantCard).join('')}</div>` : `<div class="empty-card"><div>${UI.avatar(0, 'happy', '', 110)}</div><p>${E(t(tab === 'active' ? 'garden.empty' : 'garden.emptyDone'))}</p>${tab === 'active' ? `<a class="btn" href="#/start">${E(t('garden.firstPlant'))}</a>` : ''}</div>`}</div>`;
  };
  MV.act.gardenTab = (el) => { S.gardenTab = el.dataset.tab; MV.render(); };

  // ------------------------------------------------------------ PLANTDETAIL
  const stepDesc = (s) => t('task.' + s.key, { plant: '' }).trim();
  MV.views.plant = function (id) {
    const p = st().plants.find((x) => x.$id === id); if (!p) return `<div class="empty-card"><p>${E(t('plant.notFound'))}</p><a class="btn" href="#/garden">${E(t('nav.garden'))}</a></div>`;
    const c = st().crop(p.cropId) || MV.SEED.crops[0]; const r = calc(p); const logs = st().logsFor(p.$id);
    const fin = !!(p.state && p.state.finished);
    const ph = fin ? 'done' : r.phase;
    const nb = EN.neighbors(c, st().plants.filter((x) => x.$id !== p.$id), (cid) => st().crop(cid));
    const tagName = (tag) => { const l = MV.SEED.labels[tag]; const cc = st().crops.find((x) => (x.tags || []).includes(tag) && x.species === tag); return l ? l[lang()] || l.en : cc ? cname(cc) : tag; };
    const photos = logs.filter((l) => l.photoId);
    const harvests = logs.filter((l) => l.type === 'harvest_entry');
    // stappen
    const stepsHtml = r.steps.map((s) => {
      const upcoming = !s.done && !r.tasks.find((x) => x.key === s.key && !x.upcoming);
      const tk = r.tasks.find((x) => x.key === s.key && x.kind === 'step');
      return `<li class="step ${s.done ? 'done' : upcoming ? 'up' : 'now'} ${tk && tk.late ? 'late' : ''}">
        <span class="dot">${s.done ? '✓' : UI.phaseIcon[s.phase]}</span>
        <div class="step-main"><b>${E(stepDesc(s))}</b>
          <small>${s.done ? E(t('plant.doneOn', { date: U.fmtDate(s.done, lang()) })) : s.waiting ? E(t('plant.waitFrost', { date: U.fmtDate(s.due, lang()) })) : E(t('plant.expected', { date: U.fmtDate(s.due, lang()) }))}</small>
          ${tk && tk.late ? `<div class="rescue">🛟 ${E(t('rescue.' + s.key))}</div>` : ''}</div>
        ${s.done ? `<button class="icon-btn sm" data-act="undoStep" data-plant="${p.$id}" data-key="${s.key}" data-kind="step" aria-label="${E(t('common.undo'))}">↶</button>` : !upcoming && !s.waiting && !fin ? `<button class="btn sm" data-act="checkin" data-plant="${p.$id}" data-key="${s.key}" data-kind="step">${E(t('checkin.confirm'))}</button>` : ''}</li>`;
    }).join('');
    const recsHtml = fin ? '' : r.recs.map((x) => `<div class="rec"><span>${{ water: '💧', feed: '🌿', prune: '✂️' }[x.key]}</span><div><b>${E(t('task.' + x.key, { plant: '' }).trim())}</b><small>${E(t('plant.lastNext', { last: U.fmtDate(x.last, lang()), next: U.fmtDate(x.due, lang()) }))}</small></div>
      <div class="rec-btns"><button class="btn sm" data-act="checkin" data-plant="${p.$id}" data-key="${x.key}" data-kind="rec" data-quick="1">✓</button><button class="icon-btn sm" data-act="checkin" data-plant="${p.$id}" data-key="${x.key}" data-kind="rec" aria-label="${E(t('checkin.withPhoto'))}">📷</button></div></div>`).join('');
    // tips
    const phases = ['germination', 'pricking', 'hardening', 'transplant', 'care', 'harvest'].filter((x) => x !== 'pricking' || r.steps.some((s) => s.key === 'prick')).filter((x) => x !== 'hardening' || r.steps.some((s) => s.key === 'harden')).filter((x) => x !== 'transplant' || r.steps.some((s) => s.key === 'transplant'));
    const tipsHtml = phases.map((x) => `<details ${x === ph || (ph === 'done' && x === 'harvest') ? 'open' : ''}><summary>${UI.phaseIcon[x]} ${E(t('phase.' + x))}</summary><ul>${EN.tips(c, x, garden()).map((s) => `<li>${E(s)}</li>`).join('')}</ul></details>`).join('');
    const facts = `<div class="facts"><span>☀️ ${E(t('sun.' + c.sun))}</span><span>🪱 ${E(t('soil.' + c.soil))}</span><span>📏 ${E(c.spacing)} cm</span><span>🌡️ ${E(t('hardy.' + c.hardiness))}</span><span>💧 ${E(t('plant.everyDays', { n: c.water_days }))}</span></div>`;
    return `<div class="stack plant-page">
      <a class="back" href="#/garden">‹ ${E(t('nav.garden'))}</a>
      <section class="card ph-head"><div class="ph-av">${UI.avatar(r.stage, r.mood, c.group, 140)}</div>
        <div class="ph-info"><div class="ph-title"><h1>${E(p.name)}</h1><button class="icon-btn" data-act="renamePlant" data-plant="${p.$id}" aria-label="${E(t('plant.rename'))}">✎</button></div>
          <p class="muted">${cropLabel(c)} · ${E(t('method.' + p.method))} · ${E(t('plant.sownOn', { date: U.fmtDate(p.startDate, lang(), { day: 'numeric', month: 'long' }) }))}</p>
          <div class="pc-chips">${fin ? `<span class="chip">✅ ${E(t('phase.done'))}</span>` : UI.moodChip(r.mood)} <span class="chip">${UI.phaseIcon[ph]} ${E(t('phase.' + ph))}</span></div>
          ${UI.bar(fin ? 1 : r.progress)}<small class="muted">${fin ? '' : E(t('plant.harvestExp', { date: U.fmtDate(r.harvestDue, lang(), { day: 'numeric', month: 'long' }) }))}</small></div></section>
      <a class="sos small" href="#/doctor?plant=${p.$id}"><span class="sos-ic">🩺</span><span><b>${E(t('sos.plant'))}</b><small>${E(t('sos.sub'))}</small></span><span class="sos-go">›</span></a>
      ${r.next && !fin ? `<section class="card now"><div class="sec-head"><h2>${E(t('plant.now'))}</h2></div>${taskRow(r.next, p)}</section>` : ''}
      <div class="cols"><div class="stack">
        <section class="card"><h2>${E(t('plant.timeline'))}</h2><ol class="timeline">${stepsHtml}</ol>${recsHtml ? `<h3>${E(t('plant.care'))}</h3>${recsHtml}` : ''}</section>
        <section class="card"><div class="sec-head"><h2>${E(t('plant.photos'))}</h2><div>${photos.length > 1 ? `<button class="btn sm ghost" data-act="timelapse" data-plant="${p.$id}">▶ ${E(t('plant.timelapse'))}</button> ` : ''}<button class="btn sm" data-act="addPhoto" data-plant="${p.$id}">📷 ${E(t('plant.addPhoto'))}</button></div></div>
          ${photos.length ? `<div class="gallery">${photos.map((l) => `<figure>${UI.photo(l.photoId)}<figcaption>${E(U.fmtDate(l.date, lang()))}</figcaption></figure>`).join('')}</div>` : `<p class="empty">${E(t('plant.noPhotos'))}</p>`}</section>
      </div><div class="stack">
        <section class="card"><h2>${E(t('plant.tips'))}</h2>${facts}${tipsHtml}</section>
        <section class="card"><h2>${E(t('plant.neighbors'))}</h2>
          ${nb.bad.map((n) => `<div class="nb bad">⚠️ ${E(t('plant.nbBad', { a: n.plant.name, tag: tagName(n.tag) }))}</div>`).join('')}
          ${nb.good.map((n) => `<div class="nb good">💚 ${E(t('plant.nbGood', { a: n.plant.name, tag: tagName(n.tag) }))}</div>`).join('')}
          ${!nb.bad.length && !nb.good.length ? `<p class="muted">${E(t('plant.nbNone'))}</p>` : ''}
          <div class="nb-lists"><div><b>💚 ${E(t('plant.goodNb'))}</b><p>${E((c.good || []).map(tagName).join(', ') || '–')}</p></div><div><b>⚠️ ${E(t('plant.badNb'))}</b><p>${E((c.bad || []).map(tagName).join(', ') || '–')}</p></div></div></section>
        <section class="card"><div class="sec-head"><h2>${E(t('plant.harvestLog'))}</h2><button class="btn sm" data-act="addHarvest" data-plant="${p.$id}">🧺 ${E(t('plant.addHarvest'))}</button></div>
          ${harvests.length ? harvests.slice().reverse().map((l) => `<div class="logrow"><span>🧺</span><div><b>${E(l.value || '✓')}</b><small>${E(U.fmtDate(l.date, lang()))}${l.note ? ' · ' + E(l.note) : ''}</small></div></div>`).join('') : `<p class="muted">${E(t('plant.noHarvest'))}</p>`}</section>
        <section class="card"><div class="sec-head"><h2>${E(t('plant.logbook'))}</h2><button class="btn sm ghost" data-act="addNote" data-plant="${p.$id}">＋ ${E(t('plant.addNote'))}</button></div>
          ${logs.length ? logs.slice().reverse().slice(0, 40).map((l) => `<div class="logrow"><span>${l.type === 'note' ? '📝' : l.type === 'doctor' ? '🩺' : l.type === 'harvest_entry' ? '🧺' : l.type === 'photo' ? '📷' : ({ water: '💧', feed: '🌿', prune: '✂️' }[l.type] || '✓')}</span><div><b>${E(l.type === 'note' ? t('plant.note') : l.type === 'doctor' ? t('plant.doctorLog') : l.type === 'harvest_entry' ? t('plant.harvestEntry') : l.type === 'photo' ? t('plant.photo') : t('task.' + l.type, { plant: '' }).trim())}</b><small>${E(U.fmtDate(l.date, lang()))}${l.note ? ' · ' + E(l.note) : ''}</small></div>${l.photoId ? UI.photo(l.photoId, 'ph xs') : ''}<button class="icon-btn sm" data-act="delLog" data-log="${l.$id}" aria-label="${E(t('common.delete'))}">✕</button></div>`).join('') : `<p class="muted">${E(t('plant.noLogs'))}</p>`}</section>
        <section class="card actions"><button class="btn ghost" data-act="${fin ? 'reopenPlant' : 'finishPlant'}" data-plant="${p.$id}">${E(t(fin ? 'plant.reopen' : 'plant.finish'))}</button><button class="btn ghost danger-t" data-act="deletePlant" data-plant="${p.$id}">🗑 ${E(t('plant.delete'))}</button></section>
      </div></div></div>`;
  };

  // ------------------------------------------------------------ acties: check-ins
  async function doCheckin(p, key, kind, date, note, blob) {
    const state = JSON.parse(JSON.stringify(p.state || {})); state.done = state.done || {}; state.rec = state.rec || {};
    if (kind === 'step') state.done[key] = date; else state.rec[key] = date;
    let photoId = ''; if (blob) photoId = await st().savePhoto(blob);
    await st().savePlant(p, { state });
    await st().addLog({ plantId: p.$id, type: key, date, note: note || '', photoId });
    if (key === 'harvest') UI.toast('🎉 ' + t('toast.harvest')); else UI.toast('✓ ' + t('toast.logged'));
    MV.afterChange();
  }
  MV.helpers.doCheckin = doCheckin;
  MV.act.checkin = (el) => {
    const p = st().plants.find((x) => x.$id === el.dataset.plant); if (!p) return;
    const key = el.dataset.key, kind = el.dataset.kind;
    if (el.dataset.quick) return doCheckin(p, key, kind, U.today(), '', null);
    const hint = t('hint.' + key);
    UI.modal({ title: t('task.' + key, { plant: p.name }), body: `<form data-form="checkin" data-plant="${p.$id}" data-key="${key}" data-kind="${kind}" class="form">
      ${hint && hint !== 'hint.' + key ? `<p class="hint">${E(hint)}</p>` : ''}
      <label>${E(t('checkin.date'))}<input type="date" name="date" value="${U.today()}" max="${U.today()}"></label>
      <label>${E(t('checkin.note'))}<textarea name="note" rows="2" placeholder="${E(t('checkin.notePh'))}"></textarea></label>
      <div class="photo-pick"><label class="btn ghost">📷 ${E(t('checkin.takePhoto'))}<input type="file" accept="image/*" capture="environment" name="photo1" hidden data-change="pickName"></label>
      <label class="btn ghost">🖼️ ${E(t('checkin.choosePhoto'))}<input type="file" accept="image/*" name="photo2" hidden data-change="pickName"></label></div><small class="muted" id="pickname"></small>
      <button class="btn block" type="submit">${E(t('checkin.confirm'))}</button></form>` });
  };
  MV.chg.pickName = (el) => { const n = document.getElementById('pickname'); if (n && el.files[0]) n.textContent = '📎 ' + el.files[0].name; };
  MV.form.checkin = async (f) => {
    const fd = new FormData(f); const p = st().plants.find((x) => x.$id === f.dataset.plant);
    const file = (fd.get('photo1') && fd.get('photo1').size ? fd.get('photo1') : null) || (fd.get('photo2') && fd.get('photo2').size ? fd.get('photo2') : null);
    f.querySelector('button[type=submit]').disabled = true;
    const blob = file ? await U.compressImage(file) : null;
    UI.closeModal(); await doCheckin(p, f.dataset.key, f.dataset.kind, fd.get('date') || U.today(), fd.get('note'), blob);
  };
  MV.act.undoStep = async (el) => {
    const p = st().plants.find((x) => x.$id === el.dataset.plant); if (!p) return;
    if (!(await UI.confirmDlg(t('plant.undoConfirm')))) return;
    const state = JSON.parse(JSON.stringify(p.state)); const key = el.dataset.key; const d = state.done[key]; delete state.done[key];
    // latere stappen blijven staan; verwijder het bijbehorende logje
    const lg = st().logs.filter((l) => l.plantId === p.$id && l.type === key && l.date === d).pop(); if (lg) await st().deleteLog(lg);
    await st().savePlant(p, { state }); MV.afterChange();
  };
  MV.act.renamePlant = (el) => {
    const p = st().plants.find((x) => x.$id === el.dataset.plant);
    UI.modal({ title: t('plant.rename'), cls: 'small', body: `<form data-form="rename" data-plant="${p.$id}" class="form"><input name="name" value="${E(p.name)}" maxlength="40" required><button class="btn block">${E(t('common.save'))}</button></form>` });
  };
  MV.form.rename = async (f) => { const p = st().plants.find((x) => x.$id === f.dataset.plant); const n = new FormData(f).get('name').trim(); if (n) await st().savePlant(p, { name: n }); UI.closeModal(); MV.afterChange(); };
  MV.act.finishPlant = async (el) => { const p = st().plants.find((x) => x.$id === el.dataset.plant); if (!(await UI.confirmDlg(t('plant.finishConfirm')))) return; const state = Object.assign({}, p.state, { finished: U.today() }); await st().savePlant(p, { state }); UI.toast('✅ ' + t('toast.finished')); MV.afterChange(); };
  MV.act.reopenPlant = async (el) => { const p = st().plants.find((x) => x.$id === el.dataset.plant); await st().savePlant(p, { state: Object.assign({}, p.state, { finished: null }) }); MV.afterChange(); };
  MV.act.deletePlant = async (el) => { const p = st().plants.find((x) => x.$id === el.dataset.plant); if (!(await UI.confirmDlg(t('plant.deleteConfirm', { name: p.name }), { danger: true, ok: t('common.delete') }))) return; await st().deletePlant(p); location.hash = '#/garden'; MV.afterChange(); };
  MV.act.delLog = async (el) => { const l = st().logs.find((x) => x.$id === el.dataset.log); if (l && (await UI.confirmDlg(t('plant.delLogConfirm'), { danger: true, ok: t('common.delete') }))) { await st().deleteLog(l); MV.afterChange(); } };
  function simpleLogModal(kind, title, withValue) {
    return (el) => {
      UI.modal({ title: t(title), body: `<form data-form="simplelog" data-plant="${el.dataset.plant}" data-kind="${kind}" class="form">
        ${withValue ? `<label>${E(t('plant.amount'))}<input name="value" placeholder="${E(t('plant.amountPh'))}"></label>` : ''}
        <label>${E(t('checkin.date'))}<input type="date" name="date" value="${U.today()}" max="${U.today()}"></label>
        <label>${E(t('checkin.note'))}<textarea name="note" rows="2"></textarea></label>
        <div class="photo-pick"><label class="btn ghost">📷 ${E(t('checkin.takePhoto'))}<input type="file" accept="image/*" capture="environment" name="photo1" hidden data-change="pickName"></label>
        <label class="btn ghost">🖼️ ${E(t('checkin.choosePhoto'))}<input type="file" accept="image/*" name="photo2" hidden data-change="pickName"></label></div><small class="muted" id="pickname"></small>
        <button class="btn block">${E(t('common.save'))}</button></form>` });
    };
  }
  MV.act.addPhoto = simpleLogModal('photo', 'plant.addPhoto');
  MV.act.addNote = simpleLogModal('note', 'plant.addNote');
  MV.act.addHarvest = simpleLogModal('harvest_entry', 'plant.addHarvest', true);
  MV.form.simplelog = async (f) => {
    const fd = new FormData(f); const p = st().plants.find((x) => x.$id === f.dataset.plant); const kind = f.dataset.kind;
    const file = (fd.get('photo1') && fd.get('photo1').size ? fd.get('photo1') : null) || (fd.get('photo2') && fd.get('photo2').size ? fd.get('photo2') : null);
    f.querySelector('button').disabled = true;
    const photoId = file ? await st().savePhoto(await U.compressImage(file)) : '';
    if (kind === 'photo' && !photoId) { UI.closeModal(); return; }
    const date = fd.get('date') || U.today();
    if (kind === 'harvest_entry' && !(p.state.done || {}).harvest) { const state = JSON.parse(JSON.stringify(p.state)); state.done = state.done || {}; state.done.harvest = date; await st().savePlant(p, { state }); }
    await st().addLog({ plantId: p.$id, type: kind, date, note: fd.get('note') || '', value: fd.get('value') || '', photoId });
    UI.closeModal(); UI.toast('✓ ' + t('toast.logged')); MV.afterChange();
  };
  MV.act.timelapse = (el) => {
    const logs = st().logsFor(el.dataset.plant).filter((l) => l.photoId); let i = 0, timer = null;
    const m = UI.modal({ title: t('plant.timelapse'), body: `<div class="tl"><img id="tl-img" alt=""><div class="tl-bar"><button class="btn sm" id="tl-play">⏸</button><input type="range" id="tl-range" min="0" max="${logs.length - 1}" value="0"><small id="tl-date"></small></div></div>` });
    const show = async (n) => { i = n; const u = await st().backend.photoUrl(logs[n].photoId); m.querySelector('#tl-img').src = u; m.querySelector('#tl-range').value = n; m.querySelector('#tl-date').textContent = U.fmtDate(logs[n].date, lang(), { day: 'numeric', month: 'short', year: 'numeric' }); };
    const play = () => { timer = setInterval(() => { if (!document.getElementById('tl-img')) return clearInterval(timer); show((i + 1) % logs.length); }, 900); };
    show(0); play();
    m.querySelector('#tl-play').onclick = (e) => { if (timer) { clearInterval(timer); timer = null; e.target.textContent = '▶'; } else { play(); e.target.textContent = '⏸'; } };
    m.querySelector('#tl-range').oninput = (e) => show(+e.target.value);
  };

  // ------------------------------------------------------------ NIEUWE PLANT
  function startState() {
    const s = S.start; const c = st().crop(s.cropId);
    if (c) { const ms = EN.methodsFor(c); if (!ms.includes(s.method)) s.method = ms[0] || 'direct'; }
    if (!s.date) s.date = U.today();
    return s;
  }
  function cropList() {
    const s = S.start; const q = s.q.toLowerCase();
    const groups = [...new Set(st().crops.filter((c) => c.enabled !== false).map((c) => c.group))];
    const list = st().crops.filter((c) => c.enabled !== false && (!s.group || c.group === s.group) && (!q || cname(c).toLowerCase().includes(q) || (c.name.nl || '').toLowerCase().includes(q) || (c.name.en || '').toLowerCase().includes(q)));
    return `<div class="crop-grid">${list.map((c) => `<button type="button" class="crop-card ${c.id === s.cropId ? 'on' : ''}" data-act="pickCrop" data-crop="${c.id}"><span>${E(c.emoji || '🌱')}</span><b>${E(cname(c))}</b>${st().seeds.some((x) => x.cropId === c.id) ? '<i title="Zaaddoos">🌰</i>' : ''}</button>`).join('') || `<p class="muted">${E(t('common.noResults'))}</p>`}</div>`;
  }
  MV.views.start = function () {
    const s = startState(); const c = st().crop(s.cropId); const groups = [...new Set(st().crops.filter((x) => x.enabled !== false).map((x) => x.group))];
    let detail = '';
    if (c) {
      const ms = EN.methodsFor(c); const seeds = st().seeds.filter((x) => x.cropId === c.id);
      const warns = EN.startWarnings(c, s.method, s.date, garden(), st().settings);
      const fake = { $id: 'preview', cropId: c.id, startDate: s.date, method: s.method, state: { done: s.date <= U.today() ? { sow: s.date } : {}, rec: {} } };
      const r = EN.compute(fake, c, ctx());
      const nb = EN.neighbors(c, active(), (cid) => st().crop(cid));
      const key = r.steps.filter((x) => ['prick', 'harden', 'transplant', 'harvest'].includes(x.key));
      detail = `<section class="card"><h2>${E(t('start.details'))}</h2><form data-form="startPlant" class="form" id="startform">
        <label>${E(t('start.name'))}<input name="name" id="st-name" value="${E(s.name)}" placeholder="${E(cname(c))}" maxlength="40" data-input="startName"></label>
        <div><b class="lbl">${E(t('start.method'))}</b><div class="radio-cards">${['indoor', 'direct'].map((m) => `<button type="button" class="rc ${s.method === m ? 'on' : ''}" ${ms.includes(m) ? '' : 'disabled'} data-act="pickMethod" data-method="${m}"><span>${m === 'indoor' ? '🏠' : '🌱'}</span><b>${E(t('method.' + m))}</b><small>${E(t('method.' + m + '.sub'))}</small></button>`).join('')}</div></div>
        <label>${E(t('start.date'))}<input type="date" name="date" value="${s.date}" data-change="startDate"></label>
        ${seeds.length ? `<div><b class="lbl">${E(t('start.seedFrom'))}</b><select name="seed" data-change="startSeed"><option value="">${E(t('start.noSeed'))}</option>${seeds.map((x) => `<option value="${x.$id}" ${s.seedId === x.$id ? 'selected' : ''}>${E([x.brand, x.variety].filter(Boolean).join(' – ') || cname(c))} (${x.qty || 0})</option>`).join('')}</select></div>` : ''}
        ${warns.map((w) => `<div class="alert mid"><p>⚠️ ${E(t(w.key, w.p))}</p></div>`).join('')}
        ${nb.bad.map((n) => `<div class="nb bad">⚠️ ${E(t('plant.nbBad', { a: n.plant.name, tag: (MV.SEED.labels[n.tag] || {})[lang()] || n.tag }))}</div>`).join('')}
        ${nb.good.slice(0, 3).map((n) => `<div class="nb good">💚 ${E(t('plant.nbGood', { a: n.plant.name, tag: (MV.SEED.labels[n.tag] || {})[lang()] || n.tag }))}</div>`).join('')}
        <div class="preview"><b class="lbl">${E(t('start.preview'))}</b>${key.map((x) => `<div class="pv"><span>${UI.phaseIcon[x.phase]}</span><b>${E(stepDesc(x))}</b><small>${E(U.fmtDate(x.due, lang(), { day: 'numeric', month: 'long' }))}${x.waiting ? ' ❄️' : ''}</small></div>`).join('')}</div>
        <button class="btn block lg" type="submit">🌱 ${E(t('start.go'))}</button></form></section>`;
    }
    return `<div class="stack"><a class="back" href="#/garden">‹ ${E(t('nav.garden'))}</a><h1>${E(t('garden.new'))}</h1>
      <section class="card"><h2>${E(t('start.pick'))}</h2>
        <input type="search" class="search" placeholder="${E(t('common.search'))}" value="${E(s.q)}" data-input="startSearch">
        <div class="chips scroll"><button class="chip ${!s.group ? 'on' : ''}" data-act="startGroup" data-group="">${E(t('common.all'))}</button>${groups.map((g) => `<button class="chip ${s.group === g ? 'on' : ''}" data-act="startGroup" data-group="${g}">${E(t('group.' + g))}</button>`).join('')}</div>
        <div id="crop-list">${cropList()}</div></section>${detail}</div>`;
  };
  MV.act.pickCrop = (el) => { S.start.cropId = el.dataset.crop; S.start.method = ''; S.start.seedId = ''; MV.render(); setTimeout(() => { const f = document.getElementById('startform'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); };
  MV.act.pickMethod = (el) => { S.start.method = el.dataset.method; MV.render({ keepScroll: true }); };
  MV.act.startGroup = (el) => { S.start.group = el.dataset.group; MV.render({ keepScroll: true }); };
  MV.inp.startSearch = (el) => { S.start.q = el.value; document.getElementById('crop-list').innerHTML = cropList(); };
  MV.inp.startName = (el) => { S.start.name = el.value; };
  MV.chg.startDate = (el) => { S.start.date = el.value || U.today(); MV.render({ keepScroll: true }); };
  MV.chg.startSeed = (el) => { S.start.seedId = el.value; };
  MV.form.startPlant = async (f) => {
    const s = S.start; const c = st().crop(s.cropId); const name = (new FormData(f).get('name') || '').trim() || cname(c);
    const state = { done: s.date <= U.today() ? { sow: s.date } : {}, rec: {}, finished: null, alert: null };
    f.querySelector('button[type=submit]').disabled = true;
    const p = await st().addPlant({ name, cropId: c.id, startDate: s.date, method: s.method, state });
    await st().addLog({ plantId: p.$id, type: 'sow', date: s.date, note: '' });
    if (s.seedId) { const seed = st().seeds.find((x) => x.$id === s.seedId); if (seed) await st().saveSeed(Object.assign({}, seed, { qty: Math.max(0, (seed.qty || 0) - 1) })); }
    S.start = { cropId: '', method: '', date: '', name: '', seedId: '', q: '', group: '' };
    UI.toast('🌱 ' + t('toast.started', { name })); MV.afterChange(); location.hash = '#/plant/' + p.$id;
  };
})();
