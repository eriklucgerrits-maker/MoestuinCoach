/* Nabootsing van de hoofd-app voor de 2.9-tests (publieke contracten: MV.util, MV.i18n, MV.ui, MV.store, MV.prefs, MV.cropIcon, MV.sources, MV.onRender, data-act/data-input/data-change). */
(function(){
var Q=new URLSearchParams(location.search); window.__toasts=[]; window.__downloads=[]; window.MV={};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var pad=function(n){return String(n).padStart(2,'0')};
MV.util={esc:esc,today:function(){return window.__today||(function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())})(new Date())},download:function(n,b,t){window.__downloads.push({name:n,blob:b,type:t});}};
var DEF={nl:{},en:{},de:{},fr:{},es:{}};
MV.i18n={lang:localStorage.getItem('mv.lang')||'nl',DEF:DEF,extend:function(a,b){Object.assign(DEF.nl,a);Object.assign(DEF.en,b)},addRows:function(r){r.forEach(function(x){DEF.de[x[0]]=x[1];DEF.fr[x[0]]=x[2];DEF.es[x[0]]=x[3]})},
 t:function(k,p){var s=DEF[MV.i18n.lang][k];if(s==null)s=DEF.en[k];if(s==null)s=DEF.nl[k];if(s==null){(window.__missing=window.__missing||new Set()).add(k);s=k}return p?s.replace(/\{(\w+)\}/g,function(m,x){return p[x]!=null?p[x]:m}):s}};
MV.i18n.extend({'common.close':'Sluiten','src.overview':'Bronnen & betrouwbaarheid'},{'common.close':'Close','src.overview':'Sources & reliability'});MV.i18n.addRows([['common.close','Schließen','Fermer','Cerrar'],['src.overview','Quellen & Zuverlässigkeit','Sources et fiabilité','Fuentes y fiabilidad']]);
MV.icon=function(n,s){return '<svg class="ic" data-i="'+n+'" width="'+(s||20)+'" height="'+(s||20)+'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor"/></svg>'};
MV.ui={toast:function(m){window.__toasts.push(m)},modal:function(o){MV.ui.closeModal();var el=document.createElement('div');el.className='sheet-wrap';el.id='modal';el.innerHTML='<div class="sheet-bg" data-act="closeModal"></div><div class="sheet '+(o.cls||'')+'" role="dialog"><div class="sheet-head"><h2>'+esc(o.title)+'</h2></div><div class="sheet-body">'+(o.body||'')+'</div>'+(o.foot?'<div class="sheet-foot">'+o.foot+'</div>':'')+'</div>';document.body.appendChild(el);window.__modals=(window.__modals||0)+1;return el},closeModal:function(){var m=document.getElementById('modal');if(m)m.remove()}};
/* gewassen met echte maandgegevens zoals in de kennisbank van de app */
var C=function(id,sp,nl,en,o){return Object.assign({id:id,species:sp,name:{nl:nl,en:en},enabled:true,sort:1,emoji:'🌱',sow_indoor:[],sow_outdoor:[],transplant:[],harvest:[],harvest_days:90,germ_days:7},o||{})};
var CROPS=[C('tomaat-rond','tomaat','Tomaat – Rond','Tomato – Round',{sort:1,sow_indoor:[3,4],transplant:[5,6],harvest:[7,8,9,10],harvest_days:85,emoji:'🍅'}),
 C('courgette-groen','courgette','Courgette – Groen','Courgette – Green',{sort:2,sow_indoor:[4],sow_outdoor:[5],transplant:[5,6],harvest:[7,8,9,10],harvest_days:55}),
 C('sla-boter','sla','Sla – Boter','Lettuce – Butterhead',{sort:3,sow_indoor:[2,3],sow_outdoor:[3,4,5,6,7,8],transplant:[3,4,5,6],harvest:[5,6,7,8,9,10],harvest_days:55}),
 C('radijs','radijs','Radijs','Radish',{sort:4,sow_outdoor:[3,4,5,6,7,8,9],harvest:[4,5,6,7,8,9,10],harvest_days:28}),
 C('wortel','wortel','Wortel','Carrot',{sort:5,sow_outdoor:[3,4,5,6,7],harvest:[6,7,8,9,10],harvest_days:90}),
 C('knoflook','knoflook','Knoflook','Garlic',{sort:6,sow_outdoor:[10,11,2],harvest:[6,7],harvest_days:210}),
 C('paprika-rood','paprika','Paprika – Rood','Pepper – Red',{sort:7,sow_indoor:[2,3],transplant:[5,6],harvest:[7,8,9,10],harvest_days:130}),
 C('boerenkool','boerenkool','Boerenkool','Kale',{sort:8,sow_indoor:[4,5],sow_outdoor:[5,6],transplant:[6,7],harvest:[10,11,12,1,2],harvest_days:110}),
 C('framboos','framboos','Framboos','Raspberry',{sort:9,transplant:[11,12,1,2,3],harvest:[6,7,8,9,10],harvest_days:540,perennial:true}),
 C('blauwe-bes','blauwe-bes','Blauwe bes','Blueberry',{sort:10,transplant:[10,11,12,1,2],harvest:[7,8,9],harvest_days:540}),
 C('okra','okra','Okra','Okra',{sort:11,sow_indoor:[3,4],transplant:[6],harvest:[8,9],harvest_days:100,tender:true}),
 C('leeg','leeg','Eigen gewas','Own crop',{sort:12,harvest_days:60}),
 C('eigen-all','eigen','Hele jaar','All year',{sort:13,sow_outdoor:[1,2,3,4,5,6,7,8,9,10,11,12],harvest_days:30}),
 C('april-tender','tender','Alleen april','April only',{sort:14,sow_outdoor:[4],tender:true,harvest_days:50}),
 C('uit','sla','Uitgeschakeld','Disabled',{sort:15,enabled:false,sow_outdoor:[3]})];
var S=MV.store={user:{$id:'u1',name:'Erik'},crops:[],plants:Q.get('plants')==='many'?[{$id:'a',cropId:'sla-boter',startDate:'2027-03-10'},{$id:'b',cropId:'radijs',startDate:'2027-03-01'},{$id:'c',cropId:'wortel',startDate:'2027-03-02'}]:[],settings:{frostDate:Q.get('frost')||'05-15'},
 crop:function(id){return S.crops.find(function(c){return c.id===id})},async loadPublic(){S.crops=CROPS.map(function(c){return JSON.parse(JSON.stringify(c))})}};
S.crops=CROPS.map(function(c){return JSON.parse(JSON.stringify(c))});
MV.helpers={cname:function(c){return (c.name&&(c.name[MV.i18n.lang]||c.name.en||c.name.nl))||c.id}};
MV.cropIcon=function(c,s){return '<span class="cico" style="--cs:'+(s||24)+'px">'+esc((c&&c.emoji)||'')+'</span>'};
/* MV.prefs zoals profile.js: synchroon bijwerken, daarna 'server' (localStorage) */
MV.prefs={data:{},_for:null,ready:function(){return this._for==='u1'},get:function(k,d){var v=this.data[k];return v===undefined||v===''||v===null?d:v},save:async function(p){Object.assign(this.data,p);localStorage.setItem('mv.prefs.u1',JSON.stringify(this.data));window.__prefSaves=(window.__prefSaves||0)+1}};
try{MV.prefs.data=JSON.parse(localStorage.getItem('mv.prefs.u1')||'{}')}catch(e){MV.prefs.data={}}
MV.prefs._for=Q.get('noprefs')==='1'?null:'u1';
/* MV.sources: alleen wat de planner gebruikt (vorstgevoeligheid) */
MV.sources={keyOf:function(id){return id.split('-')[0]==='sla'?'sla':id.split('-')[0]==='tomaat'?'tomaat':id.split('-')[0]==='boerenkool'?'boerenkool':null},data:{tomaat:{vorst:[['rhs_tom',{tender:1}]]},sla:{vorst:[['x',{tender:0}]]},boerenkool:{vorst:[['x',{tender:0}]]}},open:function(id,t){window.__srcOpen=[id,t]}};
if(Q.get('nosources')==='1')delete MV.sources;
MV.act={};MV.form={};MV.inp={};MV.chg={};MV.act.closeModal=function(){MV.ui.closeModal()};
var hooks=[];MV.onRender=function(fn){hooks.push(fn)};MV.afterRender=function(){hooks.forEach(function(h){try{h()}catch(e){console.error('hook',e)}})};
MV.views={
 home:function(){return '<div class="page"><header class="page-head"><h1 class="large-title">Home</h1></header><section class="card wx">weer</section><section class="sec" id="slim"><div class="sec-head"><h2>Slim zaaiadvies</h2></div><div class="group"><div class="row">advies</div></div></section></div>'},
 start:function(){return '<div class="page"><div class="title-row"><h1 class="large-title">Nieuwe plant</h1></div><section class="card"><select name="crop" id="startsel">'+S.crops.filter(function(c){return c.enabled!==false}).map(function(c){return '<option value="'+c.id+'">'+esc(MV.helpers.cname(c))+'</option>'}).join('')+'</select><div id="startinfo"></div></section></div>'},
 crop:function(id){var c=S.crop(id)||S.crops[0];return '<div class="page crop-page"><section class="card hero"><div class="hero-main"><h1 class="large-title">'+esc(MV.helpers.cname(c))+'</h1></div></section></div>'},
 settings:function(){return '<div class="page"><h1 class="large-title">Profiel</h1><section class="sec" data-ext="ver"><div class="sec-head"><h2>Versie</h2></div><div class="card">v</div></section><section class="sec" data-ext="srcbtn"><div class="group"><button class="row link-row">Bronnen</button></div></section><section class="sec" data-ext="ctbtn"><div class="group"><button class="row link-row">Melden</button></div></section></div>'},
 plant:function(id){var pl=S.plants.find(function(x){return x.$id===id});var vr=Q.get('varrow')==='1'?'<div class="var-row" data-ext="varrow">Ras</div>':'';return '<div class="page plant-page"><section class="card"><div class="ph-title"><h1 class="large-title">'+esc(pl?pl.name||pl.$id:'Plant')+'</h1></div>'+vr+'</section></div>'}
};
MV.render=function(){var h=location.hash.replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean);var name=h[0]||'home';document.body.dataset.route=name;window.__renders=(window.__renders||0)+1;document.getElementById('app').innerHTML='<main id="view" class="main">'+((MV.views[name]||MV.views.home)(h[1]))+'</main>';MV.afterRender()};
window.addEventListener('hashchange',function(){window.__hash=location.hash;MV.render()});
document.addEventListener('click',function(e){var el=e.target.closest('[data-act]');if(!el)return;var f=MV.act[el.dataset.act];if(f){if(el.tagName==='BUTTON'||el.tagName==='A')e.preventDefault();f(el,e)}});
document.addEventListener('change',function(e){var el=e.target.closest('[data-change]');if(el&&MV.chg[el.dataset.change])MV.chg[el.dataset.change](el,e)});
document.addEventListener('input',function(e){var el=e.target.closest('[data-input]');if(el&&MV.inp[el.dataset.input])MV.inp[el.dataset.input](el,e)});
})();
