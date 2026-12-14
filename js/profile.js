/* profile.js - persoonlijk profiel: profielfoto, korte omschrijving, eigen kleur (+ rijen in Profiel voor delen en rondleiding).
   Voorkeuren staan in de Appwrite-accountvoorkeuren (account/prefs): geen nieuwe tabel of kolom nodig. In demo-modus in localStorage. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon, UI = MV.ui, st = () => MV.store;

  // hook na elke render (refresh.js in versie 2.1 levert MV.onRender; deze terugval is alleen voor het geval dat bestand ontbreekt)
  if (!MV.onRender) {
    const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender;
    MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); };
  }

  const ACC = [
    { id: 'green', light: '#3B7A50', dark: '#8DCB9C' }, { id: 'terra', light: '#B85A35', dark: '#EB8F69' }, { id: 'blue', light: '#3B72B8', dark: '#7DB3EA' },
    { id: 'purple', light: '#7653C2', dark: '#B7A2F0' }, { id: 'pink', light: '#C2477A', dark: '#EE8DB5' }, { id: 'gold', light: '#9A6A08', dark: '#E7B24E' }
  ];
  const P = MV.prefs = { data: null, _for: null, loading: false, avatarUrl: '', ACC };
  const uid = () => (st().user && st().user.$id) || null;
  const key = (u) => 'mv.prefs.' + u;
  P.ready = () => !!uid() && P._for === uid();
  P.get = (k, d) => { const v = P.data && P.data[k]; return v === undefined || v === '' || v === null ? d : v; };

  P.read = async function () {
    const u = uid(); if (!u) return {}; let d = {}; const b = st().backend;
    try { d = JSON.parse(localStorage.getItem(key(u)) || '{}') || {}; } catch (e) { d = {}; }
    if (b && b.kind === 'appwrite') { try { const r = await b.req('GET', '/account/prefs'); if (r && typeof r === 'object') d = Object.assign({}, d, r); } catch (e) { /* offline: lokale kopie */ } }
    return d;
  };
  P.save = async function (patch) {
    const u = uid(); if (!u) return null; const next = Object.assign({}, P.data || {}, patch); P.data = next;
    try { localStorage.setItem(key(u), JSON.stringify(next)); } catch (e) { /* vol */ }
    P.lastSaveError = null;
    const b = st().backend; if (b && b.kind === 'appwrite') { try { await b.req('PATCH', '/account/prefs', { body: { prefs: next } }); } catch (e) { P.lastSaveError = e; console.warn('prefs', e); } }
    if (patch.accent !== undefined) P.applyAccent();
    return next;
  };
  P.applyAccent = function () {
    let el = document.getElementById('mv-accent'); if (!el) { el = document.createElement('style'); el.id = 'mv-accent'; document.head.appendChild(el); }
    const a = ACC.find((x) => x.id === P.get('accent', 'green')) || ACC[0]; const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
    el.textContent = a.id === 'green' ? '' : `[data-theme=light]{--tint:${a.light};--tint-soft:rgba(${rgb(a.light)},.12)}[data-theme=dark]{--tint:${a.dark};--tint-soft:rgba(${rgb(a.dark)},.16)}`;
  };
  P.ensure = function () {
    const u = uid();
    if (!u) { if (P._for) { P._for = null; P.data = null; P.avatarUrl = ''; P.applyAccent(); } return; }
    if (P._for === u || P.loading) return; P.loading = true;
    P.read().then(async (d) => {
      P.data = d; P._for = u; P.avatarUrl = '';
      if (d.avatarId) { try { P.avatarUrl = (await st().backend.photoUrl(d.avatarId)) || ''; } catch (e) { P.avatarUrl = ''; } }
      P.applyAccent(); P.loading = false; MV.render({ keepScroll: true });
    }).catch(() => { P.loading = false; P._for = u; P.data = P.data || {}; });
  };
  P.displayName = () => (st().profile && st().profile.name) || (st().user && st().user.name) || '';
  P.initial = () => (P.displayName() || '?').slice(0, 1).toUpperCase();
  const avatarInner = () => (P.avatarUrl ? `<img src="${E(P.avatarUrl)}" alt="${E(t('pe.photoAlt'))}">` : E(P.initial()));

  // ------------------------------------------------------------ vierkante, verkleinde profielfoto
  function squareBlob(file, size) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file); const img = new Image();
      img.onload = () => {
        const s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = (img.height - s) / 2; const c = document.createElement('canvas'); c.width = c.height = size;
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, s, s, 0, 0, size, size);
        c.toBlob((b) => { URL.revokeObjectURL(url); b ? resolve(b) : reject(new Error('blob')); }, 'image/jpeg', 0.86);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); }; img.src = url;
    });
  }
  P.squareBlob = squareBlob;

  // ------------------------------------------------------------ profiel aanpassen (sheet)
  MV.act.editProfile = function () {
    if (!P.ready()) return; const cur = P.get('accent', 'green');
    UI.modal({ title: t('pe.title'), body: `<form data-form="profileEdit" class="form pe-form">
      <div class="pe-av-row"><div class="me-big pe-av" id="pe-av">${avatarInner()}</div><div class="btn-row"><label class="btn tonal sm">${ic('camera', 16)}<span>${E(t('pe.take'))}</span><input type="file" accept="image/*" capture="user" hidden data-change="avatarPick"></label>
        <label class="btn tonal sm">${ic('image', 16)}<span>${E(t('pe.choose'))}</span><input type="file" accept="image/*" hidden data-change="avatarPick"></label>${P.avatarUrl ? `<button type="button" class="btn plain sm danger-t" data-act="avatarRemove">${ic('trash', 14)}<span>${E(t('pe.remove'))}</span></button>` : ''}</div></div>
      <label>${E(t('pe.name'))}<input name="name" value="${E(P.displayName())}" maxlength="40" required autocomplete="name"></label>
      <label>${E(t('pe.tagline'))}<input name="tagline" value="${E(P.get('tagline', ''))}" maxlength="60" placeholder="${E(t('pe.taglinePh'))}"></label>
      <div><b class="lbl">${E(t('pe.color'))}</b><div class="swatches" role="radiogroup" aria-label="${E(t('pe.color'))}">${ACC.map((a) => `<button type="button" class="swatch ${cur === a.id ? 'on' : ''}" role="radio" aria-checked="${cur === a.id}" data-act="pickAccent" data-a="${a.id}" style="--sl:${a.light};--sd:${a.dark}" aria-label="${E(t('acc.' + a.id))}" title="${E(t('acc.' + a.id))}"></button>`).join('')}</div></div>
      <button class="btn block lg" type="submit">${E(t('common.save'))}</button></form>` });
  };
  // korte, begrijpelijke reden + technische code tussen haakjes (handig om door te sturen)
  P.explain = function (stage, e) {
    const c = e && e.code, ty = (e && e.type) || ''; const tech = [stage, c, ty].filter(Boolean).join(' · ');
    let msg;
    if (stage === 'read') msg = t('pe.errRead');
    else if (e instanceof TypeError || (e && /Failed to fetch|NetworkError|network/i.test(e.message || ''))) msg = t('pe.errNet');
    else if (c === 401) msg = t('pe.err401');
    else if (c === 404 && stage === 'upload') msg = t('pe.err404');
    else if (c === 403 && /transformations/.test(ty)) msg = t('pe.errPlan');
    else if (c === 413 || /file_size|too_large/.test(ty)) msg = t('pe.err413');
    else if (c === 400 && stage === 'upload') msg = t('pe.err400');
    else if (c === 429) msg = t('pe.err429');
    else if (stage === 'show') msg = t('pe.errShow');
    else msg = t('pe.photoFail');
    return `${msg} (${tech})`;
  };
  MV.chg.avatarPick = async (el) => {
    const f = el.files && el.files[0]; el.value = ''; if (!f) return;
    let stage = 'read', id = '';
    try {
      const blob = await squareBlob(f, 320);
      stage = 'upload'; const old = P.get('avatarId', ''); id = await st().savePhoto(blob);
      stage = 'save'; await P.save({ avatarId: id });
      stage = 'show'; const url = (await st().backend.photoUrl(id)) || '';
      if (!url) { const fe = (MV.photoFix && MV.photoFix.lastError) || {}; const err = new Error('show'); err.code = fe.code; err.type = fe.type; throw err; }
      P.avatarUrl = url; if (old && old !== id) { try { await st().backend.deletePhoto(old); } catch (e) { /* ignore */ } }
      const av = document.getElementById('pe-av'); if (av) av.innerHTML = avatarInner();
      MV.render({ keepScroll: true });
      if (P.lastSaveError) UI.toast(t('pe.syncFail'), 'warn'); else UI.toast(t('pe.photoSaved'));
    } catch (e) { console.warn('profielfoto', stage, e); UI.toast(P.explain(stage, e), 'warn'); }
  };
  MV.act.avatarRemove = async () => {
    const old = P.get('avatarId', ''); await P.save({ avatarId: '' }); P.avatarUrl = ''; if (old) { try { await st().backend.deletePhoto(old); } catch (e) { /* ignore */ } }
    UI.closeModal(); MV.render({ keepScroll: true });
  };
  MV.act.pickAccent = async (el) => {
    const a = el.dataset.a; await P.save({ accent: a });
    document.querySelectorAll('.swatch').forEach((s) => { const on = s.dataset.a === a; s.classList.toggle('on', on); s.setAttribute('aria-checked', String(on)); });
  };
  MV.form.profileEdit = async (f) => {
    const fd = new FormData(f); const name = String(fd.get('name') || '').trim(); if (!name) return;
    await st().saveProfile({ name }); await P.save({ tagline: String(fd.get('tagline') || '').trim().slice(0, 60) });
    UI.closeModal(); UI.toast(t('pe.saved')); MV.render({ keepScroll: true });
  };

  // ------------------------------------------------------------ in de app tekenen
  const rowsHtml = () => `<section class="sec" data-ext="pers"><div class="group">
    <button class="row link-row" data-act="editProfile"><span class="row-ic">${ic('user', 18)}</span><div class="row-main"><b>${E(t('pers.edit'))}</b><small class="muted">${E(t('pers.editSub'))}</small></div>${ic('chevron-r', 16)}</button>
    <button class="row link-row" data-act="shareGarden"><span class="row-ic">${ic('share', 18)}</span><div class="row-main"><b>${E(t('pers.share'))}</b><small class="muted">${E(t('pers.shareSub'))}</small></div>${ic('chevron-r', 16)}</button>
    <button class="row link-row" data-act="startTour"><span class="row-ic">${ic('play', 18)}</span><div class="row-main"><b>${E(t('pers.tour'))}</b><small class="muted">${E(t('pers.tourSub'))}</small></div>${ic('chevron-r', 16)}</button></div></section>`;
  MV.onRender(function () {
    P.ensure(); if (!P.ready()) return;
    const me = document.querySelector('.topbar .me'); if (me) { if (P.avatarUrl) { me.classList.add('has-img'); me.innerHTML = `<img src="${E(P.avatarUrl)}" alt="">`; } else { me.classList.remove('has-img'); me.textContent = P.initial(); } }
    if ((document.body.dataset.route || '') === 'settings') {
      const head = document.querySelector('#view .profile-head');
      if (head && !head.dataset.ext) {
        head.dataset.ext = '1'; head.classList.add('pers-head'); const email = (st().user && st().user.email) || ''; const tag = P.get('tagline', '');
        head.innerHTML = `<div class="me-big pers-av">${avatarInner()}</div><div class="pers-info"><b>${E(P.displayName())}</b>${tag ? `<span>${E(tag)}</span>` : ''}<small class="muted">${E(email)}</small></div><button class="btn tonal sm" data-act="editProfile">${ic('pencil', 14)}<span>${E(t('pe.edit'))}</span></button>`;
      }
      if (head && !document.querySelector('#view [data-ext=pers]')) head.insertAdjacentHTML('afterend', rowsHtml());
    }
  });
})();
