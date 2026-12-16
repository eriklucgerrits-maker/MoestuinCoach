/* textfix.js - versie 2.8.1: herstel van de Tekstcontrole (Testlab) en twee echte tekstfouten.
   Laadt NA textcheck.js en wijzigt dat bestand niet: het omhult de controles in MV.textcheck en herstelt een paar teksten in MV.i18n.DEF.
   1) Fout-alarmen van de controle zelf (die geen tekstfouten zijn):
        - teksten die eindigen op een #hashtag (delen via social media) tellen niet meer als "zin zonder leesteken";
        - een woord tussen aanhalingstekens dat een technische naam is (één woord, kleine letters: “tester”, “photos”) is geen knop;
        - gewassen die je als plant koopt (framboos, braam, bessen: geen zaaimaanden, wél uitplantmaanden) hebben geen zaaimaanden nodig.
   2) Echte tekstfouten:
        - "Plantendokter" / "Plant doctor" in plant.doctorLog → "Planten scanner" / "Plant scanner" (ook DE/FR/ES als die tekst de oude naam heeft);
        - Google/Apple-teksten in Deutsch, Français en Español (alleen ingevuld als ze ontbreken).
   3) Planning vs oogstkalender: elke waarschuwing krijgt nu een duiding uit de bronnen (js/sources.js): valt de planning binnen de bronnen, dan is de oogstkalender van het gewas te smal;
      valt ze erbuiten, dan zijn de dagen tot oogst of de zaaimaand het probleem. Het gewas zelf pas je aan in Beheer → Groenten; dat doet dit bestand niet voor je.
   4) Knop "Kopieer ontbrekende vertalingen" in de Tekstcontrole: JSON met de teksten die in Deutsch/Français/Español nog op het Engels terugvallen. */
(function () {
  const TC = MV.textcheck; if (!MV.i18n || !MV.i18n.DEF) return;
  const t = (k, p) => MV.i18n.t(k, p); const lang = () => MV.i18n.lang || 'nl'; const DEF = () => MV.i18n.DEF;
  const NLM = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const Fx = MV.textfix = { version: '2.8.1' };

  // ------------------------------------------------------------------ 2. echte tekstfouten
  const REPL = { 'plant.doctorLog': { nl: [['Plantendokter', 'Planten scanner']], en: [['Plant doctor', 'Plant scanner']], de: [['Pflanzendoktor', 'Pflanzenscanner'], ['Pflanzenarzt', 'Pflanzenscanner']], fr: [['Docteur des plantes', 'Scanner de plantes'], ['Docteur plantes', 'Scanner de plantes']], es: [['Doctor de plantas', 'Escáner de plantas']] } };
  const ADD = { 'auth.google': { de: 'Weiter mit Google', fr: 'Continuer avec Google', es: 'Continuar con Google' }, 'auth.apple': { de: 'Weiter mit Apple', fr: 'Continuer avec Apple', es: 'Continuar con Apple' } };
  Fx.repair = function () {
    const D = DEF(); let n = 0;
    Object.keys(REPL).forEach((k) => Object.keys(REPL[k]).forEach((l) => { const d = D[l]; if (!d || typeof d[k] !== 'string') return; let v = d[k]; REPL[k][l].forEach(([a, b]) => { v = v.split(a).join(b); }); if (v !== d[k]) { d[k] = v; n++; } }));
    Object.keys(ADD).forEach((k) => Object.keys(ADD[k]).forEach((l) => { const d = D[l] = D[l] || {}; if (!d[k]) { d[k] = ADD[k][l]; n++; } }));
    return n;
  };
  Fx.repair();

  // ------------------------------------------------------------------ hulpjes
  const mk = (r, items) => Object.assign({}, r, { items, level: items.length ? (r.level === 'ok' ? 'warn' : r.level) : 'ok' });
  const crops = () => ((MV.store && MV.store.crops) || []).filter((c) => c.enabled !== false);
  const cnameNl = (c) => (c.name && (c.name.nl || c.name.en)) || c.id;
  const byName = (nm) => crops().find((c) => cnameNl(c) === nm) || null;
  const boughtAsPlant = (c) => !!c && !((c.sow_indoor || []).length || (c.sow_outdoor || []).length) && (c.perennial || (c.transplant || []).length > 0);
  const wrap = (name, fn) => { if (!TC || typeof TC[name] !== 'function' || TC[name].__fx) return; const o = TC[name]; const w = async function () { const r = await o.apply(this, arguments); try { return fn(r) || r; } catch (e) { console.warn('textfix', name, e); return r; } }; w.__fx = true; TC[name] = w; };

  // ------------------------------------------------------------------ 1. fout-alarmen
  const HASHTAG_END = /#[\p{L}\p{N}_]+\s*$/u;
  wrap('hygiene', (r) => mk(r, r.items.filter((x) => { const m = /^(NL|EN|DE|FR|ES) zin eindigt zonder leesteken: (.+)$/.exec(x); if (!m) return true; const v = (DEF()[m[1].toLowerCase()] || {})[m[2]]; return !(typeof v === 'string' && HASHTAG_END.test(v)); })));
  wrap('labels', (r) => mk(r, r.items.filter((x) => { const m = /“([^”]+)”/.exec(x); return !(m && /^[a-z][a-z0-9_-]*$/.test(m[1])); })));
  wrap('cropsData', (r) => mk(r, r.items.filter((x) => { const m = /^(.+): geen zaaimaanden$/.exec(x); return !(m && boughtAsPlant(byName(m[1]))); })));

  // ------------------------------------------------------------------ 3. planning vs kalender: duiding uit de bronnen
  const monthName = (n) => { try { return new Intl.DateTimeFormat(lang(), { month: 'long' }).format(new Date(2027, n - 1, 15)); } catch (e) { return NLM[n - 1]; } };
  const runs = (set) => { if (set.size === 12) return t('tc.plan.allYear'); const out = []; for (let m = 1; m <= 12; m++) { if (set.has(m) && !set.has(m === 1 ? 12 : m - 1)) { let e = m; while (set.has(e === 12 ? 1 : e + 1) && (e === 12 ? 1 : e + 1) !== m) e = e === 12 ? 1 : e + 1; out.push(m === e ? monthName(m) : monthName(m) + '–' + monthName(e)); } } return out.join(', '); };
  Fx.sourceInfo = function (crop) {
    const S = MV.sources; if (!S || !S.data || !S.keyOf) return null; const key = S.keyOf(crop.id); const arr = key && S.data[key] && S.data[key].oogst; if (!arr || !arr.length) return null;
    const mons = new Set(); const days = [];
    arr.forEach((e) => { const o = e[1] || {}; if (o.harvest && S.expand) S.expand(o.harvest).forEach((m) => mons.add(m)); (o.days || []).forEach((x) => days.push(x)); (o.weeks || []).forEach((x) => days.push(x * 7)); });
    return mons.size || days.length ? { mons, days: days.length ? [Math.min.apply(null, days), Math.max.apply(null, days)] : null } : null;
  };
  Fx.explain = function (item) {
    const m = /^(.+?): (voorzaaien|buiten zaaien) in ([a-zé]+) → eerste oogst ([a-zé]+), kalender zegt (.+)$/i.exec(item); if (!m) return item;
    const crop = byName(m[1]); if (!crop) return item; const info = Fx.sourceInfo(crop); if (!info) return item + ' · ' + t('tc.plan.nosrc');
    const hm = NLM.indexOf(m[4].toLowerCase()) + 1; const d = info.days ? ' (' + (info.days[0] === info.days[1] ? info.days[0] : info.days[0] + '–' + info.days[1]) + ' ' + t('tc.plan.days') + ')' : '';
    const ms = info.mons.size ? runs(info.mons) : ''; const src = ms ? ms + d : d.replace(/^ \(|\)$/g, '');
    if (info.mons.size && hm && info.mons.has(hm)) return item + ' · ' + t('tc.plan.in', { m: src, p: monthName(hm) });
    return item + ' · ' + t('tc.plan.out', { m: src, p: hm ? monthName(hm) : m[4] });
  };
  wrap('plan', (r) => mk(r, r.items.map(Fx.explain)));

  // ------------------------------------------------------------------ 4. ontbrekende vertalingen
  // Alleen onderdelen die al (deels) vertaald zijn: onderdelen als Beheer en Testlab zijn bewust Engels/Nederlands.
  Fx.missingLangs = function () {
    const D = DEF(), en = D.en || {}, nl = D.nl || {}; const out = {}; const keys = Object.keys(en).concat(Object.keys(nl).filter((k) => !(k in en)));
    ['de', 'fr', 'es'].forEach((l) => {
      const tot = {}, have = {}; keys.forEach((k) => { const p = k.split('.')[0]; tot[p] = (tot[p] || 0) + 1; if (D[l] && D[l][k]) have[p] = (have[p] || 0) + 1; });
      keys.forEach((k) => { const p = k.split('.')[0]; if (!have[p] || have[p] / tot[p] < 0.3 || (D[l] && D[l][k])) return; (out[k] = out[k] || { nl: nl[k] || '', en: en[k] || '', missing: [] }).missing.push(l); });
    });
    return out;
  };
  MV.act = MV.act || {};
  MV.act.tcCopyLangs = async function () {
    const o = Fx.missingLangs(); const n = Object.keys(o).length; if (!n) { MV.ui.toast(t('tc.noLangs')); return; }
    try { await navigator.clipboard.writeText(JSON.stringify(o, null, 1)); MV.ui.toast(t('tc.copiedLangs', { n })); } catch (e) { MV.ui.toast(t('tc.copiedLangs', { n }) + ' ✗', 'warn'); }
  };
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }
  MV.onRender(function () {
    const row = document.querySelector('[data-ext=textcheck] .btn-row'); if (row && !row.querySelector('[data-act=tcCopyLangs]')) row.insertAdjacentHTML('beforeend', `<button class="btn tonal" data-act="tcCopyLangs">${MV.icon ? MV.icon('book', 16) : ''}<span>${t('tc.copyLangs').replace(/[&<>"]/g, '')}</span></button>`);
  });
})();
