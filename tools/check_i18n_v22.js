// Controleert dat alle teksten van de 2.2-bestanden in NL én EN bestaan en dat placeholders gelijk zijn.
const fs=require('fs'); let NL={},EN={};
global.MV={i18n:{extend(a,b){NL=a;EN=b}}}; global.window=global; eval(fs.readFileSync('js/i18n4.js','utf8'));
const EXTERN=/^(common|toast|phase)\./; const used=new Set();
for(const f of ['profile','share','tour','polish']){ const s=fs.readFileSync(`js/${f}.js`,'utf8'); for(const m of s.matchAll(/\bt\(\s*'([a-z]+(?:\.[A-Za-z]+)+)'/g)) used.add(m[1]); }
for(let i=1;i<=9;i++){used.add(`tour.s${i}.t`);used.add(`tour.s${i}.p`);} ['green','terra','blue','purple','pink','gold'].forEach(a=>used.add('acc.'+a));
let bad=[]; for(const k of used){ if(EXTERN.test(k)) continue; if(!NL[k]) bad.push('NL mist '+k); if(!EN[k]) bad.push('EN mist '+k); }
for(const k of Object.keys(NL)) if(!EN[k]) bad.push('EN mist '+k); for(const k of Object.keys(EN)) if(!NL[k]) bad.push('NL mist '+k);
for(const k of Object.keys(NL)){ if(!EN[k]) continue; const a=(NL[k].match(/\{\w+\}/g)||[]).sort().join(),b=(EN[k].match(/\{\w+\}/g)||[]).sort().join(); if(a!==b) bad.push('PLACEHOLDER '+k); }
const unused=Object.keys(NL).filter(k=>!used.has(k)&&!/^(sh\.card|sh\.text)/.test(k)); 
bad.forEach(x=>console.log('PROBLEEM',x)); console.log(bad.length?bad.length+' problemen':`i18n 2.2 OK (${used.size} sleutels gebruikt, ${Object.keys(NL).length} in woordenboek)`); if(unused.length) console.log('ongebruikt:',unused.join(', ')); process.exit(bad.length?1:0);
