/* weather.js - Open-Meteo (gratis, geen sleutel) + vorst/hitte/wind-waarschuwingen */
window.MV = window.MV || {};
MV.weather = (function () {
  const U = MV.util;
  const PROVINCES = [
    ['Groningen', 53.22, 6.57], ['Friesland', 53.2, 5.8], ['Drenthe', 52.99, 6.56], ['Overijssel', 52.52, 6.09], ['Flevoland', 52.52, 5.47],
    ['Gelderland', 52.0, 5.9], ['Utrecht', 52.09, 5.12], ['Noord-Holland', 52.5, 4.8], ['Zuid-Holland', 52.02, 4.5], ['Zeeland', 51.5, 3.9],
    ['Noord-Brabant', 51.56, 5.08], ['Limburg', 51.2, 5.9]
  ];
  const ICON = (c) => (c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 57 ? '🌦️' : c <= 67 ? '🌧️' : c <= 77 ? '🌨️' : c <= 82 ? '🌧️' : c <= 86 ? '🌨️' : '⛈️');

  async function forecast(lat, lon) {
    const key = 'mv.wx.' + lat.toFixed(2) + ',' + lon.toFixed(2);
    try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 3600e3) return c.d; } catch (e) { /* ignore */ }
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_min,temperature_2m_max,wind_gusts_10m_max,precipitation_sum,weather_code&timezone=auto&forecast_days=7`;
    try {
      const r = await fetch(url); if (!r.ok) throw new Error(r.status); const d = await r.json();
      localStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); return d;
    } catch (e) { try { const c = JSON.parse(localStorage.getItem(key) || 'null'); return c ? c.d : null; } catch (e2) { return null; } }
  }
  async function geocode(q) {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=nl&countryCode=NL`);
    const d = await r.json(); return (d.results || []).map((x) => ({ name: x.name, admin: x.admin1 || '', lat: x.latitude, lon: x.longitude }));
  }
  // waarschuwingen voor de komende dagen
  function alerts(fc, now, hasTender) {
    const out = []; const today = now || U.today();
    if (fc && fc.daily) {
      fc.daily.time.forEach((d, i) => {
        const min = fc.daily.temperature_2m_min[i], max = fc.daily.temperature_2m_max[i], gust = fc.daily.wind_gusts_10m_max[i];
        const mo = +d.slice(5, 7); const season = hasTender || (mo >= 3 && mo <= 11);   // winters: alleen als je vorstgevoelige planten buiten hebt
        if (min <= 0) { if (season) out.push({ type: 'frost', date: d, value: Math.round(min), level: 'high' }); }
        else if (min <= 3 && mo >= 3 && mo <= 10) out.push({ type: 'groundfrost', date: d, value: Math.round(min), level: 'mid' });
        if (max >= 30) out.push({ type: 'heat', date: d, value: Math.round(max), level: 'high' });
        else if (max >= 27) out.push({ type: 'warm', date: d, value: Math.round(max), level: 'low' });
        if (gust >= 60) out.push({ type: 'wind', date: d, value: Math.round(gust), level: 'mid' });
      });
    }
    const md = today.slice(5);
    if (md >= '05-11' && md <= '05-15') out.unshift({ type: 'ijsheiligen', date: today, level: 'mid' });
    return out;
  }
  const todayInfo = (fc) => (fc && fc.current ? { temp: Math.round(fc.current.temperature_2m), icon: ICON(fc.current.weather_code) } : null);
  return { PROVINCES, forecast, geocode, alerts, todayInfo, ICON };
})();
