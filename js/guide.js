/* guide.js - versie 2.5: begeleiding bij een plant.
   1) Na het starten van een nieuwe plant: een rustige pop-up met wat je nu doet en wat je kunt verwachten (uit te zetten met "Niet meer tonen").
   2) Plan-tab: tik op een stap, de stappenbalk of het ⓘ voor wat er verwacht wordt + tips voor die fase; van daaruit naar de Kennis-tab (juiste fase open) of de gewaspagina. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon, UI = MV.ui, S = MV.S || (MV.S = {}), st = () => MV.store;
  const PH = { sow: 'germination', germinate: 'germination', prick: 'pricking', harden: 'hardening', transplant: 'transplant', thin: 'care', support: 'care', harvest: 'harvest', water: 'care', feed: 'care', prune: 'care' };
  const lang = () => MV.i18n.lang, H = () => MV.helpers, EN = () => MV.engine;
  const crop = (p) => st().crop(p.cropId) || {};
  const garden = () => (st().profile && st().profile.garden) || 'bak';
  const cname = (c) => (H().cname ? H().cname(c) : (c.name && (c.name[lang()] || c.name.en || c.name.nl)) || c.id);
  const fmt = (iso) => U.fmtDate(iso, lang(), { day: 'numeric', month: 'long' });
  const icon = (c) => (MV.cropIcon ? MV.cropIcon(c, 40) : `<span class="em">${E(c.emoji || '🌱')}</span>`);
  const taskName = (k) => t('task.' + k, { plant: '' }).trim();
  const stepName = (k) => { const v = t('step.' + k); return v === 'step.' + k ? taskName(k) : v; };
  const hintOf = (k) => { const h = t('hint.' + k); return h === 'hint.' + k ? '' : h; };
  const plantById = (id) => (st().plants || []).find((x) => x.$id === id);
  const hashPlant = () => { const m = /#\/plant\/([^/?#]+)/.exec(location.hash); return m ? decodeURIComponent(m[1]) : ''; };
  const SIDE = () => (EN() && EN().SIDE) || ['support', 'thin'];
  const li = (arr) => `<ul>${arr.filter(Boolean).map((x) => `<li>${E(x)}</li>`).join('')}</ul>`;

  // ---------------------------------------------------------------- voorkeur "niet meer tonen"
  const hidden = () => { try { if (MV.prefs && MV.prefs.ready && MV.prefs.ready()) return MV.prefs.get('hideStartTips', false) === true; } catch (e) { /* ignore */ } return localStorage.getItem('mv.hideStartTips') === '1'; };
  const setHidden = (v) => { try { localStorage.setItem('mv.hideStartTips', v ? '1' : '0'); } catch (e) { /* ignore */ } try { if (MV.prefs && MV.prefs.save && MV.prefs.ready()) MV.prefs.save({ hideStartTips: !!v }); } catch (e) { /* ignore */ } };
  MV.chg.tipsHide = (el) => setHidden(el.checked);

  // ---------------------------------------------------------------- 1. pop-up na het starten
  const orig = MV.form.startPlant;
  if (typeof orig === 'function') MV.form.startPlant = async function () {
    const before = new Set((st().plants || []).map((p) => p.$id)); const r = await orig.apply(this, arguments);
    const np = (st().plants || []).find((p) => !before.has(p.$id)); if (np) { S.welcomeFor = np.$id; setTimeout(maybeWelcome, 80); } return r;
  };
  function maybeWelcome() {
    const id = S.welcomeFor; if (!id || hashPlant() !== id) return; if (MV.tour && MV.tour.active) return; S.welcomeFor = null; if (hidden()) return; const p = plantById(id); if (!p) return;
    setTimeout(() => { if (hashPlant() === id && !document.getElementById('modal')) showStart(p); }, 450);
  }
  function showStart(p) {
    const c = crop(p), r = H().calc(p), sow = r.steps.find((s) => s.key === 'sow'), sowDone = !!(sow && sow.done); const nowKey = !sowDone ? 'sow' : (r.next ? r.next.key : 'harvest'); const phase = !sowDone ? 'germination' : r.phase;
    const nowText = !sowDone ? t('guide.sowFuture', { date: fmt(sow.due) }) : hintOf(nowKey); const tips = EN().tips(c, phase, garden()).slice(0, 2);
    const exp = []; if (sowDone) exp.push(t('guide.sowDone', { date: fmt(sow.done) }));
    const up = r.steps.filter((s) => !s.done && !SIDE().includes(s.key) && s.key !== 'sow' && s.key !== 'harvest'); const pick = up.slice(0, 2); const wt = up.find((s) => s.waiting); if (wt && !pick.includes(wt)) pick.push(wt);   // de vorstwacht wordt altijd genoemd
    pick.forEach((s) => exp.push(s.waiting ? t('guide.waitFrost', { date: fmt(s.due) }) : t('guide.nextStep', { task: stepName(s.key), date: fmt(s.due) })));
    exp.push(t('guide.harvest', { date: fmt(r.harvestDue) }));
    const m = UI.modal({ title: t('guide.start.title', { name: p.name }), cls: 'small tipsheet', focus: false, body: `<div class="tip-hero"><span class="tip-ico">${icon(c)}</span><p class="muted">${E(t('guide.start.sub'))}</p></div>
      <section class="tip-block"><h4>${ic(MV.stepIconName ? MV.stepIconName(nowKey) : 'sprout', 16)} ${E(t('guide.now'))}</h4><p><b>${E(taskName(nowKey))}</b></p>${nowText ? `<p>${E(nowText)}</p>` : ''}</section>
      ${tips.length ? `<section class="tip-block"><h4>${ic('leaf', 16)} ${E(t('guide.how'))}</h4>${li(tips)}</section>` : ''}
      <section class="tip-block"><h4>${ic('calendar', 16)} ${E(t('guide.expect'))}</h4>${li(exp)}</section>
      <p class="tip-daily muted">${E(t('guide.daily'))}</p>
      <label class="chk tip-hide"><input type="checkbox" data-change="tipsHide"> ${E(t('guide.hide'))}</label>`,
      foot: `<button class="btn tonal" data-act="guideMore" data-plant="${p.$id}" data-phase="${phase}">${E(t('guide.more'))}</button><button class="btn" data-act="closeModal">${E(t('guide.ok'))}</button>` });
    return m;
  }
  MV.act.guideMore = (el) => { UI.closeModal(); S.plantTab = 'know'; S.knowPhase = el.dataset.phase || ''; MV.render({ keepScroll: true }); };
  MV.guide = { showStart, showInfo: (p, k) => showInfo(p, k), phaseOf: (k) => PH[k] || 'care' };

  // ---------------------------------------------------------------- 2. uitleg per stap / fase
  function showInfo(p, key) {
    const c = crop(p), r = H().calc(p), phase = PH[key] || 'care'; const step = r.steps.find((s) => s.key === key), rec = r.recs && r.recs.find((x) => x.key === key);
    const tk = r.tasks.find((x) => x.key === key && x.kind === 'step' && !x.upcoming && !x.waiting);
    const when = step ? (step.done ? t('guide.done', { date: fmt(step.done) }) : t('guide.planned', { date: fmt(step.due) })) : rec ? t('plant.lastNext', { last: fmt(rec.last), next: fmt(rec.due) }) : '';
    const hint = hintOf(key), tips = EN().tips(c, phase, garden()).slice(0, 4); const prob = (MV.SEED && MV.SEED.problems) || {};
    const probs = phase === 'care' || phase === 'harvest' ? (c.problems || []).filter((id) => prob[id]).slice(0, 2).map((id) => { const pr = prob[id]; return (pr[lang()] || pr.en || pr.nl).t; }) : [];
    const canDo = (tk && !(p.state && p.state.finished)) || (rec && !(p.state && p.state.finished));
    UI.modal({ title: taskName(key), cls: 'small tipsheet', focus: false, body: `<div class="tip-chips"><span class="chip">${MV.phaseIcon ? MV.phaseIcon(phase, 14) : ''}<span>${E(t('guide.phaseOf', { phase: t('phase.' + phase) }))}</span></span>${when ? `<span class="chip tint">${E(when)}</span>` : ''}</div>
      ${hint ? `<section class="tip-block"><h4>${ic('target', 16)} ${E(t('guide.expectHint'))}</h4><p>${E(hint)}</p></section>` : ''}
      ${tips.length ? `<section class="tip-block"><h4>${ic('leaf', 16)} ${E(t('guide.tips'))}</h4>${li(tips)}</section>` : ''}
      ${probs.length ? `<section class="tip-block"><h4>${ic('bug', 16)} ${E(t('guide.problems'))}</h4>${li(probs)}<a class="link" href="#/crop/${E(c.id)}">${E(t('guide.allProblems'))}</a></section>` : ''}`,
      foot: `<button class="btn tonal" data-act="guideMore" data-plant="${p.$id}" data-phase="${phase}">${ic('book', 16)}<span>${E(t('guide.moreKnow'))}</span></button>${canDo ? `<button class="btn" data-act="guideDo" data-plant="${p.$id}" data-key="${key}" data-kind="${rec && !tk ? 'rec' : 'step'}">${ic('check', 16)}<span>${E(t('guide.confirmNow'))}</span></button>` : `<a class="btn" href="#/crop/${E(c.id)}">${E(t('guide.aboutCrop', { name: cname(c) }))}</a>`}` });
  }
  MV.act.stepInfo = (el) => { const p = plantById(el.dataset.plant); if (p) showInfo(p, el.dataset.key); };
  MV.act.guideDo = (el) => { UI.closeModal(); const d = { plant: el.dataset.plant, key: el.dataset.key, kind: el.dataset.kind }; if (d.kind === 'rec') d.quick = '1'; if (MV.act.checkin) MV.act.checkin({ dataset: d }); };
  document.addEventListener('keydown', (e) => { const el = e.target && e.target.closest && e.target.closest('.st[data-act=stepInfo]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); MV.act.stepInfo(el); } });

  const infoBtn = (pid, key) => { const lab = t('guide.info', { task: taskName(key) }); return `<button type="button" class="info-btn" data-act="stepInfo" data-plant="${E(pid)}" data-key="${E(key)}" aria-label="${E(lab)}" title="${E(lab)}">${ic('info', 16)}</button>`; };
  function enhance() {
    const pid = hashPlant(); const p = pid && plantById(pid); if (!p || (document.body.dataset.route || '') !== 'plant') return; const r = H().calc(p);
    document.querySelectorAll('#view ol.timeline > li.step').forEach((li2, i) => { if (li2.dataset.g) return; const s = r.steps[i]; if (!s) return; li2.dataset.g = '1'; const b = li2.querySelector('.step-main > b'); if (b) b.insertAdjacentHTML('beforeend', infoBtn(pid, s.key)); });
    document.querySelectorAll('#view .row.task, #view .row.rec').forEach((row) => { if (row.dataset.g) return; const ch = row.querySelector('[data-act=checkin][data-key]'); if (!ch) return; row.dataset.g = '1'; const b = row.querySelector('.row-main > b'); if (b) b.insertAdjacentHTML('beforeend', infoBtn(pid, ch.dataset.key)); });
    const main = r.steps.filter((s) => !SIDE().includes(s.key));
    document.querySelectorAll('#view .stepper .st').forEach((el, i) => { if (el.dataset.g) return; const s = main[i]; if (!s) return; el.dataset.g = '1'; el.setAttribute('role', 'button'); el.tabIndex = 0; el.dataset.act = 'stepInfo'; el.dataset.plant = pid; el.dataset.key = s.key; el.setAttribute('aria-label', t('guide.info', { task: taskName(s.key) })); });
    if (S.knowPhase) { const lbl = t('phase.' + S.knowPhase); let hit = null; document.querySelectorAll('#view details.acc').forEach((d) => { const sp = d.querySelector('summary > span'); if (sp && sp.textContent.trim() === lbl) { d.open = true; hit = d; } }); S.knowPhase = ''; if (hit) setTimeout(() => hit.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80); }
  }
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }
  MV.onRender(function () { try { enhance(); } catch (e) { console.warn('guide', e); } maybeWelcome(); });
})();
