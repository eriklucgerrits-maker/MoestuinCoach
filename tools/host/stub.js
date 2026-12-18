/* Testomgeving 2.9.6: nagebootste app (menu, Home, Profiel) + een nagebootste OUDE rondleiding (overlay + markering, zoals op je screenshot). NIET de echte app.
   ?oldtour=auto (oude rondleiding start zelf, zoals bij eerste gebruik) · ?noph=1 (geen klein plus-knopje) · ?noplants=1 · ?bare=1 · ?page=settings */
(function(){
var Q=new URLSearchParams(location.search); window.__toasts=[]; window.MV={}; window.__oldStarts=0;
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
MV.util={esc:esc};
var DEF={nl:{},en:{},de:{},fr:{},es:{}};
MV.i18n={lang:localStorage.getItem('mv.lang')||'nl',DEF:DEF,extend:function(a,b){Object.assign(DEF.nl,a);Object.assign(DEF.en,b)},addRows:function(r){r.forEach(function(x){DEF.de[x[0]]=x[1];DEF.fr[x[0]]=x[2];DEF.es[x[0]]=x[3]})},
 t:function(k,p){var s=DEF[MV.i18n.lang][k];if(s==null)s=DEF.en[k];if(s==null)s=DEF.nl[k];if(s==null){(window.__missing=window.__missing||new Set()).add(k);s=k}return p?s.replace(/\{(\w+)\}/g,function(m,x){return p[x]!=null?p[x]:m}):s}};
var NAV={nl:['Home','Mijn tuin','Ontdek','Inzicht','Profiel'],en:['Home','My garden','Discover','Insights','Profile'],de:['Start','Garten','Entdecken','Übersicht','Profil'],fr:['Accueil','Jardin','Découvrir','Aperçu','Profil'],es:['Inicio','Huerto','Descubrir','Resumen','Perfil']};
MV.icon=function(){return ''};MV.ui={toast:function(m){window.__toasts.push(m)},closeModal:function(){var m=document.getElementById('modal');if(m)m.remove()}};
MV.act={};
var hooks=[];MV.onRender=function(fn){hooks.push(fn)};MV.afterRender=function(){hooks.forEach(function(h){try{h()}catch(e){console.error('hook',e)}})};
/* ---- de OUDE rondleiding: eigen overlay, eigen markering op de Zaaiplanner-kaart, eigen acties ---- */
var oldStart=function(){window.__oldStarts++;MV.tour.active=true;var o=document.createElement('div');o.className='tour-overlay';o.innerHTML='<div class="tour-pop"><b>2 van 9</b><p>Home: je dag in één blik</p></div>';document.body.appendChild(o);var e=document.querySelector('[data-ext=plentry]');if(e)e.classList.add('tour-highlight')};
MV.tour={active:false,start:oldStart};window.__oldStartClosure=oldStart;
MV.act.tourStart=function(){MV.tour.start()};MV.act.tourNext=function(){window.__oldNext=(window.__oldNext||0)+1};MV.act.tourSkip=function(){window.__oldSkip=(window.__oldSkip||0)+1};
var plants=['Coucougoooo','Andijvie','Tommie','Basil','Krokant','Radijsje','Courgetta','Lange Jan'];
var VIEWS={
 home:function(){var pc=Q.get('noplants')==='1'?'':plants.map(function(n,i){return '<a class="pcard ph-card" href="#/plant/p'+i+'"><b>'+n+'</b></a>'}).join('');
  return '<div class="page"><header class="page-head"><div class="title-row"><h1 class="large-title">Goedenavond, Erik</h1></div></header><section class="card wx">weer · 7°C Noord-Holland · do 9° · vr 10° · za 9° · zo 10° · ma 8°</section>'
  +'<section class="sec" data-ext="plentry"><div class="group"><button class="row link-row"><div class="row-main"><b>Zaaiplanner</b><small class="muted">Plan je seizoen en krijg een herinnering</small></div>›</button></div></section>'
  +'<section class="sec" id="tasks"><div class="sec-head"><h2>Vandaag te doen</h2><small class="muted">2 taken</small></div><div class="group"><div class="row"><div class="row-main"><b>Water geven</b><small class="muted">Bloemkool · Over 1 d. (18 dec)</small></div><button class="check">✓</button></div><div class="row"><div class="row-main"><b>Water geven</b><small class="muted">Aubergine · Over 1 d. (18 dec)</small></div><button class="check">✓</button></div></div></section>'
  +'<section class="sec" id="plants"><div class="sec-head"><div class="ph-title-wrap"><h2>Mijn plantvriendjes</h2>'+(Q.get('noph')==='1'?'':'<a class="ph-mini" href="#/start" data-ext="phmini">＋</a>')+'</div><a href="#/garden">Alles</a></div>'+(pc?'<div class="hscroll plant-row ph-row">'+pc+'</div>':'<div class="card">Nog geen planten <a class="btn" href="#/start">+ Nieuwe plant</a></div>')+'</section>'
  +'<section class="sec" id="month"><div class="sec-head"><h2>In december</h2><a href="#/discover">Ontdek</a></div><div class="card"><div class="chips"><a href="#/crop/prei">Prei – Winter</a><a href="#/crop/veldsla">Veldsla</a><a href="#/crop/boerenkool">Boerenkool</a><a href="#/crop/pastinaak">Pastinaak</a></div></div></section></div>'},
 settings:function(){return '<div class="page"><h1 class="large-title">Profiel</h1><section class="group"><button class="row link-row"><div class="row-main"><b>Deel je voortgang</b><small class="muted">Maak een plaatje</small></div>›</button><button class="row link-row" data-act="tourStart"><div class="row-main"><b>Rondleiding opnieuw starten</b><small class="muted">Uitleg per onderdeel van de app</small></div>›</button></section></div>'},
 other:function(){return '<div class="page"><h1 class="large-title">Elders</h1></div>'}
};
MV.render=function(){var h=location.hash.replace(/^#\/?/,'').split('?')[0].split('/')[0];var page=Q.get('page')||(h==='settings'?'settings':h==='home'||!h?'home':'other');document.body.dataset.route=page;window.__renders=(window.__renders||0)+1;var L=NAV[MV.i18n.lang]||NAV.nl;
 var items=[['home',L[0]],['garden',L[1]],['discover',L[2]],['insights',L[3]],['settings',L[4]]];var nv=function(c){return items.map(function(x){return '<a class="'+c+(x[0]==='home'?' on':'')+'" href="#/'+x[0]+'">'+x[1]+'</a>'}).join('')};
 document.getElementById('app').innerHTML='<aside class="side"><b>Moestuinvriendje</b><nav>'+nv('nv')+'</nav><a class="side-sos" href="#/doctor">Planten scanner</a></aside><div class="main-wrap"><header class="topbar"><a class="me" href="#/settings">E</a></header><main id="view" class="main">'+(VIEWS[page]||VIEWS.other)()+'</main></div><nav class="tabbar">'+nv('tb')+'</nav><a class="fab" href="#/doctor" aria-label="scanner">◎</a>';MV.afterRender()};
window.addEventListener('hashchange',function(){MV.render()});
document.addEventListener('click',function(e){var el=e.target.closest('[data-act]');if(!el)return;var f=MV.act[el.dataset.act];if(f){if(el.tagName==='BUTTON')e.preventDefault();f(el,e)}});
})();
