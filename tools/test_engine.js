// Test van de planning-engine (Node, zonder browser)
const vm=require('vm'),fs=require('fs');
const store={}; const ctx={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}},document:{}}; ctx.window=ctx; vm.createContext(ctx);
['js/util.js','js/seed.js','js/i18n.js','js/engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f}));
const {engine:E,util:U,SEED}=ctx.MV; let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m)} else console.log('ok  ',m)};
const crop=id=>SEED.crops.find(c=>c.id===id); const S={frostDate:'05-15',kasDate:'04-15'};
const mk=(cid,start,method,state)=>({ $id:'p1',cropId:cid,startDate:start,method,state:Object.assign({done:{},rec:{}},state||{})});
let p=mk('tomaat-rond','2026-03-15','indoor',{done:{sow:'2026-03-15'}});
let r=E.compute(p,crop('tomaat-rond'),{today:'2026-03-20',settings:S,garden:'bak'});
const tr=r.steps.find(s=>s.key==='transplant'); ok(tr.due==='2026-05-16'&&tr.waiting,'tomaat transplant geblokkeerd tot 16 mei ('+tr.due+')');
ok(r.steps.find(s=>s.key==='harden').due==='2026-05-06','afharden 10d voor uitplanten');
r=E.compute(p,crop('tomaat-rond'),{today:'2026-03-20',settings:S,garden:'kas'}); ok(r.steps.find(s=>s.key==='transplant').due==='2026-05-10','kas: geen vorstblokkade');
const base=E.compute(mk('courgette-groen','2026-04-20','indoor',{done:{sow:'2026-04-20'}}),crop('courgette-groen'),{today:'2026-04-21',settings:S,garden:'bak'});
const late=E.compute(mk('courgette-groen','2026-04-20','indoor',{done:{sow:'2026-04-20',germinate:'2026-04-30'}}),crop('courgette-groen'),{today:'2026-05-01',settings:S,garden:'bak'});
const h=(x)=>x.steps.find(s=>s.key==='harvest').due; ok(U.diffDays(h(late),h(base))>0,'oogst schuift mee bij late bevestiging');
p=mk('tomaat-rond','2026-03-15','indoor',{done:{sow:'2026-03-15'}}); r=E.compute(p,crop('tomaat-rond'),{today:'2026-03-30',settings:S,garden:'bak'}); ok(r.mood==='attention','mood attention bij te late kiem-check');
p=mk('radijs','2026-04-01','direct',{done:{sow:'2026-04-01',germinate:'2026-04-06',thin:'2026-04-20'},rec:{water:'2026-04-20'}}); r=E.compute(p,crop('radijs'),{today:'2026-04-24',settings:S,garden:'bak'}); ok(r.mood==='thirsty','mood thirsty bij te laat water');
r=E.compute(Object.assign(p,{state:Object.assign(p.state,{rec:{water:'2026-04-23'}})}),crop('radijs'),{today:'2026-04-24',settings:S,garden:'bak'}); ok(r.mood==='happy','mood happy na water');
ok(E.nominalSteps(crop('radijs'),'direct').map(s=>s.key).join(',')==='sow,germinate,thin,harvest','direct stappen');
ok(E.nominalSteps(crop('tomaat-rond'),'indoor').map(s=>s.key).join(',')==='sow,germinate,prick,harden,transplant,support,harvest','indoor stappen');
const crops=SEED.crops; const plants=[{cropId:'tomaat-rond',state:{}},{cropId:'wortel',state:{}}];
let n=E.neighbors(crop('knolvenkel'),plants,id=>crops.find(c=>c.id===id)); ok(n.bad.some(b=>b.crop.id==='tomaat-rond'),'venkel naast tomaat = slechte buur');
n=E.neighbors(crop('basilicum'),plants,id=>crops.find(c=>c.id===id)); ok(n.good.some(g=>g.crop.id==='tomaat-rond'),'basilicum naast tomaat = goede buur');
const mc=E.monthCrops(crops,5); ok(mc.sow_outdoor.length>5&&mc.transplant.length>5,'meimaand heeft zaai+uitplant');
ok(E.startWarnings(crop('komkommer'),'direct','2026-04-20','bak',S).some(x=>x.key==='warn.frostDirect'),'frostwaarschuwing directe zaai komkommer in april');
let bad=0; for(const c of crops){ for(const m of E.methodsFor(c)){ const x=E.compute(mk(c.id,'2026-04-10',m,{done:{sow:'2026-04-10'}}),c,{today:'2026-04-12',settings:S,garden:'bak'}); const hv=x.steps.find(s=>s.key==='harvest'); const sg=E.segments(mk(c.id,'2026-04-10',m,{done:{sow:'2026-04-10'}}),c,x); if(!(hv.due>'2026-04-10')||isNaN(new Date(hv.due))||!sg.length||sg.some(s=>!(s.end>s.start))) {bad++;console.log('bad',c.id,m,hv.due,JSON.stringify(sg))} } } ok(bad===0,'alle 50 gewassen: geldige planning + fasesegmenten');
// segmenten: opeenvolgend en eindigend met oogst
const px=mk('tomaat-rond','2026-03-15','indoor',{done:{sow:'2026-03-15'}}); const sg=E.segments(px,crop('tomaat-rond'),E.compute(px,crop('tomaat-rond'),{today:'2026-03-20',settings:S,garden:'bak'})); ok(sg.map(s=>s.phase).join(',')==='germination,pricking,hardening,care,harvest','segmenten indoor: '+sg.map(s=>s.phase).join(','));
for(let i=1;i<sg.length;i++) if(sg[i].start!==sg[i-1].end) {fail++;console.log('FAIL segmenten niet aansluitend')}
// suggesties: basilicum naast tomaat; geen venkel naast tomaat
const sug=E.suggestions(crops,[{name:'Tommie',cropId:'tomaat-rond',state:{}}],5,id=>crops.find(c=>c.id===id),50); ok(sug.length>0&&!sug.some(s=>s.crop.id==='knolvenkel'),'suggesties: slechte buur (venkel) uitgesloten');
ok(sug.find(s=>s.crop.id==='basilicum')&&sug.find(s=>s.crop.id==='basilicum').why.some(w=>w.kind==='good'),'suggesties: basilicum = goede buur van tomaat');
// testdatum
store['mv.simOffset']='10'; ok(U.diffDays(U.today(),U.realToday())===10,'testdatum +10 dagen'); delete store['mv.simOffset']; ok(U.today()===U.realToday(),'testdatum reset');
console.log(fail?('\n'+fail+' mislukt'):'\nALLES OK'); process.exit(fail?1:0);
