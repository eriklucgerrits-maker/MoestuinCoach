/* refresh.js - versiecontrole, verversen (gegevens / volledig), pull-to-refresh, updatebanner en knoppen in Profiel & Beheer.
   Hangt zich aan de app via MV.afterRender; als iets niet gevonden wordt, blijft de rest van de app gewoon werken. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon;
  const R = MV.refresh = { latest: null, busy: false };
  const toast = (m, k) => { try { MV.ui.toast(m, k); } catch (e) { /* ignore */ } };
  const lang = () => MV.i18n.lang;

  // ------------------------------------------------------------ hooks na elke render
  const hooks = []; MV.onRender = (fn) => hooks.push(fn);
  const prevAfter = MV.afterRender;
  MV.afterRender = function () { if (prevAfter) prevAfter.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); };

  // ------------------------------------------------------------ versie
  R.compare = function (a, b) { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; };
  const isNewer = () => R.latest && R.compare(R.latest, MV.VERSION.v) > 0;

  function showBanner(v) {
    let b = document.getElementById('update-banner');
    if (!b) { b = document.createElement('div'); b.id = 'update-banner'; b.className = 'update-banner glass'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.innerHTML = `${ic('sparkle', 20)}<span><b>${E(t('ver.available', { v }))}</b></span><button class="btn sm" data-act="refreshFull">${E(t('ver.update'))}</button><button class="icon-btn sm" data-act="dismissUpdate" aria-label="${E(t('common.close'))}">${ic('x', 16)}</button>`;
  }
  const hideBanner = () => { const b = document.getElementById('update-banner'); if (b) b.remove(); };
  MV.act.dismissUpdate = hideBanner;

  R.checkUpdate = async function (opts) {
    opts = opts || {};
    try {
      const r = await fetch('js/version.js?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error(String(r.status));
      const m = (await r.text()).match(/v:\s*'([0-9][0-9.]*)'/); if (!m) throw new Error('parse');
      R.latest = m[1]; const newer = isNewer(); if (newer) showBanner(R.latest); else hideBanner();
      if (!opts.silent) toast(newer ? t('ver.available', { v: R.latest }) : t('ver.upToDate'));
      return newer;
    } catch (e) { if (!opts.silent) toast(t('ver.updateFail'), 'warn'); return false; }
  };

  // ------------------------------------------------------------ gegevens verversen (zonder pagina te herladen)
  R.data = async function (opts) {
    opts = opts || {}; if (R.busy) return false; R.busy = true; setBusy(true);
    try {
      if (navigator.onLine === false) throw new Error('offline');
      const S = MV.store; await S.loadPublic(); if (S.user) await S.loadUserData();
      const p = S.profile; if (p && p.lat != null) { try { localStorage.removeItem('mv.wx.' + (+p.lat).toFixed(2) + ',' + (+p.lon).toFixed(2)); } catch (e) { /* ignore */ } }
      try { await MV.loadWeather(); } catch (e) { /* weer is niet kritiek */ }
      if (MV.S && MV.S.cache) MV.S.cache.clear(); MV.render({ keepScroll: true });
      await R.checkUpdate({ silent: true });
      if (!opts.silent) toast(isNewer() ? t('ver.available', { v: R.latest }) : t('ver.refreshed'));
      return true;
    } catch (e) { toast(e && e.message === 'offline' ? t('ver.offline') : t('ver.refreshFail'), 'warn'); return false; }
    finally { R.busy = false; setBusy(false); }
  };

  // ------------------------------------------------------------ volledig verversen (cache + service worker wissen, daarna herladen)
  R.full = async function () {
    if (R.busy) return; R.busy = true; setBusy(true); toast(t('ver.refreshing'));
    try {
      const urls = Array.from(document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=manifest]')).map((el) => el.src || el.href).filter((u) => u.startsWith(location.origin));
      urls.push(location.origin + location.pathname);
      await Promise.all(urls.map((u) => fetch(u, { cache: 'reload' }).catch(() => null)));             // ververs ook de HTTP-cache van de browser
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) { for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister(); }
      if (window.caches) { for (const k of await caches.keys()) await caches.delete(k); }
    } catch (e) { console.warn('full refresh', e); }
    const u = new URL(location.href); u.searchParams.set('_r', String(Date.now())); location.replace(u.toString());
  };
  try { const u = new URL(location.href); if (u.searchParams.has('_r')) { u.searchParams.delete('_r'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); } } catch (e) { /* ignore */ }

  function setBusy(on) { document.querySelectorAll('.tb-refresh').forEach((b) => b.classList.toggle('busy', on)); const p = document.getElementById('ptr'); if (p && !on) { p.classList.remove('busy', 'on'); p.style.transform = ''; } }

  MV.act.refreshData = () => R.data();
  MV.act.refreshFull = async () => { if (await MV.ui.confirmDlg(t('ver.fullConfirm'), { ok: t('ver.refreshFull') })) R.full(); };
  MV.act.checkUpdate = () => R.checkUpdate();

  // ------------------------------------------------------------ pull-to-refresh
  const TH = 64, MAXD = 110; let drag = null; let ptr = null;
  const IGNORE = 'input,textarea,select,.hscroll,.chips.scroll,.picker,.gantt,.matrix-wrap,.table-wrap,.stepper,.mpills,.seg,.heat,.wx-days,.crop-grid,.sheet,.sheet-wrap,.tl';
  function ptrEl() {
    if (ptr) return ptr; ptr = document.createElement('div'); ptr.id = 'ptr'; ptr.className = 'ptr glass'; ptr.setAttribute('aria-hidden', 'true'); ptr.innerHTML = ic('refresh', 22); document.body.appendChild(ptr); return ptr;
  }
  function eligible(target) {
    if (R.busy || document.body.classList.contains('no-scroll') || document.getElementById('modal')) return false;
    if ((window.scrollY || document.documentElement.scrollTop) > 0) return false;
    return !(target && target.closest && target.closest(IGNORE));
  }
  document.addEventListener('touchstart', (e) => { if (e.touches.length !== 1 || !eligible(e.target)) { drag = null; return; } drag = { y0: e.touches[0].clientY, x0: e.touches[0].clientX, on: false, d: 0 }; }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!drag) return; const tc = e.touches[0]; const dy = tc.clientY - drag.y0, dx = tc.clientX - drag.x0;
    if (!drag.on) { if (dy > 10 && Math.abs(dx) < dy) drag.on = true; else if (dy < -6 || Math.abs(dx) > 16) { drag = null; return; } else return; }
    if ((window.scrollY || 0) > 0) { drag = null; setBusy(false); return; }
    drag.d = Math.min(MAXD, (dy - 10) * 0.55); const p = ptrEl(); p.classList.add('on'); p.style.transform = `translate(-50%, ${Math.round(drag.d - 52)}px)`;
    const svg = p.querySelector('svg'); if (svg) svg.style.transform = `rotate(${Math.round((drag.d / TH) * 270)}deg)`; p.classList.toggle('ready', drag.d >= TH);
  }, { passive: true });
  const end = async () => {
    if (!drag) return; const was = drag; drag = null; const p = ptrEl();
    if (was.on && was.d >= TH) { p.classList.add('busy'); p.style.transform = 'translate(-50%, 14px)'; const ok = await R.data(); void ok; p.classList.remove('busy', 'on', 'ready'); p.style.transform = ''; const svg = p.querySelector('svg'); if (svg) svg.style.transform = ''; }
    else { p.classList.remove('on', 'ready'); p.style.transform = ''; const svg = p.querySelector('svg'); if (svg) svg.style.transform = ''; }
  };
  document.addEventListener('touchend', end, { passive: true }); document.addEventListener('touchcancel', end, { passive: true });

  // ------------------------------------------------------------ UI in de app (na elke render)
  const route = () => document.body.dataset.route || '';
  function versionCard() {
    const v = MV.VERSION; const notes = (v.notes && (v.notes[lang()] || v.notes.en || v.notes.nl)) || [];
    const d = U.fmtDate ? U.fmtDate(v.date, lang(), { day: 'numeric', month: 'long', year: 'numeric' }) : v.date;
    return `<section class="sec" data-ext="ver"><div class="sec-head"><h2>${E(t('ver.title'))}</h2></div><div class="card"><div class="ver-line"><b>${E(t('ver.current', { v: v.v, date: d }))}</b>${isNewer() ? `<span class="chip warn">${E(t('ver.newer'))}: ${E(R.latest)}</span>` : ''}</div>
      <div class="btn-row"><button class="btn tonal" data-act="refreshData">${ic('refresh', 16)}<span>${E(t('ver.refreshData'))}</span></button><button class="btn tonal" data-act="refreshFull">${ic('download', 16)}<span>${E(t('ver.refreshFull'))}</span></button><button class="btn plain" data-act="checkUpdate"><span>${E(t('ver.check'))}</span></button></div>
      <p class="muted small">${E(t('ver.fullHint'))}</p><details class="acc"><summary>${ic('sparkle', 18)}<span>${E(t('ver.whatsNew'))}</span>${ic('chevron-d', 16)}</summary><ul>${notes.map((n) => `<li>${E(n)}</li>`).join('')}</ul></details></div></section>`;
  }
  MV.onRender(function () {
    // knop in de balk (alleen zichtbaar op brede schermen; op touch-toestellen trek je naar beneden)
    const tbr = document.querySelector('.topbar .tb-r');
    if (tbr && !tbr.querySelector('.tb-refresh')) { const b = document.createElement('button'); b.className = 'icon-btn glass tb-refresh'; b.setAttribute('data-act', 'refreshData'); b.setAttribute('aria-label', t('ver.refreshBtn')); b.title = t('ver.refreshBtn'); b.innerHTML = ic('refresh', 18); tbr.insertBefore(b, tbr.querySelector('.icon-btn') || tbr.lastChild); }
    const page = document.querySelector('#view .page'); if (!page) return;
    if (route() === 'settings' && !page.querySelector('[data-ext=ver]')) page.insertAdjacentHTML('beforeend', versionCard());
    if (route() === 'admin' && !page.querySelector('[data-ext=admtools]')) {
      const seg = page.querySelector('.seg'); const html = `<div class="btn-row admin-tools" data-ext="admtools"><button class="btn tonal sm" data-act="refreshData">${ic('refresh', 14)}<span>${E(t('ver.refreshData'))}</span></button><button class="btn tonal sm" data-act="refreshFull">${ic('download', 14)}<span>${E(t('ver.refreshFull'))}</span></button><span class="chip">v${E(MV.VERSION.v)}</span>${isNewer() ? `<span class="chip warn">${E(t('ver.newer'))}: ${E(R.latest)}</span>` : ''}</div>`;
      if (seg) seg.insertAdjacentHTML('beforebegin', html); else page.insertAdjacentHTML('afterbegin', html);
    }
  });

  // controle bij opstart en wanneer je de app weer opent
  let lastCheck = 0;
  const auto = () => { if (Date.now() - lastCheck > 10 * 60 * 1000) { lastCheck = Date.now(); R.checkUpdate({ silent: true }); } };
  setTimeout(auto, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) auto(); });
})();
