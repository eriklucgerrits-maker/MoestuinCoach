/* app.js - thema, router, shell (zijbalk / zwevende tabbalk), events, meldingen, opstart */
window.MV = window.MV || {};
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, S = MV.S, H = MV.helpers, ic = MV.icon; const lang = () => MV.i18n.lang;

  // ============================================================ THEMA (auto · licht · nacht · avond) + glas-intensiteit
  const TH = MV.theme = {
    pref: localStorage.getItem('mv.theme') || 'auto', glass: parseInt(localStorage.getItem('mv.glass') || '50', 10),
    resolve() { const p = TH.pref; if (p === 'dark' || p === 'light') return p; if (p === 'evening') { const h = new Date().getHours(); return h >= 20 || h < 7 ? 'dark' : 'light'; } return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; },
    apply() {
      const r = TH.resolve(), root = document.documentElement; root.dataset.theme = r; root.style.colorScheme = r; const g = U.clamp(TH.glass, 0, 100) / 100;
      root.style.setProperty('--glass-a', (0.42 + g * 0.5).toFixed(2)); root.style.setProperty('--glass-a2', Math.min(0.97, 0.62 + g * 0.35).toFixed(2)); root.style.setProperty('--blur', Math.round(30 - g * 14) + 'px');
      const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = r === 'dark' ? '#0C100D' : '#F3F2EC';
    },
    set(p) { TH.pref = p; localStorage.setItem('mv.theme', p); TH.apply(); },
    setGlass(v) { TH.glass = v; localStorage.setItem('mv.glass', String(v)); TH.apply(); }
  };
  TH.apply(); if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (TH.pref === 'auto') TH.apply(); }); setInterval(() => { if (TH.pref === 'evening') TH.apply(); }, 300000);
  MV.act.setTheme = (el) => { TH.set(el.dataset.v); MV.render({ keepScroll: true }); };
  MV.act.toggleTheme = () => { TH.set(TH.resolve() === 'dark' ? 'light' : 'dark'); MV.render({ keepScroll: true }); };
  MV.inp.glassRange = (el) => TH.setGlass(+el.value);

  // ============================================================ ROUTER
  function route() { const h = location.hash.replace(/^#\/?/, ''); const [path, qs] = h.split('?'); const parts = path.split('/').filter(Boolean); return { name: parts[0] || 'home', arg: parts[1], params: Object.fromEntries(new URLSearchParams(qs || '')) }; }
  const MAIN = [['home', 'home', 'nav.home'], ['garden', 'sprout', 'nav.garden'], ['discover', 'compass', 'nav.discover'], ['insights', 'chart', 'nav.insights'], ['settings', 'user', 'nav.settings']];
  const GROUP = { plant: 'garden', start: 'garden', crop: 'discover', admin: 'settings', testlab: 'settings' };
  const PARENT = { plant: ['#/garden', 'nav.garden'], start: ['#/garden', 'nav.garden'], crop: ['#/discover/crops', 'nav.discover'], doctor: ['#/home', 'nav.home'], admin: ['#/settings', 'nav.settings'], testlab: ['#/settings', 'nav.settings'] };

  function shell(r, view) {
    const g = GROUP[r.name] || r.name; const u = st().user || {}; const p = st().profile || {}; const w = MV.weather.todayInfo(S.weather); const par = PARENT[r.name];
    const ios = U.isIOS() && !U.isStandalone() && !localStorage.getItem('mv.iosDismiss'); const dark = TH.resolve() === 'dark';
    const nav = (cls) => MAIN.map(([n, i, k]) => `<a href="#/${n}" class="${cls} ${g === n ? 'on' : ''}" ${g === n ? 'aria-current="page"' : ''}><span class="ni">${ic(i, cls === 'tb' ? 24 : 20)}</span><span class="nl">${E(t(k))}</span></a>`).join('');
    return `<div class="app"><aside class="side glass"><a class="brand" href="#/home">${UI.logo}<b>${E(MV.CONFIG.appName)}</b></a><nav>${nav('nv')}</nav>
        <a class="side-sos ${g === 'doctor' ? 'on' : ''}" href="#/doctor">${ic('scan', 20)}<span>${E(t('nav.doctor'))}</span></a>
        <div class="side-bottom">${st().isAdmin ? `<a class="nv" href="#/admin"><span class="ni">${ic('shield', 20)}</span><span class="nl">${E(t('nav.admin'))}</span></a>` : ''}${st().labsEnabled() ? `<a class="nv" href="#/testlab"><span class="ni">${ic('flask', 20)}</span><span class="nl">${E(t('lab.title'))}</span></a>` : ''}<small class="muted">${E(u.name || '')}</small></div></aside>
      <div class="main-wrap"><header class="topbar glass-bar" id="topbar"><div class="tb-l">${par ? `<a class="back" href="${par[0]}">${ic('chevron-l', 20)}<span>${E(t(par[1]))}</span></a>` : `<a class="brand-m" href="#/home">${UI.logo}</a>`}</div>
          <div class="tb-title" id="tb-title"></div><div class="tb-r">${w ? `<span class="wx-chip">${w.icon}<b>${w.temp}°</b></span>` : ''}<button class="icon-btn glass" data-act="toggleTheme" aria-label="${E(t('set.theme'))}">${ic(dark ? 'sun' : 'moon', 18)}</button><a class="me" href="#/settings" aria-label="${E(t('nav.settings'))}">${E((p.name || u.name || '?').slice(0, 1).toUpperCase())}</a></div></header>
        ${U.simActive() ? `<div class="sim-bar">${ic('clock', 16)}<span>${E(t('lab.simBar', { date: U.fmtDate(U.today(), lang(), { day: 'numeric', month: 'long', year: 'numeric' }) }))}</span><button class="btn sm" data-act="simReset">${E(t('lab.simReset'))}</button></div>` : ''}
        ${st().mode() === 'local' && !U.simActive() ? `<div class="demo-bar">${ic('flask', 14)} ${E(t('demo.bar'))}${MV.CONFIG.appwrite.endpoint ? ` · <a href="?demo=0">${E(t('demo.exit'))}</a>` : ''}</div>` : ''}
        ${ios ? `<div class="ios-banner glass">${ic('share', 18)}<span>${E(t('ios.why'))}</span><button class="btn sm" data-act="iosHelp">${E(t('ios.how'))}</button><button class="icon-btn sm" data-act="iosDismiss" aria-label="${E(t('common.close'))}">${ic('x', 16)}</button></div>` : ''}
        <main id="view" class="main">${view}</main></div>
      <div class="dock"><nav class="tabbar glass" aria-label="menu">${nav('tb')}</nav>${r.name === 'doctor' ? '' : `<a class="fab glass" href="#/doctor" aria-label="${E(t('nav.doctor'))}">${ic('scan', 24)}</a>`}</div></div>`;
  }
  MV.act.iosDismiss = () => { localStorage.setItem('mv.iosDismiss', '1'); MV.render({ keepScroll: true }); };
  MV.act.closeModal = () => UI.closeModal();

  MV.render = function (o) {
    o = o || {}; S.cache.clear(); const root = document.getElementById('app'); const y = window.scrollY; let r = route();
    if (r.name === 'calendar') { history.replaceState(null, '', '#/discover/calendar'); r = route(); } if (r.name === 'seeds') { history.replaceState(null, '', '#/garden/seeds'); r = route(); }
    let html;
    if (st().recovery) html = MV.views.reset(); else if (!st().user) html = MV.views.auth(); else if (!st().profile || !st().profile.onboarded) html = MV.views.onboarding();
    else {
      if (r.name === 'start' && r.params.crop) { S.start.cropId = r.params.crop; S.start.method = r.params.method || ''; S.start.seedId = r.params.seed || ''; S.start.date = ''; history.replaceState(null, '', '#/start'); }
      if (r.name === 'doctor' && r.params.plant) { S.doc.plantId = r.params.plant; history.replaceState(null, '', '#/doctor'); }
      const v = MV.views[r.name] || MV.views.home; html = shell(r, v(r.arg));
    }
    let foc = null; if (o.keepFocus) { const f = document.querySelector(`[data-input="${o.keepFocus}"]`); if (f) foc = f.selectionStart; }
    root.innerHTML = html; document.documentElement.lang = lang(); document.body.dataset.route = r.name;
    if (o.keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
    if (o.keepFocus) { const f = document.querySelector(`[data-input="${o.keepFocus}"]`); if (f) { f.focus(); try { f.setSelectionRange(foc, foc); } catch (e) { /* ignore */ } } }
    UI.hydratePhotos(root); MV.afterRender();
  };
  MV.afterRender = function () {
    const h = document.querySelector('#view .large-title'); const tb = document.getElementById('tb-title'); if (tb) tb.textContent = h ? (h.dataset.title || h.textContent) : ''; titleScroll();
    if (MV.afterRenderInsights) MV.afterRenderInsights();
  };
  function titleScroll() { const tb = document.getElementById('topbar'); if (!tb) return; const h = document.querySelector('#view .large-title'); const show = h ? h.getBoundingClientRect().bottom < 62 : false; tb.classList.toggle('show-title', show); tb.classList.toggle('scrolled', window.scrollY > 4); }
  window.addEventListener('scroll', titleScroll, { passive: true });
  window.addEventListener('hashchange', () => {
    const go = () => { UI.closeModal(); MV.render(); if (route().name === 'admin' && st().isAdmin) st().loadAdmin(); };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches && st().user) document.startViewTransition(go); else go();
  });
  st().on((what) => { if (what === 'admin' && route().name === 'admin') MV.render({ keepScroll: true }); });

  // ============================================================ EVENTS
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el) return; const f = MV.act[el.dataset.act]; if (f) { if (el.tagName === 'BUTTON' || el.tagName === 'A') e.preventDefault(); f(el, e); } });
  document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-form]'); if (f) { e.preventDefault(); const h = MV.form[f.dataset.form]; if (h) Promise.resolve(h(f, e)).catch((err) => { console.error(err); UI.toast(err.message || 'Error', 'warn'); const b = f.querySelector('button[type=submit],button:not([type])'); if (b) b.disabled = false; }); } });
  document.addEventListener('input', (e) => { const el = e.target.closest('[data-input]'); if (el && MV.inp[el.dataset.input]) MV.inp[el.dataset.input](el, e); });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && MV.chg[el.dataset.change]) MV.chg[el.dataset.change](el, e); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') UI.closeModal(); });

  // ============================================================ LEVENSCYCLUS
  MV.afterChange = function (o) { o = o || {}; S.cache.clear(); if (!o.noRender) MV.render({ keepScroll: true }); NF.check(); NF.syncQueue(); };
  MV.afterLogin = function (fresh) { if (!location.hash || location.hash === '#/' || fresh) location.hash = '#/home'; MV.loadWeather(); MV.render(); NF.check(); NF.syncQueue(); if (fresh && U.isIOS() && !U.isStandalone()) setTimeout(() => MV.act.iosHelp(), 600); };
  MV.afterLogout = function () { S.weather = null; location.hash = ''; MV.render(); };
  MV.loadWeather = async function () { const p = st().profile; if (!p || p.lat == null) return; S.weather = await MV.weather.forecast(+p.lat, +p.lon); if (['home', ''].includes(route().name)) MV.render({ keepScroll: true }); };

  // ============================================================ MELDINGEN (in-app/lokaal; echte push volgt in een latere fase)
  const NF = MV.notify = {
    supported: () => 'Notification' in window,
    signals() {
      const out = []; if (!st().user || !st().profile) return out;
      H.allTasks(0).forEach(({ tk, p }) => { if (tk.waiting) return;
        if (tk.late) out.push({ key: `${p.$id}:${tk.key}:late`, title: t('notif.late', { plant: p.name }), body: `${t('task.' + tk.key)} – ${t('rescue.' + tk.key)}`, urgent: true });
        else if (tk.overdueDays >= 0) out.push({ key: `${p.$id}:${tk.key}:due`, title: p.name, body: t('task.' + tk.key) }); });
      MV.weather.alerts(U.simActive() ? null : S.weather, U.today(), H.tenderOutside().length > 0).filter((a) => a.level !== 'low' && a.type !== 'warm').slice(0, 2).forEach((a) => out.push({ key: `wx:${a.type}:${a.date}`, title: t('alert.' + a.type + '.title'), body: t('alert.' + a.type, { date: U.fmtDate(a.date, lang()), value: a.value }), urgent: true }));
      return out;
    },
    async show(n) { try { const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null; if (reg) return await reg.showNotification(n.title, { body: n.body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: n.key, data: { url: location.pathname + '#/home' } }); new Notification(n.title, { body: n.body, tag: n.key }); } catch (e) { console.warn('notification', e.message); } },
    check() {
      const sig = NF.signals(); const late = sig.filter((s) => s.urgent).length; try { if (navigator.setAppBadge) (late ? navigator.setAppBadge(late) : navigator.clearAppBadge()); } catch (e) { /* ignore */ }
      if (!NF.supported() || Notification.permission !== 'granted') return; const seen = JSON.parse(localStorage.getItem('mv.notified') || '{}'); const today = U.today(); let changed = false;
      sig.forEach((s) => { if (seen[s.key] !== today) { seen[s.key] = today; changed = true; NF.show(s); } }); if (changed) { Object.keys(seen).forEach((k) => { if (seen[k] !== today) delete seen[k]; }); localStorage.setItem('mv.notified', JSON.stringify(seen)); }
    },
    buildQueue() { const q = []; const now = new Date(); H.active().forEach((p) => { H.calc(p).actionable.forEach((tk) => { if (U.diffDays(tk.due, U.today()) > 14) return; const at = new Date(U.fromISO(tk.due < U.today() ? U.today() : tk.due)); at.setHours(9, 0, 0, 0); if (at < now) at.setDate(at.getDate() + 1);
      q.push({ at: at.toISOString(), title: tk.late ? t('notif.late', { plant: p.name }) : p.name, body: tk.late ? `${t('task.' + tk.key)} – ${t('rescue.' + tk.key)}` : t('task.' + tk.key), tag: `${p.$id}:${tk.key}` }); }); }); return q.slice(0, 40); },
    syncQueue: U.debounce(async function () {
      try { if (st().mode() !== 'appwrite' || !MV.CONFIG.push.vapidPublicKey || !NF.supported() || Notification.permission !== 'granted') return; const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (!sub) return;
        const p = st().profile; await st().savePushSub({ sub: sub.toJSON(), queue: NF.buildQueue(), lat: +p.lat, lon: +p.lon, lang: lang(), lastWeather: '' }); } catch (e) { console.warn('push sync', e); }
    }, 2000),
    async subscribe() { const key = MV.CONFIG.push.vapidPublicKey; if (!key || !('serviceWorker' in navigator) || st().mode() !== 'appwrite') return; const pad = '='.repeat((4 - (key.length % 4)) % 4); const raw = atob((key + pad).replace(/-/g, '+').replace(/_/g, '/')); const reg = await navigator.serviceWorker.ready; await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, (c) => c.charCodeAt(0)) }); NF.syncQueue(); }
  };
  MV.act.enableNotif = async () => {
    if (!NF.supported()) return UI.toast(t('notif.unsupported'), 'warn'); if (U.isIOS() && !U.isStandalone()) { UI.toast(t('ios.why'), 'warn'); return MV.act.iosHelp(); }
    const p = await Notification.requestPermission(); if (p === 'granted') { UI.toast(t('notif.on')); try { await NF.subscribe(); } catch (e) { console.warn(e); } NF.check(); } else UI.toast(t('notif.denied'), 'warn'); if (route().name === 'settings') MV.render({ keepScroll: true });
  };
  MV.act.testNotif = () => NF.show({ key: 'test', title: MV.CONFIG.appName, body: t('notif.testBody') });
  setInterval(() => { if (st().user) NF.check(); }, 15 * 60 * 1000); setInterval(() => { if (st().user) MV.loadWeather(); }, 60 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && st().user) { S.cache.clear(); NF.check(); } });

  // ============================================================ OPSTART
  async function boot() {
    MV.i18n.init();
    try { await st().init(); } catch (e) {
      console.error(e); document.getElementById('app').innerHTML = `<div class="auth"><div class="auth-card glass-strong center"><h1>${E(t('boot.failTitle'))}</h1><p class="muted">${E(t('boot.fail'))}</p><p><small>${E(e.message)}</small></p><button class="btn block" onclick="location.reload()">${E(t('boot.retry'))}</button><button class="btn tonal block" onclick="localStorage.removeItem('mv.config');location.reload()">${E(t('boot.demo'))}</button></div></div>`; return;
    }
    if (st().user) MV.loadWeather(); MV.render(); if (st().user) { NF.check(); NF.syncQueue(); }
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('sw', e));
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
