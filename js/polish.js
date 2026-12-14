/* polish.js - Demo & test-kaart (Beheer, Testlab, Profiel) en automatisch starten van de demo (?demo=1&autostart=1). */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon, UI = MV.ui, st = () => MV.store;
  const hasReal = () => !!(MV.CONFIG && MV.CONFIG.appwrite && MV.CONFIG.appwrite.endpoint && MV.CONFIG.appwrite.projectId);

  function demoCard() {
    const local = st().mode() === 'local'; const base = location.pathname;
    return `<section class="card" data-ext="demo"><div class="sec-head"><h2>${ic('flask', 18)} ${E(t('dm.title'))}</h2></div>
      <p class="muted">${E(local ? t('dm.in') : t('dm.intro'))}</p>
      <div class="btn-row">${local
        ? `<button class="btn" data-act="demoReload">${ic('refresh', 16)}<span>${E(t('dm.reload'))}</span></button>${hasReal() ? `<a class="btn tonal" href="${E(base)}?demo=0">${E(t('dm.back'))}</a>` : ''}`
        : `<a class="btn" href="${E(base)}?demo=1&autostart=1">${ic('play', 16)}<span>${E(t('dm.start'))}</span></a>`}
        <button class="btn tonal" data-act="startTour">${ic('sparkle', 16)}<span>${E(t('dm.tour'))}</span></button></div>
      <p class="muted small">${E(local ? (hasReal() ? '' : t('dm.noReal')) : t('dm.startSub'))}</p></section>`;
  }
  MV.act.demoReload = async (el) => {
    if (el) el.disabled = true; UI.toast(t('dm.reloading'));
    try { await st().wipeData(); } catch (e) { console.warn(e); }
    if (MV.act.loadScenario) await MV.act.loadScenario(null);
  };
  let auto = false;
  MV.onRender(function () {
    const route = document.body.dataset.route || ''; const page = document.querySelector('#view .page');
    if (page && !page.querySelector('[data-ext=demo]') && st().user) {
      const labs = st().labsEnabled && st().labsEnabled();
      if (route === 'testlab' || (route === 'settings' && labs) || (route === 'admin' && /#\/admin\/settings/.test(location.hash))) page.insertAdjacentHTML('beforeend', demoCard());
    }
    // ?demo=1&autostart=1: direct een testtuinier met voorbeeldtuin openen
    if (!auto && !st().user && st().mode() === 'local' && /[?&]autostart=1/.test(location.search) && MV.act.testAccount) {
      auto = true; try { history.replaceState(null, '', location.pathname + '?demo=1' + location.hash); } catch (e) { /* ignore */ }
      Promise.resolve(MV.act.testAccount({})).catch((e) => console.warn('autostart', e));
    }
  });
})();
