/* icons.js - eigen SVG-iconen (lijn-stijl, 24px, kleuren via currentColor) */
window.MV = window.MV || {};
(function () {
  const P = {
    home: '<path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.5 9.8V19a1 1 0 0 0 1 1H10v-5.5h4V20h3.5a1 1 0 0 0 1-1V9.8"/>',
    sprout: '<path d="M12 21v-9"/><path d="M12 12c0-3.6-2.6-6-6.6-6 0 3.6 2.6 6 6.6 6z"/><path d="M12 14.5c0-3 2.3-5.5 6.2-5.5 0 3-2.3 5.5-6.2 5.5z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2 5.2-5.2 2 2-5.2z"/>',
    chart: '<path d="M4 20h16"/><rect x="5" y="11" width="3.4" height="9" rx="1"/><rect x="10.3" y="5" width="3.4" height="15" rx="1"/><rect x="15.6" y="13.5" width="3.4" height="6.5" rx="1"/>',
    user: '<circle cx="12" cy="8.2" r="3.8"/><path d="M4.6 20c.9-3.6 3.8-5.2 7.4-5.2s6.5 1.6 7.4 5.2"/>',
    scan: '<path d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H8M16 4h1.5A2.5 2.5 0 0 1 20 6.5V8M20 16v1.5a2.5 2.5 0 0 1-2.5 2.5H16M8 20H6.5A2.5 2.5 0 0 1 4 17.5V16"/><path d="M12 9v6M9 12h6"/>',
    drop: '<path d="M12 3.5s6 6.2 6 10.5a6 6 0 0 1-12 0c0-4.3 6-10.5 6-10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
    moon: '<path d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2z"/>',
    scissors: '<circle cx="6" cy="6" r="2.8"/><circle cx="6" cy="18" r="2.8"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    basket: '<path d="M4 10h16l-1.6 9a2 2 0 0 1-2 1.7H7.6a2 2 0 0 1-2-1.7L4 10z"/><path d="m8 10 3-6M16 10l-3-6"/>',
    camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.3-2h5.4L16 6h1.5A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16 9.8"/>',
    'chevron-r': '<path d="m9 5 7 7-7 7"/>', 'chevron-l': '<path d="m15 5-7 7 7 7"/>', 'chevron-d': '<path d="m5 9 7 7 7-7"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    alert: '<path d="M12 4 3 19.5h18L12 4z"/><path d="M12 10v4.5M12 17.2v.1"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.1"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>', pencil: '<path d="M4 20h4L19.5 8.5l-4-4L4 16v4zM13 7l4 4"/>',
    undo: '<path d="m9 14-5-5 5-5"/><path d="M4 9h9.5a6 6 0 0 1 0 12H11"/>',
    download: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>', upload: '<path d="M12 16V5M7.5 9 12 4.5 16.5 9M5 20h14"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="m9.5 4.5 2.5 2 2.5-2M9.5 19.5l2.5-2 2.5 2"/>',
    wind: '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>', thermo: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/>',
    jar: '<path d="M8.5 3.5h7v3h-7zM6.5 6.5h11l.5 3.5v8.5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10z"/><path d="M10 13.5c0 1.5.8 2.5 2 2.5s2-1 2-2.5-.8-2-2-2-2 .5-2 2z"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    shield: '<path d="M12 3 5 6v5.6c0 4.3 2.8 7.5 7 9.4 4.2-1.9 7-5.1 7-9.4V6l-7-3z"/><path d="m9 12 2.2 2.2L15.2 10"/>',
    flask: '<path d="M9 3.5h6M10 3.5v5.7L4.8 18.3A1.6 1.6 0 0 0 6.2 20.7h11.6a1.6 1.6 0 0 0 1.4-2.4L14 9.2V3.5"/><path d="M7.5 15h9"/>',
    leaf: '<path d="M5 19c0-8 4-13.500 14-14 0 10-5 14-13 14z"/><path d="M5 19c3-5 6-7.500 9-9"/>',
    pot: '<path d="M5 9h14l-1.500 10a1.500 1.500 0 0 1-1.500 1.300H8A1.500 1.500 0 0 1 6.500 19z"/><path d="M4 9h16"/><path d="M12 9V6M12 7.500c0-1.500-1-2.500-2.500-2.500 0 1.500 1 2.500 2.500 2.500zM12 7.500c0-1.500 1-2.500 2.500-2.500 0 1.500-1 2.500-2.500 2.500z"/>',
    trellis: '<path d="M6 4v16M18 4v16M6 8h12M6 14h12M6 20h12"/>', sparkle: '<path d="M12 3.500c.8 4.500 2 5.700 6.500 6.500-4.500.8-5.700 2-6.500 6.500-.8-4.500-2-5.700-6.500-6.500C10 9.200 11.200 8 12 3.500z"/><path d="M18.500 16.500c.3 1.600.7 2 2.300 2.300-1.600.3-2 .7-2.300 2.300-.3-1.600-.7-2-2.300-2.300 1.600-.3 2-.7 2.300-2.300z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', refresh: '<path d="M20 11a8 8 0 0 0-14.500-3.500M4 5v4h4M4 13a8 8 0 0 0 14.500 3.500M20 19v-4h-4"/>',
    play: '<path d="M8 5.500v13l11-6.500z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
    cloud: '<path d="M7 18.500a4.500 4.500 0 0 1-.4-9A6 6 0 0 1 18 10.500a4 4 0 0 1-.5 8z"/>',
    'cloud-sun': '<circle cx="8" cy="8" r="2.800"/><path d="M8 2.500v1M2.500 8h1M4.100 4.100l.7.7M11.900 4.100l-.7.7"/><path d="M8.500 19.500a3.800 3.800 0 0 1-.2-7.600A5 5 0 0 1 18 13a3.300 3.300 0 0 1-.4 6.500z"/>',
    rain: '<path d="M7 15.500a4.500 4.500 0 0 1-.4-9A6 6 0 0 1 18 8a3.800 3.800 0 0 1-.5 7.500z"/><path d="M8.500 18.500 8 20.500M12.500 18.500 12 20.500M16.500 18.500 16 20.500"/>',
    storm: '<path d="M7 14.500a4.500 4.500 0 0 1-.4-9A6 6 0 0 1 18 7a3.800 3.800 0 0 1-.5 7.500"/><path d="m12.500 11-2.500 4.500h3.500L11.500 21"/>',
    fog: '<path d="M7 13a4.500 4.500 0 0 1-.4-9A6 6 0 0 1 18 5.500 3.800 3.800 0 0 1 17.500 13z"/><path d="M5 16.500h14M7 20h10"/>',
    seed: '<path d="M12 20.500v-6"/><path d="M12 14.500c0-3-2-5-5.500-5 0 3 2 5 5.500 5zM12 14.500c0-2.600 1.800-4.600 5-4.600 0 2.600-1.800 4.600-5 4.600z"/>',
    'plant-in': '<path d="M12 4v9.500M8 10l4 4 4-4M4.500 20h15"/>', bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z"/><path d="M10 20.500a2 2 0 0 0 4 0"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.500 12h17M12 3c2.500 2.600 3.500 5.600 3.500 9S14.500 18.400 12 21c-2.500-2.600-3.500-5.600-3.500-9S9.500 5.600 12 3z"/>',
    pin: '<path d="M12 21s6.500-5.800 6.500-11a6.500 6.500 0 0 0-13 0c0 5.200 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
    flame: '<path d="M12 3c.5 3.500 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3.200 2-4.200.2 1.500.8 2.200 1.500 2.500C10 9 10.500 6 12 3z"/>',
    bug: '<rect x="8" y="8" width="8" height="11" rx="4"/><path d="M12 8V5M9.500 5.500 11 8M14.500 5.500 13 8M4.500 10.500 8 12M4.500 17 8 15M19.500 10.500 16 12M19.500 17 16 15"/>',
    heart: '<path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.500 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>',
    list: '<path d="M8.500 6.500H20M8.500 12H20M8.500 17.500H20"/><circle cx="4.500" cy="6.500" r=".6"/><circle cx="4.500" cy="12" r=".6"/><circle cx="4.500" cy="17.500" r=".6"/>',
    book: '<path d="M5 4.500h10.500A3.500 3.500 0 0 1 19 8v12H8.500A3.500 3.500 0 0 1 5 16.500z"/><path d="M5 16.500A3.500 3.500 0 0 1 8.500 13H19"/>',
    layers: '<path d="m12 4 8.500 4.500L12 13 3.500 8.500z"/><path d="m3.500 12.500 8.500 4.500 8.500-4.500M3.500 16.500l8.500 4.500 8.500-4.500"/>',
    star: '<path d="m12 4 2.400 5 5.500.7-4 3.800 1 5.500-4.900-2.700-4.900 2.700 1-5.500-4-3.800 5.500-.7z"/>',
    logout: '<path d="M10 4.500H6.500a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10M15 8l4 4-4 4M19 12H9.500"/>',
    lifebuoy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500"/><path d="m5.600 5.600 3.900 3.900M14.500 14.500l3.900 3.900M18.400 5.600l-3.900 3.900M9.500 14.500l-3.900 3.900"/>',
    eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    mail: '<rect x="3.500" y="5.500" width="17" height="13" rx="2.500"/><path d="m4 7.500 8 6 8-6"/>', share: '<path d="M12 15V3.500M8 7l4-4 4 4M6.500 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>', grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
    wand: '<path d="m5 19 9-9M13 5l1.500 2.500L17 9l-2.500 1.500L13 13l-1.500-2.500L9 9l2.500-1.500z"/><path d="M18.500 14.500v3M17 16h3"/>', filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', dots: '<circle cx="5.500" cy="12" r="1.300" fill="currentColor"/><circle cx="12" cy="12" r="1.300" fill="currentColor"/><circle cx="18.500" cy="12" r="1.300" fill="currentColor"/>'
  };
  const fix = (s) => s.replace(/(\d)\.(\d)00/g, '$1.$2').replace(/(\d)\.(\d)00(?!\d)/g, '$1.$2');
  Object.keys(P).forEach((k) => { P[k] = fix(P[k]); });
  MV.icon = function (name, size, cls) {
    const s = size || 20;
    return `<svg class="ic ${cls || ''}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || P.info}</svg>`;
  };
  MV.ICONS = Object.keys(P);
  const PH = { germination: 'seed', pricking: 'pot', hardening: 'sun', transplant: 'plant-in', care: 'drop', harvest: 'basket', done: 'check-circle' };
  MV.phaseIcon = (p, size, cls) => MV.icon(PH[p] || 'leaf', size, cls);
  MV.stepIconName = (key) => ({ sow: 'seed', germinate: 'sprout', prick: 'pot', harden: 'sun', transplant: 'plant-in', thin: 'scissors', support: 'trellis', harvest: 'basket', water: 'drop', feed: 'leaf', prune: 'scissors' }[key] || 'leaf');
})();
