# Test van de nieuwe onderdelen (verversen, versie, plantherkenning, diagnose, verbindingstest) in een nagebootste app-omgeving.
import json, re, base64, sys
from playwright.sync_api import sync_playwright
from PIL import Image
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m)
    if not c: fails.append(m)
for i,c in enumerate([(200,60,50),(60,160,70),(80,80,200),(200,200,50),(10,10,10),(250,250,250)]): Image.new('RGB',(1600,1200),c).save(f'/tmp/leaf{i}.jpg',quality=85)
state={"remote_version":"2.1.0","fn":None,"calls":[]}
def fn_handler(route):
    req=route.request; outer=json.loads(req.post_data or '{}'); payload=json.loads(outer.get('body') or '{}'); state["calls"].append(payload)
    r=state["fn"](payload) if state["fn"] else (200,{})
    if r=="abort": return route.abort()
    status,body=r
    if status in (200,):
        return route.fulfill(status=201,json={"responseStatusCode":200,"responseBody":json.dumps(body)})
    if isinstance(body,dict) and body.get("_appwrite"):
        return route.fulfill(status=status,json={"message":body["_appwrite"],"type":body.get("type","x"),"code":status})
    return route.fulfill(status=201,json={"responseStatusCode":status,"responseBody":json.dumps(body)})
def vers_handler(route):
    if 't=' in route.request.url: return route.fulfill(status=200,content_type='application/javascript',body="MV.VERSION = { v: '%s', date: '2027-01-01', notes: {} };"%state["remote_version"])
    route.continue_()
def newpage(b,w=390,h=844,touch=True):
    state["remote_version"]="2.1.0"
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch); ctx.route("**/v1/functions/**",fn_handler); ctx.route("**/js/version.js*",vers_handler)
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" and not any(x in m.text for x in ['404','501','401','408','ERR_FAILED']) else None)
    pg.goto(HOST); pg.wait_for_selector("#view"); return ctx,pg
def go(pg,h,w=250): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def tcalls(pg): return pg.evaluate("window.__loads||0")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ================= A. versie, banner, knoppen in Profiel/Beheer =================
    ctx,pg=newpage(b); go(pg,"#/settings")
    ok(pg.locator("[data-ext=ver]").count()==1 and "Versie 2.1.0" in pg.inner_text("[data-ext=ver]"),"A1 Profiel toont versiekaart met 'Versie 2.1.0'")
    ok(pg.locator("[data-ext=ver] [data-act=refreshData]").count()==1 and pg.locator("[data-ext=ver] [data-act=refreshFull]").count()==1,"A2 Profiel: knoppen Gegevens verversen + Volledig verversen")
    for _ in range(3): pg.evaluate("MV.render({keepScroll:true})")
    ok(pg.locator("[data-ext=ver]").count()==1 and pg.locator(".tb-refresh").count()==1,"A3 geen dubbele injectie na meerdere renders")
    state["remote_version"]="2.1.0"; pg.click("[data-act=checkUpdate]"); pg.wait_for_timeout(300); ok(pg.locator("#update-banner").count()==0 and "nieuwste versie" in " ".join(pg.evaluate("window.__toasts")),"A4 zelfde versie: geen banner, melding 'nieuwste versie'")
    state["remote_version"]="2.0.9"; pg.click("[data-act=checkUpdate]"); pg.wait_for_timeout(300); ok(pg.locator("#update-banner").count()==0,"A5 oudere versie op server (terugdraaien): geen banner")
    state["remote_version"]="2.2.0"; pg.click("[data-act=checkUpdate]"); pg.wait_for_selector("#update-banner"); ok("2.2.0" in pg.inner_text("#update-banner") and pg.locator("#update-banner [data-act=refreshFull]").count()==1,"A6 nieuwere versie: banner met 'Nu bijwerken'")
    pg.evaluate("MV.render({keepScroll:true})"); ok("Nieuw: 2.2.0" in pg.inner_text("[data-ext=ver]"),"A7 versiekaart toont 'Nieuw: 2.2.0'")
    pg.click("[data-act=dismissUpdate]"); ok(pg.locator("#update-banner").count()==0,"A8 banner wegklikken")
    ok(pg.evaluate("MV.refresh.compare('2.10.0','2.9.9')")==1 and pg.evaluate("MV.refresh.compare('2.1','2.1.0')")==0 and pg.evaluate("MV.refresh.compare('2.0.9','2.1.0')")==-1,"A9 versie-vergelijking (2.10 > 2.9, 2.1 = 2.1.0)")
    go(pg,"#/admin/crops"); ok(pg.locator("[data-ext=admtools]").count()==1 and pg.locator("[data-ext=admtools] [data-act=refreshFull]").count()==1,"A10 Beheer: toolbar met Volledig verversen")
    ok(pg.evaluate("document.querySelector('[data-ext=admtools]').nextElementSibling.classList.contains('seg')"),"A11 Beheer: toolbar staat boven de tabs")
    go(pg,"#/admin/settings"); ok(pg.locator("[data-ext=ai]").count()==1 and pg.locator("[data-ext=admtools]").count()==1,"A12 Beheer→Instellingen: verbindingstest-kaart + toolbar")
    go(pg,"#/admin/crops"); ok(pg.locator("[data-ext=ai]").count()==0,"A13 verbindingstest staat niet op andere Beheer-tabs")
    go(pg,"#/testlab"); ok(pg.locator("[data-ext=ai]").count()==1,"A14 Testlab: verbindingstest-kaart")
    ctx.close()
    # ================= topbar knop: alleen op brede schermen =================
    ctx,pg=newpage(b,390,844); ok(not pg.locator(".tb-refresh").is_visible(),"A15 verversknop verborgen op iPhone-breedte")
    pg.set_viewport_size({"width":1200,"height":800}); pg.wait_for_timeout(150); ok(pg.locator(".tb-refresh").is_visible(),"A16 verversknop zichtbaar op desktop")
    pg.evaluate("window.__loads=0"); pg.click(".tb-refresh"); pg.wait_for_timeout(400); ok(tcalls(pg)==1,"A17 verversknop haalt gegevens op"); ctx.close()
    # ================= B. gegevens verversen =================
    ctx,pg=newpage(b); go(pg,"#/home"); pg.evaluate("window.scrollTo(0,400)"); pg.wait_for_timeout(100); pg.evaluate("window.__loads=0;window.__uloads=0;window.__weather=0;window.__renders=0")
    pg.evaluate("localStorage.setItem('mv.wx.52.70,5.29','cached')"); pg.evaluate("MV.refresh.data()"); pg.wait_for_timeout(400)
    ok(pg.evaluate("[window.__loads,window.__uloads,window.__weather]")==[1,1,1],"B1 data(): publieke + gebruikersgegevens + weer opnieuw geladen")
    ok(pg.evaluate("localStorage.getItem('mv.wx.52.70,5.29')")is None,"B2 weer-cache gewist zodat het weer echt vers is")
    ok(pg.evaluate("window.__renders")>=1 and pg.evaluate("window.scrollY")>=300,"B3 pagina opnieuw getekend, scrollpositie behouden ("+str(pg.evaluate("window.scrollY"))+")")
    ok("Bijgewerkt" in " ".join(pg.evaluate("window.__toasts")),"B4 melding 'Bijgewerkt'")
    pg.evaluate("window.__failLoad=true;window.__toasts=[]"); pg.evaluate("MV.refresh.data()"); pg.wait_for_timeout(300); ok("mislukt" in " ".join(pg.evaluate("window.__toasts")) and pg.evaluate("MV.refresh.busy")==False,"B5 fout bij laden: foutmelding en niet blijven hangen"); pg.evaluate("window.__failLoad=false")
    ctx.set_offline(True); pg.evaluate("window.__loads=0;window.__toasts=[]"); pg.evaluate("MV.refresh.data()"); pg.wait_for_timeout(300); ok("offline" in " ".join(pg.evaluate("window.__toasts")).lower() and tcalls(pg)==0,"B6 offline: melding, geen serveraanroep"); ctx.set_offline(False)
    pg.evaluate("window.__loads=0"); pg.evaluate("Promise.all([MV.refresh.data(),MV.refresh.data(),MV.refresh.data()])"); pg.wait_for_timeout(500); ok(tcalls(pg)==1,"B7 snel meerdere keer verversen = één keer laden ("+str(tcalls(pg))+")")
    # ================= C. pull-to-refresh =================
    cdp=ctx.new_cdp_session(pg)
    def touch(t_,x,y): cdp.send('Input.dispatchTouchEvent',{'type':t_,'touchPoints':([{'x':x,'y':y}] if t_!='touchEnd' else [])})
    def drag(x,y0,dy,dx=0,steps=14):
        touch('touchStart',x,y0)
        for i in range(1,steps+1): touch('touchMove',x+dx*i/steps,y0+dy*i/steps); pg.wait_for_timeout(8)
        mid=pg.evaluate("(()=>{const p=document.getElementById('ptr');return p?{on:p.classList.contains('on'),ready:p.classList.contains('ready'),t:p.style.transform}:null})()")
        touch('touchEnd',x+dx,y0+dy); return mid
    go(pg,"#/home"); pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(100)
    pg.evaluate("window.__loads=0"); mid=drag(200,200,260); pg.wait_for_timeout(500)
    ok(mid and mid["on"] and mid["ready"],"C1 lang trekken: indicator zichtbaar en 'klaar' ("+json.dumps(mid)+")"); ok(tcalls(pg)==1,"C2 loslaten na lang trekken ververst (1x)")
    ok(pg.evaluate("!document.getElementById('ptr').classList.contains('on') && document.getElementById('ptr').style.transform===''"),"C3 indicator verdwijnt weer na verversen")
    pg.evaluate("window.__loads=0"); mid=drag(200,200,90); pg.wait_for_timeout(300); ok(tcalls(pg)==0 and mid and not mid["ready"],"C4 kort trekken ververst niet")
    pg.evaluate("window.__loads=0"); mid=drag(200,200,40,dx=250); pg.wait_for_timeout(300); ok(tcalls(pg)==0,"C5 horizontaal vegen ververst niet")
    pg.evaluate("window.__loads=0;window.scrollTo(0,300)"); pg.wait_for_timeout(100); drag(200,300,260); pg.wait_for_timeout(300); ok(tcalls(pg)==0,"C6 niet bovenaan de pagina: ververst niet"); pg.evaluate("window.scrollTo(0,0)")
    pg.evaluate("window.__loads=0;document.body.insertAdjacentHTML('beforeend','<div id=modal></div>')"); drag(200,200,260); pg.wait_for_timeout(300); ok(tcalls(pg)==0,"C7 pop-up open: ververst niet"); pg.evaluate("document.getElementById('modal').remove()")
    pg.evaluate("document.querySelector('#view').insertAdjacentHTML('afterbegin','<div class=hscroll style=\"height:120px;background:#ddd\">scroll</div>')"); pg.evaluate("window.__loads=0"); drag(200,100,260); pg.wait_for_timeout(300); ok(tcalls(pg)==0,"C8 trekken op horizontaal scrollgebied ververst niet")
    pg.evaluate("document.querySelector('.hscroll').remove(); window.scrollTo(0,0)")
    pg.evaluate("window.__loads=0;MV.store.loadPublic=async()=>{window.__loads++;await new Promise(r=>setTimeout(r,700))};0"); drag(200,200,260); pg.wait_for_timeout(100); mid=drag(200,200,260); pg.wait_for_timeout(900); ok(tcalls(pg)==1,"C9 tijdens verversen een tweede keer trekken start geen tweede verversing")
    ctx.close()
    # ================= D. volledig verversen =================
    ctx=b.new_context(locale="nl-NL",viewport={"width":390,"height":844}); ctx.route("**/js/version.js*",vers_handler); pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e)))
    pg.goto(HOST); pg.wait_for_selector("#view")
    pg.evaluate("""async()=>{ await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; await caches.open('oude-cache'); (await caches.open('oude-cache')).put('/x',new Response('x')); localStorage.setItem('mv.marker','blijft'); }""")
    ok(pg.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.length)")==1 and "oude-cache" in pg.evaluate("caches.keys()"),"D1 voorbereiding: service worker + cache aanwezig")
    pg.evaluate("window.__confirmAnswer=false"); pg.evaluate("MV.act.refreshFull()"); pg.wait_for_timeout(500); ok("_r=" not in pg.url and pg.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.length)")==1,"D2 bevestiging geannuleerd: niets gewist")
    pg.evaluate("window.__confirmAnswer=true")
    with pg.expect_navigation(timeout=15000): pg.evaluate("MV.act.refreshFull()")
    pg.wait_for_selector("#view"); pg.wait_for_timeout(500)
    ok("_r=" not in pg.url,"D3 na herladen is de ?_r=-parameter weer weg uit de URL ("+pg.url+")")
    ok(pg.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.length)")==0,"D4 service worker is verwijderd")
    ok(pg.evaluate("caches.keys()")==[],"D5 alle caches zijn gewist (incl. app-cache)")
    ok(pg.evaluate("localStorage.getItem('mv.marker')")=="blijft","D6 localStorage (sessie/gegevens) blijft bewaard")
    ctx.close()
    # ================= E. plantherkenning =================
    ctx,pg=newpage(b); pg.evaluate("window.__mode='appwrite'"); go(pg,"#/doctor/identify",400)
    ok(pg.locator(".doc-tabs button.on:has-text('Welke plant?')").count()==1 and pg.url.endswith("#/doctor"),"E1 #/doctor/identify opent tab 'Welke plant?' en ruimt de URL op")
    ok(pg.locator("[data-act=idOrgan]").count()==4,"E2 organen: Automatisch/Blad/Bloem/Vrucht")
    pg.click("[data-act=idOrgan][data-o=leaf]"); pg.set_input_files("input[data-change=idPhoto] >> nth=0","/tmp/leaf0.jpg"); pg.wait_for_selector(".id-thumb")
    pg.click("[data-act=idOrgan][data-o=fruit]"); pg.set_input_files("input[data-change=idPhoto] >> nth=1","/tmp/leaf1.jpg"); pg.wait_for_function("document.querySelectorAll('.id-thumb').length===2")
    caps=[x.strip() for x in pg.locator(".id-thumb figcaption").all_inner_texts()]; ok(caps==["Blad","Vrucht"],"E3 elke foto krijgt het gekozen orgaan: "+str(caps))
    ok("Foto’s (2/4)" in pg.inner_text("form[data-form=idScan]"),"E4 teller 'Foto’s (2/4)'")
    def ident_ok(pl):
        if pl.get("mode")=="identify": return (200,{"provider":"plantnet","remaining":431,"candidates":[
          {"scientific":"Solanum lycopersicum","common":["Tomaat","Tomato"],"family":"Solanaceae","score":0.87},{"scientific":"Brassica oleracea","common":["Kool"],"family":"Brassicaceae","score":0.05},
          {"scientific":"Fragaria × ananassa","common":[],"family":"Rosaceae","score":0.04},{"scientific":"Solanum tuberosum","common":["Aardappel"],"family":"Solanaceae","score":0.02}]})
        return (200,{})
    state["fn"]=ident_ok; state["calls"]=[]; pg.click("form[data-form=idScan] button[type=submit]"); pg.wait_for_selector(".cand",timeout=8000)
    c0=state["calls"][0]; ok(c0["mode"]=="identify" and len(c0["images"])==2 and [i["organ"] for i in c0["images"]]==["leaf","fruit"] and all(i["image"].startswith("data:image/jpeg;base64,") for i in c0["images"]) and c0["lang"]=="nl","E5 verzoek naar functie: mode identify, 2 beelden met organen, JPEG data-URL, taal")
    import base64 as b64; raw=b64.b64decode(c0["images"][0]["image"].split(",")[1]); im=Image.open(__import__('io').BytesIO(raw)); ok(max(im.size)<=1024,"E6 foto is verkleind voor verzending ("+str(im.size)+", "+str(len(raw)//1024)+" KB)")
    ok(pg.locator(".cand").count()==4 and pg.locator(".cand.best").count()==1 and "87%" in pg.locator(".cand.best").inner_text(),"E7 4 kandidaten, de beste uitgelicht met 87%")
    first=pg.locator(".cand").nth(0); ok(first.locator(".chip.crop").count()==2 and "Tomaat – Rond" in first.inner_text() and "Uitgeschakeld" not in first.inner_text(),"E8 Solanum lycopersicum → 2 tomaat-rassen (uitgeschakeld gewas niet)")
    ok(pg.locator(".cand").nth(1).locator(".chip.crop").count()==2 and "Broccoli" in pg.locator(".cand").nth(1).inner_text() and "Bloemkool" in pg.locator(".cand").nth(1).inner_text(),"E9 Brassica oleracea → broccoli + bloemkool")
    ok("Aardbei" in pg.locator(".cand").nth(2).inner_text(),"E10 'Fragaria × ananassa' (hybride-teken) → aardbei")
    ok(pg.locator(".cand").nth(3).locator(".chip.crop").count()==0 and "Niet in je gewassenlijst" in pg.locator(".cand").nth(3).inner_text(),"E11 Solanum tuberosum → niet in gewassenlijst")
    ok("Tomaat, Tomato" in first.inner_text() and "Familie: Solanaceae" in first.inner_text() and "Herkend met Pl@ntNet" in pg.inner_text("#id-result") and "Nog 431" in pg.inner_text("#id-result"),"E12 namen, familie, bron en resterend aantal getoond")
    ok(pg.locator(".note:has-text('niet zeker')").count()==0,"E13 hoge zekerheid: geen waarschuwing")
    q=pg.evaluate("window.__queries.slice(-1)[0]"); ok(q["category"]=="identify" and q["cropId"]=="tomaat-rond" and q["diagnosis"]=="Solanum lycopersicum" and q["question"]=="identify:leaf,fruit","E14 herkenning gelogd voor de beheer-statistieken")
    first.locator(".chip.crop").nth(0).click(); pg.wait_for_timeout(200); ok(pg.url.endswith("#/start?crop=tomaat-rond"),"E15 chip start nieuwe plant met dat ras ("+pg.url.split('#')[1]+")")
    go(pg,"#/doctor"); ok(pg.locator("#id-result .cand").count()==4,"E16 resultaat blijft staan bij terugkeren naar de pagina")
    pg.click("[data-act=idDiagnose]"); pg.wait_for_timeout(250); ok(pg.locator(".doc-tabs button.on:has-text('Wat is er mis?')").count()==1 and pg.evaluate("document.querySelector('select[name=crop]').value")=="tomaat-rond","E17 'Controleer de gezondheid' → diagnose-tab met gewas voorgeselecteerd")
    go(pg,"#/doctor"); pg.click(".doc-tabs button:has-text('Welke plant?')"); pg.click("[data-act=idRemove][data-i='0']"); pg.wait_for_timeout(150); ok(pg.locator(".id-thumb").count()==1 and pg.locator("#id-result .cand").count()==0,"E18 foto verwijderen wist het oude resultaat")
    pg.click("[data-act=idReset]") if pg.locator("[data-act=idReset]").count() else pg.evaluate("MV.act.idReset()"); pg.wait_for_timeout(150); ok(pg.locator(".id-thumb").count()==0,"E19 nieuwe foto's: alles leeg")
    pg.set_input_files("input[data-change=idPhoto] >> nth=1",[f"/tmp/leaf{i}.jpg" for i in range(6)]); pg.wait_for_function("document.querySelectorAll('.id-thumb').length>=4"); pg.wait_for_timeout(300); ok(pg.locator(".id-thumb").count()==4 and pg.locator("input[data-change=idPhoto]").count()==0,"E20 maximaal 4 foto's; daarna verdwijnen de fotoknoppen")
    pg.click("form[data-form=idScan] button[type=submit]") ; pg.wait_for_selector(".cand"); pg.evaluate("MV.act.idReset()")
    pg.click("form[data-form=idScan] button[type=submit]"); pg.wait_for_timeout(150); ok("minstens één foto" in " ".join(pg.evaluate("window.__toasts")),"E21 zonder foto: melding")
    # lage zekerheid / geen resultaat
    pg.set_input_files("input[data-change=idPhoto] >> nth=0","/tmp/leaf0.jpg"); pg.wait_for_selector(".id-thumb")
    state["fn"]=lambda pl:(200,{"provider":"llm","candidates":[{"scientific":"Ocimum basilicum","common":["Basilicum"],"family":"","score":0.12}],"remaining":None})
    pg.click("form[data-form=idScan] button[type=submit]"); pg.wait_for_selector(".cand"); ok(pg.locator(".note:has-text('niet zeker')").count()==1 and "minder nauwkeurig" in pg.inner_text("#id-result"),"E22 lage zekerheid: waarschuwing + AI-bron-label")
    state["fn"]=lambda pl:(200,{"provider":"plantnet","candidates":[],"remaining":10}); pg.click("form[data-form=idScan] button[type=submit]"); pg.wait_for_selector("#id-result .note"); ok("Geen plant herkend" in pg.inner_text("#id-result"),"E23 geen kandidaten: 'Geen plant herkend'")
    # foutafhandeling
    cases=[("E24 niet ingesteld",(503,{"error":"not_configured"}),"nog niet ingesteld"),("E25 quota",(429,{"error":"quota"}),"gratis limiet"),("E26 Pl@ntNet-sleutel",(502,{"error":"plantnet_unauthorized"}),"PLANTNET_API_KEY"),
           ("E27 time-out",(504,{"error":"timeout"}),"te lang"),("E28 oude functie (geen kandidaten-veld)",(200,{"diagnosis":"x"}),"oude versie"),("E29 functie niet gevonden",(404,{"_appwrite":"Function not found","type":"function_not_found"}),"plant-doctor"),
           ("E30 geen toegang",(401,{"_appwrite":"unauthorized","type":"user_unauthorized"}),"Execute access"),("E31 netwerk","abort","Geen verbinding"),("E32 Appwrite-time-out",(408,{"_appwrite":"Synchronous function execution timed out","type":"function_synchronous_timeout"}),"te lang"),("E33 onbekende fout",(500,{"error":"server_error"}),"Er ging iets mis")]
    for name,resp,txt in cases:
        state["fn"]=(lambda r:(lambda pl:r))(resp); pg.click("form[data-form=idScan] button[type=submit]"); pg.wait_for_selector("#id-result .note.high",timeout=5000); ok(txt in pg.inner_text("#id-result"),name+" → melding bevat '"+txt+"'")
    pg.evaluate("window.__mode='local'"); go(pg,"#/doctor"); pg.click("form[data-form=idScan] button[type=submit]"); pg.wait_for_selector("#id-result .note.high"); ok("demo-modus" in pg.inner_text("#id-result") and "demo-modus" in pg.inner_text("form[data-form=idScan]").lower()+pg.inner_text(".page").lower(),"E34 demo-modus: duidelijke melding, geen serveraanroep"); pg.evaluate("window.__mode='appwrite'")
    ctx.close()
    # ================= F. diagnose =================
    ctx,pg=newpage(b); go(pg,"#/doctor",300); ok(pg.locator(".doc-tabs button.on:has-text('Wat is er mis?')").count()==1,"F1 standaard-tab is diagnose")
    DIAG={"diagnosis":"Meeldauw","category":"disease","confidence":0.82,"severity":"medium","cause":"Schimmel bij droge grond.","steps":["a","b","c"],"prevention":"Ruimte geven"}
    state["fn"]=lambda pl:(200,DIAG) if pl.get("mode")=="diagnose" else (200,{}); state["calls"]=[]
    pg.click("[data-act=docSym][data-sym=white]"); pg.set_input_files("input[data-change=docPhoto] >> nth=1","/tmp/leaf0.jpg"); pg.wait_for_selector(".doc-img"); pg.click("[data-act=docPlant][data-id=p1]"); pg.wait_for_timeout(150)
    ok(pg.locator("textarea#doc-q").input_value()!="" ,"F2 symptoom-chip vult de vraag in (en blijft na plantkeuze)")
    pg.set_input_files("input[data-change=docPhoto] >> nth=1","/tmp/leaf0.jpg"); pg.wait_for_selector(".doc-img"); pg.click("form[data-form=docScan] button[type=submit]"); pg.wait_for_selector(".result .steps",timeout=8000)
    c=state["calls"][-1]; ok(c["mode"]=="diagnose" and c["image"].startswith("data:image/jpeg") and "Tommie" not in c["text"] and "Gewas: Tomaat – Rond" in c["text"] and "Groeifase" in c["text"] and "Dagen sinds zaaien" in c["text"],"F3 diagnose-verzoek: mode, foto en plantcontext (gewas, fase, dagen)")
    ok("Meeldauw" in pg.inner_text(".result") and "82%" in pg.inner_text(".result") and pg.locator(".result .steps li").count()==3,"F4 resultaat getoond (diagnose, zekerheid, 3 stappen)")
    ok(pg.evaluate("window.__logs.slice(-1)[0].type")=="doctor" and pg.evaluate("window.__queries.slice(-1)[0].category")=="disease","F5 diagnose gelogd in plant-logboek en statistieken")
    state["fn"]=lambda pl:(503,{"error":"not_configured"}); pg.click("[data-act=docReset]"); pg.fill("#doc-q","gele bladeren"); pg.click("form[data-form=docScan] button[type=submit]"); pg.wait_for_selector(".result .steps",timeout=8000)
    ok("Demo:" in pg.inner_text(".result") and any("nog niet ingesteld" in x for x in pg.evaluate("window.__toasts")),"F6 fout → duidelijke melding + terugval op kennisbank (geen leeg scherm)")
    ctx.close()
    # ================= G. verbindingstest =================
    ctx,pg=newpage(b); go(pg,"#/admin/settings"); ok("Nog niet getest" in pg.inner_text("[data-ext=ai]"),"G1 kaart toont 'Nog niet getest'")
    state["fn"]=lambda pl:(200,{"ok":True,"version":"2.1.0","plantnet":True,"llm":False,"model":"","host":""}) if pl.get("mode")=="ping" else (200,{}); state["calls"]=[]
    pg.click("[data-act=aiPing]"); pg.wait_for_selector("#ai-status .group"); tx=pg.inner_text("#ai-status"); ok(state["calls"][0]=={"mode":"ping"} and "Functie bereikbaar" in tx and "Functie-versie 2.1.0" in tx,"G2 ping: bereikbaar + versie")
    rows=pg.locator("#ai-status .row"); ok(rows.count()==2 and "ingesteld" in rows.nth(0).inner_text() and "niet ingesteld" in rows.nth(1).inner_text(),"G3 Pl@ntNet ingesteld, AI-model niet ingesteld")
    state["fn"]=lambda pl:(200,{"ok":True,"version":"2.1.0","plantnet":True,"llm":True,"model":"gemini-x","host":"generativelanguage.googleapis.com"}); pg.click("[data-act=aiPing]"); pg.wait_for_function("document.querySelectorAll('#ai-status .row .chip.warn').length===0"); ok("Model: gemini-x" in pg.inner_text("#ai-status"),"G4 beide ingesteld + modelnaam")
    state["fn"]=lambda pl:(200,{"diagnosis":"oude functie antwoordt hierop"}); pg.click("[data-act=aiPing]"); pg.wait_for_selector("#ai-status .note.high"); ok("oude versie" in pg.inner_text("#ai-status"),"G5 oude functie herkend")
    state["fn"]=lambda pl:(404,{"_appwrite":"nf","type":"function_not_found"}); pg.click("[data-act=aiPing]"); pg.wait_for_function("document.querySelector('#ai-status').innerText.includes('niet gevonden')"); ok(True,"G6 functie ontbreekt: melding")
    pg.evaluate("window.__mode='local'"); pg.click("[data-act=aiPing]"); pg.wait_for_function("document.querySelector('#ai-status').innerText.includes('Demo-modus')"); ok(True,"G7 demo-modus: geen server om te testen")
    ctx.close()
    # ================= H. Herken via foto + i18n + layout =================
    ctx,pg=newpage(b); go(pg,"#/start"); ok(pg.locator("a[data-ext=idlink][href='#/doctor/identify']").count()==1,"H1 Nieuwe plant: knop 'Herken via foto'"); pg.click("a[data-ext=idlink]"); pg.wait_for_timeout(300); ok(pg.locator(".doc-tabs button.on:has-text('Welke plant?')").count()==1,"H2 knop opent herkenning")
    pg.evaluate("MV.i18n.lang='en'; MV.render()"); ok("Which plant?" in pg.inner_text(".doc-tabs") and "Identify my plant" in pg.inner_text("#view"),"H3 Engels"); pg.evaluate("MV.i18n.lang='nl'")
    missing=pg.evaluate("[...(window.__missing||[])]"); base_ok=re.compile(r"^(common\.|doctor\.|sev\.|checkin\.|ai\.(crop|phase|days|garden|recent|weather|question|noQuestion)$|garden\.|phase\.|task\.)")
    bad=[k for k in missing if not base_ok.match(k)]; ok(not bad,"H4 alle nieuwe tekstsleutels bestaan (onbekend: "+str(bad)+")")
    for w,h in [(390,844),(744,1133),(1200,800)]:
        pg.set_viewport_size({"width":w,"height":h}); pg.evaluate("window.__mode='appwrite'"); go(pg,"#/doctor",200); pg.evaluate("MV.S.doc.tab='identify'"); 
        pg.evaluate("MV.S.ident.images=[{blob:null,prev:'',organ:'leaf'},{blob:null,prev:'',organ:'fruit'}]; MV.S.ident.result={provider:'plantnet',remaining:12,candidates:[{scientific:'Solanum lycopersicum subsp. een-heel-lange-naam-om-te-testen',common:['Tomaat','Tomato','Zeer lange gewone naam van een plant'],family:'Solanaceae',score:0.87},{scientific:'Brassica oleracea',common:[],family:'Brassicaceae',score:0.05}]}; MV.render()")
        over=pg.evaluate("""()=>{const vw=document.documentElement.clientWidth;return [...document.querySelectorAll('#view *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>vw+1||r.left<-1)&&!e.closest('.picker,.chips.scroll')}).map(e=>e.className||e.tagName).slice(0,5)}""")
        ok(not over and pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"),f"H5 {w}px: resultaatpagina loopt niet over de rand {over}")
    ctx.close(); b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen")
sys.exit(1 if fails else 0)
