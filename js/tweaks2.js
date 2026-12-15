/* tweaks2.js - versie 2.4: kleine logica- en tekstcorrecties zonder de basisbestanden aan te raken.
   1) Installatie-uitleg voor iOS 26/27 (iPhone én iPad) met de juiste stappen
   2) Profiel: de rij "Profiel aanpassen" dubbelde de knop "Aanpassen" in de profielkaart → weg
   3) Een plant opent weer op het tabblad "Plan" (het gekozen tabblad bleef onthouden voor een volgende plant)
   4) "Zaai 0 cm diep" bij lichtkiemers → "strooi op de grond"
   5) Testlab-verhaal verwees naar de oude knopnaam "Start deze plant" */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon;
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }

  // ---------------------------------------------------------------- 1. installeren op het beginscherm
  const isIPad = () => /iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const host = () => location.hostname || 'moestuin';
  function mock(tab, n) {
    if (n === 2) return tab === 'ipad' ? `<div class="ios-vis"><div class="safari-bar"><span class="url">${E(host())}</span><span class="hl">${ic('share', 20)}</span></div></div>` : `<div class="ios-vis"><div class="safari-bar"><span class="url">${E(host())}</span><span class="hl">⋯</span></div><div class="menu-row"><span>${E(t('ios.mock.share'))}</span>${ic('share', 20)}</div></div>`;
    if (n === 3) return `<div class="ios-vis"><div class="menu-row"><span>${E(t('ios.mock.add'))}</span>${ic('plus', 22)}</div></div>`;
    if (n === 4) return `<div class="ios-vis"><div class="menu-row"><span>${E(t('ios.mock.web'))}</span><i class="tg on"></i></div></div>`;
    return '';
  }
  MV.act.iosTab = (el) => { try { localStorage.setItem('mv.iosTab', el.dataset.tab); } catch (e) { /* ignore */ } MV.act.iosHelp(); };
  MV.act.iosHelp = function () {
    const tab = localStorage.getItem('mv.iosTab') || (isIPad() ? 'ipad' : 'iphone'); const k = tab === 'ipad' ? 'pd' : 'ph';
    const steps = [1, 2, 3, 4].map((n) => `<div class="ios-step"><div class="ios-n">${n}</div><div><b>${E(t(`ios.${k}${n}`))}</b>${mock(tab, n)}</div></div>`).join('');
    MV.ui.modal({ title: t('ios.title'), body: `<div class="ios"><p>${E(t('ios.intro'))}</p><div class="seg ios-tabs"><button class="${tab === 'iphone' ? 'on' : ''}" data-act="iosTab" data-tab="iphone">${E(t('ios.tab.iphone'))}</button><button class="${tab === 'ipad' ? 'on' : ''}" data-act="iosTab" data-tab="ipad">${E(t('ios.tab.ipad'))}</button></div>${steps}<p class="muted">${E(t('ios.outro'))}</p></div>`,
      foot: `<button class="btn block" data-act="closeModal">${E(t('common.ok'))}</button>` });
  };

  // ---------------------------------------------------------------- 3. plant opent op "Plan"
  const vp = MV.views && MV.views.plant;
  if (typeof vp === 'function') MV.views.plant = function (id) { const S = MV.S || (MV.S = {}); if (S._plantSeen !== id) { S._plantSeen = id; S.plantTab = 'plan'; } return vp.apply(this, arguments); };

  // ---------------------------------------------------------------- 4. lichtkiemers
  const t0 = MV.i18n.t; MV.i18n.t = function (k, p) { if (k === 'tip.sow' && p && p.depth != null && +p.depth <= 0.2) k = 'tip.sowSurface'; return t0.call(this, k, p); };

  // ---------------------------------------------------------------- 2 + 5. na elke render
  const OLD_LABELS = [/“Start deze plant”/g, /“Start this plant”/g];
  MV.onRender(function () {
    const route = document.body.dataset.route || '';
    if (route !== 'plant') { if (MV.S) MV.S._plantSeen = null; }
    if (route === 'settings') document.querySelectorAll('[data-ext=pers] .row[data-act=editProfile]').forEach((r) => r.remove());
    if (route === 'testlab') document.querySelectorAll('#view details.story').forEach((d) => {
      if (d.dataset.fixed) return; d.dataset.fixed = '1'; const walk = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
      nodes.forEach((n) => { let v = n.nodeValue; OLD_LABELS.forEach((re) => { v = v.replace(re, '“' + t('crop.start') + '”'); }); if (v !== n.nodeValue) n.nodeValue = v; });
    });
  });
})();
