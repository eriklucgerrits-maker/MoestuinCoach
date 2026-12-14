/**
 * Appwrite Function: notifier  (echte achtergrond-pushmeldingen via Web Push / VAPID, open source)
 * Schedule (cron): 0,30 * * * *   -> elke 30 minuten
 * Wat hij doet: leest tabel push_subs; stuurt de meldingen uit `queue` waarvan `at` verstreken is (de app vult die wachtrij
 * zodra je iets doet) en stuurt 1x per dag een nachtvorst-waarschuwing (Open-Meteo) tussen maart en november.
 * Environment: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:jij@mail.nl), DATABASE_ID (moestuin), API_STYLE (tablesdb|documents)
 * Scopes voor de function: databases/tables (rows of documents) lezen en schrijven.
 * VAPID-sleutels maken:  npx web-push generate-vapid-keys
 */
import webpush from 'web-push';

const TXT = {
  nl: { frost: (d, t) => ({ title: 'Nachtvorst op komst', body: `Op ${d} wordt het ${t} °C. Zet vorstgevoelige plantjes binnen of dek ze af.` }) },
  en: { frost: (d, t) => ({ title: 'Night frost coming', body: `On ${d} it drops to ${t} °C. Bring frost-tender plants inside or cover them.` }) }
};

export default async ({ req, res, log, error }) => {
  const ep = process.env.APPWRITE_FUNCTION_API_ENDPOINT, project = process.env.APPWRITE_FUNCTION_PROJECT_ID, key = req.headers['x-appwrite-key'] || process.env.APPWRITE_API_KEY;
  const DB = process.env.DATABASE_ID || 'moestuin', style = process.env.API_STYLE === 'documents' ? 'documents' : 'tablesdb';
  const base = style === 'tablesdb' ? `/tablesdb/${DB}/tables/push_subs/rows` : `/databases/${DB}/collections/push_subs/documents`;
  const api = async (method, path, body) => {
    const r = await fetch(ep + path, { method, headers: { 'X-Appwrite-Project': project, 'X-Appwrite-Key': key, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok && r.status !== 404) throw new Error(`${method} ${path} ${r.status}`);
    return r.status === 204 ? {} : r.json().catch(() => ({}));
  };
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);

  const list = await api('GET', `${base}?queries[]=${encodeURIComponent(JSON.stringify({ method: 'limit', values: [500] }))}`);
  const subs = list.rows || list.documents || []; const now = new Date(); const today = now.toISOString().slice(0, 10); const month = now.getUTCMonth() + 1;
  let sent = 0, removed = 0;
  for (const d of subs) {
    const parse = (v, f) => { try { return typeof v === 'string' ? JSON.parse(v) : v || f; } catch (e) { return f; } };
    const sub = parse(d.sub, null), queue = parse(d.queue, []); if (!sub || !sub.endpoint) continue;
    const t = TXT[d.lang] || TXT.nl; const out = queue.filter((q) => new Date(q.at) <= now); const rest = queue.filter((q) => new Date(q.at) > now);
    // vorstcheck, max 1x per dag
    if (d.lastWeather !== today && now.getUTCHours() >= 6 && month >= 3 && month <= 11 && d.lat != null) {
      try {
        const w = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${d.lat}&longitude=${d.lon}&daily=temperature_2m_min&timezone=auto&forecast_days=2`)).json();
        const i = (w.daily?.temperature_2m_min || []).findIndex((x) => x <= 0);
        if (i >= 0) out.push(Object.assign({ tag: 'frost-' + w.daily.time[i] }, t.frost(w.daily.time[i], Math.round(w.daily.temperature_2m_min[i]))));
      } catch (e) { error('weather ' + e.message); }
    }
    let gone = false;
    for (const n of out) {
      try { await webpush.sendNotification(sub, JSON.stringify({ title: n.title, body: n.body, tag: n.tag, url: './index.html#/home' })); sent++; }
      catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { gone = true; break; } error('push ' + (e.statusCode || e.message)); }
    }
    if (gone) { await api('DELETE', `${base}/${d.$id}`); removed++; continue; }
    if (out.length || d.lastWeather !== today) await api('PATCH', `${base}/${d.$id}`, { data: { queue: JSON.stringify(rest), lastWeather: today } });
  }
  log(`push: ${sent} verstuurd, ${removed} verlopen abonnementen verwijderd, ${subs.length} abonnementen`);
  return res.json({ sent, removed, subs: subs.length });
};
