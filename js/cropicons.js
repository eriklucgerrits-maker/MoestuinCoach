/* cropicons.js - versie 2.4: eigen SVG-iconen voor alle gewassen (in plaats van emoji, die per toestel anders of als vierkantje getoond worden).
   Eén set in dezelfde stijl: vlak, zachte schaduw, vaste groentinten. 36 basis-iconen + varianten (kleur/vorm) voor alle 50 standaardgewassen.
   - MV.cropIcon(crop|id, size)  → HTML-string met inline <svg>
   - Na elke render worden de emoji in de app (kaarten, chips, kalender, tijdlijn, wiel, netwerk, zaaddoos, beheer) vervangen door deze iconen.
   - Zelf toegevoegde gewassen zonder icoon houden hun emoji. Terugzetten naar emoji: Testlab → Gewasiconen → "Emoji gebruiken". */
(function () {
  const U = MV.util, E = U.esc;
  const C = { g1: '#92CF7D', g2: '#5EB063', g3: '#3A8B4F', g4: '#256B40', gs: '#C6E7A6', r1: '#F0604F', r2: '#C93A31', o1: '#F6A23D', o2: '#D77A1D', y1: '#F6D24E', y2: '#D9A92A', p1: '#7C4CB2', p2: '#58308A', pk: '#CC4D7E', pd: '#8E2B58', w1: '#F8F2DE', w2: '#E2D5AE', br: '#9A6B3F' };

  // ---------------------------------------------------------------- tekenhulpjes
  const f1 = (n) => +n.toFixed(2);
  const ell = (cx, cy, rx, ry, fill, x) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${x ? ' ' + x : ''}/>`;
  const circ = (cx, cy, r, fill, x) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${x ? ' ' + x : ''}/>`;
  const path = (d, fill, x) => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`;
  const line = (d, stroke, w, x) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x ? ' ' + x : ''}/>`;
  const hi = (d, w) => line(d, '#fff', w || 3.2, 'opacity=".5"');                      // glans
  const star = (cx, cy, R, r, n, rot) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = ((rot || -90) + (i * 180) / n) * Math.PI / 180; const rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + f1(cx + rr * Math.cos(a)) + ' ' + f1(cy + rr * Math.sin(a)); } return d + 'Z'; };
  const blob = (cx, cy, rx, ry, amp, n, ph) => { let d = ''; const N = n * 8; for (let i = 0; i <= N; i++) { const t = (i / N) * Math.PI * 2; const k = 1 + (amp / Math.max(rx, ry)) * Math.sin(t * n + (ph || 0)); d += (i ? 'L' : 'M') + f1(cx + rx * k * Math.cos(t)) + ' ' + f1(cy + ry * k * Math.sin(t)); } return d + 'Z'; };
  const leaf = (x, y, len, w, ang, fill, vein) => `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M0 0C${w} ${f1(-len * .25)} ${w} ${f1(-len * .75)} 0 ${-len}C${-w} ${f1(-len * .75)} ${-w} ${f1(-len * .25)} 0 0Z" fill="${fill}"/>${vein ? `<path d="M0 -2L0 ${f1(-len * .82)}" stroke="${vein}" stroke-width="1.2" stroke-linecap="round" opacity=".55" fill="none"/>` : ''}</g>`;
  const bez = (p, t) => { const u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]; };
  const frond = (x, y, len, ang, col, w) => { let s = `<g transform="translate(${x} ${y}) rotate(${ang})">` + line(`M0 0L0 ${-len}`, col, w || 1.6); for (let i = 1; i <= 5; i++) { const yy = -len * i / 6.2, l = len * .26 * (1 - i / 7); s += line(`M0 ${f1(yy)}l${f1(-l)} ${f1(-l * .9)}M0 ${f1(yy)}l${f1(l)} ${f1(-l * .9)}`, col, 1.2); } return s + '</g>'; };
  const rot = (g, a, cx, cy) => `<g transform="rotate(${a} ${cx || 32} ${cy || 32})">${g}</g>`;
  const fit = (body, sc, dx, dy) => `<g transform="translate(${dx} ${dy}) scale(${sc})">${body}</g>`;
  const SVG = (body) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" overflow="visible">${body}</svg>`;

  // ---------------------------------------------------------------- iconen (64 × 64)
  const I = {};
  const calyx = (cx, cy, R) => path(star(cx, cy, R, R * .42, 5, -90), C.g3) + circ(cx, cy, R * .22, C.g4);

  I.tomaat = (p) => { p = p || {}; const c = p.c || C.r1, d = p.d || C.r2;
    return SVG(path('M32 16C17 16 8 26 8 38c0 11 10 17 24 17s24-6 24-17c0-12-9-22-24-22z', c) + path('M9 40c1 9 10 15 23 15s22-6 23-15c-5 6-13 9-23 9S14 46 9 40z', d, 'opacity=".45"') + hi('M17 30c2-5 6-8 11-9') + calyx(32, 22, 11) + line('M32 22c0-4 1-7 5-10', C.g4, 3)); };
  I['tomaat-cherry'] = () => SVG(line('M22 30C24 20 28 15 33 12M43 27C42 19 37 14 33 12', C.g4, 2.6) + circ(21, 43, 13, C.r1) + path('M9 44c2 7 8 12 15 12 6 0 11-3 14-8-5 3-10 4-15 3-6-1-11-4-14-7z', C.r2, 'opacity=".4"') + hi('M14 38c1-4 4-6 7-7', 2.8) + path(star(21, 31, 7, 3, 5, -90), C.g3) +
    circ(43, 39, 12, C.r1) + path('M32 41c2 7 7 11 13 11 5 0 8-2 10-6-4 2-8 2-12 1-4-1-8-3-11-6z', C.r2, 'opacity=".4"') + hi('M36 34c1-3 3-5 6-5', 2.6) + path(star(43, 29, 6.5, 2.8, 5, -90), C.g3));
  I['tomaat-plum'] = () => SVG(path('M32 14c-10 0-17 10-17 24 0 11 7 18 17 18s17-7 17-18c0-14-7-24-17-24z', C.r1) + path('M16 40c1 9 8 15 16 15s15-6 16-15c-4 5-9 8-16 8s-12-3-16-8z', C.r2, 'opacity=".45"') + hi('M22 28c1-5 4-8 8-9') + calyx(32, 19, 9.5) + line('M32 19c0-3 1-5 4-7', C.g4, 2.8));
  I['tomaat-vlees'] = () => SVG(path('M32 20C14 19 5 28 5 39c0 10 11 16 27 16s27-6 27-16c0-11-9-20-27-19z', C.r1) + line('M20 24c-4 8-4 22 2 30M44 24c4 8 4 22-2 30M32 21v34', C.r2, 2.2, 'opacity=".45"') + path('M6 41c2 8 12 14 26 14s24-6 26-14c-5 5-14 8-26 8S11 46 6 41z', C.r2, 'opacity=".35"') + hi('M13 31c3-4 8-6 13-6') + calyx(32, 24, 12.5));

  I.komkommer = (p) => { p = p || {}; const L = p.mini ? 36 : 50;
    return SVG(rot(path(`M${32 - L / 2 + 8} 23h${L - 16}a9 9 0 0 1 0 18h${-(L - 16)}a9 9 0 0 1 0-18z`, C.g3) + path(`M${32 - L / 2 + 10} 26h${L - 20}`, C.g1, 'opacity="0"') + `<rect x="${32 - L / 2 + 6}" y="26" width="${L - 12}" height="4" rx="2" fill="${C.g1}" opacity=".45"/>` +
      [0, 1, 2, 3, 4, 5, 6].filter((i) => !p.mini || i < 4).map((i) => circ(f1(32 - L / 2 + 9 + i * (L - 18) / (p.mini ? 3 : 6)), i % 2 ? 36 : 33, 1.1, C.gs)).join('') + `<rect x="${32 + L / 2 - 4}" y="28" width="6" height="8" rx="2.5" fill="${C.g4}"/>`, -32)); };
  I.courgette = (p) => { p = p || {}; const b = p.b || '#3F9A52', l = p.l || '#9AD78C', cap = p.cap || C.g4;
    return SVG(rot(path('M6 32c0-6 5-10 12-10h26c7 0 14 4 14 10s-7 10-14 10H18C11 42 6 38 6 32z', b) + line('M16 27h34M14 32h38M16 37h34', l, 1.8, 'opacity=".5"') + ell(10, 32, 5, 9, cap) + `<rect x="2" y="29" width="6" height="6" rx="2.2" fill="${cap}"/>` + hi('M20 26h22', 2.6), -30)); };
  I.aubergine = () => SVG(rot(path('M32 16c9 0 13 8 13 18 0 13-6 24-13 24S19 47 19 34c0-10 4-18 13-18z', C.p1) + path('M19 38c1 11 6 20 13 20s12-9 13-20c-3 6-7 9-13 9s-10-3-13-9z', C.p2, 'opacity=".5"') + hi('M24 28c0-4 2-7 5-9', 3) + path('M20 20c4-4 20-4 24 0l-3 7c-4-3-14-3-18 0z', C.g3) + path(star(32, 23, 11, 5, 6, -90), C.g3, 'opacity=".0"') + `<rect x="29.5" y="8" width="5" height="10" rx="2.4" fill="${C.g4}"/>`, 18));
  I.paprika = (p) => { p = p || {}; const c = p.c || C.r1, d = p.d || C.r2, s = p.s || 1; const g = path('M32 20c-5-3-13-3-17 3-5 7-4 18 1 25 4 5 10 8 16 8s12-3 16-8c5-7 6-18 1-25-4-6-12-6-17-3z', c) + line('M24 26c-4 8-4 18 0 26M40 26c4 8 4 18 0 26', d, 2.2, 'opacity=".5"') + hi('M19 31c0-4 2-6 5-8') + ell(32, 20, 9, 3.8, C.g3) + line('M32 19c0-4 2-7 6-9', C.g4, 3.6);
    return SVG(s === 1 ? g : `<g transform="translate(${f1(32 - 32 * s)} ${f1(40 - 36 * s)}) scale(${s})">${g}</g>`); };
  I['paprika-punt'] = () => SVG(path('M32 18c-12 0-18 9-17 20 1 10 9 20 17 20s16-10 17-20c1-11-5-20-17-20z', C.o1) + path('M18 40c2 9 8 18 14 18s12-9 14-18c-4 4-8 6-14 6s-10-2-14-6z', C.o2, 'opacity=".4"') + hi('M20 32c0-5 3-9 7-11') + ell(32, 18, 8.5, 3.6, C.g3) + line('M32 17c0-4 2-7 6-9', C.g4, 3.4));
  I.peper = () => SVG(path('M14 17c17-3 34 6 38 25 1 6 1 12-2 16-5-3-8-9-10-15-3-8-12-12-26-11z', C.r1) + path('M26 30c8 2 13 8 16 15', C.r2, 'opacity="0"') + hi('M20 24c8 0 16 3 21 10', 2.8) + ell(13, 22, 6.5, 6, C.g3, 'transform="rotate(-20 13 22)"') + line('M10 19C6 16 4 13 5 9', C.g4, 3.4));
  I.meloen = (p) => { p = p || {}; const b = p.b || '#E8B860', n = p.n || '#FBE4A6'; const r = 22, cx = 32, cy = 35; const chordH = (dy, bulge) => { const h = Math.sqrt(r * r - dy * dy) - 2; return `M${f1(cx - h)} ${cy + dy}Q${cx} ${cy + dy + bulge} ${f1(cx + h)} ${cy + dy}`; }; const chordV = (dx, bulge) => { const h = Math.sqrt(r * r - dx * dx) - 2; return `M${cx + dx} ${f1(cy - h)}Q${cx + dx + bulge} ${cy} ${cx + dx} ${f1(cy + h)}`; };
    return SVG(circ(cx, cy, r, b) + line([chordH(-12, 4), chordH(0, 5), chordH(12, 4), chordV(-13, -4), chordV(0, -5), chordV(13, -4)].join(''), n, 1.7, 'opacity=".75"') + path('M12 44c3 9 11 13 20 13s17-4 20-13c-6 4-12 5-20 5s-14-1-20-5z', '#000', 'opacity=".08"') + hi('M16 28c2-6 6-9 12-10', 3) + `<rect x="29.5" y="8" width="5" height="9" rx="2.4" fill="${C.br}"/>` + leaf(34, 14, 14, 5, 55, C.g2)); };
  I.pompoen = (p) => { p = p || {}; const c = p.c || C.o1, d = p.d || C.o2;
    return SVG(ell(19, 39, 13, 17, d, 'opacity=".9"') + ell(45, 39, 13, 17, d, 'opacity=".9"') + ell(26, 39, 13, 18, c) + ell(38, 39, 13, 18, c) + ell(32, 39, 9, 19, c) + line('M32 22v33M24 24c-4 8-4 22 0 30M40 24c4 8 4 22 0 30', d, 1.8, 'opacity=".55"') + hi('M20 32c1-4 3-6 6-8', 3) + `<rect x="29" y="9" width="6" height="12" rx="2.6" fill="#6F7A2C"/>` + line('M35 13c5-2 9 0 9 4', '#6F7A2C', 2)); };
  I.butternut = () => SVG(path('M27 11c-4 0-6 3-6 7 0 5 4 7 4 12-5 3-9 9-9 17 0 8 6 12 14 12s14-4 14-12c0-8-4-14-9-17 0-5 4-7 4-12 0-4-2-7-6-7z', '#E8B062') + path('M17 47c1 8 6 12 14 12s13-4 14-12c-4 4-8 6-14 6s-10-2-14-6z', '#C98A3C', 'opacity=".45"') + hi('M26 18c-1 5 1 8 3 11', 2.8) + path('M26 30c-5 3-8 9-8 15M36 30c5 3 8 9 8 15', '#C98A3C', 'opacity="0"') + `<rect x="25" y="5" width="6" height="9" rx="2.6" fill="#6F7A2C"/>`);

  // salade-familie
  I.sla = () => SVG(ell(16, 39, 11, 17, C.g2, 'transform="rotate(-25 16 39)"') + ell(48, 39, 11, 17, C.g2, 'transform="rotate(25 48 39)"') + ell(32, 47, 20, 11, C.g3) + ell(32, 30, 16, 19, C.g1) + ell(32, 34, 10, 13, C.gs) + line('M32 56C28 46 26 38 24 30M32 56C34 46 36 38 40 30M32 56V32', '#fff', 1.4, 'opacity=".5"') + line('M19 23c3-5 7-5 9-1 2-5 8-5 10 0 2-4 6-4 8 1', C.g3, 2));
  I['sla-ijsberg'] = () => SVG(circ(32, 35, 23, '#C4E2A0') + path('M32 12c-9 7-11 31 0 46M32 12c9 7 11 31 0 46M12 30c8-4 18-4 24 2M52 30c-8-4-18-4-24 2', 'none', 'stroke="#98C672" stroke-width="2" stroke-linecap="round" fill="none"') + ell(32, 52, 18, 7, C.g2, 'opacity=".8"') + hi('M17 25c3-6 8-9 14-10', 3.2));
  I['sla-romaine'] = () => SVG(ell(32, 58, 11, 4, '#000', 'opacity=".08"') + ell(19, 33, 9, 24, C.g2, 'transform="rotate(-14 19 33)"') + ell(45, 33, 9, 24, C.g2, 'transform="rotate(14 45 33)"') + ell(32, 31, 10, 27, C.g1) + path('M24 46c0 8 3 12 8 12s8-4 8-12z', '#EDF4D0') + line('M32 56V10', '#fff', 1.8, 'opacity=".6"') + line('M32 36l-6-6M32 28l6-6M32 44l-6-6M32 36l6-6', '#fff', 1.2, 'opacity=".4"'));
  I['sla-lollo'] = (p) => { p = p || {}; const rim = p.rim, base = p.base || C.g1, ctr = p.ctr || C.gs;
    return SVG((rim ? path(blob(32, 36, 26, 22, 2.6, 12, 0), rim) : '') + path(blob(32, 36, rim ? 23 : 26, rim ? 19 : 22, 2.6, 12, 0), base) + path(blob(32, 36, 17, 14, 2, 10, 1), C.g2, rim ? '' : 'opacity=".55"') + path(blob(32, 37, 10, 9, 1.6, 8, 0), ctr) + line('M32 50C26 42 24 36 22 30M32 50C38 42 40 36 42 30M32 50V30', '#fff', 1.2, 'opacity=".45"')); };
  I['sla-pluk'] = () => SVG(leaf(32, 58, 40, 12, -48, C.g2, '#fff') + leaf(32, 58, 40, 12, 48, C.g2, '#fff') + leaf(32, 58, 44, 12, -22, C.g1, '#fff') + leaf(32, 58, 44, 12, 22, C.g1, '#fff') + leaf(32, 58, 46, 12, 0, C.gs, C.g3));
  I['sla-baby'] = () => SVG(leaf(32, 58, 34, 11, -58, C.g2, '#fff') + leaf(32, 58, 34, 11, 58, C.g2, '#fff') + leaf(32, 58, 40, 12, -30, C.g1, '#fff') + leaf(32, 58, 40, 12, 30, C.g1, '#fff') + leaf(32, 58, 44, 12, 0, C.gs, C.g3) + line('M32 58v5', C.g4, 2.6));
  I.radijs = () => SVG(leaf(32, 30, 24, 7, -30, C.g2, '#fff') + leaf(32, 30, 28, 7.5, 0, C.g3, '#fff') + leaf(32, 30, 24, 7, 30, C.g2, '#fff') + path('M25 50c2 6 5 11 7 12 2-1 5-6 7-12z', C.w1) + circ(32, 40, 15, '#E23B5B') + path('M18 44c2 6 7 10 14 10s12-4 14-10c-3 3-8 5-14 5s-11-2-14-5z', '#B02848', 'opacity=".45"') + hi('M23 34c1-4 4-6 8-7', 3));
  I.rucola = () => { const lobed = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">` + ell(0, -22, 4.5, 22, C.g3) + [-10, -20, -30].map((yy) => ell(-6.5, yy, 6, 3.4, C.g3, `transform="rotate(-35 -6.5 ${yy})"`) + ell(6.5, yy, 6, 3.4, C.g3, `transform="rotate(35 6.5 ${yy})"`)).join('') + line('M0 0V-40', C.g1, 1.3, 'opacity=".6"') + `</g>`;
    return SVG(lobed(24, 58, .82, -16) + lobed(40, 58, .95, 14) + line('M24 58v4M40 58v4', C.g4, 2.4)); };
  I.spinazie = () => SVG(line('M24 62L26 40M40 62L38 38', C.g4, 2.6) + leaf(24, 58, 46, 15, -10, C.g3, '#CFE8B0') + leaf(41, 60, 42, 14, 12, C.g2, '#CFE8B0'));
  I.veldsla = () => SVG([-72, -48, -24, 0, 24, 48, 72].map((a, i) => leaf(32, 52, i % 2 ? 24 : 28, 6.5, a, i % 2 ? C.g1 : C.g2, '#fff')).join('') + circ(32, 52, 5, C.gs) + line('M32 54v8', C.g4, 2.4));
  I.andijvie = () => SVG(path(blob(32, 36, 27, 23, 3.4, 16, 0), C.g2) + path(blob(32, 36, 20, 17, 3, 14, 1), C.g1) + path(blob(32, 37, 12, 11, 2.4, 11, 0), '#EAF2A6') + line('M32 54C26 44 22 36 18 28M32 54C38 44 42 36 46 28M32 54V24', '#fff', 1.2, 'opacity=".5"'));

  // kolen
  I.broccoli = () => SVG(path('M27 38h10l2 20H25z', '#A8D685') + line('M30 40l-9-7M34 40l9-7M32 41V30', '#A8D685', 4) + [[18, 28, 9], [32, 21, 11], [46, 28, 9], [24, 35, 9], [40, 35, 9]].map(([x, y, r]) => circ(x, y, r, C.g3)).join('') + [[16, 26], [21, 31], [30, 19], [35, 24], [40, 18], [45, 26], [48, 31], [26, 36], [38, 36], [31, 29]].map(([x, y]) => circ(x, y, 1.5, C.g1, 'opacity=".8"')).join('') + path('M25 50h14l1 8H24z', '#000', 'opacity=".06"'));
  I.bloemkool = () => SVG(leaf(20, 60, 26, 9, -36, C.g2, C.g4) + leaf(44, 60, 26, 9, 36, C.g2, C.g4) + [[20, 36, 11], [32, 30, 13], [44, 36, 11], [26, 44, 11], [38, 44, 11]].map(([x, y, r]) => circ(x, y, r, '#F6EFD3')).join('') + [[18, 33], [25, 28], [34, 25], [41, 31], [46, 38], [24, 42], [32, 39], [38, 47], [28, 49]].map(([x, y]) => circ(x, y, 3.8, '#fff', 'opacity=".55"')).join('') + path('M22 52c4 4 16 4 20 0l-2 6H24z', C.g2) + leaf(32, 60, 20, 8, 0, C.g3, C.g1));
  I.koolrabi = () => SVG(fit(line('M32 26V12M26 27L16 14M38 27L48 14', C.g2, 3.2) + leaf(16, 15, 14, 6, -58, C.g1) + leaf(48, 15, 14, 6, 58, C.g1) + leaf(32, 14, 14, 6, 0, C.g1) + circ(32, 42, 18, '#BFE08C') + path('M16 48c2 8 8 12 16 12s14-4 16-12c-4 4-9 6-16 6s-12-2-16-6z', '#8DBB55', 'opacity=".5"') + hi('M21 34c2-5 6-8 11-8') + line('M25 28c-1 3 0 5 2 6M39 28c1 3 0 5-2 6', '#8DBB55', 1.6, 'opacity=".7"') + line('M32 60v3', C.g4, 2.2), .9, 3.2, 5));
  I['witte-kool'] = () => SVG(ell(14, 50, 8, 11, C.g2, 'transform="rotate(30 14 50)"') + ell(50, 50, 8, 11, C.g2, 'transform="rotate(-30 50 50)"') + circ(32, 35, 23, '#D5EAB4') + path('M32 12c-9 8-10 32 0 46M32 12c9 8 10 32 0 46M13 28c5-6 12-9 19-8M51 28c-5-6-12-9-19-8', 'none', 'stroke="#A9CF7B" stroke-width="2" stroke-linecap="round" fill="none"') + path('M11 44c3 9 11 15 21 15s18-6 21-15c-5 6-12 9-21 9s-16-3-21-9z', '#9CC66B', 'opacity=".5"') + hi('M17 26c3-6 8-9 14-10', 3));
  I.boerenkool = () => SVG(line('M32 62V44', C.g4, 3) + path(blob(32, 30, 17, 25, 2.4, 17, 0), C.g4) + path(blob(32, 30, 12, 20, 2, 15, 1), C.g3) + line('M32 54V8M32 40l-9-8M32 32l9-8M32 24l-7-6M32 46l8-7', C.g1, 1.4, 'opacity=".6"'));
  I.knolvenkel = () => SVG(frond(24, 28, 22, -22, C.g2) + frond(32, 28, 26, 0, C.g2) + frond(40, 28, 22, 22, C.g2) + ell(32, 43, 20, 15, '#F1F5D6') + path('M13 46c3 8 10 12 19 12s16-4 19-12c-4 4-10 6-19 6s-15-2-19-6z', '#C9D79A', 'opacity=".55"') + line('M22 32c-4 6-4 14 0 20M32 29v28M42 32c4 6 4 14 0 20', '#C9D79A', 1.8, 'opacity=".9"') + hi('M18 36c1-3 4-5 7-6', 2.6));
  I.prei = () => SVG(leaf(32, 36, 27, 8, -27, C.g2, '#fff') + leaf(32, 36, 28, 8, 27, C.g2, '#fff') + leaf(32, 36, 31, 8, -9, C.g3, '#fff') + leaf(32, 36, 31, 8, 9, C.g1, '#fff') + path('M25 33h14v20c0 4-3 6-7 6s-7-2-7-6z', C.w1) + path('M25 33h14v7H25z', C.gs) + line('M29 35v22M35 35v22', C.w2, 1.4, 'opacity=".8"') + line('M28 59l-3 4M32 60v4M36 59l3 4', '#C9B58A', 1.8));

  // wortel- & peulgewassen
  I.wortel = () => SVG(fit(rot(leaf(32, 20, 16, 5, -22, C.g2) + leaf(32, 20, 20, 5.5, 0, C.g3) + leaf(32, 20, 16, 5, 22, C.g2) + path('M21 23c0-4 5-6 11-6s11 2 11 6c0 8-5 24-9 35-.8 2-1.8 3-2 3s-1.2-1-2-3C26 47 21 31 21 23z', C.o1) + line('M24 27h6M34 32h6M25 38h5M33 44h5', C.o2, 2, 'opacity=".6"') + hi('M25 25c0 6 2 13 4 19', 2.6), 16), .92, 2.6, 3));
  I.biet = () => SVG(line('M29 31L22 20M33 31L34 16M37 31L46 22', '#C23B5A', 2.6) + leaf(22, 21, 14, 7, -30, C.g3, '#B8324F') + leaf(34, 17, 14, 7, 4, C.g3, '#B8324F') + leaf(46, 23, 14, 7, 34, C.g3, '#B8324F') + path('M30 53c0 6 1 8 2 9 1-1 2-3 2-9z', '#7A1F44') + circ(32, 42, 16, '#92294F') + path('M17 47c2 6 8 10 15 10s13-4 15-10c-3 3-8 5-15 5s-12-2-15-5z', '#5E1536', 'opacity=".45"') + line('M20 42c4 4 20 4 24 0', '#B8456F', 1.6, 'opacity=".7"') + hi('M22 36c2-4 5-6 9-7'));
  I.boon = () => SVG(line('M8 42C22 48 42 40 56 16', C.g3, 10) + line('M8 42C22 48 42 40 56 16', C.g1, 4.5, 'opacity=".8"') + line('M12 56C28 58 48 48 59 30', C.g2, 9) + line('M12 56C28 58 48 48 59 30', C.g1, 4, 'opacity=".8"') + [0.15, 0.35, 0.55, 0.75].map((t) => { const q = bez([8, 42, 22, 48, 42, 40, 56, 16], t); return circ(f1(q[0]), f1(q[1]), 1.5, C.g4, 'opacity=".55"'); }).join('') + line('M56 16c2-3 4-4 6-4', C.g4, 2) + line('M59 30c1-3 3-4 5-4', C.g4, 2));
  I.erwt = () => SVG(path('M4 36C12 14 44 10 60 28 56 46 42 56 26 56 14 56 8 46 4 36z', C.g2) + path('M11 37c8-12 30-15 42-3-4 10-13 16-24 16-8 0-14-5-18-13z', C.g1) + [[19, 39], [29, 37], [39, 36], [48, 34]].map(([x, y]) => circ(x, y, 6.2, '#9ADA6B') + circ(x - 1.5, y - 1.8, 1.8, '#fff', 'opacity=".55"') + path(`M${x - 5} ${y + 3}a6.2 6.2 0 0 0 10 0`, 'none', 'stroke="#6DB04C" stroke-width="1.4" fill="none" opacity=".7"')).join('') + line('M5 36c-3 1-4 4-3 7', C.g4, 2.6));

  // bol- en vruchtgewassen
  I.ui = () => SVG(path('M32 8c2 6 3 9 8 13 8 6 12 12 12 21 0 10-8 15-20 15S12 52 12 42c0-9 4-15 12-21 5-4 6-7 8-13z', '#E5A53B') + path('M14 46c3 7 9 11 18 11s15-4 18-11c-4 4-9 6-18 6s-14-2-18-6z', '#C47F1E', 'opacity=".45"') + line('M24 24c-7 9-7 24 1 32M40 24c7 9 7 24-1 32M32 18v40', '#C47F1E', 1.8, 'opacity=".55"') + hi('M20 36c0-5 2-9 5-12', 3) + line('M32 9c0-3 1-5 3-6', '#B58A3E', 2.4) + line('M27 58l-2 4M32 59v4M37 58l2 4', '#D8C9A8', 1.8));
  I.knoflook = () => SVG(path('M32 8c1 6 2 9 6 12 11 5 17 13 17 24 0 9-10 14-23 14S9 53 9 44c0-11 6-19 17-24 4-3 5-6 6-12z', C.w1) + path('M11 47c3 6 10 10 21 10s18-4 21-10c-5 4-11 6-21 6s-16-2-21-6z', C.w2, 'opacity=".8"') + line('M24 24c-8 9-9 24-1 32M40 24c8 9 9 24 1 32M32 22v35', C.w2, 1.8) + path('M20 38c-2 6-1 11 2 15M44 38c2 6 1 11-2 15', '#E7B2C6', 'opacity="0"') + path('M13 44c1-5 3-9 6-12', 'none', 'stroke="#E7B2C6" stroke-width="3" stroke-linecap="round" opacity=".7" fill="none"') + ell(32, 58, 7, 2.6, '#C9B58A') + line('M27 60l-2 3M32 61v3M37 60l2 3', '#C9B58A', 1.6));
  I.aardbei = () => SVG(path('M32 57C14 46 7 33 11 24c4-9 15-9 21-2 6-7 17-7 21 2 4 9-3 22-21 33z', '#E63A4F') + path('M13 36c4 8 12 14 19 18 7-4 15-10 19-18-5 5-11 8-19 8s-14-3-19-8z', '#B82339', 'opacity=".35"') +
    [[20, 28], [28, 32], [36, 31], [44, 28], [24, 38], [32, 40], [40, 38], [28, 46], [36, 46], [32, 52], [17, 33], [47, 33]].map(([x, y]) => ell(x, y, 1.1, 1.8, '#F7D86B')).join('') + hi('M16 27c2-4 5-6 8-6', 3) + path(star(32, 22, 12, 4.5, 6, -90), C.g2) + circ(32, 22, 3, C.g3) + line('M32 22c0-4 1-7 4-10', C.g4, 2.8));

  // kruiden
  I.basilicum = () => SVG(fit(line('M32 62V16', C.g4, 2.6) + leaf(32, 50, 22, 9.5, -52, C.g2, '#fff') + leaf(32, 50, 22, 9.5, 52, C.g2, '#fff') + leaf(32, 36, 22, 9.5, -42, C.g1, '#fff') + leaf(32, 36, 22, 9.5, 42, C.g1, '#fff') + leaf(32, 24, 20, 9, 0, C.g1, '#fff') + leaf(32, 24, 14, 6, -30, C.g2) + leaf(32, 24, 14, 6, 30, C.g2), .94, 1.9, 3));
  I.bieslook = () => SVG([-24, -16, -8, 0, 8, 16, 24].map((a, i) => { const L = 36 + (i % 3) * 4; const x = f1(32 + Math.sin(a * Math.PI / 180) * L), y = f1(60 - Math.cos(a * Math.PI / 180) * L); return line(`M${32 + a / 6} 62L${x} ${y}`, i % 2 ? C.g2 : C.g3, 3.4); }).join('') + circ(32, 14, 8.5, '#C87BD6') + [[28, 11], [35, 11], [31, 17], [37, 16], [27, 16]].map(([x, y]) => circ(x, y, 2.3, '#A053B3')).join('') + hi('M27 10c1-2 3-3 5-3', 2) + line('M32 22V40', C.g3, 2.4));
  I.dille = () => SVG(line('M32 62V22', C.g3, 2.6) + frond(32, 56, 24, -26, C.g2, 1.8) + frond(32, 56, 24, 26, C.g2, 1.8) + frond(32, 44, 22, -18, C.g1, 1.6) + frond(32, 44, 22, 18, C.g1, 1.6) + [-48, -30, -12, 6, 24, 42].map((a) => { const aa = (a - 6) * Math.PI / 180; const x = f1(32 + Math.sin(aa) * 18), y = f1(20 - Math.cos(aa) * 14 + 4); return line(`M32 22L${x} ${y}`, C.g3, 1.4) + circ(x, y, 3, C.y1); }).join('') + circ(32, 22, 2.6, C.y2));
  I.tijm = () => { const stems = [[32, 60, 32, 44, 30, 34, 24, 18], [32, 60, 33, 46, 38, 36, 46, 20], [32, 60, 32, 46, 32, 34, 32, 14]]; let s = '';
    stems.forEach((p) => { s += line(`M${p[0]} ${p[1]}C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}`, '#8E6B45', 2.2); });
    stems.forEach((p) => { for (let i = 0; i < 6; i++) { const t = .32 + i * .11; const q = bez(p, t), q2 = bez(p, Math.min(1, t + .03)); const th = Math.atan2(q2[1] - q[1], q2[0] - q[0]) * 180 / Math.PI;
      [-1, 1].forEach((sd) => { const phi = th + sd * 62; const rad = phi * Math.PI / 180; const cx = q[0] + 4.2 * Math.cos(rad), cy = q[1] + 4.2 * Math.sin(rad); s += ell(f1(cx), f1(cy), 2.5, 4.4, i % 2 ? C.g2 : C.g3, `transform="rotate(${f1(phi - 90)} ${f1(cx)} ${f1(cy)})"`); }); }
      s += circ(p[6], p[7], 2.6, '#E58FB4') + circ(p[6] + 3, p[7] + 2, 2, '#F3B3CC') + circ(p[6] - 2.5, p[7] + 3, 1.8, '#F3B3CC'); }); return SVG(s); };
  I.peterselie = () => { const tri = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">` + [-1, 0, 1].map((k) => path(blob(k * 7.5, -8 + Math.abs(k) * 2, 6.2, 7, 1.6, 6, 0), k ? C.g2 : C.g3, `transform="rotate(${k * 18} ${k * 7.5} -8)"`)).join('') + '</g>';
    return SVG(line('M32 62C32 50 30 40 20 26M32 62C32 48 34 36 32 20M32 62C33 50 38 40 46 26', C.g4, 2.4) + tri(19, 28, -32) + tri(32, 22, 0) + tri(46, 28, 32)); };

  // ---------------------------------------------------------------- koppeling gewas → icoon
  const BY_ID = {
    'tomaat-rond': ['tomaat'], 'tomaat-cherry': ['tomaat-cherry'], 'tomaat-cherry-kort': ['tomaat-cherry'], 'tomaat-plum': ['tomaat-plum'], 'tomaat-vlees': ['tomaat-vlees'],
    'paprika-rode-blok': ['paprika'], 'paprika-hete-peper': ['peper'], 'paprika-oranje-punt': ['paprika-punt'], 'paprika-snack-oranje': ['paprika', { c: C.o1, d: C.o2, s: .72 }],
    'courgette-geel': ['courgette', { b: '#F3C531', l: '#FFE98A', cap: C.g3 }], 'courgette-groen': ['courgette'], 'komkommer-klein': ['komkommer', { mini: true }],
    'meloen-galia': ['meloen', { b: '#CDE08E', n: '#F1F5C4' }], 'meloen-cantaloupe': ['meloen', { b: '#F0B35E', n: '#FCE3A8' }], 'pompoen-fles': ['butternut'], 'pompoen-oranje': ['pompoen'],
    'prei-herfst': ['prei'], 'prei-winter': ['prei'],
    'sla-boter': ['sla'], 'sla-pluk': ['sla-pluk'], 'sla-ijsberg': ['sla-ijsberg'], 'sla-baby-leaf': ['sla-baby'], 'sla-mini-romaine': ['sla-romaine'],
    'sla-lollo-bionda': ['sla-lollo', { base: '#CDE57F', ctr: '#EAF5B0' }], 'sla-lollo-rossa': ['sla-lollo', { rim: '#B83B52', base: '#7DBB6A', ctr: '#B8DE95' }],
    'rode-biet': ['biet'], sperzieboon: ['boon'], peultjes: ['erwt'], plantui: ['ui']
  };
  const SPECIES = ['tomaat', 'komkommer', 'paprika', 'courgette', 'aubergine', 'meloen', 'pompoen', 'sla', 'radijs', 'rucola', 'spinazie', 'veldsla', 'andijvie', 'broccoli', 'bloemkool', 'koolrabi', 'witte-kool', 'boerenkool', 'knolvenkel', 'prei', 'wortel', 'biet', 'boon', 'erwt', 'ui', 'knoflook', 'aardbei', 'basilicum', 'bieslook', 'dille', 'tijm', 'peterselie'];
  const keyFor = (c) => {
    const id = typeof c === 'string' ? c : c && c.id; const sp = typeof c === 'string' ? ((MV.store && MV.store.crop && MV.store.crop(c)) || {}).species : c && c.species;
    if (id && BY_ID[id]) return BY_ID[id]; if (id && I[id]) return [id]; if (sp && BY_ID[sp]) return BY_ID[sp]; if (sp && I[sp]) return [sp]; if (id && I[id.replace(/-.*$/, '')]) return [id.replace(/-.*$/, '')]; return null;
  };
  const svgFor = (c) => { const k = keyFor(c); if (!k) return ''; try { return I[k[0]](k[1]); } catch (e) { return ''; } };
  const Ic = MV.cropIcons = { draw: I, byId: BY_ID, species: SPECIES, keyFor, svgFor, has: (c) => !!keyFor(c), off: () => localStorage.getItem('mv.icons') === 'emoji' };
  MV.cropIcon = (c, size, cls) => { const s = Ic.off() ? '' : svgFor(c); const em = (c && typeof c === 'object' && c.emoji) || '🌱'; return s ? `<span class="cico ${cls || ''}" ${size ? `style="--cs:${size}px"` : ''}>${s}</span>` : `<span class="em">${E(em)}</span>`; };

  // ---------------------------------------------------------------- emoji → icoon in de weergave
  const EMO = (() => { const set = new Set(); (MV.SEED && MV.SEED.crops || []).forEach((c) => c.emoji && set.add(c.emoji)); ['🍅', '🥒', '🫑', '🍆', '🍈', '🎃', '🥬', '🌱', '🥦', '🥕', '🌿', '🧅', '🧄', '🍓', '🌶️', '🥔', '🌽', '🫛', '🥗'].forEach((x) => set.add(x)); return Array.from(set).sort((a, b) => b.length - a.length); })();
  const strip = (x) => String(x).replace(/\uFE0F/g, ''); const EMOS = new Set(EMO.map(strip));
  const reEmo = new RegExp('(' + EMO.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\uFE0F?', 'g');
  const st = () => MV.store; const crop = (id) => (st() && st().crop ? st().crop(id) : null);
  const plantCrop = (pid) => { const p = ((st() && st().plants) || []).find((x) => x.$id === pid); return p ? crop(p.cropId) : null; };
  function resolve(el) {
    let n = el;
    for (let i = 0; n && n !== document.body && i < 8; i++, n = n.parentElement) {
      if (n.dataset && n.dataset.crop) return crop(n.dataset.crop);
      if (n.tagName === 'A' && n.getAttribute('href')) { const h = n.getAttribute('href'); let m = /#\/crop\/([a-z0-9._-]+)/i.exec(h) || /[?&]crop=([a-z0-9._-]+)/i.exec(h); if (m) return crop(m[1]); m = /#\/plant\/([^/?#]+)/.exec(h); if (m) return plantCrop(decodeURIComponent(m[1])); }
      if (n.classList && n.classList.contains('seed')) { const a = n.querySelector('a[href*="crop="]'); const m = a && /[?&]crop=([a-z0-9._-]+)/i.exec(a.getAttribute('href')); if (m) return crop(m[1]); }
      if (n.tagName === 'TR') { const b = n.querySelector('[data-act=editCrop][data-id]'); if (b) return crop(b.dataset.id); }
      if (n.classList && (n.classList.contains('hero') || n.classList.contains('crop-page'))) { const m = /#\/crop\/([a-z0-9._-]+)/i.exec(location.hash); if (m) return crop(m[1]); }
    }
    return null;
  }
  const icoSpan = (c) => { const s = svgFor(c); return s ? `<span class="cico" data-ico="1">${s}</span>` : ''; };
  function replaceIn(root) {
    // 1) elementen waarvan de héle tekst een emoji is
    root.querySelectorAll('.em,.cc-em,.hero-em,.seed-ic,.row-em,.hc-em span,.emcell').forEach((el) => {
      if (el.dataset.ico || el.querySelector('svg')) return; const tx = (el.textContent || '').trim(); if (!tx || !reEmo.test(tx)) { reEmo.lastIndex = 0; return; } reEmo.lastIndex = 0;
      const c = resolve(el); const h = c && icoSpan(c); if (h) { el.innerHTML = h; el.dataset.ico = '1'; el.classList.add('has-ico'); }
    });
    // 2) tekst die met een emoji begint (bv. legenda van het seizoenswiel: "🍅 Tommie")
    root.querySelectorAll('.wheel-leg a, td.emcell, .admin-em').forEach((el) => {
      if (el.dataset.ico) return; const first = el.firstChild; if (!first || first.nodeType !== 3) return; const m = /^\s*(\S+?)\uFE0F?\s/.exec(first.nodeValue + ' '); if (!m || !EMOS.has(strip(m[1]))) return;
      const c = resolve(el); const h = c && icoSpan(c); if (!h) return; first.nodeValue = first.nodeValue.replace(m[1], '').replace(/^\uFE0F/, ''); el.insertAdjacentHTML('afterbegin', h + ' '); el.dataset.ico = '1';
    });
    // 3) beheer-tabel: eerste kolom bevat alleen de emoji
    root.querySelectorAll('.tbl tbody tr').forEach((tr) => { const td = tr.firstElementChild; if (!td || td.dataset.ico || td.querySelector('svg')) return; const tx = td.textContent.trim(); if (!tx || !EMOS.has(strip(tx))) return; const c = resolve(tr); const h = c && icoSpan(c); if (h) { td.innerHTML = h; td.dataset.ico = '1'; } });
    // 4) netwerk-grafiek (SVG-tekst): emoji → <svg> op dezelfde plek; de plant staat in het label eronder
    root.querySelectorAll('.net .n-node').forEach((g) => {
      const t = g.querySelector('.n-em'); if (!t || t.dataset.ico) return; const lab = (g.querySelector('.n-t') || {}).textContent || ''; const circle = g.querySelector('circle'); if (!circle) return;
      const p = ((st() && st().plants) || []).find((x) => String(x.name || '').slice(0, 10) === lab); const c = p && crop(p.cropId); const s = c && svgFor(c); if (!s) return;
      const cx = +circle.getAttribute('cx'), cy = +circle.getAttribute('cy'); t.insertAdjacentHTML('afterend', s.replace('<svg ', `<svg x="${cx - 12}" y="${cy - 12}" width="24" height="24" class="n-ico" `)); t.setAttribute('data-ico', '1'); t.style.display = 'none';
    });
    // 5) oogstverwachting: emoji's van de planten die in die maand oogsten (herberekend, want de grafiek bevat alleen emoji)
    const hc = root.querySelectorAll('.hchart .hc-col');
    if (hc.length && !root.querySelector('.hchart[data-ico]') && MV.engine && MV.helpers && MV.helpers.calc) {
      try {
        const y0 = U.yearNow(), m0 = U.monthNow(); const items = MV.helpers.active().map((p) => ({ p, c: crop(p.cropId), r: MV.helpers.calc(p) })).filter((x) => x.c);
        hc.forEach((col, i) => { const d = new Date(y0, m0 - 1 + i, 1); const a = d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-01', b = d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-31';
          const list = items.filter((it) => it.r.harvestDue <= b && U.addDays(it.r.harvestDue, MV.engine.harvestWindow(it.c)) >= a).slice(0, 3); const box = col.querySelector('.hc-em'); if (box) box.innerHTML = !list.length ? '' : list.map((it) => `<span>${icoSpan(it.c) || E(it.c.emoji || '')}</span>`).join(''); });
        root.querySelector('.hchart').setAttribute('data-ico', '1');
      } catch (e) { /* laat de emoji staan */ }
    }
  }
  Ic.apply = function (root) { if (Ic.off()) return; try { replaceIn(root || document.body); } catch (e) { console.warn('cropicons', e); } };

  let raf = 0; const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; Ic.apply(); }); };
  if (MV.onRender) MV.onRender(() => Ic.apply()); else { const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); Ic.apply(); }; }
  try { new MutationObserver(schedule).observe(document.body || document.documentElement, { childList: true, subtree: true }); } catch (e) { /* oud toestel */ }
  document.addEventListener('DOMContentLoaded', () => Ic.apply());

  // ---------------------------------------------------------------- Testlab: overzicht + schakelaar
  const gallery = () => { const crops = ((st() && st().crops) || []).filter((c) => c.enabled !== false); const off = Ic.off(); const missing = crops.filter((c) => !Ic.has(c));
    return `<section class="card" data-ext="icons"><div class="sec-head"><h2>${MV.icon('leaf', 18)} ${E(MV.i18n.t('ico.title'))}</h2></div><p class="muted">${E(MV.i18n.t('ico.intro', { n: crops.length - missing.length, total: crops.length }))}</p>
      <div class="ico-grid">${crops.map((c) => `<div class="ico-cell"><span class="cico big">${svgFor(c) || E(c.emoji || '🌱')}</span><small>${E(c.name && (c.name[MV.i18n.lang] || c.name.en || c.name.nl) || c.id)}</small></div>`).join('')}</div>
      ${missing.length ? `<div class="note mid">${MV.icon('info', 18)}<p>${E(MV.i18n.t('ico.missing', { names: missing.map((c) => (c.name && (c.name.nl || c.name.en)) || c.id).join(', ') }))}</p></div>` : ''}
      <label class="chk"><input type="checkbox" data-change="icoEmoji" ${off ? 'checked' : ''}> ${E(MV.i18n.t('ico.useEmoji'))}</label></section>`; };
  MV.chg.icoEmoji = (el) => { if (el.checked) localStorage.setItem('mv.icons', 'emoji'); else localStorage.removeItem('mv.icons'); location.reload(); };
  if (MV.onRender) MV.onRender(() => { const page = document.querySelector('#view .page'); if ((document.body.dataset.route || '') === 'testlab' && page && !page.querySelector('[data-ext=icons]')) page.insertAdjacentHTML('beforeend', gallery()); });
})();
