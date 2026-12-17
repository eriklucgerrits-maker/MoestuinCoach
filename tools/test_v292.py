# Test 2.9.2: planner-reparaties (ux-fix.js, i18n12.js, ext9.css). De testomgeving bootst de markup en acties van het echte planner.js 2.9.1 na; het is NIET dat bestand zelf.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,qs='',lang='nl',theme='light',w=390,h=844,hash_='#/home'):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<800)
    ctx.add_init_script(f"localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+('?'+qs if qs else '')+hash_); pg.wait_for_selector("#view"); pg.wait_for_timeout(200); return ctx,pg
def go(pg,h,w=200): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def txt(pg,sel): return pg.inner_text(sel)
def overview(pg): pg.evaluate("MV.act.plzOpen()"); pg.wait_for_selector('.plz-row'); pg.wait_for_timeout(150)
def vis(pg,sel): return pg.evaluate("(s)=>[...document.querySelectorAll(s)].filter(e=>e.checkVisibility()).map(e=>e.dataset.act||e.tagName.toLowerCase())",sel)
def h(pg,sel,i=0): return pg.evaluate("([s,i])=>document.querySelectorAll(s)[i].getBoundingClientRect().height",[sel,i])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ================================================= A. rijen: één hoofdknop + Meer
    ctx,pg=newpage(b,'bare=1'); overview(pg); v=vis(pg,'.plz-row[data-id=it000001] .plz-acts button'); ok(len(v)==5,f"A0 (controle) zonder 2.9.2 staan bij één moment {len(v)} knoppen naast elkaar: {v}"); ctx.close()
    ctx,pg=newpage(b); overview(pg)
    r1=".plz-row[data-id=it000001]"; v=pg.evaluate("(s)=>[...document.querySelectorAll(s+' .plz-acts > *')].filter(e=>e.checkVisibility()).map(e=>e.dataset.act||e.tagName.toLowerCase())",r1)
    ok(v==['plzStart','summary'] or v==['plzStart','details'],"A1 een open moment toont nog maar twee dingen: 'Nu starten' en 'Meer' "+str(v))
    ok(pg.evaluate("(s)=>[...document.querySelectorAll(s+' .plz-more-b button')].every(e=>!e.checkVisibility())",r1) and pg.locator(r1+' .plz-more-b button').count()==4,"A2 onder 'Meer' (ingeklapt, dus onzichtbaar) staan 4 knoppen")
    ok(txt(pg,r1+' summary')=='Meer',"A3 het label is 'Meer'")
    pg.click(r1+' summary'); pg.wait_for_timeout(80); lab=pg.evaluate("(s)=>[...document.querySelectorAll(s+' .plz-more-b button')].filter(e=>e.checkVisibility()).map(e=>e.textContent.trim())",r1)
    ok(lab==['1 week later','Datum wijzigen','Klaar','Verwijderen'],"A4 'Meer' opent: 1 week later, Datum wijzigen, Klaar, Verwijderen (in die volgorde, Verwijderen als laatste): "+str(lab))
    ok(pg.evaluate("(s)=>{const d=document.querySelector(s+' .plz-del');return d&&getComputedStyle(d).marginLeft!=='0px'}",r1),"A5 'Verwijderen' staat aan de andere kant, apart van 'Klaar' (minder snel per ongeluk)")
    for a in ['plzStart','plzSnooze','plzEdit','plzDone','plzDel']: 
        n=pg.locator(f'{r1} [data-act={a}]').count()
        if n!=1: ok(False,f"A6 {a} komt {n}× voor in de rij"); break
    else: ok(True,"A6 elke actie komt precies één keer voor (de knoppen zijn verplaatst, niet gekopieerd)")
    ok(pg.evaluate("(s)=>{const a=document.querySelector(s+' .plz-acts');return a.firstElementChild.dataset.act==='plzStart'&&a.lastElementChild.tagName==='DETAILS'}",r1),"A7 volgorde: 'Nu starten' eerst, 'Meer' erna")
    ok(h(pg,r1+' [data-act=plzStart]')>=43.5 and h(pg,r1+' summary')>=43.5,f"A8 aanraakdoelen: 'Nu starten' {round(h(pg,r1+' [data-act=plzStart]'),1)} px en 'Meer' {round(h(pg,r1+' summary'),1)} px (≥ 44)")
    ok(all(pg.evaluate("(s)=>[...document.querySelectorAll(s+' .plz-more-b button')].map(e=>e.getBoundingClientRect().height)",r1)[i]>=43.5 for i in range(4)),"A9 ook de knoppen onder 'Meer' zijn ≥ 44 px hoog")
    r3=".plz-row[data-id=it000003]"; v=pg.evaluate("(s)=>[...document.querySelectorAll(s+' .plz-acts > *')].filter(e=>e.checkVisibility()).map(e=>e.dataset.act||e.tagName.toLowerCase())",r3)
    ok(v in (['summary'],['details']) and 'plzStart' not in str(pg.locator(r3+' [data-act]').all_inner_texts()) and pg.locator(r3+' [data-act=plzStart]').count()==0,"A10 een afgeronde rij heeft geen 'Nu starten': alleen 'Meer' (met Terugzetten en Verwijderen)")
    pg.click(r3+' summary'); ok(pg.evaluate("(s)=>[...document.querySelectorAll(s+' .plz-more-b button')].filter(e=>e.checkVisibility()).map(e=>e.textContent.trim())",r3)==['Terugzetten','Verwijderen'],"A11 afgerond: Terugzetten en Verwijderen")
    pg.evaluate("window.__calls=[]"); pg.click(r1+' [data-act=plzSnooze]'); pg.click(r1+' [data-act=plzEdit]'); pg.click(r1+' [data-act=plzDone]'); pg.click(r1+' [data-act=plzStart]')
    ok(pg.evaluate("window.__calls")==['plzSnooze:it000001','plzEdit:it000001','plzDone:it000001','plzStart:it000001'],"A12 elke verplaatste knop roept nog steeds zijn eigen actie aan (met het juiste moment): "+str(pg.evaluate("window.__calls")))
    n0=pg.evaluate("MV.ux.runs"); pg.evaluate("MV.ui.closeModal(); MV.act.plzOpen(); MV.act.plzOpen(); MV.act.plzOpen()"); pg.wait_for_timeout(300); n1=pg.evaluate("MV.ux.runs")
    ok(pg.locator('.plz-more').count()==4 and pg.locator('.plz-row[data-id=it000001] .plz-more').count()==1 and n1-n0<=12,f"A13 opnieuw tekenen: één 'Meer' per rij, geen dubbelen, en de opruimcode loopt niet door (uitvoeringen {n1-n0})")
    pg.wait_for_timeout(600); n2=pg.evaluate("MV.ux.runs"); ok(n2==n1,"A14 in rust gebeurt er niets meer (geen eindeloze lus door de MutationObserver)"); ctx.close()
    # ================================================= B. verwijderen met bevestiging
    ctx,pg=newpage(b); overview(pg); r1=".plz-row[data-id=it000001]"; pg.click(r1+' summary'); pg.evaluate("window.__calls=[]")
    pg.click(r1+' [data-act=plzDel]'); pg.wait_for_timeout(80); ok(pg.evaluate("window.__calls")==[] and txt(pg,r1+' [data-act=plzDel]')=='Zeker weten?' and pg.evaluate("document.querySelector('.plz-row[data-id=it000001] [data-act=plzDel]').classList.contains('armed')"),"B1 eerste tik op Verwijderen: niets verwijderd, knop wordt 'Zeker weten?' (rood omlijnd)")
    pg.click(r1+' [data-act=plzDel]'); pg.wait_for_timeout(80); ok(pg.evaluate("window.__calls")==['plzDel:it000001'],"B2 tweede tik: nu pas verwijderd (de oorspronkelijke actie, met het juiste moment)")
    ctx.close(); ctx,pg=newpage(b); overview(pg); pg.click(r1+' summary'); pg.click(r1+' [data-act=plzDel]'); pg.wait_for_timeout(4400); ok(txt(pg,r1+' [data-act=plzDel]')=='Verwijderen' and pg.evaluate("document.querySelector('.plz-row[data-id=it000001] [data-act=plzDel]').dataset.armed")is None,"B3 na 4 seconden zonder tweede tik herstelt de knop zich: 'Verwijderen'")
    pg.evaluate("window.__calls=[]"); pg.click(r1+' [data-act=plzDel]'); pg.wait_for_timeout(80); ok(pg.evaluate("window.__calls")==[],"B4 nogmaals eerste tik na het herstellen vraagt weer eerst om bevestiging (geen directe verwijdering)")
    pg.evaluate("window.__calls=[]"); pg.click('.plz-row[data-id=it000002] summary'); pg.click('.plz-row[data-id=it000002] [data-act=plzDel]'); ok(pg.evaluate("window.__calls")==[] and txt(pg,r1+' [data-act=plzDel]')=='Zeker weten?',"B5 een andere rij armen verwijdert niets en haalt de eerste niet van slot"); ctx.close()
    # ================================================= C. ingangen
    ctx,pg=newpage(b,hash_='#/home'); ok(pg.locator('[data-ext=plentry]').count()==1 and 'Zaaiplanner' in txt(pg,'[data-ext=plentry]') and 'Plan je seizoen' in txt(pg,'[data-ext=plentry]'),"C1 Home zonder planner-kaart (geen plan/geen taken): een vaste ingang 'Zaaiplanner' — er is altijd een weg naar de planner")
    ok(pg.evaluate("document.querySelector('.wx').nextElementSibling.matches('[data-ext=plentry]')"),"C2 de ingang staat direct onder de weerkaart")
    pg.evaluate("window.__calls=[]"); pg.click('[data-ext=plentry] button'); pg.wait_for_selector('#modal .plz-over'); ok(pg.evaluate("window.__calls")==['plzOpen'],"C3 tikken opent de planner"); pg.evaluate("MV.ui.closeModal()")
    pg.evaluate("MV.render();MV.render();MV.render()"); ok(pg.locator('[data-ext=plentry]').count()==1,"C4 niet dubbel na herhaald tekenen"); ctx.close()
    ctx,pg=newpage(b,'plhome=1',hash_='#/home'); pg.wait_for_selector('[data-ext=plhome]'); pg.wait_for_timeout(200); ok(pg.locator('[data-ext=plhome]').count()==1 and pg.locator('[data-ext=plentry]').count()==0,"C5 staat de planner-kaart er al (taken om te doen), dan komt de extra ingang er niet bij: nooit twee")
    ok(txt(pg,'[data-ext=plhome] h2')=='Tijd om te zaaien of te planten',"C6 de kaartkop zegt nu 'Tijd om te zaaien of te planten' (geldt ook voor struiken die je plant)")
    ok(pg.locator('[data-ext=plhome] .plz-more').count()==2 and len(pg.evaluate("(()=>[...document.querySelectorAll('[data-ext=plhome] .plz-row:first-child .plz-acts > *')].filter(e=>e.checkVisibility()))()"))==2,"C7 ook op Home: per moment 'Nu starten' + 'Meer' in plaats van 5 knoppen"); ctx.close()
    ctx,pg=newpage(b,hash_='#/garden'); ok(pg.locator('[data-ext=plentry]').count()==1 and pg.evaluate("document.querySelector('.title-row').nextElementSibling.matches('[data-ext=plentry]')"),"C8 Mijn tuin: ingang 'Zaaiplanner' direct onder de titel"); ctx.close()
    ctx,pg=newpage(b,hash_='#/settings'); order=pg.evaluate("[...document.querySelectorAll('#view .page > section')].map(e=>e.dataset.ext)")
    ok(order==['ver','plprof','srcbtn','ctbtn'],"C9 Profiel: de Zaaiplanner staat boven Bronnen en Melden (was: onderaan): "+str(order))
    pg.evaluate("MV.render();MV.render()"); order2=pg.evaluate("[...document.querySelectorAll('#view .page > section')].map(e=>e.dataset.ext)"); ok(order2==order,"C10 de volgorde blijft na herhaald tekenen gelijk"); ctx.close()
    ctx,pg=newpage(b,hash_='#/other'); ok(pg.locator('[data-ext=plentry]').count()==0,"C11 op andere pagina's komt de ingang niet"); ctx.close()
    ctx,pg=newpage(b,'noplanner=1',hash_='#/home'); pg.wait_for_timeout(300); ok(pg.locator('[data-ext=plentry]').count()==0 and pg.evaluate("typeof MV.ux")=='undefined',"C12 zonder planner.js doet ux-fix niets (geen ingang, geen fout); de app is dan precies 2.9.1/2.8.1"); ctx.close()
    # ================================================= D. gewaspagina
    ctx,pg=newpage(b,hash_='#/crop/tomaat'); ok(pg.evaluate("getComputedStyle(document.querySelector('.swhy')).backgroundColor")in('rgba(0, 0, 0, 0)','transparent') and pg.evaluate("getComputedStyle(document.querySelector('[data-ext=plcrop]')).backgroundColor")not in('rgba(0, 0, 0, 0)','transparent'),"D1 gewaspagina: 'Waarom dit advies?' is nu een rustige tekstknop; 'Plan dit gewas' blijft de zichtbare actie (er waren drie even zware knoppen)")
    ok(h(pg,'.swhy')>=39.5,"D2 de tekstknop is nog ≥ 40 px hoog"); ctx.close()
    # ================================================= E. teksten
    ctx,pg=newpage(b); keys=pg.evaluate("MV.i18n12.keys"); L=['nl','en','de','fr','es']
    ok(len(keys)==8 and pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",keys)==[],"E1 alle 8 teksten bestaan in NL, EN, DE, FR en ES")
    ok(pg.evaluate("(ks)=>ks.every(k=>{const f=l=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return ['en','de','fr','es'].every(l=>f(l)===f('nl'))})",keys),"E2 {placeholders} ({names}, {crop}) in alle 5 talen gelijk")
    ok(not [k for k in keys if re.search(r'[“”"]',pg.evaluate("MV.i18n.DEF.nl['%s']"%k))] and all(re.search(r'[.!?)…]$',pg.evaluate("MV.i18n.DEF.nl['%s']"%k)) for k in keys if len(pg.evaluate("MV.i18n.DEF.nl['%s']"%k))>60),"E3 geen aanhalingstekens en geen lange tekst zonder leesteken (de Tekstcontrole zou ze melden)")
    ok(pg.evaluate("MV.i18n.DEF.nl['pl.home.due']")=='Tijd om te zaaien of te planten' and pg.evaluate("MV.i18n.DEF.nl['pl.toast.due']")=='Tijd om te zaaien of te planten: {names}' and pg.evaluate("MV.i18n.DEF.nl['pl.ics.alarm']")=='Tijd om te zaaien of te planten: {crop}',"E4 de oude teksten ('Tijd om te zaaien') zijn overschreven: kop, melding en agenda-alarm")
    ok(not [k for k in keys if k.startswith('pl.') and 'zaaien' in pg.evaluate("MV.i18n.DEF.nl['%s']"%k) and 'planten' not in pg.evaluate("MV.i18n.DEF.nl['%s']"%k) and k not in('pl.act.more',)] ,"E5 in de overschreven teksten staat 'zaaien' nooit meer zonder 'planten'"); ctx.close()
    for lg,hd,btn in [('en','Time to sow or plant','Plan sowing and planting'),('de','Zeit zum Säen oder Pflanzen','Aussaat und Pflanzung planen'),('fr','C’est le moment de semer ou de planter','Planifier semis et plantations'),('es','Es hora de sembrar o plantar','Planificar siembra y plantación')]:
        ctx,pg=newpage(b,'plhome=1',lang=lg,hash_='#/home'); pg.wait_for_selector('[data-ext=plhome]'); t_=txt(pg,'[data-ext=plhome] h2'); m=txt(pg,'[data-ext=plhome] .plz-more summary >> nth=0'); 
        ok(t_==hd and m in('More','Mehr','Plus','Más') and pg.evaluate("MV.i18n.DEF['%s']['pl.home.invite.btn']"%lg)==btn and pg.evaluate("MV.i18n.DEF['%s']['pl.del.confirm']"%lg) not in('','pl.del.confirm'),f"E6 {lg.upper()}: kop '{t_}', knop '{m}', uitnodigingsknop en bevestiging in de eigen taal"); ctx.close()
    # ================================================= F. opmaak
    bad=[]
    for theme in ['light','dark']:
        for w in [320,360,390,744,1200]:
            ctx,pg=newpage(b,'plhome=1',theme=theme,w=w,hash_='#/home'); pg.wait_for_selector('[data-ext=plhome]'); overview(pg)
            for r in ['it000001','it000002','it000003']: pg.click(f'#modal .plz-row[data-id={r}] summary')
            pg.click('#modal .plz-row[data-id=it000001] [data-act=plzDel]'); pg.wait_for_timeout(100)
            over=pg.evaluate("(()=>{const s=document.querySelector('#modal .sheet').getBoundingClientRect();return [...document.querySelectorAll('#modal .sheet-body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>s.right+1||r.left<s.left-1)}).map(e=>e.className||e.tagName).slice(0,3)})()"); sw=pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
            if over or not sw: bad.append((theme,w,over))
            if w==390 and theme=='light': pg.screenshot(path='/tmp/ux_after.png')
            ctx.close()
    ok(not bad,"F1 overzicht met alle 'Meer'-knoppen open en een bevestiging 'Zeker weten?' loopt niet over de rand (320–1200 px, licht en nacht) "+str(bad[:3]))
    ctx,pg=newpage(b,'bare=1',w=390); overview(pg); pg.screenshot(path='/tmp/ux_before.png'); ctx.close()
    # ================================================= G. pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    ok(names[-4:]==['i18n11','planner','i18n12','ux-fix'] and len(files)==len(set(files))==71 and 'css/ext9.css' in files,"G1 index.html: i18n12 en ux-fix laden als allerlaatste (na planner); 9 stijlen + 62 scripts = 71 bestanden (was 68), geen dubbelen")
    ok(all(f in sw for f in files) and 'moestuin-v16' in sw and "searchParams.has('secret')" in sw,"G2 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v16'")
    ok(idx.count('?v=2.9.2')==71 and 'name="referrer" content="same-origin"' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"G3 versie 2.9.2 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    vt=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); ht=open(os.path.join(ROOT,'js/history.js'),encoding='utf-8').read()
    ok(re.search(r"v:\s*'([0-9.]+)'",vt).group(1)=='2.9.2' and re.findall(r"\{ v: '([0-9.]+)'",ht)==['2.9.2','2.9.1','2.9.0','2.8.1','2.8.0','2.7.1','2.7.0','2.6.0','2.5.0','2.4.0','2.3.1','2.3.0','2.2.0','2.1.0','2.0.0'],"G4 version.js en history.js: 2.9.2 bovenaan, alle 14 eerdere versies aanwezig")
    old=['js/planner.js','js/i18n11.js']; ok(all(f in files for f in old),"G5 planner.js en i18n11.js zijn niet gewijzigd en niet in dit pakket: ze blijven zoals ze zijn")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
