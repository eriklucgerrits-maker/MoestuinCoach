/* Nabootsing van de hoofd-app (alleen om de nieuwe modules te testen). Zelfde publieke contracten en dezelfde HTML-structuur als de echte app. */
window.MV = {}; window.__photos = {}; window.__deleted = []; window.__reqs = []; window.__downloads = []; window.__toasts = [];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const toISO = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fromISO = (s) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d, 12); };
MV.util = { esc, isIOS: () => false, isStandalone: () => false, debounce: (f) => f, jparse: (s, d) => { try { return JSON.parse(s); } catch (e) { return d; } }, toISO, fromISO,
  realToday: () => toISO(new Date()), today: () => window.__today || toISO(new Date()), addDays: (iso, n) => { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); }, diffDays: (a, b) => Math.round((fromISO(a) - fromISO(b)) / 864e5),
  fmtDate: (iso, l, o) => fromISO(iso).toLocaleDateString(l || 'nl', o || { day: 'numeric', month: 'short' }), blobToDataURL: (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); }),
  download(name, blob) { window.__downloads.push({ name, size: blob.size, type: blob.type }); } };
MV.CONFIG = { appName: 'Moestuinvriendje', appwrite: window.__realCfg ? { endpoint: 'https://x/v1', projectId: 'p' } : { endpoint: '', projectId: '' } };
const DEF = { nl: {}, en: {} };
MV.i18n = { lang: 'nl', DEF, extend(nl, en) { Object.assign(DEF.nl, nl); Object.assign(DEF.en, en); }, t(k, p) { let s = DEF[MV.i18n.lang][k]; if (s == null) { (window.__missing = window.__missing || new Set()).add(k); s = k; } return p ? s.replace(/\{(\w+)\}/g, (m, x) => (p[x] != null ? p[x] : m)) : s; } };
MV.i18n.extend({ 'nav.doctor': 'Plantendokter', 'doctor.title': 'Plantendokter', 'sos.title': 'Noodhulp – scan mijn plant', 'sos.sub': 'Foto maken en direct een diagnose krijgen', 'ai.status': 'Plantendokter-status', 'aierr.not_configured': 'Dit onderdeel is nog niet ingesteld. Zie Beheer → Instellingen → Plantendokter-status.', 'auth.logout': 'Uitloggen', 'auth.or': 'of', 'auth.google': 'Doorgaan met Google', 'auth.apple': 'Doorgaan met Apple', 'auth.startDemo': 'Start leeg', 'auth.testAccount': 'Testaccount met voorbeeldtuin', 'settings.export': 'Mijn gegevens exporteren', 'settings.account': 'Account', 'id.intro': 'Maak een foto van een blad, bloem of vrucht.', 'id.scan': 'Herken mijn plant', 'id.diagnoseThis': 'Controleer de gezondheid', 'doc.tab.identify': 'Welke plant?', 'doc.tab.diagnose': 'Wat is er mis?', 'doctor.scan': 'Scan mijn plant', 'common.close': 'Sluiten', 'common.save': 'Opslaan', 'common.sure': 'Weet je het zeker?', 'toast.saved': 'Opgeslagen', 'phase.care': 'Verzorgen', 'phase.germination': 'Ontkiemen' }, { 'nav.doctor': 'Plant doctor', 'doctor.title': 'Plant doctor', 'sos.title': 'Emergency help – scan my plant', 'sos.sub': 'Take a photo and get a diagnosis right away', 'ai.status': 'Plant doctor status', 'aierr.not_configured': 'This part is not set up yet. See Admin → Settings → Plant doctor status.', 'auth.logout': 'Log out', 'auth.or': 'or', 'settings.export': 'Export my data', 'settings.account': 'Account', 'id.intro': 'Take a photo of a leaf, flower or fruit.', 'id.scan': 'Identify my plant', 'id.diagnoseThis': 'Check its health', 'doc.tab.identify': 'Which plant?', 'doc.tab.diagnose': 'What is wrong?', 'common.close': 'Close', 'common.save': 'Save', 'common.sure': 'Sure?', 'toast.saved': 'Saved', 'phase.care': 'Care', 'phase.germination': 'Germinating' });
MV.icon = (n, s) => `<svg class="ic" data-i="${n}" width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24"><path d="M3 12h18" stroke="currentColor" fill="none"/></svg>`;
MV.ui = {
  toast(msg, kind) { window.__toasts.push(msg); let c = document.getElementById('toasts'); if (!c) { c = document.createElement('div'); c.id = 'toasts'; document.body.appendChild(c); } const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = msg; c.appendChild(el); setTimeout(() => el.remove(), 2500); },
  avatar(stage, mood, group, size) { return `<svg viewBox="0 0 120 120" width="${size || 96}" height="${size || 96}" role="img" aria-label="${mood}"><rect x="30" y="80" width="60" height="30" fill="#C4704F"/><circle cx="60" cy="${70 - stage * 10}" r="${10 + stage * 3}" fill="#6F9A78"/></svg>`; },
  bar: (p) => `<div class="bar"><i style="width:${Math.round(p * 100)}%"></i></div>`,
  modal(o) { MV.ui.closeModal(); const el = document.createElement('div'); el.className = 'sheet-wrap'; el.id = 'modal'; el.innerHTML = `<div class="sheet-bg" data-act="closeModal"></div><div class="sheet glass-strong ${o.cls || ''}" role="dialog"><div class="sheet-head"><h2>${esc(o.title)}</h2><button class="icon-btn" data-act="closeModal" aria-label="Sluiten">x</button></div><div class="sheet-body">${o.body || ''}</div>${o.foot ? `<div class="sheet-foot">${o.foot}</div>` : ''}</div>`; document.body.appendChild(el); document.body.classList.add('no-scroll'); return el; },
  closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); document.body.classList.remove('no-scroll'); }
};
let photoN = 0;
const crops = [{ id: 'tomaat-rond', name: { nl: 'Tomaat – Rond', en: 'Tomato – Round' }, group: 'vruchtgewas', emoji: '🍅' }, { id: 'sla-boter', name: { nl: 'Sla – Boter', en: 'Lettuce' }, group: 'bladgewas', emoji: '🥬' }];
MV.store = {
  user: { $id: 'u1', name: 'Erik', email: 'erik@example.com', labels: ['admin'] }, isAdmin: true, isTester: false, profile: { name: 'Erik', onboarded: true, lang: 'nl', lat: 52.7, lon: 5.29 }, crops,
  plants: [{ $id: 'p1', name: 'Tommie', cropId: 'tomaat-rond', startDate: '2026-10-01', state: {}, _prog: 0.6, _stage: 3 }, { $id: 'p2', name: 'Krokant', cropId: 'sla-boter', startDate: '2026-11-20', state: {}, _prog: 0.3, _stage: 1 }, { $id: 'p3', name: 'Oudje', cropId: 'sla-boter', startDate: '2026-08-01', state: { finished: '2026-10-10' }, _prog: 1, _stage: 4 }],
  logs: [], seeds: [],
  mode() { return window.__mode || 'local'; }, labsEnabled() { return true; }, crop(id) { return crops.find((c) => c.id === id); },
  backend: { get kind() { return window.__mode || 'local'; }, async req(m, p, o) { window.__reqs.push({ m, p, body: o && o.body }); if (window.__failReq) throw new Error('offline'); if (m === 'GET') return JSON.parse(JSON.stringify(window.__remotePrefs || {})); window.__remotePrefs = o.body.prefs; return o.body.prefs; },
    async photoUrl(id) { return window.__photos[id] || ''; }, async deletePhoto(id) { window.__deleted.push(id); delete window.__photos[id]; } },
  async savePhoto(blob) { const id = 'ph' + (++photoN); window.__photos[id] = URL.createObjectURL(blob); return id; }, async saveProfile(patch) { Object.assign(this.profile, patch); return this.profile; },
  async wipeData() { window.__wiped = (window.__wiped || 0) + 1; this.plants = []; this.logs = []; }, async signOut() { this.user = null; this.profile = null; }
};
MV.helpers = { calc: (p) => ({ stage: p._stage || 2, mood: 'happy', progress: p._prog == null ? 0.5 : p._prog, phase: 'care', harvestDue: '2027-03-01' }), cname: (c) => c.name[MV.i18n.lang] || c.name.en, active: () => MV.store.plants.filter((p) => !(p.state && p.state.finished)) };
MV.S = { cache: new Map() }; MV.act = {}; MV.form = {}; MV.inp = {}; MV.chg = {};
MV.act.closeModal = () => MV.ui.closeModal();
MV.act.testAccount = async (el) => { window.__testAccount = (window.__testAccount || 0) + 1; if (el) el.disabled = true; MV.store.user = { $id: 'local-user', name: 'Test Tuinier', email: 'test@moestuin.local', labels: ['admin', 'tester'] }; MV.store.profile = { name: 'Test Tuinier', onboarded: true }; MV.render(); };
MV.act.loadScenario = async () => { window.__scenario = (window.__scenario || 0) + 1; };
MV.act.wipeAll = async () => { await MV.store.signOut(); MV.render(); };
MV.act.logout = async () => { window.__loggedOut = (window.__loggedOut || 0) + 1; await MV.store.signOut(); MV.render(); };
MV.act.docTab = (el) => { MV.S.doc.tab = el.dataset.tab === 'identify' ? 'identify' : 'diagnose'; MV.render({ keepScroll: true }); };
MV.act.idDiagnose = (el) => { MV.S.doc.tab = 'diagnose'; MV.render(); };
MV.act.oauth = (el) => { window.__oauth = el.dataset.p; };
MV.act.toggleTheme = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; };

const T = (k) => MV.i18n.t(k);
const nav = (cls, g) => [['home', 'Home'], ['garden', 'Mijn tuin'], ['discover', 'Ontdek'], ['insights', 'Inzicht'], ['settings', 'Profiel']].map(([n, l]) => `<a href="#/${n}" class="${cls} ${g === n ? 'on' : ''}"><span class="ni">${MV.icon('x', 20)}</span><span class="nl">${l}</span></a>`).join('');
MV.S = MV.S || { cache: new Map() }; MV.S.doc = { plantId: '', cropId: '', blob: null, prev: '', question: '', result: null, loading: false, tab: 'diagnose' };
const identResult = () => window.__idRes || '';
const V = {
  home: () => `<div class="page"><header class="page-head"><div class="title-row"><h1 class="large-title" data-title="Hoi">Goedemiddag, Erik</h1></div></header><a class="sos" href="#/doctor"><span class="sos-ic">${MV.icon('scan', 26)}</span><span class="sos-t"><b>${esc(T('sos.title'))}</b><small>${esc(T('sos.sub'))}</small></span></a><section class="sec"><div class="sec-head"><h2>Vandaag te doen</h2></div><div class="group"><div class="row">taak</div></div></section></div>`,
  garden: () => `<div class="page wide"><div class="title-row"><h1 class="large-title">Mijn tuin</h1></div><div class="card">kaarten</div></div>`,
  discover: () => `<div class="page wide"><div class="title-row"><h1 class="large-title">Ontdek</h1></div></div>`,
  insights: () => `<div class="page insights"><div class="title-row"><h1 class="large-title">Inzicht</h1></div></div>`,
  settings: () => `<div class="page"><div class="title-row"><h1 class="large-title" data-title="Profiel">Profiel</h1></div><section class="card profile-head"><div class="me-big">${esc((window.__userName || 'Erik').slice(0, 1))}</div><div><b>${esc(window.__userName || 'Erik')}</b><small class="muted">${esc(window.__userEmail || 'erik@example.com')}</small></div></section>
    <section class="sec"><div class="sec-head"><h2>Weergave</h2></div><div class="card">thema</div></section>
    <section class="sec"><div class="sec-head"><h2>${esc(T('settings.account'))}</h2></div><div class="group"><a class="row link-row" href="#/admin"><span class="row-ic">${MV.icon('shield', 18)}</span><div class="row-main"><b>Beheer</b></div></a><a class="row link-row" href="#/testlab"><span class="row-ic">${MV.icon('flask', 18)}</span><div class="row-main"><b>Testlab</b></div></a>
    <button class="row link-row" data-act="exportMine"><span class="row-ic">${MV.icon('download', 18)}</span><div class="row-main"><b>${esc(T('settings.export'))}</b></div></button><button class="row link-row" data-act="logout"><span class="row-ic">${MV.icon('logout', 18)}</span><div class="row-main"><b>${esc(T('auth.logout'))}</b></div></button></div></section></div>`,
  plant: (id) => { const p = MV.store.plants.find((x) => x.$id === id) || MV.store.plants[0]; return `<div class="page plant-page"><section class="card ph-head"><div class="ph-av">${MV.ui.avatar(2, 'happy', 'v', 100)}</div><div class="ph-info"><div class="ph-title"><h1 class="large-title">${esc(p.name)}</h1><button class="icon-btn" data-act="renamePlant">✎</button></div></div></section>
    <a class="sos small" href="#/doctor?plant=${p.$id}"><span class="sos-ic">${MV.icon('scan', 20)}</span><span class="sos-t"><b>Noodhulp voor deze plant</b></span></a></div>`; },
  start: () => `<div class="page"><div class="title-row"><h1 class="large-title">Nieuwe plant</h1></div><a class="btn tonal sm id-link" href="#/doctor/identify">Herken via foto</a></div>`,
  doctor: (arg) => {   // zelfde opbouw als js/plantid.js (2.1): tabbalk + herkennen of diagnose
    if (arg === 'identify') { MV.S.doc.tab = 'identify'; try { history.replaceState(null, '', '#/doctor'); } catch (e) { /* ignore */ } }
    const tab = MV.S.doc.tab; const tabs = `<div class="seg doc-tabs"><button class="${tab === 'identify' ? 'on' : ''}" data-act="docTab" data-tab="identify"><span>${esc(T('doc.tab.identify'))}</span></button><button class="${tab === 'diagnose' ? 'on' : ''}" data-act="docTab" data-tab="diagnose"><span>${esc(T('doc.tab.diagnose'))}</span></button></div>`;
    const body = tab === 'identify' ? `<p class="sub">${esc(T('id.intro'))}</p><section class="card"><form data-form="idScan" class="form"><div class="chips"><button type="button" class="chip on">Blad</button></div><button class="btn block lg" type="submit">${esc(T('id.scan'))}</button></form></section><div id="id-result">${identResult()}</div>`
      : `<section class="card"><form data-form="docScan" class="form"><button class="btn block lg" type="submit">${esc(T('doctor.scan'))}</button></form></section>`;
    return `<div class="page doctor"><div class="title-row"><h1 class="large-title" data-title="${esc(T('doctor.title'))}">${esc(T('doctor.title'))}</h1></div>${tabs}${body}</div>`; },
  admin: (tab) => `<div class="page wide"><div class="title-row"><h1 class="large-title">Beheer</h1></div><section class="card">tab ${tab || 'crops'}</section></div>`,
  testlab: () => `<div class="page testlab"><div class="title-row"><h1 class="large-title">Testlab</h1></div><section class="card"><div class="group flat stories">
    <details class="row story"><summary><label class="chk" data-stop><input type="checkbox" data-act="storyToggle" data-id="start"></label><div class="row-main"><b>Eerste keer starten</b><small>Als nieuwe gebruiker …</small></div>${MV.icon('chevron-d', 16)}</summary><ol><li>stap</li></ol><p class="ok">${MV.icon('check', 14)} oké</p><a class="btn tonal sm" href="#/settings">Open</a></details>
    <details class="row story"><summary><label class="chk" data-stop><input type="checkbox" data-act="storyToggle" data-id="doctor"></label><div class="row-main"><b>Plantendokter</b><small>Als tuinier wil ik hulp als er iets mis is met mijn plant.</small></div>${MV.icon('chevron-d', 16)}</summary><ol><li>Kies Noodhulp en een plant.</li><li>Tik op “Gele bladeren” en scan.</li></ol><p class="ok">${MV.icon('check', 14)} Je krijgt diagnose, oorzaak en stappen.</p><a class="btn tonal sm" href="#/doctor">Open</a></details></div></section></div>`,
  auth: () => { const local = window.__authLocal; return `<div class="auth"><div class="auth-card glass-strong"><div class="auth-top"><div class="brand">logo</div></div><div class="auth-hero"><h1>Jouw moestuinvriendje</h1></div>
    ${local ? `<button class="btn lg block" data-act="testAccount">${MV.icon('flask', 20)}<span>${esc(T('auth.testAccount'))}</span></button><p class="muted center small">Direct proberen</p><div class="or"><span>${esc(T('auth.or'))}</span></div>` : `<div class="seg"><button class="on">Inloggen</button><button>Account maken</button></div>`}
    <form data-form="auth" class="form" novalidate><label>E-mailadres<input type="email" name="email"></label>${local ? '' : '<label>Wachtwoord<input type="password" name="password"></label><button type="button" class="link-btn">Wachtwoord vergeten?</button>'}<button class="btn block lg" type="submit">Inloggen</button></form>
    ${local ? '' : `<p class="center small muted">Eerst proberen zonder account? <a href="?demo=1">Open de demo</a></p><div class="or"><span>${esc(T('auth.or'))}</span></div><div class="social"><button class="btn tonal block" data-act="oauth" data-p="google">${MV.icon('globe', 18)}<span>${esc(T('auth.google'))}</span></button><button class="btn tonal block" data-act="oauth" data-p="apple">${MV.icon('user', 18)}<span>${esc(T('auth.apple'))}</span></button></div>`}</div></div>`; }
};
MV.views = V;
const GROUP = { plant: 'garden', start: 'garden', crop: 'discover', admin: 'settings', testlab: 'settings' };
MV.render = function (o) {
  o = o || {}; const y = window.scrollY; const h = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); const name = h[0] || 'home'; document.body.dataset.route = name;
  let html; if (!MV.store.user) html = MV.views.auth(); else { const g = GROUP[name] || name; const view = (MV.views[name] || MV.views.home)(h[1]);
    html = `<div class="app"><aside class="side glass"><a class="brand" href="#/home">logo</a><nav>${nav('nv', g)}</nav><a class="side-sos" href="#/doctor"><span>${esc(T('nav.doctor'))}</span></a><div class="side-bottom"><small>Erik</small></div></aside>
      <div class="main-wrap"><header class="topbar glass-bar" id="topbar"><div class="tb-l"><a class="brand-m" href="#/home">logo</a></div><div class="tb-title" id="tb-title"></div><div class="tb-r"><span class="wx-chip glass">11°</span><button class="icon-btn glass" data-act="toggleTheme">T</button><a class="me" href="#/settings">E</a></div></header><main id="view" class="main">${view}</main></div>
      <div class="dock"><nav class="tabbar glass">${nav('tb', g)}</nav><a class="fab glass" href="#/doctor" aria-label="${esc(T('nav.doctor'))}">${MV.icon('scan', 24)}</a></div></div>`; }
  document.getElementById('app').innerHTML = html; window.scrollTo(0, o.keepScroll ? y : 0); window.__renders = (window.__renders || 0) + 1; MV.afterRender();
};
MV.afterRender = function () { window.__afterRender = (window.__afterRender || 0) + 1; };
MV.afterChange = () => MV.render({ keepScroll: true });
window.addEventListener('hashchange', () => { MV.ui.closeModal(); MV.render(); });
document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el) return; const f = MV.act[el.dataset.act]; if (f) { if (el.tagName === 'BUTTON' || el.tagName === 'A') e.preventDefault(); f(el, e); } });
document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-form]'); if (f) { e.preventDefault(); const h = MV.form[f.dataset.form]; if (h) Promise.resolve(h(f, e)).catch((err) => { console.error(err); MV.ui.toast(err.message, 'warn'); }); } });
document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && MV.chg[el.dataset.change]) MV.chg[el.dataset.change](el, e); });
if (window.__createdAt) MV.store.profile.$createdAt = window.__createdAt;
if (window.__noUser) { MV.store.user = null; MV.store.profile = null; }
