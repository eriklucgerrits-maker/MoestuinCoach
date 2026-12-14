/* views-catalog.js - Ontdek: kalender + gewassen-kennisbank, en de gewas-detailpagina */
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, EN = MV.engine, S = MV.S, H = MV.helpers, ic = MV.icon;
  const lang = () => MV.i18n.lang; const cname = (c) => H.cname(c);
  S.cat = S.cat || { q: '', group: '', easy: false, now: false, month: 0, matrix: false };
  const famName = (k) => { const f = (MV.SEED.families || {})[k]; return f ? (f[lang()] || f.en) : k; };

  // ============================================================ ONTDEK
  MV.views.discover = function (arg) {
    const tab = arg === 'crops' ? 'crops' : 'calendar';
    return `<div class="page wide">${H.titleRow(t('nav.discover'))}<div class="seg"><a class="${tab === 'calendar' ? 'on' : ''}" href="#/discover/calendar">${E(t('nav.calendar'))}</a><a class="${tab === 'crops' ? 'on' : ''}" href="#/discover/crops">${E(t('catalog.crops'))} <small>${st().crops.filter((c) => c.enabled !== false).length}</small></a></div>
      ${tab === 'calendar' ? calendarTab() : cropsTab()}</div>`;
  };
  function calendarTab() {
    const cur = U.monthNow(); const m = S.cat.month || cur; const mc = EN.monthCrops(st().crops, m);
    const secs = [['sow_indoor', 'pot', 'indoor'], ['sow_outdoor', 'seed', 'direct'], ['transplant', 'plant-in', ''], ['harvest', 'basket', '']];
    const frostNote = (m === 4 || m === 5) && mc.transplant.length ? `<div class="note mid">${ic('snow', 18)}<p>${E(t('cal.frostNote', { date: U.fmtDate(EN.frostLimit(U.yearNow(), H.garden(), st().settings), lang(), { day: 'numeric', month: 'long' }) }))}</p></div>` : '';
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const mat = S.cat.matrix ? `<div class="matrix-wrap"><table class="matrix"><thead><tr><th>${E(t('cal.crop'))}</th>${months.map((x) => `<th class="${x === m ? 'cur' : ''}">${E(U.monthShort(x, lang()))}</th>`).join('')}</tr></thead><tbody>${st().crops.filter((c) => c.enabled !== false).map((c) => `<tr><th><a href="#/crop/${c.id}">${H.cropLabel(c)}</a></th>${months.map((x) => `<td class="${x === m ? 'cur' : ''}">${EN.cellCode(c, x).map((k) => `<i class="mx-${k}">${k}</i>`).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="legend"><i class="mx-V">V</i> ${E(t('cal.sow_indoor'))} <i class="mx-Z">Z</i> ${E(t('cal.sow_outdoor'))} <i class="mx-U">U</i> ${E(t('cal.transplant'))} <i class="mx-O">O</i> ${E(t('cal.harvest'))}</p>` : '';
    return `<p class="muted">${E(t('cal.question'))}</p>
      <div class="mpills" role="tablist">${months.map((x) => `<button class="${x === m ? 'on' : ''} ${x === cur ? 'now' : ''}" data-act="calMonth" data-m="${x}">${E(U.monthShort(x, lang()))}</button>`).join('')}</div>${frostNote}
      ${secs.map(([k, i, meth]) => `<section class="card"><div class="sec-head"><h2>${ic(i, 18)} ${E(t('cal.' + k))}</h2><span class="muted">${mc[k].length}</span></div>
        ${mc[k].length ? `<div class="chips">${mc[k].map((c) => `<a class="chip crop" href="${meth ? `#/start?crop=${c.id}&method=${meth}` : `#/crop/${c.id}`}"><span class="em">${E(c.emoji || '🌱')}</span>${E(cname(c))}</a>`).join('')}</div>` : `<p class="muted">${E(t('cal.none'))}</p>`}</section>`).join('')}
      <button class="btn tonal" data-act="calMatrix">${ic('grid', 16)}<span>${E(t(S.cat.matrix ? 'cal.hideYear' : 'cal.showYear'))}</span></button>${mat}`;
  }
  MV.act.calMonth = (el) => { S.cat.month = +el.dataset.m; MV.render({ keepScroll: true }); };
  MV.act.calMatrix = () => { S.cat.matrix = !S.cat.matrix; MV.render({ keepScroll: true }); };

  function miniSeason(c) { return `<div class="mini-season" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => { const m = i + 1; const s = (c.sow_indoor || []).includes(m) || (c.sow_outdoor || []).includes(m); const h = (c.harvest || []).includes(m); return `<i class="${s ? 's' : ''} ${h ? 'h' : ''} ${m === U.monthNow() ? 'cur' : ''}"></i>`; }).join('')}</div>`; }
  function cropGrid() {
    const f = S.cat; const q = f.q.toLowerCase(); const m = U.monthNow();
    const list = st().crops.filter((c) => c.enabled !== false && (!f.group || c.group === f.group) && (!f.easy || c.difficulty === 1) && (!f.now || (c.sow_indoor || []).includes(m) || (c.sow_outdoor || []).includes(m)) &&
      (!q || (c.name.nl || '').toLowerCase().includes(q) || (c.name.en || '').toLowerCase().includes(q) || cname(c).toLowerCase().includes(q)));
    return list.length ? `<div class="grid cards">${list.map((c) => `<a class="card ccard" href="#/crop/${c.id}"><span class="cc-em">${E(c.emoji || '🌱')}</span><div class="cc-main"><b>${E(cname(c))}</b><small class="muted">${E(t('group.' + c.group))}</small>${UI.diffDots(c.difficulty || 2)}</div>${miniSeason(c)}</a>`).join('')}</div>` : `<p class="muted center">${E(t('common.noResults'))}</p>`;
  }
  function cropsTab() {
    const f = S.cat; const groups = [...new Set(st().crops.filter((x) => x.enabled !== false).map((x) => x.group))];
    return `<input type="search" class="search" placeholder="${E(t('common.search'))}" value="${E(f.q)}" data-input="catSearch">
      <div class="chips scroll"><button class="chip ${!f.group ? 'on' : ''}" data-act="catGroup" data-group="">${E(t('common.all'))}</button>${groups.map((g) => `<button class="chip ${f.group === g ? 'on' : ''}" data-act="catGroup" data-group="${g}">${E(t('group.' + g))}</button>`).join('')}</div>
      <div class="chips"><button class="chip ${f.now ? 'on' : ''}" data-act="catNow">${ic('sprout', 14)}<span>${E(t('catalog.now'))}</span></button><button class="chip ${f.easy ? 'on' : ''}" data-act="catEasy">${ic('star', 14)}<span>${E(t('catalog.easy'))}</span></button></div>
      <p class="legend2"><span class="sw s"></span>${E(t('catalog.legendSow'))} <span class="sw h"></span>${E(t('catalog.legendHarvest'))}</p><div id="crop-grid">${cropGrid()}</div>`;
  }
  MV.inp.catSearch = (el) => { S.cat.q = el.value; document.getElementById('crop-grid').innerHTML = cropGrid(); };
  MV.act.catGroup = (el) => { S.cat.group = el.dataset.group; MV.render({ keepScroll: true }); };
  MV.act.catNow = () => { S.cat.now = !S.cat.now; MV.render({ keepScroll: true }); };
  MV.act.catEasy = () => { S.cat.easy = !S.cat.easy; MV.render({ keepScroll: true }); };

  // ============================================================ GEWAS-DETAIL
  MV.views.crop = function (id) {
    const c = st().crop(id); if (!c) return `<div class="page">${UI.empty('alert', t('plant.notFound'), '', `<a class="btn" href="#/discover/crops">${E(t('catalog.crops'))}</a>`)}</div>`;
    const tx = (o) => (o && (o[lang()] || o.en || o.nl)) || ''; const fam = MV.SEED.families && MV.SEED.families[c.family]; const mine = st().plants.filter((p) => p.cropId === c.id && !(p.state && p.state.finished)).length;
    const fact = (i, label, val) => `<div class="fact">${ic(i, 18)}<div><small class="muted">${E(label)}</small><b>${E(val)}</b></div></div>`;
    const phases = ['germination', 'pricking', 'hardening', 'transplant', 'care', 'harvest'].filter((x) => (x !== 'pricking' || c.prick_days) && (x !== 'hardening' || c.transplant_days) && (x !== 'transplant' || (c.sow_indoor || []).length));
    return `<div class="page crop-page">
      <section class="card hero"><div class="hero-em">${E(c.emoji || '🌱')}</div><div class="hero-main"><div class="title-row"><h1 class="large-title" data-title="${E(cname(c))}">${E(cname(c))}</h1>${st().isAdmin ? `<button class="icon-btn" data-act="editCrop" data-id="${c.id}" aria-label="${E(t('common.edit'))}">${ic('pencil', 18)}</button>` : ''}</div>
        <div class="pc-chips"><span class="chip">${E(t('group.' + c.group))}</span><span class="chip">${UI.diffDots(c.difficulty || 2)}<span>${E(t('crop.diff.' + (c.difficulty || 2)))}</span></span>${mine ? `<span class="chip tint">${ic('sprout', 14)}<span>${E(t('crop.inGarden', { n: mine }))}</span></span>` : ''}</div>
        <p>${E(tx(c.intro))}</p>${c.desc && tx(c.desc) ? `<p class="muted">${E(tx(c.desc))}</p>` : ''}</div></section>
      <div class="cta"><a class="btn" href="#/start?crop=${c.id}">${ic('sprout', 18)}<span>${E(t('crop.start'))}</span></a><button class="btn tonal" data-act="editSeed" data-crop="${c.id}">${ic('jar', 18)}<span>${E(t('crop.addSeeds'))}</span></button></div>
      <section class="card"><h2>${E(t('crop.season'))}</h2>${UI.seasonBar(c, U.monthNow())}<p class="legend">${ic('sprout', 13)} ${E(t('cal.sow_indoor'))} · ${ic('seed', 13)} ${E(t('cal.sow_outdoor'))} · ${ic('plant-in', 13)} ${E(t('cal.transplant'))} · ${ic('basket', 13)} ${E(t('cal.harvest'))}</p></section>
      <section class="card"><h2>${E(t('crop.facts'))}</h2><div class="facts-grid">
        ${fact('seed', t('crop.germ'), `${c.germ_days} ${t('unit.days')} · ${c.germ_temp} °C`)}${fact('chevron-d', t('crop.depth'), `${c.sow_depth} cm`)}${fact('grid', t('crop.spacing'), `${c.spacing} cm`)}${fact('sun', t('crop.sun'), t('sun.' + c.sun))}
        ${fact('pot', t('crop.soil'), `${t('soil.' + c.soil)}${c.ph ? ' · pH ' + c.ph : ''}`)}${fact('leaf', t('crop.feeder'), t('feeder.' + (c.feeder || 'medium')))}${fact('pot', t('crop.pot'), c.pot_l ? `${c.pot_l} L` : t('crop.noPot'))}${fact('basket', t('crop.yield'), tx(c.yield) || '–')}
        ${fact('clock', t('crop.daysHarvest'), `± ${c.harvest_days} ${t('unit.days')}`)}${fact('refresh', t('crop.succ'), c.succession ? t('crop.succEvery', { n: c.succession }) : '–')}${fact('thermo', t('crop.frost'), t('hardy.s.' + c.hardiness))}${fact('drop', t('crop.water'), t('plant.everyDays', { n: c.water_days }))}</div></section>
      <div class="cols"><div class="stack"><section class="card"><h2>${E(t('plant.tips'))}</h2>${phases.map((x) => `<details class="acc" ${x === 'germination' ? 'open' : ''}><summary>${MV.phaseIcon(x, 18)}<span>${E(t('phase.' + x))}</span>${ic('chevron-d', 16)}</summary><ul>${EN.tips(c, x, H.garden()).map((s) => `<li>${E(s)}</li>`).join('')}</ul></details>`).join('')}</section>
        ${fam ? `<section class="card"><h2>${E(t('crop.rotation'))}</h2><p>${E(t('crop.family', { name: famName(c.family) }))}</p><p class="muted">${fam.rot ? E(t('crop.rotationText', { n: fam.rot })) : E(t('crop.rotationNone'))}</p></section>` : ''}</div>
        <div class="stack"><section class="card"><h2>${ic('bug', 18)} ${E(t('plant.problems'))}</h2>${H.problemsHtml(c)}</section><section class="card"><h2>${E(t('plant.neighbors'))}</h2><div class="nb-lists"><div><b>${ic('heart', 14)} ${E(t('plant.goodNb'))}</b><p>${E((c.good || []).map(H.tagName).join(', ') || '–')}</p></div><div><b>${ic('alert', 14)} ${E(t('plant.badNb'))}</b><p>${E((c.bad || []).map(H.tagName).join(', ') || '–')}</p></div></div></section>
        <section class="card"><h2>${E(t('crop.kitchen'))}</h2><div class="group flat">${[['basket', 'crop.harvestTip', tx(c.harvest_tip)], ['jar', 'crop.storage', tx(c.storage)], ['leaf', 'crop.use', tx(c.use)], ['sparkle', 'crop.fun', tx(c.fun)]].filter((x) => x[2]).map(([i, k, v]) => `<div class="row"><span class="row-ic">${ic(i, 18)}</span><div class="row-main"><small class="muted">${E(t(k))}</small><p>${E(v)}</p></div></div>`).join('')}</div></section></div></div></div>`;
  };
})();
