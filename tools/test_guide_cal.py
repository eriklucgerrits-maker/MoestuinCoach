# Test 2.6: begeleiding (pop-up na starten, uitleg per stap/fase, link naar Kennis) en kalender/seizoen/legenda.
import json, sys, time
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,w=390,h=844,lang='nl',theme='light',today='2027-03-10',extra=''):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<800)
    ctx.add_init_script(f"window.__local=true;window.__today='{today}';localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');localStorage.setItem('mv.tour.x','1');{extra}")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST); pg.wait_for_selector(".auth,#view")
    pg.evaluate("MV.store.setUser({$id:'u1',name:'Erik',email:'e@x.nl',labels:[]}).then(()=>{location.hash='#/home';MV.render()})"); pg.wait_for_selector('#view'); return ctx,pg
def go(pg,h,w=250): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def start(pg,crop='tomaat-rond',date=None,name='Tommie'):
    go(pg,'#/start',150); pg.fill('input[name=name]',name); pg.select_option('select[name=crop]',crop)
    if date: pg.fill('input[name=date]',date)
    pg.click('form[data-form=startPlant] button[type=submit]')
def txt(pg,sel): return pg.inner_text(sel)
def rect(pg,sel): return pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}}",sel)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ============================================================ G. begeleiding
    ctx,pg=newpage(b); start(pg); pg.wait_for_selector('#modal .tipsheet',timeout=5000); pg.wait_for_timeout(150); body=txt(pg,'#modal')
    ok('Tommie is gestart!' in txt(pg,'#modal .sheet-head') and pg.locator('#modal .tip-block').count()==3,"G1 na het starten van een plant verschijnt een pop-up 'Tommie is gestart!' met 3 blokken (Nu / Zo doe je het / Wat verwacht je)")
    heads=[x.strip().lower() for x in pg.locator('#modal .tip-block h4').all_inner_texts()]; ok(heads==['nu','zo doe je het','wat verwacht je'],"G1b kopjes: "+str(heads))
    ok('Is het zaadje gekiemd?' in txt(pg,'#modal .tip-block:nth-of-type(1)') and 'Zie je de eerste kiemblaadjes' in body,"G2 'Nu' = de eerstvolgende taak (kiemen) mét de bijbehorende hint")
    ok('Gezaaid op' in body and 'Eerste oogst verwacht rond' in body and 'Uitplanten kan pas na de nachtvorst: vanaf 16 mei' in body,"G3 'Wat verwacht je': gezaaid op, eerste oogst, en de vorstwacht (uitplanten vanaf 16 mei) wordt altijd genoemd")
    ok('Op Home zie je elke dag' in body and pg.locator('#modal .tip-daily').count()==1 and 5<=pg.locator('#modal .tip-block li').count()<=8 and 'Kiemen rond 17 maart' in body and 'Verspenen rond 31 maart' in body,"G4 compact: 5–8 punten; stappen met korte namen ('Kiemen rond 17 maart', geen vraagzin); de Home-uitleg als aparte rustige regel")
    ok(pg.locator('#modal .tip-ico svg,#modal .tip-ico .em').count()==1,"G5 gewasicoon bovenaan"); pg.screenshot(path='/tmp/g_start.png')
    ok(pg.locator('#modal .sheet-foot button').count()==2 and 'Meer tips' in txt(pg,'#modal .sheet-foot') and 'Begrepen' in txt(pg,'#modal .sheet-foot'),"G6 voet: 'Meer tips' en 'Begrepen'")
    pg.click('[data-act=guideMore]'); pg.wait_for_timeout(250); ok(pg.locator('#modal').count()==0 and pg.evaluate("MV.S.plantTab")=='know' and pg.locator('details.acc[open]').count()>=1,"G7 'Meer tips' sluit de pop-up en opent het tabblad Kennis, met de fase van nu open")
    ok(pg.evaluate("(()=>{const o=[...document.querySelectorAll('details.acc[open] > summary > span')].map(x=>x.textContent.trim());return o.includes(MV.i18n.t('phase.germination'))})()"),"G7b de geopende fase is 'Ontkiemen' (de fase van nu)"); ctx.close()
    # toekomstige zaaidatum
    ctx,pg=newpage(b); start(pg,date='2027-03-15'); pg.wait_for_selector('#modal .tipsheet',timeout=5000); body=txt(pg,'#modal'); ok('Je zaaidatum is 15 maart' in body and 'Zaaien' in txt(pg,'#modal .tip-block:nth-of-type(1)') and 'Gezaaid op' not in body,"G8 zaaidatum in de toekomst: 'Je zaaidatum is 15 maart…' en 'Nu: Zaaien'"); pg.click('[data-act=closeModal] >> nth=-1') if pg.locator('.sheet-foot [data-act=closeModal]').count()==0 else pg.click('.sheet-foot [data-act=closeModal]'); pg.wait_for_timeout(150); ok(pg.locator('#modal').count()==0,"G9 'Begrepen' sluit"); ctx.close()
    # niet meer tonen
    ctx,pg=newpage(b); start(pg); pg.wait_for_selector('#modal .tipsheet'); pg.check('#modal input[data-change=tipsHide]'); pg.wait_for_timeout(100)
    ok(pg.evaluate("localStorage.getItem('mv.hideStartTips')")=='1' and pg.evaluate("MV.prefs.data.hideStartTips")==True,"G10 'Niet meer tonen' wordt onthouden (lokaal én in de accountvoorkeuren)"); pg.click('.sheet-foot [data-act=closeModal]')
    start(pg,crop='sla-boter',name='Krokant'); pg.wait_for_timeout(1400); ok(pg.locator('#modal').count()==0 and pg.evaluate("location.hash").startswith('#/plant/'),"G11 volgende plant: geen pop-up meer"); ctx.close()
    ctx,pg=newpage(b); start(pg); pg.evaluate("location.hash='#/home'"); pg.wait_for_timeout(1300); ok(pg.locator('#modal').count()==0,"G12 wie meteen wegklikt krijgt de pop-up niet alsnog"); ctx.close()
    # info per stap
    ctx,pg=newpage(b); start(pg); pg.wait_for_selector('#modal .tipsheet'); pg.evaluate("MV.act.closeModal()"); pg.evaluate("MV.S.plantTab='plan'; MV.store.crops.find(c=>c.id==='tomaat-rond').problems=['slakken','meeldauw']; MV.render({keepScroll:true})"); pg.wait_for_timeout(150)
    ns=pg.locator('ol.timeline li.step').count(); ok(ns>=6 and pg.locator('ol.timeline li.step .info-btn').count()==ns,f"G13 Plan: elke stap in de tijdlijn heeft een ⓘ-knop ({ns} stappen)")
    ok(pg.locator('.row.task .info-btn').count()>=1 and pg.locator('.row.rec .info-btn').count()>=1,"G14 ook bij 'Nu aan de beurt' en bij de terugkerende verzorging (water)")
    stn=pg.locator('.stepper .st'); ok(stn.count()>=5 and pg.locator('.stepper .st[role=button][tabindex="0"]').count()==stn.count(),f"G15 de stappenbalk bovenaan is aanklikbaar ({stn.count()} stappen, role=button, toetsenbord)")
    first=pg.locator('ol.timeline li.step .info-btn').nth(4); lab=first.get_attribute('aria-label'); ok(lab.startswith('Uitleg bij '),"G16 ⓘ heeft een toegankelijk label: "+lab)
    # uitplanten (wacht op vorst)
    pg.evaluate("document.querySelector('.stepper .st[data-key=transplant]').click()"); pg.wait_for_selector('#modal .tipsheet'); t=txt(pg,'#modal')
    tl=t.lower(); ok('Uitplanten' in txt(pg,'#modal .sheet-head') and 'Fase: Uitplanten' in t and 'Gepland rond 16 mei' in t and 'wat wordt er verwacht' in tl and 'tips voor deze fase' in tl,"G17 stappenbalk → uitplanten: titel, 'Fase: Uitplanten', 'Gepland rond 16 mei' (vorstwacht), verwachting en tips")
    ok(pg.locator('#modal .sheet-foot a[href="#/crop/tomaat-rond"]').count()==1 and pg.locator('#modal [data-act=guideDo]').count()==0 and 'Alles over Tomaat' in txt(pg,'#modal .sheet-foot'),"G18 een stap die nog niet kan (wacht op vorst): geen 'Nu bevestigen', wel 'Alles over Tomaat – Rond'")
    pg.click('[data-act=guideMore]'); pg.wait_for_timeout(250); ok(pg.evaluate("MV.S.plantTab")=='know' and pg.evaluate("[...document.querySelectorAll('details.acc[open] > summary > span')].map(x=>x.textContent.trim()).includes(MV.i18n.t('phase.transplant'))"),"G19 'Meer in Kennis' → Kennis, fase 'Uitplanten' open"); go(pg,'#/plant/p1',150); pg.evaluate("MV.S.plantTab='plan';MV.render({keepScroll:true})"); pg.wait_for_timeout(120)
    pg.locator('ol.timeline li.step .info-btn').nth(1).click(); pg.wait_for_selector('#modal .tipsheet'); ok('Gepland rond' in txt(pg,'#modal') and pg.locator('#modal [data-act=guideDo]').count()==1 and 'Nu bevestigen' in txt(pg,'#modal .sheet-foot'),"G20 de eerstvolgende stap (kiemen): 'Nu bevestigen'")
    pg.click('[data-act=guideDo]'); pg.wait_for_timeout(150); ci=pg.evaluate("window.__checkins"); ok(len(ci)==1 and ci[0]['key']=='germinate' and ci[0]['kind']=='step' and ci[0]['plant']=='p1' and pg.locator('#modal').count()==0,"G21 'Nu bevestigen' opent het bevestigen van die stap (key germinate, plant p1): "+json.dumps(ci))
    pg.evaluate("window.__checkins=[]"); pg.locator('.row.rec .info-btn').first.click(); pg.wait_for_selector('#modal .tipsheet'); t=txt(pg,'#modal'); tl=t.lower(); ok('Water geven' in txt(pg,'#modal .sheet-head') and 'Fase: Verzorgen' in t and 'let hierop' in tl and 'Slakken' in t and 'Echte meeldauw' in t,"G22 verzorging (water): fase Verzorgen + 'Let hierop' met de 2 plagen/ziekten van dit gewas")
    pg.click('[data-act=guideDo]'); pg.wait_for_timeout(120); ci=pg.evaluate("window.__checkins"); ok(len(ci)==1 and ci[0]['key']=='water' and ci[0]['kind']=='rec' and ci[0].get('quick')=='1',"G23 water → snel bevestigen (kind rec, quick): "+json.dumps(ci))
    pg.locator('ol.timeline li.step .info-btn').last.click(); pg.wait_for_selector('#modal .tipsheet'); ok('Fase: Oogsten' in txt(pg,'#modal') and 'Eerste oogst' in txt(pg,'#modal .sheet-head'),"G24 laatste stap (oogst): fase Oogsten"); pg.evaluate("MV.act.closeModal()")
    n1=pg.locator('.info-btn').count(); pg.evaluate("MV.render({keepScroll:true});MV.render({keepScroll:true});MV.render({keepScroll:true})"); pg.wait_for_timeout(150); ok(pg.locator('.info-btn').count()==n1 and pg.locator('.st[data-act=stepInfo]').count()==pg.locator('.stepper .st').count(),"G25 herhaald tekenen: geen dubbele ⓘ-knoppen")
    pg.focus('.stepper .st[data-key=harden]'); pg.keyboard.press('Enter'); pg.wait_for_selector('#modal .tipsheet'); ok('Afharden' in txt(pg,'#modal .sheet-head'),"G26 toetsenbord: Enter op een stap in de stappenbalk opent de uitleg"); pg.evaluate("MV.act.closeModal()")
    pg.evaluate("MV.S.plantTab='know'; MV.S.knowPhase='pricking'; MV.render({keepScroll:true})"); pg.wait_for_timeout(200); ok(pg.evaluate("[...document.querySelectorAll('details.acc')].filter(d=>d.open).map(d=>d.querySelector('summary>span').textContent.trim())").count('Verspenen')==1 and pg.evaluate("MV.S.knowPhase")=='',"G27 Kennis met 'verspenen' gevraagd: die fase open, voorkeur gewist"); pg.screenshot(path='/tmp/g_know.png'); ctx.close()
    # niet tijdens de rondleiding
    ctx,pg=newpage(b); pg.evaluate("MV.tour={active:true}"); start(pg); pg.wait_for_timeout(1300); ok(pg.locator('#modal').count()==0,"G28b tijdens de rondleiding verschijnt de pop-up niet"); ctx.close()
    # info zonder plant (rare route) crasht niet
    ctx,pg=newpage(b); pg.evaluate("MV.act.stepInfo({dataset:{plant:'bestaat-niet',key:'sow'}})"); ok(pg.locator('#modal').count()==0,"G28 onbekende plant: niets, geen fout"); ctx.close()
    # talen
    for lg,exp in [('de','Tommie'),('fr','Tommie'),('es','Tommie')]:
        ctx,pg=newpage(b,lang=lg); start(pg); pg.wait_for_selector('#modal .tipsheet'); t=txt(pg,'#modal'); heads=[x.strip() for x in pg.locator('#modal .tip-block h4').all_inner_texts()]
        ok(not any(h.lower() in ('nu','zo doe je het','wat verwacht je') for h in heads) and 'Gezaaid' not in t and 'Tommie' in t,f"G29 {lg.upper()}: pop-up volledig vertaald (kopjes {heads})")
        if lg=='de': pg.screenshot(path='/tmp/g_start_de.png')
        pg.evaluate("MV.act.closeModal()"); ctx.close()
    # ============================================================ K. kalender / seizoen / legenda
    ctx,pg=newpage(b,today='2027-12-10'); go(pg,'#/discover/calendar',250); ok(pg.locator('.matrix-wrap').count()==1 and 'verbergen' in txt(pg,'[data-act=calMatrix]'),"K1 Ontdek → Kalender: het jaaroverzicht staat standaard open (knop zegt 'Jaaroverzicht verbergen')")
    pg.click('[data-act=calMatrix]'); pg.wait_for_timeout(150); ok(pg.locator('.matrix-wrap').count()==0 and 'tonen' in txt(pg,'[data-act=calMatrix]'),"K2 weer dicht te klikken"); go(pg,'#/home',100); go(pg,'#/discover/calendar',200); ok(pg.locator('.matrix-wrap').count()==0,"K3 na wegklikken blijft jouw keuze (dicht) onthouden; het wordt niet steeds opnieuw geopend")
    pg.click('[data-act=calMatrix]'); pg.wait_for_timeout(150); ok(pg.locator('.matrix-wrap').count()==1,"K4 en weer open"); ctx.close()
    for theme in ['light','dark']:
        ctx,pg=newpage(b,theme=theme,today='2027-12-10'); go(pg,'#/crop/tomaat-rond',300)
        sb=pg.evaluate("(()=>{const s=document.querySelector('.season');const b=s.querySelector('.season-band');const h=s.querySelector('.season-head span.cur').getBoundingClientRect();const sr=s.getBoundingClientRect();const rows=s.querySelectorAll('.season-row');const l=rows[rows.length-1].getBoundingClientRect();const r=b?b.getBoundingClientRect():null;return {has:!!b,dl:r&&Math.abs(r.left-(h.left-3)),dw:r&&Math.abs(r.width-(h.width+6)),dt:r&&Math.abs(r.top-(h.top-3)),dh:r&&Math.abs(r.height-(l.bottom-h.top+6)),bg:b&&getComputedStyle(b).backgroundImage,pe:b&&getComputedStyle(b).pointerEvents,letter:getComputedStyle(s.querySelector('.season-head span.cur')).color,tint:getComputedStyle(document.documentElement).getPropertyValue('--tint').trim(),outline:getComputedStyle(s.querySelector('.season-row i.cur')).outlineStyle,month:s.querySelector('.season-head span.cur').textContent}})()")
        ok(sb['has'] and sb['dl']<=1.5 and sb['dw']<=1.5 and sb['dt']<=1.5 and sb['dh']<=1.5,f"K5 {theme}: zachte kolomgloed ligt precies om de huidige maand (D) — afwijking {[round(sb[k],1) for k in ('dl','dw','dt','dh')]}")
        ok('gradient' in sb['bg'] and sb['pe']=='none' and sb['outline']=='none',f"K6 {theme}: gloed is een verloop (geen wit blok), laat klikken door, de witte omlijning is weg (outline {sb['outline']})")
        ok(sb['month']=='D',"K6b huidige maand = D (december)")
        pg.screenshot(path=f'/tmp/k_season_{theme}.png',clip={'x':0,'y':0,'width':390,'height':520})
        # opnieuw positioneren bij andere breedte
        pg.set_viewport_size({"width":700,"height":844}); pg.wait_for_timeout(400); d=pg.evaluate("(()=>{const s=document.querySelector('.season');const b=s.querySelector('.season-band').getBoundingClientRect();const h=s.querySelector('.season-head span.cur').getBoundingClientRect();return Math.abs(b.left-(h.left-3))+Math.abs(b.width-(h.width+6))})()"); ok(d<=2,f"K7 {theme}: schermbreedte verandert (390→700): de gloed schuift mee ({round(d,1)}px)"); ctx.close()
    # legenda: geen lopende regel meer, netjes in kolommen
    results=[]
    for lg in ['nl','en','de','fr','es']:
        for w in [320,360,390,430,744]:
            ctx,pg=newpage(b,w,844,lang=lg,today='2027-12-10'); go(pg,'#/crop/tomaat-rond',250)
            r=pg.evaluate("""(()=>{const u=document.querySelector('.season ~ ul.lgd,.card ul.lgd');if(!u)return null;const li=[...u.querySelectorAll('li')];const card=u.closest('.card').getBoundingClientRect();const lines=li.map(x=>{const rg=document.createRange();rg.selectNodeContents(x.querySelector('span'));const tops=new Set([...rg.getClientRects()].map(q=>Math.round(q.top)));return tops.size});
              const tops=li.map(x=>Math.round(x.getBoundingClientRect().top));const cols=getComputedStyle(u).gridTemplateColumns.split(' ').length;const over=li.some(x=>{const q=x.getBoundingClientRect();return q.right>card.right-8||q.left<card.left});
              return {n:li.length,lines,rows:new Set(tops).size,cols,over,pl:document.querySelectorAll('.season ~ p.legend').length}})()""")
            results.append((lg,w,r)); ctx.close()
    bad=[(lg,w,r) for lg,w,r in results if not r or r['n']!=4 or r['over'] or r['pl']!=0]
    ok(not bad,"K8 legenda: 4 items, de oude lopende regel (p.legend) is vervangen, niets buiten de kaart — overal (5 talen × 5 breedtes) "+str(bad[:2]))
    wide=[(lg,w,r) for lg,w,r in results if w>=520]; ok(all(r['rows']==1 and r['cols']==4 for _,_,r in wide),"K9 ≥ 520 px: alle 4 items op één rij (4 kolommen)")
    ph=[(lg,w,r) for lg,w,r in results if w<520]; ok(all(r['cols']==2 and r['rows']==2 for _,_,r in ph),"K10 iPhone (320–430 px): nette 2 × 2 in plaats van een regel die afbreekt")
    nl=[(lg,w,r) for lg,w,r in results if lg in('nl','en') and w>=390]; ok(all(max(r['lines'])==1 for _,_,r in nl),"K11 NL/EN op iPhone-breedte (390–430 px): elk label past op één regel (ook in dit testbrowser-lettertype, dat breder is dan het iPhone-lettertype)")
    mx={(lg,w):max(r['lines']) for lg,w,r in results}; print("     regels per label (max):",{k:v for k,v in mx.items() if v>1} or 'overal 1')
    ok(all(max(r['lines'])<=2 for _,_,r in results),"K12 in elke taal en breedte hoogstens 2 regels per label (en die staan dan netjes uitgelijnd in zijn eigen cel)")
    ctx,pg=newpage(b,390,844,today='2027-12-10'); go(pg,'#/crop/tomaat-rond',250); sw=pg.evaluate("[...document.querySelectorAll('ul.lgd i')].map(i=>getComputedStyle(i).backgroundColor)"); ok(sw==['rgb(127, 168, 230)','rgb(240, 179, 90)','rgb(154, 140, 230)','rgb(111, 175, 123)'],"K13 legenda-kleurtjes zijn exact de kleuren van de balken (blauw, oranje, paars, groen): "+str(sw))
    pg.screenshot(path='/tmp/k_crop_m.png'); go(pg,'#/discover/calendar',250); ok(pg.locator('.matrix-wrap ~ ul.lgd i.lg-l').count()==4 and pg.evaluate("[...document.querySelectorAll('ul.lgd i.lg-l')].map(i=>i.textContent).join('')")=='VZUO',"K14 jaaroverzicht-legenda toont de letters V Z U O (zoals in de tabel)")
    ok(pg.evaluate("getComputedStyle(document.querySelector('.matrix td.cur')).backgroundColor")!='rgb(255, 255, 255)' and pg.evaluate("getComputedStyle(document.querySelector('.matrix thead th.cur')).fontWeight")in('800','700'),"K15 jaaroverzicht: huidige maand = zachte tint met getinte kop, geen wit blok")
    go(pg,'#/discover/crops',250); ms=pg.evaluate("(()=>{const i=document.querySelector('.mini-season i.cur');const cs=getComputedStyle(i);const a=getComputedStyle(i,'::after');return {o:cs.outlineStyle,dot:a.content,w:a.width,bg:a.backgroundColor}})()"); ok(ms['o']=='none' and ms['dot'] in ('\"\"','\"\"') and ms['w']=='4px',f"K16 kaartjes bij Gewassen: huidige maand = klein stipje onder het blokje, geen witte omlijning ({ms})")
    pg.screenshot(path='/tmp/k_crops_m.png'); ctx.close()
    ctx,pg=newpage(b,1200,800,today='2027-12-10',theme='dark'); go(pg,'#/crop/tomaat-rond',300); pg.screenshot(path='/tmp/k_crop_d.png',clip={'x':0,'y':0,'width':1200,'height':420}); ok(pg.locator('ul.lgd').count()==1,"K17 desktop: legenda aanwezig"); ctx.close()
    # voor/na
    ctx=b.new_context(viewport={"width":390,"height":844}); ctx.add_init_script("window.__local=true;window.__today='2027-12-10';localStorage.setItem('mv.theme','dark');localStorage.setItem('mv.tour.x','1')"); q=ctx.new_page(); q.goto(HOST+'?bare=1'); q.wait_for_selector('#view,.auth'); q.evaluate("MV.store.setUser({$id:'u1',name:'E',email:'e@x.nl',labels:[]}).then(()=>{location.hash='#/crop/tomaat-rond';MV.render()})"); q.wait_for_selector('.season'); q.wait_for_timeout(200)
    ok(q.evaluate("getComputedStyle(document.querySelector('.season-row i.cur')).outlineStyle")=='solid' and q.locator('p.legend').count()==1 and q.locator('.season-band').count()==0,"K18 (controle) zonder 2.6 heeft de balk de witte omlijning en de lopende legenda: de test meet het echte verschil"); q.screenshot(path='/tmp/k_crop_before.png'); ctx.close()
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
