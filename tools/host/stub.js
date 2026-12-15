/* Nabootsing van de hoofd-app voor de 2.7-tests: dezelfde shell-structuur als app.js (zijbalk, topbalk, tabbalk met ronde knop) en dezelfde Home met scan-kaart. */
window.MV = {}; window.__toasts = []; window.__updates = 0;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
MV.util = { esc, isIOS: () => false, isStandalone: () => false, fmtDate: (iso, l, o) => new Date(iso + 'T12:00:00').toLocaleDateString(l || 'nl', o || { day: 'numeric', month: 'short' }) };
const DEF = { nl: {}, en: {}, de: {}, fr: {}, es: {} };
MV.i18n = { lang: localStorage.getItem('mv.lang') || 'nl', DEF, extend(nl, en) { Object.assign(DEF.nl, nl); Object.assign(DEF.en, en); },
  addRows(rows) { rows.forEach((r) => { DEF.de[r[0]] = r[1]; DEF.fr[r[0]] = r[2]; DEF.es[r[0]] = r[3]; }); },
  t(k, p) { let s = DEF[MV.i18n.lang][k]; if (s == null) s = DEF.en[k]; if (s == null) s = DEF.nl[k]; if (s == null) { (window.__missing = window.__missing || new Set()).add(k); s = k; } return p ? s.replace(/\{(\w+)\}/g, (m, x) => (p[x] != null ? p[x] : m)) : s; } };
// teksten die de app al had en die changelog.js hergebruikt (zoals in i18n3/i18n.js; DE/FR/ES uit de taalpakketten)
MV.i18n.extend({ 'common.close': 'Sluiten', 'ver.check': 'Controleer op updates', 'ver.update': 'Nu bijwerken', 'ver.upToDate': 'Je hebt de nieuwste versie.', 'ver.title': 'Versie & verversen', 'nav.doctor': 'Planten scanner', 'sos.title': 'Scan een plant', 'sos.sub': 'Maak een foto en ontdek welke plant het is', 'auth.logout': 'Uitloggen',
  'ver.refreshData': 'Gegevens verversen', 'ver.refreshFull': 'Volledig verversen', 'ver.current': 'Versie {v} · {date}', 'lab.story.scan.s1': 'Tik op “Scan een plant” (op Home of de ronde knop onderaan).' },
 { 'common.close': 'Close', 'ver.check': 'Check for updates', 'ver.update': 'Update now', 'ver.upToDate': 'You have the latest version.', 'ver.title': 'Version & refresh', 'nav.doctor': 'Plant scanner', 'sos.title': 'Scan a plant', 'sos.sub': 'Take a photo and find out which plant it is', 'auth.logout': 'Log out',
  'ver.refreshData': 'Refresh data', 'ver.refreshFull': 'Full refresh', 'ver.current': 'Version {v} · {date}', 'lab.story.scan.s1': 'Tap “Scan a plant” (on Home or the round button at the bottom).' });
MV.i18n.addRows([['common.close', 'Schließen', 'Fermer', 'Cerrar'], ['ver.check', 'Nach Updates suchen', 'Rechercher des mises à jour', 'Buscar actualizaciones'], ['ver.update', 'Jetzt aktualisieren', 'Mettre à jour', 'Actualizar ahora'], ['nav.doctor', 'Pflanzenscanner', 'Scanner de plantes', 'Escáner de plantas'], ['ver.title', 'Version & Aktualisierung', 'Version et actualisation', 'Versión y actualización']]);
MV.icon = (n, s) => `<svg class="ic" data-i="${n}" width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor"/></svg>`;
MV.ui = { toast(m) { window.__toasts.push(m); }, modal(o) { MV.ui.closeModal(); const el = document.createElement('div'); el.className = 'sheet-wrap'; el.id = 'modal'; el.innerHTML = `<div class="sheet-bg" data-act="closeModal"></div><div class="sheet glass-strong ${o.cls || ''}" role="dialog"><div class="sheet-head"><h2>${esc(o.title)}</h2><button class="icon-btn" data-act="closeModal" aria-label="Sluiten">x</button></div><div class="sheet-body">${o.body || ''}</div>${o.foot ? `<div class="sheet-foot">${o.foot}</div>` : ''}</div>`; document.body.appendChild(el); return el; }, closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); } };
// refresh.js-contract (2.1)
MV.refresh = { latest: null, compare(a, b) { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; },
  async checkUpdate() { window.__updates++; MV.refresh.latest = window.__remote || MV.VERSION.v; } };
MV.store = { user: { $id: 'u1', name: 'Erik', email: 'e@x.nl', labels: ['admin'] }, profile: { name: 'Erik' } };
MV.act = {}; MV.form = {}; MV.inp = {}; MV.chg = {}; MV.act.closeModal = () => MV.ui.closeModal(); MV.act.refreshFull = () => { window.__fullRefresh = (window.__fullRefresh || 0) + 1; MV.ui.closeModal(); };
const hooks = []; MV.onRender = (fn) => hooks.push(fn); MV.afterRender = function () { hooks.forEach((h) => { try { h(); } catch (e) { console.error('hook', e); } }); };
const nav = (cls, g) => [['home', 'Home'], ['garden', 'Mijn tuin'], ['discover', 'Ontdek'], ['insights', 'Inzicht'], ['settings', 'Profiel']].map(([n, l]) => `<a href="#/${n}" class="${cls} ${g === n ? 'on' : ''}"><span class="ni">${MV.icon('x', 20)}</span><span class="nl">${l}</span></a>`).join('');
const V = {
  home: () => `<div class="page"><header class="page-head"><h1 class="large-title">Goedemiddag, Erik</h1></header><section class="card wx">weer</section>
    <a class="sos" href="#/doctor"><span class="sos-ic">${MV.icon('scan', 26)}</span><span class="sos-t"><b>${esc(MV.i18n.t('sos.title'))}</b><small>${esc(MV.i18n.t('sos.sub'))}</small></span></a>
    <section class="sec"><div class="sec-head"><h2>Vandaag te doen</h2></div><div class="group"><div class="row">taak</div></div></section></div>`,
  garden: () => `<div class="page"><h1 class="large-title">Mijn tuin</h1><div class="card">kaarten</div></div>`,
  doctor: () => `<div class="page"><h1 class="large-title">Planten scanner</h1><a class="sos small" href="#/doctor?plant=p1"><span class="sos-t"><b>Noodhulp voor deze plant</b></span></a></div>`,
  settings: () => `<div class="page"><h1 class="large-title">Profiel</h1><section class="card profile-head"><div class="me-big">E</div><div><b>Erik</b></div></section>
    <section class="sec" data-ext="ver"><div class="sec-head"><h2>${esc(MV.i18n.t('ver.title'))}</h2></div><div class="card"><b>Versie ${esc(MV.VERSION.v)}</b><div class="btn-row"><button class="btn tonal" data-act="refreshData">${esc(MV.i18n.t('ver.refreshData'))}</button><button class="btn tonal" data-act="refreshFull">${esc(MV.i18n.t('ver.refreshFull'))}</button></div></div></section></div>`
};
MV.views = V; const GROUP = {};
MV.render = function () {
  const h = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); const name = h[0] || 'home'; document.body.dataset.route = name; const g = GROUP[name] || name;
  document.getElementById('app').innerHTML = `<div class="app"><aside class="side glass"><a class="brand" href="#/home">logo</a><nav>${nav('nv', g)}</nav><a class="side-sos" href="#/doctor"><span>${esc(MV.i18n.t('nav.doctor'))}</span></a><div class="side-bottom"><a class="nv" href="#/admin">Beheer</a><small class="muted">Erik</small></div></aside>
    <div class="main-wrap"><header class="topbar" id="topbar"><span>logo</span><a class="me" href="#/settings">E</a></header><main id="view" class="main">${(V[name] || V.home)(h[1])}</main></div>
    <div class="dock"><nav class="tabbar glass">${nav('tb', g)}</nav><a class="fab glass" href="#/doctor" aria-label="${esc(MV.i18n.t('nav.doctor'))}">${MV.icon('scan', 24)}</a></div></div>`;
  MV.afterRender();
};
window.addEventListener('hashchange', () => MV.render());
document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el) return; const f = MV.act[el.dataset.act]; if (f) { if (el.tagName === 'BUTTON' || el.tagName === 'A') e.preventDefault(); f(el, e); } });
