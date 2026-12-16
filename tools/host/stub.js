/* Nabootsing van de hoofd-app voor de 2.7.1-tests (zelfde publieke contracten: MV.util, MV.i18n, MV.ui.modal, MV.store, MV.onRender, data-act-klikken). */
window.MV = {}; window.__toasts = [];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
MV.util = { esc };
const DEF = { nl: {}, en: {}, de: {}, fr: {}, es: {} };
MV.i18n = { lang: localStorage.getItem('mv.lang') || 'nl', DEF, extend(nl, en) { Object.assign(DEF.nl, nl); Object.assign(DEF.en, en); }, addRows(rows) { rows.forEach((r) => { DEF.de[r[0]] = r[1]; DEF.fr[r[0]] = r[2]; DEF.es[r[0]] = r[3]; }); },
  t(k, p) { let s = DEF[MV.i18n.lang][k]; if (s == null) s = DEF.en[k]; if (s == null) s = DEF.nl[k]; if (s == null) { (window.__missing = window.__missing || new Set()).add(k); s = k; } return p ? s.replace(/\{(\w+)\}/g, (m, x) => (p[x] != null ? p[x] : m)) : s; } };
MV.i18n.extend({ 'common.close': 'Sluiten', 'ver.title': 'Versie & verversen' }, { 'common.close': 'Close', 'ver.title': 'Version & refresh' });
MV.i18n.addRows([['common.close', 'Schließen', 'Fermer', 'Cerrer'], ['ver.title', 'Version & Aktualisierung', 'Version et actualisation', 'Versión y actualización']]);
MV.icon = (n, s) => `<svg class="ic" data-i="${n}" width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor"/></svg>`;
MV.ui = { modal(o) { MV.ui.closeModal(); const el = document.createElement('div'); el.className = 'sheet-wrap'; el.id = 'modal'; el.innerHTML = `<div class="sheet-bg" data-act="closeModal"></div><div class="sheet glass-strong ${o.cls || ''}" role="dialog"><div class="sheet-head"><h2>${esc(o.title)}</h2></div><div class="sheet-body">${o.body || ''}</div>${o.foot ? `<div class="sheet-foot">${o.foot}</div>` : ''}</div>`; document.body.appendChild(el); return el; }, closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); } };
const CROPS = [
  { id: 'tomaat-rond', species: 'tomaat', name: { nl: 'Tomaat – Rond', en: 'Tomato – Round' }, emoji: '🍅', sow_indoor: [3, 4], sow_outdoor: [], transplant: [5, 6], harvest: [7, 8, 9, 10], harvest_days: 85, germ_days: 7, enabled: true },
  { id: 'sla-boter', species: 'sla', name: { nl: 'Sla – Boter', en: 'Lettuce – Butterhead' }, emoji: '🥬', sow_indoor: [2, 3], sow_outdoor: [3, 4, 5, 6, 7, 8], transplant: [4, 5, 6], harvest: [5, 6, 7, 8, 9, 10], harvest_days: 55, germ_days: 7, enabled: true },
  { id: 'sperzieboon', species: 'boon', name: { nl: 'Sperzieboon', en: 'French bean' }, emoji: '🌱', sow_indoor: [4], sow_outdoor: [5, 6, 7], transplant: [5], harvest: [7, 8], harvest_days: 60, germ_days: 8, enabled: true },
  { id: 'rode-biet', species: 'biet', name: { nl: 'Rode biet', en: 'Beetroot' }, emoji: '🌱', sow_indoor: [], sow_outdoor: [4, 5, 6, 7], transplant: [], harvest: [7, 8, 9, 10], harvest_days: 80, germ_days: 10, enabled: true },
  { id: 'plantui', species: 'ui', name: { nl: 'Plantui', en: 'Onion sets' }, emoji: '🧅', sow_indoor: [], sow_outdoor: [3, 4], transplant: [], harvest: [7, 8], harvest_days: 120, germ_days: 12, enabled: true },
  { id: 'mais-zoet', species: 'mais', name: { nl: 'Suikermais', en: 'Sweetcorn' }, emoji: '🌽', sow_indoor: [4], sow_outdoor: [5], transplant: [6], harvest: [8, 9], harvest_days: 100, germ_days: 8, enabled: true },
  { id: 'paprika-hete-peper', species: 'paprika', name: { nl: 'Paprika – Hete peper', en: 'Pepper – Hot' }, emoji: '🌶️', sow_indoor: [2, 3], sow_outdoor: [], transplant: [5, 6], harvest: [7, 8, 9, 10], harvest_days: 110, germ_days: 14, enabled: true }];
MV.store = { user: { $id: 'u1' }, crops: CROPS, settings: { frostDate: '05-15' }, crop: (id) => CROPS.find((c) => c.id === id) };
MV.cropIcon = (c, s) => `<span class="cico" style="--cs:${s || 20}px">☘</span>`;
MV.act = {}; MV.form = {}; MV.inp = {}; MV.chg = {}; MV.act.closeModal = () => MV.ui.closeModal();
const hooks = []; MV.onRender = (fn) => hooks.push(fn); MV.afterRender = function () { hooks.forEach((h) => { try { h(); } catch (e) { console.error('hook', e); } }); };
MV.views = {
  settings: () => `<div class="page"><h1 class="large-title">Profiel</h1><section class="card profile-head"><div class="me-big">E</div><b>Erik</b></section><section class="sec" data-ext="ver"><div class="sec-head"><h2>${esc(MV.i18n.t('ver.title'))}</h2></div><div class="card"><b>Versie</b></div></section><section class="sec"><div class="group"><div class="row">Uitloggen</div></div></section></div>`,
  crop: (id) => { const c = MV.store.crop(id) || CROPS[0]; return `<div class="page crop-page"><section class="card hero"><div class="hero-em">${esc(c.emoji)}</div><div class="hero-main"><h1 class="large-title">${esc(c.name.nl)}</h1></div></section></div>`; },
  home: () => '<div class="page"><h1 class="large-title">Home</h1></div>', other: () => '<div class="page"><h1 class="large-title">Elders</h1></div>'
};
MV.render = function () {
  const h = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); const name = h[0] || 'home'; document.body.dataset.route = name;
  document.getElementById('app').innerHTML = `<header class="topbar"><span>logo</span></header><main id="view" class="main">${(MV.views[name] || MV.views.other)(h[1])}</main>`; MV.afterRender();
};
window.addEventListener('hashchange', () => MV.render());
document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el) return; const f = MV.act[el.dataset.act]; if (f) { if (el.tagName === 'BUTTON' || el.tagName === 'A') e.preventDefault(); f(el, e); } });
