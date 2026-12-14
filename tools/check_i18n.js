// Controleert dat alle gebruikte i18n-sleutels bestaan in NL en EN (en dat NL/EN gelijk lopen, ook placeholders).
const vm=require('vm'),fs=require('fs');
const ctx={console,localStorage:{getItem(){return null},setItem(){}},navigator:{language:'nl'}}; ctx.window=ctx; vm.createContext(ctx);
['js/util.js','js/config.js','js/i18n.js'].concat(fs.existsSync('js/i18n2.js')?['js/i18n2.js']:[]).forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx));
const {DEF}=ctx.MV.i18n; const prefixes=new Set(Object.keys(DEF.nl).map(k=>k.split('.')[0]).concat(['ins','lab','crop','catalog','sug','tab','set','wx','unit']));
const used=new Set();
for(const f of fs.readdirSync('js').filter(f=>f.endsWith('.js')&&!['seed.js','i18n.js','i18n2.js','icons.js'].includes(f))){
  const s=fs.readFileSync('js/'+f,'utf8');
  for(const m of s.matchAll(/['"`]([a-z]+(?:\.[a-zA-Z_]+)+)['"`]/g)){ if(prefixes.has(m[1].split('.')[0])) used.add(m[1]); }
}
const steps=['sow','germinate','prick','harden','transplant','thin','support','harvest','water','feed','prune'];
const dyn={task:steps,rescue:steps,hint:steps,step:['sow','germinate','prick','harden','transplant','thin','support','harvest'],phase:['germination','pricking','hardening','transplant','care','harvest','done'],mood:['happy','thirsty','attention'],cal:['sow_indoor','sow_outdoor','transplant','harvest'],
 group:['vruchtgewas','bladgewas','wortelgewas','peulvrucht','koolgewas','bolgewas','fruit','kruid'],sun:['full','partial'],soil:['rich','light','lime','standard'],hardy:['tender','semi','hardy'],'hardy.s':['tender','semi','hardy'],light:['any','light','dark'],
 garden:['grond','bak','kas','balkon'],method:['indoor','direct'],sev:['low','medium','high'],cat:['nutrient','pest','disease','water','light','temperature','other','healthy'],notif:['granted','denied','default','unsupported'],
 'settings.mode':['local','appwrite'],'admin.tab':['crops','translations','users','stats','settings'],'doctor.sym':['yellow','spots','holes','aphids','wilt','white'],'doctor.kind':['pest','disease','cultural'],kind:['pest','disease','cultural'],greet:['night','morning','afternoon','evening'],
 alert:['frost','groundfrost','heat','warm','wind','ijsheiligen'],theme:['auto','light','dark','evening'],feeder:['light','medium','heavy'],'crop.diff':['1','2','3']};
for(const [p,arr] of Object.entries(dyn)) arr.forEach(a=>used.add(p+'.'+a));
['auto','light','dark','evening'].forEach(a=>used.add('theme.'+a+'.sub'));
['frost','groundfrost','heat','warm','wind','ijsheiligen'].forEach(a=>used.add('alert.'+a+'.title')); ['indoor','direct'].forEach(m=>used.add('method.'+m+'.sub')); ['grond','bak','kas','balkon'].forEach(g=>used.add('garden.'+g+'.sub'));
let miss=[];
for(const k of [...used].sort()){ if(/\.$/.test(k)) continue; for(const l of ['nl','en']) if(!DEF[l][k]) miss.push(l+' '+k); }
for(const k of Object.keys(DEF.nl)) if(!DEF.en[k]) miss.push('EN mist '+k);
for(const k of Object.keys(DEF.en)) if(!DEF.nl[k]) miss.push('NL mist '+k);
for(const k of Object.keys(DEF.nl)){ if(!DEF.en[k]) continue; const a=(DEF.nl[k].match(/\{\w+\}/g)||[]).sort().join(),b=(DEF.en[k].match(/\{\w+\}/g)||[]).sort().join(); if(a!==b) miss.push('PLACEHOLDER '+k+' '+a+' | '+b); }
if(process.argv[2]==='list'){ console.log([...new Set(miss.filter(m=>m.startsWith('nl ')).map(m=>m.slice(3)))].join('\n')); process.exit(0); }
miss.forEach(m=>console.log('MISSING',m)); console.log(miss.length?miss.length+' problemen':'i18n OK ('+used.size+' sleutels gebruikt, '+Object.keys(DEF.nl).length+' in woordenboek)'); process.exit(miss.length?1:0);
