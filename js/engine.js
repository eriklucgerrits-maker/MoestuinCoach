/* engine.js - tijdlijn, status, kalender, buren, kweektips en inzichten. Pure logica, geen DOM. */
window.MV = window.MV || {};
MV.engine = (function () {
  const U = MV.util;
  const HARDEN_DAYS = 10;
  const GRACE = { step: 2, rec: 1 };
  const SIDE = ['support', 'thin'];
  const HARVEST_WINDOW = { vruchtgewas: 45, bladgewas: 28, wortelgewas: 35, peulvrucht: 28, koolgewas: 30, bolgewas: 21, fruit: 30, kruid: 60 };

  function nominalSteps(crop, method) {
    const direct = method === 'direct'; const g = crop.germ_days || 7;
    const L = [{ key: 'sow', phase: 'germination', day: 0 }, { key: 'germinate', phase: 'germination', day: g }]; let last = g;
    if (!direct) {
      if (crop.prick_days > g) { L.push({ key: 'prick', phase: 'pricking', day: crop.prick_days }); last = crop.prick_days; }
      const t = Math.max(crop.transplant_days || g + 28, last + 3);
      if (t - HARDEN_DAYS > last) L.push({ key: 'harden', phase: 'hardening', day: t - HARDEN_DAYS });
      L.push({ key: 'transplant', phase: 'transplant', day: t }); last = t;
    } else if (crop.thin) { last = g + 14; L.push({ key: 'thin', phase: 'care', day: last }); }
    if (crop.support) L.push({ key: 'support', phase: 'care', day: last });
    L.push({ key: 'harvest', phase: 'harvest', day: Math.max(crop.harvest_days || 60, last + 7) });
    return L;
  }
  const frostLimit = (year, garden, settings) => year + '-' + (garden === 'kas' ? (settings.kasDate || '04-15') : (settings.frostDate || '05-15'));
  function frostClamp(due, crop, garden, settings) {
    if (crop.hardiness !== 'tender') return { due, blocked: false };
    const y = +due.slice(0, 4); const lim = frostLimit(y, garden, settings);
    if (due <= lim && due >= y + '-01-01') return { due: U.addDays(lim, 1), blocked: true };
    return { due, blocked: false };
  }

  function compute(plant, crop, ctx) {
    const today = ctx.today || U.today(); const settings = ctx.settings || {}; const garden = ctx.garden || 'bak';
    const st = plant.state || {}; const done = st.done || {}; const rec = st.rec || {};
    const list = nominalSteps(crop, plant.method); const steps = [];
    let anchor = plant.startDate, aDay = 0, tDue = null, blockedBy = null;
    for (const s of list) {
      let due;
      if (s.key === 'sow') due = plant.startDate;
      else if (s.key === 'harden') {
        const t = list.find((x) => x.key === 'transplant').day; const raw = U.addDays(anchor, t - aDay);
        const c = frostClamp(raw, crop, garden, settings); tDue = c.due; blockedBy = c.blocked ? raw : null;
        if (done.harden) tDue = U.maxDate(tDue, U.addDays(done.harden, HARDEN_DAYS));
        due = U.maxDate(U.addDays(anchor, 1), U.addDays(tDue, -HARDEN_DAYS));
      } else if (s.key === 'transplant') {
        if (tDue) due = tDue; else { const c = frostClamp(U.addDays(anchor, s.day - aDay), crop, garden, settings); due = c.due; blockedBy = c.blocked ? due : null; }
      } else due = U.addDays(anchor, s.day - aDay);
      const d = done[s.key] || null;
      steps.push(Object.assign({}, s, { due: d ? d : due, plannedDue: due, done: d, waiting: s.key === 'transplant' && !d && !!blockedBy }));
      anchor = d || due; aDay = s.day;
    }
    const byKey = Object.fromEntries(steps.map((s) => [s.key, s])); const finished = st.finished || null;
    const recs = [];
    if (!finished && byKey.sow.done) {
      const careStart = (byKey.transplant && byKey.transplant.done) || (!byKey.transplant && byKey.germinate.done) || null;
      const wLast = rec.water || byKey.sow.done;
      if (crop.water_days) recs.push({ key: 'water', kind: 'rec', phase: 'care', due: U.addDays(wLast, crop.water_days), last: wLast });
      if (careStart && crop.feed_days) { const l = rec.feed || careStart; recs.push({ key: 'feed', kind: 'rec', phase: 'care', due: U.addDays(l, rec.feed ? crop.feed_days : Math.max(crop.feed_days, 14)), last: l }); }
      if (careStart && crop.prune) { const l = rec.prune || careStart; recs.push({ key: 'prune', kind: 'rec', phase: 'care', due: U.addDays(l, rec.prune ? 7 : 14), last: l }); }
    }
    const firstMain = steps.findIndex((s) => !s.done && !SIDE.includes(s.key)); const tasks = [];
    if (!finished) {
      steps.forEach((s, i) => {
        if (s.done) return;
        const act = SIDE.includes(s.key) ? (firstMain < 0 || i < firstMain || steps.slice(0, i).every((x) => x.done || SIDE.includes(x.key))) : i === firstMain;
        tasks.push({ plantId: plant.$id, key: s.key, kind: 'step', phase: s.phase, due: s.due, waiting: s.waiting, upcoming: !act });
      });
      recs.forEach((r) => tasks.push(Object.assign({ plantId: plant.$id }, r)));
    }
    tasks.forEach((t) => { t.overdueDays = U.diffDays(today, t.due); t.late = !t.waiting && t.overdueDays > GRACE[t.kind]; });
    const actionable = tasks.filter((t) => !t.upcoming);
    const waterLate = recs.find((r) => r.key === 'water' && U.diffDays(today, r.due) >= 1);
    const stepLate = actionable.find((t) => t.kind === 'step' && t.late);
    const alertActive = st.alert && U.diffDays(today, st.alert.date) <= 7;
    let mood = 'happy';
    if (!finished) { if (stepLate || alertActive) mood = 'attention'; else if (waterLate) mood = 'thirsty'; }
    const open = steps.find((s) => !s.done && !SIDE.includes(s.key)) || steps.find((s) => !s.done);
    const PH = { sow: 'germination', germinate: 'germination', prick: 'pricking', harden: 'hardening', transplant: 'transplant', thin: 'care', support: 'care', harvest: 'care' };
    const phase = finished ? 'done' : open ? PH[open.key] : 'harvest';
    const hv = byKey.harvest; const total = Math.max(1, U.diffDays(hv.done || hv.due, plant.startDate));
    let progress = finished || hv.done ? 1 : U.clamp(U.diffDays(today, plant.startDate) / total, 0, 0.97); if (!byKey.sow.done) progress = 0;
    let stage = 0;
    if (byKey.germinate.done) stage = 1;
    if ((byKey.transplant && byKey.transplant.done) || (!byKey.transplant && byKey.germinate.done && progress > 0.25)) stage = 2;
    if (progress >= 0.6) stage = 3;
    if (hv.done || progress >= 0.97) stage = 4;
    const next = actionable.filter((t) => !t.waiting).sort((a, b) => a.due.localeCompare(b.due))[0] || tasks.filter((t) => !t.upcoming).sort((a, b) => a.due.localeCompare(b.due))[0] || null;
    return { steps, recs, tasks, actionable, phase, progress, stage, mood, harvestDue: hv.done || hv.due, next, finished, waiting: !!(byKey.transplant && byKey.transplant.waiting), harvestStarted: !!hv.done };
  }

  // ---- fase-segmenten voor tijdlijn en seizoenswiel
  const harvestWindow = (crop) => HARVEST_WINDOW[crop.group] || 28;
  function segments(plant, crop, r) {
    const by = Object.fromEntries(r.steps.map((s) => [s.key, s])); const seg = []; const direct = plant.method === 'direct';
    const hv = r.harvestDue; const hEnd = U.addDays(hv, harvestWindow(crop));
    const push = (phase, a, b) => { if (a && b && b > a) seg.push({ phase, start: a, end: b }); };
    if (direct) { push('germination', plant.startDate, by.germinate.due); push('care', by.germinate.due, hv); }
    else {
      const bounds = [['germination', plant.startDate]];
      if (by.prick) bounds.push(['pricking', by.prick.due]); if (by.harden) bounds.push(['hardening', by.harden.due]); if (by.transplant) bounds.push(['care', by.transplant.due]);
      bounds.forEach(([ph, a], i) => push(ph, a, i + 1 < bounds.length ? bounds[i + 1][1] : hv));
    }
    push('harvest', hv, hEnd);
    return seg;
  }

  function monthCrops(crops, month) { const pick = (f) => crops.filter((c) => c.enabled !== false && (c[f] || []).includes(month)); return { sow_indoor: pick('sow_indoor'), sow_outdoor: pick('sow_outdoor'), transplant: pick('transplant'), harvest: pick('harvest') }; }
  const cellCode = (c, m) => [(c.sow_indoor || []).includes(m) ? 'V' : '', (c.sow_outdoor || []).includes(m) ? 'Z' : '', (c.transplant || []).includes(m) ? 'U' : '', (c.harvest || []).includes(m) ? 'O' : ''].filter(Boolean);
  const hit = (a, b) => (a || []).filter((x) => (b || []).includes(x));
  const relation = (a, b) => { const bad = hit(a.bad, b.tags).concat(hit(b.bad, a.tags)); if (bad.length) return { type: 'bad', tag: bad[0] }; const good = hit(a.good, b.tags).concat(hit(b.good, a.tags)); return good.length ? { type: 'good', tag: good[0] } : null; };
  function neighbors(crop, plants, cropById) {
    const out = { good: [], bad: [] };
    plants.filter((p) => !(p.state && p.state.finished)).forEach((p) => { const o = cropById(p.cropId); if (!o) return; const r = relation(crop, o); if (r) out[r.type].push({ plant: p, crop: o, tag: r.tag }); });
    return out;
  }
  function startWarnings(crop, method, startDate, garden, settings) {
    const w = []; const y = +startDate.slice(0, 4); const m = +startDate.slice(5, 7);
    if (method === 'direct' && crop.hardiness === 'tender') { const lim = frostLimit(y, garden, settings); if (startDate <= lim && startDate >= y + '-01-01') w.push({ key: 'warn.frostDirect', p: { date: U.addDays(lim, 1) } }); }
    const inSeason = method === 'direct' ? (crop.sow_outdoor || []) : (crop.sow_indoor || []);
    if (inSeason.length && !inSeason.includes(m)) w.push({ key: 'warn.offSeason' });
    if (method === 'indoor' && !(crop.sow_indoor || []).length) w.push({ key: 'warn.noIndoor' });
    if (method === 'direct' && !(crop.sow_outdoor || []).length) w.push({ key: 'warn.noDirect' });
    return w;
  }
  const methodsFor = (crop) => [(crop.sow_indoor || []).length ? 'indoor' : null, (crop.sow_outdoor || []).length ? 'direct' : null].filter(Boolean);

  function tips(crop, phase, garden) {
    const t = MV.i18n.t, lang = MV.i18n.lang; const txt = (o) => (o && (o[lang] || o.en || o.nl)) || '';
    const P = { depth: crop.sow_depth, germ: crop.germ_days, temp: crop.germ_temp, spacing: crop.spacing, water: crop.water_days, feed: crop.feed_days, harden: HARDEN_DAYS };
    const sun = t('sun.' + crop.sun), soil = t('soil.' + crop.soil), hard = t('hardy.' + crop.hardiness); const L = [];
    if (phase === 'germination') { L.push(t('tip.sow', P)); L.push(t('light.' + (crop.light || 'any'))); L.push(t('tip.germinate', P)); }
    else if (phase === 'pricking') L.push(t('tip.prick', P)); else if (phase === 'hardening') L.push(t('tip.harden', P));
    else if (phase === 'transplant') { L.push(t('tip.transplant', Object.assign({ sun, soil }, P))); L.push(hard); if (crop.hardiness === 'tender') L.push(t('tip.frost')); if (garden === 'balkon') L.push(t('tip.balcony')); }
    else if (phase === 'care') { L.push(t('tip.water', P)); if (crop.feed_days) L.push(t('tip.feed', P)); if (crop.prune) L.push(t('tip.prune')); if (crop.support) L.push(t('tip.support')); L.push(txt(crop.tip)); }
    else if (phase === 'harvest') { L.push(txt(crop.harvest_tip)); L.push(t('tip.harvestMore')); }
    return L.filter(Boolean);
  }

  // ---- slim zaaiadvies: wat past nu bij mijn tuin?
  function suggestions(crops, plants, month, cropById, limit) {
    const act = plants.filter((p) => !(p.state && p.state.finished)); const cur = act.map((p) => cropById(p.cropId)).filter(Boolean); const groups = new Set(cur.map((c) => c.group)); const out = [];
    crops.filter((c) => c.enabled !== false && ((c.sow_indoor || []).includes(month) || (c.sow_outdoor || []).includes(month))).forEach((c) => {
      let score = 0; const why = []; const method = (c.sow_outdoor || []).includes(month) ? 'direct' : 'indoor';
      cur.forEach((o, i) => { const r = relation(c, o); if (!r) return; if (r.type === 'bad') { score -= 6; } else if (!why.some((w) => w.name === act[i].name)) { score += 3; why.push({ kind: 'good', name: act[i].name }); } });
      if (cur.some((o) => relation(c, o) && relation(c, o).type === 'bad')) return;
      if (c.difficulty === 1) { score += 1; why.push({ kind: 'easy' }); }
      if (!groups.has(c.group)) { score += 1.5; why.push({ kind: 'variety', group: c.group }); }
      if (cur.some((o) => o.species === c.species)) score -= 2;
      out.push({ crop: c, score, why, method });
    });
    return out.sort((a, b) => b.score - a.score || (a.crop.sort || 0) - (b.crop.sort || 0)).slice(0, limit || 4);
  }
  const stageKey = (c) => (c.group || 'bladgewas');
  return { HARDEN_DAYS, SIDE, nominalSteps, compute, segments, harvestWindow, monthCrops, cellCode, relation, neighbors, startWarnings, methodsFor, tips, suggestions, frostLimit, stageKey };
})();
