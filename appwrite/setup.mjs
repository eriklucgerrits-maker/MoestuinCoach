#!/usr/bin/env node
/**
 * Moestuinvriendje - Appwrite setup (database, tabellen, rechten, bucket, seed-data)
 *
 *   node setup.mjs --endpoint https://cloud.appwrite.io/v1 --project <PROJECT_ID> --key <API_KEY> [opties]
 *
 * Opties:
 *   --db moestuin            database-ID (standaard: moestuin)
 *   --bucket photos          bucket-ID voor foto's (standaard: photos)
 *   --style auto|tablesdb|documents   API-stijl (standaard: auto = tablesdb, met terugval op legacy 'documents')
 *   --admin-email a@b.nl     geef deze gebruiker het label "admin"
 *   --no-seed                alleen schema, geen gewassen importeren
 *
 * Vereist Node 18+ (ingebouwde fetch). Geen npm-pakketten nodig; praat rechtstreeks met de Appwrite REST API.
 * De API-sleutel heeft scopes nodig voor: databases, tables (of collections), columns (of attributes), indexes, rows (of documents), buckets, users.read en users.write.
 * Het script is herhaalbaar: bestaande onderdelen (409) worden overgeslagen.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, arr) => (x.startsWith('--') ? a.concat([[x.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]]) : a), []));
const EP = String(args.endpoint || process.env.APPWRITE_ENDPOINT || '').replace(/\/+$/, '');
const PROJECT = args.project || process.env.APPWRITE_PROJECT;
const KEY = args.key || process.env.APPWRITE_API_KEY;
const DB = args.db || 'moestuin';
const BUCKET = args.bucket || 'photos';
if (!EP || !PROJECT || !KEY) { console.error('Gebruik: node setup.mjs --endpoint <url/v1> --project <id> --key <api-key> [--admin-email jij@mail.nl]'); process.exit(1); }
let style = args.style === 'documents' ? 'documents' : 'tablesdb';

async function api(method, p, body) {
  const res = await fetch(EP + p, { method, headers: { 'X-Appwrite-Project': PROJECT, 'X-Appwrite-Key': KEY, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await res.text(); let j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch (e) { j = { message: txt }; }
  if (!res.ok) { const e = new Error(`${method} ${p} -> ${res.status} ${j.message || ''}`); e.code = res.status; e.type = j.type; throw e; }
  return j;
}
const tolerant = async (label, fn) => { try { const r = await fn(); console.log('  ✓', label); return r; } catch (e) { if (e.code === 409) { console.log('  =', label, '(bestond al)'); return null; } throw e; } };

// ---- paden per API-stijl
const P = {
  db: () => (style === 'tablesdb' ? '/tablesdb' : '/databases'),
  tables: () => (style === 'tablesdb' ? `/tablesdb/${DB}/tables` : `/databases/${DB}/collections`),
  cols: (t) => (style === 'tablesdb' ? `/tablesdb/${DB}/tables/${t}/columns` : `/databases/${DB}/collections/${t}/attributes`),
  idx: (t) => (style === 'tablesdb' ? `/tablesdb/${DB}/tables/${t}/indexes` : `/databases/${DB}/collections/${t}/indexes`),
  rows: (t) => (style === 'tablesdb' ? `/tablesdb/${DB}/tables/${t}/rows` : `/databases/${DB}/collections/${t}/documents`)
};

// ---- schema
const ADMIN = ['create("label:admin")', 'update("label:admin")', 'delete("label:admin")'];
const PUBLIC_READ = ['read("any")'];
const USER_OWNED = ['create("users")', 'read("label:admin")'];      // + document-level rechten per gebruiker (documentSecurity)
const S = (key, size, required = false) => ({ type: 'string', key, size, required });
const I = (key) => ({ type: 'integer', key, required: false });
const F = (key) => ({ type: 'float', key, required: false });
const B = (key) => ({ type: 'boolean', key, required: false });
const SCHEMA = [
  { id: 'crops', name: 'Gewassen', perms: PUBLIC_READ.concat(ADMIN), docSec: false, cols: [S('slug', 64, true), S('group', 32), I('sort'), B('enabled'), S('data', 20000, true)], idx: [['slug_idx', ['slug']]] },
  { id: 'translations', name: 'Vertalingen', perms: PUBLIC_READ.concat(ADMIN), docSec: false, cols: [S('key', 128, true), S('values', 5000, true)], idx: [['key_idx', ['key']]] },
  { id: 'settings', name: 'Instellingen', perms: PUBLIC_READ.concat(ADMIN), docSec: false, cols: [S('key', 64, true), S('value', 10000, true)], idx: [] },
  { id: 'profiles', name: 'Profielen', perms: USER_OWNED, docSec: true, cols: [S('userId', 36, true), S('name', 128), S('email', 255), S('lang', 8), S('region', 128), F('lat'), F('lon'), S('garden', 16), B('onboarded')], idx: [['user_idx', ['userId']]] },
  { id: 'plants', name: 'Planten', perms: USER_OWNED, docSec: true, cols: [S('userId', 36, true), S('name', 64), S('cropId', 64), S('startDate', 10), S('method', 10), S('state', 8000)], idx: [['user_idx', ['userId']]] },
  { id: 'logs', name: 'Logboek', perms: USER_OWNED, docSec: true, cols: [S('userId', 36, true), S('plantId', 36), S('type', 32), S('date', 10), S('note', 1000), S('photoId', 36), S('value', 64)], idx: [['user_idx', ['userId']], ['plant_idx', ['plantId']]] },
  { id: 'seeds', name: 'Zaaddoos', perms: USER_OWNED, docSec: true, cols: [S('userId', 36, true), S('cropId', 64), S('brand', 64), S('variety', 64), I('qty'), S('expiry', 7), S('note', 200)], idx: [['user_idx', ['userId']]] },
  { id: 'doctor_queries', name: 'Plantendokter-vragen', perms: USER_OWNED, docSec: true, cols: [S('userId', 36, true), S('plantId', 36), S('cropId', 64), S('phase', 32), S('question', 500), S('category', 16), S('severity', 8), S('diagnosis', 200), S('result', 8000)], idx: [] },
  { id: 'push_subs', name: 'Push-abonnementen', perms: ['create("users")'], docSec: true, cols: [S('userId', 36, true), S('sub', 4000), S('queue', 20000), F('lat'), F('lon'), S('lang', 8), S('lastWeather', 10)], idx: [] }
];

async function createDatabase() {
  const body = { name: 'Moestuinvriendje' };
  const tryStyle = async () => tolerant(`database "${DB}"`, () => api('POST', P.db(), Object.assign({ databaseId: DB }, body)));
  try { await tryStyle(); }
  catch (e) { if (args.style === undefined || args.style === 'auto') { if (e.code === 404 && style === 'tablesdb') { console.log('  ! TablesDB niet beschikbaar op deze server -> terugval op legacy "databases/collections" API'); style = 'documents'; await tryStyle(); } else throw e; } else throw e; }
  console.log('  API-stijl:', style);
}
async function createTable(t) {
  const body = style === 'tablesdb'
    ? { tableId: t.id, name: t.name, permissions: t.perms, rowSecurity: t.docSec, enabled: true }
    : { collectionId: t.id, name: t.name, permissions: t.perms, documentSecurity: t.docSec, enabled: true };
  await tolerant(`tabel ${t.id}`, () => api('POST', P.tables(), body));
  for (const c of t.cols) {
    const b = { key: c.key, required: c.required, array: false };
    if (c.type === 'string') b.size = c.size;
    await tolerant(`  kolom ${t.id}.${c.key}`, () => api('POST', `${P.cols(t.id)}/${c.type}`, b));
  }
  await waitColumns(t);
  for (const [key, cols] of t.idx) {
    const b = style === 'tablesdb' ? { key, type: 'key', columns: cols } : { key, type: 'key', attributes: cols };
    await tolerant(`  index ${t.id}.${key}`, () => api('POST', P.idx(t.id), b));
  }
}
async function waitColumns(t) {   // kolommen worden asynchroon aangemaakt
  for (let i = 0; i < 60; i++) {
    const r = await api('GET', P.cols(t.id));
    const list = r.columns || r.attributes || [];
    const pending = list.filter((c) => c.status && c.status !== 'available');
    if (!pending.length) return;
    if (pending.some((c) => c.status === 'failed')) throw new Error(`kolom mislukt in ${t.id}: ${pending.map((c) => c.key).join(', ')}`);
    await new Promise((r2) => setTimeout(r2, 1000));
  }
  throw new Error(`timeout bij wachten op kolommen van ${t.id}`);
}
async function createBucket() {
  await tolerant(`bucket "${BUCKET}"`, () => api('POST', '/storage/buckets', { bucketId: BUCKET, name: 'Plantfoto’s', permissions: ['create("users")'], fileSecurity: true, enabled: true, maximumFileSize: 10 * 1024 * 1024, allowedFileExtensions: ['jpg', 'jpeg', 'png', 'webp', 'heic'] }));
}
async function seed() {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const seed = JSON.parse(fs.readFileSync(path.join(dir, 'seed', 'crops.json'), 'utf8'));
  const idKey = style === 'tablesdb' ? 'rowId' : 'documentId';
  let n = 0, skipped = 0;
  for (const c of seed.crops) {
    const data = Object.assign({}, c); delete data.id;
    try { await api('POST', P.rows('crops'), { [idKey]: c.id, data: { slug: c.id, group: c.group, sort: c.sort, enabled: true, data: JSON.stringify(data) } }); n++; }
    catch (e) { if (e.code === 409) skipped++; else throw e; }
  }
  console.log(`  ✓ gewassen: ${n} aangemaakt, ${skipped} bestonden al`);
  await tolerant('instellingen', () => api('POST', P.rows('settings'), { [idKey]: 'app', data: { key: 'app', value: JSON.stringify({ frostDate: '05-15', kasDate: '04-15', languages: [{ code: 'nl', name: 'Nederlands' }, { code: 'en', name: 'English' }] }) } }));
}
async function makeAdmin(email) {
  const r = await api('GET', `/users?queries[0]=${encodeURIComponent(JSON.stringify({ method: 'equal', attribute: 'email', values: [email] }))}`);
  const u = (r.users || [])[0];
  if (!u) { console.log(`  ! gebruiker ${email} niet gevonden: maak eerst een account in de app en draai dit opnieuw (of zet het label "admin" handmatig in de console).`); return; }
  const labels = Array.from(new Set((u.labels || []).concat(['admin'])));
  await api('PUT', `/users/${u.$id}/labels`, { labels });
  console.log(`  ✓ ${email} is nu admin`);
}

(async () => {
  console.log(`Appwrite setup -> ${EP} (project ${PROJECT})`);
  console.log('1/5 database'); await createDatabase();
  console.log('2/5 tabellen, kolommen en rechten'); for (const t of SCHEMA) await createTable(t);
  console.log('3/5 bucket voor foto’s'); await createBucket();
  console.log('4/5 seed-data'); if (args['no-seed']) console.log('  (overgeslagen)'); else await seed();
  console.log('5/5 beheerder'); if (args['admin-email']) await makeAdmin(args['admin-email']); else console.log('  (geen --admin-email opgegeven)');
  console.log(`\nKlaar. Vul in de app (Instellingen > Verbinding) of in js/config.js in:\n  endpoint:   ${EP}\n  projectId:  ${PROJECT}\n  databaseId: ${DB}\n  bucketId:   ${BUCKET}\n  apiStyle:   ${style === 'tablesdb' ? "'tablesdb' (of 'auto')" : "'documents'"}\nVergeet niet in de Appwrite console een Web-platform toe te voegen voor je domein (ook localhost voor testen).`);
})().catch((e) => { console.error('\n✗ Mislukt:', e.message); process.exit(1); });
