/* Layout-meting voor één blok of pop-up: lijst met problemen. Gebruik: window.__audit('#view .pm-sec',{coarse:true}) */
window.__audit=function(scopeSel,opt){opt=opt||{};var root=document.querySelector(scopeSel);var out=[];if(!root)return [['geen-scope',scopeSel]];
 var R=root.getBoundingClientRect();var vis=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&(!e.checkVisibility||e.checkVisibility())};
 var desc=function(e){return e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')+' "'+(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,24)+'"'};
 var skip=function(e){return !!e.closest('.pm-row,[data-clone],.prow')};
 var all=Array.prototype.slice.call(root.querySelectorAll('*')).filter(vis);
 all.forEach(function(e){if(skip(e))return;var r=e.getBoundingClientRect();if(r.right>R.right+1||r.left<R.left-1)out.push(['buiten-beeld',desc(e)])});
 var BTN='button,.btn,summary,.ps-btn,.pm-mini';
 all.filter(function(e){return e.matches(BTN)&&!skip(e)&&!e.matches('.pm-mini')}).forEach(function(e){if(e.scrollWidth>e.clientWidth+1&&!e.matches('select,input'))out.push(['tekst-afgekapt',desc(e)])});
 var lines=function(e){var w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);var tops=[],n;while((n=w.nextNode())){if(!n.textContent.trim())continue;var rg=document.createRange();rg.selectNodeContents(n);Array.prototype.slice.call(rg.getClientRects()).forEach(function(q){if(q.width>1)tops.push(Math.round(q.top))})}tops.sort(function(a,b){return a-b});var u=[];tops.forEach(function(t){if(!u.length||t-u[u.length-1]>6)u.push(t)});return u.length};
 all.filter(function(e){return e.matches('.btn,.ps-btn,summary,.pm-go,.pm-more')&&!skip(e)||e.matches('.pm-go,.pm-more')}).forEach(function(e){if(lines(e)>1)out.push(['knop-op-2-regels',desc(e)])});
 var INT='button,a.btn,select,input:not([type=checkbox]):not([type=radio]),summary,label.ps-opt';var ints=all.filter(function(e){return e.matches(INT)&&!e.closest('[data-clone]')});
 var clip=function(e){var r=e.getBoundingClientRect();var sb=e.closest('.sheet-body,.pm-row');if(!sb)return r;var b=sb.getBoundingClientRect();return{left:Math.max(r.left,b.left),right:Math.min(r.right,b.right),top:Math.max(r.top,b.top),bottom:Math.min(r.bottom,b.bottom)}};
 for(var i=0;i<ints.length;i++)for(var j=i+1;j<ints.length;j++){var a=ints[i],b=ints[j];if(a.contains(b)||b.contains(a))continue;var x=clip(a),y=clip(b);var w=Math.min(x.right,y.right)-Math.max(x.left,y.left),h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);if(w>3&&h>3)out.push(['overlap',desc(a)+'  ×  '+desc(b)])}
 if(opt.coarse)all.filter(function(e){return e.matches('button,a.btn,.btn,select,input:not([type=checkbox]):not([type=radio]),summary,.ps-btn,.ps-opt')&&!e.matches('.pm-mini')&&!e.closest('[data-clone]')}).forEach(function(e){var r=e.getBoundingClientRect();if(r.height<43.5)out.push(['te-klein-voor-vinger',desc(e)+' '+Math.round(r.width)+'×'+Math.round(r.height)])});
 if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1)out.push(['pagina-scrollt-horizontaal',document.documentElement.scrollWidth+' > '+document.documentElement.clientWidth]);
 return out};
