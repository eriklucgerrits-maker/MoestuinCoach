/* views-account.js - Inloggen, onboarding, instellingen, iOS-installatiehulp */
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, S = MV.S;
  const lang = () => MV.i18n.lang;
  const langSelect = (cur, name, change) => `<select name="${name}" ${change ? `data-change="${change}"` : ''} aria-label="${E(t('settings.language'))}">${MV.i18n.languages().map((l) => `<option value="${l.code}" ${l.code === cur ? 'selected' : ''}>${E(l.name)}</option>`).join('')}</select>`;

  // ------------------------------------------------------------ AUTH
  S.auth = S.auth || { mode: 'login', error: '' };
  MV.views.auth = function () {
    const local = st().mode() === 'local'; const a = S.auth;
    return `<div class="auth"><div class="auth-card">
      <div class="auth-top"><div class="brand">${UI.logo}<b>${E(MV.CONFIG.appName)}</b></div>${langSelect(lang(), 'lang', 'authLang')}</div>
      <div class="auth-hero">${UI.avatar(3, 'happy', 'vruchtgewas', 120)}<h1>${E(t('auth.title'))}</h1><p class="muted">${E(t('auth.sub'))}</p></div>
      ${local ? `<div class="alert low"><p>🧪 ${E(t('auth.demo'))}</p></div>` : `<div class="seg"><button class="${a.mode === 'login' ? 'on' : ''}" data-act="authMode" data-mode="login">${E(t('auth.login'))}</button><button class="${a.mode === 'register' ? 'on' : ''}" data-act="authMode" data-mode="register">${E(t('auth.register'))}</button></div>`}
      <form data-form="auth" class="form" novalidate>
        ${local || a.mode === 'register' ? `<label>${E(t('auth.name'))}<input name="name" autocomplete="name" value="${E(a.name || '')}" required></label>` : ''}
        <label>${E(t('auth.email'))}<input type="email" name="email" autocomplete="email" value="${E(a.email || '')}" required></label>
        ${local ? '' : `<label>${E(t('auth.password'))}<input type="password" name="password" autocomplete="${a.mode === 'login' ? 'current-password' : 'new-password'}" minlength="8" required></label>`}
        ${a.error ? `<div class="alert high"><p>${E(a.error)}</p></div>` : ''}
        ${!local && a.mode === 'login' ? `<button type="button" class="link-btn" data-act="forgot">${E(t('auth.forgot'))}</button>` : ''}
        <button class="btn block lg" type="submit">${E(local ? t('auth.startDemo') : a.mode === 'login' ? t('auth.login') : t('auth.register'))}</button></form>
      ${local ? '' : `<div class="or"><span>${E(t('auth.or'))}</span></div><div class="social"><button class="btn ghost block" data-act="oauth" data-p="google">🇬 ${E(t('auth.google'))}</button><button class="btn ghost block" data-act="oauth" data-p="apple"> ${E(t('auth.apple'))}</button></div>`}
    </div></div>`;
  };
  MV.act.forgot = () => UI.modal({ title: t('auth.forgot'), cls: 'small', body: `<form data-form="forgot" class="form"><p class="muted">${E(t('auth.forgotSub'))}</p><label>${E(t('auth.email'))}<input type="email" name="email" value="${E(S.auth.email || '')}" required></label><button class="btn block">${E(t('auth.forgotSend'))}</button></form>` });
  MV.form.forgot = async (f) => { const email = new FormData(f).get('email').trim(); try { await st().backend.recover(email); } catch (e) { if (e.code !== 404) throw e; } UI.closeModal(); UI.toast('✉️ ' + t('auth.forgotSent')); };
  MV.views.reset = () => `<div class="auth"><div class="auth-card"><div class="auth-top"><div class="brand">${UI.logo}<b>${E(MV.CONFIG.appName)}</b></div></div><h1>${E(t('auth.resetTitle'))}</h1>
    <form data-form="reset" class="form"><label>${E(t('auth.newPw'))}<input type="password" name="password" minlength="8" autocomplete="new-password" required></label>${S.auth.error ? `<div class="alert high"><p>${E(S.auth.error)}</p></div>` : ''}<button class="btn block lg">${E(t('common.save'))}</button></form></div></div>`;
  MV.form.reset = async (f) => {
    const pw = new FormData(f).get('password'); const r = st().recovery;
    try { await st().backend.finishRecovery(r.userId, r.secret, pw); st().recovery = null; history.replaceState({}, '', location.pathname); S.auth.error = ''; S.auth.mode = 'login'; UI.toast('✓ ' + t('auth.resetDone')); MV.render(); }
    catch (e) { S.auth.error = e.message; MV.render(); }
  };
  MV.act.authMode = (el) => { S.auth.mode = el.dataset.mode; S.auth.error = ''; MV.render(); };
  MV.chg.authLang = (el) => { MV.i18n.setLang(el.value); MV.render(); };
  MV.act.oauth = (el) => st().backend.oauth(el.dataset.p).catch((e) => UI.toast(e.message, 'warn'));
  MV.form.auth = async (f) => {
    const fd = new FormData(f); const email = (fd.get('email') || '').trim(), pw = fd.get('password') || '', name = (fd.get('name') || '').trim();
    if (!email || !/.+@.+/.test(email)) { S.auth.error = t('auth.errEmail'); return MV.render(); }
    S.auth.email = email; S.auth.name = name; const b = st().backend; f.querySelector('button[type=submit]').disabled = true;
    try {
      let u;
      if (b.kind === 'local') u = await b.login(email, name);
      else { if (S.auth.mode === 'register' && pw.length < 8) { S.auth.error = t('auth.errPw'); return MV.render(); } if (!pw) { S.auth.error = t('auth.errCred'); return MV.render(); } u = S.auth.mode === 'register' ? await b.register(email, pw, name) : await b.login(email, pw); }
      S.auth.error = ''; await st().setUser(u); MV.afterLogin();
    } catch (e) { S.auth.error = e.code === 401 ? t('auth.errCred') : e.code === 409 ? t('auth.errExists') : e.message; MV.render(); }
  };

  // ------------------------------------------------------------ LOCATIE-KIEZER (onboarding + instellingen)
  S.loc = S.loc || { region: '', lat: 52.37, lon: 4.9, results: [], busy: false };
  function locPicker() {
    const l = S.loc;
    return `<div class="loc"><div class="chips">${MV.weather.PROVINCES.map(([n, la, lo]) => `<button type="button" class="chip ${l.region === n ? 'on' : ''}" data-act="pickProv" data-n="${E(n)}" data-la="${la}" data-lo="${lo}">${E(n)}</button>`).join('')}</div>
      <div class="searchrow"><input id="city-q" type="search" placeholder="${E(t('loc.city'))}" data-input="cityQ"><button type="button" class="btn ghost" data-act="citySearch">${E(t('common.search'))}</button><button type="button" class="btn ghost" data-act="gps">📍</button></div>
      <div id="city-res">${l.results.map((r, i) => `<button type="button" class="list-btn" data-act="pickCity" data-i="${i}">${E(r.name)} <small class="muted">${E(r.admin)}</small></button>`).join('')}</div>
      <p class="muted">${l.region ? '📍 ' + E(l.region) : E(t('loc.none'))}</p></div>`;
  }
  MV.act.pickProv = (el) => { Object.assign(S.loc, { region: el.dataset.n, lat: +el.dataset.la, lon: +el.dataset.lo, results: [] }); locRefresh(); };
  MV.inp.cityQ = (el) => { S.loc.q = el.value; };
  MV.act.citySearch = async () => { const q = (document.getElementById('city-q').value || '').trim(); if (!q) return; try { S.loc.results = await MV.weather.geocode(q); if (!S.loc.results.length) UI.toast(t('common.noResults')); } catch (e) { UI.toast(t('loc.offline'), 'warn'); } locRefresh(); };
  MV.act.pickCity = (el) => { const r = S.loc.results[+el.dataset.i]; Object.assign(S.loc, { region: r.name + (r.admin ? ', ' + r.admin : ''), lat: r.latitude || r.lat, lon: r.longitude || r.lon, results: [] }); locRefresh(); };
  MV.act.gps = () => { if (!navigator.geolocation) return UI.toast(t('loc.offline'), 'warn'); navigator.geolocation.getCurrentPosition((p) => { Object.assign(S.loc, { region: t('loc.mine'), lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3), results: [] }); locRefresh(); }, () => UI.toast(t('loc.denied'), 'warn')); };
  function locRefresh() { const el = document.querySelector('.loc'); if (el) { const q = document.getElementById('city-q'); const v = q && q.value; el.outerHTML = locPicker(); const n = document.getElementById('city-q'); if (n && v) n.value = v; } }

  // ------------------------------------------------------------ ONBOARDING
  S.onb = S.onb || { step: 1, name: '', garden: 'bak' };
  MV.views.onboarding = function () {
    const o = S.onb; const dots = [1, 2, 3, 4].map((i) => `<i class="${i === o.step ? 'on' : i < o.step ? 'past' : ''}"></i>`).join('');
    let body = '';
    if (o.step === 1) body = `<h1>${E(t('onb.welcome'))}</h1><p class="muted">${E(t('onb.nameQ'))}</p>
      <form data-form="onb1" class="form"><label>${E(t('auth.name'))}<input name="name" value="${E(o.name || (st().user && st().user.name) || '')}" required></label>
      <label>${E(t('settings.language'))}${langSelect(lang(), 'lang', 'onbLang')}</label><button class="btn block lg">${E(t('common.next'))}</button></form>`;
    if (o.step === 2) body = `<h1>${E(t('onb.whereQ'))}</h1><p class="muted">${E(t('onb.whereWhy'))}</p>${locPicker()}
      <div class="row-btns"><button class="btn ghost" data-act="onbBack">${E(t('common.back'))}</button><button class="btn" data-act="onb2">${E(t('common.next'))}</button></div>`;
    if (o.step === 3) body = `<h1>${E(t('onb.gardenQ'))}</h1><div class="radio-cards big">${['grond', 'bak', 'kas', 'balkon'].map((g) => `<button class="rc ${o.garden === g ? 'on' : ''}" data-act="pickGarden" data-g="${g}"><span>${{ grond: '🌾', bak: '🧺', kas: '🏡', balkon: '🪴' }[g]}</span><b>${E(t('garden.' + g))}</b><small>${E(t('garden.' + g + '.sub'))}</small></button>`).join('')}</div>
      <div class="row-btns"><button class="btn ghost" data-act="onbBack">${E(t('common.back'))}</button><button class="btn" data-act="onb3">${E(t('common.next'))}</button></div>`;
    if (o.step === 4) body = `<div class="center">${UI.avatar(2, 'happy', 'vruchtgewas', 130)}<h1>${E(t('onb.ready'))}</h1><p class="muted">${E(t('onb.readySub'))}</p></div>
      ${U.isIOS() && !U.isStandalone() ? `<div class="alert mid"><p>📲 ${E(t('ios.why'))}</p><button class="btn sm" data-act="iosHelp">${E(t('ios.how'))}</button></div>` : ''}
      <button class="btn ghost block" data-act="enableNotif">🔔 ${E(t('notif.enable'))}</button>
      <button class="btn block lg" data-act="onbFinish">🌱 ${E(t('onb.start'))}</button>`;
    return `<div class="auth"><div class="auth-card"><div class="dots">${dots}</div>${body}</div></div>`;
  };
  MV.chg.onbLang = (el) => { MV.i18n.setLang(el.value); S.onb.name = document.querySelector('[name=name]').value; MV.render(); };
  MV.form.onb1 = (f) => { S.onb.name = new FormData(f).get('name').trim(); S.onb.step = 2; MV.render(); };
  MV.act.onbBack = () => { S.onb.step--; MV.render(); };
  MV.act.onb2 = () => { if (!S.loc.region) return UI.toast(t('loc.pick'), 'warn'); S.onb.step = 3; MV.render(); };
  MV.act.pickGarden = (el) => { S.onb.garden = el.dataset.g; MV.render({ keepScroll: true }); };
  MV.act.onb3 = () => { S.onb.step = 4; MV.render(); };
  MV.act.onbFinish = async () => {
    await st().saveProfile({ name: S.onb.name || st().user.name, lang: lang(), region: S.loc.region, lat: S.loc.lat, lon: S.loc.lon, garden: S.onb.garden, onboarded: true });
    MV.afterLogin(true);
  };

  // ------------------------------------------------------------ iOS "Zet op beginscherm"
  const shareIcon = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#2F6FED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/></svg>';
  const plusIcon = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#2B332D" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  MV.act.iosHelp = () => UI.modal({ title: t('ios.title'), body: `<div class="ios"><p>${E(t('ios.intro'))}</p>
    <div class="ios-step"><div class="ios-n">1</div><div><b>${E(t('ios.s1'))}</b><div class="ios-vis"><div class="safari-bar"><span>‹ ›</span><span class="url">${E(location.hostname || 'moestuin')}</span><span class="hl">${shareIcon}</span></div></div></div></div>
    <div class="ios-step"><div class="ios-n">2</div><div><b>${E(t('ios.s2'))}</b><div class="ios-vis"><div class="menu-row">${plusIcon}<span>${E(t('ios.addHome'))}</span></div></div></div></div>
    <p class="muted">${E(t('ios.outro'))}</p></div>`, foot: `<button class="btn block" data-act="closeModal">${E(t('common.ok'))}</button>` });

  // ------------------------------------------------------------ INSTELLINGEN
  MV.views.settings = function () {
    const p = st().profile || {}; const u = st().user || {}; const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    const cfg = MV.CONFIG;
    return `<div class="stack"><h1>${E(t('nav.settings'))}</h1>
      <section class="card"><h2>${E(t('settings.profile'))}</h2><form data-form="profile" class="form">
        <label>${E(t('auth.name'))}<input name="name" value="${E(p.name || u.name || '')}"></label>
        <label>${E(t('settings.language'))}${langSelect(lang(), 'lang')}</label>
        <label>${E(t('settings.garden'))}<select name="garden">${['grond', 'bak', 'kas', 'balkon'].map((g) => `<option value="${g}" ${p.garden === g ? 'selected' : ''}>${E(t('garden.' + g))}</option>`).join('')}</select></label>
        <div><b class="lbl">${E(t('settings.location'))}</b><p>${p.region ? '📍 ' + E(p.region) : '–'} <button type="button" class="btn sm ghost" data-act="changeLoc">${E(t('common.change'))}</button></p></div>
        <button class="btn block">${E(t('common.save'))}</button></form></section>
      <section class="card"><h2>🔔 ${E(t('notif.title'))}</h2><p class="muted">${E(t('notif.desc'))}</p>
        <p>${E(t('notif.status'))}: <b>${E(t('notif.' + perm))}</b></p>
        <div class="row-btns">${perm !== 'granted' && perm !== 'unsupported' ? `<button class="btn" data-act="enableNotif">${E(t('notif.enable'))}</button>` : ''}${perm === 'granted' ? `<button class="btn ghost" data-act="testNotif">${E(t('notif.test'))}</button>` : ''}</div>
        ${U.isIOS() && !U.isStandalone() ? `<div class="alert mid"><p>📲 ${E(t('ios.why'))}</p></div>` : ''}</section>
      ${U.isIOS() ? `<section class="card"><h2>📲 ${E(t('ios.title'))}</h2><button class="btn ghost" data-act="iosHelp">${E(t('ios.how'))}</button></section>` : ''}
      <section class="card"><h2>${E(t('settings.account'))}</h2><p>${E(u.email || '')}</p><p class="muted">${E(t('settings.mode.' + st().mode()))}</p>
        <div class="row-btns">${st().isAdmin ? `<a class="btn" href="#/admin">⚙️ ${E(t('nav.admin'))}</a>` : ''}<button class="btn ghost" data-act="exportMine">${E(t('settings.export'))}</button><button class="btn ghost" data-act="logout">${E(t('auth.logout'))}</button>
        ${st().mode() === 'local' ? `<button class="btn ghost danger-t" data-act="resetDemo">${E(t('settings.reset'))}</button>` : ''}</div></section>
      ${st().isAdmin ? `<section class="card"><h2>🔌 ${E(t('conn.title'))}</h2><p class="muted">${E(t('conn.desc'))}</p><form data-form="conn" class="form">
        <label>Appwrite endpoint<input name="endpoint" value="${E(cfg.appwrite.endpoint)}" placeholder="https://cloud.appwrite.io/v1"></label>
        <label>Project ID<input name="projectId" value="${E(cfg.appwrite.projectId)}"></label>
        <div class="two"><label>Database ID<input name="databaseId" value="${E(cfg.appwrite.databaseId)}"></label><label>Bucket ID<input name="bucketId" value="${E(cfg.appwrite.bucketId)}"></label></div>
        <label>${E(t('conn.aiMode'))}<select name="aiMode">${['auto', 'proxy', 'direct', 'demo'].map((m) => `<option ${cfg.ai.mode === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
        <div class="two"><label>AI base URL<input name="baseUrl" value="${E(cfg.ai.baseUrl)}"></label><label>AI model<input name="model" value="${E(cfg.ai.model)}"></label></div>
        <label>AI key (${E(t('conn.keyWarn'))})<input name="apiKey" type="password" value="${E(cfg.ai.apiKey)}" autocomplete="off"></label>
        <label>Push VAPID public key<input name="vapid" value="${E(cfg.push.vapidPublicKey)}"></label>
        <div class="row-btns"><button class="btn">${E(t('conn.save'))}</button><button type="button" class="btn ghost" data-act="connClear">${E(t('conn.clear'))}</button></div></form></section>` : ''}
      <p class="muted center">${E(MV.CONFIG.appName)} · ${E(t('settings.mode.' + st().mode()))}</p></div>`;
  };
  MV.act.changeLoc = () => { S.loc = { region: (st().profile || {}).region || '', lat: (st().profile || {}).lat, lon: (st().profile || {}).lon, results: [] }; UI.modal({ title: t('settings.location'), body: locPicker(), foot: `<button class="btn block" data-act="saveLoc">${E(t('common.save'))}</button>` }); };
  MV.act.saveLoc = async () => { if (!S.loc.region) return; await st().saveProfile({ region: S.loc.region, lat: S.loc.lat, lon: S.loc.lon }); UI.closeModal(); MV.loadWeather(); MV.afterChange(); };
  MV.form.profile = async (f) => { const fd = new FormData(f); await st().saveProfile({ name: fd.get('name').trim(), lang: fd.get('lang'), garden: fd.get('garden') }); UI.toast('✓ ' + t('toast.saved')); MV.afterChange(); };
  MV.act.logout = async () => { await st().signOut(); MV.afterLogout(); };
  MV.act.resetDemo = async () => { if (await UI.confirmDlg(t('settings.resetConfirm'), { danger: true, ok: t('common.delete') })) { await st().signOut(); st().resetDemo(); location.reload(); } };
  MV.act.exportMine = () => U.download('moestuinvriendje-export.json', JSON.stringify({ profile: st().profile, plants: st().plants, logs: st().logs, seeds: st().seeds }, null, 1), 'application/json');
  MV.form.conn = (f) => {
    const fd = new FormData(f);
    localStorage.setItem('mv.config', JSON.stringify({ appwrite: { endpoint: fd.get('endpoint').trim(), projectId: fd.get('projectId').trim(), databaseId: fd.get('databaseId').trim() || 'moestuin', bucketId: fd.get('bucketId').trim() || 'photos' },
      ai: { mode: fd.get('aiMode'), baseUrl: fd.get('baseUrl').trim(), model: fd.get('model').trim(), apiKey: fd.get('apiKey') }, push: { vapidPublicKey: fd.get('vapid').trim() } }));
    location.reload();
  };
  MV.act.connClear = () => { localStorage.removeItem('mv.config'); location.reload(); };
})();
