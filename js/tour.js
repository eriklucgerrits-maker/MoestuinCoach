/* tour.js - rondleiding voor de eerste keer: donkere achtergrond, uitgespaarde markering, tekstwolkje, Overslaan / Terug / Volgende.
   Start automatisch één keer na het aanmelden (echte omgeving), en opnieuw via Profiel of Demo & test. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon, st = () => MV.store, P = MV.prefs;
  const T = MV.tour = { active: false, i: 0, busy: false };
  const nav = (n) => `.tabbar a.tb[href="#/${n}"],.side a.nv[href="#/${n}"]`;
  const STEPS = [
    { id: 's1', center: true },
    { id: 's2', route: '#/home', targets: ['#view .sec'] },
    { id: 's3', route: '#/garden/active', targets: [nav('garden')] },
    { id: 's4', route: '#/garden/active', targets: ['#view .title-row a[href="#/start"]', '#view .empty-card a.btn', '#view .title-row'] },
    { id: 's5', route: '#/discover/calendar', targets: [nav('discover')] },
    { id: 's6', route: '#/insights', targets: [nav('insights')] },
    { id: 's7', route: '', targets: ['.dock .fab', '.side-sos'] },
    { id: 's8', route: '#/settings', targets: [nav('settings')] },
    { id: 's9', center: true, route: '#/home' }
  ];
  T.steps = STEPS;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const uid = () => (st().user && st().user.$id) || 'anon';
  const flagKey = () => 'mv.tour.' + uid();
  T.isDone = () => localStorage.getItem(flagKey()) === '1' || (P && P.get && P.get('tourDone', false) === true);
  T.markDone = async () => { try { localStorage.setItem(flagKey(), '1'); } catch (e) { /* ignore */ } if (P && P.save && P.ready()) { try { await P.save({ tourDone: true }); } catch (e) { /* ignore */ } } };
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  T.findTarget = (sel) => { for (const s of sel || []) { for (const el of document.querySelectorAll(s)) if (visible(el)) return el; } return null; };

  // ------------------------------------------------------------ overlay
  function build() {
    if (document.getElementById('tour')) return document.getElementById('tour');
    const el = document.createElement('div'); el.id = 'tour'; el.className = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tour-t');
    el.innerHTML = `<div class="tour-block"></div><div class="tour-hole"></div><div class="tour-bubble glass-strong" tabindex="-1"><i class="tour-arrow"></i><div class="tour-meta"><span class="tour-step"></span><div class="tour-dots"></div></div>
      <h3 id="tour-t"></h3><p class="tour-p"></p><div class="tour-actions"><button class="btn plain sm" data-act="tourSkip" type="button"></button><span class="grow"></span><button class="btn tonal sm" data-act="tourBack" type="button"></button><button class="btn sm" data-act="tourNext" type="button"></button></div></div>`;
    document.body.appendChild(el);
    const stop = (e) => e.preventDefault(); el.addEventListener('wheel', stop, { passive: false }); el.addEventListener('touchmove', stop, { passive: false });
    return el;
  }
  function place() {
    const el = document.getElementById('tour'); if (!el || !T.active) return; const step = STEPS[T.i]; const bub = el.querySelector('.tour-bubble'); const hole = el.querySelector('.tour-hole'); const arrow = el.querySelector('.tour-arrow');
    const vw = document.documentElement.clientWidth, vh = window.innerHeight; const bw = Math.min(340, vw - 24); bub.style.width = bw + 'px'; const bh = bub.offsetHeight; const target = step.center ? null : T.findTarget(step.targets);
    el.classList.toggle('center', !target); arrow.style.display = target ? '' : 'none';
    if (!target) { hole.style.display = 'none'; bub.style.left = Math.round((vw - bw) / 2) + 'px'; bub.style.top = Math.round(Math.max(16, (vh - bh) / 2)) + 'px'; bub.dataset.pos = 'center'; return; }
    const pad = 6; const r = target.getBoundingClientRect(); const hx = Math.max(4, r.left - pad), hy = Math.max(4, r.top - pad); const hw = Math.min(vw - 8 - hx, r.width + pad * 2), hh = Math.min(vh - 8 - hy, r.height + pad * 2);
    hole.style.display = 'block'; Object.assign(hole.style, { left: hx + 'px', top: hy + 'px', width: hw + 'px', height: hh + 'px' });
    const side = r.right < 300 && vw >= 900; const below = vh - (hy + hh) - 16; const above = hy - 16; let left, top, pos;
    if (side) { pos = 'right'; left = hx + hw + 16; top = Math.max(12, Math.min(vh - bh - 12, hy + hh / 2 - bh / 2)); }
    else if (below >= bh + 8) { pos = 'below'; top = hy + hh + 14; left = hx + hw / 2 - bw / 2; }
    else if (above >= bh + 8) { pos = 'above'; top = hy - bh - 14; left = hx + hw / 2 - bw / 2; }
    else { pos = 'below'; top = Math.max(12, Math.min(vh - bh - 12, hy + hh + 14)); left = hx + hw / 2 - bw / 2; }
    left = Math.max(12, Math.min(vw - bw - 12, left)); bub.style.left = Math.round(left) + 'px'; bub.style.top = Math.round(top) + 'px'; bub.dataset.pos = pos;
    if (pos === 'right') { arrow.style.left = '-7px'; arrow.style.top = Math.round(Math.max(16, Math.min(bh - 16, hy + hh / 2 - top))) + 'px'; }
    else { arrow.style.top = ''; arrow.style.left = Math.round(Math.max(18, Math.min(bw - 18, hx + hw / 2 - left))) + 'px'; }
  }
  async function waitFor(sels, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (T.findTarget(sels)) return true; await sleep(60); } return false; }
  async function show(i) {
    if (T.busy) return; T.busy = true; T.i = Math.max(0, Math.min(STEPS.length - 1, i)); const step = STEPS[T.i]; const el = build(); const bub = el.querySelector('.tour-bubble');
    try {
      if (step.route && (location.hash.split('?')[0] || '#/home') !== step.route) { el.classList.add('moving'); location.hash = step.route; await sleep(420); }
      if (!step.center) await waitFor(step.targets, 1600);
      const target = step.center ? null : T.findTarget(step.targets);
      if (target && target.closest('#view')) { target.scrollIntoView({ block: 'center', behavior: 'instant' }); await sleep(30); }
      const last = T.i === STEPS.length - 1, first = T.i === 0;
      el.querySelector('.tour-step').textContent = t('tour.step', { n: T.i + 1, total: STEPS.length });
      el.querySelector('.tour-dots').innerHTML = STEPS.map((_, k) => `<i class="${k === T.i ? 'on' : k < T.i ? 'past' : ''}"></i>`).join('');
      el.querySelector('#tour-t').textContent = t(`tour.${step.id}.t`); el.querySelector('.tour-p').textContent = t(`tour.${step.id}.p`);
      const skip = el.querySelector('[data-act=tourSkip]'), back = el.querySelector('[data-act=tourBack]'), next = el.querySelector('[data-act=tourNext]');
      skip.textContent = t('tour.skip'); skip.style.visibility = last ? 'hidden' : ''; back.textContent = t('tour.back'); back.style.display = first ? 'none' : ''; next.textContent = t(last ? 'tour.done' : 'tour.next');
      el.classList.remove('moving'); place(); bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); next.focus({ preventScroll: true });
    } finally { T.busy = false; }
  }
  T.start = async function (opts) {
    if (T.active) return; if (!st().user) return; T.active = true; document.addEventListener('keydown', onKey, true); window.addEventListener('resize', place); await show(0);
  };
  T.finish = async function (goHome) {
    if (!T.active) return; T.active = false; document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', place);
    const el = document.getElementById('tour'); if (el) el.remove(); await T.markDone(); if (goHome && location.hash !== '#/home') location.hash = '#/home';
  };
  function onKey(e) { if (!T.active) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); T.finish(true); } else if (e.key === 'ArrowRight' || e.key === 'Enter') { if (document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-act=tourSkip],[data-act=tourBack]')) return; e.preventDefault(); e.stopPropagation(); MV.act.tourNext(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); MV.act.tourBack(); } }
  MV.act.startTour = () => { try { MV.ui.closeModal(); } catch (e) { /* ignore */ } T.start({ manual: true }); };
  MV.act.tourNext = () => { if (T.busy) return; if (T.i >= STEPS.length - 1) T.finish(true); else show(T.i + 1); };
  MV.act.tourBack = () => { if (T.busy || T.i === 0) return; show(T.i - 1); };
  MV.act.tourSkip = () => T.finish(true);

  // ------------------------------------------------------------ automatisch starten (eerste keer)
  let timer = null, armed = false;
  // alleen voor nieuwe gebruikers: een profiel dat ouder is dan 3 dagen (bestaande accounts bij een update) krijgt de rondleiding niet automatisch; via Profiel kan het altijd
  T.isNewUser = () => { const c = st().profile && st().profile.$createdAt; const ts = c ? Date.parse(c) : NaN; return isNaN(ts) || Date.now() - ts < 3 * 86400e3; };
  T.canAuto = () => st().user && st().profile && st().profile.onboarded && st().mode() === 'appwrite' && P && P.ready() && T.isNewUser() && !T.isDone() && !T.active && !document.getElementById('modal');
  MV.onRender(function () {
    if (T.active) { place(); return; }
    if (armed || !T.canAuto()) return; armed = true; clearTimeout(timer);
    timer = setTimeout(() => { armed = false; if (T.canAuto()) T.start(); }, 900);
  });
  // 'Wis alles' in het Testlab begint opnieuw: ook de rondleiding
  const wipe = MV.act.wipeAll; if (typeof wipe === 'function') MV.act.wipeAll = async function () { const u = uid(); const r = await wipe.apply(this, arguments); if (!st().user) { try { localStorage.removeItem('mv.tour.' + u); localStorage.removeItem('mv.prefs.' + u); } catch (e) { /* ignore */ } } return r; };
})();
