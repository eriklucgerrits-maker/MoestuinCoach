/* views-insights.js - Inzicht: seizoenswiel, tuintijdlijn, oogstverwachting, activiteit, gezondheid, buren-netwerk, slim advies */
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, EN = MV.engine, H = MV.helpers, ic = MV.icon;
  const lang = () => MV.i18n.lang; const PHASES = ['germination', 'pricking', 'hardening', 'care', 'harvest'];
  const info = (p) => { const c = st().crop(p.cropId) || {}; const r = H.calc(p); return { p, c, r, seg: EN.segments(p, c, r) }; };

  // ---- seizoenswiel
  function wheel(items) {
    const W = 340, cx = 170, cy = 170, R0 = 46, R1 = 128; const n = Math.max(1, Math.min(items.length, 9)); const rw = Math.min(15, (R1 - R0) / n); const y = U.yearNow();
    const ang = (iso) => { const d = U.clamp(iso < y + '-01-01' ? 0 : iso > y + '-12-31' ? 365 : U.dayOfYear(iso), 0, 365); return (d / 365) * 2 * Math.PI - Math.PI / 2; };
    const pol = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const arc = (r, a1, a2) => { a2 = Math.min(a2, a1 + 2 * Math.PI - 0.002); const [x1, y1] = pol(r, a1), [x2, y2] = pol(r, a2); return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${a2 - a1 > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`; };
    let g = '';
    for (let m = 0; m < 12; m++) { const a = (new Date(y, m, 1) - new Date(y, 0, 1)) / 86400000 / 365 * 2 * Math.PI - Math.PI / 2; const [x1, y1] = pol(R0 - 6, a), [x2, y2] = pol(R1 + 6, a); const [lx, ly] = pol(R1 + 17, a + (Math.PI / 12));
      g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="w-tick"/><text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" class="w-m" text-anchor="middle">${E(U.monthShort(m + 1, lang()).slice(0, 1).toUpperCase())}</text>`; }
    const fr = EN.frostLimit(y, H.garden(), st().settings); g += `<path d="${arc(R1 + 6.5, ang(y + '-01-01'), ang(fr))}" class="w-frost"/>`;
    items.slice(0, n).forEach((it, i) => { const r = R0 + rw * (i + 0.5); g += `<circle cx="${cx}" cy="${cy}" r="${r}" class="w-track" stroke-width="${rw - 3}"/>`;
      it.seg.forEach((s) => { if (s.end < y + '-01-01' || s.start > y + '-12-31') return; g += `<path d="${arc(r, ang(s.start), ang(s.end))}" class="w-seg ${s.phase}" stroke-width="${rw - 3}"/>`; });
      g += `<text x="${cx - 5}" y="${(cy - r + 3).toFixed(1)}" class="w-n" text-anchor="end">${i + 1}</text>`; });
    const a = ang(U.today()); const [tx, ty] = pol(R1 + 10, a), [tx0, ty0] = pol(R0 - 10, a);
    g += `<line x1="${tx0.toFixed(1)}" y1="${ty0.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" class="w-today"/><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="3.6" class="w-today-dot"/>`;
    g += `<text x="${cx}" y="${cy - 2}" class="w-c1" text-anchor="middle">${E(U.fmtDate(U.today(), lang(), { day: 'numeric' }))}</text><text x="${cx}" y="${cy + 14}" class="w-c2" text-anchor="middle">${E(U.monthShort(U.monthNow(), lang()))}</text>`;
    return `<svg viewBox="0 0 ${W} ${W}" class="wheel" role="img" aria-label="${E(t('ins.wheel'))}">${g}</svg>`;
  }
  const phaseLegend = () => `<div class="chips legend-ph">${PHASES.map((ph) => `<span class="chip phc ph-${ph}"><i></i>${E(t('phase.' + ph))}</span>`).join('')}</div>`;

  // ---- tijdlijn (gantt)
  function gantt(items) {
    const today = U.today(); let a = U.addDays(today, -21), b = U.addDays(today, 75);
    items.forEach((it) => it.seg.forEach((s) => { if (s.start < a) a = s.start; if (s.end > b) b = s.end; })); a = U.addDays(a, -3); b = U.addDays(b, 4); if (U.diffDays(b, a) > 420) b = U.addDays(a, 420);
    const px = 4.2; const days = U.diffDays(b, a); const X = (iso) => U.clamp(U.diffDays(iso, a), 0, days) * px; const W = Math.round(days * px);
    const ms = []; for (let d = U.fromISO(a), i = 0; i < 20; i++) { const m = new Date(d.getFullYear(), d.getMonth() + i + (d.getDate() > 1 ? 1 : 0), 1, 12); const iso = U.toISO(m); if (iso > b) break; ms.push(iso); }
    const fr = EN.frostLimit(U.yearNow(), H.garden(), st().settings); const frostW = fr > a ? X(fr) : 0;
    return `<div class="gantt" id="gantt"><div class="g-inner" style="width:${W + 116}px"><div class="g-head"><div class="g-label"></div><div class="g-track" style="width:${W}px">${ms.map((iso) => `<span class="g-m" style="left:${X(iso)}px">${E(U.monthShort(+iso.slice(5, 7), lang()))}</span>`).join('')}</div></div>
      <div class="g-body"><div class="g-grid" style="left:116px;width:${W}px">${ms.map((iso) => `<i style="left:${X(iso)}px"></i>`).join('')}${frostW ? `<b class="g-frost" style="width:${frostW}px" title="${E(t('ins.frost'))}"></b>` : ''}<u class="g-today" style="left:${X(today)}px"><em>${E(t('task.today'))}</em></u></div>
      ${items.map((it) => `<div class="g-row"><a class="g-label" href="#/plant/${it.p.$id}"><span class="em">${E(it.c.emoji || '🌱')}</span><b class="ell">${E(it.p.name)}</b></a><div class="g-track" style="width:${W}px">${it.seg.map((s) => `<a class="g-bar ph-${s.phase}" href="#/plant/${it.p.$id}" title="${E(t('phase.' + s.phase))}" style="left:${X(s.start)}px;width:${Math.max(6, X(s.end) - X(s.start))}px"></a>`).join('')}</div></div>`).join('')}</div></div></div>`;
  }

  // ---- oogstverwachting
  function harvestChart(items) {
    const y0 = U.yearNow(), m0 = U.monthNow(); const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(y0, m0 - 1 + i, 1); return { y: d.getFullYear(), m: d.getMonth() + 1, list: [] }; });
    items.forEach((it) => { const hs = it.r.harvestDue, he = U.addDays(hs, EN.harvestWindow(it.c)); months.forEach((mm) => { const a = mm.y + '-' + U.pad(mm.m) + '-01', b = mm.y + '-' + U.pad(mm.m) + '-31'; if (hs <= b && he >= a) mm.list.push(it); }); });
    const mx = Math.max(1, ...months.map((m) => m.list.length));
    return `<div class="hchart">${months.map((mm, i) => `<div class="hc-col ${i === 0 ? 'cur' : ''}"><div class="hc-bar"><i style="height:${(mm.list.length / mx) * 100}%"></i><b>${mm.list.length || ''}</b></div><div class="hc-em">${mm.list.slice(0, 3).map((it) => `<span>${E(it.c.emoji || '🌱')}</span>`).join('')}</div><small>${E(U.monthShort(mm.m, lang()))}</small></div>`).join('')}</div>`;
  }

  // ---- activiteit (heatmap) + streak
  function heat() {
    const counts = {}; st().logs.forEach((l) => { counts[l.date] = (counts[l.date] || 0) + 1; }); const today = U.today(); const dow = (U.fromISO(today).getDay() + 6) % 7; const weeks = 14;
    const start = U.addDays(today, -(weeks * 7 - 1) - (6 - dow) + (6 - dow)); const first = U.addDays(today, -dow - (weeks - 1) * 7); let cells = '', total = 0;
    for (let w = 0; w < weeks; w++) { let col = ''; for (let d = 0; d < 7; d++) { const iso = U.addDays(first, w * 7 + d); const n = counts[iso] || 0; total += iso <= today ? n : 0; const lv = iso > today ? 'f' : n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4; col += `<i class="l${lv}" title="${E(U.fmtDate(iso, lang()))}: ${n}"></i>`; } cells += `<div>${col}</div>`; }
    let streak = 0, d = today; if (!counts[d]) d = U.addDays(d, -1); while (counts[d]) { streak++; d = U.addDays(d, -1); }
    return { html: `<div class="heat">${cells}</div>`, total, streak, start };
  }

  // ---- gezondheid donut
  function donut(items) {
    const cnt = { happy: 0, thirsty: 0, attention: 0 }; items.forEach((it) => { cnt[it.r.mood]++; }); const tot = Math.max(1, items.length); const r = 46, c = 2 * Math.PI * r; let off = 0;
    const col = { happy: 'var(--ok)', thirsty: 'var(--info)', attention: 'var(--warm)' };
    const segs = Object.keys(cnt).map((k) => { const len = (cnt[k] / tot) * c; const s = cnt[k] ? `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${col[k]}" stroke-width="14" stroke-dasharray="${len.toFixed(1)} ${(c - len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''; off += len; return s; }).join('');
    return `<div class="donut"><svg viewBox="0 0 120 120" width="132" height="132" role="img"><circle cx="60" cy="60" r="${r}" fill="none" class="dn-bg" stroke-width="14"/>${segs}<text x="60" y="58" text-anchor="middle" class="dn-n">${items.length}</text><text x="60" y="74" text-anchor="middle" class="dn-l">${E(t('ins.plants'))}</text></svg>
      <ul class="dn-leg">${Object.keys(cnt).map((k) => `<li><i style="background:${col[k]}"></i><span>${E(t('mood.' + k))}</span><b>${cnt[k]}</b></li>`).join('')}</ul></div>`;
  }

  // ---- families + buren-netwerk
  function families(items) {
    const m = {}; items.forEach((it) => { const f = it.c.family || 'other'; m[f] = (m[f] || 0) + 1; }); const keys = Object.keys(m).sort((a, b) => m[b] - m[a]); const tot = items.length || 1; const pal = ['#6F9A78', '#E0775B', '#8FB5E8', '#F2B35E', '#9B8FE8', '#C28FB5', '#7FB8B0', '#B6A27A'];
    const fn = (k) => { const f = (MV.SEED.families || {})[k]; return f ? (f[lang()] || f.en) : k; };
    return `<div class="fam-bar">${keys.map((k, i) => `<i style="width:${(m[k] / tot) * 100}%;background:${pal[i % pal.length]}" title="${E(fn(k))}"></i>`).join('')}</div><ul class="fam-leg">${keys.map((k, i) => { const rot = ((MV.SEED.families || {})[k] || {}).rot; return `<li><i style="background:${pal[i % pal.length]}"></i><span>${E(fn(k))}</span><b>${m[k]}</b>${rot ? `<small class="muted">${E(t('ins.rot', { n: rot }))}</small>` : ''}</li>`; }).join('')}</ul>`;
  }
  function network(items) {
    const n = items.length; if (n < 2) return `<p class="muted">${E(t('ins.netNeed'))}</p>`; const cx = 150, cy = 120, R = n === 2 ? 70 : 88; const pos = items.map((_, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return [cx + R * Math.cos(a), cy + R * 0.82 * Math.sin(a)]; });
    let lines = '', good = 0, bad = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const rel = EN.relation(items[i].c, items[j].c); if (!rel) continue; rel.type === 'good' ? good++ : bad++; lines += `<line x1="${pos[i][0].toFixed(1)}" y1="${pos[i][1].toFixed(1)}" x2="${pos[j][0].toFixed(1)}" y2="${pos[j][1].toFixed(1)}" class="n-${rel.type}"/>`; }
    const nodes = items.map((it, i) => `<g class="n-node"><circle cx="${pos[i][0].toFixed(1)}" cy="${pos[i][1].toFixed(1)}" r="19"/><text x="${pos[i][0].toFixed(1)}" y="${(pos[i][1] + 6).toFixed(1)}" text-anchor="middle" class="n-em">${E(it.c.emoji || '🌱')}</text><text x="${pos[i][0].toFixed(1)}" y="${(pos[i][1] + 33).toFixed(1)}" text-anchor="middle" class="n-t">${E(it.p.name.slice(0, 10))}</text></g>`).join('');
    return `<svg viewBox="0 0 300 250" class="net" role="img" aria-label="${E(t('ins.net'))}">${lines}${nodes}</svg><p class="legend"><i class="ln good"></i>${E(t('ins.good'))} (${good}) <i class="ln bad"></i>${E(t('ins.bad'))} (${bad})</p>`;
  }

  MV.views.insights = function () {
    const act = H.active(); const items = act.map(info).sort((a, b) => a.p.startDate.localeCompare(b.p.startDate)); const today = U.today();
    const tasksOpen = H.allTasks(0).length; const hv = items.filter((it) => !it.r.harvestStarted).sort((a, b) => a.r.harvestDue.localeCompare(b.r.harvestDue))[0]; const hd = hv ? U.diffDays(hv.r.harvestDue, today) : null; const h = heat();
    const kpi = (i, label, val, sub) => `<div class="card kpi"><span class="kpi-ic">${ic(i, 20)}</span><small class="muted">${E(label)}</small><b>${E(val)}</b>${sub ? `<small class="muted">${E(sub)}</small>` : ''}</div>`;
    const sug = H.suggestionRows(4);
    if (!items.length) return `<div class="page">${H.titleRow(t('nav.insights'))}${UI.empty('chart', t('ins.emptyT'), t('ins.emptyP'), `<div class="btn-row"><a class="btn" href="#/start">${ic('plus', 18)}<span>${E(t('garden.firstPlant'))}</span></a>${st().labsEnabled() ? `<a class="btn tonal" href="#/testlab">${ic('flask', 18)}<span>${E(t('ins.loadDemo'))}</span></a>` : ''}</div>`)}
      ${sug ? `<section class="card"><h2>${ic('sparkle', 18)} ${E(t('sug.title'))}</h2><div class="group flat">${sug}</div></section>` : ''}</div>`;
    return `<div class="page insights">${H.titleRow(t('nav.insights'))}<p class="sub">${E(t('ins.sub'))}</p>
      <div class="kpis">${kpi('sprout', t('ins.kActive'), String(items.length))}${kpi('check-circle', t('ins.kTasks'), String(tasksOpen))}${kpi('basket', t('ins.kHarvest'), hv ? (hd <= 0 ? t('task.today') : t('ins.inDays', { n: hd })) : '–', hv ? hv.p.name : '')}${kpi('flame', t('ins.kStreak'), t('ins.nDays', { n: h.streak }))}</div>
      <div class="cols"><section class="card"><div class="sec-head"><h2>${E(t('ins.wheel'))}</h2></div><p class="muted">${E(t('ins.wheelSub'))}</p><div class="wheel-wrap">${wheel(items)}<ol class="wheel-leg">${items.slice(0, 9).map((it, i) => `<li><b>${i + 1}</b><a href="#/plant/${it.p.$id}">${E(it.c.emoji || '')} ${E(it.p.name)}</a></li>`).join('')}</ol></div>${phaseLegend()}<p class="legend"><i class="ln frost"></i>${E(t('ins.frost'))}</p></section>
      <div class="stack"><section class="card"><h2>${E(t('ins.health'))}</h2>${donut(items)}${items.filter((it) => it.r.mood !== 'happy').slice(0, 3).map((it) => `<a class="note ${it.r.mood === 'attention' ? 'high' : 'low'}" href="#/plant/${it.p.$id}">${ic(it.r.mood === 'attention' ? 'alert' : 'drop', 18)}<p><b>${E(it.p.name)}</b> · ${E(t('mood.' + it.r.mood))}</p></a>`).join('')}</section>
        <section class="card"><h2>${E(t('ins.harvestFc'))}</h2><p class="muted">${E(t('ins.harvestSub'))}</p>${harvestChart(items)}</section></div></div>
      <section class="card"><div class="sec-head"><h2>${E(t('ins.timeline'))}</h2></div><p class="muted">${E(t('ins.timelineSub'))}</p>${gantt(items)}${phaseLegend()}</section>
      <div class="cols"><section class="card"><h2>${E(t('ins.activity'))}</h2><p class="muted">${E(t('ins.activitySub', { n: h.total }))}</p>${h.html}<p class="legend"><span class="sw l1"></span><span class="sw l2"></span><span class="sw l3"></span><span class="sw l4"></span> ${E(t('ins.moreAct'))}</p></section>
        <section class="card"><h2>${E(t('ins.families'))}</h2>${families(items)}</section></div>
      <div class="cols"><section class="card"><h2>${E(t('ins.net'))}</h2><p class="muted">${E(t('ins.netSub'))}</p>${network(items)}</section>
        <section class="card"><h2>${ic('sparkle', 18)} ${E(t('sug.title'))}</h2><p class="muted">${E(t('sug.sub'))}</p><div class="group flat">${sug || `<p class="muted">${E(t('sug.none'))}</p>`}</div></section></div></div>`;
  };
  MV.afterRenderInsights = function () { const g = document.getElementById('gantt'); if (!g) return; const today = g.querySelector('.g-today'); if (today) g.scrollLeft = Math.max(0, today.offsetLeft + 116 - g.clientWidth * 0.35); };
})();
