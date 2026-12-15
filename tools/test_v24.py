# Test van 2.4: bovenkant van het scherm (statusbalk/blur), gewasiconen, uitlegteksten + tekstcontrole, kleine logica-correcties.
# De opmaak wordt getest met een letterlijke kopie van de relevante app.css-regels (tools/host/real-top.css); de statusbalk-zone wordt nagebootst met --sat.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
IPHONE_UA="Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1"
IPAD_UA="Mozilla/5.0 (iPad; CPU OS 27_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1"
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m)
    if not c: fails.append(m)
def newpage(b,w=390,h=844,qs='',theme='light',ua=None,standalone=False,extra='',touch=True):
    kw=dict(locale="nl-NL",viewport={"width":w,"height":h},has_touch=touch)
    if ua: kw['user_agent']=ua
    ctx=b.new_context(**kw); ctx.add_init_script(f"localStorage.setItem('mv.theme','{theme}');"+("Object.defineProperty(navigator,'standalone',{get:()=>true});" if standalone else '')+extra)
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+(('?'+qs) if qs else '')); pg.wait_for_selector("#view"); pg.wait_for_timeout(120); return ctx,pg
def go(pg,h,w=200): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def rect(pg,sel): return pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}}",sel)
def cs(pg,sel,prop,pseudo=None): return pg.evaluate("([s,p,ps])=>getComputedStyle(document.querySelector(s),ps||null).getPropertyValue(p)",[sel,prop,pseudo])
SAME="""(el,id)=>{const t=document.createElement('div');t.innerHTML=MV.cropIcons.svgFor(id);return !!el&&t.innerHTML===el.innerHTML}"""
def rgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
ID_SPECIES={'andijvie':'andijvie','aubergine':'aubergine','bloemkool':'bloemkool','broccoli':'broccoli','courgette-geel':'courgette','courgette-groen':'courgette','knolvenkel':'knolvenkel','komkommer':'komkommer','komkommer-klein':'komkommer','koolrabi':'koolrabi','meloen-galia':'meloen','meloen-cantaloupe':'meloen','paprika-rode-blok':'paprika','paprika-hete-peper':'paprika','paprika-oranje-punt':'paprika','paprika-snack-oranje':'paprika','pompoen-fles':'pompoen','pompoen-oranje':'pompoen','prei-herfst':'prei','prei-winter':'prei','radijs':'radijs','rucola':'rucola','sla-baby-leaf':'sla','sla-boter':'sla','sla-ijsberg':'sla','sla-pluk':'sla','spinazie':'spinazie','tomaat-cherry':'tomaat','tomaat-cherry-kort':'tomaat','tomaat-plum':'tomaat','tomaat-rond':'tomaat','tomaat-vlees':'tomaat','veldsla':'veldsla','bieslook':'bieslook','basilicum':'basilicum','dille':'dille','tijm':'tijm','peterselie':'peterselie','rode-biet':'biet','witte-kool':'witte-kool','sla-lollo-bionda':'sla','sla-lollo-rossa':'sla','sla-mini-romaine':'sla','boerenkool':'boerenkool','wortel':'wortel','sperzieboon':'boon','peultjes':'erwt','plantui':'ui','knoflook':'knoflook','aardbei':'aardbei'}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ================================================================ A. bovenkant van het scherm
    CONF=[("iPhone",390,844,47),("iPad staand",820,1180,24),("iPad liggend",1180,820,24),("desktop",1440,900,0)]
    for name,w,h,sat in CONF:
        for theme in ['light','dark']:
            ctx,pg=newpage(b,w,h,qs=f'sat={sat}&noext4=1',theme=theme); before=rect(pg,'.me'); tb0=rect(pg,'.large-title'); side0=rect(pg,'.side') if w>=900 else None; ctx.close()
            ctx,pg=newpage(b,w,h,qs=f'sat={sat}',theme=theme); after=rect(pg,'.me'); tb1=rect(pg,'.large-title'); side1=rect(pg,'.side') if w>=900 else None
            pad_after=(14 if w>=900 else 8)+6+sat
            ok(abs(after['t']-(pad_after+(0 if w>=900 else 0)))<=1.5 or after['t']>=pad_after-1.5,f"A1 {name} {theme}: knoppen beginnen op {round(after['t'])}px (statusbalk {sat}px + ruimte)")
            if w>=900 and sat>0: ok(before['t']<sat and after['t']>=sat,f"A2 {name} {theme}: VOOR de fix zat de bovenste knop in de statusbalk ({round(before['t'])}px < {sat}px), NA de fix eronder ({round(after['t'])}px)")
            if w<900: ok(abs((tb1['t']-tb0['t'])-6)<=1,f"A3 {name} {theme}: titel staat precies 6px lager ({round(tb0['t'])} → {round(tb1['t'])})")
            if w>=900 and sat>0: ok(abs(side1['t']-(12+sat))<=1 and abs(side0['t']-12)<=1,f"A4 {name} {theme}: zijbalk begint onder de statusbalk ({round(side0['t'])} → {round(side1['t'])}px)")
            ok(pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"),f"A5 {name} {theme}: geen horizontale scroll")
            # achtergrond
            hbg=cs(pg,'html','background-color'); bbg=cs(pg,'body','background-color'); bimg=cs(pg,'body','background-image')
            bgv=rgb('F1F0E9' if theme=='light' else '080C09'); ok(hbg==f"rgb({bgv[0]}, {bgv[1]}, {bgv[2]})" and bbg in('rgba(0, 0, 0, 0)','transparent') and bimg=='none',f"A6 {name} {theme}: <html> heeft de effen achtergrondkleur, <body> is transparant ({hbg})")
            ok(cs(pg,'body','position','::before')=='fixed' and cs(pg,'body','top','::before')=='0px' and cs(pg,'body','z-index','::before')=='-1' and 'gradient' in cs(pg,'body','mask-image','::before') and 'radial-gradient' in cs(pg,'body','background-image','::before'),f"A7 {name} {theme}: de gloed staat op een vaste laag met zachte uitloop bovenaan (werkt ook op iOS)")
            pg.screenshot(path='/tmp/a8.png'); from PIL import Image; im=Image.open('/tmp/a8.png').convert('RGB'); px=[im.getpixel((x,1)) for x in (5,w//3,w//2,w-6)]
            ok(all(max(abs(c[i]-bgv[i]) for i in range(3))<=3 for c in px),f"A8 {name} {theme}: bovenste pixelrij = effen paginakleur {bgv} (marge 3/255 door afronding) → statusbalk sluit aan {px[0]}")
            pg.screenshot(path='/tmp/a8b.png'); 
            if name=='iPhone' and theme=='light':
                ctx2,pg2=newpage(b,w,h,qs=f'sat={sat}&noext4=1'); pg2.screenshot(path='/tmp/a8_before.png'); ctx2.close(); im2=Image.open('/tmp/a8_before.png').convert('RGB'); c0=im2.getpixel((5,1)); ok(abs(c0[0]-bgv[0])+abs(c0[1]-bgv[1])+abs(c0[2]-bgv[2])>6,f"A8b (controle) VOOR de fix loopt de gloed tot in de bovenste rij door → zichtbare overgang t.o.v. statusbalk {c0}")
            # gescrold: zachte blur zonder harde rand
            pg.evaluate("window.scrollTo(0,400)"); pg.wait_for_timeout(450)
            ok(pg.evaluate("document.getElementById('topbar').classList.contains('scrolled')") and cs(pg,'#topbar','background-color')in('rgba(0, 0, 0, 0)','transparent') and cs(pg,'#topbar','box-shadow')=='none' and 'blur' in (cs(pg,'#topbar','backdrop-filter','::before') or cs(pg,'#topbar','-webkit-backdrop-filter','::before')) and cs(pg,'#topbar','opacity','::before')=='1' and 'gradient' in cs(pg,'#topbar','mask-image','::before'),f"A9 {name} {theme}: gescrold = zachte blur-laag met uitlopende rand, geen harde balk of schaduwlijn")
            tbr=rect(pg,'#topbar'); ok(abs(tbr['t'])<=0.5,f"A10 {name} {theme}: topbalk blijft vastgeplakt aan de bovenkant")
            hb=pg.evaluate("parseFloat(getComputedStyle(document.getElementById('topbar'),'::before').height)-document.getElementById('topbar').getBoundingClientRect().height"); ok(15<=hb<=17,f"A11 {name} {theme}: blur loopt 16px onder de balk uit ({round(hb,1)}px)")
            if theme=='light': pg.screenshot(path=f'/tmp/top_{name.replace(" ","_")}_after.png',clip={'x':0,'y':0,'width':w,'height':min(h,260)})
            ctx.close()
    # CSS-regels voor hoogte en vangnetten
    css=open(os.path.join(ROOT,'css/ext4.css'),encoding='utf-8').read()
    ok('min-height:0!important' in css and '.app{min-height:0}' in css and '.auth{min-height:90dvh}' in css and '100dvh' not in css.replace('90dvh',''),"A12 geen 100dvh-hoogtes meer (iOS meet die zonder translucente statusbalk soms te groot)")
    ok('@supports not ((backdrop-filter' in css and 'prefers-reduced-transparency' in css,"A13 vangnetten: toestellen zonder backdrop-filter / met 'verminder transparantie' krijgen een effen rand")
    ctx,pg=newpage(b,390,844,qs='sat=47'); pg.evaluate("document.body.insertAdjacentHTML('beforeend','<div class=sticky-cta id=sc></div><div id=toasts></div>')")
    ok(cs(pg,'#sc','top')=='117px' and cs(pg,'#toasts','top')=='61px' and cs(pg,'html','scroll-padding-top')=='133px',f"A14 sticky knoppenbalk, meldingen en ankerscroll schuiven mee met de statusbalk ({cs(pg,'#sc','top')}, {cs(pg,'#toasts','top')}, {cs(pg,'html','scroll-padding-top')})")
    go(pg,'#/short'); ok(pg.evaluate("document.documentElement.scrollHeight<=window.innerHeight+1"),"A15 korte pagina scrolt niet onnodig"); ctx.close()
    ctx,pg=newpage(b,390,844,qs='sat=0'); a=rect(pg,'.me'); ok(abs(a['t']-14)<=1.5,f"A16 zonder statusbalk-zone (nieuwe installatie / desktop) blijft alles 14px van boven ({round(a['t'])}px): geen dubbele ruimte"); ctx.close()
    # ================================================================ B. layout.js
    for theme,exp in [('light','#F1F0E9'),('dark','#080C09')]:
        ctx,pg=newpage(b,theme=theme); ok(pg.evaluate("document.querySelector('meta[name=theme-color]').content").upper()==exp,f"B1 theme-color = paginakleur bij laden ({theme}: {exp})"); ctx.close()
    ctx,pg=newpage(b); pg.evaluate("MV.act.toggleTheme()"); pg.wait_for_timeout(120); ok(pg.evaluate("document.querySelector('meta[name=theme-color]').content").upper()=='#080C09',"B2 themawissel → theme-color volgt direct"); pg.evaluate("document.querySelector('meta[name=theme-color]').content='#123456'; MV.layout.syncThemeColor()"); ok(pg.evaluate("document.querySelector('meta[name=theme-color]').content").upper()=='#080C09',"B3 een overschreven theme-color wordt weer gelijkgetrokken"); ctx.close()
    cases=[("iPhone-app met oude statusbalk (zone 47px)",IPHONE_UA,True,47,True),("iPhone-app zonder zone (nieuwe installatie)",IPHONE_UA,True,0,False),("iPhone in Safari-tab",IPHONE_UA,False,47,False),("desktop",None,False,47,False),("iPad-app met oude statusbalk (24px)",IPAD_UA,True,24,True)]
    for nm,ua,sa,sat,exp in cases:
        ctx,pg=newpage(b,390,844,qs=f'sat={sat}',ua=ua,standalone=sa); go(pg,'#/settings'); n=pg.locator('[data-ext=reinstall]').count(); ok((n==1)==exp,f"B4 hint 'opnieuw installeren': {nm} → {'zichtbaar' if n else 'verborgen'}"); ctx.close()
    ctx,pg=newpage(b,390,844,qs='sat=47',ua=IPHONE_UA,standalone=True); go(pg,'#/settings'); txt=pg.inner_text('[data-ext=reinstall]'); ok('Netter bovenaan' in txt and 'donkere waas' in txt and 'logt opnieuw in' in txt and pg.evaluate("document.querySelector('[data-ext=reinstall]').previousElementSibling.classList.contains('profile-head')"),"B5 hint staat direct onder de profielkaart met uitleg dat je opnieuw inlogt")
    pg.evaluate("MV.render({keepScroll:true});MV.render({keepScroll:true})"); ok(pg.locator('[data-ext=reinstall]').count()==1,"B6 niet dubbel na herhaald tekenen")
    pg.click('[data-ext=reinstall] [data-act=iosHelp]'); pg.wait_for_selector('#modal .ios'); ok(pg.locator('#modal .ios-step').count()==4,"B7 'Laat zien hoe' opent de installatie-uitleg (4 stappen)"); pg.evaluate("MV.act.closeModal()")
    pg.click('[data-act=reinstallDismiss]'); ok(pg.locator('[data-ext=reinstall]').count()==0 and pg.evaluate("localStorage.getItem('mv.reinstall.dismiss')")=='1',"B8 'Later' sluit de hint en onthoudt dat"); pg.reload(); pg.wait_for_selector('#view'); go(pg,'#/settings'); ok(pg.locator('[data-ext=reinstall]').count()==0,"B9 na herladen blijft de hint weg"); ctx.close()
    # ================================================================ C. gewasiconen
    ctx,pg=newpage(b,1200,900,extra="window.__today='2027-05-10';",qs='sat=0'); 
    ids=json.dumps(list(ID_SPECIES.items())); 
    ok(pg.evaluate("""(pairs)=>pairs.every(([id,sp])=>MV.cropIcons.has({id,species:sp}))""",list(ID_SPECIES.items())),"C1 alle 50 standaardgewassen hebben een icoon")
    ok(pg.evaluate("""()=>{const keys=Object.keys(MV.cropIcons.draw);const bad=[];const dp=new DOMParser();const all=keys.map(k=>[k,MV.cropIcons.draw[k]()]).concat(Object.entries(MV.cropIcons.byId).map(([id,v])=>['var:'+id,MV.cropIcons.draw[v[0]](v[1])]));
      all.forEach(([k,s])=>{const d=dp.parseFromString(s,'image/svg+xml');if(d.querySelector('parsererror'))bad.push(k+':xml');if(/NaN|undefined|null/.test(s))bad.push(k+':waarde');if(d.querySelectorAll('path,circle,ellipse,rect,g').length<3)bad.push(k+':leeg')});return bad.length?bad:true}"""),"C2 alle SVG's (basis + varianten) zijn geldige XML zonder NaN/undefined en bevatten vormen")
    ok(pg.evaluate("()=>{const m=new Set(Object.keys(MV.cropIcons.draw).map(k=>MV.cropIcons.draw[k]()));return m.size===Object.keys(MV.cropIcons.draw).length}"),"C3 elk basis-icoon ziet er anders uit (geen dubbelen)")
    ok(pg.evaluate("()=>MV.cropIcons.svgFor('courgette-geel')!==MV.cropIcons.svgFor('courgette-groen')&&MV.cropIcons.svgFor('meloen-galia')!==MV.cropIcons.svgFor('meloen-cantaloupe')&&MV.cropIcons.svgFor('sla-lollo-rossa')!==MV.cropIcons.svgFor('sla-lollo-bionda')&&MV.cropIcons.svgFor('paprika-hete-peper')!==MV.cropIcons.svgFor('paprika-rode-blok')&&MV.cropIcons.svgFor('pompoen-fles')!==MV.cropIcons.svgFor('pompoen-oranje')"),"C4 varianten (kleur/vorm) verschillen: geel/groen courgette, galia/cantaloupe, lollo rossa/bionda, hete peper, butternut")
    go(pg,'#/home'); chips=pg.locator('.chip.crop'); ok(chips.count()==6 and pg.locator('.chip.crop .cico').count()==5 and pg.locator('.chip.crop .em:not(.has-ico)').count()==1,"C5 Home-chips: 5 gewassen krijgen een SVG; het zelf toegevoegde gewas houdt zijn emoji")
    ok(pg.evaluate("(a)=>{const f="+SAME+";return f(document.querySelector('.chip.crop[href=\"#/crop/tomaat-rond\"] .cico'),a)}","tomaat-rond"),"C6 de tomaat-chip bevat precies het tomaat-icoon")
    txt=pg.evaluate("document.querySelector('#view .card .chips').innerText"); ok('🍅' not in txt and '🥬' not in txt and '🌸' in txt,"C7 de emoji van vervangen gewassen is uit de tekst verdwenen; de eigen emoji blijft ("+txt.replace('\n',' ')+")")
    ok(pg.locator('.row-em .cico').count()==3,"C8 zaaiadvies (row-em): 3 iconen")
    go(pg,'#/start'); ok(pg.locator('.crop-card .cico').count()==9 and pg.locator('.crop-card .em:not(.has-ico)').count()==1,"C9 Nieuwe plant (crop-card[data-crop]): 9 iconen")
    amb=pg.evaluate("()=>{const f="+SAME+";const q=(id)=>document.querySelector('[data-crop=\"'+id+'\"] .cico');const a=q('boerenkool'),b=q('sla-boter'),c=q('radijs'),d=q('prei-herfst');return [a.innerHTML!==b.innerHTML,c.innerHTML!==d.innerHTML,f(a,'boerenkool'),f(b,'sla-boter'),f(c,'radijs'),f(d,'prei-herfst')]}"); ok(all(amb),"C10 dubbelzinnige emoji (🥬 = sla én boerenkool, 🌱 = radijs én prei) krijgen het juiste, verschillende icoon")
    go(pg,'#/discover'); pg.evaluate("location.hash='#/catalog'"); 
    pg.evaluate("MV.views.discover=MV.views.catalog; location.hash='#/discover'; MV.render()"); pg.wait_for_timeout(150); ok(pg.locator('.cc-em .cico').count()==9,"C11 Ontdek (cc-em): 9 iconen")
    go(pg,'#/crop/boerenkool'); pg.wait_for_timeout(120); ok(pg.locator('.hero-em .cico').count()==1 and pg.evaluate("(a)=>{const f="+SAME+";return f(document.querySelector('.hero-em .cico'),a)}",'boerenkool'),"C12 gewaspagina (hero-em): icoon via de adres-id")
    pg.evaluate("MV.views.seedspage=MV.views.seeds"); go(pg,'#/seeds'); ok(pg.locator('.seed-ic .cico').count()==1 and pg.evaluate("(a)=>{const f="+SAME+";return f(document.querySelector('.seed-ic .cico'),a)}",'courgette-geel'),"C13 zaaddoos (seed-ic): icoon via de Starten-link")
    go(pg,'#/garden'); ok(pg.locator('.plant-card .cico').count()==3,"C14 plantkaarten: icoon via de plant → gewas"); go(pg,'#/plant/p3'); ok(pg.locator('.ph-head .cico').count()==1 and pg.evaluate("(a)=>{const f="+SAME+";return f(document.querySelector('.ph-head .cico'),a)}",'paprika-hete-peper'),"C15 plantpagina: icoon bij de gewasnaam")
    go(pg,'#/insights'); pg.wait_for_timeout(200)
    ok(pg.locator('.g-label .cico').count()==3 and pg.locator('.wheel-leg a .cico').count()==3,"C16 tijdlijn-labels en seizoenswiel-legenda: 3 + 3 iconen")
    ok('🍅' not in pg.inner_text('.wheel-leg') and 'Tommie' in pg.inner_text('.wheel-leg'),"C17 legenda: emoji weg, plantnaam blijft ("+pg.inner_text('.wheel-leg').replace('\n',' ')+")")
    ok(pg.locator('.net .n-ico').count()==3 and pg.evaluate("[...document.querySelectorAll('.net .n-em')].every(e=>e.style.display==='none')") and pg.evaluate("(()=>{const s=document.querySelector('.net .n-ico');const c=s.parentElement.querySelector('circle');return Math.abs(+s.getAttribute('x')+12-c.getAttribute('cx'))<0.1&&Math.abs(+s.getAttribute('y')+12-c.getAttribute('cy'))<0.1})()"),"C18 buren-netwerk: SVG-icoon midden in elke cirkel, emoji-tekst verborgen")
    cols=pg.evaluate("[...document.querySelectorAll('.hchart .hc-col')].map(c=>c.querySelectorAll('.hc-em .cico').length)"); ok(sum(cols)>=3 and pg.evaluate("!document.querySelector('.hchart').innerText.includes('🍅')") ,f"C19 oogstverwachting: herberekend met echte gewassen i.p.v. de losse emoji's ({cols})")
    ok(pg.evaluate("document.querySelectorAll('.cico .cico').length")==0,"C20 geen geneste iconen")
    n1=pg.locator('.cico').count(); pg.evaluate("MV.render({keepScroll:true});MV.render({keepScroll:true})"); pg.wait_for_timeout(150); ok(pg.locator('.cico').count()==n1,"C21 herhaald tekenen verandert niets (idempotent)")
    go(pg,'#/admin'); ok(pg.locator('.tbl tbody tr td:first-child .cico').count()==10 or pg.locator('.tbl tbody tr td:first-child .cico').count()==9,f"C22 beheer-tabel: eerste kolom toont iconen ({pg.locator('.tbl tbody tr td:first-child .cico').count()})")
    ok('🍅' in pg.inner_text('option') and pg.input_value('#emoji-in')=='🍅',"C23 keuzelijsten en invoervelden blijven de emoji gebruiken (bewerken/opslaan raakt de gegevens niet)")
    ok(pg.evaluate("MV.store.crops.every(c=>c.emoji.length>0)")and pg.evaluate("MV.store.crop('tomaat-rond').emoji")=='🍅',"C24 de gegevens zelf (crop.emoji) zijn ongewijzigd")
    go(pg,'#/start'); pg.evaluate("document.getElementById('crop-list').innerHTML='<div class=\"crop-grid\"><button class=\"crop-card\" data-crop=\"tomaat-rond\"><span class=\"em\">🍅</span><b>nieuw</b></button></div>'"); pg.wait_for_timeout(150); ok(pg.locator('#crop-list .cico').count()==1,"C25 dynamisch ververste lijsten (zoeken/filteren, zonder nieuwe render) krijgen ook direct iconen (MutationObserver)")
    go(pg,'#/testlab'); pg.wait_for_selector('[data-ext=icons]'); ok(pg.locator('.ico-cell').count()==10 and pg.locator('.ico-cell .cico svg').count()==9 and 'Zelf toegevoegd' in pg.inner_text('[data-ext=icons] .note') and '9 van 10' in pg.inner_text('[data-ext=icons] p'),"C26 Testlab → Gewasiconen: overzicht van alle gewassen, '9 van 10', ontbrekende benoemd")
    ctx.close()
    ctx,pg=newpage(b,1200,900,extra="localStorage.setItem('mv.icons','emoji');"); go(pg,'#/home'); ok(pg.locator('.chip.crop .cico').count()==0 and '🍅' in pg.evaluate("document.querySelector('#view .chips').innerText") and pg.evaluate("MV.cropIcon({id:'tomaat-rond',species:'tomaat',emoji:'🍅'})").count('<svg')==0,"C27 schakelaar 'Emoji gebruiken': geen SVG meer, emoji blijven")
    go(pg,'#/testlab'); ok(pg.locator('[data-ext=icons] input[type=checkbox]').is_checked(),"C28 schakelaar staat aan wanneer emoji-modus actief is"); ctx.close()
    # ================================================================ D. teksten + kleine logica
    ctx,pg=newpage(b); T=lambda k,pp=None,l='nl': pg.evaluate("([k,p,l])=>{MV.i18n.lang=l;return MV.i18n.t(k,p)}",[k,pp,l])
    ok('laatste nachtvorst' in T('tour.s4.p') and 'niet vóór de nachtvorst' not in T('tour.s4.p') and 'last night frost' in T('tour.s4.p',None,'en'),"D1 rondleiding stap 4 klopt met de planning (alleen uitplanten wacht op de vorst)")
    ok('50 gewassen' not in T('tour.s5.p') and '50 crops' not in T('tour.s5.p',None,'en') and 'meldingen aan' not in T('tour.s8.p') and 'notifications' not in T('tour.s8.p',None,'en'),"D2 stap 5 noemt geen vast aantal meer; stap 8 belooft geen meldingen meer")
    ok('zolang de app open is' in T('notif.desc') and 'while the app is open' in T('notif.desc',None,'en'),"D3 meldingen-uitleg beschrijft wat er echt is (alleen zolang de app open is)")
    ok('10 liter' not in T('tip.balcony') and 'Potmaat' in T('tip.balcony') and '10 litres' not in T('tip.balcony',None,'en') and 'Pot size' in T('tip.balcony',None,'en'),"D4 balkon-tip spreekt de potmaat per gewas niet meer tegen")
    ok(T('tip.sow',{'depth':0,'temp':'15-20'}).startswith('Strooi het zaad op de grond') and T('tip.sow',{'depth':0.2,'temp':'20-25'}).startswith('Strooi') and T('tip.sow',{'depth':0.5,'temp':'20-25'})=='Zaai 0.5 cm diep in zaaigrond, houd vochtig en warm (20-25 °C).' and T('tip.sow',{'depth':1,'temp':'8'}).startswith('Zaai 1 cm diep') and T('tip.sow',{'depth':0,'temp':'15'},'en').startswith('Scatter the seed'),"D5 'Zaai 0 cm diep' is weg: lichtkiemers (≤ 0,2 cm) → 'strooi op de grond'; andere dieptes ongewijzigd (NL/EN)")
    ok(T('tip.sow',None)=='Zaai {depth} cm diep in zaaigrond, houd vochtig en warm ({temp} °C).',"D6 zonder parameters werkt t() ongewijzigd (geen crash)")
    for lang,ua in [('nl',IPHONE_UA),('nl',IPAD_UA)]:
        ctx2,pg2=newpage(b,390,844,ua=ua); pg2.evaluate("localStorage.removeItem('mv.iosTab')"); pg2.evaluate("MV.act.iosHelp()"); html=pg2.inner_text('#modal'); tab=pg2.evaluate("document.querySelector('.ios-tabs .on').dataset.tab")
        if 'iPad' in ua: ok(tab=='ipad' and 'Meer weergeven' in html and '⋯' not in html,"D7 iPad (UA): opent op het iPad-tabblad: Deel → Meer weergeven → Zet op beginscherm")
        else: ok(tab=='iphone' and '⋯' in html and 'Zet op beginscherm' in html and 'Wijzig acties' in html and 'Open als web-app' in html and 'Voeg toe' in html,"D8 iPhone (UA): ⋯ → Deel → Zet op beginscherm → Open als web-app → Voeg toe (+ Wijzig acties)")
        ctx2.close()
    ctx2,pg2=newpage(b,390,844,ua=IPHONE_UA); pg2.evaluate("MV.act.iosHelp()"); ok(pg2.locator('#modal .tg.on').count()==1 and pg2.locator('#modal .ios-n').all_inner_texts()==['1','2','3','4'],"D9 uitleg: genummerde stappen met schakelaar-voorbeeld bij 'Open als web-app'")
    pg2.click('[data-act=iosTab][data-tab=ipad]'); pg2.wait_for_timeout(100); ok('Meer weergeven' in pg2.inner_text('#modal') and pg2.evaluate("localStorage.getItem('mv.iosTab')")=='ipad' and pg2.locator('#modal').count()==1,"D10 tabblad wisselen toont de iPad-stappen en onthoudt de keuze")
    pg2.evaluate("MV.i18n.lang='en'; MV.act.iosHelp()"); ok('Add to Home Screen' in pg2.inner_text('#modal') and 'View More' in pg2.inner_text('#modal'),"D11 Engelse uitleg"); ctx2.close()
    ok(T('ios.s1')=='Tik in Safari op de deel-knop',"D12 oude sleutels blijven bestaan (niets gaat stuk als iets ze nog gebruikt)")
    go(pg,'#/settings'); rows=pg.locator('[data-ext=pers] .row'); ok(rows.count()==2 and 'Deel je voortgang' in rows.nth(0).inner_text() and 'Rondleiding' in rows.nth(1).inner_text() and pg.locator('.pers-actions [data-act=editProfile]').count()==1,"D13 Profiel: dubbele rij 'Profiel aanpassen' weg; knop 'Aanpassen' in de profielkaart blijft")
    pg.evaluate("MV.render({keepScroll:true});MV.render({keepScroll:true})"); ok(pg.locator('[data-ext=pers] .row').count()==2,"D14 blijft 2 rijen na herhaald tekenen")
    go(pg,'#/plant/p1'); pg.evaluate("MV.S.plantTab='diary'"); pg.evaluate("MV.render({keepScroll:true})"); ok(pg.evaluate("MV.S.plantTab")=='diary',"D15 dezelfde plant opnieuw tekenen (bv. na een check-in) houdt het gekozen tabblad")
    go(pg,'#/plant/p2'); ok(pg.evaluate("MV.S.plantTab")=='plan',"D16 een andere plant opent op 'Plan'"); pg.evaluate("MV.S.plantTab='know'"); go(pg,'#/home'); go(pg,'#/plant/p2'); ok(pg.evaluate("MV.S.plantTab")=='plan',"D17 plant verlaten en weer openen → 'Plan'")
    go(pg,'#/testlab'); st=pg.evaluate("[...document.querySelectorAll('details.story')].map(d=>d.textContent)"); ok('“Plant starten” werkt' in st[0] and 'Start deze plant' not in st[0] and '“Laad voorbeeldtuin”' in st[1] and '“Wis mijn plantdata”' in st[1],"D18 Testlab-verhaal verwijst naar de echte knopnaam 'Plant starten'; andere verhalen onaangeroerd")
    pg.evaluate("MV.i18n.lang='en'; MV.render()"); pg.evaluate("document.querySelector('details.story p.ok').textContent='All fine; “Start this plant” works.'; delete document.querySelector('details.story').dataset.fixed; MV.render({keepScroll:true})"); ctx.close()
    # ================================================================ E. tekstcontrole
    ctx,pg=newpage(b,1200,900); go(pg,'#/testlab'); pg.wait_for_selector('[data-ext=textcheck]'); 
    res=pg.evaluate("MV.textcheck.run({noTour:true}).then(r=>r.map(x=>({id:x.id,level:x.level,n:x.items.length,items:x.items})))"); R={r['id']:r for r in res}
    ok(R['parity']['level']=='ok' and R['hygiene']['level']=='ok' and R['retired']['level']=='ok' and R['facts']['level']=='ok',"E1 op de (gecorrigeerde) basisteksten melden pariteit, hygiëne, verouderde namen en feiten niets")
    ok(R['labels']['level']=='ok',"E2 alle “genoemde knoppen” in uitleg en Testlab-verhalen bestaan"+(' – '+str(R['labels']['items'][:3]) if R['labels']['items'] else ''))
    cd=R['crops']['items']; ok(any('Rucola' in x and '3-4 weken' in x and '35 dagen' in x for x in cd) and not any('Knoflook' in x for x in cd),"E3 kennisbank: 'Rucola – 3-4 weken tot oogst' tegenover 35 dagen wordt gevonden; knoflook ('oktober' ∈ zaaimaanden) niet ("+str(len(cd))+" melding)")
    pl=R['plan']['items']; ok(any('Prei – Herfst' in x for x in pl) and any('Boerenkool' in x for x in pl) and not any('Tomaat' in x or 'Radijs' in x for x in pl),"E4 planning vs kalender: prei (maart → juli, kalender sep–nov) en boerenkool gevonden; tomaat/radijs niet")
    ok(R['icons']['level']=='warn' and any('Zelf toegevoegd' in x for x in R['icons']['items']),"E5 icoon-controle noemt het gewas zonder icoon")
    # opzettelijk foute teksten → moeten worden gevonden
    pg.evaluate("""MV.i18n.extend({'hint.bad1':'Tik op “Bestaat niet” en klaar.','tour.nlonly':'alleen NL','tour.old':'Open de Plantendokter  nu','tip.ph':'Een {x} test.','tour.s2.dubbel':' spatie ','tour.noend':'Dit is een lange uitlegtekst zonder leesteken aan het einde die dus afgekeurd wordt','hint.undef':'Waarde undefined hier','tour.cnt':'Kennisbank met 49 gewassen en meer.'},{'hint.bad1':'Tap “Nope” to continue.','tour.entje':'only EN','tip.ph':'A {y} test.'})""")
    res=pg.evaluate("MV.textcheck.run({noTour:true}).then(r=>r.map(x=>({id:x.id,level:x.level,items:x.items})))"); R={r['id']:r for r in res}; J=lambda k:' | '.join(R[k]['items'])
    ok('EN mist: tour.nlonly' in J('parity') and 'NL mist: tour.entje' in J('parity') and 'Placeholders verschillen: tip.ph' in J('parity') and R['parity']['level']=='err',"E6 pariteit: ontbrekende vertaling (NL én EN) en afwijkende placeholders worden gevonden")
    ok('hint.bad1: “Bestaat niet”' in J('labels') and 'hint.bad1: “Nope”' in J('labels') and R['labels']['level']=='err',"E7 genoemde knop die niet bestaat wordt gevonden (NL én EN)")
    ok('tour.old: “Plantendokter” → gebruik “Planten scanner”' in J('retired'),"E8 verouderde naam 'Plantendokter' wordt gevonden")
    ok('dubbele spatie: tour.old' in J('hygiene') and 'zonder leesteken: tour.noend' in J('hygiene') and 'undefined' in J('hygiene') and 'spatie aan begin/eind: tour.s2.dubbel' in J('hygiene'),"E9 kapotte teksten: dubbele spaties, zin zonder leesteken, 'undefined', spaties aan de rand")
    ok('tour.cnt noemt 49 gewassen, er zijn er 10' in J('facts'),"E10 vast aantal in een tekst dat niet klopt met de gewassen wordt gevonden")
    pg.evaluate("MV.i18n.DEF.nl['hint.harden']='Duur: ongeveer 14 dagen.'"); res=pg.evaluate("MV.textcheck.facts()"); ok(any('14 dagen' in x and '10 dagen' in x for x in res['items']),"E11 'afharden: 14 dagen' tegenover de planning (10 dagen) wordt gevonden"); pg.evaluate("MV.i18n.DEF.nl['hint.harden']='Duur: ongeveer 10 dagen.'")
    # Testlab-verhaal met oude knopnaam → labels-check
    pg.evaluate("document.querySelector('details.story p.ok').textContent='Werkt; “Start deze plant” werkt.'"); res=pg.evaluate("MV.textcheck.labels()"); ok(any('Testlab-verhaal: “Start deze plant”' in x for x in res['items']),"E12 oude knopnaam in een Testlab-verhaal wordt gevonden (de fout die ik zelf had gemaakt)")
    # tour
    pg.evaluate("MV.i18n.lang='nl';location.hash='#/testlab'"); pg.wait_for_timeout(150); before=pg.evaluate("location.hash"); res=pg.evaluate("MV.textcheck.tour()"); ok(res['level']=='ok' and pg.evaluate("location.hash")==before,"E13 rondleiding-controle: alle stappen vinden hun knop en de app keert terug naar het Testlab ("+str(res['items'])+")")
    pg.evaluate("document.head.insertAdjacentHTML('beforeend','<style id=hide>.dock .fab,.side-sos{display:none!important}</style>')"); res=pg.evaluate("MV.textcheck.tour()"); ok(res['level']=='err' and any('s7' in x for x in res['items']),"E14 verdwijnt een knop (hier: de scanner-knop), dan meldt de controle welke rondleidingsstap het doel mist"); pg.evaluate("document.getElementById('hide').remove()")
    # UI
    pg.evaluate("window.__clip='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async(t)=>{window.__clip=t}},configurable:true})")
    pg.click('[data-act=tcRun]'); pg.wait_for_selector('.tc-group',timeout=15000); pg.wait_for_timeout(300)
    ok(pg.locator('.tc-group').count()==9 and pg.locator('.tc-err').count()>=1 and pg.locator('.tc-err[open]').count()>=1 and 'fout' in pg.inner_text('.tc-sum'),"E15 knop 'Controleer teksten': 9 onderdelen, fouten uitgeklapt, samenvatting met aantallen")
    ok(pg.locator('#tc-copy').is_visible(),"E16 'Kopieer rapport' verschijnt na de controle"); pg.click('#tc-copy'); pg.wait_for_function("window.__clip.length>0"); clip=pg.evaluate("window.__clip"); ok('Tekstcontrole v2.4.0' in clip and '[ERR] NL en EN hebben dezelfde teksten' in clip and '  - EN mist: tour.nlonly' in clip,"E17 rapport is platte tekst met versie, niveaus en regels (om door te sturen)")
    pg.click('[data-act=tcRun]'); pg.wait_for_selector('.tc-group'); pg.wait_for_timeout(200); ok(pg.locator('[data-ext=textcheck]').count()==1 and pg.locator('.tc-group').count()==9,"E18 opnieuw draaien: geen dubbele resultaten")
    pg.evaluate("MV.i18n.lang='en'; MV.render({keepScroll:true})"); pg.click('[data-act=tcRun]'); pg.wait_for_selector('.tc-group'); ok('NL and EN have the same texts' in pg.inner_text('[data-ext=textcheck]') and 'Check texts' in pg.inner_text('[data-ext=textcheck]'),"E19 Engelse weergave"); ctx.close()
    # ================================================================ F. pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read()
    ok('apple-mobile-web-app-status-bar-style"' not in idx.replace('<!--','').split('-->')[-1] and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"F1 index.html: de meta-tag apple-mobile-web-app-status-bar-style (black-translucent) is verwijderd")
    files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); ok(len(files)==len(set(files)),"F2 index.html laadt geen bestand dubbel")
    missing=[f for f in files if f not in sw]; ok(not missing,"F3 elk bestand uit index.html staat in de offline-lijst van sw.js "+str(missing))
    ok(all(os.path.exists(os.path.join(ROOT,f)) for f in files if f in ('js/version.js','js/i18n6.js','js/layout.js','js/cropicons.js','js/tweaks2.js','js/textcheck.js','css/ext4.css')),"F4 alle nieuwe bestanden bestaan")
    order=[files.index(x) for x in ['js/app.js','js/tweaks.js','js/i18n6.js','js/layout.js','js/cropicons.js','js/tweaks2.js','js/textcheck.js']]; ok(order==sorted(order),"F5 laadvolgorde: nieuwe bestanden ná de bestaande (zij overschrijven/vullen aan)")
    ok('v: \'2.4.0\'' in open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read() and 'moestuin-v7' in sw and idx.count('?v=2.4.0')>=len(files),"F6 versienummer 2.4.0 overal; cache 'moestuin-v7'")
    ok(json.load(open(os.path.join(ROOT,'manifest.webmanifest')))['theme_color']=='#F1F0E9',"F7 manifest: theme/background-kleur = paginakleur")
    ctx,pg=newpage(b); for_k=[]; go(pg,'#/settings'); go(pg,'#/testlab'); go(pg,'#/start'); miss=pg.evaluate("[...(window.__missing||[])]"); ok(not miss,"F8 geen ontbrekende tekstsleutels tijdens de tests "+str(miss)); ctx.close()
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
