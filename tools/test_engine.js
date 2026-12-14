// Test van de tijdlijn-engine (Node, zonder browser)
const vm=require('vm'),fs=require('fs');
const ctx={console,localStorage:{getItem(){return null}},document:{}}; ctx.window=ctx; vm.createContext(ctx);
['js/util.js','js/seed.js','js/engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f}));
const {engine:E,util:U,SEED}=ctx.MV; let fail=0;
const ok=(c,m)=>{ if(!c){fail++;console.log('FAIL',m)} else console.log('ok  ',m)};
const crop=id=>SEED.crops.find(c=>c.id===id);
const S={frostDate:'05-15',kasDate:'04-15'};
const mk=(cid,start,method,state)=>({ $id:'p1',cropId:cid,startDate:start,method,state:Object.assign({done:{},rec:{}},state||{})});

// 1. Tomaat zaaien 15 maart: transplant 56d = 10 mei -> moet na IJsheiligen (16 mei)
let p=mk('tomaat-rond','2026-03-15','indoor',{done:{sow:'2026-03-15'}});
let r=E.compute(p,crop('tomaat-rond'),{today:'2026-03-20',settings:S,garden:'bak'});
const tr=r.steps.find(s=>s.key==='transplant'); ok(tr.due==='2026-05-16'&&tr.waiting,'tomaat transplant geblokkeerd tot 16 mei ('+tr.due+')');
const hd=r.steps.find(s=>s.key==='harden'); ok(hd.due==='2026-05-06','afharden 10d voor uitplanten ('+hd.due+')');
// kas: eerder
r=E.compute(p,crop('tomaat-rond'),{today:'2026-03-20',settings:S,garden:'kas'}); ok(r.steps.find(s=>s.key==='transplant').due==='2026-05-10','kas: geen vorstblokkade ('+r.steps.find(s=>s.key==='transplant').due+')');
// 2. dynamisch: verspenen 8 dagen later bevestigd -> latere stappen schuiven op
const base=E.compute(mk('courgette-groen','2026-04-20','indoor',{done:{sow:'2026-04-20'}}),crop('courgette-groen'),{today:'2026-04-21',settings:S,garden:'bak'});
const late=E.compute(mk('courgette-groen','2026-04-20','indoor',{done:{sow:'2026-04-20',germinate:'2026-04-30'}}),crop('courgette-groen'),{today:'2026-05-01',settings:S,garden:'bak'});
const h=(x)=>x.steps.find(s=>s.key==='harvest').due; ok(U.diffDays(h(late),h(base))>0,'oogst schuift mee bij late bevestiging ('+h(base)+' -> '+h(late)+')');
// 3. te laat melding + mood
p=mk('tomaat-rond','2026-03-15','indoor',{done:{sow:'2026-03-15'}});
r=E.compute(p,crop('tomaat-rond'),{today:'2026-03-30',settings:S,garden:'bak'}); ok(r.mood==='attention','mood attention bij te late kiem-check ('+r.mood+')');
p=mk('radijs','2026-04-01','direct',{done:{sow:'2026-04-01',germinate:'2026-04-06',thin:'2026-04-20'},rec:{water:'2026-04-20'}});
r=E.compute(p,crop('radijs'),{today:'2026-04-24',settings:S,garden:'bak'}); ok(r.mood==='thirsty','mood thirsty bij te laat water ('+r.mood+')');
r=E.compute(Object.assign(p,{state:Object.assign(p.state,{rec:{water:'2026-04-23'}})}),crop('radijs'),{today:'2026-04-24',settings:S,garden:'bak'}); ok(r.mood==='happy','mood happy na water ('+r.mood+')');
// 4. direct stappen
const ds=E.nominalSteps(crop('radijs'),'direct').map(s=>s.key).join(','); ok(ds==='sow,germinate,thin,harvest','direct stappen: '+ds);
const is=E.nominalSteps(crop('tomaat-rond'),'indoor').map(s=>s.key).join(','); ok(is==='sow,germinate,prick,harden,transplant,support,harvest','indoor stappen: '+is);
// 5. voortgang
r=E.compute(mk('wortel','2026-04-01','direct',{done:{sow:'2026-04-01'}}),crop('wortel'),{today:'2026-05-15',settings:S,garden:'bak'}); ok(r.progress>0.4&&r.progress<0.7,'voortgang ~ halverwege ('+r.progress.toFixed(2)+')');
// 6. buren
const crops=SEED.crops; const plants=[{cropId:'tomaat-rond',state:{}},{cropId:'wortel',state:{}}];
let n=E.neighbors(crop('knolvenkel'),plants,id=>crops.find(c=>c.id===id)); ok(n.bad.some(b=>b.crop.id==='tomaat-rond'),'venkel naast tomaat = slechte buur');
n=E.neighbors(crop('basilicum'),plants,id=>crops.find(c=>c.id===id)); ok(n.good.some(g=>g.crop.id==='tomaat-rond'),'basilicum naast tomaat = goede buur');
// 7. maandkalender
const mc=E.monthCrops(crops,5); ok(mc.sow_outdoor.length>5&&mc.transplant.length>5,'meimaand heeft zaai+uitplant ('+mc.sow_outdoor.length+'/'+mc.transplant.length+')');
// 8. waarschuwingen
const w=E.startWarnings(crop('komkommer'),'direct','2026-04-20','bak',S); ok(w.some(x=>x.key==='warn.frostDirect'),'frostwaarschuwing directe zaai komkommer in april');
// 9. alle gewassen produceren geldige planning
let bad=0; for(const c of crops){ for(const m of E.methodsFor(c)){ const x=E.compute(mk(c.id,'2026-04-10',m,{done:{sow:'2026-04-10'}}),c,{today:'2026-04-12',settings:S,garden:'bak'}); const hv=x.steps.find(s=>s.key==='harvest'); if(!(hv.due>'2026-04-10')||isNaN(new Date(hv.due))) {bad++;console.log('bad',c.id,m,hv.due)} } } ok(bad===0,'alle 50 gewassen geven geldige planning');
console.log(fail?('\n'+fail+' mislukt'):'\nALLES OK'); process.exit(fail?1:0);
