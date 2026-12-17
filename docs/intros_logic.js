  const U = MV.util || {}; const LANGS = ['nl', 'en', 'de', 'fr', 'es'];
  const has = (s) => typeof s === 'string' && s.trim().length > 0;
  const isText = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && LANGS.some((l) => l in v);
  const emptyObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0;
  const I = MV.intros = { version: '2.9.4', data: DATA, filled: 0 };
  I.fill = function (list) {
    const S = MV.store; const crops = list || (S && S.crops) || []; let n = 0;
    crops.forEach((c) => {
      const d = c && DATA[c.id]; if (!d || c.enabled === false || c.user) return;
      if (c.intro != null && c.intro !== '' && !isText(c.intro) && !emptyObj(c.intro)) return;   // iets anders dan een tekstobject (bijv. gewone tekst): laten staan
      const cur = isText(c.intro) ? c.intro : {};
      ['nl', 'en'].forEach((l) => { if (!has(cur[l]) && has(d[l])) { cur[l] = d[l]; n++; const K = MV.kennis; if (K && K.filled) (K.filled[c.id] = K.filled[c.id] || []).push({ f: 'intro', l }); } });
      c.intro = cur;
    });
    I.filled += n; return n;
  };
  // koppelen: in de aanvul-ronde van kennis.js (als die er is), en los na het laden van de gewassen en bij elke weergave
  const K = MV.kennis; if (K && typeof K.run === 'function' && !K.run.__intros) { const o = K.run; K.run = function () { const r = o.apply(this, arguments); return (r || 0) + I.fill(); }; K.run.__intros = true; }
  const S0 = MV.store; if (S0 && typeof S0.loadPublic === 'function' && !S0.loadPublic.__intro) { const lp = S0.loadPublic; S0.loadPublic = async function () { const r = await lp.apply(this, arguments); try { I.fill(); } catch (e) { console.warn('intros', e); } return r; }; S0.loadPublic.__intro = true; }
  if (MV.onRender) MV.onRender(function () { try { I.fill(); } catch (e) { console.warn('intros', e); } });
  try { I.fill(); } catch (e) { /* ignore */ }
})();
