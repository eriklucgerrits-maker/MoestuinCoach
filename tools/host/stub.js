/* Testomgeving 2.9.4: nagebootste app met Home (zoals op de screenshot: taken, plantvriendjes-rij, oogst-chips), Mijn tuin en Testlab. NIET de echte app.
   Parameters: today=YYYY-MM-DD · plants=N (0–8) · idattr=data|href|none · noadd=1 (geen eigen Nieuwe-plant-kaart in de rij) · admin=1 */
(function(){
var Q=new URLSearchParams(location.search); window.__toasts=[]; window.MV={};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var pad=function(n){return String(n).padStart(2,'0')};
MV.util={esc:esc,today:function(){return Q.get('today')||(function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())})(new Date())}};
var DEF={nl:{},en:{},de:{},fr:{},es:{}};
MV.i18n={lang:localStorage.getItem('mv.lang')||'nl',DEF:DEF,extend:function(a,b){Object.assign(DEF.nl,a);Object.assign(DEF.en,b)},addRows:function(r){r.forEach(function(x){DEF.de[x[0]]=x[1];DEF.fr[x[0]]=x[2];DEF.es[x[0]]=x[3]})},
 t:function(k,p){var s=DEF[MV.i18n.lang][k];if(s==null)s=DEF.en[k];if(s==null)s=DEF.nl[k];if(s==null){(window.__missing=window.__missing||new Set()).add(k);s=k}return p?s.replace(/\{(\w+)\}/g,function(m,x){return p[x]!=null?p[x]:m}):s}};
MV.i18n.extend({'ph.add':'Nieuwe plant','ph.add.aria':'Nieuwe plant toevoegen'},{'ph.add':'New plant','ph.add.aria':'Add a new plant'});
MV.i18n.addRows([['ph.add','Neue Pflanze','Nouvelle plante','Nueva planta'],['ph.add.aria','Neue Pflanze hinzufügen','Ajouter une nouvelle plante','Añadir una planta nueva']]);
MV.icon=function(){return ''};MV.ui={toast:function(m){window.__toasts.push(m)}};MV.act={};MV.VERSION={v:'2.9.4'};
/* ---- planten en taken ---- */
var NAMES=['Coucougoooo','Andijvie','Tommie','Basil','Krokant','Radijsje','Courgetta','Lange Jan'];var CROPS=['Courgette','Andijvie','Tomaat','Basilicum','Sla','Radijs','Courgette','Prei'];
var N=Q.get('plants')==null?8:+Q.get('plants');
var S=MV.store={user:{$id:'u1',labels:Q.get('admin')==='1'?['admin']:[]},isAdmin:Q.get('admin')==='1',crops:[],plants:NAMES.slice(0,N).map(function(n,i){return{$id:'p'+(i+1),name:n,cropName:CROPS[i]}})};
var dl=function(d){var dt=new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10),12);var T=MV.util.today();var t0=new Date(+T.slice(0,4),+T.slice(5,7)-1,+T.slice(8,10),12);var n=Math.round((dt-t0)/864e5);var mon=new Intl.DateTimeFormat(MV.i18n.lang,{month:'short'}).format(dt).replace(/\./g,'');var tag='('+dt.getDate()+' '+mon+')';
 var L={nl:['Vandaag','Over {n} d.','{n} d. te laat'],en:['Today','In {n} d.','{n} d. overdue'],de:['Heute','In {n} T.','{n} T. überfällig'],fr:['Aujourd’hui','Dans {n} j.','{n} j. de retard'],es:['Hoy','En {n} d.','{n} d. de retraso']}[MV.i18n.lang]||['Vandaag','Over {n} d.','{n} d. te laat'];
 return (n===0?L[0]:n>0?L[1].replace('{n}',n):L[2].replace('{n}',-n))+' '+tag};
window.__tasks=[{p:'p3',d:'2026-12-17',k:'water'},{p:'p3',d:'2026-12-17',k:'feed'},{p:'p5',d:'2026-12-15',k:'water'},{p:'p6',d:'2026-12-17',k:'water'},{p:'p7',d:'2026-12-10',k:'water'},{p:'p7',d:'2026-12-17',k:'check'},{p:'p7',d:'2026-12-17',k:'feed'},{p:'p2',d:'2026-12-18',k:'water'},{p:'p4',d:'2026-12-20',k:'water'}];
if(Q.get('tasks')==='none')window.__tasks=[];
var idAttr=Q.get('idattr')||'data';
var taskRow=function(t){var pl=S.plants.find(function(x){return x.$id===t.p});if(!pl)return '';var nm=(pl&&pl.cropName)||'';var id=idAttr==='data'?' data-plant="'+t.p+'" data-key="'+t.k+'"':idAttr==='href'?'':' data-key="'+t.k+'"';var link=idAttr==='href'?'<a class="rl" href="#/plant/'+t.p+'">'+esc(nm)+'</a>':'';
 return '<div class="row task"><div class="row-main"><b>Water geven</b><small class="muted">'+(link||esc(nm))+' · '+dl(t.d)+'</small></div><button class="check" data-act="doTask"'+id+' aria-label="klaar">✓</button></div>'};
MV.act.doTask=function(el){var p=el.dataset.plant,k=el.dataset.key;var i=window.__tasks.findIndex(function(t){return t.p===p&&t.k===k});if(i>=0)window.__tasks.splice(i,1);MV.render()};
MV.setTasks=function(l){window.__tasks=l;MV.render()};
/* ---- contrib/kennis-contract (voor intros.js): K.filled en K.run ---- */
if(Q.get('nokennis')!=='1')MV.kennis={filled:{},run:function(){return 0}};
var hooks=[];MV.onRender=function(fn){hooks.push(fn)};MV.afterRender=function(){hooks.forEach(function(h){try{h()}catch(e){console.error('hook',e)}})};
var pcard=function(p){return '<a class="pcard" href="#/plant/'+p.$id+'"><svg class="pot"></svg><b>'+esc(p.name)+'</b><span class="ring"></span></a>'};
MV.views={
 home:function(){var tasks=window.__tasks.map(taskRow).join('');var add=(Q.get('noadd')==='1'||N===0)?'':'<a class="pcard pc-add" href="#/start"><b>+ Nieuwe plant</b></a>';
  return '<div class="page"><header class="page-head"><div class="title-row"><h1 class="large-title">Goedenavond, Erik</h1></div></header><section class="card wx">weer</section>'
   +'<section class="sec"><div class="sec-head"><h2>Vandaag te doen</h2><small>'+window.__tasks.length+' taken</small></div><div class="group">'+(tasks||'<div class="row">Niets te doen</div>')+'</div></section>'
   +(N?'<section class="sec" id="plants"><div class="sec-head"><h2>Mijn plantvriendjes</h2><a href="#/garden">Alles</a></div><div class="hscroll plant-row">'+S.plants.map(pcard).join('')+add+'</div></section>':'<section class="sec"><div class="sec-head"><h2>Mijn plantvriendjes</h2></div><div class="card add-big"><p class="muted">Nog geen planten</p><a class="btn" href="#/start" id="bigadd">+ Nieuwe plant</a></div></section>')
   +'<section class="sec"><div class="sec-head"><h2>In december</h2><a href="#/discover">Ontdek</a></div><div class="card"><div class="chips hscroll"><a href="#/crop/prei">Prei – Winter</a><a href="#/crop/veldsla">Veldsla</a><a href="#/crop/boerenkool">Boerenkool</a><a href="#/crop/pastinaak">Pastinaak</a><a href="#/crop/x">Extra</a><a href="#/crop/y">Nog een</a><a href="#/crop/z">En nog</a></div></div></section></div>'},
 garden:function(){var next=function(p){var t=window.__tasks.filter(function(x){return x.p===p.$id}).sort(function(a,b){return a.d<b.d?-1:1})[0];return t?'Water geven · '+dl(t.d):'Water geven · Over 139 d. (5 mei)'};
  return '<div class="page wide"><div class="title-row"><h1 class="large-title">Mijn tuin</h1><a class="btn" href="#/start">+ Nieuwe plant</a></div><div class="grid">'+S.plants.map(function(p){return '<div class="plant-card" data-pid="'+p.$id+'"><a href="#/plant/'+p.$id+'">'+esc(p.name)+'</a><small class="muted">'+esc(p.cropName)+'</small><small>'+next(p)+'</small></div>'}).join('')+'</div></div>'},
 testlab:function(){return '<div class="page"><h1 class="large-title">Testlab</h1><section class="card">tijdreizen</section></div>'},
 other:function(){return '<div class="page"><h1 class="large-title">Elders</h1></div>'}
};
MV.render=function(){var h=location.hash.replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean);var name=h[0]||'home';document.body.dataset.route=name;window.__renders=(window.__renders||0)+1;document.getElementById('app').innerHTML='<main id="view" class="main">'+((MV.views[name]||MV.views.other)())+'</main>';MV.afterRender()};
window.addEventListener('hashchange',function(){MV.render()});
document.addEventListener('click',function(e){var el=e.target.closest('[data-act]');if(!el)return;var f=MV.act[el.dataset.act];if(f){if(el.tagName==='BUTTON')e.preventDefault();f(el,e)}});
})();
