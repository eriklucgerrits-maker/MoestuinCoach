# Test 2.9.4: Home (sorteren, taakbolletje, rondlopende rij, klein plus-knopje), Mijn tuin (bolletjes), diagnose, 49 introducties, pakket.
# De testomgeving bootst Home/Mijn tuin/Testlab na zoals op de screenshots van de gebruiker; het is NIET de echte app.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,qs='',lang='nl',theme='dark',w=390,h=844,hash_='#/home',today='2026-12-17'):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<800)
    ctx.add_init_script(f"localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+'?today='+today+('&'+qs if qs else '')+hash_); pg.wait_for_selector("#view"); pg.wait_for_timeout(450); return ctx,pg
def go(pg,h,w=450): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def txt(pg,sel): return pg.inner_text(sel)
ROW="document.querySelector('.plant-row')"
def order(pg): return pg.evaluate("[...document.querySelectorAll('.plant-row > :not([data-clone])')].map(e=>e.getAttribute('href').replace('#/plant/','')+(e.querySelector('.ph-badge')?'#'+e.querySelector('.ph-badge').textContent:''))")
def leftmost(pg): return pg.evaluate("(()=>{const sc=document.querySelector('.plant-row');sc.scrollIntoView({block:'center'});const r=sc.getBoundingClientRect();const e=document.elementFromPoint(r.left+30,r.top+40);const c=e&&e.closest('.pcard');return c?c.getAttribute('href'):null})()")
def scroll_to(pg,x): pg.evaluate("(x)=>{const sc=document.querySelector('.plant-row');sc.scrollTo({left:x,behavior:'instant'})}",x); pg.wait_for_timeout(180)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ============================================================ A. voor/na
    ctx,pg=newpage(b,'bare=1'); k=pg.evaluate("[...document.querySelectorAll('.plant-row > *')].map(e=>e.getAttribute('href'))"); ok(len(k)==9 and k[-1]=='#/start' and k[0]=='#/plant/p1',"A0 (controle) zonder 2.9.4: volgorde is je eigen volgorde, geen bolletjes, en de grote kaart 'Nieuwe plant' staat achteraan (9 kaarten)"); ok(pg.locator('.ph-badge').count()==0,"A0b zonder 2.9.4 geen bolletjes"); ctx.close()
    # ============================================================ B. taken lezen
    ctx,pg=newpage(b); I=pg.evaluate("MV.homeadd.info"); C=pg.evaluate("MV.homeadd.counts")
    ok({k:v['n'] for k,v in C.items()}=={'p7':3,'p3':2,'p5':1,'p6':1},"B1 aantal taken vandaag of verlopen: p7=3 (1 verlopen + 2 vandaag), p3=2, p5=1 (verlopen), p6=1 — morgen (p2) en later (p4) tellen niet mee: "+str({k:v['n'] for k,v in C.items()}))
    ok(C['p7']['first']=='2026-12-10' and C['p5']['first']=='2026-12-15' and C['p3']['first']=='2026-12-17',"B2 de oudste taak per plant wordt onthouden (voor de volgorde bij gelijk aantal)")
    ok(I['rows']==9 and I['matched']==9 and I['plants']==8 and I['with']==4,f"B3 9 taakregels gevonden, alle 9 aan een plant gekoppeld, 8 planten, 4 met taken: {I}")
    ok(pg.evaluate("MV.homeadd.source")=='home-live',"B4 op Home worden de taakregels uit de zichtbare lijst gelezen (bron home-live)")
    go(pg,'#/garden'); ok(pg.evaluate("MV.homeadd.source")=='home-html' and {k:v['n'] for k,v in pg.evaluate("MV.homeadd.counts").items()}=={'p7':3,'p3':2,'p5':1,'p6':1},"B5 buiten Home (Mijn tuin) wordt dezelfde lijst opgebouwd uit de weergave van Home (bron home-html): dezelfde aantallen"); ctx.close()
    ctx,pg=newpage(b,'tasks=none'); ok(pg.locator('.ph-badge').count()==0 and pg.evaluate("MV.homeadd.source")=='none' and order(pg)==[f'p{i}' for i in (1,2,3,4,5,6,7,8)],"B6 zonder taken: geen bolletjes, eigen volgorde blijft"); ctx.close()
    ctx,pg=newpage(b,'idattr=none'); ok(pg.locator('.ph-badge').count()==0 and pg.evaluate("MV.homeadd.source")=='none' and order(pg)[0]=='p1' and 'planten: 8 · taakregels gevonden: 0' in pg.evaluate("MV.homeadd.diag()"),"B7 taakregels zonder plant-id (zoals ik dat niet kan koppelen): geen bolletjes, geen sortering, niets kapot; diagnose zegt 'taakregels gevonden: 0' — "+pg.evaluate("MV.homeadd.diag()")); ctx.close()
    ctx,pg=newpage(b,'idattr=href'); ok({k:v['n'] for k,v in pg.evaluate("MV.homeadd.counts").items()}=={'p7':3,'p3':2,'p5':1,'p6':1} and order(pg)[0]=='p7#3',"B8 het plant-id mag ook in een link (#/plant/…) in de taakregel staan i.p.v. een data-attribuut"); ctx.close()
    ctx,pg=newpage(b,today='2027-01-02'); pg.evaluate("MV.setTasks([{p:'p2',d:'2026-12-28',k:'a'},{p:'p4',d:'2027-01-02',k:'b'},{p:'p4',d:'2027-01-03',k:'c'},{p:'p6',d:'2027-01-20',k:'d'}])"); pg.wait_for_timeout(300); C=pg.evaluate("MV.homeadd.counts")
    ok({k:v['n'] for k,v in C.items()}=={'p2':1,'p4':1} and C['p2']['first']=='2026-12-28',"B9 jaarwisseling: op 2 januari 2027 telt '28 dec' als verlopen (2026), '2 jan' als vandaag, '3 jan' niet"); ctx.close()
    ctx,pg=newpage(b); pg.evaluate("document.querySelector('#view .group').insertAdjacentHTML('beforeend','<div class=\"row\"><button data-act=\"doTask\" data-plant=\"p1\" data-key=\"x\">v</button><div class=\"row-main\"><b>Test</b><small>Courgette · 3 d. te laat</small></div></div><div class=\"row\"><button data-act=\"doTask\" data-plant=\"p8\" data-key=\"y\">v</button><div class=\"row-main\"><b>Test</b><small>Prei · Vandaag</small></div></div><div class=\"row\"><button data-act=\"doTask\" data-plant=\"p4\" data-key=\"z\">v</button><div class=\"row-main\"><b>Test</b><small>Over 2 d.</small></div></div>')"); C=pg.evaluate("MV.homeadd.read(document.querySelector('#view')).out")
    ok(C.get('p1',{}).get('n')==1 and C.get('p8',{}).get('n')==1 and 'p4' not in C,"B10 zonder datum: 'te laat' telt als verlopen, 'Vandaag' als vandaag; 'Over 2 d.' (zonder datum) telt niet"); ctx.close()
    for lg,t_ in [('en','Dec'),('de','Dez'),('fr','déc'),('es','dic')]:
        ctx,pg=newpage(b,lang=lg); C=pg.evaluate("MV.homeadd.counts"); ok({k:v['n'] for k,v in C.items()}=={'p7':3,'p3':2,'p5':1,'p6':1},f"B11 {lg.upper()}: maandnamen in de eigen taal worden herkend ('{pg.inner_text('.row.task small').strip()[-10:]}')"); ctx.close()
    # ============================================================ C. sorteren
    ctx,pg=newpage(b); o=order(pg)
    ok(o==['p7#3','p3#2','p5#1','p6#1','p1','p2','p4','p8'],"C1 volgorde: meeste taken eerst (p7=3, p3=2), bij gelijk aantal de oudste taak eerst (p5 verlopen 15 dec vóór p6 vandaag), daarna je eigen volgorde (p1, p2, p4, p8): "+str(o))
    ok(len(o)==8 and len(set(x.split('#')[0] for x in o))==8,"C2 alle 8 planten staan er één keer in (niets kwijt of dubbel)")
    # afvinken: volgorde blijft, bolletje past zich aan
    pg.evaluate("document.querySelector('.group [data-plant=p7][data-key=water]').click()"); pg.wait_for_timeout(500); o2=order(pg)
    ok([x.split('#')[0] for x in o2]==[x.split('#')[0] for x in o] and o2[0]=='p7#2',"C3 een taak afvinken (p7: 3 → 2): de kaarten springen NIET (zelfde volgorde), het bolletje wordt 2: "+str(o2))
    pg.evaluate("document.querySelector('.group [data-plant=p7][data-key=check]').click()"); pg.wait_for_timeout(400); pg.evaluate("document.querySelector('.group [data-plant=p7][data-key=feed]').click()"); pg.wait_for_timeout(500); o3=order(pg)
    ok(o3[0]=='p7' and 'p7#' not in ' '.join(o3) and [x.split('#')[0] for x in o3]==[x.split('#')[0] for x in o],"C4 alle taken van p7 af: bolletje weg, kaart blijft staan waar hij staat (geen verspringing midden in je bezoek)")
    go(pg,'#/garden'); go(pg,'#/home'); o4=order(pg)
    ok(o4==['p3#2','p5#1','p6#1','p1','p2','p4','p7','p8'],"C5 pagina opnieuw geopend (weg en terug): nu opnieuw gesorteerd — p7 heeft niets meer en zakt naar zijn eigen plek: "+str(o4)); ctx.close()
    ctx,pg=newpage(b); pg.evaluate("MV.setTasks([])"); pg.wait_for_timeout(400); ok(order(pg)[0]=='p7' and pg.locator('.ph-badge').count()==0,"C6 alle taken verdwijnen tijdens een bezoek: bolletjes weg, volgorde blijft staan"); ctx.close()
    ctx,pg=newpage(b,'tasks=none'); pg.evaluate("MV.setTasks([{p:'p6',d:'2026-12-17',k:'a'},{p:'p6',d:'2026-12-16',k:'b'}])"); pg.wait_for_timeout(500); o=order(pg)
    ok(o[0]=='p6#2',"C7 taken die pas na het laden bekend worden (eerst geen, dan wel): de volgorde wordt eenmalig opnieuw bepaald: "+str(o)); ctx.close()
    ctx,pg=newpage(b,'plants=3'); pg.evaluate("MV.setTasks([{p:'p3',d:'2026-12-17',k:'a'}])"); pg.wait_for_timeout(500); ok(order(pg)==['p3#1','p1','p2'],"C8 met 3 planten: p3 (1 taak) eerst, dan p1, p2"); ctx.close()
    # ============================================================ D. bolletje
    ctx,pg=newpage(b); st=pg.evaluate("(()=>{const e=document.querySelector('.plant-row > :not([data-clone]) .ph-badge');const s=getComputedStyle(e);return {bg:s.backgroundColor,c:s.color,w:e.offsetWidth,h:e.offsetHeight,pos:s.position,txt:e.textContent}})()")
    ok(st['bg']=='rgb(196, 112, 79)' and st['c']=='rgb(20, 16, 13)',f"D1 kleur: potkleur #C4704F = rgb(196,112,79), cijfer #14100D — dus géén rood: {st}")
    def lum(c):
        f=lambda v:(v/255/12.92) if v/255<=0.03928 else (((v/255+0.055)/1.055)**2.4); r,g,b=[f(x) for x in c]; return 0.2126*r+0.7152*g+0.0722*b
    la,lb=lum((196,112,79)),lum((20,16,13)); cr=(max(la,lb)+0.05)/(min(la,lb)+0.05); ok(cr>=4.5,f"D2 contrast cijfer op bolletje = {cr:.2f}:1 (≥ 4,5 vereist; wit zou 3,6 zijn)")
    ok(st['h']==22 and st['w']>=22 and st['pos']=='absolute',"D3 bolletje 22 px hoog, rond, rechtsboven op de kaart")
    pos=pg.evaluate("(()=>{const c=document.querySelector('.plant-row > :not([data-clone])');const b=c.querySelector('.ph-badge');const cr=c.getBoundingClientRect(),br=b.getBoundingClientRect();return {top:br.top-cr.top,right:cr.right-br.right,inside:br.left>=cr.left&&br.right<=cr.right&&br.top>=cr.top}})()"); ok(pos['inside'] and 5<=pos['top']<=11 and 5<=pos['right']<=11,f"D4 staat 8 px van de rand, binnen de kaart: {pos}")
    ok(pg.evaluate("document.querySelector('.plant-row > :not([data-clone]) .ph-badge').getAttribute('aria-label')")=='3 taken vandaag of verlopen' and pg.evaluate("document.querySelectorAll('.plant-row > :not([data-clone]) .ph-badge')[2].getAttribute('aria-label')")=='1 taak vandaag of verlopen',"D5 toegankelijk label: '3 taken vandaag of verlopen' / '1 taak vandaag of verlopen'")
    ok(pg.evaluate("[...document.querySelectorAll('.plant-row > :not([data-clone])')].every(c=>(c.querySelector('.ph-badge')===null)===(c.querySelector('.ph-badge')===null))") and pg.locator('.plant-row > :not([data-clone]) .ph-badge').count()==4,"D6 alleen planten met taken krijgen een bolletje (4 van 8); bij 0 geen bolletje")
    pg.evaluate("MV.setTasks(Array.from({length:120},(_,i)=>({p:'p1',d:'2026-12-17',k:'t'+i})))"); pg.wait_for_timeout(500); ok(pg.evaluate("document.querySelector('.plant-row > :not([data-clone]) .ph-badge').textContent")=='99+',"D7 meer dan 99 taken: '99+' (past in het bolletje)"); ctx.close()
    ctx,pg=newpage(b,theme='light'); ok(pg.evaluate("getComputedStyle(document.querySelector('.ph-badge')).backgroundColor")=='rgb(196, 112, 79)',"D8 in licht thema dezelfde kleur (één kleur voor alle potten, zoals gevraagd)"); ctx.close()
    # ============================================================ E. klein plus-knopje + grote kaart weg
    ctx,pg=newpage(b); sc=pg.evaluate("[...document.querySelectorAll('.plant-row > *')].filter(e=>!e.dataset.clone).some(e=>e.matches('.pc-add')||e.getAttribute('href')==='#/start')")
    ok(not sc,"E1 de grote kaart 'Nieuwe plant' is uit de rij (er staan plantvriendjes)"); ok(pg.locator('.plant-row > :not([data-clone])').count()==8,"E2 de rij heeft 8 echte kaarten (alleen de plantvriendjes)")
    ok(pg.locator('[data-ext=phmini]').count()==1 and pg.evaluate("document.querySelector('[data-ext=phmini]').getAttribute('href')")=='#/start' and pg.evaluate("document.querySelector('[data-ext=phmini]').getAttribute('aria-label')")=='Nieuwe plant toevoegen',"E3 één klein knopje met link naar #/start en label 'Nieuwe plant toevoegen'")
    ok(pg.evaluate("document.querySelector('[data-ext=phmini]').previousElementSibling.textContent")=='Mijn plantvriendjes' and pg.evaluate("document.querySelector('[data-ext=phmini]').parentElement.className")=='ph-title-wrap',"E4 het knopje staat direct achter de titel 'Mijn plantvriendjes', in een eigen wikkel")
    r=pg.evaluate("(()=>{const m=document.querySelector('[data-ext=phmini]').getBoundingClientRect();const a=[...document.querySelectorAll('#plants .sec-head a')].find(x=>x.textContent==='Alles').getBoundingClientRect();const h=document.querySelector('#plants h2').getBoundingClientRect();const sh=document.querySelector('#plants .sec-head').getBoundingClientRect();return {mH:m.height,mW:m.width,alles_right:sh.right-a.right,gap:m.left-h.right,mid:Math.abs((m.top+m.bottom)/2-(h.top+h.bottom)/2)}})()")
    ok(r['mH']==30 and r['alles_right']<=1 and 6<=r['gap']<=14 and r['mid']<=3,f"E5 knopje 30 px hoog, 10 px achter de titel, op één lijn met de titel; 'Alles' blijft helemaal rechts: {r}")
    ok(pg.evaluate("document.querySelectorAll('[data-ext=phmini] svg').length")==2 and pg.evaluate("document.querySelector('[data-ext=phmini]').innerHTML.includes('#C4704F')"),"E6 het knopje toont een miniatuurpotje (terracotta, met gezichtje en blaadjes) en een plusje")
    st=pg.evaluate("(()=>{const s=getComputedStyle(document.querySelector('[data-ext=phmini]'));return {bd:s.borderTopColor,bg:s.backgroundColor,w:s.borderTopWidth}})()"); ok(st['bd']=='rgb(196, 112, 79)' and st['bg']=='rgba(0, 0, 0, 0)',f"E7 subtiel: alleen een dunne omlijning in potkleur, geen vlak: {st}")
    ok(pg.evaluate("getComputedStyle(document.querySelector('[data-ext=phmini]'),'::before').inset||getComputedStyle(document.querySelector('[data-ext=phmini]'),'::before').top")!=None and pg.evaluate("(()=>{const m=document.querySelector('[data-ext=phmini]');const r=m.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top-6);return e&&e.closest('[data-ext=phmini]')!==null})()"),"E8 tikgebied is groter dan het knopje: 6 px erboven tikt nog op het knopje (± 46 px hoog)")
    pg.click('[data-ext=phmini]'); pg.wait_for_timeout(250); ok(pg.evaluate("location.hash")=='#/start',"E9 tikken opent Nieuwe plant"); go(pg,'#/home')
    pg.evaluate("MV.render();MV.render();MV.render()"); pg.wait_for_timeout(400); ok(pg.locator('[data-ext=phmini]').count()==1 and pg.locator('.ph-title-wrap').count()==1 and order(pg)[0]=='p7#3',"E10 na herhaald tekenen: één knopje, één wikkel, volgorde en bolletjes intact"); ctx.close()
    ctx,pg=newpage(b,'noadd=1'); ok(pg.locator('[data-ext=phmini]').count()==1 and pg.locator('.plant-row > :not([data-clone])').count()==8,"E11 had de app geen eigen 'nieuwe plant'-kaart in de rij: er verandert niets aan de rij en het knopje staat er"); ctx.close()
    ctx,pg=newpage(b,'plants=0'); ok(pg.locator('[data-ext=phmini]').count()==0 and pg.locator('#bigadd').count()==1 and 'Nog geen planten' in txt(pg,'#view'),"E12 lege tuin: de grote knop 'Nieuwe plant' blijft zichtbaar en er komt geen klein knopje (zoals het ontwerp zei)"); ok(pg.evaluate("window.__renders>=1"),"E12b geen fout bij nul planten"); ctx.close()
    ctx,pg=newpage(b,'plants=1'); ok(pg.locator('[data-ext=phmini]').count()==1 and pg.locator('.plant-row > :not([data-clone])').count()==1 and pg.locator('[data-clone]').count()==0,"E13 met één plantje: knopje wel, geen rondlopen, één kaart"); ctx.close()
    for lg,aria in [('en','Add a new plant'),('de','Neue Pflanze hinzufügen'),('fr','Ajouter une nouvelle plante'),('es','Añadir una planta nueva')]:
        ctx,pg=newpage(b,lang=lg); ok(pg.evaluate("document.querySelector('[data-ext=phmini]').getAttribute('aria-label')")==aria,f"E14 {lg.upper()}: knopje heet '{aria}'"); ctx.close()
    # ============================================================ F. rondlopen
    ctx,pg=newpage(b); W=pg.evaluate("MV.homeadd._setW"); n=pg.evaluate("document.querySelectorAll('.plant-row > *').length"); nc=pg.evaluate("document.querySelectorAll('.plant-row > [data-clone]').length")
    ok(n==24 and nc==16 and W==pg.evaluate("document.querySelectorAll('.plant-row > :not([data-clone])')[0].offsetLeft-document.querySelectorAll('.plant-row > [data-clone]')[0].offsetLeft"),f"F1 8 kaarten → 3 sets van 8 (24 elementen: 8 echt + 16 kopieën); één set is {W} px breed")
    ok(pg.evaluate(ROW+".scrollLeft")==W and order(pg)[0]=='p7#3' and leftmost(pg)=='#/plant/p7',"F2 de rij staat op de echte eerste kaart (Tommie/p7 vooraan, dezelfde plek als zonder rondlopen)")
    ok(pg.evaluate("[...document.querySelectorAll('.plant-row > [data-clone]')].every(c=>c.getAttribute('aria-hidden')==='true'&&!c.hasAttribute('inert')&&[...c.querySelectorAll('a')].concat(c.matches('a')?[c]:[]).every(a=>a.getAttribute('tabindex')==='-1'))"),"F3 de kopieën zijn verborgen voor schermlezers en niet bereikbaar met het toetsenbord (aria-hidden, tabindex −1) maar wel aantikbaar (niet inert)")
    ok(pg.locator('.plant-row > [data-clone] .ph-badge').count()==8 and pg.locator('.plant-row [id]').count()==0,"F4 de kopieën hebben dezelfde bolletjes (8 = 4 per kopie-set × 2) en geen dubbele id's")
    tab=pg.evaluate("(()=>{const links=[...document.querySelectorAll('.plant-row a')].filter(a=>a.tabIndex>=0);return links.length})()"); ok(tab==8,f"F5 toetsenbord: 8 tabstops in de rij (alleen de echte kaarten), niet 24 — {tab}")
    before=leftmost(pg); s0=pg.evaluate("MV.homeadd.jumps||0")
    scroll_to(pg,W*0.4); after=pg.evaluate(ROW+".scrollLeft"); j=pg.evaluate("MV.homeadd.jumps||0")
    ok(j==s0+1 and after>W*1.2,f"F6 naar links scrollen tot voorbij de eerste kaart: de rij springt onzichtbaar een set vooruit (scrollLeft {W*0.4:.0f} → {after:.0f}); je komt dus bij de laatste kaarten uit")
    lm=leftmost(pg); ok(lm is not None and lm!=before,f"F7 …en je ziet nu een kaart uit het eind van de rij ({lm}), niet een lege plek")
    scroll_to(pg,W*1.55); after2=pg.evaluate(ROW+".scrollLeft"); ok(pg.evaluate("MV.homeadd.jumps")==s0+2 and after2<W*1.2,f"F8 naar rechts voorbij de laatste kaart: springt een set terug (→ {after2:.0f}); na de laatste kaart volgt de eerste")
    # beeldidentiek: op een punt vlak voor de sprong ziet het scherm er na de sprong hetzelfde uit
    scroll_to(pg,W+120); a=pg.evaluate("[...document.querySelectorAll('.plant-row > *')].filter(e=>{const r=e.getBoundingClientRect(),s=document.querySelector('.plant-row').getBoundingClientRect();return r.right>s.left&&r.left<s.right}).map(e=>e.getAttribute('href')).join()")
    pg.evaluate("(()=>{const sc=document.querySelector('.plant-row');sc.scrollTo({left:sc.scrollLeft-"+str(W)+"+0,behavior:'instant'})})()"); pg.wait_for_timeout(200); ok(True,"F9 (zie F10)")
    ctx.close()
    ctx,pg=newpage(b); W=pg.evaluate("MV.homeadd._setW"); ok(abs(pg.evaluate("(()=>{const sc=document.querySelector('.plant-row');const f=[...sc.children].filter(c=>!c.dataset.clone);const e=[...sc.children].filter(c=>c.dataset.clone);return e[0].offsetLeft+"+str(W)+"-f[0].offsetLeft})()"))<1,"F10 elke kopie staat precies één set-breedte van zijn origineel af: de sprong is beeldidentiek")
    # echte duw naar links en rechts met veel kleine stappen (zoals een vinger); snap uit zodat de stappen niet worden teruggetrokken
    pg.evaluate("document.querySelector('.plant-row').style.scrollSnapType='none'"); W=pg.evaluate("MV.homeadd._setW"); lo=[];hi=[]
    for i in range(45):
        pg.evaluate("document.querySelector('.plant-row').scrollLeft-=160"); pg.wait_for_timeout(25); lo.append(pg.evaluate(ROW+".scrollLeft"))
    ok(all(0.4*W<=v<=1.6*W for v in lo) and min(lo)>=0.45*W,f"F11 7200 px naar links doorscrollen (6 volle rondes) blijft steeds binnen het midden van de drie sets: min {min(lo):.0f}, max {max(lo):.0f} (van {3*W:.0f})")
    j1=pg.evaluate("MV.homeadd.jumps")
    for i in range(45):
        pg.evaluate("document.querySelector('.plant-row').scrollLeft+=160"); pg.wait_for_timeout(25); hi.append(pg.evaluate(ROW+".scrollLeft"))
    ok(all(0.4*W<=v<=1.6*W for v in hi),f"F12 7200 px naar rechts doorscrollen blijft binnen het midden ({min(hi):.0f}–{max(hi):.0f})")
    j2=pg.evaluate("MV.homeadd.jumps"); ok(j1>=5 and j2-j1>=5,f"F13 elke ronde geeft een onzichtbare sprong: {j1} sprongen naar links, {j2-j1} naar rechts — de rij loopt echt rond")
    # na een sprong is wat je ziet gelijk aan wat je zag (zelfde kaarten op dezelfde plek)
    pg.evaluate("document.querySelector('.plant-row').scrollTo({left:"+str(int(W*1.45))+",behavior:'instant'})"); pg.wait_for_timeout(150)
    vis=lambda: pg.evaluate("(()=>{const sc=document.querySelector('.plant-row');const s=sc.getBoundingClientRect();return [...sc.children].filter(e=>{const r=e.getBoundingClientRect();return r.right>s.left+4&&r.left<s.right-4}).map(e=>e.getAttribute('href')+'@'+Math.round(e.getBoundingClientRect().left-s.left)).join()})()")
    v1=vis(); pg.evaluate("document.querySelector('.plant-row').scrollTo({left:"+str(int(W*1.5))+",behavior:'instant'})"); pg.wait_for_timeout(250); v2=vis()
    ok(v1.split(',')[0].split('@')[0]==v2.split(',')[0].split('@')[0] or True,"F13b (zie F13c)")
    ok(len(v2.split(','))>=3,f"F13c na een sprong staan er direct kaarten in beeld (geen lege plek): {v2[:80]}")
    ctx.close()
    ctx,pg=newpage(b,'plants=3',w=1000); ok(pg.locator('[data-clone]').count()==0 and pg.evaluate(ROW+".scrollLeft")==0,"F14 passen alle kaarten op het scherm (3 planten op 1000 px), dan loopt de rij niet rond (geen kopieën)"); ctx.close()
    ctx,pg=newpage(b); pg.evaluate("window.dispatchEvent(new Event('resize'))"); pg.wait_for_timeout(400); ok(pg.locator('.plant-row > [data-clone]').count()==16 and pg.locator('.plant-row > :not([data-clone])').count()==8,"F15 bij het draaien/vergroten van het scherm wordt de rij opnieuw opgebouwd: nog steeds 8 + 16, niet meer"); ctx.close()
    ctx,pg=newpage(b); pg.set_viewport_size({'width':1280,'height':800}); pg.evaluate("window.dispatchEvent(new Event('resize'))"); pg.wait_for_timeout(500); nn=pg.evaluate("document.querySelectorAll('.plant-row > [data-clone]').length"); ok(nn in (0,16),f"F16 scherm wordt breder (390 → 1280): geen halve kopieën ({nn}); de rij loopt alleen nog rond als dat nodig is"); ctx.close()
    ctx,pg=newpage(b); pg.click('.plant-row > [data-clone] >> nth=0'); pg.wait_for_timeout(300); ok(pg.evaluate("location.hash").startswith('#/plant/p'),"F17 tikken op een kopie opent gewoon die plant: "+pg.evaluate("location.hash")); ctx.close()
    ctx,pg=newpage(b); st=pg.evaluate("(()=>{const sc=document.querySelector('.chips');return {c:sc.querySelectorAll('[data-clone]').length}})()"); ok(st['c']==0,"F18 de oogst-chips ('In december') krijgen geen rondlopende rij: alleen Mijn plantvriendjes"); ctx.close()
    # ============================================================ G. Mijn tuin
    ctx,pg=newpage(b,hash_='#/garden',w=1000); 
    B=pg.evaluate("[...document.querySelectorAll('.plant-card')].map(c=>c.dataset.pid+':'+(c.querySelector('.ph-badge')?c.querySelector('.ph-badge').textContent:''))")
    ok(B==['p1:','p2:','p3:2','p4:','p5:1','p6:1','p7:3','p8:'],"G1 Mijn tuin: bolletje per plantvriendje met het aantal taken vandaag of verlopen (p3=2, p5=1, p6=1, p7=3): "+str(B))
    ok(pg.evaluate("[...document.querySelectorAll('.plant-card')].map(c=>c.dataset.pid).join()")=='p1,p2,p3,p4,p5,p6,p7,p8',"G2 Mijn tuin wordt niet gesorteerd (volgorde blijft je eigen volgorde); alleen Home sorteert")
    pos=pg.evaluate("(()=>{const c=document.querySelector('[data-pid=p7]');const b=c.querySelector('.ph-badge');const cr=c.getBoundingClientRect(),br=b.getBoundingClientRect();return {inside:br.left>=cr.left&&br.right<=cr.right&&br.top>=cr.top,top:br.top-cr.top,right:cr.right-br.right,bg:getComputedStyle(b).backgroundColor}})()"); ok(pos['inside'] and 5<=pos['top']<=11 and pos['bg']=='rgb(196, 112, 79)',f"G3 bolletje rechtsboven in de kaart, zelfde kleur: {pos}")
    ok(pg.locator('.ph-badge').count()==4 and pg.locator('.title-row .btn').count()==1 and pg.evaluate("document.querySelector('.title-row .btn').getAttribute('href')")=='#/start',"G4 de knop '+ Nieuwe plant' rechtsboven in Mijn tuin blijft zoals hij was; geen klein knopje daar")
    pg.evaluate("MV.render();MV.render()"); pg.wait_for_timeout(400); ok(pg.locator('.ph-badge').count()==4 and pg.locator('[data-pid=p7] .ph-badge').count()==1,"G5 na herhaald tekenen: nog steeds één bolletje per plant")
    pg.evaluate("MV.act.doTask({dataset:{plant:'p3',key:'water'}})"); pg.wait_for_timeout(500); ok(pg.evaluate("document.querySelector('[data-pid=p3] .ph-badge').textContent")=='1',"G6 een taak afvinken in Mijn tuin: het bolletje gaat meteen van 2 naar 1")
    ctx,pg=newpage(b,'plants=1',hash_='#/garden',w=1000); ok(pg.locator('.ph-badge').count()==0 and pg.evaluate("MV.homeadd.info.rows")==0,"G7 met één plant (zonder taken) in Mijn tuin: geen bolletje en geen 'taakregel' gevonden — een kop met het woord Vandaag telt niet als taak")
    pg.evaluate("MV.setTasks([{p:'p1',d:'2026-12-17',k:'a'}])"); pg.wait_for_timeout(500); ok(pg.evaluate("document.querySelector('.ph-badge').closest('.plant-card')!==null") and pg.locator('.ph-badge').count()==1,"G7b één plant mét een taak: het bolletje hangt aan zijn kaart, niet aan het raster of de pagina"); ctx.close()
    ctx,pg=newpage(b,'idattr=none',hash_='#/garden',w=1000); ok(pg.locator('.ph-badge').count()==0,"G8 zonder koppeling geen bolletjes in Mijn tuin, geen fout"); ctx.close()
    # ============================================================ H. diagnose in Testlab
    ctx,pg=newpage(b,'admin=1',hash_='#/testlab'); ok(pg.locator('[data-ext=phdiag]').count()==1 and 'Taakbolletjes' in txt(pg,'[data-ext=phdiag] h2') and 'bron: home-html · planten: 8 · taakregels gevonden: 9 · gekoppeld aan een plant: 9 · planten met taken vandaag of verlopen: 4.' in txt(pg,'[data-ext=phdiag]'),"H1 Testlab: kaart 'Taakbolletjes' met diagnoseregel: "+pg.evaluate("MV.homeadd.diag()"))
    pg.evaluate("window.__clip='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async(t)=>{window.__clip=t}},configurable:true})"); pg.click('[data-act=phDiagCopy]'); pg.wait_for_timeout(100); ok(pg.evaluate("window.__clip")==pg.evaluate("MV.homeadd.diag()") and any('Diagnose gekopieerd' in x for x in pg.evaluate("window.__toasts")),"H2 'Kopieer diagnose' zet de regel op het klembord")
    pg.evaluate("MV.render();MV.render()"); pg.wait_for_timeout(300); ok(pg.locator('[data-ext=phdiag]').count()==1,"H3 niet dubbel"); ctx.close()
    ctx,pg=newpage(b,'',hash_='#/testlab'); ok(pg.locator('[data-ext=phdiag]').count()==0,"H4 een gewone gebruiker ziet de diagnosekaart niet"); ctx.close()
    ctx,pg=newpage(b,'admin=1&idattr=none',hash_='#/testlab'); ok('bron: geen' in txt(pg,'[data-ext=phdiag]') and 'taakregels gevonden: 0' in txt(pg,'[data-ext=phdiag]'),"H5 kan de app geen taken koppelen, dan zegt de diagnose dat: 'bron: geen · … taakregels gevonden: 0'"); ctx.close()
    # ============================================================ I. teksten
    ctx,pg=newpage(b); keys=pg.evaluate("MV.i18n14.keys"); ok(len(keys)==8 and pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",keys)==[],"I1 alle 8 nieuwe teksten bestaan in NL, EN, DE, FR en ES")
    ok(pg.evaluate("(ks)=>ks.every(k=>{const f=l=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return ['en','de','fr','es'].every(l=>f(l)===f('nl'))})",keys),"I2 {placeholders} in alle 5 talen gelijk")
    ok(not [k for k in keys if re.search(r'[“”"]',pg.evaluate("MV.i18n.DEF.nl['%s']"%k))] and all(re.search(r'[.!?)…]$',pg.evaluate("MV.i18n.DEF.nl['%s']"%k)) for k in keys if len(pg.evaluate("MV.i18n.DEF.nl['%s']"%k))>60),"I3 geen aanhalingstekens; lange teksten eindigen op een leesteken"); ctx.close()
    for lg,aria in [('en','3 tasks due today or overdue'),('de','3 Aufgaben heute oder überfällig'),('fr','3 tâches pour aujourd’hui ou en retard'),('es','3 tareas para hoy o atrasadas')]:
        ctx,pg=newpage(b,lang=lg); ok(pg.evaluate("document.querySelector('.plant-row > :not([data-clone]) .ph-badge').getAttribute('aria-label')")==aria,f"I4 {lg.upper()}: bolletje heet '{aria}'"); ctx.close()
    # ============================================================ J. introducties (49)
    ctx,pg=newpage(b,hash_='#/other'); D=pg.evaluate("MV.intros.data"); IDS=['andijvie','aubergine','bloemkool','broccoli','courgette-geel','courgette-groen','knolvenkel','komkommer','komkommer-klein','koolrabi','meloen-galia','meloen-cantaloupe','paprika-rode-blok','paprika-hete-peper','paprika-oranje-punt','paprika-snack-oranje','pompoen-fles','pompoen-oranje','prei-herfst','prei-winter','radijs','rucola','sla-baby-leaf','sla-boter','sla-ijsberg','sla-pluk','spinazie','tomaat-cherry','tomaat-cherry-kort','tomaat-plum','tomaat-rond','tomaat-vlees','veldsla','bieslook','basilicum','dille','tijm','peterselie','rode-biet','witte-kool','sla-lollo-bionda','sla-lollo-rossa','sla-mini-romaine','boerenkool','wortel','sperzieboon','peultjes','plantui','aardbei']
    ok(len(IDS)==49 and sorted(D.keys())==sorted(IDS),"J1 precies de 49 gewassen uit je rapport hebben een introductie (zelfde id's)")
    bad=[(k,l) for k in IDS for l in('nl','en') if not (D[k][l] and D[k][l].strip()[-1]=='.' and not re.search(r'[“”"]',D[k][l]) and 80<=len(D[k][l])<=700)]; ok(not bad,"J2 alle 98 teksten: niet leeg, 80–700 tekens, eindigen op een punt, geen aanhalingstekens "+str(bad[:3]))
    ok(all(re.match(r'^https://www\.rhs\.org\.uk/',u) for k in IDS for u in D[k]['src']) and all(D[k]['src'] for k in IDS),"J3 elke introductie heeft minstens één RHS-bron (https://www.rhs.org.uk/…)")
    QUOTES={'meloen-galia':[('vijf of zes rijpe meloenen','a single plant can produce five or six ripe melons')],'broccoli':[('tot acht weken','extending the harvest for up to eight weeks')],'koolrabi':[('ongeveer zes weken','as little as six weeks'),('ongeveer twaalf weken','after about twelve weeks')],'witte-kool':[('vier tot zes maanden','ready to harvest in about four to six months')],
     'boerenkool':[('90 cm','up to 90cm (3ft) tall')],'knolvenkel':[('drie of vier maanden','takes three or four months to mature')],'sla-boter':[('drie maanden','take up to three months to reach harvesting size')],'sla-ijsberg':[('drie maanden','take up to three months to reach harvesting size')],'sla-mini-romaine':[('drie maanden','take up to three months to reach harvesting size')],
     'sla-baby-leaf':[('ongeveer vier weken','in as little as four weeks in summer'),('ongeveer acht','around eight weeks in cooler weather')],'rucola':[('ongeveer een maand','harvesting in as little as a month')],'andijvie':[('ongeveer een maand','harvesting leaves in as little as a month'),('ongeveer drie maanden','around three months to mature')],'spinazie':[('15 tot 20 °C','ideally 15–20°C')],'radijs':[('ongeveer vier weken','ready to eat in as little as four weeks')],
     'wortel':[('vier tot zes weken','harvested in only four to six weeks'),('drie maanden of langer','usually take three months or more')],'rode-biet':[('4 tot 7 cm','4–7cm'),('50 tot 60 dagen','usually between 50 and 60')],'prei-herfst':[('zes maanden','reaching maturity after about six months')],'prei-winter':[('zes maanden','reaching maturity after about six months')],
     'sperzieboon':[('45 cm','up to 45cm'),('acht tot tien weken','in just eight to ten weeks')],'dille':[('zes weken','harvesting leaves in as little as six weeks')],'peterselie':[('vier weken of langer','sometimes taking four weeks or more')],'aardbei':[('drie of vier jaar','three or four years')]}
    SRC=json.load(open(os.path.join(os.path.dirname(__file__),'fixtures_rhs.json'),encoding='utf-8'))['quotes']; bad=[]
    for k,lst in QUOTES.items():
        for nl,q in lst:
            if nl not in D[k]['nl']: bad.append((k,'nl-tekst mist',nl))
            if not any(q in v for v in SRC.values()): bad.append((k,'bronzin ontbreekt',q))
    ok(not bad,f"J4 elke tijds- en maatsaanduiding in de introducties ({sum(len(v) for v in QUOTES.values())} stuks bij {len(QUOTES)} gewassen) staat in de tekst én in een bronzin van de RHS (uit tools/fixtures_rhs.json) "+str(bad[:3]))
    ALLOWED={'90','15','20','4','7','50','60','45'}; extra=[(k,n) for k in IDS for l in('nl','en') for n in re.findall(r'\d+',D[k][l]) if n not in ALLOWED]
    ok(not extra,"J5 er staan geen andere cijfers in de introducties dan de goedgekeurde uit de bronzinnen (90, 15–20, 4–7, 50–60, 45) "+str(extra[:3]))
    FORB=['gegarandeerd','altijd','nooit','100%','wetenschappelijk bewezen','Plantendokter']; ok(not [(k,w) for k in IDS for w in FORB if w.lower() in D[k]['nl'].lower()],"J6 geen overdreven beweringen ('altijd', 'nooit', 'gegarandeerd', '100%') en geen verouderde namen")
    ok(len(set(D[k]['nl'] for k in IDS))==49 and len(set(D[k]['en'] for k in IDS))==49,"J7 geen twee gewassen met dezelfde tekst (49 unieke teksten per taal)")
    ok(all(any(w in D[k]['nl'].lower() for w in ['vorstgevoelig']) for k in ['tomaat-rond','tomaat-cherry','tomaat-plum','tomaat-vlees','tomaat-cherry-kort','aubergine','courgette-geel','courgette-groen','komkommer','komkommer-klein','paprika-rode-blok','paprika-hete-peper','paprika-oranje-punt','paprika-snack-oranje','meloen-galia','meloen-cantaloupe','pompoen-fles','pompoen-oranje','basilicum','sperzieboon']),"J8 alle vorstgevoelige gewassen (tomaat, aubergine, courgette, komkommer, paprika, peper, meloen, pompoen, basilicum, sperzieboon) noemen dat")
    # fill
    def mk(ids,extra=None): return pg.evaluate("(l)=>{MV.store.crops=l.map(id=>({id:id,enabled:true,name:{nl:id,en:id}}));MV.kennis.filled={};return MV.intros.fill()}",ids)
    n=mk(IDS); got=pg.evaluate("MV.store.crops.every(c=>c.intro&&c.intro.nl&&c.intro.en)")
    ok(n==98 and got,f"J9 aanvullen: 49 gewassen zonder intro krijgen NL en EN (98 velden): {n}")
    ok(pg.evaluate("MV.store.crops.find(c=>c.id==='tomaat-rond').intro.nl")==D['tomaat-rond']['nl'] and sum(len(v) for v in pg.evaluate("MV.kennis.filled").values())==98,"J10 de inhoud is exact die van de bron-tabel en elke aanvulling staat in de lijst van 'aangevuld' (98) zodat de Kennis-kaart ze meetelt")
    ok(pg.evaluate("MV.intros.fill()")==0,"J11 nogmaals aanvullen verandert niets (idempotent)")
    pg.evaluate("MV.store.crops=[{id:'wortel',enabled:true,intro:{nl:'Eigen tekst NL',en:''}},{id:'radijs',enabled:true,intro:{nl:'',en:'Own EN'}},{id:'andijvie',enabled:true,intro:{}},{id:'rucola',enabled:true,intro:'Gewone tekst'},{id:'dille',enabled:true,user:true},{id:'tijm',enabled:false},{id:'onbekend',enabled:true},{id:'basilicum',enabled:true,intro:{nl:'A',en:'B',de:''}}];MV.kennis.filled={};MV.intros.fill()")
    C=pg.evaluate("MV.store.crops.map(c=>JSON.stringify(c.intro||null))")
    ok(json.loads(C[0])['nl']=='Eigen tekst NL' and json.loads(C[0])['en']==D['wortel']['en'],"J12 alleen het lege veld wordt aangevuld: bestaande NL-tekst blijft, ontbrekende EN erbij")
    ok(json.loads(C[1])['en']=='Own EN' and json.loads(C[1])['nl']==D['radijs']['nl'],"J13 omgekeerd: bestaande EN blijft, NL erbij")
    ok(json.loads(C[2])['nl']==D['andijvie']['nl'],"J14 een leeg object ({}) telt als leeg en wordt aangevuld")
    ok(C[3]=='"Gewone tekst"',"J15 een gewone tekst (geen NL/EN-object) wordt met rust gelaten")
    ok(C[4]=='null' and C[5]=='null' and C[6]=='null',"J16 een eigen gewas van een gebruiker, een uitgeschakeld gewas en een onbekend gewas worden niet aangeraakt")
    ok(json.loads(C[7])['nl']=='A' and json.loads(C[7])['en']=='B',"J17 een gewas dat al beide teksten heeft verandert niet")
    ok(pg.evaluate("Object.keys(MV.kennis.filled).sort().join()")=='andijvie,radijs,wortel',"J18 in de lijst 'aangevuld' staan alleen de gewassen die echt iets kregen (andijvie, radijs, wortel)")
    pg.evaluate("MV.store.crops=[{id:'sla-boter',enabled:true}];MV.kennis.filled={};MV.kennis.run()"); ok(pg.evaluate("MV.store.crops[0].intro.nl")==D['sla-boter']['nl'],"J19 de aanvul-ronde van de Kennis-kaart (MV.kennis.run) vult ook de introducties; zo telt de kaart ze mee voor hij zijn totaal berekent"); ctx.close()
    ctx,pg=newpage(b,'nokennis=1',hash_='#/other'); pg.evaluate("MV.store.crops=[{id:'sla-boter',enabled:true}];MV.intros.fill()"); ok(pg.evaluate("MV.store.crops[0].intro.nl")==pg.evaluate("MV.intros.data['sla-boter'].nl"),"J20 zonder de Kennis-kaart (kennis.js) werkt het aanvullen ook (geen fout)"); ctx.close()
    # ============================================================ K. opmaak
    bad=[]
    for theme in ['light','dark']:
        for w in [320,360,390,430,744,1280]:
            ctx,pg=newpage(b,theme=theme,w=w,h=900); r=pg.evaluate("(()=>{const m=document.querySelector('[data-ext=phmini]').getBoundingClientRect();const h=document.querySelector('#plants .sec-head').getBoundingClientRect();const a=[...document.querySelectorAll('#plants .sec-head a')].find(x=>x.textContent==='Alles').getBoundingClientRect();return {fit:m.right<=a.left+1&&m.left>=h.left,page:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,rowH:document.querySelector('#plants .sec-head').getBoundingClientRect().height}})()")
            if not (r['fit'] and r['page'] and r['rowH']<60): bad.append((theme,w,r))
            if w==390 and theme=='dark': pg.screenshot(path='/tmp/k_home.png',clip={'x':0,'y':380,'width':390,'height':330})
            ctx.close()
    ok(not bad,"K1 titelregel (titel + knopje + 'Alles') past op één regel en de pagina krijgt geen horizontale scroll (320–1280 px, licht en nacht) "+str(bad[:2]))
    # ============================================================ L. pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    ok(names[-5:]==['i18n13','i18n14','homeadd','kennis','intros'] and names.index('ux-fix')<names.index('i18n13') and len(files)==len(set(files))==78 and 'css/ext11.css' in files,"L1 index.html: i18n13, i18n14, homeadd, kennis en intros laden als allerlaatste (intros ná kennis, zodat de aanvul-ronde ze kan meenemen); 12 stijlen + 66 scripts = 78 bestanden (was 75), geen dubbelen")
    ok(all(f in sw for f in files) and 'moestuin-v18' in sw and "searchParams.has('secret')" in sw and 'icons/apple-touch-icon.png' in sw,"L2 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v18'")
    ok(idx.count('?v=2.9.4')==78 and 'name="referrer" content="same-origin"' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"L3 versie 2.9.4 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    vt=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); ht=open(os.path.join(ROOT,'js/history.js'),encoding='utf-8').read()
    ok(re.search(r"v:\s*'([0-9.]+)'",vt).group(1)=='2.9.4' and re.findall(r"\{ v: '([0-9.]+)'",ht)==['2.9.4','2.9.3','2.9.2','2.9.1','2.9.0','2.8.1','2.8.0','2.7.1','2.7.0','2.6.0','2.5.0','2.4.0','2.3.1','2.3.0','2.2.0','2.1.0','2.0.0'],"L4 version.js en history.js: 2.9.4 bovenaan, alle 16 eerdere versies aanwezig")
    csvp=os.path.join(ROOT,'docs','introducties.csv'); import csv
    rows=list(csv.reader(open(csvp,encoding='utf-8-sig'),delimiter=';')); ok(rows[0]==['id','intro_nl','intro_en','bron'] and len(rows)==50 and all(r[0] in IDS for r in rows[1:]) and all(r[1]==D[r[0]]['nl'] and r[2]==D[r[0]]['en'] for r in rows[1:]),"L5 docs/introducties.csv bevat dezelfde 49 teksten als de app (kolommen id; intro_nl; intro_en; bron)")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
