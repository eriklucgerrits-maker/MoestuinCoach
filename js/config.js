/* config.js - instellingen. Leeg laten = demo-modus (alles lokaal op dit apparaat).
   Je kunt deze waarden ook in de app invullen: Instellingen > Verbinding (wordt lokaal opgeslagen). */
window.MV = window.MV || {};
MV.CONFIG = {
  appName: 'Moestuinvriendje',
  defaultLang: 'nl',
  appwrite: {
    endpoint: 'https://fra.cloud.appwrite.io/v1',            // bv. https://cloud.appwrite.io/v1  of  https://appwrite.jouwdomein.nl/v1
    projectId: '6b1fec1d0002d9ecbb97',           // Project ID uit de Appwrite console
    databaseId: 'moestuin',  // wordt aangemaakt door appwrite/setup.mjs
    bucketId: 'photos',
    apiStyle: 'auto',        // 'auto' | 'tablesdb' (Appwrite 1.8+) | 'documents' (oudere/legacy API)
    doctorFunctionId: 'plant-doctor'
  },
  ai: {
    // 'auto'   = 'proxy' als Appwrite is gekoppeld, anders 'demo' (offline kennisbank)
    // 'proxy'  = Appwrite Function (aanbevolen: API-sleutel blijft op de server)
    // 'direct' = browser praat zelf met een OpenAI-compatibel endpoint (alleen voor lokaal testen, bv. Ollama)
    // 'demo'   = geen foto-analyse, wel een ingebouwde kennisbank (offline)
    mode: 'auto',
    baseUrl: 'http://localhost:11434/v1',   // Ollama (open source, gratis). OpenAI: https://api.openai.com/v1
    model: 'llama3.2-vision',               // OpenAI: gpt-4o-mini
    apiKey: ''                              // alleen bij 'direct'; zet NOOIT een betaalde sleutel in een publieke site
  },
  push: { vapidPublicKey: '' }              // optioneel, voor echte achtergrond-pushmeldingen (zie README)
};
try {
  const o = JSON.parse(localStorage.getItem('mv.config') || '{}');
  ['appwrite', 'ai', 'push'].forEach((k) => { if (o[k]) Object.assign(MV.CONFIG[k], o[k]); });
} catch (e) { /* ignore */ }
