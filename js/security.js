/* security.js - versie 2.5: veilig wachtwoordherstel, e-mailbevestiging, wachtwoord wijzigen, overal uitloggen, privacy-uitleg.
   Ontwerp (privacy eerst):
   - Wachtwoord vergeten → Appwrite stuurt een tijdelijke link (1 uur geldig) naar het e-mailadres van het account. Wij zeggen NOOIT of een adres bij een account hoort (zelfde melding bij onbekend adres).
   - De geheime code (secret) uit de link wordt meteen uit de adresbalk gehaald (history.replaceState) en alleen in het geheugen / sessionStorage van dit tabblad bewaard.
   - Bij een nieuw wachtwoord: minstens 10 tekens, geen veelgebruikt wachtwoord, beide velden gelijk. De server (Appwrite Policies) kan strenger zijn; die meldingen worden vertaald.
   - Geen wachtwoorden of e-mailadressen in localStorage, console of logboek. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon, UI = MV.ui, st = () => MV.store;
  const S = MV.S || (MV.S = {}); S.sec = S.sec || { err: '', expired: false, notice: '' }; S.auth = S.auth || { mode: 'login', error: '' };
  const Sec = MV.sec = { MIN: 10, pending: null, cooldownMs: 60000 };
  const REC = 'mv.rec', CD = 'mv.rec.cd', VCD = 'mv.ver.cd';
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }, del(k) { try { sessionStorage.removeItem(k); } catch (e) { /* ignore */ } } };

  // ------------------------------------------------------------ 0. link-gegevens uit de adresbalk halen (loopt vóór het opstarten van de app)
  function purgeCaches() { try { if (!window.caches) return; caches.keys().then((ks) => ks.forEach((k) => caches.open(k).then((c) => c.keys().then((rs) => rs.forEach((r) => { if (/[?&]secret=/.test(r.url)) c.delete(r); }))))); } catch (e) { /* ignore */ } }
  Sec.capture = function () {
    let u; try { u = new URL(location.href); } catch (e) { return; } const sp = u.searchParams;
    if (sp.has('secret') && sp.has('userId')) {
      const kind = sp.get('recovery') ? 'recovery' : sp.get('verify') ? 'verify' : '';
      if (kind) {
        const exp = Date.parse((sp.get('expire') || '').replace(' ', '+')) || Date.now() + 3600e3;
        Sec.pending = { kind, userId: sp.get('userId'), secret: sp.get('secret'), expire: exp };
        ['userId', 'secret', 'expire', 'recovery', 'verify'].forEach((k) => sp.delete(k));
        try { history.replaceState(null, '', u.pathname + (sp.toString() ? '?' + sp.toString() : '') + u.hash); } catch (e) { /* ignore */ }
        if (kind === 'recovery') ss.set(REC, JSON.stringify({ userId: Sec.pending.userId, secret: Sec.pending.secret, expire: exp }));
      }
    }
    if (!Sec.pending) { let r = null; try { r = JSON.parse(ss.get(REC) || 'null'); } catch (e) { r = null; } if (r && r.expire > Date.now()) Sec.pending = { kind: 'recovery', userId: r.userId, secret: r.secret, expire: r.expire }; else ss.del(REC); }
    if (Sec.pending && Sec.pending.kind === 'recovery') st().recovery = { userId: Sec.pending.userId, secret: Sec.pending.secret };
    purgeCaches();
  };
  Sec.capture();
  const clearRecovery = () => { st().recovery = null; if (Sec.pending && Sec.pending.kind === 'recovery') Sec.pending = null; ss.del(REC); };
  Sec.recoveryUrl = () => location.origin + location.pathname + '?recovery=1';
  Sec.verifyUrl = () => location.origin + location.pathname + '?verify=1';

  // ------------------------------------------------------------ wachtwoordregels
  const COMMON = new Set(['password', 'wachtwoord', 'welkom', 'geheim', 'qwerty', 'qwertz', 'azerty', 'letmein', 'iloveyou', 'admin', 'abc123', 'moestuin', 'moestuinvriendje', 'test', 'test1234', 'changeme', 'passw0rd', 'secret', 'monkey', 'dragon', 'football', 'voetbal', 'amsterdam', 'nederland', 'holland', 'tuinieren', 'welkom01', 'welkom123', 'wachtwoord1', 'password1', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'passwort', 'bienvenido', 'contrasena', 'motdepasse']);
  const seq = (pw) => pw.length >= 6 && Array.from(pw).every((c, i, a) => i === 0 || Math.abs(c.charCodeAt(0) - a[i - 1].charCodeAt(0)) === 1);
  Sec.isCommon = function (pw) { const l = String(pw).toLowerCase(); const core = l.replace(/[^a-z]/g, ''); const stripped = l.replace(/[0-9!@#$%^&*._-]+$/, '');
    return COMMON.has(l) || COMMON.has(core) || COMMON.has(stripped) || /^(.)\1+$/.test(pw) || seq(pw) || /^\d{1,10}$/.test(pw) && pw.length < 12; };
  Sec.check = function (pw, o) {
    o = o || {}; pw = String(pw || ''); const email = String(o.email || '').toLowerCase(); const local = email.split('@')[0]; const low = pw.toLowerCase();
    const len = pw.length >= Sec.MIN, common = !Sec.isCommon(pw), noEmail = !email || !(low.includes(email) || (local.length >= 4 && low.includes(local)));
    const match = o.confirm === undefined ? true : pw.length > 0 && pw === o.confirm; const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
    let level = 0; if (pw.length) level = 1; if (len && common && noEmail) { level = 2; if (pw.length >= 14 || (pw.length >= 12 && (classes >= 3 || /\s/.test(pw)))) level = 3; }
    return { len, common, noEmail, match, level, classes, valid: len && common && noEmail && match };
  };
  const pwError = (c) => (!c.len ? t('sec.err.short', { n: Sec.MIN }) : !c.common ? t('sec.err.common') : !c.noEmail ? t('sec.err.personal') : !c.match ? t('sec.err.mismatch') : '');
  // serverfouten → begrijpelijke tekst
  Sec.mapError = function (e, ctx) {
    const c = e && e.code, ty = String((e && e.type) || ''), msg = String((e && e.message) || ''), all = ty + ' ' + msg;
    if (e instanceof TypeError || /Failed to fetch|NetworkError/i.test(msg)) return { kind: 'net', text: t('sec.err.net') };
    if (c === 429) return { kind: '429', text: t('sec.err.429') };
    if (ctx === 'reset' && (c === 401 || /invalid_token|token/i.test(ty) || /invalid token|expired/i.test(msg))) return { kind: 'expired', text: t('sec.reset.expired') };
    if (ctx === 'change' && c === 401) return { kind: 'old', text: t('sec.err.old') };
    if (/dictionary/i.test(all)) return { kind: 'dict', text: t('sec.err.dict') };
    if (/recent/i.test(all)) return { kind: 'recent', text: t('sec.err.recent') };
    if (/personal/i.test(all)) return { kind: 'personal', text: t('sec.err.personal') };
    if (c === 400 && /password/i.test(all)) return { kind: 'policy', text: t('sec.err.policy') };
    return { kind: 'generic', text: t('sec.err.generic') };
  };

  // ------------------------------------------------------------ UI-bouwstenen
  const eye = () => `<button type="button" class="pw-eye" data-act="secEye" aria-label="${E(t('sec.pw.show'))}" aria-pressed="false">${ic('eye', 18)}</button>`;
  const meter = () => `<div class="pw-meter" data-l="0"><div class="bars" role="img" aria-label="${E(t('sec.pw.strength'))}"><i></i><i></i><i></i></div><span class="pw-lbl" aria-live="polite"></span></div>`;
  const rules = (withEmail) => `<ul class="pw-rules"><li data-r="len">${E(t('sec.rule.len', { n: Sec.MIN }))}</li><li data-r="common">${E(t('sec.rule.common'))}</li>${withEmail ? `<li data-r="email">${E(t('sec.rule.email'))}</li>` : ''}<li data-r="match">${E(t('sec.rule.match'))}</li></ul>`;
  const noteBox = (m, cls) => `<div class="note ${cls || 'high'}">${ic(cls === 'low' ? 'check-circle' : 'alert', 18)}<p>${E(m)}</p></div>`;
  const langSel = () => `<select data-change="authLang" aria-label="${E(t('settings.language'))}">${MV.i18n.languages().map((l) => `<option value="${l.code}" ${l.code === MV.i18n.lang ? 'selected' : ''}>${E(l.name)}</option>`).join('')}</select>`;
  const pwField = (label, name, auto, extra) => `<label>${E(label)}<div class="pw"><input type="password" name="${name}" autocomplete="${auto}" autocapitalize="off" autocorrect="off" spellcheck="false" ${extra || ''}>${eye()}</div></label>`;
  MV.act.secEye = (el) => { const inp = el.parentElement.querySelector('input'); if (!inp) return; const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; el.setAttribute('aria-pressed', String(show)); el.setAttribute('aria-label', t(show ? 'sec.pw.hide' : 'sec.pw.show')); el.classList.toggle('on', show); };
  function updateForm(form) {
    if (!form) return; const pw = form.querySelector('input[name=password]'); const pw2 = form.querySelector('input[name=password2]'); if (!pw) return;
    const email = (st().user && st().user.email) || (form.querySelector('input[name=email]') || {}).value || ''; const c = Sec.check(pw.value, { email, confirm: pw2 ? pw2.value : undefined });
    const m = form.querySelector('.pw-meter'); if (m) { m.dataset.l = String(pw.value ? c.level : 0); const l = m.querySelector('.pw-lbl'); if (l) l.textContent = pw.value ? t(['', 'sec.pw.weak', 'sec.pw.ok', 'sec.pw.strong'][c.level]) : ''; }
    form.querySelectorAll('.pw-rules li').forEach((li) => { const r = li.dataset.r; const on = r === 'len' ? c.len : r === 'common' ? pw.value.length > 0 && c.common : r === 'email' ? pw.value.length > 0 && c.noEmail : r === 'match' ? !!pw2 && pw2.value.length > 0 && c.match : false; li.classList.toggle('ok', !!on); });
  }
  MV.inp.secPw = (el) => updateForm(el.closest('form'));

  // ------------------------------------------------------------ 1. wachtwoord vergeten (aanvragen)
  let cdTimer = null;
  const cdLeft = (k) => Math.max(0, Math.ceil(((+ss.get(k) || 0) + Sec.cooldownMs - Date.now()) / 1000));
  function tickForgot() {
    const btn = document.getElementById('fg-btn'); const again = document.getElementById('fg-again');
    if (!document.getElementById('modal') || (!btn && !again)) { clearInterval(cdTimer); cdTimer = null; return; }
    const s = cdLeft(CD); const lbl = s > 0 ? t('sec.forgot.wait', { s }) : null;
    if (btn) { btn.disabled = s > 0; btn.querySelector('span').textContent = lbl || t('sec.forgot.send'); }
    if (again) { again.disabled = s > 0; again.querySelector('span').textContent = lbl || t('sec.forgot.again'); }
  }
  const forgotForm = () => `<form data-form="forgot" class="form" novalidate><p class="muted">${E(t('sec.forgot.intro'))}</p>
    <label>${E(t('auth.email'))}<input type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false" value="${E(S.auth.email || '')}" required></label>
    <div id="fg-err"></div><button class="btn block" type="submit" id="fg-btn">${ic('mail', 18)}<span>${E(t('sec.forgot.send'))}</span></button><small class="muted">${E(t('sec.forgot.note'))}</small></form>`;
  const forgotSent = () => `<div class="fg-sent">${ic('mail', 30)}<h3>${E(t('sec.forgot.sentT'))}</h3><p>${E(t('sec.forgot.sentP'))}</p><button class="btn tonal block" type="button" id="fg-again" data-act="forgotAgain">${ic('refresh', 16)}<span>${E(t('sec.forgot.again'))}</span></button></div>`;
  MV.act.forgot = function () { UI.modal({ title: t('sec.forgot.title'), cls: 'small', body: forgotForm() }); tickForgot(); clearInterval(cdTimer); cdTimer = setInterval(tickForgot, 1000); };
  MV.act.forgotAgain = function () { const b = document.querySelector('#modal .sheet-body'); if (b) { b.innerHTML = forgotForm(); tickForgot(); } };
  MV.form.forgot = async function (f) {
    const email = String(new FormData(f).get('email') || '').trim().toLowerCase(); const box = document.getElementById('fg-err'); const show = (m) => { if (box) box.innerHTML = noteBox(m); }; if (box) box.innerHTML = '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return show(t('sec.err.email')); if (cdLeft(CD) > 0) return;
    const btn = document.getElementById('fg-btn'); const b = st().backend; if (!b || b.kind === 'local' || !b.req) return show(t('sec.err.generic')); if (btn) btn.disabled = true;
    try { await b.req('POST', '/account/recovery', { body: { email, url: Sec.recoveryUrl() } }); }
    catch (e) {
      if (!(e && e.code === 404)) {   // onbekend adres (404) krijgt dezelfde melding als een bekend adres
        if (btn) btn.disabled = false; const ty = String((e && e.type) || '') + ' ' + String((e && e.message) || '');
        if (e && e.code === 400 && /url|host|platform|redirect/i.test(ty)) return show(t('sec.err.host')); if (e && e.code === 400 && /email/i.test(ty)) return show(t('sec.err.email')); return show(Sec.mapError(e, 'forgot').text);
      }
    }
    ss.set(CD, String(Date.now())); S.auth.email = email; const body = document.querySelector('#modal .sheet-body'); if (body) body.innerHTML = forgotSent(); tickForgot();
  };

  // ------------------------------------------------------------ 2. nieuw wachtwoord kiezen (na de link in de e-mail)
  MV.views.reset = function () {
    const head = `<div class="auth-top"><div class="brand">${UI.logo}<b>${E(MV.CONFIG.appName)}</b></div>${langSel()}</div>`;
    if (S.sec.expired) return `<div class="auth"><div class="auth-card glass-strong">${head}<h1>${E(t('sec.reset.title'))}</h1>${noteBox(t('sec.reset.expired'), 'mid')}<button class="btn block lg" data-act="resetNewLink">${E(t('sec.reset.newLink'))}</button><button class="link-btn" data-act="resetCancel">${E(t('sec.reset.cancel'))}</button></div></div>`;
    return `<div class="auth"><div class="auth-card glass-strong">${head}<h1>${E(t('sec.reset.title'))}</h1><p class="muted">${E(t('sec.reset.intro'))}</p>
      <form data-form="reset2" class="form" novalidate autocomplete="off">${pwField(t('auth.newPw'), 'password', 'new-password', `minlength="${Sec.MIN}" required data-input="secPw"`)}${meter()}${pwField(t('sec.reset.pw2'), 'password2', 'new-password', 'required data-input="secPw"')}${rules(false)}
        <div id="rs-err">${S.sec.err ? noteBox(S.sec.err) : ''}</div><button class="btn block lg" type="submit">${E(t('sec.reset.save'))}</button></form><button class="link-btn" data-act="resetCancel">${E(t('sec.reset.cancel'))}</button></div></div>`;
  };
  MV.act.resetCancel = () => { clearRecovery(); S.sec.err = ''; S.sec.expired = false; try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* ignore */ } MV.render(); };
  MV.act.resetNewLink = () => { clearRecovery(); S.sec.err = ''; S.sec.expired = false; MV.render(); setTimeout(() => MV.act.forgot(), 30); };
  async function localSignOut() { try { if (st().user) await st().signOut(); } catch (e) { st().user = null; } }
  MV.form.reset2 = async function (f) {
    const fd = new FormData(f); const pw = String(fd.get('password') || ''), pw2 = String(fd.get('password2') || ''); const rec = st().recovery; if (!rec) return MV.render();
    const box = document.getElementById('rs-err'); const setErr = (m) => { S.sec.err = m; if (box) box.innerHTML = m ? noteBox(m) : ''; }; const c = Sec.check(pw, { confirm: pw2 }); const bad = pwError(c); if (bad) return setErr(bad);
    const btn = f.querySelector('button[type=submit]'); if (btn) btn.disabled = true; setErr('');
    try { await st().backend.req('PUT', '/account/recovery', { body: { userId: rec.userId, secret: rec.secret, password: pw } }); }
    catch (e) { if (btn) btn.disabled = false; const m = Sec.mapError(e, 'reset'); if (m.kind === 'expired') { /* recovery blijft gezet zodat het verlopen-scherm getoond wordt */ ss.del(REC); if (Sec.pending && Sec.pending.kind === 'recovery') Sec.pending = null; S.sec.expired = true; return MV.render(); } return setErr(m.text); }
    f.reset(); clearRecovery(); await localSignOut(); S.sec.err = ''; S.sec.expired = false; S.sec.notice = t('sec.reset.done'); S.auth.mode = 'login'; S.auth.error = ''; UI.toast(t('sec.reset.done')); try { location.hash = ''; } catch (e2) { /* ignore */ } MV.render();
  };

  // ------------------------------------------------------------ 3. inlogscherm: wachtwoord tonen, regels bij registreren
  const origAuth = MV.form.auth;
  if (typeof origAuth === 'function') MV.form.auth = async function (f) {
    S.sec.notice = '';
    if (st().mode() !== 'local' && S.auth.mode === 'register') {
      const fd = new FormData(f); const email = String(fd.get('email') || '').trim(); const c = Sec.check(fd.get('password'), { email }); const bad = pwError(c);
      if (bad) { S.auth.email = email; S.auth.name = String(fd.get('name') || '').trim(); S.auth.error = bad; return MV.render(); }
    }
    const r = await origAuth.apply(this, arguments); if (st().user) Sec.prune();
    if (S.auth.mode === 'register' && S.auth.error && /password/i.test(S.auth.error)) { const m = Sec.mapError({ code: 400, message: S.auth.error }, 'register'); if (m.kind !== 'generic') { S.auth.error = m.text; MV.render(); } }
    return r;
  };
  function wrapPw(inp) { if (inp.parentElement.classList.contains('pw')) return; const w = document.createElement('div'); w.className = 'pw'; inp.parentNode.insertBefore(w, inp); w.appendChild(inp); w.insertAdjacentHTML('beforeend', eye()); }
  function enhanceAuth() {
    const f = document.querySelector('.auth-card form[data-form=auth]'); if (!f || f.dataset.sec) return; f.dataset.sec = '1';
    const em = f.querySelector('input[name=email]'); if (em) { em.setAttribute('autocapitalize', 'off'); em.setAttribute('autocorrect', 'off'); em.setAttribute('spellcheck', 'false'); em.setAttribute('autocomplete', 'username'); em.setAttribute('inputmode', 'email'); }
    const pw = f.querySelector('input[name=password]'); const register = S.auth.mode === 'register';
    if (pw) { wrapPw(pw); pw.setAttribute('autocomplete', register ? 'new-password' : 'current-password'); pw.setAttribute('autocapitalize', 'off'); pw.setAttribute('autocorrect', 'off'); pw.setAttribute('spellcheck', 'false');
      if (register) { pw.setAttribute('minlength', String(Sec.MIN)); pw.setAttribute('data-input', 'secPw'); pw.closest('label').insertAdjacentHTML('afterend', `<div class="pw-extra"><small class="muted">${E(t('sec.pw.hint', { n: Sec.MIN }))}</small>${meter()}</div>`); } }
    if (S.sec.notice) f.insertAdjacentHTML('afterbegin', noteBox(S.sec.notice, 'low'));
  }

  // ------------------------------------------------------------ 4. e-mailadres bevestigen
  async function sendVerification(auto) {
    const b = st().backend; if (!b || b.kind !== 'appwrite') return; if (cdLeft(VCD) > 0) return UI.toast(t('sec.err.429'), 'warn');
    try { await b.req('POST', '/account/verification', { body: { url: Sec.verifyUrl() } }); ss.set(VCD, String(Date.now())); UI.toast(t(auto ? 'sec.ver.auto' : 'sec.ver.sent')); } catch (e) { UI.toast(Sec.mapError(e, 'verify').text, 'warn'); }
  }
  MV.act.secVerify = () => sendVerification(false);
  async function processPending() {
    const p = Sec.pending; if (!p || p.kind !== 'verify' || Sec.busy) return; Sec.busy = true; Sec.pending = null; const b = st().backend; if (!b || !b.req) { Sec.busy = false; return; }
    try { await b.req('PUT', '/account/verification', { body: { userId: p.userId, secret: p.secret } }); if (st().user) st().user.emailVerification = true; UI.toast(t('sec.ver.done')); } catch (e) { UI.toast(t('sec.ver.fail'), 'warn'); }
    Sec.busy = false; MV.render({ keepScroll: true });
  }
  function autoVerify() {
    const u = st().user; if (!u || st().mode() !== 'appwrite' || u.emailVerification !== false) return; const made = Date.parse(u.$createdAt || u.registration || '') || 0; const key = 'mv.verAuto.' + u.$id;
    if (made && Date.now() - made < 10 * 60 * 1000 && !localStorage.getItem(key)) { try { localStorage.setItem(key, '1'); } catch (e) { /* ignore */ } sendVerification(true); }
  }

  // ------------------------------------------------------------ 5. wachtwoord wijzigen / overal uitloggen / privacy (Profiel)
  MV.act.secChangePw = () => UI.modal({ title: t('sec.changePw'), cls: 'small', focus: false, body: `<form data-form="secChange" class="form" novalidate>${pwField(t('sec.cur'), 'old', 'current-password')}${pwField(t('auth.newPw'), 'password', 'new-password', 'data-input="secPw"')}${meter()}${pwField(t('sec.reset.pw2'), 'password2', 'new-password', 'data-input="secPw"')}${rules(true)}<div id="cp-err"></div><button class="btn block lg" type="submit">${E(t('common.save'))}</button></form>` });
  MV.form.secChange = async function (f) {
    const fd = new FormData(f); const old = String(fd.get('old') || ''), pw = String(fd.get('password') || ''), pw2 = String(fd.get('password2') || ''); const box = document.getElementById('cp-err'); const show = (m) => { if (box) box.innerHTML = m ? noteBox(m) : ''; };
    if (!old) return show(t('sec.err.old')); const bad = pwError(Sec.check(pw, { email: (st().user || {}).email, confirm: pw2 })); if (bad) return show(bad); if (pw === old) return show(t('sec.err.recent'));
    const btn = f.querySelector('button[type=submit]'); if (btn) btn.disabled = true; show('');
    try { await st().backend.req('PATCH', '/account/password', { body: { password: pw, oldPassword: old } }); } catch (e) { if (btn) btn.disabled = false; return show(Sec.mapError(e, 'change').text); }
    f.reset(); UI.closeModal(); UI.toast(t('sec.changed')); Sec.afterChange(pw);
  };
  MV.act.secSignOutAll = async () => {
    if (!(await UI.confirmDlg(t('sec.allOut.confirm'), { danger: true, ok: t('sec.allOut') }))) return;
    try { await st().backend.req('DELETE', '/account/sessions'); } catch (e) { return UI.toast(Sec.mapError(e, 'out').text, 'warn'); }
    try { localStorage.removeItem('cookieFallback'); } catch (e) { /* ignore */ } await localSignOut(); if (MV.afterLogout) MV.afterLogout(); else { location.hash = ''; MV.render(); }
  };

  // ------------------------------------------------------------ 6. oude sessies laten vervallen na een wachtwoordwijziging
  // Appwrite beëindigt bij een nieuw wachtwoord niet vanzelf de sessies op andere apparaten. Daarom geldt per apparaat: een sessie die ouder is dan het tijdstip van de
  // laatste wachtwoordwijziging (user.passwordUpdate) is niet meer geldig. Draait alleen als dat tijdstip sinds de vorige keer op dit apparaat veranderd is (dus zelden).
  const PW = 'mv.pwSeen.';
  Sec.pruning = false;
  Sec.prune = async function () {
    const u = st().user, b = st().backend; if (!u || !b || b.kind !== 'appwrite' || !b.req || Sec.pruning) return; const pu = Date.parse(u.passwordUpdate || ''); if (!pu) return;
    let seen = null; try { seen = localStorage.getItem(PW + u.$id); } catch (e) { /* ignore */ } if (seen === u.passwordUpdate) return;
    Sec.pruning = true;
    try {
      let list; try { list = (await b.req('GET', '/account/sessions')).sessions || []; } catch (e) { return; }                       // volgende keer opnieuw
      const stale = list.filter((s) => Date.parse(s.$createdAt) + 1000 < pu); const cur = list.find((s) => s.current); const others = stale.filter((s) => !s.current); let removed = 0, failed = 0;
      for (const s of others) { try { await b.req('DELETE', '/account/sessions/' + encodeURIComponent(s.$id)); removed++; } catch (e) { failed++; } }
      const curStale = !!cur && stale.some((s) => s.$id === cur.$id);
      if (!failed) { try { localStorage.setItem(PW + u.$id, u.passwordUpdate); } catch (e) { /* ignore */ } }
      if (curStale) { S.sec.notice = t('sec.relogin'); await localSignOut(); if (MV.afterLogout) MV.afterLogout(); else { location.hash = ''; MV.render(); } }
      else if (removed) UI.toast(t('sec.revoked', { n: removed }));
    } finally { Sec.pruning = false; }
  };
  // na een wachtwoordwijziging in Profiel: andere sessies weg, daarna dit apparaat opnieuw laten inloggen met het nieuwe wachtwoord (dat alleen in dit geheugen bestaat).
  // Appwrite weigert een nieuwe sessie zolang er een actieve is (user_session_already_exists), daarom eerst de huidige beëindigen. Zo is elke sessie die overblijft nieuwer dan de wijziging.
  Sec.afterChange = async function (newPw) {
    const b = st().backend, u0 = st().user; if (!b || b.kind !== 'appwrite' || !u0 || !u0.email) return; let loggedOut = false;
    try {
      const before = (await b.req('GET', '/account/sessions')).sessions || []; let ok = true;
      for (const s of before.filter((x) => !x.current)) { try { await b.req('DELETE', '/account/sessions/' + encodeURIComponent(s.$id)); } catch (e) { ok = false; } }
      try { await b.req('DELETE', '/account/sessions/current'); loggedOut = true; try { localStorage.removeItem('cookieFallback'); } catch (e) { /* ignore */ } } catch (e) { return; }
      await b.req('POST', '/account/sessions/email', { body: { email: u0.email, password: newPw } }); loggedOut = false;
      const me = await b.req('GET', '/account'); if (me && st().user) st().user.passwordUpdate = me.passwordUpdate;
      const u = st().user; if (u && ok && u.passwordUpdate) { try { localStorage.setItem(PW + u.$id, u.passwordUpdate); } catch (e) { /* ignore */ } }
      if (before.length > 1 && ok) UI.toast(t('sec.revokedNow'));
    } catch (e) {
      if (loggedOut) { S.sec.notice = t('sec.changedRelogin'); await localSignOut(); if (MV.afterLogout) MV.afterLogout(); else { location.hash = ''; MV.render(); } }   // zeldzaam: de nieuwe sessie lukte niet
    }
  };
  function secCard() {
    const u = st().user || {}; const live = st().mode() === 'appwrite'; const v = !!u.emailVerification;
    const live1 = !live ? '' : `<div class="sec-ver ${v ? 'ok' : 'no'}">${ic(v ? 'check-circle' : 'mail', 20)}<div class="sv-t"><b>${E(t(v ? 'sec.ver.ok' : 'sec.ver.no'))}</b>${v ? '' : `<small class="muted">${E(t('sec.ver.why'))}</small>`}</div>${v ? '' : `<button class="btn tonal sm" data-act="secVerify">${E(t('sec.ver.send'))}</button>`}</div>
      <div class="group flat"><button class="row link-row" data-act="secChangePw"><span class="row-ic">${ic('shield', 18)}</span><div class="row-main"><b>${E(t('sec.changePw'))}</b><small class="muted">${E(t('sec.changePw.sub'))}</small></div>${ic('chevron-r', 16)}</button>
      <button class="row link-row" data-act="secSignOutAll"><span class="row-ic">${ic('logout', 18)}</span><div class="row-main"><b>${E(t('sec.allOut'))}</b><small class="muted">${E(t('sec.allOut.sub'))}</small></div>${ic('chevron-r', 16)}</button></div>`;
    return `<section class="card sec-card" data-ext="security"><div class="sec-head"><h2>${ic('shield', 18)} ${E(t('sec.title'))}</h2></div>${live1}<details class="acc"><summary>${ic('book', 18)}<span>${E(t('sec.priv.title'))}</span>${ic('chevron-d', 16)}</summary><ul>${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<li>${E(t('sec.priv.' + i))}</li>`).join('')}</ul></details></section>`;
  }

  MV.onRender(function () {
    enhanceAuth(); const route = document.body.dataset.route || '';
    if (route === 'settings' && st().user) { const page = document.querySelector('#view .page'); if (page && !page.querySelector('[data-ext=security]')) { const a = page.querySelector('[data-ext=pers]') || page.querySelector('.profile-head'); if (a) a.insertAdjacentHTML('afterend', secCard()); } }
    processPending(); autoVerify(); Sec.prune();
  });
})();
