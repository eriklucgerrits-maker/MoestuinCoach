// Controleert dat de teksten van 2.3 in NL én EN bestaan, dat de placeholders gelijk zijn en dat tweaks.js alleen bestaande sleutels gebruikt.
const fs=require('fs'); let NL={},EN={}; global.window=global; global.MV={i18n:{extend(a,b){NL=a;EN=b}}}; eval(fs.readFileSync('js/i18n5.js','utf8'));
const bad=[]; for(const k of Object.keys(NL)) if(!(k in EN)) bad.push('EN mist '+k); for(const k of Object.keys(EN)) if(!(k in NL)) bad.push('NL mist '+k);
for(const k of Object.keys(NL)){ const a=(NL[k].match(/\{\w+\}/g)||[]).sort().join(),b=(EN[k]||'').match(/\{\w+\}/g)||[]; if(a!==b.sort().join()) bad.push('PLACEHOLDER '+k); }
const src=fs.readFileSync('js/tweaks.js','utf8'); for(const m of src.matchAll(/(?<![A-Za-z.])t\('([a-z.A-Z0-9_]+)'\s*[,)]/g)) { const k=m[1]; if(!(k in NL)&&k!=='auth.logout') bad.push('tweaks gebruikt onbekende sleutel '+k); }
for(const i of [1,2,3]) if(!NL['lab.story.scan.s'+i]) bad.push('mist lab.story.scan.s'+i);
bad.forEach(x=>console.log('PROBLEEM',x)); console.log(bad.length?bad.length+' problemen':`i18n 2.3 OK (${Object.keys(NL).length} sleutels NL/EN gelijk)`); process.exit(bad.length?1:0);
