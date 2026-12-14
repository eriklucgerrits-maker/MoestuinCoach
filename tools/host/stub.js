/* Nabootsing van de hoofd-app (alleen voor testen van de nieuwe modules). Gebruikt dezelfde publieke contracten als de echte app. */
window.MV = {};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
MV.util = { esc, isIOS: () => false, isStandalone: () => false, debounce: (f) => f, jparse: (s, d) => { try { return JSON.parse(s); } catch (e) { return d; } },
  toISO: (d) => d.toISOString().slice(0, 10), today: () => new Date().toISOString().slice(0, 10), diffDays: (a, b) => Math.round((new Date(a) - new Date(b)) / 864e5),
  fmtDate: (iso, l, o) => new Date(iso + 'T12:00:00').toLocaleDateString(l || 'nl', o || { day: 'numeric', month: 'short' }),
  blobToDataURL: (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); }),
  compressImage: (file, maxPx = 1024, q = 0.8) => new Promise((resolve, reject) => { const url = URL.createObjectURL(file); const img = new Image(); img.onload = () => { const r = Math.min(1, maxPx / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob((b) => { URL.revokeObjectURL(url); resolve(b); }, 'image/jpeg', q); }; img.onerror = reject; img.src = url; }) };
MV.CONFIG = { appwrite: { endpoint: 'http://localhost:8765/v1', projectId: 't', doctorFunctionId: 'plant-doctor' } };
const DEF = { nl: {}, en: {} };
MV.i18n = { lang: 'nl', extend(nl, en) { Object.assign(DEF.nl, nl); Object.assign(DEF.en, en); }, t(k, p) { let s = DEF[MV.i18n.lang][k]; if (s == null) { (window.__missing = window.__missing || new Set()).add(k); s = k; } return p ? s.replace(/\{(\w+)\}/g, (m, x) => (p[x] != null ? p[x] : m)) : s; }, DEF };
MV.icon = (n, s) => `<svg class="ic" data-i="${n}" width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor"/></svg>`;
MV.ui = {
  toast(msg, kind) { let c = document.getElementById('toasts'); if (!c) { c = document.createElement('div'); c.id = 'toasts'; document.body.appendChild(c); } const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = msg; c.appendChild(el); (window.__toasts = window.__toasts || []).push(msg); setTimeout(() => el.remove(), 3000); },
  confirmDlg(msg) { window.__confirm = msg; return Promise.resolve(window.__confirmAnswer !== false); },
  avatar: () => '<svg class="av" width="44" height="44"></svg>', bar: (p) => `<div class="bar"><i style="width:${Math.round(p * 100)}%"></i><span>${Math.round(p * 100)}%</span></div>`,
  modal() {}, closeModal() {}
};
// echte execFunction-logica uit store.js (zelfde contract: gooit bij status >= 400)
MV.store = {
  user: { $id: 'u1', name: 'Test', labels: ['admin'] }, isAdmin: true, profile: { lat: 52.7, lon: 5.29 }, plants: [{ $id: 'p1', name: 'Tommie', cropId: 'tomaat-rond', startDate: '2027-04-01', state: {} }], logs: [],
  crops: [
    { id: 'tomaat-rond', species: 'tomaat', name: { nl: 'Tomaat – Rond', en: 'Tomato – Round' }, emoji: '🍅', sort: 1, enabled: true, group: 'vruchtgewas' },
    { id: 'tomaat-cherry', species: 'tomaat', name: { nl: 'Tomaat – Cherry', en: 'Tomato – Cherry' }, emoji: '🍅', sort: 2, enabled: true, group: 'vruchtgewas' },
    { id: 'broccoli', species: 'broccoli', name: { nl: 'Broccoli', en: 'Broccoli' }, emoji: '🥦', sort: 3, enabled: true, group: 'koolgewas' },
    { id: 'bloemkool', species: 'bloemkool', name: { nl: 'Bloemkool', en: 'Cauliflower' }, emoji: '🥦', sort: 4, enabled: true, group: 'koolgewas' },
    { id: 'aardbei', species: 'aardbei', name: { nl: 'Aardbei', en: 'Strawberry' }, emoji: '🍓', sort: 5, enabled: true, group: 'fruit' },
    { id: 'uit', species: 'tomaat', name: { nl: 'Uitgeschakeld', en: 'Disabled' }, emoji: '🍅', sort: 6, enabled: false, group: 'vruchtgewas' }],
  mode: () => window.__mode || 'appwrite', labsEnabled: () => true, crop(id) { return this.crops.find((c) => c.id === id); }, logsFor: () => [],
  async loadPublic() { window.__loads = (window.__loads || 0) + 1; if (window.__failLoad) throw new Error('boom'); }, async loadUserData() { window.__uloads = (window.__uloads || 0) + 1; },
  logQuery(q) { (window.__queries = window.__queries || []).push(q); }, async addLog(l) { (window.__logs = window.__logs || []).push(l); }, async savePhoto() { return 'ph1'; }, async savePlant() {},
  backend: { get kind() { return window.__mode || 'appwrite'; }, async execFunction(fid, payload) {
    const res = await fetch(`http://localhost:8765/v1/functions/${fid}/executions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body: JSON.stringify(payload), async: false, method: 'POST', path: '/', headers: { 'content-type': 'application/json' } }) });
    const txt = await res.text(); let j = {}; try { j = JSON.parse(txt); } catch (e) { j = { message: txt }; }
    if (!res.ok) { const e = new Error(j.message || res.statusText); e.code = res.status; e.type = j.type; throw e; }
    if (j.responseStatusCode && j.responseStatusCode >= 400) throw new Error(j.responseBody || 'function error');
    try { return JSON.parse(j.responseBody); } catch (e) { return {}; } } }
};
MV.helpers = { cname: (c) => c.name[MV.i18n.lang] || c.name.en, calc: () => ({ stage: 2, mood: 'happy', phase: 'care' }), active() { return MV.store.plants; }, garden: () => 'bak',
  titleRow: (t, r) => `<div class="title-row"><h1 class="large-title" data-title="${esc(t)}">${esc(t)}</h1>${r || ''}</div>` };
MV.S = { doc: { plantId: '', cropId: '', blob: null, prev: '', question: '', result: null, loading: false }, cache: new Map(), weather: null };
MV.ai = { mode: () => (MV.store.mode() === 'appwrite' ? 'proxy' : 'demo'), parse(text) { const m = String(text || '').match(/\{[\s\S]*\}/); if (!m) throw new Error('no json'); const j = JSON.parse(m[0]);
  return { diagnosis: j.diagnosis || '', category: j.category || 'other', severity: j.severity || 'low', confidence: +j.confidence || 0, cause: j.cause || '', steps: j.steps || [], prevention: j.prevention || '' }; },
  demo: (o) => ({ demo: true, diagnosis: 'Demo: ' + (o.question || ''), category: 'other', severity: 'low', confidence: 0.5, cause: 'c', steps: ['a'], prevention: '' }), async analyze() { throw new Error('direct'); } };
MV.views = {
  settings: () => '<div class="page"><h1 class="large-title">Profiel</h1><section class="sec"><div class="card">instellingen</div></section></div>',
  admin: (tab) => `<div class="page wide"><div class="title-row"><h1 class="large-title">Beheer</h1></div><div class="seg scroll"><a href="#/admin/crops">Groenten</a><a href="#/admin/settings">Instellingen</a></div><section class="card">tab ${tab || 'crops'}</section></div>`,
  start: () => '<div class="page"><div class="title-row"><h1 class="large-title">Nieuwe plant</h1></div><section class="card">kies</section></div>',
  testlab: () => '<div class="page testlab"><div class="title-row"><h1 class="large-title">Testlab</h1></div><section class="card">lab</section></div>',
  home: () => '<div class="page"><div class="title-row"><h1 class="large-title">Home</h1></div>' + Array.from({ length: 30 }, (_, i) => `<div class="card">kaart ${i}</div>`).join('') + '</div>'
};
MV.act = {}; MV.form = {}; MV.inp = {}; MV.chg = {};
MV.render = function (o) {
  o = o || {}; const y = window.scrollY; const h = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); const name = h[0] || 'home'; document.body.dataset.route = name;
  const v = MV.views[name] || MV.views.home; window.__renders = (window.__renders || 0) + 1;
  document.getElementById('app').innerHTML = `<header class="topbar glass"><div class="tb-l">logo</div><div class="tb-r"><button class="icon-btn glass" data-act="toggleTheme">T</button><a class="me" href="#/settings">T</a></div></header><main id="view" class="main">${v(h[1])}</main>`;
  window.scrollTo(0, o.keepScroll ? y : 0); MV.afterRender();
};
MV.afterRender = function () { window.__afterRender = (window.__afterRender || 0) + 1; };
MV.afterChange = function (o) { if (!(o && o.noRender)) MV.render({ keepScroll: true }); };
MV.loadWeather = async function () { window.__weather = (window.__weather || 0) + 1; };
window.addEventListener('hashchange', () => MV.render());
document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el) return; const f = MV.act[el.dataset.act]; if (f) { if (el.tagName === 'BUTTON' || el.tagName === 'A') e.preventDefault(); f(el, e); } });
document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-form]'); if (f) { e.preventDefault(); const h = MV.form[f.dataset.form]; if (h) Promise.resolve(h(f, e)).catch((err) => { console.error(err); MV.ui.toast(err.message || 'Error', 'warn'); }); } });
document.addEventListener('input', (e) => { const el = e.target.closest('[data-input]'); if (el && MV.inp[el.dataset.input]) MV.inp[el.dataset.input](el, e); });
document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && MV.chg[el.dataset.change]) MV.chg[el.dataset.change](el, e); });
document.addEventListener('DOMContentLoaded', () => { MV.i18n.extend({ 'common.close': 'Sluiten', 'ai.crop': 'Gewas', 'ai.phase': 'Groeifase', 'ai.days': 'Dagen sinds zaaien', 'ai.question': 'Vraag', 'ai.noQuestion': 'Geen vraag', 'doctor.confidence': 'Zekerheid: {n}%' }, { 'common.close': 'Close', 'ai.crop': 'Crop', 'doctor.confidence': 'Confidence: {n}%' }); MV.render(); });
