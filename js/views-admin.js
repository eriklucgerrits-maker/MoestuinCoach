/* views-admin.js - Beheerpaneel (CMS): gewassen, vertalingen, gebruikers, statistieken, instellingen */
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, S = MV.S, H = MV.helpers;
  const lang = () => MV.i18n.lang;
  const GROUPS = ['vruchtgewas', 'bladgewas', 'wortelgewas', 'peulvrucht', 'koolgewas', 'bolgewas', 'fruit', 'kruid'];
  const TABS = ['crops', 'translations', 'users', 'stats', 'settings'];
  const langs = () => MV.i18n.languages();
  S.adm = S.adm || { q: '', tq: '', onlyMissing: false, tLimit: 80 };

  // ---- gewas <-> rij (CSV/Excel)
  const L = (a) => (a || []).join(';'); const A = (s, num) => String(s || '').split(/[;,]/).map((x) => x.trim()).filter(Boolean).map((x) => (num ? +x : x));
  const B = (v) => /^(1|true|ja|yes|x)$/i.test(String(v).trim());
  function cropToRow(c) {
    const r = { id: c.id, species: c.species || '', tags: L(c.tags), group: c.group || '', emoji: c.emoji || '', sow_indoor: L(c.sow_indoor), sow_outdoor: L(c.sow_outdoor), transplant: L(c.transplant), harvest: L(c.harvest),
      sow_depth: c.sow_depth, germ_days: c.germ_days, germ_temp: c.germ_temp, light: c.light, prick_days: c.prick_days, transplant_days: c.transplant_days, harvest_days: c.harvest_days, water_days: c.water_days, feed_days: c.feed_days,
      prune: c.prune ? 1 : 0, support: c.support ? 1 : 0, thin: c.thin ? 1 : 0, hardiness: c.hardiness, spacing: c.spacing, sun: c.sun, soil: c.soil, good: L(c.good), bad: L(c.bad), enabled: c.enabled === false ? 0 : 1 };
    langs().forEach((l) => { r['name_' + l.code] = (c.name || {})[l.code] || ''; r['tip_' + l.code] = (c.tip || {})[l.code] || ''; r['harvest_tip_' + l.code] = (c.harvest_tip || {})[l.code] || ''; });
    return r;
  }
  const rowCols = () => ['id', 'species', 'tags', 'group', 'emoji'].concat(langs().map((l) => 'name_' + l.code), ['sow_indoor', 'sow_outdoor', 'transplant', 'harvest', 'sow_depth', 'germ_days', 'germ_temp', 'light', 'prick_days', 'transplant_days', 'harvest_days', 'water_days', 'feed_days', 'prune', 'support', 'thin', 'hardiness', 'spacing', 'sun', 'soil', 'good', 'bad'],
    langs().map((l) => 'tip_' + l.code), langs().map((l) => 'harvest_tip_' + l.code), ['enabled']);
  function rowToCrop(r, old) {
    const c = Object.assign({ name: {}, tip: {}, harvest_tip: {}, notes: {} }, old || {});
    c.id = (r.id || '').trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').slice(0, 36);
    const n = (k, d) => (r[k] === undefined || r[k] === '' ? (c[k] != null ? c[k] : d) : +String(r[k]).replace(',', '.'));
    const s = (k, d) => (r[k] === undefined || r[k] === '' ? (c[k] != null ? c[k] : d) : String(r[k]).trim());
    c.species = s('species', c.id); c.tags = r.tags !== undefined && r.tags !== '' ? A(r.tags) : (c.tags || [c.species]); c.group = s('group', 'bladgewas'); c.emoji = s('emoji', '🌱');
    ['sow_indoor', 'sow_outdoor', 'transplant', 'harvest'].forEach((k) => { if (r[k] !== undefined) c[k] = A(r[k], true).filter((m) => m >= 1 && m <= 12); else c[k] = c[k] || []; });
    c.sow_depth = n('sow_depth', 1); c.germ_days = n('germ_days', 7); c.germ_temp = s('germ_temp', '15-20'); c.light = s('light', 'any'); c.prick_days = n('prick_days', 0); c.transplant_days = n('transplant_days', 0); c.harvest_days = n('harvest_days', 60);
    c.water_days = n('water_days', 3); c.feed_days = n('feed_days', 0); ['prune', 'support', 'thin'].forEach((k) => { c[k] = r[k] !== undefined && r[k] !== '' ? B(r[k]) : !!c[k]; });
    c.hardiness = s('hardiness', 'semi'); c.spacing = s('spacing', '25 x 25'); c.sun = s('sun', 'partial'); c.soil = s('soil', 'standard'); c.good = r.good !== undefined ? A(r.good) : c.good || []; c.bad = r.bad !== undefined ? A(r.bad) : c.bad || [];
    c.enabled = r.enabled !== undefined && r.enabled !== '' ? B(r.enabled) : c.enabled !== false;
    Object.keys(r).forEach((k) => { let m; if ((m = k.match(/^name_(\w+)$/)) && r[k]) c.name[m[1]] = String(r[k]).trim(); if ((m = k.match(/^tip_(\w+)$/)) && r[k]) c.tip[m[1]] = String(r[k]).trim(); if ((m = k.match(/^harvest_tip_(\w+)$/)) && r[k]) c.harvest_tip[m[1]] = String(r[k]).trim(); });
    c.sort = old ? old.sort : (st().crops.reduce((a, x) => Math.max(a, x.sort || 0), 0) + 1);
    return c;
  }

  // ------------------------------------------------------------ SHELL
  MV.views.admin = function (tab) {
    if (!st().isAdmin) return `<div class="empty-card"><p>${E(t('admin.noAccess'))}</p><a class="btn" href="#/home">${E(t('nav.home'))}</a></div>`;
    tab = TABS.includes(tab) ? tab : 'crops';
    return `<div class="stack"><h1>⚙️ ${E(t('nav.admin'))}</h1><div class="seg scroll">${TABS.map((x) => `<a class="${x === tab ? 'on' : ''}" href="#/admin/${x}">${E(t('admin.tab.' + x))}</a>`).join('')}</div>${tabs[tab]()}</div>`;
  };
  const tabs = {};

  // ------------------------------------------------------------ GEWASSEN
  tabs.crops = function () {
    const q = S.adm.q.toLowerCase();
    const list = st().crops.filter((c) => !q || JSON.stringify(c.name).toLowerCase().includes(q) || (c.group || '').includes(q));
    const mcount = (a) => (a || []).length ? (a || []).map((m) => U.monthShort(m, lang()).slice(0, 3)).join(' ') : '–';
    return `<section class="card"><div class="toolbar"><input type="search" class="search" placeholder="${E(t('common.search'))}" value="${E(S.adm.q)}" data-input="admQ">
        <button class="btn" data-act="editCrop">＋ ${E(t('admin.newCrop'))}</button>
        <label class="btn ghost">⬆ ${E(t('admin.import'))}<input type="file" accept=".csv,.xlsx,.xls" hidden data-change="importCrops"></label>
        <button class="btn ghost" data-act="exportCrops" data-f="csv">⬇ CSV</button><button class="btn ghost" data-act="exportCrops" data-f="xlsx">⬇ Excel</button></div>
      <p class="muted">${E(t('admin.cropsCount', { n: list.length }))}</p>
      <div class="table-wrap"><table class="tbl"><thead><tr><th></th><th>${E(t('cal.crop'))}</th><th>${E(t('admin.group'))}</th><th>${E(t('cal.sow_indoor'))}</th><th>${E(t('cal.sow_outdoor'))}</th><th>${E(t('cal.harvest'))}</th><th></th></tr></thead><tbody>
        ${list.map((c) => `<tr class="${c.enabled === false ? 'off' : ''}"><td>${E(c.emoji || '')}</td><td><b>${E(H.cname(c))}</b><br><small class="muted">${E(c.id)}</small></td><td>${E(t('group.' + c.group))}</td><td>${E(mcount(c.sow_indoor))}</td><td>${E(mcount(c.sow_outdoor))}</td><td>${E(mcount(c.harvest))}</td>
          <td class="nowrap"><button class="btn sm ghost" data-act="editCrop" data-id="${E(c.id)}">✎</button> <button class="icon-btn sm" data-act="delCrop" data-id="${E(c.id)}" aria-label="${E(t('common.delete'))}">🗑</button></td></tr>`).join('')}</tbody></table></div></section>`;
  };
  MV.inp.admQ = (el) => { S.adm.q = el.value; MV.render({ keepScroll: true, keepFocus: 'admQ' }); };
  const chipsMonths = (name, sel) => `<div class="mchips" role="group" aria-label="${E(t('cal.' + name))}"><b>${E(t('cal.' + name))}</b>${Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<label class="mc"><input type="checkbox" name="${name}" value="${m}" ${(sel || []).includes(m) ? 'checked' : ''}><span>${E(U.monthShort(m, lang()).slice(0, 3))}</span></label>`).join('')}</div>`;
  const sel = (name, opts, cur, prefix) => `<select name="${name}">${opts.map((o) => `<option value="${o}" ${o === cur ? 'selected' : ''}>${E(t(prefix + o))}</option>`).join('')}</select>`;
  MV.act.editCrop = (el) => {
    const c = el.dataset.id ? st().crop(el.dataset.id) : { id: '', name: {}, tip: {}, harvest_tip: {}, group: 'bladgewas', emoji: '🌱', sow_indoor: [], sow_outdoor: [], transplant: [], harvest: [], sow_depth: 1, germ_days: 7, germ_temp: '15-20', light: 'any', prick_days: 0, transplant_days: 0, harvest_days: 60, water_days: 3, feed_days: 0, hardiness: 'semi', spacing: '25 x 25', sun: 'partial', soil: 'standard', good: [], bad: [], tags: [], enabled: true };
    const inp = (n, label, v, type, extra) => `<label>${E(label)}<input name="${n}" type="${type || 'text'}" value="${E(v == null ? '' : v)}" ${extra || ''}></label>`;
    UI.modal({ title: c.id ? H.cname(c) : t('admin.newCrop'), cls: 'wide', body: `<form data-form="crop" data-old="${E(c.id)}" class="form">
      <fieldset><legend>${E(t('admin.basics'))}</legend><div class="grid3">
        ${inp('id', 'ID', c.id, 'text', c.id ? 'readonly' : 'required pattern="[a-z0-9._\\-]+" placeholder="tomaat-rond"')}${inp('emoji', 'Emoji', c.emoji)}
        <label>${E(t('admin.group'))}<select name="group">${GROUPS.map((g) => `<option value="${g}" ${g === c.group ? 'selected' : ''}>${E(t('group.' + g))}</option>`).join('')}</select></label></div>
        ${inp('species', t('admin.species'), c.species || '')}${inp('tags', t('admin.tags'), L(c.tags))}
        <label class="chk"><input type="checkbox" name="enabled" ${c.enabled !== false ? 'checked' : ''}> ${E(t('admin.enabled'))}</label></fieldset>
      <fieldset><legend>${E(t('admin.texts'))}</legend>${langs().map((l) => `<div class="lang-block"><b>${E(l.name)}</b>${inp('name_' + l.code, t('admin.name'), (c.name || {})[l.code], 'text')}
        <label>${E(t('admin.tip'))}<textarea name="tip_${l.code}" rows="2">${E((c.tip || {})[l.code] || '')}</textarea></label><label>${E(t('admin.harvestTip'))}<textarea name="harvest_tip_${l.code}" rows="2">${E((c.harvest_tip || {})[l.code] || '')}</textarea></label></div>`).join('')}</fieldset>
      <fieldset><legend>${E(t('admin.months'))}</legend>${chipsMonths('sow_indoor', c.sow_indoor)}${chipsMonths('sow_outdoor', c.sow_outdoor)}${chipsMonths('transplant', c.transplant)}${chipsMonths('harvest', c.harvest)}</fieldset>
      <fieldset><legend>${E(t('admin.params'))}</legend><div class="grid3">
        ${inp('sow_depth', t('admin.depth'), c.sow_depth, 'number', 'step="0.1" min="0"')}${inp('germ_days', t('admin.germDays'), c.germ_days, 'number', 'min="0"')}${inp('germ_temp', t('admin.germTemp'), c.germ_temp)}
        ${inp('prick_days', t('admin.prickDays'), c.prick_days, 'number', 'min="0"')}${inp('transplant_days', t('admin.transDays'), c.transplant_days, 'number', 'min="0"')}${inp('harvest_days', t('admin.harvDays'), c.harvest_days, 'number', 'min="1"')}
        ${inp('water_days', t('admin.waterDays'), c.water_days, 'number', 'min="0"')}${inp('feed_days', t('admin.feedDays'), c.feed_days, 'number', 'min="0"')}${inp('spacing', t('admin.spacing'), c.spacing)}</div>
        <div class="grid3"><label>${E(t('admin.light'))}${sel('light', ['any', 'light', 'dark'], c.light || 'any', 'light.')}</label><label>${E(t('admin.sun'))}${sel('sun', ['full', 'partial'], c.sun, 'sun.')}</label><label>${E(t('admin.soil'))}${sel('soil', ['standard', 'rich', 'light', 'lime'], c.soil, 'soil.')}</label>
        <label>${E(t('admin.hardy'))}${sel('hardiness', ['tender', 'semi', 'hardy'], c.hardiness, 'hardy.')}</label></div>
        <div class="chk-row"><label class="chk"><input type="checkbox" name="prune" ${c.prune ? 'checked' : ''}> ${E(t('admin.prune'))}</label><label class="chk"><input type="checkbox" name="support" ${c.support ? 'checked' : ''}> ${E(t('admin.support'))}</label><label class="chk"><input type="checkbox" name="thin" ${c.thin ? 'checked' : ''}> ${E(t('admin.thin'))}</label></div></fieldset>
      <fieldset><legend>${E(t('admin.neighbors'))}</legend>${inp('good', t('plant.goodNb'), L(c.good))}${inp('bad', t('plant.badNb'), L(c.bad))}<small class="muted">${E(t('admin.nbHint'))}</small></fieldset>
      <button class="btn block lg">${E(t('common.save'))}</button></form>` });
  };
  MV.form.crop = async (f) => {
    const fd = new FormData(f); const old = st().crop(f.dataset.old); const r = {};
    for (const [k, v] of fd.entries()) { if (['sow_indoor', 'sow_outdoor', 'transplant', 'harvest'].includes(k)) continue; r[k] = v; }
    ['sow_indoor', 'sow_outdoor', 'transplant', 'harvest'].forEach((k) => { r[k] = fd.getAll(k).join(';'); });
    ['prune', 'support', 'thin', 'enabled'].forEach((k) => { r[k] = fd.get(k) ? 1 : 0; });
    if (old) r.id = old.id; if (!r.id) return UI.toast(t('admin.needId'), 'warn');
    if (!old && st().crop(r.id)) return UI.toast(t('admin.idExists'), 'warn');
    const c = rowToCrop(r, old); if (!Object.values(c.name).some(Boolean)) return UI.toast(t('admin.needName'), 'warn');
    try { await st().saveCrop(c); UI.closeModal(); UI.toast('✓ ' + t('toast.saved')); MV.afterChange(); } catch (e) { UI.toast(e.message, 'warn'); }
  };
  MV.act.delCrop = async (el) => { const c = st().crop(el.dataset.id); const used = st().plants.filter((p) => p.cropId === c.id).length; if (await UI.confirmDlg(t('admin.delCrop', { name: H.cname(c) }) + (used ? ' ' + t('admin.delUsed', { n: used }) : ''), { danger: true, ok: t('common.delete') })) { await st().deleteCrop(c.id); MV.afterChange(); } };
  MV.act.exportCrops = async (el) => {
    const rows = st().crops.map(cropToRow);
    if (el.dataset.f === 'csv') return U.download('moestuin-gewassen.csv', U.toCSV(rows, rowCols()), 'text/csv;charset=utf-8');
    try { await ensureXLSX(); const ws = XLSX.utils.json_to_sheet(rows, { header: rowCols() }); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Gewassen'); U.download('moestuin-gewassen.xlsx', new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/octet-stream' })); }
    catch (e) { UI.toast(t('admin.xlsxFail'), 'warn'); }
  };
  const ensureXLSX = async () => { if (!window.XLSX) await U.loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'); };
  MV.chg.importCrops = async (el) => {
    const f = el.files[0]; if (!f) return; let rows = [];
    try {
      if (/\.csv$/i.test(f.name)) rows = U.parseCSV(await f.text());
      else { await ensureXLSX(); const wb = XLSX.read(await f.arrayBuffer()); rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' }).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v)]))); }
    } catch (e) { return UI.toast(t('admin.importFail'), 'warn'); }
    rows = rows.filter((r) => (r.id || r.name_nl || r.name_en)); el.value = '';
    rows.forEach((r) => { if (!r.id) r.id = (r.name_nl || r.name_en); });
    const prepared = rows.map((r) => { const id = (r.id || '').trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').slice(0, 36); return { r, old: st().crop(id) }; });
    const nNew = prepared.filter((x) => !x.old).length, nUpd = prepared.length - nNew;
    if (!prepared.length) return UI.toast(t('admin.importEmpty'), 'warn');
    if (!(await UI.confirmDlg(t('admin.importConfirm', { n: nNew, u: nUpd }), { ok: t('admin.import') }))) return;
    let ok = 0; for (const x of prepared) { try { if (x.old) Object.keys(x.r).forEach((k) => { if (x.r[k] === '') delete x.r[k]; }); /* lege cel = ongewijzigd */ await st().saveCrop(rowToCrop(x.r, x.old)); ok++; } catch (e) { console.warn(e); } }
    UI.toast(t('admin.imported', { n: ok })); MV.afterChange();
  };

  // ------------------------------------------------------------ VERTALINGEN
  tabs.translations = function () {
    const keys = MV.i18n.allKeys(); const q = S.adm.tq.toLowerCase(); const ls = langs();
    let rows = keys.filter((k) => !q || k.toLowerCase().includes(q) || ls.some((l) => (MV.i18n.raw(l.code, k) || '').toLowerCase().includes(q)));
    if (S.adm.onlyMissing) rows = rows.filter((k) => ls.some((l) => !MV.i18n.raw(l.code, k)));
    const total = rows.length; rows = rows.slice(0, S.adm.tLimit);
    return `<section class="card"><div class="toolbar"><input type="search" class="search" placeholder="${E(t('admin.tSearch'))}" value="${E(S.adm.tq)}" data-input="admTq"><label class="chk"><input type="checkbox" data-change="admMissing" ${S.adm.onlyMissing ? 'checked' : ''}> ${E(t('admin.onlyMissing'))}</label></div>
      <h3>${E(t('admin.languages'))}</h3><div class="chips">${ls.map((l) => `<span class="chip">${E(l.name)} (${E(l.code)})${['nl', 'en'].includes(l.code) ? '' : ` <button class="x" data-act="delLang" data-c="${E(l.code)}" aria-label="${E(t('common.delete'))}">✕</button>`}</span>`).join('')}</div>
      <form data-form="addLang" class="form inline"><input name="code" placeholder="de" maxlength="5" required pattern="[a-z]{2,5}"><input name="name" placeholder="Deutsch" required><button class="btn sm">＋ ${E(t('admin.addLang'))}</button></form>
      <p class="muted">${E(t('admin.langHint'))}</p>
      <div class="table-wrap"><table class="tbl tr"><thead><tr><th>${E(t('admin.key'))}</th>${ls.map((l) => `<th>${E(l.name)}</th>`).join('')}</tr></thead><tbody>
        ${rows.map((k) => `<tr><td><small class="muted">${E(k)}</small></td>${ls.map((l) => { const v = MV.i18n.raw(l.code, k) || ''; const ov = MV.i18n.isOverride(l.code, k); return `<td><textarea rows="1" class="${v ? '' : 'missing'} ${ov ? 'ov' : ''}" data-change="saveTr" data-k="${E(k)}" data-l="${E(l.code)}" placeholder="${E(MV.i18n.raw('nl', k) || '')}">${E(v)}</textarea></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
      ${total > rows.length ? `<button class="btn ghost block" data-act="trMore">${E(t('common.more'))} (${total - rows.length})</button>` : ''}</section>`;
  };
  MV.inp.admTq = (el) => { S.adm.tq = el.value; MV.render({ keepScroll: true, keepFocus: 'admTq' }); };
  MV.chg.admMissing = (el) => { S.adm.onlyMissing = el.checked; MV.render({ keepScroll: true }); };
  MV.act.trMore = () => { S.adm.tLimit += 120; MV.render({ keepScroll: true }); };
  MV.chg.saveTr = async (el) => {
    const k = el.dataset.k, l = el.dataset.l; const ex = st().translations.find((x) => x.key === k); const vals = Object.assign({}, ex ? ex.values : {});
    const v = el.value.trim(); if (v) vals[l] = v; else delete vals[l];
    try { await st().saveTranslation(k, vals); el.classList.remove('missing'); el.classList.add('ov'); UI.toast('✓', 'ok'); } catch (e) { UI.toast(e.message, 'warn'); }
  };
  MV.form.addLang = async (f) => {
    const fd = new FormData(f); const code = fd.get('code').trim().toLowerCase(); if (langs().some((l) => l.code === code)) return UI.toast(t('admin.idExists'), 'warn');
    await st().saveSettings({ languages: langs().concat([{ code, name: fd.get('name').trim() }]) }); UI.toast('✓ ' + t('toast.saved')); MV.render({ keepScroll: true });
  };
  MV.act.delLang = async (el) => { if (await UI.confirmDlg(t('admin.delLang'), { danger: true, ok: t('common.delete') })) { await st().saveSettings({ languages: langs().filter((l) => l.code !== el.dataset.c) }); MV.render({ keepScroll: true }); } };

  // ------------------------------------------------------------ GEBRUIKERS
  tabs.users = function () {
    const ps = st().admin.profiles.slice().sort((a, b) => String(b.$createdAt).localeCompare(String(a.$createdAt)));
    return `<section class="card"><div class="sec-head"><h2>${E(t('admin.users', { n: ps.length }))}</h2><button class="btn ghost" data-act="exportUsers">⬇ CSV</button></div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>${E(t('auth.name'))}</th><th>${E(t('auth.email'))}</th><th>${E(t('settings.location'))}</th><th>${E(t('settings.garden'))}</th><th>${E(t('settings.language'))}</th><th>${E(t('admin.joined'))}</th></tr></thead><tbody>
      ${ps.map((p) => `<tr><td><b>${E(p.name)}</b></td><td>${E(p.email)}</td><td>${E(p.region)}</td><td>${E(t('garden.' + p.garden))}</td><td>${E(p.lang)}</td><td>${E(U.fmtDate((p.$createdAt || '').slice(0, 10), lang(), { day: 'numeric', month: 'short', year: 'numeric' }))}</td></tr>`).join('') || `<tr><td colspan="6" class="muted">${E(t('common.noResults'))}</td></tr>`}</tbody></table></div>
      <p class="muted">${E(t('admin.usersHint'))}</p></section>`;
  };
  MV.act.exportUsers = () => U.download('gebruikers.csv', U.toCSV(st().admin.profiles.map((p) => ({ name: p.name, email: p.email, region: p.region, garden: p.garden, lang: p.lang, joined: (p.$createdAt || '').slice(0, 10) })), ['name', 'email', 'region', 'garden', 'lang', 'joined']), 'text/csv;charset=utf-8');

  // ------------------------------------------------------------ STATISTIEKEN
  const STOP = new Set('de het een en van in op is dat die te met voor niet zijn mijn heb ik er aan maar ook als dan wat bij naar om dit zo hij ze je the a an and of in on is that to with for not my have it are as at this i'.split(' '));
  function topN(arr, n) { const m = {}; arr.forEach((x) => { if (x) m[x] = (m[x] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n); }
  const bars = (rows, label) => { const mx = Math.max(1, ...rows.map((r) => r[1])); return rows.length ? rows.map(([k, v]) => `<div class="hbar"><span>${E(label ? label(k) : k)}</span><i style="width:${(v / mx) * 100}%"></i><b>${v}</b></div>`).join('') : `<p class="muted">${E(t('admin.noData'))}</p>`; };
  tabs.stats = function () {
    const q = st().admin.queries; const since = U.addDays(U.today(), -30); const recent = q.filter((x) => (x.$createdAt || '').slice(0, 10) >= since);
    const words = [].concat(...q.map((x) => String(x.question || '').toLowerCase().replace(/[^a-zà-ÿ\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w))));
    const plants = (st().admin.plants && st().admin.plants.length ? st().admin.plants : st().plants);
    return `<div class="grid stats"><section class="card kpi"><small>${E(t('admin.kUsers'))}</small><b>${st().admin.profiles.length}</b></section><section class="card kpi"><small>${E(t('admin.kPlants'))}</small><b>${plants.length}</b></section>
      <section class="card kpi"><small>${E(t('admin.kQueries'))}</small><b>${q.length}</b></section><section class="card kpi"><small>${E(t('admin.kQ30'))}</small><b>${recent.length}</b></section></div>
      <div class="cols"><section class="card"><h2>${E(t('admin.topQuestions'))}</h2>${bars(topN(words, 12))}</section>
      <section class="card"><h2>${E(t('admin.topCategories'))}</h2>${bars(topN(q.map((x) => x.category), 8), (k) => t('cat.' + k))}<h3>${E(t('admin.topDiagnoses'))}</h3>${bars(topN(q.map((x) => x.diagnosis), 6))}</section></div>
      <div class="cols"><section class="card"><h2>${E(t('admin.topCrops'))}</h2>${bars(topN(q.map((x) => x.cropId), 8), (k) => H.cname(st().crop(k) || { name: { nl: k } }))}</section>
      <section class="card"><h2>${E(t('admin.popularCrops'))}</h2>${bars(topN(plants.map((p) => p.cropId), 8), (k) => H.cname(st().crop(k) || { name: { nl: k } }))}</section></div>`;
  };

  // ------------------------------------------------------------ INSTELLINGEN
  tabs.settings = function () {
    const s = st().settings;
    return `<section class="card"><h2>${E(t('admin.climate'))}</h2><form data-form="admSettings" class="form"><p class="muted">${E(t('admin.climateHint'))}</p>
      <div class="two"><label>${E(t('admin.frostDate'))}<input name="frostDate" value="${E(s.frostDate)}" pattern="\\d\\d-\\d\\d" placeholder="05-15"></label><label>${E(t('admin.kasDate'))}<input name="kasDate" value="${E(s.kasDate)}" pattern="\\d\\d-\\d\\d" placeholder="04-15"></label></div>
      <button class="btn">${E(t('common.save'))}</button></form></section>
      <section class="card"><h2>${E(t('admin.data'))}</h2><div class="row-btns"><button class="btn ghost" data-act="exportAll">⬇ ${E(t('admin.exportAll'))}</button>${st().mode() === 'local' ? `<button class="btn ghost" data-act="reseed">${E(t('admin.reseed'))}</button>` : ''}</div></section>`;
  };
  MV.form.admSettings = async (f) => { const fd = new FormData(f); await st().saveSettings({ frostDate: fd.get('frostDate').trim() || '05-15', kasDate: fd.get('kasDate').trim() || '04-15' }); UI.toast('✓ ' + t('toast.saved')); MV.afterChange(); };
  MV.act.exportAll = () => U.download('moestuin-beheer-export.json', JSON.stringify({ crops: st().crops, translations: st().translations, settings: st().settings, profiles: st().admin.profiles, queries: st().admin.queries }, null, 1), 'application/json');
  MV.act.reseed = async () => { if (await UI.confirmDlg(t('admin.reseedConfirm'), { danger: true, ok: t('admin.reseed') })) { localStorage.removeItem('mv.l.crops'); location.reload(); } };
})();
