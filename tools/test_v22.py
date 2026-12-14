# Test van de 2.2-onderdelen in een nagebootste app (zelfde HTML-structuur en publieke contracten als de echte app).
import json, sys, time
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m)
    if not c: fails.append(m)
def newpage(b,w=390,h=844,mode='local',extra='',theme='light',touch=True,qs=''):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch and w<800,permissions=[])
    ctx.add_init_script(f"window.__mode='{mode}';{extra}\nif(!localStorage.getItem('mv.theme'))localStorage.setItem('mv.theme','{theme}');")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+qs); pg.wait_for_selector("#view,.auth"); pg.evaluate("document.documentElement.dataset.theme='%s'"%theme); return ctx,pg
def go(pg,h,w=250): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def ready(pg): pg.wait_for_function("MV.prefs&&MV.prefs.ready()",timeout=5000); pg.wait_for_timeout(120)
def rect(pg,sel): return pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}}",sel)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # =============================================================== A. weerkaart
    for theme in ['light','dark']:
        for w in [320,360,375,390,430,744,1200]:
            ctx,pg=newpage(b,w,800,theme=theme,touch=w<800); go(pg,'#/home')
            now=rect(pg,'.wx-now'); days=rect(pg,'.wx-days'); card=rect(pg,'.wx')
            side=days['l']>=now['r']-2; overlap=days['t']<now['b'] and days['b']>now['t']
            wds=pg.evaluate("[...document.querySelectorAll('.wx .wd')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect();return [r.right,r.left,e.querySelector('b').scrollWidth<=e.querySelector('b').clientWidth+1]})")
            inside=all(x[0]<=card['r']-8 and x[1]>=card['l'] and x[2] for x in wds); vis=len(wds)
            over=pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
            ok(side and overlap and inside and over and vis==(4 if w<340 else 5),f"A {theme} {w}px: temperatuur links, voorspelling ernaast, {vis} dagen, niets buiten de kaart (kaart {round(card['h'])}px)")
            if w==390 and theme=='light':
                after=card['h']; pg.evaluate("document.getElementById('ext2css').disabled=true"); pg.wait_for_timeout(80); before=rect(pg,'.wx')['h']; pg.evaluate("document.getElementById('ext2css').disabled=false")
                ok(after<before-30,f"A kaart lager: {round(before)}px → {round(after)}px")
                pg.screenshot(path='/tmp/s_wx_after_light.png',clip={'x':0,'y':int(card['t'])-8,'width':390,'height':int(after)+16}); pg.evaluate("document.getElementById('ext2css').disabled=true"); pg.wait_for_timeout(80); pg.screenshot(path='/tmp/s_wx_before_light.png',clip={'x':0,'y':int(card['t'])-8,'width':390,'height':int(before)+16}); pg.evaluate("document.getElementById('ext2css').disabled=false")
            if w==390 and theme=='dark': pg.screenshot(path='/tmp/s_wx_after_dark.png',clip={'x':0,'y':int(card['t'])-8,'width':390,'height':int(card['h'])+16})
            ctx.close()
    ctx,pg=newpage(b,390,800,extra="window.__alerts='<div class=\"note high\"><svg></svg><div><b>Nachtvorst op komst</b><p>Op 15 dec wordt het -1 °C. Zet vorstgevoelige plantjes binnen of dek ze af. Let op: Boontje.</p></div></div><div class=\"note\"><svg></svg><div><b>Harde wind</b><p>Windstoten tot 65 km/u.</p></div></div>';"); go(pg,'#/home')
    ok(rect(pg,'.wx-days')['l']>=rect(pg,'.wx-now')['r']-2 and pg.locator('.wx .note').count()==2,"A met waarschuwingen: voorspelling blijft naast temperatuur, meldingen eronder"); ctx.close()
    # =============================================================== B. profiel
    ctx,pg=newpage(b); go(pg,'#/settings'); ready(pg); pg.evaluate("MV.render({keepScroll:true})"); pg.wait_for_timeout(100)
    ok(pg.locator('.profile-head[data-ext]').count()==1 and pg.locator('[data-ext=pers] .row').count()==3,"B1 Profiel: vernieuwde kop + 3 rijen (aanpassen, delen, rondleiding)")
    for _ in range(3): pg.evaluate("MV.render({keepScroll:true})")
    ok(pg.locator('[data-ext=pers]').count()==1 and pg.locator('.profile-head .pers-info').count()==1,"B2 geen dubbele injectie na meerdere renders")
    pg.click('[data-ext=pers] [data-act=editProfile]'); pg.wait_for_selector('#modal form[data-form=profileEdit]')
    pg.fill('input[name=name]','Erik G'); pg.fill('input[name=tagline]','Hobbytuinier uit Enkhuizen'); pg.click('form[data-form=profileEdit] button[type=submit]'); pg.wait_for_timeout(300)
    ok(pg.locator('#modal').count()==0 and 'Erik G' in pg.inner_text('.pers-info') and 'Hobbytuinier uit Enkhuizen' in pg.inner_text('.pers-info'),"B3 naam en omschrijving opgeslagen en zichtbaar")
    ok(json.loads(pg.evaluate("localStorage.getItem('mv.prefs.u1')"))['tagline']=='Hobbytuinier uit Enkhuizen',"B4 omschrijving staat in voorkeuren (demo: localStorage)")
    ok(pg.evaluate("MV.store.profile.name")=='Erik G',"B5 profielnaam bijgewerkt")
    pg.click('.pers-head [data-act=editProfile]'); pg.wait_for_selector('.swatches'); ok(pg.locator('.swatch').count()==6 and pg.locator('.swatch.on').count()==1,"B6 6 kleuren, 1 gekozen")
    tint=lambda: pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--tint').trim()")
    ok(tint().lower()=='#3b7a50',"B7 standaardkleur salie (licht)"); pg.click('.swatch[data-a=terra]'); pg.wait_for_timeout(120); ok(tint().lower()=='#b85a35',"B8 terracotta (licht): "+tint())
    ok(pg.evaluate("document.querySelector('.swatch[data-a=terra]').getAttribute('aria-checked')")=='true' and pg.locator('.swatch.on').count()==1,"B9 gekozen kleur gemarkeerd (aria-checked)")
    pg.evaluate("document.documentElement.dataset.theme='dark'"); ok(tint().lower()=='#eb8f69',"B10 terracotta (nacht) lichter: "+tint()); soft=pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--tint-soft').trim()"); ok(soft.startswith('rgba(235,143,105'),"B11 zachte tint volgt de kleur: "+soft)
    pg.evaluate("document.documentElement.dataset.theme='light'"); pg.click('.swatch[data-a=purple]'); ok(tint().lower()=='#7653c2',"B12 paars"); pg.click('.swatch[data-a=green]'); ok(pg.evaluate("document.getElementById('mv-accent').textContent")=='' and tint().lower()=='#3b7a50',"B13 terug naar salie wist de overschrijving")
    pg.click('.swatch[data-a=blue]'); pg.keyboard.press('Escape'); pg.evaluate("MV.act.closeModal()"); 
    # foto
    pg.click('.pers-head [data-act=editProfile]'); pg.wait_for_selector('#pe-av'); pg.set_input_files("input[data-change=avatarPick] >> nth=1","/tmp/face.jpg"); pg.wait_for_selector('.me.has-img img',timeout=5000); pg.wait_for_timeout(200)
    dims=pg.evaluate("new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.src=document.querySelector('.me img').src})"); ok(dims==[320,320],"B14 profielfoto: vierkant bijgesneden en verkleind "+str(dims))
    ok(pg.locator('.pers-av img').count()==1 and pg.locator('#pe-av img').count()==1 and len(pg.evaluate("Object.keys(window.__photos)"))==1,"B15 foto in balk, profielkop en bewerkscherm; 1 bestand opgeslagen")
    first=pg.evaluate("MV.prefs.get('avatarId')"); pg.set_input_files("input[data-change=avatarPick] >> nth=0","/tmp/face2.jpg"); pg.wait_for_function("window.__deleted.length===1",timeout=5000); dims=pg.evaluate("new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.src=document.querySelector('.me img').src})")
    ok(pg.evaluate("window.__deleted[0]")==first and dims==[320,320] and pg.evaluate("MV.prefs.get('avatarId')")!=first,"B16 nieuwe foto vervangt de oude; oude is verwijderd (staand beeld ook vierkant)")
    pg.evaluate("window.__toasts=[]"); pg.set_input_files("input[data-change=avatarPick] >> nth=1","/tmp/notimg.jpg"); pg.wait_for_function("window.__toasts.length>0"); ok('mislukt' in pg.evaluate("window.__toasts[0]") and pg.locator('.me.has-img').count()==1,"B17 ongeldig bestand: melding, bestaande foto blijft")
    pg.reload(); pg.wait_for_selector('#view'); ready(pg); ok(tint().lower()=='#3b72b8',"B18 kleur blijft na herladen ("+tint()+")"); ok(pg.locator('.me.has-img').count()==0 and pg.inner_text('.me').strip()=='E',"B19 foto-bestand weg (stub bewaart niets) → netjes terugval op beginletter, geen kapot plaatje")
    go(pg,'#/settings'); ok('Hobbytuinier' in pg.inner_text('.pers-info'),"B20 omschrijving blijft na herladen")
    pg.click('.pers-head [data-act=editProfile]'); pg.wait_for_selector('#pe-av'); ok(pg.locator('[data-act=avatarRemove]').count()==0,"B21 geen 'Foto verwijderen' zonder foto"); pg.set_input_files("input[data-change=avatarPick] >> nth=1","/tmp/face.jpg"); pg.wait_for_selector('.me.has-img'); pg.evaluate("MV.act.closeModal()"); pg.click('.pers-head [data-act=editProfile]'); pg.wait_for_selector('[data-act=avatarRemove]'); n0=len(pg.evaluate("window.__deleted")); pg.click('[data-act=avatarRemove]'); pg.wait_for_timeout(250)
    ok(pg.locator('.me.has-img').count()==0 and len(pg.evaluate("window.__deleted"))==n0+1 and pg.evaluate("MV.prefs.get('avatarId','')")=='',"B22 foto verwijderen: terug naar beginletter en bestand gewist")
    ctx.close()
    # Appwrite-modus: voorkeuren via account/prefs, samenvoegen
    ctx,pg=newpage(b,mode='appwrite',extra="window.__remotePrefs={tagline:'van server',accent:'blue',tourDone:true,andere:'blijft'};"); go(pg,'#/settings'); ready(pg)
    ok('van server' in pg.inner_text('.pers-info') and pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--tint').trim().toLowerCase()")=='#3b72b8',"B23 Appwrite: voorkeuren komen van de server (omschrijving, kleur)")
    ok(any(r['m']=='GET' and r['p']=='/account/prefs' for r in pg.evaluate("window.__reqs")),"B24 Appwrite: GET /account/prefs")
    pg.click('.pers-head [data-act=editProfile]'); pg.wait_for_selector('.swatches'); pg.click('.swatch[data-a=pink]'); pg.wait_for_timeout(200)
    last=[r for r in pg.evaluate("window.__reqs") if r['m']=='PATCH'][-1]; ok(last['p']=='/account/prefs' and last['body']['prefs']['accent']=='pink' and last['body']['prefs']['tagline']=='van server' and last['body']['prefs']['tourDone'] is True and last['body']['prefs']['andere']=='blijft',"B25 Appwrite: PATCH bewaart ALLE voorkeuren samengevoegd (niets overschreven)")
    ctx.close()
    ctx,pg=newpage(b,mode='appwrite',extra="window.__failReq=true;localStorage.setItem('mv.prefs.u1',JSON.stringify({tagline:'lokaal',accent:'terra'}));"); go(pg,'#/settings'); ready(pg)
    ok('lokaal' in pg.inner_text('.pers-info'),"B26 server onbereikbaar: lokale kopie van voorkeuren gebruikt")
    pg.click('.pers-head [data-act=editProfile]'); pg.fill('input[name=tagline]','nog steeds opslaan'); pg.click('form[data-form=profileEdit] button[type=submit]'); pg.wait_for_timeout(300); ok('nog steeds opslaan' in pg.inner_text('.pers-info') and pg.locator('#modal').count()==0,"B27 opslaan zonder verbinding crasht niet (lokaal bewaard)")
    ctx.close()
    # =============================================================== C. delen
    LOGS="""(()=>{const t=MV.util.today(),a=MV.util.addDays;MV.store.logs=[{plantId:'p1',type:'water',date:t},{plantId:'p1',type:'sow',date:a(t,-1)},{plantId:'p2',type:'water',date:a(t,-2)},{plantId:'p2',type:'note',date:a(t,-2)},{plantId:'p1',type:'harvest_entry',date:t},{plantId:'p3',type:'harvest_entry',date:a(t,-1)},{plantId:'p1',type:'photo',date:a(t,-4)}]})()"""
    SPY="""window.__texts=[];const _ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t){window.__texts.push(String(t));return _ft.apply(this,arguments)};"""
    ctx,pg=newpage(b,extra=SPY); go(pg,'#/settings'); ready(pg); pg.evaluate(LOGS)
    s=pg.evaluate("(()=>{const s=MV.share.stats();return {active:s.active,total:s.total,harvests:s.harvests,streak:s.streak,tasks:s.tasks,days:s.daysGardening,exp:MV.util.diffDays(MV.util.today(),'2026-08-01'),best:s.best&&s.best.name}})()")
    ok(s['active']==2 and s['total']==3 and s['harvests']==2 and s['streak']==3 and s['tasks']==3 and s['days']==s['exp'] and s['best']=='Tommie',"C1 cijfers kloppen: "+json.dumps(s))
    pg.evaluate("MV.render({keepScroll:true})"); pg.click('[data-ext=pers] [data-act=shareGarden]'); pg.wait_for_selector('#sh-canvas'); pg.wait_for_function("window.__texts.length>5"); pg.wait_for_timeout(300)
    px=pg.evaluate("(()=>{const c=document.getElementById('sh-canvas');const g=c.getContext('2d');const d=(x,y)=>[...g.getImageData(x,y,1,1).data];return {tl:d(8,8),panel:d(100,300),cell:d(120,800),w:c.width,h:c.height}})()")
    ok(px['w']==1080 and px['h']==1350 and px['tl'][0]<90 and px['tl'][3]==255 and px['panel'][0]>225 and px['cell'][1]>225 and px['cell'][2]<245,"C2 plaatje 1080x1350: groene achtergrond, wit paneel, cijfervak ("+json.dumps(px)+")")
    tx=pg.evaluate("window.__texts"); ok('Erik' in ' '.join(tx) and 'Moestuinvriendje' in tx[0] and '2' in tx and '3' in tx and 'planten' in tx and 'dagen reeks' in tx,"C3 plaatje bevat naam, merk en cijfers: "+str(tx[:12]))
    ok(pg.locator('.sh-opts input').count()==3 and pg.evaluate("document.querySelector('input[data-k=photo]').disabled")==True,"C4 schakelaars naam/foto/planten; foto uitgeschakeld zonder profielfoto")
    pg.evaluate("window.__texts=[]"); pg.uncheck('input[data-k=name]'); pg.wait_for_function("window.__texts.length>5"); pg.wait_for_timeout(250); tx=pg.evaluate("window.__texts"); ok('Erik' not in tx and 'Mijn moestuin' in tx,"C5 naam uit → naam verdwijnt uit het plaatje")
    pg.evaluate("window.__texts=[]"); pg.check('input[data-k=plants]'); pg.wait_for_function("window.__texts.length>5"); pg.wait_for_timeout(250); tx=pg.evaluate("window.__texts"); ok(any('Tommie' in x and 'Krokant' in x for x in tx) and not any('Oudje' in x for x in tx),"C6 plantnamen aan → alleen actieve planten")
    ok(pg.evaluate("MV.prefs.get('share')")=={'name':False,'photo':True,'plants':True},"C7 keuzes worden onthouden: "+json.dumps(pg.evaluate("MV.prefs.get('share')")))
    pg.evaluate("""window.__shared=null;navigator.canShare=()=>true;navigator.share=async(d)=>{window.__shared={files:(d.files||[]).map(f=>({n:f.name,t:f.type,s:f.size})),text:d.text,title:d.title}};0""")
    pg.click('[data-act=shNative]'); pg.wait_for_function("window.__shared"); sh=pg.evaluate("window.__shared"); ok(len(sh['files'])==1 and sh['files'][0]['n']=='moestuinvriendje.png' and sh['files'][0]['t']=='image/png' and sh['files'][0]['s']>8000 and '#Moestuinvriendje' in sh['text'] and 'http' in sh['text'] and '2 planten' in sh['text'],"C8 native deelmenu: PNG-bestand + tekst met link ("+str(sh['files'][0]['s'])+" B)")
    pg.evaluate("window.__shared=null;navigator.canShare=()=>false;0"); pg.click('[data-act=shNative]'); pg.wait_for_function("window.__shared"); ok(pg.evaluate("window.__shared.files.length")==0 and '#Moestuinvriendje' in pg.evaluate("window.__shared.text"),"C9 deelmenu zonder bestandsondersteuning: alleen tekst")
    pg.evaluate("window.__toasts=[];navigator.share=async()=>{const e=new Error('x');e.name='AbortError';throw e};0"); pg.click('[data-act=shNative]'); pg.wait_for_timeout(300); ok(pg.evaluate("window.__toasts.length")==0,"C10 delen geannuleerd: geen foutmelding")
    pg.evaluate("navigator.share=async()=>{throw new Error('boom')};0"); pg.click('[data-act=shNative]'); pg.wait_for_function("window.__toasts.length>0"); ok('mislukt' in pg.evaluate("window.__toasts[0]"),"C11 echte fout: melding 'Delen mislukt'")
    pg.evaluate("window.__toasts=[];delete navigator.share;delete navigator.canShare;Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'canShare',{value:undefined,configurable:true})"); pg.click('[data-act=shNative]'); pg.wait_for_function("window.__downloads.length>0"); ok(pg.evaluate("window.__downloads[0].name")=='moestuinvriendje.png' and 'Deel hem' in pg.evaluate("window.__toasts[0]"),"C12 geen deelmenu (desktop): afbeelding wordt gedownload met uitleg")
    n=len(pg.evaluate("window.__downloads")); pg.click('[data-act=shSave]'); pg.wait_for_function(f"window.__downloads.length>{n}"); d=pg.evaluate("window.__downloads.slice(-1)[0]"); ok(d['type']=='image/png' and d['size']>8000,"C13 'Afbeelding opslaan': PNG ("+str(d['size'])+" B)")
    pg.evaluate("window.__open=[];window.open=(u,t,f)=>{window.__open.push([u,t,f]);return null};0")
    for net,pref in [('whatsapp','https://wa.me/?text='),('facebook','https://www.facebook.com/sharer/sharer.php?u='),('x','https://twitter.com/intent/tweet?text='),('linkedin','https://www.linkedin.com/sharing/share-offsite/?url=')]:
        pg.click(f'[data-act=shLink][data-net={net}]'); u=pg.evaluate("window.__open.slice(-1)[0]"); ok(u[0].startswith(pref) and u[1]=='_blank' and u[2]=='noopener' and ('Moestuinvriendje' in u[0] or net=='linkedin'),f"C14 {net}: juiste deel-link, nieuw tabblad met noopener")
    ok('%23Moestuinvriendje' in pg.evaluate("window.__open[0][0]") and 'host.html' in pg.evaluate("decodeURIComponent(window.__open[0][0])"),"C15 WhatsApp-tekst is correct gecodeerd en bevat de app-link")
    ml=pg.evaluate("MV.share.link('mail','Hallo wereld','https://x.nl/a')"); ok(ml.startswith('mailto:?subject=') and 'body=Hallo%20wereld%20https%3A%2F%2Fx.nl%2Fa' in ml,"C16 e-maillink: onderwerp en tekst")
    pg.evaluate("window.__copied='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async(t)=>{window.__copied=t}},configurable:true})"); pg.click('[data-act=shCopy]'); pg.wait_for_function("window.__copied"); ok('#Moestuinvriendje' in pg.evaluate("window.__copied"),"C17 tekst kopiëren")
    ok(pg.locator('.sh-wrap').count()==1 and 'Instagram' in pg.inner_text('.sh-side') and 'niets gedeeld' in pg.inner_text('.sh-side').lower() and 'link kan alleen tekst' in pg.inner_text('.sh-side'),"C18 uitleg over Instagram, privacy en 'link = alleen tekst' aanwezig")
    pg.evaluate("MV.act.closeModal()")
    # profielfoto op het plaatje
    pg.click('.pers-head [data-act=editProfile]'); pg.wait_for_selector('#pe-av'); pg.set_input_files("input[data-change=avatarPick] >> nth=1","/tmp/face.jpg"); pg.wait_for_selector('.me.has-img'); pg.evaluate("MV.act.closeModal()"); pg.evaluate("window.__texts=[]"); pg.click('[data-ext=pers] [data-act=shareGarden]'); pg.wait_for_selector('#sh-canvas'); pg.wait_for_function("window.__texts.length>5"); pg.wait_for_timeout(400)
    ok(pg.evaluate("document.querySelector('input[data-k=photo]').disabled")==False,"C19 met profielfoto: schakelaar 'Mijn foto' actief")
    ring=pg.evaluate("(()=>{const g=document.getElementById('sh-canvas').getContext('2d');return [...g.getImageData(735,520,1,1).data]})()"); ok(abs(ring[0]-220)<40 and ring[1]<110,"C20 profielfoto staat als cirkel op het plaatje (pixel "+str(ring)+" = rood uit de foto)")
    pg.uncheck('input[data-k=photo]'); pg.wait_for_timeout(500); ring=pg.evaluate("(()=>{const g=document.getElementById('sh-canvas').getContext('2d');return [...g.getImageData(735,520,1,1).data]})()"); ok(not (abs(ring[0]-220)<40 and ring[1]<110),"C21 foto uit → geen foto op het plaatje")
    for w,h in [(390,844),(1200,800)]:
        pg.set_viewport_size({"width":w,"height":h}); pg.wait_for_timeout(150)
        over=pg.evaluate("(()=>{const vw=document.documentElement.clientWidth;return [...document.querySelectorAll('#modal *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>vw+1||r.left<-1)}).map(e=>e.className||e.tagName).slice(0,4)})()"); ok(not over,f"C22 {w}px: deelscherm loopt niet over de rand {over}")
        if w==390: pg.screenshot(path='/tmp/s_share_m.png')
    pg.screenshot(path='/tmp/s_share_d.png'); pg.evaluate("MV.act.closeModal()")
    # plant delen + Inzicht
    go(pg,'#/plant/p1'); ok(pg.locator('.ph-title [data-ext=shbtn]').count()==1,"C23 plantpagina: deelknop naast de naam"); pg.evaluate("MV.render({keepScroll:true});MV.render({keepScroll:true})"); ok(pg.locator('.ph-title [data-ext=shbtn]').count()==1,"C24 plantpagina: één knop na herhaald tekenen")
    pg.evaluate("window.__texts=[]"); pg.click('.ph-title [data-ext=shbtn]'); pg.wait_for_selector('#sh-canvas'); pg.wait_for_function("window.__texts.length>5"); pg.wait_for_timeout(300); tx=pg.evaluate("window.__texts")
    ok('Tommie' in tx and 'Tomaat – Rond' in tx and '60%' in tx and 'Verzorgen' in tx and pg.locator('.sh-opts').count()==0 and 'Deel deze plant' in pg.inner_text('.sheet-head'),"C25 plant-plaatje: naam, gewas, groei 60%, fase; geen persoonsschakelaars")
    ok(pg.evaluate("(()=>{MV.share.state.ctx.plant;return MV.share.text(MV.share.state.ctx)})()").startswith('Tommie (Tomaat – Rond) is op dag'),"C26 plant-tekst klopt"); pg.evaluate("MV.act.closeModal()")
    go(pg,'#/insights'); ok(pg.locator('.insights .title-row [data-ext=shbtn]').count()==1,"C27 Inzicht: deelknop in de titelbalk"); pg.evaluate("MV.store.plants=[];MV.render({keepScroll:true})"); ok(pg.locator('[data-ext=shbtn]').count()==0,"C28 Inzicht zonder planten: geen deelknop")
    pg.evaluate("MV.i18n.lang='en'"); ok(pg.evaluate("MV.share.text({kind:'garden'})").startswith('My vegetable garden:'),"C29 Engelse deeltekst"); ctx.close()
    # =============================================================== D. rondleiding
    ctx,pg=newpage(b); go(pg,'#/home'); ready(pg); pg.wait_for_timeout(1700); ok(pg.locator('#tour').count()==0,"D1 demo-modus: geen automatische rondleiding"); ctx.close()
    for (w,h,name) in [(390,844,'iPhone'),(744,1133,'iPad mini'),(1200,800,'desktop')]:
        ctx,pg=newpage(b,w,h,mode='appwrite',touch=w<800); go(pg,'#/home'); ready(pg); pg.wait_for_selector('#tour',timeout=4000); pg.wait_for_timeout(500)
        ok('Welkom bij Moestuinvriendje' in pg.inner_text('#tour-t') and pg.inner_text('.tour-step').strip()=='1 van 9' and pg.locator('.tour-dots i').count()==9,f"D2 {name}: start automatisch na aanmelden met welkom (1 van 9)")
        ok(pg.evaluate("getComputedStyle(document.querySelector('.tour-block')).backgroundColor")=='rgba(4, 9, 6, 0.78)' and pg.evaluate("getComputedStyle(document.querySelector('.tour-back,[data-act=tourBack]')).display")=='none' and pg.evaluate("getComputedStyle(document.querySelector('[data-act=tourSkip]')).visibility")=='visible',f"D3 {name}: donkere achtergrond, Terug verborgen op stap 1, Overslaan zichtbaar")
        res=[]
        for i in range(9):
            pg.wait_for_function("!MV.tour.busy"); pg.wait_for_timeout(420); st=pg.evaluate("""(()=>{const T=MV.tour,step=T.steps[T.i];const vw=document.documentElement.clientWidth,vh=window.innerHeight;const b=document.querySelector('.tour-bubble').getBoundingClientRect();const h=document.querySelector('.tour-hole');const hv=getComputedStyle(h).display!=='none';const hr=h.getBoundingClientRect();
              const tg=step.center?null:T.findTarget(step.targets);const tr=tg&&tg.getBoundingClientRect();const inter=hv&&!(b.right<=hr.left||b.left>=hr.right||b.bottom<=hr.top||b.top>=hr.bottom);
              return {i:T.i,id:step.id,title:document.getElementById('tour-t').textContent,inside:b.left>=-0.5&&b.right<=vw+0.5&&b.top>=-0.5&&b.bottom<=vh+0.5,hv,center:!!step.center,cover:tr?(tr.left>=hr.left-1&&tr.right<=hr.right+1&&tr.top>=hr.top-1&&tr.bottom<=hr.bottom+1&&hr.right>0&&hr.bottom>0):null,inter,pos:document.querySelector('.tour-bubble').dataset.pos,hash:location.hash,tgFound:!!tg,hole:[hr.left,hr.top,hr.width,hr.height].map(Math.round),bub:[b.left,b.top,b.width,b.height].map(Math.round)}})()""")
            res.append(st)
            if i==3 and w==390: pg.screenshot(path='/tmp/s_tour_m4.png')
            if i==1 and w==390: pg.screenshot(path='/tmp/s_tour_m2.png')
            if i==2 and w==1200: pg.screenshot(path='/tmp/s_tour_d3.png')
            if i==6 and w==390: pg.screenshot(path='/tmp/s_tour_m7.png')
            if i==0 and w==390: pg.screenshot(path='/tmp/s_tour_m1.png')
            if i<8: pg.click('[data-act=tourNext]'); 
        bad=[r for r in res if not (r['inside'] and r['title'] and not r['inter'] and (r['center'] or (r['hv'] and r['cover'] and r['tgFound'])))]
        ok(len(res)==9 and not bad,f"D4 {name}: alle 9 stappen: wolkje in beeld, markering om het doel, wolkje niet over het doel {bad[:2]}")
        routes={r['id']:r['hash'] for r in res}; ok(routes['s3'].startswith('#/garden') and routes['s5'].startswith('#/discover') and routes['s6']=='#/insights' and routes['s8']=='#/settings' and routes['s9']=='#/home',f"D5 {name}: de rondleiding navigeert mee {routes}")
        if w==1200: ok(any(r['pos']=='right' for r in res),"D6 desktop: wolkje naast de zijbalk (rechts van het menu-item)")
        if w==390: ok(any(r['pos']=='above' for r in res),"D6 iPhone: wolkje boven de onderbalk")
        ok(pg.inner_text('[data-act=tourNext]').strip()=='Aan de slag' and pg.evaluate("getComputedStyle(document.querySelector('[data-act=tourSkip]')).visibility")=='hidden',f"D7 {name}: laatste stap: 'Aan de slag', Overslaan verborgen")
        pg.click('[data-act=tourNext]'); pg.wait_for_timeout(300)
        ok(pg.locator('#tour').count()==0 and pg.evaluate("location.hash")=='#/home' and pg.evaluate("localStorage.getItem('mv.tour.u1')")=='1',f"D8 {name}: afronden sluit alles, terug naar Home, onthouden")
        patch=[r for r in pg.evaluate("window.__reqs") if r['m']=='PATCH']; ok(patch and patch[-1]['body']['prefs'].get('tourDone') is True,f"D9 {name}: 'gezien' ook in de accountvoorkeuren (geldt op elk apparaat)")
        ctx.close()
    # terug / overslaan / Escape / pijltjes / blokkeren
    ctx,pg=newpage(b,390,844,mode='appwrite'); go(pg,'#/home'); ready(pg); pg.wait_for_selector('#tour'); pg.wait_for_timeout(500)
    for _ in range(3): pg.click('[data-act=tourNext]'); pg.wait_for_function("!MV.tour.busy"); pg.wait_for_timeout(100)
    ok(pg.inner_text('.tour-step').strip()=='4 van 9' and pg.evaluate("getComputedStyle(document.querySelector('[data-act=tourBack]')).display")!='none',"D10 volgende x3 → stap 4, Terug zichtbaar")
    pg.click('[data-act=tourBack]'); pg.wait_for_function('!MV.tour.busy'); ok(pg.inner_text('.tour-step').strip()=='3 van 9' and 'Mijn tuin' in pg.inner_text('#tour-t'),"D11 Terug werkt")
    pg.keyboard.press('ArrowRight'); pg.wait_for_function('!MV.tour.busy'); ok(pg.inner_text('.tour-step').strip()=='4 van 9',"D12 pijltje rechts = volgende"); pg.keyboard.press('ArrowLeft'); pg.wait_for_function('!MV.tour.busy'); ok(pg.inner_text('.tour-step').strip()=='3 van 9',"D13 pijltje links = terug")
    xy=pg.evaluate("(()=>{const e=document.querySelector('.main');const r=e.getBoundingClientRect();return [r.left+30,r.top+300]})()"); ok(pg.evaluate("(a)=>!!document.elementFromPoint(a[0],a[1]).closest('#tour')",xy),"D14 klikken op de pagina eronder wordt geblokkeerd")
    ok(pg.evaluate("(()=>{const e=new WheelEvent('wheel',{deltaY:200,cancelable:true,bubbles:true});document.querySelector('#tour').dispatchEvent(e);return e.defaultPrevented})()"),"D15 scrollen achter de rondleiding is geblokkeerd")
    pg.set_viewport_size({"width":360,"height":640}); pg.wait_for_timeout(300); inside=pg.evaluate("(()=>{const b=document.querySelector('.tour-bubble').getBoundingClientRect();return b.left>=0&&b.right<=document.documentElement.clientWidth&&b.top>=0&&b.bottom<=window.innerHeight})()"); ok(inside,"D16 venster verkleind tijdens rondleiding: wolkje blijft in beeld")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); ok(pg.locator('#tour').count()==0 and pg.evaluate("localStorage.getItem('mv.tour.u1')")=='1' and pg.evaluate("location.hash")=='#/home',"D17 Escape sluit af en onthoudt (= overslaan)")
    pg.reload(); pg.wait_for_selector('#view'); ready(pg); pg.wait_for_timeout(1500); ok(pg.locator('#tour').count()==0,"D18 na herladen geen rondleiding meer"); 
    go(pg,'#/settings'); pg.click('[data-ext=pers] [data-act=startTour]'); pg.wait_for_selector('#tour'); ok('Welkom' in pg.inner_text('#tour-t'),"D19 Profiel → 'Rondleiding opnieuw starten' werkt (ook als eerder gezien)")
    pg.click('[data-act=tourSkip]'); pg.wait_for_timeout(300); ok(pg.locator('#tour').count()==0,"D20 Overslaan sluit af"); ctx.close()
    ctx,pg=newpage(b,390,844,mode='appwrite',extra="window.__remotePrefs={tourDone:true};"); go(pg,'#/home'); ready(pg); pg.wait_for_timeout(1500); ok(pg.locator('#tour').count()==0,"D21 ander apparaat: 'gezien' komt uit de accountvoorkeuren → geen herhaling"); ctx.close()
    ctx,pg=newpage(b,390,844,mode='appwrite'); go(pg,'#/home'); ready(pg); pg.wait_for_selector('#tour'); pg.evaluate("MV.act.tourSkip()"); pg.wait_for_timeout(300)
    pg.evaluate("localStorage.setItem('mv.prefs.u1','{\"x\":1}')"); pg.evaluate("MV.act.wipeAll()"); pg.wait_for_timeout(300); ok(pg.evaluate("localStorage.getItem('mv.tour.u1')")is None and pg.evaluate("localStorage.getItem('mv.prefs.u1')")is None,"D22 'Wis alles' (Testlab) wist ook de rondleiding-vlag: begint opnieuw"); ctx.close()
    ctx,pg=newpage(b,390,844,mode='appwrite',extra="window.__noUser=true;"); pg.wait_for_timeout(600); ok(pg.evaluate("MV.tour.start().then(()=>document.getElementById('tour')===null)"),"D23 zonder aanmelding start de rondleiding niet"); ctx.close()
    ctx,pg=newpage(b,390,844,mode='appwrite'); go(pg,'#/settings'); ready(pg); pg.evaluate("MV.act.editProfile()"); pg.wait_for_timeout(1700); ok(pg.locator('#tour').count()==0,"D24 niet automatisch starten terwijl een pop-up open staat"); ctx.close()
    ctx,pg=newpage(b,390,844,mode='appwrite'); pg.evaluate("MV.i18n.lang='en'"); go(pg,'#/home'); ready(pg); pg.wait_for_selector('#tour'); ok('Welcome to Veggie Buddy' in pg.inner_text('#tour-t') and pg.inner_text('[data-act=tourNext]').strip()=='Next',"D25 Engels"); ctx.close()
    ctx,pg=newpage(b,390,844,mode='appwrite',extra="window.__createdAt='2026-01-05T10:00:00.000Z';"); go(pg,'#/home'); ready(pg); pg.wait_for_timeout(1600); ok(pg.locator('#tour').count()==0,"D26 bestaand account (profiel ouder dan 3 dagen): geen automatische rondleiding"); go(pg,'#/settings'); pg.click('[data-ext=pers] [data-act=startTour]'); pg.wait_for_selector('#tour'); ok(True,"D27 …maar handmatig starten via Profiel kan altijd"); ctx.close()
    ctx,pg=newpage(b,390,844,mode='appwrite',extra="window.__createdAt=new Date(Date.now()-3600e3).toISOString();"); go(pg,'#/home'); ready(pg); pg.wait_for_selector('#tour',timeout=4000); ok(True,"D28 nieuw account (profiel van een uur geleden): rondleiding start vanzelf"); ctx.close()
    # =============================================================== E. demo
    ctx,pg=newpage(b); go(pg,'#/settings'); ready(pg); c=pg.inner_text('[data-ext=demo]'); ok('Voorbeeldtuin opnieuw laden' in c and 'geen echte omgeving' in c.lower() and pg.locator('[data-ext=demo] a').count()==0,"E1 demo zonder echte omgeving: 'opnieuw laden', geen terug-link")
    pg.evaluate("MV.render({keepScroll:true})"); ok(pg.locator('[data-ext=demo]').count()==1,"E2 niet dubbel"); pg.click('[data-act=demoReload]'); pg.wait_for_function("window.__scenario===1"); ok(pg.evaluate("window.__wiped")==1,"E3 'opnieuw laden': eerst wissen, dan voorbeeldtuin laden")
    go(pg,'#/home'); ok(pg.locator('[data-ext=demo]').count()==0,"E4 geen demo-kaart op Home"); go(pg,'#/testlab'); ok(pg.locator('[data-ext=demo]').count()==1,"E5 Testlab toont de demo-kaart"); pg.evaluate("MV.store.labsEnabled=()=>false"); go(pg,'#/settings'); ok(pg.locator('[data-ext=demo]').count()==0,"E6 gewone gebruiker ziet de demo-kaart niet"); ctx.close()
    ctx,pg=newpage(b,extra="window.__realCfg=true;"); go(pg,'#/testlab'); ok(pg.locator('[data-ext=demo] a[href$="?demo=0"]').count()==1,"E7 demo met echte omgeving: link 'Terug naar echte gegevens' (?demo=0)"); ctx.close()
    ctx,pg=newpage(b,mode='appwrite',extra="window.__remotePrefs={tourDone:true};"); go(pg,'#/admin/settings'); ready(pg); a=pg.locator('[data-ext=demo] a'); ok(a.count()==1 and '?demo=1&autostart=1' in a.get_attribute('href') and 'Start demo' in a.inner_text(),"E8 Beheer → Instellingen: knop 'Start demo' (link ?demo=1&autostart=1)")
    go(pg,'#/admin/crops'); ok(pg.locator('[data-ext=demo]').count()==0,"E9 andere Beheer-tabs: geen demo-kaart"); go(pg,'#/settings'); ok(pg.locator('[data-ext=demo] a').count()==1,"E10 Profiel (beheerder): ook de demo-kaart"); pg.click('[data-ext=demo] a'); pg.wait_for_timeout(800); ok('demo=1' in pg.url and 'autostart=1' in pg.url,"E11 de knop opent de link ("+pg.url.split('host.html')[1]+")"); ctx.close()
    ctx,pg=newpage(b,mode='local',extra="window.__noUser=true;",qs='?demo=1&autostart=1'); pg.wait_for_function("window.__testAccount===1",timeout=4000); pg.wait_for_timeout(400); ok(pg.evaluate("window.__testAccount")==1 and pg.url.endswith('?demo=1') and pg.locator('#view').count()==1,"E12 ?demo=1&autostart=1: testtuinier start vanzelf (1x), adres opgeschoond"); pg.evaluate("MV.render()"); pg.evaluate("MV.render()"); ok(pg.evaluate("window.__testAccount")==1,"E13 niet opnieuw bij volgende renders"); ctx.close()
    ctx,pg=newpage(b,mode='local',extra="window.__noUser=true;",qs='?demo=1'); pg.wait_for_timeout(700); ok(not pg.evaluate("window.__testAccount") and pg.locator('.auth').count()==1,"E14 ?demo=1 zonder autostart: wacht op de gebruiker"); ctx.close()
    ctx,pg=newpage(b,mode='local',qs='?demo=1&autostart=1'); pg.wait_for_timeout(700); ok(not pg.evaluate("window.__testAccount"),"E15 al ingelogd: autostart doet niets"); ctx.close()
    # =============================================================== F. algemeen
    ctx,pg=newpage(b,mode='appwrite'); go(pg,'#/home'); ready(pg); pg.wait_for_selector('#tour'); pg.evaluate("MV.act.tourSkip()"); missing=pg.evaluate("[...(window.__missing||[])]"); ctx.close()
    ok(not missing,"F1 geen ontbrekende tekstsleutels tijdens de tests "+str(missing))
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
