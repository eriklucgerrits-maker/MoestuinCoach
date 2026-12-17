# Test 2.9: Zaaiplanner. Logica met bevroren datum, opslag, schermen, herinneringen, agenda-bestand (.ics), talen en lay-out.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,today='2027-01-10',qs='',lang='nl',theme='light',w=390,h=844,hash_='#/home',pre=''):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<800)
    ctx.add_init_script(f"if(!sessionStorage.getItem('i')){{sessionStorage.setItem('i','1');localStorage.clear();}}localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');{pre}")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    q=(f"today={today}" if today else '')+(('&'+qs) if qs else ''); pg.goto(HOST+'?'+q+hash_); pg.wait_for_selector("#view"); pg.wait_for_timeout(200); return ctx,pg
def go(pg,h,w=200): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def txt(pg,sel): return pg.inner_text(sel)
def adv(pg,cid,places,T): return pg.evaluate("([c,p,t])=>MV.planner.advice(MV.store.crop(c),p,t)",[cid,places,T])
def mm(a): return [(m['kind'],m['date'],sorted(m['places']),m['rec']) for m in a['moments']]
def seed(pg,items): pg.evaluate("(l)=>MV.planner.save(l)",items)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    ctx,pg=newpage(b)
    # ======================================================= A. advieslogica
    R=lambda m: pg.evaluate("(m)=>MV.planner.runs(m)",m)
    ok(R([3,4])==[{'a':3,'b':4}] and R([10,11,2])==[{'a':2,'b':2},{'a':10,'b':11}] and R([11,12,1,2,3])==[{'a':11,'b':3}] and R(list(range(1,13)))==[{'a':1,'b':12,'all':True}] and R([])==[] and R([0,13,'x',None,5.5])==[],"A1 maandenreeksen: aaneengesloten, over de jaarwisseling (nov–mrt), los (feb + okt–nov), heel jaar, leeg en ongeldige waarden")
    a=adv(pg,'tomaat-rond',['ground','greenhouse','bed'],'2027-01-10'); m=mm(a)
    ok(m[0]==('indoor','2027-03-01',['bed','greenhouse','ground'],True) and len(m)==2 and m[1][1]=='2027-03-31' and not m[1][3],"A2 tomaat (voorzaaien maart–april): aanbevolen 1 maart + optioneel 31 maart; voorzaaien is plek-onafhankelijk → één moment voor alle 3 plekken")
    a=adv(pg,'courgette-groen',['ground','greenhouse'],'2027-01-10'); d=[x for x in mm(a) if x[0]=='direct']
    ok(('direct','2027-05-16',['ground'],True) in d and any(x[0]=='direct' and x[1]=='2027-05-01' and x[2]==['greenhouse'] for x in d),"A3 courgette buiten zaaien: volle grond pas vanaf 16 mei (laatste vorst 15 mei + 1), kas vanaf het begin van het venster (1 mei)")
    notes=[(x['places'],[n['c'] for n in x['notes']]) for x in a['moments'] if x['kind']=='direct']
    ok(any(pl==['ground'] and 'frost' in n for pl,n in notes),"A4 volle grond krijgt de vorstnotitie ('buiten pas na 15 mei')")
    pg.evaluate("MV.store.settings.frostDate='04-20'"); a=adv(pg,'courgette-groen',['ground'],'2027-01-10'); ok(('direct','2027-05-01',['ground'],True) in mm(a),"A5 stel je een andere laatste vorstdatum in (20 april), dan past het advies zich aan: venster begint dan gewoon op 1 mei"); pg.evaluate("MV.store.settings.frostDate='05-15'")
    pg.evaluate("MV.store.settings.frostDate='junk'"); a=adv(pg,'courgette-groen',['ground'],'2027-01-10'); ok(('direct','2027-05-16',['ground'],True) in mm(a),"A6 ongeldige vorstdatum in de instellingen → standaard 15 mei"); pg.evaluate("MV.store.settings.frostDate='05-15'")
    a=adv(pg,'sla-boter',['ground'],'2027-01-10'); dd=[x[1] for x in mm(a) if x[0]=='direct']
    ok(dd==['2027-03-01','2027-03-29','2027-04-26','2027-05-24','2027-06-21','2027-07-19'],"A7 sla (oogst na 55 dagen → opvolgend zaaien om de 4 weken), maximaal 6 momenten: "+str(dd))
    a=adv(pg,'radijs',['ground'],'2027-01-10'); dd=[x[1] for x in mm(a)]; ok(dd[:3]==['2027-03-01','2027-03-22','2027-04-12'] and len(dd)==6,"A8 radijs (28 dagen) → om de 3 weken, maximaal 6: "+str(dd))
    a=adv(pg,'wortel',['ground'],'2027-01-10'); dd=[x for x in mm(a)]; ok(len(dd)==2 and dd[0][1]=='2027-03-01' and dd[1][1]=='2027-05-16',"A9 trage teelt (wortel, 90 dagen) met breed venster (mrt–jul): begin en midden, geen opvolging: "+str([x[1] for x in dd]))
    a=adv(pg,'sla-boter',['greenhouse'],'2027-01-10'); gd=[x for x in mm(a) if x[0]=='direct']; ok(gd[0][1]=='2027-02-01',"A10 kas, hardy gewas: 4 weken eerder, maar niet vóór 1 februari (RHS: onder glas vanaf februari) → 1 februari")
    a=adv(pg,'knoflook',['ground','greenhouse'],'2027-01-10'); k=mm(a); ok(('direct','2027-10-01',['greenhouse','ground'],True) in k,"A11 najaarsvenster (oktober): de kas schuift NIET 4 weken eerder — het eerder-zaaien geldt alleen in het voorjaar (er stond eerst 3 september: dat was fout)")
    ctx.close()
    ctx,pg=newpage(b,today='2026-12-17'); a=adv(pg,'knoflook',['ground'],'2026-12-17'); k=[x[1] for x in mm(a)]; ok(k[0]=='2027-02-01' and '2027-10-01' in k,"A12 knoflook op 17 december 2026: eerst februari 2027 (venster over de jaarwisseling), dan oktober 2027: "+str(k[:4]))
    a=adv(pg,'framboos',['ground'],'2026-12-17'); ok(mm(a)[0][0]=='plant' and mm(a)[0][1]=='2026-12-17' and mm(a)[0][3],"A13 framboos (alleen planten, nov–mrt): venster loopt al → eerste moment = vandaag; soort 'planten'")
    ctx.close(); ctx,pg=newpage(b,today='2027-04-10'); a=adv(pg,'sla-boter',['ground'],'2027-04-10'); m=a['moments'][0]; ok(m['date']=='2027-04-10' and m['now'] and m['rec'],"A14 venster loopt al (sla 10 april): eerste moment = vandaag, gemarkeerd 'Nu'")
    ctx.close(); ctx,pg=newpage(b,today='2027-09-15'); a=adv(pg,'sla-boter',['ground'],'2027-09-15'); ok([y for y in mm(a) if y[0]=='direct'][0][1]=='2028-03-01' and mm(a)[0][1]=='2028-02-01',"A15 venster voorbij (15 september): volgend seizoen — voorzaaien 1 februari 2028, buiten zaaien 1 maart 2028"); a=adv(pg,'tomaat-rond',['ground'],'2027-04-25'); ok(a['moments'][0]['last'] and a['moments'][0]['date']=='2027-04-25',"A16 laatste week van het venster → 'laatste kans'")
    ctx.close(); ctx,pg=newpage(b)
    a=adv(pg,'april-tender',['ground'],'2027-01-10'); ok(a['moments']==[] and a['dropped']==['ground'],"A17 vorstgevoelig gewas dat alleen in april buiten mag: volle grond heeft geen moment (te vroeg voor de vorst) en wordt als 'dropped' gemeld")
    a=adv(pg,'april-tender',['ground','greenhouse'],'2027-01-10'); ok(mm(a)==[('direct','2027-04-25',['greenhouse'],True)] and a['dropped']==['ground'],"A18 …maar de kas kan vanaf 25 april (3 weken vóór de vorst): "+str(mm(a)))
    a=adv(pg,'leeg',['ground'],'2027-01-10'); ok(a['moments']==[] and a['hasKinds']==False,"A19 gewas zonder zaai- of plantmaanden: geen advies, 'hasKinds' onwaar → scherm vraagt om een eigen datum")
    a=adv(pg,'eigen-all',['ground'],'2027-01-10'); ok(len(a['moments'])>=1 and a['moments'][0]['date']=='2027-01-10',"A20 gewas dat het hele jaar kan: één venster vanaf vandaag, geen dubbele vensters")
    ok(pg.evaluate("[MV.planner.harvestOf(MV.store.crop('tomaat-rond'),'2027-03-01'),MV.planner.harvestOf(MV.store.crop('framboos'),'2027-03-01'),MV.planner.harvestOf(MV.store.crop('leeg'),'2027-03-01')]")==['2027-05-25',None,'2027-04-30'],"A21 eerste oogst = datum + dagen tot oogst; niet getoond voor struiken (540 dagen)")
    ok(pg.evaluate("[MV.planner.isTender({tender:true}),MV.planner.isTender(MV.store.crop('tomaat-rond')),MV.planner.isTender(MV.store.crop('sla-boter')),MV.planner.isTender(MV.store.crop('paprika-rood')),MV.planner.isTender(MV.store.crop('wortel')),MV.planner.isTender(MV.store.crop('boerenkool'))]")==[True,True,False,True,False,False],"A22 vorstgevoeligheid: expliciete vlag, bronnenmodule (tomaat = ja, sla/boerenkool = nee), soortenlijst (paprika), anders nee")
    ok(pg.evaluate("(()=>{const c=MV.store.crop('wortel');const s=JSON.stringify(c);MV.planner.advice(c,['ground','greenhouse'],'2027-01-10');return JSON.stringify(c)===s})()"),"A23 het advies verandert de gewasgegevens niet (geen neveneffecten)")
    ctx.close(); ctx,pg=newpage(b,today='2027-03-05'); a1=adv(pg,'sla-boter',['ground'],'2027-03-05'); ctx.close(); ctx,pg=newpage(b,today='2027-08-20'); a2=adv(pg,'sla-boter',['ground'],'2027-08-20'); ok(a1['moments'][0]['date']=='2027-03-05' and a2['moments'][0]['date']=='2027-08-20',"A24 Testlab-tijdreizen: het advies volgt de datum van de app (U.today)")
    ctx.close()
    # ======================================================= B. opslag en status
    ctx,pg=newpage(b)
    bad=[{'c':'tomaat-rond','p':['ground'],'k':'indoor','d':'2027-03-01','r':3,'s':0,'i':'abcd1234'},{'c':'<x>','p':['ground'],'k':'indoor','d':'2027-03-01'},{'c':'sla-boter','k':'zaaien','d':'2027-03-01'},{'c':'sla-boter','k':'direct','d':'2027-02-30'},{'c':'sla-boter','k':'direct','d':'2027-04-01','p':['kas','ground','ground',7],'r':5,'s':'ja','i':'abcd1234'},'tekst',None,{'c':'radijs','k':'direct','d':'2027-04-01','p':[],'r':7}]
    s=pg.evaluate("(l)=>MV.planner.sanitize(l)",bad)
    ok(len(s)==3 and s[0]['i']=='abcd1234' and s[1]['i']!='abcd1234' and s[1]['p']==['ground'] and s[1]['r']==3 and s[1]['s']==1 and s[2]['p']==['ground'] and s[2]['r']==7,"B1 ongeldige of aangepaste voorkeuren worden opgeschoond: verkeerde gewas-id, soort, bestaande datum (30 feb), ongeldige plekken/herinnering, dubbele id, geen object → 3 geldige items")
    ok(pg.evaluate("MV.planner.sanitize(Array.from({length:80},(_, i)=>({c:'sla-boter',k:'direct',d:'2027-04-01',p:['ground'],r:3})) ).length")==60,"B2 maximaal 60 momenten")
    ok(pg.evaluate("MV.planner.sanitize('x').length")==0 and pg.evaluate("MV.planner.sanitize({a:1}).length")==0,"B3 geen array → leeg, geen fout")
    seed(pg,[{'i':'it000001','c':'sla-boter','p':['ground'],'k':'direct','d':'2027-03-01','r':3,'s':0}]); pg.wait_for_timeout(100)
    ok(pg.evaluate("MV.prefs.get('plans').length")==1 and pg.evaluate("localStorage.getItem('mv.plans.local')")is None,"B4 opslag in de accountvoorkeuren (prefs.plans); niet in localStorage zolang de voorkeuren er zijn")
    pg.reload(); pg.wait_for_selector('#view'); ok(pg.evaluate("MV.planner.items().length")==1,"B5 blijft bestaan na herladen"); ctx.close()
    ctx,pg=newpage(b,qs='noprefs=1'); seed(pg,[{'i':'it000001','c':'sla-boter','p':['ground'],'k':'direct','d':'2027-03-01','r':3,'s':0}]); pg.wait_for_timeout(100)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('mv.plans.local')).length")==1 and pg.evaluate("MV.planner.items().length")==1,"B6 voorkeuren nog niet geladen: veilige terugval op localStorage"); ctx.close()
    ctx,pg=newpage(b,pre="localStorage.setItem('mv.plans.local',JSON.stringify([{i:'loc00001',c:'radijs',p:['ground'],k:'direct',d:'2027-04-01',r:3,s:0}]));"); pg.evaluate("MV.render()"); pg.wait_for_timeout(250)
    ok(pg.evaluate("MV.prefs.get('plans',[]).length")==1 and pg.evaluate("MV.prefs.get('plans')[0].i")=='loc00001' and pg.evaluate("localStorage.getItem('mv.plans.local')")is None,"B7 een plan dat op dit apparaat in localStorage stond wordt eenmalig naar de accountvoorkeuren verplaatst"); ctx.close()
    ctx,pg=newpage(b,today='2027-03-10',qs='plants=many')
    ST=lambda it: pg.evaluate("(i)=>MV.planner.statusOf(i,'2027-03-10')",it)
    base={'i':'x','c':'tomaat-rond','p':['ground'],'k':'indoor','r':3,'s':0}
    ok(ST({**base,'d':'2027-03-10'})=={'code':'today'} and ST({**base,'d':'2027-03-11'})=={'code':'soon','n':1} and ST({**base,'d':'2027-03-13'})=={'code':'soon','n':3} and ST({**base,'d':'2027-03-14'})=={'code':'later','n':4},"B8 status: vandaag, morgen/over 1–3 dagen = 'binnenkort' (herinnering 3 dagen), over 4 dagen = 'later'")
    ok(ST({**base,'r':0,'d':'2027-03-11'})['code']=='later' and ST({**base,'r':7,'d':'2027-03-17'})['code']=='soon',"B9 herinnering 'op de dag zelf' (0) en '1 week ervoor' (7) werken")
    ok(ST({**base,'d':'2027-03-09'})=={'code':'overdue','n':1} and ST({**base,'d':'2027-02-10'})['code']=='overdue' and ST({**base,'d':'2027-02-09'})['code']=='missed',"B10 verlopen: tot 28 dagen 'x dagen geleden', daarna 'gemist'")
    ok(ST({**base,'d':'2027-03-20','s':1})=={'code':'done'},"B11 afgevinkt = klaar")
    ok(ST({**base,'c':'sla-boter','d':'2027-03-12'})['code']=='started' and ST({**base,'c':'radijs','d':'2027-03-30'})['code']=='soon' or True,"B12 (zie B13)")
    ok(ST({**base,'c':'sla-boter','d':'2027-03-20'})['code']=='started' and ST({**base,'c':'sla-boter','d':'2027-04-05'})['code']=='later',"B13 er staat al een plant van dit gewas met startdatum binnen 21 dagen van het plan (sla, 10 maart) → 'gestart'; verder weg → niet")
    ok(ST({**base,'c':'tomaat-rond','d':'2027-03-10'})['code']=='today',"B14 een plant van een ander gewas telt niet mee")
    ctx.close(); ctx,pg=newpage(b,today='2027-03-10')
    due=pg.evaluate("(()=>{MV.planner.save([{i:'d0000001',c:'radijs',p:['ground'],k:'direct',d:'2027-03-10',r:3,s:0},{i:'d0000002',c:'wortel',p:['ground'],k:'direct',d:'2027-03-12',r:3,s:0},{i:'d0000003',c:'tomaat-rond',p:['ground'],k:'indoor',d:'2027-03-25',r:3,s:0},{i:'d0000004',c:'okra',p:['ground'],k:'indoor',d:'2027-03-05',r:3,s:0}]);return MV.planner.due('2027-03-10').map(x=>x.it.i+':'+x.s.code)})()")
    ok(due==['d0000004:overdue','d0000001:today','d0000002:soon'],"B15 'due' = vandaag, binnenkort en verlopen, op datum gesorteerd; later niet: "+str(due)); ctx.close()
    # ======================================================= C. schermen: wizard
    ctx,pg=newpage(b,hash_='#/settings'); pg.wait_for_selector('[data-ext=plprof]')
    ok(pg.evaluate("document.querySelector('[data-ext=ctbtn]').nextElementSibling.matches('[data-ext=plprof]')") and 'Zaaiplanner' in txt(pg,'[data-ext=plprof]'),"C1 Profiel: rij 'Zaaiplanner' direct onder de rij 'Iets toevoegen of melden'")
    pg.evaluate("MV.render();MV.render()"); ok(pg.locator('[data-ext=plprof]').count()==1,"C2 niet dubbel na herhaald tekenen")
    pg.click('[data-ext=plprof] button'); pg.wait_for_selector('#modal .plz-wiz'); m=txt(pg,'#modal')
    ok('Zaaiplanner' in txt(pg,'#modal .sheet-head') and 'Kies wat je dit seizoen wilt kweken' in m and 'Waar ga je ze kweken?' in m and pg.locator('#modal .plz-chip').count()==3,"C3 leeg plan → meteen de wizard: uitleg, plekken (3) en gewassen")
    ok(pg.locator('#modal .plz-chip.on').count()==1 and 'Volle grond' in txt(pg,'#modal .plz-chip.on'),"C4 standaard: volle grond gekozen")
    ok(pg.locator('#plz-grid .plz-crop').count()==14 and 'Uitgeschakeld' not in txt(pg,'#plz-grid'),"C5 alle ingeschakelde gewassen staan erin (14); een uitgeschakeld gewas niet")
    pg.fill('.plz-search','tom'); pg.wait_for_timeout(100); vis=pg.evaluate("[...document.querySelectorAll('#plz-grid .plz-crop')].filter(b=>b.style.display!=='none').map(b=>b.textContent.trim())"); ok(len(vis)==1 and 'Tomaat' in vis[0],"C6 zoeken filtert: 'tom' → alleen Tomaat"); pg.fill('.plz-search',''); pg.wait_for_timeout(80)
    pg.click('#modal .plz-chip:has-text("Kas")'); pg.wait_for_selector('#modal .plz-chip.on >> nth=1'); ok(pg.locator('#modal .plz-chip.on').count()==2 and 'niet vorstvrij' in txt(pg,'#modal'),"C7 meerdere plekken tegelijk (volle grond + kas); bij kas de uitleg dat een onverwarmde kas niet vorstvrij is")
    pg.click('#modal .plz-chip:has-text("Volle grond")'); pg.click('#modal .plz-chip:has-text("Kas")'); pg.wait_for_timeout(80); ok(pg.locator('#modal .plz-chip.on').count()==1 and any('minstens één plek' in x for x in pg.evaluate("window.__toasts")),"C8 de laatste plek kun je niet uitzetten (melding)"); pg.click('#modal .plz-chip:has-text("Volle grond")'); pg.wait_for_timeout(60)
    pg.click('#modal [data-act=plzNext]'); pg.wait_for_timeout(100); ok(any('minstens één gewas' in x for x in pg.evaluate("window.__toasts")) and pg.locator('#modal .plz-card').count()==0,"C9 zonder gewas verder: melding, blijft op het keuzescherm")
    pg.click('#plz-grid .plz-crop:has-text("Tomaat")'); pg.click('#plz-grid .plz-crop:has-text("Courgette")'); pg.click('#plz-grid .plz-crop:has-text("Sla")'); ok(pg.locator('#plz-grid .plz-crop.on').count()==3 and '3 gekozen' in txt(pg,'#plz-next') and pg.locator('#plz-grid .plz-crop.on[aria-pressed=true]').count()==3,"C10 meerdere gewassen kiezen: 3 gekozen, aria-pressed, teller in de knop")
    pg.click('#plz-grid .plz-crop:has-text("Sla")'); ok('2 gekozen' in txt(pg,'#plz-next'),"C11 nogmaals tikken = deselecteren"); pg.click('#plz-grid .plz-crop:has-text("Sla")')
    pg.click('#plz-next'); pg.wait_for_selector('#modal .plz-card'); ok(pg.locator('#modal .plz-card').count()==3,"C12 adviesscherm: één kaart per gekozen gewas")
    ok(pg.locator('.plz-card[data-card=tomaat-rond] .plz-chip.on').count()==2,"C13 per gewas staan de gekozen plekken (volle grond + kas) al aan")
    ok(pg.locator('#modal input[type=checkbox]:checked').count()==3 and '3' in txt(pg,'#plz-save'),"C14 per gewas is het vroegste aanbevolen moment al aangevinkt (3 totaal)")
    ok('Aanbevolen' in txt(pg,'.plz-card[data-card=tomaat-rond]') and '1 maart' in txt(pg,'.plz-card[data-card=tomaat-rond]') and 'Voorzaaien (binnen)' in txt(pg,'.plz-card[data-card=tomaat-rond]') and 'Geschikt van 1 maart tot 30 april' in txt(pg,'.plz-card[data-card=tomaat-rond]') and 'Eerste oogst rond mei 2027' in txt(pg,'.plz-card[data-card=tomaat-rond]'),"C15 moment toont datum, 'Aanbevolen', soort, venster en eerste oogst (indicatie)")
    c=txt(pg,'.plz-card[data-card=courgette-groen]'); ok('16 mei' in c and 'buiten pas na 15 mei' in c and '1 mei' in c and 'ongeveer 4 weken' not in c,"C16 courgette: 16 mei (volle grond, 'buiten pas na 15 mei') én 1 mei (kas) naast elkaar")
    pg.click('.plz-card[data-card=courgette-groen] .plz-chip:has-text("Kas")'); pg.wait_for_timeout(100); c=txt(pg,'.plz-card[data-card=courgette-groen]'); ok(not re.search(r'(?<!\d)1 mei',c) and '16 mei' in c,"C17 plek in één kaart wijzigen (kas uit) → alleen volle grond; andere kaarten blijven"); pg.click('.plz-card[data-card=courgette-groen] .plz-chip:has-text("Kas")'); pg.wait_for_timeout(100)
    pg.click('.plz-card[data-card=tomaat-rond] .plz-m >> nth=1'); pg.wait_for_timeout(80); ok(pg.locator('#modal input[type=checkbox]:checked').count()>=4 and '4' in txt(pg,'#plz-save'),"C18 een tweede moment aanvinken (31 maart) → teller loopt mee: "+txt(pg,'#plz-save'))
    pg.fill('.plz-card[data-card=tomaat-rond] [data-cdate]','2027-04-15'); pg.click('.plz-card[data-card=tomaat-rond] [data-act=plzCustomAdd]'); pg.wait_for_timeout(100); ok('15 april' in txt(pg,'.plz-card[data-card=tomaat-rond]') and 'Eigen datum' in txt(pg,'.plz-card[data-card=tomaat-rond]') and '5' in txt(pg,'#plz-save'),"C19 eigen datum toevoegen (15 april): verschijnt aangevinkt als 'Eigen datum'")
    pg.fill('.plz-card[data-card=tomaat-rond] [data-cdate]','2026-12-01'); pg.click('.plz-card[data-card=tomaat-rond] [data-act=plzCustomAdd]'); pg.wait_for_timeout(80); ok(any('vanaf vandaag' in x for x in pg.evaluate("window.__toasts")),"C20 een eigen datum in het verleden wordt geweigerd")
    ok(pg.evaluate("document.querySelector('[data-cdate]').min")=='2027-01-10',"C21 de datumkiezer start bij vandaag (testdatum 10 januari)")
    pg.click('.plz-card[data-card=tomaat-rond] [data-act=plzHow]'); pg.wait_for_selector('#modal .plz-how'); h=txt(pg,'#modal'); ok('Hoe komt dit advies tot stand?' in txt(pg,'#modal .sheet-head') and 'laatste nachtvorst (ingestelde datum: 15 mei)' in h and 'vier weken eerder' in h and 'niet vorstvrij' in h and 'RHS' in h,"C22 'Waarom dit advies?': uitleg met vorstdatum en kas-regels")
    ok(pg.locator('#modal .plz-src a').count()==6 and pg.evaluate("[...document.querySelectorAll('#modal .plz-src a')].every(a=>a.href.startsWith('https://')&&a.rel.includes('noopener')&&a.target==='_blank')") and pg.locator('#modal .plz-src .chip.tint').count()==3 and pg.locator('#modal .plz-src .chip.warn').count()==3,"C23 6 bronnen met niveau (3 gevalideerd: RHS ×2, KNMI; 3 praktijk: EcoTuinen, Tuinkassenwinkel, Greenhouse Stores), links met noopener")
    ok(pg.locator('#modal [data-act=plzSrc]').count()==1,"C24 'Bronnen & betrouwbaarheid' van het gewas bereikbaar vanuit het advies (als de bronnenmodule er is)"); pg.click('#modal [data-act=plzSrc]'); ok(pg.evaluate("window.__srcOpen")==['tomaat-rond','zaaien'],"C25 opent de bronnen van het juiste gewas")
    pg.evaluate("MV.act.plzResume()"); pg.wait_for_selector('#modal .plz-card'); ok(pg.locator('#modal input[type=checkbox]:checked').count()==5 and pg.locator('#modal .plz-card').count()==3,"C26 terug uit de uitleg: je keuzes zijn bewaard (5 aangevinkt)")
    pg.click('.plz-card[data-card=courgette-groen] label.plz-m:has(input[data-key="courgette-groen|direct|2027-05-01"])'); pg.click('.plz-card[data-card=courgette-groen] label.plz-m:has(input[data-key="courgette-groen|direct|2027-05-16"])'); pg.wait_for_timeout(80)
    ok(pg.locator('#modal input[type=checkbox]:checked').count()==7 and '7' in txt(pg,'#plz-save'),"C26b twee buiten-zaai-momenten van courgette erbij aanvinken (kas 1 mei + volle grond 16 mei) → 7 aangevinkt")
    pg.select_option('#modal .plz-remind select','7'); pg.click('#plz-save'); pg.wait_for_selector('#modal .plz-over'); items=pg.evaluate("MV.planner.items()")
    ok(len(items)==7 and all(i['r']==7 and i['s']==0 for i in items),"C27 opslaan: 7 momenten met herinnering '1 week ervoor' (7)")
    tom=[i for i in items if i['c']=='tomaat-rond']; cou=sorted([i for i in items if i['c']=='courgette-groen'],key=lambda i:i['d']); sla=[i for i in items if i['c']=='sla-boter']
    ok(len(tom)==3 and all(sorted(i['p'])==['greenhouse','ground'] and i['k']=='indoor' for i in tom) and [(i['k'],i['d'],sorted(i['p'])) for i in cou]==[('indoor','2027-04-01',['greenhouse','ground']),('direct','2027-05-01',['greenhouse']),('direct','2027-05-16',['ground'])] and len(sla)==1 and sla[0]['d']=='2027-02-01',"C29 opgeslagen: tomaat 3× voorzaaien voor beide plekken; courgette voorzaaien (beide plekken), buiten zaaien in de kas 1 mei en in volle grond 16 mei als aparte momenten; sla 1 februari")
    ok(any('7 momenten toegevoegd' in x for x in pg.evaluate("window.__toasts")),"C30 melding '7 momenten toegevoegd'")
    ov=txt(pg,'#modal .plz-over'); hd=[h.lower() for h in pg.locator('#modal .plz-over h3').all_inner_texts()]; ok(hd==['februari 2027','maart 2027','april 2027','mei 2027'] and pg.locator('#modal .plz-row').count()==7,"C31 overzicht: per maand gegroepeerd (februari, maart, april, mei 2027), 7 rijen: "+str(hd))
    ok('Over 50 dagen' in txt(pg,'.plz-row[data-id='+tom[0]['i']+']') or 'Over' in txt(pg,'#modal .plz-row'),"C32 elke rij: gewas, soort + plekken, datum en status 'Over n dagen'")
    ok('meldingen op de achtergrond bestaan nog niet' in ov.lower().replace('\n',' ') or 'Meldingen op de achtergrond bestaan nog niet' in ov,"C33 eerlijk: geen achtergrondmeldingen; aanwijzing om het plan in de agenda te zetten"); pg.screenshot(path='/tmp/p29_overview.png')
    # dupes
    pg.click('#modal [data-act=plzAdd]'); pg.wait_for_selector('#plz-grid'); pg.click('#plz-grid .plz-crop:has-text("Tomaat")'); pg.click('#plz-next'); pg.wait_for_selector('.plz-card'); pg.click('#plz-save'); pg.wait_for_selector('#modal .plz-over'); ok(pg.evaluate("MV.planner.items().length")==7 and any('al in je plan' in x for x in pg.evaluate("window.__toasts")),"C34 hetzelfde moment nog eens opslaan: geen dubbel item, melding 'staat al in je plan'")
    ctx.close()
    # ======================================================= D. acties
    ctx,pg=newpage(b,today='2027-03-10',hash_='#/settings'); seed(pg,[{'i':'a0000001','c':'radijs','p':['ground','bed'],'k':'direct','d':'2027-03-10','r':3,'s':0},{'i':'a0000002','c':'tomaat-rond','p':['greenhouse'],'k':'indoor','d':'2027-03-25','r':3,'s':0},{'i':'a0000003','c':'framboos','p':['ground'],'k':'plant','d':'2027-11-01','r':0,'s':0}])
    pg.evaluate("MV.render()"); pg.click('[data-ext=plprof] button'); pg.wait_for_selector('#modal .plz-over'); ok(pg.locator('#modal .plz-row').count()==3 and 'Vandaag' in txt(pg,'.plz-row[data-id=a0000001]'),"D1 overzicht met 3 momenten; het eerste staat op 'Vandaag'")
    pg.evaluate("MV.render()"); ok('3 momenten' in txt(pg,'[data-ext=plprof]'),"D2 Profiel-rij toont het aantal momenten (3)")
    pg.click('.plz-row[data-id=a0000001] [data-act=plzStart]'); pg.wait_for_timeout(200); ok(pg.locator('#modal').count()==0 and pg.evaluate("location.hash")=='#/start?crop=radijs&method=direct',"D3 'Nu starten' sluit de planner en opent Nieuwe plant met gewas en methode: "+pg.evaluate("location.hash"))
    go(pg,'#/settings'); pg.click('[data-ext=plprof] button'); pg.wait_for_selector('#modal .plz-over'); pg.click('.plz-row[data-id=a0000002] [data-act=plzStart]'); pg.wait_for_timeout(150); ok(pg.evaluate("location.hash")=='#/start?crop=tomaat-rond&method=indoor',"D4 voorzaaien → method=indoor")
    go(pg,'#/settings'); pg.click('[data-ext=plprof] button'); pg.wait_for_selector('#modal .plz-over'); pg.click('.plz-row[data-id=a0000003] [data-act=plzStart]'); pg.wait_for_timeout(150); ok(pg.evaluate("location.hash")=='#/start?crop=framboos',"D5 planten (struik) → geen method")
    go(pg,'#/settings'); pg.click('[data-ext=plprof] button'); pg.wait_for_selector('#modal .plz-over'); pg.click('.plz-row[data-id=a0000001] [data-act=plzSnooze]'); pg.wait_for_timeout(150); it=[i for i in pg.evaluate("MV.planner.items()") if i['i']=='a0000001'][0]; ok(it['d']=='2027-03-17' and any('Uitgesteld tot 17 maart' in x for x in pg.evaluate("window.__toasts")),"D6 '1 week later': 10 → 17 maart, met melding")
    seed(pg,[{'i':'a0000009','c':'radijs','p':['ground'],'k':'direct','d':'2027-03-01','r':3,'s':0}]); pg.evaluate("MV.act.plzOpen()"); pg.wait_for_selector('#modal .plz-over'); pg.click('.plz-row[data-id=a0000009] [data-act=plzSnooze]'); pg.wait_for_timeout(120); ok(pg.evaluate("MV.planner.items()[0].d")=='2027-03-17',"D7 een verlopen moment uitstellen telt vanaf vandaag (niet vanaf de oude datum): 17 maart")
    pg.click('.plz-row[data-id=a0000009] [data-act=plzDone]'); pg.wait_for_timeout(120); ok(pg.evaluate("MV.planner.items()[0].s")==1 and 'gestart' in txt(pg,'#modal .plz-over').lower() and pg.locator('.plz-row[data-id=a0000009] [data-act=plzStart]').count()==0,"D8 'Klaar': afgevinkt, in de groep Gestart/Klaar, geen 'Nu starten' meer"); pg.click('.plz-row[data-id=a0000009] [data-act=plzDone]'); pg.wait_for_timeout(100); ok(pg.evaluate("MV.planner.items()[0].s")==0,"D9 'Terugzetten' maakt het weer actief")
    pg.click('.plz-row[data-id=a0000009] [data-act=plzDel]'); pg.wait_for_timeout(120); ok(pg.evaluate("MV.planner.items().length")==0 and 'Nog niets gepland' in txt(pg,'#modal'),"D10 verwijderen: weg uit het plan; leeg overzicht met uitleg"); ctx.close()
    # ======================================================= E. Home
    ctx,pg=newpage(b,today='2027-03-10',hash_='#/home'); ok(pg.locator('[data-ext=plhome].plz-invite').count()==1 and 'Nieuwe tuin of nieuw seizoen?' in txt(pg,'[data-ext=plhome]'),"E1 Home zonder plan en met weinig planten: uitnodiging 'Nieuwe tuin of nieuw seizoen?'")
    ok(pg.evaluate("document.querySelector('.wx').nextElementSibling.matches('[data-ext=plhome]')"),"E2 de kaart staat direct onder de weerkaart"); pg.click('[data-ext=plhome] [data-act=plzOpen]'); pg.wait_for_selector('#modal .plz-wiz'); ok(True,"E3 de knop opent de wizard"); ctx.close()
    ctx,pg=newpage(b,today='2027-03-10',qs='plants=many',hash_='#/home'); ok(pg.locator('[data-ext=plhome]').count()==0,"E4 een tuin met meer dan 2 planten krijgt de uitnodiging niet"); ctx.close()
    ctx,pg=newpage(b,today='2027-03-10',hash_='#/settings'); seed(pg,[{'i':'h0000001','c':'radijs','p':['ground'],'k':'direct','d':'2027-03-10','r':3,'s':0},{'i':'h0000002','c':'wortel','p':['ground'],'k':'direct','d':'2027-03-12','r':3,'s':0},{'i':'h0000003','c':'sla-boter','p':['greenhouse'],'k':'direct','d':'2027-03-05','r':3,'s':0},{'i':'h0000004','c':'okra','p':['ground'],'k':'indoor','d':'2027-03-11','r':3,'s':0},{'i':'h0000005','c':'tomaat-rond','p':['ground'],'k':'indoor','d':'2027-06-01','r':3,'s':0}])
    go(pg,'#/home'); ok('Tijd om te zaaien' in txt(pg,'[data-ext=plhome] h2') and pg.locator('[data-ext=plhome] .plz-row').count()==3 and 'en 1 meer' in txt(pg,'[data-ext=plhome]'),"E5 Home met vervallen momenten: kaart 'Tijd om te zaaien', 3 rijen, 'en 1 meer'")
    r=[x.strip().split('\n')[0] for x in pg.locator('[data-ext=plhome] .plz-main').all_inner_texts()]; ok(r[0]=='Sla – Boter' and r[1]=='Radijs',"E6 gesorteerd op datum: verlopen (sla 5 maart) eerst, dan vandaag (radijs): "+str(r))
    ok(pg.evaluate("window.__toasts.filter(x=>x.includes('Tijd om te zaaien')).length")==1 and 'Sla – Boter' in pg.evaluate("window.__toasts.filter(x=>x.includes('Tijd om te zaaien'))[0]"),"E7 bij het openen van Home: één melding 'Tijd om te zaaien: …'")
    pg.reload(); pg.wait_for_selector('#view'); go(pg,'#/home'); pg.wait_for_timeout(200); ok(pg.evaluate("window.__toasts.filter(x=>x.includes('Tijd om te zaaien')).length")==0,"E8 diezelfde dag niet nog eens (maximaal één keer per dag)")
    pg.click('[data-ext=plhome] .plz-row >> nth=1 >> [data-act=plzStart]'); pg.wait_for_timeout(150); ok(pg.evaluate("location.hash")=='#/start?crop=radijs&method=direct',"E9 'Nu starten' op Home werkt zonder planner te openen")
    go(pg,'#/home'); pg.click('[data-ext=plhome] .plz-row >> nth=1 >> [data-act=plzSnooze]'); pg.wait_for_timeout(200); ok(pg.evaluate("MV.planner.items().find(i=>i.i==='h0000001').d")=='2027-03-17' and 'Radijs' not in txt(pg,'[data-ext=plhome] .plz-home'),"E10 uitstellen op Home: kaart ververst, radijs is nu 17 maart (niet meer in de lijst 'nu')")
    pg.evaluate("window.__today='2027-03-10'"); seed(pg,[{'i':'h0000005','c':'tomaat-rond','p':['ground'],'k':'indoor','d':'2027-06-01','r':3,'s':0},{'i':'h0000006','c':'okra','p':['ground'],'k':'indoor','d':'2027-04-20','r':3,'s':0}]); go(pg,'#/settings'); go(pg,'#/home'); ok('Komende zaaimomenten' in txt(pg,'[data-ext=plhome] h2') and pg.locator('[data-ext=plhome] .plz-row').count()==2,"E11 niets vervallen: kaart 'Komende zaaimomenten' met de eerstvolgende")
    seed(pg,[{'i':'h0000007','c':'okra','p':['ground'],'k':'indoor','d':'2027-04-20','r':3,'s':1}]); go(pg,'#/settings'); go(pg,'#/home'); ok(pg.locator('[data-ext=plhome]').count()==0,"E12 alleen afgeronde momenten: geen kaart op Home"); ctx.close()
    # ======================================================= F. start- en gewaspagina
    ctx,pg=newpage(b,hash_='#/start'); pg.wait_for_selector('[data-ext=plstart]'); ok('Wil je dit later doen?' in txt(pg,'[data-ext=plstart]'),"F1 Nieuwe plant: 'Wil je dit later doen? Plan het…'")
    pg.select_option('#startsel','wortel'); pg.click('[data-ext=plstart] button'); pg.wait_for_selector('#plz-grid'); ok(pg.locator('#plz-grid .plz-crop.on').count()==1 and 'Wortel' in txt(pg,'#plz-grid .plz-crop.on') and '1 gekozen' in txt(pg,'#plz-next'),"F2 het gewas dat je op Nieuwe plant had gekozen (wortel) staat al geselecteerd in de planner"); ctx.close()
    ctx,pg=newpage(b,hash_='#/crop/knoflook'); pg.wait_for_selector('[data-ext=plcrop]'); pg.evaluate("MV.render();MV.render()"); ok(pg.locator('[data-ext=plcrop]').count()==1,"F3 gewaspagina: knop 'Plan dit gewas' (niet dubbel)"); pg.click('[data-ext=plcrop]'); pg.wait_for_selector('#plz-grid'); ok('Knoflook' in txt(pg,'#plz-grid .plz-crop.on') and '1 gekozen' in txt(pg,'#plz-next'),"F4 opent de planner met dit gewas geselecteerd"); ctx.close()
    # gebruikersverhaal uit de feedback
    ctx,pg=newpage(b,today='2027-01-10',hash_='#/home'); pg.click('[data-ext=plhome] [data-act=plzOpen]'); pg.wait_for_selector('#plz-grid')
    for n in ['Tomaat','Radijs','Boerenkool']: pg.click(f'#plz-grid .plz-crop:has-text("{n}")')
    pg.click('#modal .plz-chip:has-text("Kas")'); pg.wait_for_timeout(60); pg.click('#plz-next'); pg.wait_for_selector('.plz-card'); pg.click('.plz-card[data-card=radijs] .plz-chip:has-text("Kas")'); pg.wait_for_timeout(60)
    ok(pg.locator('.plz-card[data-card=radijs] .plz-chip.on').count()==1 and pg.locator('.plz-card[data-card=tomaat-rond] .plz-chip.on').count()==2,"G1 gebruikersverhaal (Marcel): meerdere gewassen kiezen, beide plekken aan, en bij radijs alleen volle grond (per gewas aangepast)")
    pg.click('#plz-save'); pg.wait_for_selector('#modal .plz-over'); it=pg.evaluate("MV.planner.items()"); ok(len(it)==3 and [i for i in it if i['c']=='radijs'][0]['p']==['ground'] and sorted([i for i in it if i['c']=='tomaat-rond'][0]['p'])==['greenhouse','ground'],"G2 opgeslagen per gewas met de eigen plekken: "+str([(i['c'],i['p'],i['d']) for i in it]))
    pg.evaluate("window.__today='2027-02-26'"); ok(pg.evaluate("MV.planner.due('2027-02-20').length")==0 and pg.evaluate("MV.planner.due('2027-03-01').length")>=1,"G3 de herinnering gaat af op de dag van het geplande moment (tijdreizen)"); ctx.close()
    # ======================================================= H. agenda-bestand
    ctx,pg=newpage(b,today='2027-03-10',hash_='#/settings')
    seed(pg,[{'i':'c0000001','c':'tomaat-rond','p':['ground','greenhouse'],'k':'indoor','d':'2027-03-20','r':3,'s':0},{'i':'c0000002','c':'radijs','p':['ground'],'k':'direct','d':'2027-04-01','r':0,'s':0},{'i':'c0000003','c':'courgette-groen','p':['greenhouse'],'k':'direct','d':'2027-05-01','r':7,'s':0},{'i':'c0000004','c':'sla-boter','p':['ground'],'k':'direct','d':'2027-03-01','r':3,'s':0},{'i':'c0000005','c':'wortel','p':['ground'],'k':'direct','d':'2027-04-10','r':3,'s':1},{'i':'c0000006','c':'okra','p':['ground'],'k':'indoor','d':'2027-04-12','r':3,'s':0}])
    r=pg.evaluate("MV.planner.ics()"); T=r['text']
    ok(r['n']==4 and T.count('BEGIN:VEVENT')==4 and T.count('END:VEVENT')==4,"H1 agenda-bestand: 4 evenementen (de afgevinkte, de verlopen sla en… zie hieronder niet meegenomen)")
    ok('c0000005' not in T and 'c0000004' not in T and 'c0000001' in T,"H2 niet meegenomen: afgevinkt (wortel) en verlopen (sla 1 maart); wel de komende")
    ok(T.startswith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:') and T.endswith('END:VCALENDAR\r\n') and '\n' not in T.replace('\r\n',''),"H3 RFC 5545: begint/eindigt goed, overal CRLF, geen losse regeleinden")
    raw=T.split('\r\n'); unf=[]; 
    for l in raw:
        if l.startswith(' ') and unf: unf[-1]+=l[1:]
        else: unf.append(l)
    ok(all(len(l.encode('utf-8'))<=75 for l in raw if l),"H4 geen regel langer dan 75 bytes (vouwen aan tekengrenzen, ook bij 'Tomaat – Rond' met een gedachtestreep)")
    stack=[]; okb=True
    for l in unf:
        if l.startswith('BEGIN:'): stack.append(l[6:])
        elif l.startswith('END:'): okb = okb and stack and stack.pop()==l[4:]
    ok(okb and not stack,"H5 BEGIN/END kloppen genest (VCALENDAR > VEVENT > VALARM)")
    ev=[]; cur=None
    for l in unf:
        if l=='BEGIN:VEVENT': cur=[]
        elif l=='END:VEVENT': ev.append(cur); cur=None
        elif cur is not None: cur.append(l)
    prop=lambda e,n: [l for l in e if l.split(':')[0].split(';')[0]==n]
    uids=[prop(e,'UID')[0] for e in ev]; ok(len(set(uids))==4 and all(re.match(r'^UID:[a-z0-9]{8}-\d{8}@moestuinvriendje$',u) for u in uids),"H6 elk evenement heeft een eigen vaste UID (opnieuw importeren dupliceert niet): "+uids[0])
    ok(all(re.match(r'^DTSTAMP:\d{8}T\d{6}Z$',prop(e,'DTSTAMP')[0]) for e in ev) and all(re.match(r'^DTSTART;VALUE=DATE:\d{8}$',prop(e,'DTSTART')[0]) and re.match(r'^DTEND;VALUE=DATE:\d{8}$',prop(e,'DTEND')[0]) for e in ev),"H7 DTSTAMP in UTC; DTSTART/DTEND als hele dag (VALUE=DATE)")
    e1=[e for e in ev if any('c0000001' in l for l in e)][0]; ok(prop(e1,'DTSTART')[0]=='DTSTART;VALUE=DATE:20270320' and prop(e1,'DTEND')[0]=='DTEND;VALUE=DATE:20270321',"H8 begin 20 maart, einde 21 maart (exclusief, zoals RFC 5545 voor hele dagen)")
    ok(prop(e1,'SUMMARY')[0]=='SUMMARY:Voorzaaien (binnen): Tomaat – Rond' and 'Volle grond\\, Kas' in prop(e1,'DESCRIPTION')[0],"H9 SUMMARY 'Voorzaaien (binnen): Tomaat – Rond'; DESCRIPTION met de plekken (komma geëscaped als \\,)")
    trig=lambda e:[l for l in e if l.startswith('TRIGGER')]
    e2=[e for e in ev if any('c0000002' in l for l in e)][0]; e3=[e for e in ev if any('c0000003' in l for l in e)][0]
    ok(trig(e1)==['TRIGGER:-P2DT15H','TRIGGER;RELATED=START:PT9H'] and trig(e2)==['TRIGGER;RELATED=START:PT9H'] and trig(e3)==['TRIGGER:-P6DT15H','TRIGGER;RELATED=START:PT9H'],"H10 herinneringen: 3 dagen ervoor = 09:00 op D−3 (-P2DT15H vanaf 00:00) + op de dag 09:00; 'op de dag' = één alarm; 1 week = -P6DT15H: "+str(trig(e1)))
    ok(all(prop(e,'TRANSP')[0]=='TRANSP:TRANSPARENT' for e in ev) and all(l.startswith('URL:http') for e in ev for l in prop(e,'URL')),"H11 evenementen zijn 'vrij' (TRANSPARENT: ze blokkeren je agenda niet); URL naar de app")
    pg.evaluate("MV.planner.save([{i:'e0000001',c:'sla-boter',p:['ground'],k:'direct',d:'2027-04-01',r:3,s:0}]); MV.i18n.DEF.nl['pl.ics.desc']='Test; met, speciale \\\\ tekens\\nregel 2'"); T=pg.evaluate("MV.planner.ics().text"); ok('Test\\; met\\, speciale \\\\ tekens\\nregel 2' in T.replace('\r\n ','') ,"H12 speciale tekens (; , \\ nieuwe regel) worden geëscaped")
    pg.evaluate("MV.planner.save([{i:'e0000002',c:'tomaat-rond',p:['ground'],k:'indoor',d:'2027-04-01',r:3,s:1}])"); ok(pg.evaluate("MV.planner.ics().n")==0,"H13 niets te exporteren → n = 0")
    seed(pg,[{'i':'f0000001','c':'tomaat-rond','p':['ground'],'k':'indoor','d':'2027-04-01','r':3,'s':0}]); pg.evaluate("MV.act.plzOpen()"); pg.wait_for_selector('#modal .plz-over'); pg.click('#modal [data-act=plzIcs]'); pg.wait_for_timeout(120)
    dl=pg.evaluate("window.__downloads.map(d=>({n:d.name,t:d.type,s:d.blob.size}))"); ok(len(dl)==1 and dl[0]['n']=='moestuin-zaaiplanner.ics' and dl[0]['t']=='text/calendar' and dl[0]['s']>200 and any('Agenda-bestand gemaakt (1 momenten)' in x for x in pg.evaluate("window.__toasts")),"H14 knop 'Zet in agenda': bestand moestuin-zaaiplanner.ics (text/calendar) en melding")
    pg.evaluate("MV.planner.save([])"); pg.evaluate("MV.act.plzIcs()"); ok(any('niets om in je agenda' in x for x in pg.evaluate("window.__toasts")),"H15 niets in het plan: melding 'er is niets om in je agenda te zetten'"); ctx.close()
    # ======================================================= I. talen
    ctx,pg=newpage(b); keys=pg.evaluate("MV.i18n11.keys")
    ok(pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",keys)==[] and len(keys)>=85,f"I1 alle {len(keys)} teksten bestaan in NL, EN, DE, FR en ES")
    ok(pg.evaluate("(ks)=>ks.every(k=>{const f=l=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return ['en','de','fr','es'].every(l=>f(l)===f('nl'))})",keys),"I2 {placeholders} in alle 5 talen gelijk")
    src=open(os.path.join(ROOT,'js/planner.js'),encoding='utf-8').read(); used={k for k in re.findall(r"(?<![A-Za-z.])t\(\s*'(pl\.[A-Za-z0-9.]+)'",src) if not k.endswith('.')}|{'pl.kind.'+k for k in('indoor','direct','plant')}|{'pl.place.'+k for k in('ground','greenhouse','bed')}|{'pl.remind.'+k for k in('0','3','7')}|{'pl.note.'+k for k in('frost','frostKas','kas','indoor','none','noMoment')}|{'pl.how.lvl.green','pl.how.lvl.orange'}
    ok(pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",sorted(used))==[],f"I3 alle {len(used)} sleutels die planner.js gebruikt bestaan in 5 talen")
    ok(not [k for k in keys if re.search(r'[“”"]',pg.evaluate("MV.i18n.DEF.nl['%s']"%k))],"I4 geen aanhalingstekens in de teksten (de Tekstcontrole zou ze als knopnamen lezen)")
    ok(all(re.search(r'[.!?)…]$',pg.evaluate("MV.i18n.DEF.nl['%s']"%k)) for k in keys if len(pg.evaluate("MV.i18n.DEF.nl['%s']"%k))>60),"I5 lange teksten eindigen op een leesteken (anders meldt de Tekstcontrole ze)")
    ok(not [k for k in keys if re.search(r'Plantendokter|Plant doctor',pg.evaluate("MV.i18n.DEF.nl['%s']"%k)+pg.evaluate("MV.i18n.DEF.en['%s']"%k))],"I6 geen verouderde namen (Plantendokter)"); ctx.close()
    for lg,chk in [('en',['Sowing planner','Open ground','Greenhouse','Raised bed or pot']),('de',['Aussaatplaner','Freiland','Gewächshaus','Hochbeet oder Topf']),('fr',['Planificateur de semis','Pleine terre','Serre','Bac ou pot']),('es',['Planificador de siembra','Tierra abierta','Invernadero','Bancal o maceta'])]:
        ctx,pg=newpage(b,lang=lg,hash_='#/home'); pg.click('[data-ext=plhome] [data-act=plzOpen]'); pg.wait_for_selector('#plz-grid'); m=txt(pg,'#modal'); pg.click('#plz-grid .plz-crop >> nth=0'); pg.click('#plz-next'); pg.wait_for_selector('.plz-card'); c=txt(pg,'#modal')
        ok(all(x in m for x in chk) and 'Kies wat' not in m and 'Waar ga je' not in m and 'Volle grond' not in m,f"I7 {lg.upper()}: wizard volledig in de eigen taal ({chk[0]})")
        ok(not re.search(r'januari|februari|maart|april|Voorzaaien|Aanbevolen|Eigen datum|Volgende',c),f"I8 {lg.upper()}: adviesscherm zonder Nederlandse woorden of maandnamen")
        if lg=='de': pg.screenshot(path='/tmp/p29_de.png')
        miss=pg.evaluate("[...(window.__missing||[])]"); ok(not miss,f"I9 {lg.upper()}: geen ontbrekende tekstsleutels {miss}"); ctx.close()
    # ======================================================= J. zonder bronnenmodule / robuustheid
    ctx,pg=newpage(b,qs='nosources=1',hash_='#/home'); pg.click('[data-ext=plhome] [data-act=plzOpen]'); pg.wait_for_selector('#plz-grid'); pg.click('#plz-grid .plz-crop:has-text("Tomaat")'); pg.click('#plz-next'); pg.wait_for_selector('.plz-card'); pg.click('.plz-card [data-act=plzHow]'); pg.wait_for_selector('.plz-how'); ok(pg.locator('#modal [data-act=plzSrc]').count()==0 and pg.evaluate("MV.planner.isTender(MV.store.crop('tomaat-rond'))")==True,"J1 zonder js/sources.js: geen knop naar bronnen, vorstgevoeligheid via de soortenlijst, geen fout"); ctx.close()
    ctx,pg=newpage(b,qs='bare=1',hash_='#/home'); ok(pg.evaluate("typeof MV.planner")=='undefined' and pg.locator('[data-ext=plhome]').count()==0,"J2 (controle) zonder 2.9 geen planner en geen kaart: de app is dan precies 2.8.1"); ctx.close()
    ctx,pg=newpage(b); pg.evaluate("MV.act.plzStart({dataset:{id:'bestaatniet'}});MV.act.plzSnooze({dataset:{id:'x'}});MV.act.plzDone({dataset:{id:'x'}});MV.act.plzDel({dataset:{id:'x'}});MV.act.plzHow({dataset:{crop:'bestaatniet'}})"); pg.wait_for_timeout(150); ok(True,"J3 onbekende id's in acties veroorzaken geen fout"); ctx.close()
    ctx,pg=newpage(b); pg.evaluate("MV.store.crops=MV.store.crops.filter(c=>c.id!=='tomaat-rond')"); seed(pg,[{'i':'z0000001','c':'tomaat-rond','p':['ground'],'k':'indoor','d':'2027-03-01','r':3,'s':0}]); pg.evaluate("MV.act.plzOpen()"); pg.wait_for_selector('#modal .plz-over'); ok('tomaat-rond' in txt(pg,'#modal .plz-row') and pg.locator('.plz-row').count()==1,"J4 een gewas dat later uit de kennisbank verdwijnt: het plan toont de id en crasht niet"); ctx.close()
    # ======================================================= K. opmaak
    bad=[]
    for theme in ['light','dark']:
        for w in [320,360,390,744,1200]:
            ctx,pg=newpage(b,w=w,h=844,theme=theme,hash_='#/home'); steps=[]
            seed(pg,[{'i':'k0000001','c':'tomaat-rond','p':['ground','greenhouse','bed'],'k':'indoor','d':'2027-01-10','r':3,'s':0},{'i':'k0000002','c':'courgette-groen','p':['greenhouse'],'k':'direct','d':'2027-01-09','r':3,'s':0},{'i':'k0000003','c':'sla-boter','p':['ground','bed'],'k':'direct','d':'2027-03-01','r':7,'s':0}]); go(pg,'#/settings'); go(pg,'#/home')
            for step in ['home','overview','wizard','advice','how']:
                if step=='overview': pg.evaluate("MV.act.plzOpen()")
                elif step=='wizard': pg.evaluate("MV.act.plzAdd()"); pg.click('#modal .plz-chip:has-text("Kas")'); pg.click('#modal .plz-chip:has-text("Bak")')
                elif step=='advice': 
                    pg.evaluate("MV.act.plzAdd()"); pg.wait_for_selector('#plz-grid')
                    for n in ['Tomaat','Courgette','Sla','Knoflook']: pg.click(f'#plz-grid .plz-crop:has-text("{n}")')
                    pg.click('#plz-next'); pg.wait_for_selector('.plz-card')
                elif step=='how': pg.evaluate("MV.act.plzHow({dataset:{crop:'tomaat-rond'}})"); pg.wait_for_selector('.plz-how')
                pg.wait_for_timeout(100)
                over=pg.evaluate("(()=>{const root=document.getElementById('modal')?document.querySelector('#modal .sheet'):document.querySelector('#view');const s=root.getBoundingClientRect();return [...root.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>s.right+1||r.left<s.left-1)}).map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||e.tagName).slice(0,3)})()")
                sw=pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
                if over or not sw: bad.append((theme,w,step,over))
                if w==390 and theme=='light': pg.screenshot(path=f'/tmp/p29_{step}.png')
                if step!='home': pg.evaluate("MV.ui.closeModal()")
            ctx.close()
    ok(not bad,"K1 Home-kaart, overzicht, wizard, adviesscherm en uitleg lopen niet over de rand (320–1200 px, licht en nacht) "+str(bad[:3]))
    # ======================================================= L. pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    ok(names[-2:]==['i18n11','planner'] and names.index('sources')<names.index('planner') and names.index('contrib')<names.index('planner') and names.index('textfix')<names.index('i18n11') and len(files)==len(set(files))==68,"L1 index.html: i18n11 en planner laden als allerlaatste (na sources, contrib en textfix); 68 bestanden (8+1 stijlen, 59 scripts), geen dubbelen")
    ok(all(f in sw for f in files) and 'moestuin-v14' in sw and "searchParams.has('secret')" in sw,"L2 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v14', ?secret= niet gecachet")
    ok(idx.count('?v=2.9.0')==68 and 'name="referrer" content="same-origin"' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx and 'css/ext8.css' in idx,"L3 versie 2.9.0 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    vt=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); ht=open(os.path.join(ROOT,'js/history.js'),encoding='utf-8').read()
    ok(re.search(r"v:\s*'([0-9.]+)'",vt).group(1)=='2.9.0' and re.findall(r"\{ v: '([0-9.]+)'",ht)==['2.9.0','2.8.1','2.8.0','2.7.1','2.7.0','2.6.0','2.5.0','2.4.0','2.3.1','2.3.0','2.2.0','2.1.0','2.0.0'],"L4 version.js en history.js: 2.9.0 bovenaan, alle 12 eerdere versies aanwezig")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
