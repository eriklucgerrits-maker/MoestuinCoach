# Test 2.9.5: pop-ups netjes op iPhone/iPad/desktop (audit op overlap, afgekapte of afgebroken tekst, aanraakdoelen), desktop-indeling van Home/Profiel/Testlab, pakket.
# De testomgeving bootst de pagina's van je screenshots en de pop-ups van de planner na; het is NIET de echte app, en Chromium kan het iOS-gedrag van datumvelden alleen benaderen.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
AUD=open(os.path.join(os.path.dirname(__file__),'audit.js'),encoding='utf-8').read()
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
UA_PAD="Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def ctxs(b,w,h,kind='phone',theme='dark',lang='nl'):
    if kind=='desktop': c=b.new_context(viewport={"width":w,"height":h})
    else: c=b.new_context(viewport={"width":w,"height":h},is_mobile=True,has_touch=True,user_agent=UA if kind=='phone' else UA_PAD)
    c.add_init_script(AUD); c.add_init_script(f"localStorage.setItem('mv.theme','{theme}');localStorage.setItem('mv.lang','{lang}');"); return c
def page(c,q):
    pg=c.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+'?'+q); pg.wait_for_selector('#view'); pg.wait_for_timeout(350); return pg
def box(pg,sel,i=0): return pg.evaluate("([s,i])=>{const e=document.querySelectorAll(s)[i];if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}}",[sel,i])
SCREENS=['wizard','advice','overview','edit','chooser','how','plantplace','contrib','varpick','varinfo']
def audit_all(b,vp,kind,theme='dark',extra=''):
    c=ctxs(b,vp[0],vp[1],kind,theme); res={}
    for s in SCREENS:
        pg=c.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.goto(HOST+f"?screen={s}&quirk=1{extra}"); pg.wait_for_selector('#modal'); pg.wait_for_timeout(120)
        res[s]=pg.evaluate("(k)=>window.__audit('#modal .sheet',{coarse:k})", kind!='desktop'); pg.close()
    c.close(); return res
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ============================================================ A. pop-ups: voor en na
    bare=audit_all(b,(390,844),'phone',extra='&bare=1'); kinds=sorted({k for v in bare.values() for k,_ in v}); n0=sum(len(v) for v in bare.values())
    ok(n0>=20 and {'overlap','knop-op-2-regels','datumveld-breder-dan-vak','te-klein-voor-vinger'}<=set(kinds),f"A0 (controle) zonder 2.9.5 vindt de meting op een iPhone {n0} problemen, waaronder precies die van je screenshot (datumveld over de keuzelijst, knop op 2 regels): {kinds}")
    ok(any(k=='overlap' and 'input' in d and 'select' in d for k,d in bare['advice']) and any(k=='knop-op-2-regels' and 'Opslaan' in d for k,d in bare['advice']),"A0b …en de twee zichtbare fouten uit je screenshot zijn er letterlijk bij: 'Eigen datum × Voorzaaien (binnen)' en 'Opslaan in mijn plan' op twee regels")
    VPS=[((320,568),'phone','iPhone SE'),((375,812),'phone','iPhone mini'),((390,844),'phone','iPhone 15'),((430,932),'phone','iPhone Pro Max'),((744,1133),'pad','iPad mini'),((820,1180),'pad','iPad Air'),((1024,768),'pad','iPad liggend'),((1280,800),'desktop','desktop 1280'),((1440,900),'desktop','desktop 1440'),((1920,1080),'desktop','desktop 1920')]
    allbad=[]; total=0
    for vp,kind,name in VPS:
        r=audit_all(b,vp,kind); bad=[(s,k,d[:50]) for s,v in r.items() for k,d in v]; total+=len(SCREENS)
        ok(not bad,f"A1 {name} ({vp[0]}×{vp[1]}): 10 pop-ups zonder overlap, afgekapte of afgebroken knoptekst, te kleine knoppen of buiten-beeld {bad[:2]}")
    r=audit_all(b,(390,844),'phone','light'); bad=[(s,k,d[:50]) for s,v in r.items() for k,d in v]; ok(not bad,f"A2 iPhone 15 in licht thema: dezelfde 10 pop-ups zonder problemen {bad[:2]}")
    # ============================================================ B. datumveld
    c=ctxs(b,390,844,'phone'); pg=page(c,'screen=advice&quirk=1&bare=1'); w0=pg.evaluate("(()=>{const i=document.querySelector('[data-cdate]');return [i.getBoundingClientRect().width,i.parentElement.getBoundingClientRect().width]})()")
    ok(w0[0]>w0[1]+50,f"B0 (controle) zonder 2.9.5: het datumveld ({w0[0]:.0f} px) is veel breder dan zijn vak ({w0[1]:.0f} px) — dit emuleert het iOS-gedrag van je screenshot"); pg.close()
    pg=page(c,'screen=advice&quirk=1'); w1=pg.evaluate("(()=>{const i=document.querySelector('[data-cdate]');const s=document.querySelector('[data-ckind]');return {iw:i.getBoundingClientRect().width,lw:i.parentElement.getBoundingClientRect().width,sw:s.getBoundingClientRect().width,it:i.getBoundingClientRect().bottom,st:s.getBoundingClientRect().top}})()")
    ok(w1['iw']<=w1['lw']+1 and abs(w1['iw']-w1['sw'])<=1 and w1['st']>=w1['it'],f"B1 met 2.9.5 past het datumveld in zijn vak ({w1['iw']:.0f} px), heeft dezelfde breedte als de keuzelijst eronder ({w1['sw']:.0f} px) en overlapt niet")
    ok(pg.evaluate("document.documentElement.classList.contains('ux-ios')"),"B2 op een iPhone/iPad wordt de klasse ux-ios gezet (iPhone- en iPad-gebruikersagent)")
    ok(pg.evaluate("document.querySelector('.plz-custom label').dataset.empty")=='1' and pg.evaluate("document.querySelector('.plz-custom label').dataset.ph")=='Kies een datum' and pg.evaluate("getComputedStyle(document.querySelector('.plz-custom label'),'::after').content")=='\"Kies een datum\"',"B3 een leeg datumveld krijgt de tekst 'Kies een datum' (via ::after), zodat het geen blanco vlak is")
    pg.fill('[data-cdate]','2027-04-15'); pg.wait_for_timeout(100); ok(pg.evaluate("document.querySelector('.plz-custom label').dataset.empty")=='0' and pg.evaluate("getComputedStyle(document.querySelector('.plz-custom label'),'::after').content")in('none','normal'),"B4 na het kiezen van een datum verdwijnt de tekst")
    pg.fill('[data-cdate]',''); pg.wait_for_timeout(100); ok(pg.evaluate("document.querySelector('.plz-custom label').dataset.empty")=='1',"B5 wis je de datum, dan komt de tekst terug")
    ok(pg.evaluate("document.querySelector('#plz-edit-date')")is None,"B6 (zie B7)"); pg.close()
    pg=page(c,'screen=edit&quirk=1'); ok(pg.evaluate("document.querySelector('#plz-edit-date').closest('label').dataset.empty")=='0' and pg.evaluate("document.querySelector('#plz-edit-date').getBoundingClientRect().width<=document.querySelector('#plz-edit-date').parentElement.getBoundingClientRect().width+1"),"B7 het scherm 'Datum wijzigen' (met een ingevulde datum) toont de datum, geen tekst eroverheen, en past in zijn vak"); pg.close(); c.close()
    c=ctxs(b,1280,800,'desktop'); pg=page(c,'screen=advice'); ok(pg.evaluate("document.documentElement.classList.contains('ux-ios')")==False and pg.evaluate("getComputedStyle(document.querySelector('.plz-custom label'),'::after').content")in('none','normal'),"B8 op desktop komt de tekst niet (daar heeft het datumveld zijn eigen opmaak)"); pg.close(); c.close()
    # ============================================================ C. teksten
    LANGS=[('nl','Opslaan (3)'),('en','Save (3)'),('de','Speichern (3)'),('fr','Enregistrer (3)'),('es','Guardar (3)')]
    for lg,exp in LANGS:
        c=ctxs(b,320,568,'phone',lang=lg); pg=page(c,'screen=advice&quirk=1'); lab=pg.evaluate("document.querySelector('.sheet-foot .btn:last-child').textContent.trim()"); a=pg.evaluate("window.__audit('#modal .sheet',{coarse:true})")
        ok(lab==exp and not a,f"C1 {lg.upper()} (iPhone SE 320 px): knop heet '{lab}' en staat op één regel; geen problemen in het scherm {a[:1]}"); pg.close(); c.close()
    c=ctxs(b,390,844,'phone'); pg=page(c,'screen=advice'); ok(pg.evaluate("[MV.i18n15.keys.length,['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l]['pl.save'].includes('{n}')&&MV.i18n.DEF[l]['pl.custom.ph'].length>3&&!/[“”\"]/.test(MV.i18n.DEF[l]['pl.save']+MV.i18n.DEF[l]['pl.custom.ph']))]")==[2,True],"C2 beide nieuwe teksten bestaan in 5 talen, 'pl.save' houdt {n}, geen aanhalingstekens"); pg.close()
    # ============================================================ D. plekken, voet, aanraakdoelen
    for w,cols in [(320,2),(375,2),(390,3),(430,3),(744,5),(1280,5)]:
        kind='phone' if w<700 else ('pad' if w<1000 else 'desktop'); c=ctxs(b,w,900,kind); pg=page(c,'screen=advice')
        n=pg.evaluate("(()=>{const ch=[...document.querySelector('.plz-card .plz-places').children];return new Set(ch.map(e=>Math.round(e.getBoundingClientRect().top))).size})()"); first=pg.evaluate("(()=>{const ch=[...document.querySelector('.plz-card .plz-places').children];const t=ch[0].getBoundingClientRect().top;return ch.filter(e=>Math.round(e.getBoundingClientRect().top)===Math.round(t)).length})()")
        ok(first==cols and (cols==5 and n==1 or cols<5 and n==-(-5//cols)),f"D1 {w} px: de 5 plekken staan in {n} rij(en) van {cols} kolommen, steeds even breed")
        wd=pg.evaluate("(()=>{const ch=[...document.querySelector('.plz-card .plz-places').children];return [Math.round(Math.min(...ch.map(e=>e.getBoundingClientRect().width))),Math.round(Math.max(...ch.map(e=>e.getBoundingClientRect().width)))]})()"); ok(wd[0]==wd[1],f"D2 {w} px: alle chips even breed ({wd})"); pg.close(); c.close()
    c=ctxs(b,320,568,'phone'); pg=page(c,'screen=overview'); fb=pg.evaluate("[...document.querySelectorAll('.sheet-foot .btn')].map(e=>Math.round(e.getBoundingClientRect().width))"); body=pg.evaluate("Math.round(document.querySelector('.sheet-foot').getBoundingClientRect().width)")
    ok(len(fb)==2 and all(x>=body-50 for x in fb),f"D3 'Zet in agenda' + 'Gewassen toevoegen' passen niet naast elkaar op 320 px: ze staan onder elkaar over de volle breedte ({fb} van {body}), niet op twee regels"); pg.close(); c.close()
    c=ctxs(b,430,932,'phone'); pg=page(c,'screen=advice'); fb=pg.evaluate("[...document.querySelectorAll('.sheet-foot .btn')].map(e=>Math.round(e.getBoundingClientRect().width))"); tops=pg.evaluate("[...document.querySelectorAll('.sheet-foot .btn')].map(e=>Math.round(e.getBoundingClientRect().top))"); ok(tops[0]==tops[1] and fb[1]>fb[0],f"D4 'Terug' + 'Opslaan (3)' passen wel naast elkaar; de hoofdknop is breder ({fb})"); pg.close()
    pg=page(c,'screen=overview'); ok(pg.evaluate("[...document.querySelectorAll('.plz-acts > .btn, .plz-more > summary, .plz-more-b .btn')].every(e=>e.getBoundingClientRect().height>=43.5||!e.checkVisibility())"),"D5 op een telefoon zijn alle knoppen in het overzicht van de planner ≥ 44 px hoog"); pg.close(); c.close()
    c=ctxs(b,1280,800,'desktop'); pg=page(c,'screen=wizard'); ok(pg.evaluate("window.__audit('#modal .sheet',{coarse:false})")==[],"D6 desktop: de pop-ups vallen niet uit hun doen (geen vinger-eisen, wel geen overlap of afbreking)"); pg.close(); c.close()
    # ============================================================ E. Home op desktop
    def hv(q,w=1440,h=900,kind='desktop'):
        c=ctxs(b,w,h,kind); return c,page(c,q)
    c,pg=hv('page=garden'); G=pg.evaluate("document.querySelector('.page').getBoundingClientRect().width"); GL=box(pg,'.page'); pg.close(); c.close()
    c,pg=hv('page=home',1440); H0=box(pg,'.page'); ok(abs(H0['w']-G)<=1 and abs(H0['l']-GL['l'])<=1,f"E1 Home is op 1440 px even breed als Mijn tuin en begint op dezelfde plek ({H0['w']:.0f} px, links {H0['l']:.0f} = {GL['l']:.0f})")
    ok(pg.evaluate("document.querySelector('.page').classList.contains('wide')")==True and pg.evaluate("document.querySelector('.page').classList.contains('ux-wide')")==False,"E2 Home gebruikt de eigen klasse 'wide' van de app (geen eigen breedte nodig)")
    T=box(pg,'#tasks'); M=box(pg,'#month'); PL=box(pg,'#plants'); WX=box(pg,'.wx'); HD=box(pg,'[data-ux=head]')
    ok(abs(T['t']-M['t'])<=1 and M['l']>T['r']-1 and PL['t']>=max(T['b'],M['b'])-1,f"E3 Home op 1440: 'Vandaag te doen' en 'In december' staan naast elkaar (zelfde bovenkant), de planten eronder")
    tc=box(pg,'#tasks > .group'); mc=box(pg,'#month > .card'); ok(abs(tc['b']-mc['b'])<=1,f"E4 de twee kaarten zijn even hoog ({tc['h']:.0f} / {mc['h']:.0f} px)")
    ok(abs(WX['l']-PL['l'])<=1 and abs(WX['r']-PL['r'])<=1 and abs(HD['l']-WX['l'])<=1 and abs(T['l']-WX['l'])<=1 and abs(M['r']-WX['r'])<=1,f"E5 alle blokken hebben dezelfde linker- en rechterrand (kop, weer, planten, taken links, december rechts)")
    fc=box(pg,'#plants .pcard'); h2=box(pg,'#plants h2'); ok(abs(fc['l']-h2['l'])<=1,f"E6 de eerste plantkaart staat precies onder de titel 'Mijn plantvriendjes' (kaart {fc['l']:.0f}, titel {h2['l']:.0f}) — op je screenshot stak hij 13 px uit")
    rowb=box(pg,'#plants .ph-row'); ok(rowb['l']<=PL['l']-10 and rowb['r']>=PL['r']+10,"E7 de rij loopt aan beide kanten een paar pixels door buiten de kolom (om te kunnen scrollen), met een zachte uitloop")
    ok('gradient' in pg.evaluate("getComputedStyle(document.querySelector('#plants .ph-row')).maskImage||getComputedStyle(document.querySelector('#plants .ph-row')).webkitMaskImage"),"E8 vanaf 900 px heeft de rij een zachte uitloop (mask) aan de randen i.p.v. een harde afsnijding")
    pg.close(); c.close()
    for w in (1100,1280,1920):
        c,pg=hv('page=home',w,900); T=box(pg,'#tasks'); M=box(pg,'#month'); PL=box(pg,'#plants'); WX=box(pg,'.wx'); fc=box(pg,'#plants .pcard'); h2=box(pg,'#plants h2')
        ok(abs(T['t']-M['t'])<=1 and abs(WX['l']-PL['l'])<=1 and abs(fc['l']-h2['l'])<=1 and pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"),f"E9 {w} px: twee kolommen, gelijke randen, eerste kaart onder de titel, geen horizontale scroll (kolombreedte {WX['w']:.0f} px)"); pg.close(); c.close()
    for w in (900,1024,1099):
        c,pg=hv('page=home',w,800); T=box(pg,'#tasks'); M=box(pg,'#month'); ok(T['t']<M['t'] and abs(T['l']-M['l'])<=1 and pg.evaluate("document.querySelector('.page').classList.contains('wide')"),f"E10 {w} px (iPad liggend/klein venster): nog één kolom, wel de brede kolom; niets naast elkaar gedrukt"); pg.close(); c.close()
    c,pg=hv('page=home',744,1133,'pad'); ok(pg.evaluate("document.querySelector('.page').classList.contains('wide')")==False and pg.evaluate("!document.querySelector('#plants .ph-row').style.getPropertyValue('--ux-bleed')")==False,"E11 iPad staand (744 px, geen zijbalk): de pagina krijgt géén extra breedte; de rij wel dezelfde uitlijning"); ok(pg.evaluate("getComputedStyle(document.querySelector('#plants .ph-row')).maskImage")in('none',''),"E11b …en geen uitloop-masker onder 900 px"); pg.close(); c.close()
    c,pg=hv('page=home',390,844,'phone'); fc=box(pg,'#plants .pcard'); h2=box(pg,'#plants h2'); rowb=box(pg,'#plants .ph-row'); ok(abs(fc['l']-h2['l'])<=1 and rowb['l']<=1,f"E12 iPhone: de eerste kaart staat onder de titel (kaart {fc['l']:.0f}, titel {h2['l']:.0f}); de rij loopt nog steeds tot de schermrand ({rowb['l']:.0f})"); pg.close(); c.close()
    c,pg=hv('page=home&extra=1',1440); ok(pg.evaluate("document.querySelector('.page').classList.contains('ux-home-grid')")==False and pg.evaluate("document.querySelectorAll('[data-ux]').length")==0,"E13 een extra blok op Home (opbouw niet eenduidig): geen raster, niets gelabeld, de pagina blijft één kolom"); T=box(pg,'#tasks'); M=box(pg,'#month'); ok(T['t']<M['t'],"E13b …en de blokken staan gewoon onder elkaar"); pg.close(); c.close()
    c,pg=hv('page=home&nowide=1',1440); P=box(pg,'.page'); ok(pg.evaluate("document.querySelector('.page').classList.contains('ux-wide')") and abs(P['w']-1024)<=1,f"E14 doet de klasse 'wide' in jouw app niets (hier nagebootst), dan neemt de eigen reserve het over: {P['w']:.0f} px"); pg.close(); c.close()
    c,pg=hv('page=home',1440); pg.evaluate("MV.render();MV.render();MV.render()"); pg.wait_for_timeout(400); r1=pg.evaluate("MV.align.runs"); pg.wait_for_timeout(700); r2=pg.evaluate("MV.align.runs")
    ok(pg.evaluate("document.querySelectorAll('[data-ux]').length")==6 and pg.evaluate("document.querySelectorAll('.ux-home-grid').length")==1 and r2==r1,f"E15 na herhaald tekenen: 6 gelabelde blokken, één raster, en in rust loopt de code niet door ({r1} = {r2} uitvoeringen: geen lus)"); pg.close(); c.close()
    c,pg=hv('page=home',1440); pg.set_viewport_size({'width':1000,'height':800}); pg.wait_for_timeout(500); T=box(pg,'#tasks'); M=box(pg,'#month'); ok(T['t']<M['t']-1,"E16 het venster smaller maken (1440 → 1000): het raster klapt dicht tot één kolom"); pg.set_viewport_size({'width':390,'height':844}); pg.wait_for_timeout(500); ok(pg.evaluate("document.querySelector('.page').classList.contains('wide')")==False,"E16b …en op telefoonbreedte is de extra breedte weer weg"); pg.close(); c.close()
    # ============================================================ F. Profiel en Testlab
    for page_,forms in [('settings','plain'),('settings','label'),('testlab','plain')]:
        c,pg=hv(f'page={page_}&forms={forms}',1440); P=box(pg,'.page')
        ok(abs(P['w']-G)<=1 and abs(P['l']-GL['l'])<=1,f"F1 {page_} ({forms}): even breed als Mijn tuin en begint op dezelfde plek ({P['w']:.0f} px, links {P['l']:.0f})"); 
        lefts=pg.evaluate("[...document.querySelector('.page').children].slice(1).map(e=>Math.round(e.getBoundingClientRect().left))"); ok(len(set(lefts))==2,f"F2 {page_}: twee kolommen (twee linkerranden: {sorted(set(lefts))})")
        cols=pg.evaluate("(()=>{const k=[...document.querySelector('.page').children];const p=document.querySelector('.page').getBoundingClientRect();return k.slice(1).every(e=>{const r=e.getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1})&&k[0].getBoundingClientRect().width>p.width*.9})()"); ok(cols,f"F3 {page_}: geen kaart steekt buiten de kolom en de titel loopt over beide kolommen")
        pg.close(); c.close()
    c,pg=hv('page=settings&forms=plain',1440); wk=pg.evaluate("(()=>{const h=[...document.querySelectorAll('.page > h2')][0];const n=h.nextElementSibling;return [Math.round(h.getBoundingClientRect().left),Math.round(n.getBoundingClientRect().left),h.getBoundingClientRect().bottom<=n.getBoundingClientRect().top+1]})()"); ok(wk[0]==wk[1] and wk[2],f"F4 de kop 'Weergave' staat in dezelfde kolom direct boven zijn kaart (niet losgeraakt) {wk}"); pg.close(); c.close()
    for forms in ('plain','label'):
        c,pg=hv(f'page=settings&forms={forms}',1440)
        g=pg.evaluate("""(()=>{const card=[...document.querySelectorAll('.page .card')].find(c=>c.querySelector('input[type=range]'));const els=[...card.querySelectorAll('.lbl,label')];
          const by=t=>els.find(e=>(e.textContent||'').trim().startsWith(t));const cap=[...card.querySelectorAll('p')].find(p=>p.textContent.includes('nachtmodus'));const split=card.querySelector('.split');
          const glas=by('Glas'),taal=by('Taal'),thema=by('Thema');const cr=card.getBoundingClientRect();
          return {g1:glas.getBoundingClientRect().top-cap.getBoundingClientRect().bottom,g2:taal.getBoundingClientRect().top-split.getBoundingClientRect().bottom,top:thema.getBoundingClientRect().top-cr.top,cls:els.filter(e=>e.classList.contains('ux-flabel')).length}})()""")
        ok(g['g1']>=12 and g['g2']>=12 and g['top']<=20,f"F5 Profiel ({forms}): ruimte boven 'Glas' ({g['g1']:.0f} px) en 'Taal' ({g['g2']:.0f} px) (was ± 4–6 px); 'Thema' bovenaan krijgt géén extra ruimte (bovenrand kaart {g['top']:.0f} px)")
        pg.close(); c.close()
    c,pg=hv('page=settings&forms=plain',1440); pg.evaluate("MV.render();MV.render();MV.render()"); pg.wait_for_timeout(400); r1=pg.evaluate("MV.align.runs"); pg.wait_for_timeout(600); r2=pg.evaluate("MV.align.runs"); ok(pg.evaluate("document.querySelectorAll('.ux-flabel').length")==2 and r1==r2,f"F6 na herhaald tekenen: precies 2 velden met extra ruimte (Glas, Taal) en geen lus ({r1}={r2})"); pg.close(); c.close()
    c,pg=hv('page=settings&forms=plain',1100); lefts=pg.evaluate("[...document.querySelector('.page').children].map(e=>Math.round(e.getBoundingClientRect().left))"); ok(len(set(lefts))==1,"F7 op 1100 px blijft Profiel één kolom (twee kolommen pas vanaf 1180 px)"); pg.close(); c.close()
    c,pg=hv('page=settings&forms=plain',390,844,'phone'); ok(pg.evaluate("document.querySelector('.page').classList.contains('ux-cols')")and pg.evaluate("getComputedStyle(document.querySelector('.page')).columnCount")in('auto','1') and pg.evaluate("document.querySelector('.page').classList.contains('wide')")==False and pg.evaluate("document.querySelectorAll('.ux-flabel').length")==2,"F8 op een iPhone: één kolom, geen extra breedte; de extra ruimte boven velden geldt wel (2 velden)"); pg.close(); c.close()
    for pgname in ('garden',):
        c,pg=hv(f'page={pgname}',1440); ok(pg.evaluate("document.querySelector('.page').className")=='page wide' and pg.evaluate("document.querySelectorAll('[data-ux],.ux-cols,.ux-home-grid,.ux-wide').length")==0,"F9 Mijn tuin blijft onaangeroerd (klasse 'page wide', geen eigen klassen of labels)"); pg.close(); c.close()
    # ============================================================ G. algemeen
    ok(not errors,"G1 geen fouten in de console tijdens alle tests "+str(errors[:2]))
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    ok(names[-3:]==['intros','i18n15','align'] and len(files)==len(set(files))==81 and 'css/ext12.css' in files and names.index('homeadd')<names.index('align') and names.index('planner')<names.index('align'),"G2 index.html: i18n15 en align laden als allerlaatste (na homeadd, planner en intros); 13 stijlen + 68 scripts = 81 bestanden (was 78), geen dubbelen")
    ok(all(f in sw for f in files) and 'moestuin-v19' in sw and "searchParams.has('secret')" in sw and 'icons/apple-touch-icon.png' in sw,"G3 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v19'")
    ok(idx.count('?v=2.9.5')==81 and 'name="referrer" content="same-origin"' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"G4 versie 2.9.5 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    vt=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); ok(re.search(r"v:\s*'([0-9.]+)'",vt).group(1)=='2.9.5',"G5 version.js: 2.9.5 (de versiegeschiedenis neemt de notities hieruit over als history.js nog niet bijgewerkt is)")
    css=open(os.path.join(ROOT,'css/ext12.css'),encoding='utf-8').read(); ok(css.count('{')==css.count('}') and 'min-width:100%' not in css,"G6 css/ext12.css: accolades kloppen")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
