/* app.js - router, shell, events, meldingen, opstart */
window.MV = window.MV || {};
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, S = MV.S, H = MV.helpers;
  const lang = () => MV.i18n.lang;

  // ------------------------------------------------------------ router
  function route() {
    const h = location.hash.replace(/^#\/?/, ''); const [path, qs] = h.split('?'); const parts = path.split('/').filter(Boolean);
    return { name: parts[0] || 'home', arg: parts[1], params: Object.fromEntries(new URLSearchParams(qs || '')) };
  }
  const NAV = [['home', '🏠', 'nav.home'], ['garden', '🪴', 'nav.garden'], ['calendar', '📅', 'nav.calendar'], ['seeds', '🌰', 'nav.seeds']];
  const navGroup = (n) => (n === 'plant' || n === 'start' ? 'garden' : n === 'doctor' ? 'doctor' : n);

  function shell(r, view) {
    const g = navGroup(r.name); const u = st().user || {}; const p = st().profile || {}; const w = MV.weather.todayInfo(S.weather);
    const item = (n, ic, k, cls) => `<a href="#/${n}" class="${cls} ${g === n ? 'on' : ''}"><span class="ni">${ic}</span><span class="nl">${E(t(k))}</span></a>`;
    const ios = U.isIOS() && !U.isStandalone() && !localStorage.getItem('mv.iosDismiss');
    return `<div class="app">
      <aside class="side"><div class="brand">${UI.logo}<b>${E(MV.CONFIG.appName)}</b></div>
        <nav>${NAV.map(([n, ic, k]) => item(n, ic, k, 'nv')).join('')}${item('doctor', '🩺', 'nav.doctor', 'nv')}</nav>
        <div class="side-bottom">${st().isAdmin ? item('admin', '⚙️', 'nav.admin', 'nv') : ''}${item('settings', '👤', 'nav.settings', 'nv')}<small class="muted">${E(u.name || '')}</small></div></aside>
      <div class="main-wrap"><header class="topbar"><a class="brand-m" href="#/home">${UI.logo}<b>${E(MV.CONFIG.appName)}</b></a><div class="top-r">${w ? `<span class="wx-chip">${w.icon} ${w.temp}°</span>` : ''}<a class="me" href="#/settings" aria-label="${E(t('nav.settings'))}">${E((p.name || u.name || '?').slice(0, 1).toUpperCase())}</a></div></header>
        ${st().mode() === 'local' ? `<div class="demo-bar">🧪 ${E(t('demo.bar'))}</div>` : ''}
        ${ios ? `<div class="ios-banner"><span>📲 ${E(t('ios.why'))}</span><button class="btn sm" data-act="iosHelp">${E(t('ios.how'))}</button><button class="icon-btn sm" data-act="iosDismiss" aria-label="${E(t('common.close'))}">✕</button></div>` : ''}
        <main id="view" class="main">${view}</main></div>
      <nav class="tabbar">${NAV.map(([n, ic, k]) => item(n, ic, k, 'tb')).join('')}${item('settings', '👤', 'nav.settings', 'tb')}</nav></div>`;
  }
  MV.act.iosDismiss = () => { localStorage.setItem('mv.iosDismiss', '1'); MV.render({ keepScroll: true }); };
  MV.act.closeModal = () => UI.closeModal();

  MV.render = function (o) {
    o = o || {}; S.cache.clear();
    const root = document.getElementById('app'); const y = window.scrollY; const r = route();
    let html;
    if (st().recovery) html = MV.views.reset();
    else if (!st().user) html = MV.views.auth();
    else if (!st().profile || !st().profile.onboarded) html = MV.views.onboarding();
    else {
      if (r.name === 'start' && (r.params.crop)) { S.start.cropId = r.params.crop; S.start.method = r.params.method || ''; S.start.seedId = r.params.seed || ''; S.start.date = ''; history.replaceState(null, '', '#/start'); }
      if (r.name === 'doctor' && r.params.plant) { S.doc.plantId = r.params.plant; history.replaceState(null, '', '#/doctor'); }
      const v = MV.views[r.name] || MV.views.home;
      html = shell(r, v(r.arg));
    }
    let foc = null; if (o.keepFocus) { const f = document.querySelector(`[data-input="${o.keepFocus}"]`); if (f) foc = f.selectionStart; }
    root.innerHTML = html; document.documentElement.lang = lang();
    if (o.keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
    if (o.keepFocus) { const f = document.querySelector(`[data-input="${o.keepFocus}"]`); if (f) { f.focus(); try { f.setSelectionRange(foc, foc); } catch (e) { /* ignore */ } } }
    UI.hydratePhotos(root);
  };
  window.addEventListener('hashchange', () => { UI.closeModal(); MV.render(); if (route().name === 'admin' && st().isAdmin) st().loadAdmin(); });
  st().on((what) => { if (what === 'admin' && route().name === 'admin') MV.render({ keepScroll: true }); });

  // ------------------------------------------------------------ events
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el) return; const f = MV.act[el.dataset.act]; if (f) { if (el.tagName === 'BUTTON' || el.tagName === 'A') e.preventDefault(); f(el, e); } });
  document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-form]'); if (f) { e.preventDefault(); const h = MV.form[f.dataset.form]; if (h) Promise.resolve(h(f, e)).catch((err) => { console.error(err); UI.toast(err.message || 'Error', 'warn'); const b = f.querySelector('button[type=submit],button:not([type])'); if (b) b.disabled = false; }); } });
  document.addEventListener('input', (e) => { const el = e.target.closest('[data-input]'); if (el && MV.inp[el.dataset.input]) MV.inp[el.dataset.input](el, e); });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && MV.chg[el.dataset.change]) MV.chg[el.dataset.change](el, e); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') UI.closeModal(); });

  // ------------------------------------------------------------ levenscyclus
  MV.afterChange = function (o) {
    o = o || {}; S.cache.clear();
    if (!o.noRender) MV.render({ keepScroll: true });
    MV.notify.check(); MV.notify.syncQueue();
  };
  MV.afterLogin = function (fresh) {
    if (!location.hash || location.hash === '#/' || fresh) location.hash = '#/home';
    MV.loadWeather(); MV.render(); MV.notify.check(); MV.notify.syncQueue();
    if (fresh && U.isIOS() && !U.isStandalone()) setTimeout(() => MV.act.iosHelp(), 600);
  };
  MV.afterLogout = function () { S.weather = null; location.hash = ''; MV.render(); };
  MV.loadWeather = async function () {
    const p = st().profile; if (!p || p.lat == null) return;
    S.weather = await MV.weather.forecast(+p.lat, +p.lon);
    if (route().name === 'home' || route().name === '') MV.render({ keepScroll: true });
  };

  // ------------------------------------------------------------ meldingen
  const NF = MV.notify = {
    supported: () => 'Notification' in window,
    // actuele signalen: te late taken, taken van vandaag, weer
    signals() {
      const out = []; if (!st().user || !st().profile) return out;
      H.allTasks(0).forEach(({ tk, p }) => {
        if (tk.waiting) return;
        if (tk.late) out.push({ key: `${p.$id}:${tk.key}:late`, title: '⚠️ ' + t('notif.late', { plant: p.name }), body: `${t('task.' + tk.key)} – ${t('rescue.' + tk.key)}`, urgent: true });
        else if (tk.overdueDays >= 0) out.push({ key: `${p.$id}:${tk.key}:due`, title: '🌱 ' + p.name, body: t('task.' + tk.key) });
      });
      MV.weather.alerts(S.weather, null, H.tenderOutside().length > 0).filter((a) => a.level !== 'low' && a.type !== 'warm').slice(0, 2).forEach((a) => out.push({ key: `wx:${a.type}:${a.date}`, title: t('alert.' + a.type + '.title'), body: t('alert.' + a.type, { date: U.fmtDate(a.date, lang()), value: a.value }), urgent: true }));
      return out;
    },
    async show(n) {
      try {
        const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
        if (reg) return await reg.showNotification(n.title, { body: n.body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: n.key, data: { url: location.pathname + '#/home' } });
        new Notification(n.title, { body: n.body, tag: n.key });
      } catch (e) { console.warn('notification', e.message); }
    },
    check() {
      const sig = NF.signals(); const late = sig.filter((s) => s.urgent).length;
      try { if (navigator.setAppBadge) (late ? navigator.setAppBadge(late) : navigator.clearAppBadge()); } catch (e) { /* ignore */ }
      if (!NF.supported() || Notification.permission !== 'granted') return;
      const seen = JSON.parse(localStorage.getItem('mv.notified') || '{}'); const today = U.today(); let changed = false;
      sig.forEach((s) => { if (seen[s.key] !== today) { seen[s.key] = today; changed = true; NF.show(s); } });
      if (changed) { Object.keys(seen).forEach((k) => { if (seen[k] !== today) delete seen[k]; }); localStorage.setItem('mv.notified', JSON.stringify(seen)); }
    },
    // wachtrij voor server-push (Appwrite Function 'notifier'); alleen als VAPID-sleutel is ingesteld
    buildQueue() {
      const q = []; const now = new Date();
      H.active().forEach((p) => { H.calc(p).actionable.forEach((tk) => {
        if (tk.waiting && U.diffDays(tk.due, U.today()) > 14) return; if (U.diffDays(tk.due, U.today()) > 14) return;
        const at = new Date(U.fromISO(tk.due < U.today() ? U.today() : tk.due)); at.setHours(9, 0, 0, 0); if (at < now) at.setDate(at.getDate() + 1);
        q.push({ at: at.toISOString(), title: tk.late ? '⚠️ ' + t('notif.late', { plant: p.name }) : '🌱 ' + p.name, body: tk.late ? `${t('task.' + tk.key)} – ${t('rescue.' + tk.key)}` : t('task.' + tk.key), tag: `${p.$id}:${tk.key}` });
      }); });
      return q.slice(0, 40);
    },
    syncQueue: U.debounce(async function () {
      try {
        if (st().mode() !== 'appwrite' || !MV.CONFIG.push.vapidPublicKey || !NF.supported() || Notification.permission !== 'granted') return;
        const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (!sub) return;
        const p = st().profile; await st().savePushSub({ sub: sub.toJSON(), queue: NF.buildQueue(), lat: +p.lat, lon: +p.lon, lang: lang(), lastWeather: '' });
      } catch (e) { console.warn('push sync', e); }
    }, 2000),
    async subscribe() {
      const key = MV.CONFIG.push.vapidPublicKey; if (!key || !('serviceWorker' in navigator) || st().mode() !== 'appwrite') return;
      const pad = '='.repeat((4 - (key.length % 4)) % 4); const raw = atob((key + pad).replace(/-/g, '+').replace(/_/g, '/'));
      const reg = await navigator.serviceWorker.ready; await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, (c) => c.charCodeAt(0)) });
      NF.syncQueue();
    }
  };
  MV.act.enableNotif = async () => {
    if (!NF.supported()) return UI.toast(t('notif.unsupported'), 'warn');
    if (U.isIOS() && !U.isStandalone()) { UI.toast(t('ios.why'), 'warn'); return MV.act.iosHelp(); }
    const p = await Notification.requestPermission();
    if (p === 'granted') { UI.toast('🔔 ' + t('notif.on')); try { await NF.subscribe(); } catch (e) { console.warn(e); } NF.check(); } else UI.toast(t('notif.denied'), 'warn');
    if (route().name === 'settings') MV.render({ keepScroll: true });
  };
  MV.act.testNotif = () => NF.show({ key: 'test', title: '🌱 ' + MV.CONFIG.appName, body: t('notif.testBody') });
  setInterval(() => { if (st().user) { NF.check(); } }, 15 * 60 * 1000);
  setInterval(() => { if (st().user) MV.loadWeather(); }, 60 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && st().user) { S.cache.clear(); NF.check(); } });

  // ------------------------------------------------------------ opstart
  async function boot() {
    MV.i18n.init();
    try { await st().init(); }
    catch (e) {
      console.error(e);
      document.getElementById('app').innerHTML = `<div class="auth"><div class="auth-card center"><h1>${E(t('boot.failTitle'))}</h1><p class="muted">${E(t('boot.fail'))}</p><p><small>${E(e.message)}</small></p>
        <button class="btn block" onclick="location.reload()">${E(t('boot.retry'))}</button><button class="btn ghost block" onclick="localStorage.removeItem('mv.config');location.reload()">${E(t('boot.demo'))}</button></div></div>`;
      return;
    }
    if (st().user) { MV.loadWeather(); }
    MV.render();
    if (st().user) { NF.check(); NF.syncQueue(); }
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('sw', e));
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
