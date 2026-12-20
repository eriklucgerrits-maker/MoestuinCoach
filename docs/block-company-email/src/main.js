/**
 * Appwrite Function: block-company-email  (ONGETEST: ik kon niet tegen een echte Appwrite-server draaien)
 * Doel: dit is de ZEKERE afdwinging van de regel "geen account met een e-mailadres dat @enzazaden. bevat". De browser-controle in js/mailguard.js is alleen een drempel.
 * Hoe het werkt: de function draait bij een event en kijkt naar het e-mailadres van de gebruiker.
 *   - users.*.create        een nieuw account met zo'n adres wordt direct VERWIJDERD
 *   - users.*.update.email  een bestaand account dat zo'n adres kreeg wordt BLOKKEERD (status uit), niet verwijderd
 * Instellen (Appwrite console > Functions > Create function > Node.js):
 *   Events: users.*.create en users.*.update.email · Execute access: leeg laten (wordt door Appwrite zelf geactiveerd)
 *   Scopes: users.write · Variabelen: geen nodig
 * Test met een wegwerpadres dat de regel raakt (bijvoorbeeld iets@enzazaden.test) en kijk in Auth > Users of het account verdwijnt.
 * Let op: bestaande accounts met zo'n adres worden NIET aangeraakt; dat is een besluit voor jou.
 */
const NEEDLE = '@enzazaden.';
const norm = (s) => String(s || '').normalize('NFKC').replace(/[\u0000-\u0020\u007F-\u009F\u200B-\u200F\u2028-\u202F\u2060\uFEFF]/g, '').toLowerCase();
export default async ({ req, res, log, error }) => {
  const ep = process.env.APPWRITE_FUNCTION_API_ENDPOINT, project = process.env.APPWRITE_FUNCTION_PROJECT_ID, key = req.headers['x-appwrite-key'] || process.env.APPWRITE_API_KEY;
  const event = String(req.headers['x-appwrite-event'] || ''); let user = {};
  try { user = req.bodyJson || JSON.parse(req.bodyText || '{}'); } catch (e) { error('geen geldige inhoud'); return res.json({ blocked: false }); }
  if (!user.$id || !norm(user.email).includes(NEEDLE)) return res.json({ blocked: false });
  const call = (method, path, body) => fetch(ep + path, { method, headers: { 'X-Appwrite-Project': project, 'X-Appwrite-Key': key, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  try {
    if (/\.create$/.test(event)) { const r = await call('DELETE', '/users/' + user.$id); log('account verwijderd: ' + user.$id + ' (' + r.status + ')'); return res.json({ blocked: true, action: 'deleted', status: r.status }); }
    const r = await call('PATCH', '/users/' + user.$id + '/status', { status: false }); log('account geblokkeerd: ' + user.$id + ' (' + r.status + ')'); return res.json({ blocked: true, action: 'disabled', status: r.status });
  } catch (e) { error(e.message); return res.json({ blocked: false, error: e.message }, 500); }
};
