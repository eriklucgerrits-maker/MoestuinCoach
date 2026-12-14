// Controleert dat alle gebruikte i18n-sleutels bestaan in NL en EN.
const vm=require('vm'),fs=require('fs'),path=require('path');
const ctx={console,localStorage:{getItem(){return null},setItem(){}},navigator:{language:'nl'}}; ctx.window=ctx; vm.createContext(ctx);
['js/util.js','js/config.js','js/i18n.js'].forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx));
const {DEF}=ctx.MV.i18n; const prefixes=new Set(Object.keys(DEF.nl).map(k=>k.split('.')[0]));
const used=new Set();
for(const f of fs.readdirSync('js').filter(f=>f.endsWith('.js')&&f!=='seed.js'&&f!=='i18n.js')){
  const s=fs.readFileSync('js/'+f,'utf8');
  for(const m of s.matchAll(/['"`]([a-z]+(?:\.[a-zA-Z_]+)+)['"`]/g)){ if(prefixes.has(m[1].split('.')[0])) used.add(m[1]); }
}
// dynamische sets
const steps=['sow','germinate','prick','harden','transplant','thin','support','harvest','water','feed','prune'];
const dyn={task:steps,rescue:steps,hint:steps,phase:['germination','pricking','hardening','transplant','care','harvest','done'],mood:['happy','thirsty','attention'],cal:['sow_indoor','sow_outdoor','transplant','harvest'],
 group:['vruchtgewas','bladgewas','wortelgewas','peulvrucht','koolgewas','bolgewas','fruit','kruid'],sun:['full','partial'],soil:['rich','light','lime','standard'],hardy:['tender','semi','hardy'],light:['any','light','dark'],
 garden:['grond','bak','kas','balkon'],method:['indoor','direct'],sev:['low','medium','high'],cat:['nutrient','pest','disease','water','light','temperature','other','healthy'],notif:['granted','denied','default','unsupported'],
 'settings.mode':['local','appwrite'],'admin.tab':['crops','translations','users','stats','settings'],'doctor.sym':['yellow','spots','holes','aphids','wilt','white'],greet:['night','morning','afternoon','evening'],
 alert:['frost','groundfrost','heat','warm','wind','ijsheiligen']};
for(const [p,arr] of Object.entries(dyn)) arr.forEach(a=>used.add(p+'.'+a));
['frost','groundfrost','heat','warm','wind','ijsheiligen'].forEach(a=>used.add('alert.'+a+'.title')); ['indoor','direct'].forEach(m=>used.add('method.'+m+'.sub')); ['grond','bak','kas','balkon'].forEach(g=>used.add('garden.'+g+'.sub'));
let miss=0;
for(const k of [...used].sort()){ for(const l of ['nl','en']){ if(!DEF[l][k]){ // probeer: prefix-only strings (zoals 'task.') en niet-sleutels
   if(/\.$/.test(k)) continue; console.log('MISSING',l,k); miss++; } } }
// NL/EN pariteit
for(const k of Object.keys(DEF.nl)) if(!DEF.en[k]) {console.log('EN mist',k);miss++}
for(const k of Object.keys(DEF.en)) if(!DEF.nl[k]) {console.log('NL mist',k);miss++}
// placeholders gelijk?
for(const k of Object.keys(DEF.nl)){ if(!DEF.en[k]) continue; const a=(DEF.nl[k].match(/\{\w+\}/g)||[]).sort().join(),b=(DEF.en[k].match(/\{\w+\}/g)||[]).sort().join(); if(a!==b){console.log('PLACEHOLDER verschil',k,a,b);miss++} }
console.log(miss?miss+' problemen':'i18n OK ('+used.size+' sleutels gebruikt, '+Object.keys(DEF.nl).length+' in woordenboek)');process.exit(miss?1:0)
