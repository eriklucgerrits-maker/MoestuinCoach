/* Testomgeving 2.9.3: nagebootste app (MV.util/i18n/store/ui/onRender/act) met Home, Mijn tuin en Beheer zoals op de screenshots van de gebruiker; een nagebootste contrib-kaart ('Verzoeken van gebruikers' boven de titel). */
(function(){
var Q=new URLSearchParams(location.search); window.__toasts=[]; window.__called=[]; window.__saves=[]; window.MV={};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
MV.util={esc:esc};
var DEF={nl:{},en:{},de:{},fr:{},es:{}};
MV.i18n={lang:localStorage.getItem('mv.lang')||'nl',DEF:DEF,extend:function(a,b){Object.assign(DEF.nl,a);Object.assign(DEF.en,b)},addRows:function(r){r.forEach(function(x){DEF.de[x[0]]=x[1];DEF.fr[x[0]]=x[2];DEF.es[x[0]]=x[3]})},
 t:function(k,p){var s=DEF[MV.i18n.lang][k];if(s==null)s=DEF.en[k];if(s==null)s=DEF.nl[k];if(s==null){(window.__missing=window.__missing||new Set()).add(k);s=k}return p?s.replace(/\{(\w+)\}/g,function(m,x){return p[x]!=null?p[x]:m}):s}};
MV.icon=function(n,s){return '<svg class="ic" data-i="'+n+'" width="'+(s||20)+'" height="'+(s||20)+'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor"/></svg>'};
MV.ui={toast:function(m){window.__toasts.push(m)}};MV.VERSION={v:'2.9.3'};
MV.act={};MV.chg={};
/* ---------------- gewassen (zoals in de database) ---------------- */
var T=function(nl,en){return {nl:nl,en:en}};
var mk=function(id,nl,en,o){return Object.assign({id:id,species:id.split('-')[0],name:T(nl,en),enabled:true,sow_indoor:[3,4],sow_outdoor:[5],transplant:[5],harvest:[7,8,9],germ_days:7,harvest_days:80,problems:['slakken'],spacing:[30,30],
  intro:T('Intro '+nl,'Intro '+en),tip:T('Tip '+nl,'Tip '+en),harvest_tip:T('Oogsttip '+nl,'Harvest tip '+en),use:T('Gebruik '+nl,'Use '+en)},o||{})};
var BASE=[
 mk('tomaat-rond','Tomaat – Rond','Tomato – Round',{tip:T('','Tip EN al aanwezig')}),
 mk('sla-boter','Sla – Boter','Lettuce – Butterhead',{tip:undefined}),
 mk('radijs','Radijs','Radish',{harvest_tip:undefined}),
 mk('wortel','Wortel','Carrot',{}),
 mk('andijvie','Andijvie','Endive',{intro:undefined}),
 mk('bloemkool','Bloemkool','Cauliflower',{germ_days:0}),
 mk('boerenkool','Boerenkool','Kale',{tip:{},harvest_tip:undefined}),
 mk('knoflook','Knoflook','Garlic',{harvest:[]}),
 mk('bieslook','Bieslook','Chives',{sow_indoor:[],sow_outdoor:[],transplant:[]}),
 mk('dille','Dille','Dill',{problems:[]}),
 mk('prei-herfst','Prei – Herfst','Leek – Autumn',{spacing:undefined}),
 mk('courgette-groen','Courgette – Groen','Courgette – Green',{tip:T('Alleen NL aanwezig','')}),
 mk('spinazie','Spinazie','Spinach',{use:undefined}),
 mk('biet','Rode biet','Beetroot',{use:undefined}),
 mk('venkel','Venkel','Fennel',{}),mk('selderij','Selderij','Celery',{}),mk('peterselie','Peterselie','Parsley',{}),mk('tijm','Tijm','Thyme',{}),mk('basilicum','Basilicum','Basil',{}),mk('rucola','Rucola','Rocket',{}),mk('komkommer','Komkommer','Cucumber',{}),mk('paprika','Paprika','Pepper',{}),
 mk('framboos','Framboos','Raspberry',{extra:true,sow_indoor:[],sow_outdoor:[],transplant:[11,12,1,2,3],harvest:[6,7,8,9,10],harvest_days:540}),
 mk('blauwe-bes','Blauwe bes','Blueberry',{extra:true,sow_indoor:[],sow_outdoor:[],transplant:[10,11],harvest:[7,8,9],harvest_days:540}),
 mk('mijn-gewas','Mijn gewas','My crop',{user:true,intro:undefined,tip:undefined,harvest_tip:undefined,harvest:[]}),
 mk('uit','Uitgeschakeld','Disabled',{enabled:false,intro:undefined,tip:undefined,harvest:[]})];
var S=MV.store={user:{$id:'u1',labels:[]},isAdmin:Q.get('admin')==='1',crops:[],plants:[],
 crop:function(id){return S.crops.find(function(c){return c.id===id})},
 async loadPublic(){window.__loads=(window.__loads||0)+1;S.crops=JSON.parse(JSON.stringify(BASE,function(k,v){return v===undefined?null:v})).map(function(c,i){Object.keys(c).forEach(function(k){if(c[k]===null)delete c[k]});return c})},
 async saveCrop(c){window.__saves.push(c)},async logQuery(q){window.__saves.push(['logQuery',q])}};
if(Q.get('noload')!=='1')S.crops=JSON.parse(JSON.stringify(BASE,function(k,v){return v===undefined?null:v})).map(function(c){Object.keys(c).forEach(function(k){if(c[k]===null)delete c[k]});return c});
/* store-functies voor de verzoeken-lezer (volgorde telt: eerst onbruikbare, dan de goede) */
var spy=function(name,fn){S[name]=function(){window.__called.push(name);return fn.apply(this,arguments)}};
spy('getStatsEmpty',function(){return []});spy('fetchQueryBroken',function(){throw new Error('stuk')});spy('loadLogHang',function(){return new Promise(function(){})});
spy('loadStatsRows',function(){return Q.get('stats')==='ok'?[{$id:'q1',category:'suggest',result:{id:'zz1',kind:'crop',name:'Okra',tpl:'sla',at:'2027-03-10T10:00:00Z'}},{$id:'q2',category:'identify',result:{provider:'x'}}]:[]});
spy('removeLogRows',function(){return 1});spy('getVersion',function(){return '2.9.3'});
if(Q.get('nostore')==='1'){['getStatsEmpty','fetchQueryBroken','loadLogHang','loadStatsRows','removeLogRows'].forEach(function(n){delete S[n]})}
/* ---------------- bronnen (zoals js/sources.js 2.7.1: data[key][onderdeel] = [[bron, waarden]]) ---------------- */
MV.sources={keyOf:function(id){var p=id.split('-')[0];return ['tomaat','sla','radijs','wortel','boerenkool','prei','courgette'].indexOf(p)>=0?p:null},
 data:{
  tomaat:{kiemen:[['uc',{tmin:10,topt:[18,29],tmax:35,d:[6,8]}],['csu',{d:[6,14],depth:[0.6]}],['eenm',{topt:[20,25],d:[7,10]}],['rhs',{q:1,d:[1,2]}]],zaaien:[['gw',{sowIn:[3,4]}],['rhs',{q:1}]],afstand:[['tuin',{gap:[50,60]}]],oogst:[['eenm',{harvest:[7,10]}],['mmp',{days:[85]}]]},
  sla:{kiemen:[['uc',{topt:[16,24],d:[4,10]}],['csu',{d:[4,10],depth:[0.6]}]],zaaien:[['a',{sowIn:[2,3],depth:[0.5,1]}]],afstand:[['b',{gap:[25,30]}],['c',{gap:[35]}]],oogst:[['d',{harvest:[5,10],days:[40,60]}],['e',{weeks:[10]}],['f',{harvest:[[5,6],[9,10]]}]]},
  radijs:{kiemen:[['uc',{topt:[18,29],d:[3,10]}]],afstand:[['x',{gap:[3,5],row:[10]}]],oogst:[['y',{harvest:[4,10],weeks:[4,6]}]]},
  wortel:{kiemen:[['uc',{d:[10,17],depth:[0.6]}]],oogst:[['y',{harvest:[6,10],days:[90]}]]},
  boerenkool:{kiemen:[['u',{d:[3,10],depth:[1.3]}]],oogst:[['h',{harvest:[10,3]}]]},
  prei:{kiemen:[['rhs',{q:1}]],oogst:[['rhs',{q:1,harvest:[7,3]}]]},
  courgette:{afstand:[['e',{gap:[80,100]}]],oogst:[['rhs',{q:1,days:[1]}]]}}};
if(Q.get('nosources')==='1')delete MV.sources;
/* ---------------- contrib (zoals 2.8): lezers + kaart die BOVEN de titel wordt gezet ---------------- */
MV.contrib={readers:[function(){return S.listQueries&&S.listQueries()}],setReader:function(fn){this.readers.unshift(fn)},
 fetchAll:async function(){var rows=null;for(var i=0;i<this.readers.length;i++){try{var v=await this.readers[i]();if(Array.isArray(v)){rows=v;break}if(v&&Array.isArray(v.documents||v.rows)){rows=v.documents||v.rows;break}}catch(e){}}return rows}};
if(Q.get('nocontrib')==='1')delete MV.contrib;
var hooks=[];MV.onRender=function(fn){hooks.push(fn)};MV.afterRender=function(){hooks.forEach(function(h){try{h()}catch(e){console.error('hook',e)}})};
var plants=['Coucougoooo','Andijvie','Tommie','Basil','Krokant','Radijsje','Courgetta','Lange Jan'];
var pc=function(n,i){return '<a class="pcard" href="#/plant/p'+i+'"><svg class="pot"></svg><b>'+esc(n)+'</b><span class="ring"></span></a>'};
MV.views={
 home:function(){var n=Q.get('plants')==='0'?0:8;var cards=plants.slice(0,n).map(pc).join('');var add=Q.get('noadd')==='1'||n===0?'':'<a class="pcard pc-add" href="#/start"><b>+ Nieuwe plant</b></a>';
  return '<div class="page"><header class="page-head"><div class="title-row"><h1 class="large-title">Goedenavond, Erik</h1></div></header><section class="card wx">weer</section><section class="sec"><div class="sec-head"><h2>Vandaag te doen</h2><small>2 taken</small></div><div class="group"><div class="row">Water geven</div></div></section>'
   +(n?'<section class="sec" id="plants"><div class="sec-head"><h2>Mijn plantvriendjes</h2><a href="#/garden">Alles</a></div><div class="hscroll plant-row">'+cards+add+'</div></section>':'<section class="sec"><div class="sec-head"><h2>Mijn plantvriendjes</h2></div><p class="muted">Nog geen planten</p></section>')
   +'<section class="sec"><div class="sec-head"><h2>In december</h2><a href="#/discover">Ontdek</a></div><div class="card"><div class="chips hscroll"><a href="#/crop/prei">Prei – Winter</a><a href="#/crop/veldsla">Veldsla</a><a href="#/crop/boerenkool">Boerenkool</a><a href="#/crop/pastinaak">Pastinaak</a><a href="#/crop/x">Extra</a><a href="#/crop/y">Nog een</a><a href="#/crop/z">En nog</a></div></div></section></div>'},
 garden:function(){return '<div class="page wide"><div class="title-row"><h1 class="large-title">Mijn tuin</h1><a class="btn" href="#/start">+ Nieuwe plant</a></div><div class="seg"><button class="on">Actief</button><button>Afgerond</button><button>Zaaddoos</button></div><div class="grid">'+plants.slice(0,5).map(function(n,i){return '<a class="plant-card" href="#/plant/p'+i+'"><b>'+esc(n)+'</b></a>'}).join('')+(Q.get('tile')==='1'?'<a class="plant-card add-tile" href="#/start"><b>+ Nieuwe plant</b></a>':'')+'</div></div>'},
 admin:function(){return '<div class="page wide"><div class="title-row"><h1 class="large-title">Beheer</h1></div><div class="btn-row"><button class="btn tonal sm">Gegevens verversen</button><button class="btn tonal sm">Volledig verversen</button><span class="chip tint">v2.9.3</span></div>'
   +(Q.get('notabs')==='1'?'':'<div class="seg" id="admintabs"><button class="on">Groenten</button><button>Vertalingen</button><button>Gebruikers</button><button>Statistieken</button><button>Instellingen</button></div>')+'<section class="card" id="tabbody">60 gewassen</section></div>'},
 other:function(){return '<div class="page"><h1 class="large-title">Elders</h1></div>'}
};
MV.onRender(function(){var route=document.body.dataset.route||'';var page=document.querySelector('#view .page');if(!page)return;
 if(route==='admin'&&!page.querySelector('[data-ext=ctadmin]')&&Q.get('noct')!=='1')page.insertAdjacentHTML('afterbegin','<section class="card" data-ext="ctadmin"><div class="sec-head"><h2>Verzoeken van gebruikers</h2></div><div class="note mid"><p>De verzoeken konden niet worden opgehaald. Ze staan ook in Beheer → Statistieken (categorie suggest).</p></div></section>')});
MV.render=function(){var h=location.hash.replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean);var name=h[0]||'home';document.body.dataset.route=name;window.__renders=(window.__renders||0)+1;document.getElementById('app').innerHTML='<main id="view" class="main">'+((MV.views[name]||MV.views.other)())+'</main>';MV.afterRender()};
window.addEventListener('hashchange',function(){MV.render()});
document.addEventListener('click',function(e){var el=e.target.closest('[data-act]');if(!el)return;var f=MV.act[el.dataset.act];if(f){if(el.tagName==='BUTTON')e.preventDefault();f(el,e)}});
})();
