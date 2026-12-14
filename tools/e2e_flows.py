import json, datetime, csv, io
from playwright.sync_api import sync_playwright
from PIL import Image
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
BASE="http://localhost:8765/index.html"; today=datetime.date.today(); errors=[]; fails=[]
def wx(route):
    days=[(today+datetime.timedelta(days=i)).isoformat() for i in range(7)]
    route.fulfill(json={"current":{"temperature_2m":9,"weather_code":2},"daily":{"time":days,"temperature_2m_min":[6]*7,"temperature_2m_max":[14]*7,"wind_gusts_10m_max":[30]*7,"precipitation_sum":[0]*7,"weather_code":[1]*7}})
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m)
    if not c: fails.append(m)
for i,c in enumerate([(120,160,100),(90,150,80),(60,140,60)]): Image.new('RGB',(300,200),c).save(f'/tmp/p{i}.jpg')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    ctx=b.new_context(locale="nl-NL",viewport={"width":390,"height":844},accept_downloads=True); ctx.route("**/*open-meteo.com/**",wx)
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    go=lambda r,w=500: (pg.evaluate(f"location.hash='#/{r}'"), pg.wait_for_timeout(w))
    # 1 eerste start (leeg)
    pg.goto(BASE); pg.wait_for_selector(".auth-card"); pg.fill("input[name=name]","Erik"); pg.fill("input[name=email]","e@x.nl"); pg.click("form[data-form=auth] button[type=submit]")
    pg.wait_for_selector("text=Welkom!"); pg.click("button.btn.block.lg"); pg.click("[data-act=pickProv][data-n=Noord-Holland]"); pg.click("[data-act=onb2]"); pg.click("[data-act=pickGarden][data-g=bak]"); pg.click("[data-act=onb3]"); pg.click("[data-act=onbFinish]")
    pg.wait_for_selector(".sos"); ok(pg.locator(".empty-card").count()>=1,"1 leeg: Home toont lege staat met call-to-action")
    go("insights"); ok(pg.locator("text=Nog niets om te tonen").count()==1 and pg.locator(".empty-card .btn").count()>=2,"1 leeg: Inzicht toont lege staat + 'Laad voorbeeldtuin'")
    go("garden/active"); ok(pg.locator(".empty-card").count()==1,"1 leeg: Mijn tuin lege staat")
    # 2 plant starten met vorstwacht (testdatum 1 maart)
    go("testlab"); pg.fill("#sim-date",(datetime.date(today.year+1,3,1)).isoformat()); pg.dispatch_event("#sim-date","change"); pg.wait_for_timeout(300)
    ok(pg.locator(".sim-bar").count()==1,"2 testdatum: banner zichtbaar")
    go("start?crop=tomaat-rond&method=indoor"); pg.wait_for_selector("#startform"); pg.fill("#st-name","Tommie")
    ok("16 mei" in pg.inner_text(".preview"),"2 planning: uitplanten pas 16 mei (vorstwacht)")
    pg.click("#startform button[type=submit]"); pg.wait_for_selector(".ph-head"); ok(pg.locator(".stepper .st").count()>=5,"2 plant: stepper getoond")
    pid=pg.evaluate("MV.store.plants[0].$id")
    # 3 check-in met foto + late bevestiging verschuift planning
    harv0=pg.inner_text(".ph-info small.muted"); pg.click("[data-act=checkin][data-key=germinate]"); pg.fill("form[data-form=checkin] input[name=date]",(datetime.date(today.year+1,3,1)).isoformat()); pg.set_input_files("input[name=photo2]","/tmp/p0.jpg"); pg.click("form[data-form=checkin] button[type=submit]"); pg.wait_for_timeout(500)
    ok(pg.locator(".step.done").count()==2,"3 check-in: 2 stappen afgevinkt")
    pg.click(".step.done [data-act=undoStep] >> nth=1"); pg.wait_for_selector("#cf-yes"); pg.click("#cf-yes"); pg.wait_for_timeout(400); ok(pg.locator(".step.done").count()==1,"3 ongedaan maken werkt")
    pg.evaluate("MV.act.checkin({dataset:{plant:'%s',key:'germinate',kind:'step'}})"%pid); pg.fill("form[data-form=checkin] input[name=date]",(datetime.date(today.year+1,3,1)).isoformat()); pg.click("form[data-form=checkin] button[type=submit]"); pg.wait_for_timeout(400)
    # 4 tijdreizen -> te laat + spoedadvies
    go("testlab"); pg.click("[data-act=simShift][data-d='7']"); pg.wait_for_timeout(300); go("home"); pg.wait_for_timeout(300)
    ok(pg.locator(".task.late .rescue").count()>=1,"4 te laat: spoedadvies zichtbaar na +7 dagen")
    ok(pg.evaluate("MV.helpers.calc(MV.store.plants[0]).mood")in("attention","thirsty"),"4 te laat: plantvriendje kijkt bezorgd (dorstig/aandacht)")
    go("testlab"); pg.click("[data-act=simReset]"); pg.wait_for_timeout(300); ok(pg.locator(".sim-bar").count()==0,"4 testdatum reset: banner weg")
    # 5 zaaddoos
    go("garden/seeds"); pg.click(".sec-head [data-act=editSeed]"); pg.select_option("select[name=cropId]","courgette-groen"); pg.fill("input[name=qty]","5"); pg.fill("input[name=expiry]",(datetime.date.today()+datetime.timedelta(days=60)).strftime("%Y-%m")); pg.click("form[data-form=seed] button"); pg.wait_for_selector(".seed")
    ok("Bijna verlopen" in pg.inner_text(".seed"),"5 zaad: badge 'Bijna verlopen'"); pg.click(".seed a:has-text('Starten')"); pg.wait_for_selector("#startform"); ok(pg.input_value("select[name=seed]")!="","5 zaad: voorgeselecteerd")
    pg.click("#startform button[type=submit]"); pg.wait_for_selector(".ph-head"); ok(json.loads(pg.evaluate("localStorage.getItem('mv.l.seeds')"))[0]["qty"]==4,"5 zaad: voorraad -1")
    # 6 thema
    go("settings"); pg.click("[data-act=setTheme][data-v=dark]"); ok(pg.evaluate("document.documentElement.dataset.theme")=="dark","6 nachtmodus: data-theme=dark")
    bg=pg.evaluate("getComputedStyle(document.querySelector('.card')).backgroundColor"); ok(bg!="rgb(255, 255, 255)","6 nachtmodus: kaart is donker ("+bg+")")
    pg.click("[data-act=setTheme][data-v=evening]"); h=datetime.datetime.now().hour; ok(pg.evaluate("document.documentElement.dataset.theme")==("dark" if (h>=20 or h<7) else "light"),"6 avondmodus volgt de klok")
    pg.click("[data-act=setTheme][data-v=light]"); pg.evaluate("document.querySelector('[data-input=glassRange]').value=100; document.querySelector('[data-input=glassRange]').dispatchEvent(new Event('input',{bubbles:true}))"); ok(float(pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--glass-a')"))>0.9,"6 glas-schuif: getint")
    pg.evaluate("document.querySelector('[data-input=glassRange]').value=50; document.querySelector('[data-input=glassRange]').dispatchEvent(new Event('input',{bubbles:true}))")
    pg.click("[data-act=toggleTheme]"); ok(pg.evaluate("document.documentElement.dataset.theme")=="dark","6 snelknop in de balk wisselt thema"); pg.click("[data-act=toggleTheme]")
    # 7 taal
    pg.select_option("select[data-change=setLang]","en"); pg.wait_for_timeout(400); ok("Appearance" in pg.inner_text("#view"),"7 taal: Engels"); go("discover/crops"); ok("Tomato – Round" in pg.inner_text("#view"),"7 taal: gewasnamen Engels"); go("settings"); pg.select_option("select[data-change=setLang]","nl"); pg.wait_for_timeout(300)
    # 8 voorbeeldtuin + inzichten + dokter
    go("testlab"); pg.click("[data-act=loadScenario]"); pg.wait_for_function("MV.store.plants.length>=9 && MV.store.seeds.length>=6",timeout=60000); pg.wait_for_timeout(500)
    go("insights",800); ok(pg.locator(".wheel .w-seg").count()>10,"8 inzicht: seizoenswiel heeft segmenten"); ok(pg.locator(".g-bar").count()>20,"8 inzicht: tijdlijn heeft balken"); ok(pg.locator(".hc-col").count()==6,"8 inzicht: oogstverwachting 6 maanden")
    ok(pg.locator(".heat i.l1, .heat i.l2, .heat i.l3, .heat i.l4").count()>5,"8 inzicht: activiteit-heatmap gevuld"); ok(pg.locator(".net .n-good").count()>=1 and pg.locator(".net .n-bad").count()>=1,"8 inzicht: buren-netwerk met goede én slechte relaties")
    ok(pg.locator(".fam-leg li").count()>=3,"8 inzicht: families"); ok(pg.locator(".donut").count()==1,"8 inzicht: gezondheid-donut")
    pg.click(".g-bar >> nth=0"); pg.wait_for_selector(".ph-head"); ok(True,"8 inzicht: tik op balk opent plant")
    go("doctor"); pg.click("[data-act=docSym][data-sym=yellow]"); pg.click("form[data-form=docScan] button[type=submit]"); pg.wait_for_selector(".result .steps",timeout=8000); ok("Gele bladeren" in pg.inner_text(".result"),"8 dokter: diagnose uit kennisbank")
    pg.fill("#doc-q","luizen en plakkerig"); pg.evaluate("MV.act.docReset()"); pg.fill("#doc-q","witte vlekken meeldauw"); pg.click("form[data-form=docScan] button[type=submit]"); pg.wait_for_selector(".result .steps",timeout=8000); ok("meeldauw" in pg.inner_text(".result").lower(),"8 dokter: meeldauw uit probleembibliotheek")
    # 9 ontdek
    go("discover/calendar"); pg.click(".mpills button:has-text('Mrt')") if pg.locator(".mpills button:has-text('Mrt')").count() else pg.click(".mpills button >> nth=2"); pg.wait_for_timeout(200)
    pg.click("[data-act=calMatrix]"); ok(pg.locator(".matrix tbody tr").count()==50,"9 kalender: jaaroverzicht 50 gewassen"); chip=pg.locator("section.card:has(h2:has-text('Binnen')) .chip.crop >> nth=0"); chip.click(); pg.wait_for_selector("#startform"); ok(True,"9 kalender: chip opent Nieuwe plant")
    go("discover/crops"); pg.fill("[data-input=catSearch]","tomaat"); pg.wait_for_timeout(200); ok(pg.locator(".ccard").count()==5,"9 gewassen: zoeken 'tomaat' = 5 rassen ("+str(pg.locator(".ccard").count())+")")
    pg.fill("[data-input=catSearch]",""); pg.click("[data-act=catEasy]"); ok(0<pg.locator(".ccard").count()<50,"9 gewassen: filter 'Makkelijk'"); go("crop/paprika-hete-peper"); ok(pg.locator(".season-row i.on").count()>6 and pg.locator(".fact").count()==12 and pg.locator(".prob").count()>=3,"9 gewas: seizoensbalk, 12 feiten, plagen")
    ok("Hete peper" in pg.inner_text(".hero") and "handschoenen" in pg.inner_text(".hero").lower(),"9 gewas: ras-beschrijving aanwezig")
    # 10 afronden + wissen
    pg.evaluate("location.hash='#/plant/'+MV.store.plants[0].$id"); pg.wait_for_timeout(400); pg.click("[data-act=plantTab][data-tab=diary]"); pg.click("[data-act=addHarvest]"); pg.fill("form[data-form=simplelog] input[name=value]","350 g"); pg.click("form[data-form=simplelog] button[type=submit]"); pg.wait_for_timeout(400)
    ok("350 g" in pg.inner_text("#view"),"10 oogst gelogd"); pg.click("[data-act=finishPlant]"); pg.click("#cf-yes"); pg.wait_for_timeout(300); go("garden/done"); ok(pg.locator(".plant-card").count()>=2,"10 afgerond: plant onder 'Afgerond'")
    n=pg.evaluate("MV.store.counts()"); ok(n["plants"]>=10 and n["photos"]>=5,"11 voor wissen: "+json.dumps(n))
    go("testlab"); pg.click("[data-act=wipeData]"); pg.wait_for_selector("#cf-yes"); pg.click("#cf-yes"); pg.wait_for_timeout(700); n=pg.evaluate("MV.store.counts()"); ok(sum(n.values())==0,"11 wissen: alles weg "+json.dumps(n))
    ok(pg.evaluate("localStorage.getItem('mv.l.plants')==='[]' && localStorage.getItem('mv.l.logs')==='[]' && localStorage.getItem('mv.l.seeds')==='[]'"),"11 wissen: opslag leeg"); ok(pg.evaluate("new Promise(r=>{const q=indexedDB.open('mv-photos',1);q.onsuccess=()=>{const g=q.result.transaction('f').objectStore('f').count();g.onsuccess=()=>r(g.result)}})")==0,"11 wissen: foto's uit IndexedDB")
    ok(pg.evaluate("!!MV.store.profile"),"11 wissen: profiel blijft"); go("garden/active"); ok(pg.locator(".empty-card").count()==1,"11 wissen: tuin leeg")
    # 12 beheer
    go("admin/crops"); pg.click(".tbl [data-act=editCrop] >> nth=0"); pg.wait_for_selector("form[data-form=crop]"); pg.select_option("select[name=difficulty]","3"); pg.fill("textarea[name=intro_nl]","Aangepaste intro door beheerder."); pg.fill("input[name=problems]","slakken;meeldauw"); pg.click("form[data-form=crop] button.lg"); pg.wait_for_timeout(500)
    go("crop/andijvie"); ok("Aangepaste intro" in pg.inner_text(".hero") and pg.locator(".prob").count()==2,"12 beheer: kennisbank-velden bewerkt en zichtbaar")
    go("admin/crops"); 
    with pg.expect_download() as dl: pg.click("[data-act=exportCrops][data-f=csv]")
    txt=open(dl.value.path(),encoding='utf-8-sig').read(); head=txt.split("\n")[0]; ok(all(k in head for k in ["family","difficulty","problems","intro_nl","storage_en","fun_nl","yield_nl","pot_l","ph"]) and txt.count("\n")>=50,"12 beheer: CSV-export bevat kennisbank-kolommen")
    rows=list(csv.DictReader(io.StringIO(txt),delimiter=';')); rows[1]["intro_nl"]="Via CSV bijgewerkt."; rows[1]["difficulty"]="1"; out=io.StringIO(); w=csv.DictWriter(out,fieldnames=list(rows[0].keys()),delimiter=';'); w.writeheader(); [w.writerow(r) for r in rows]; open('/tmp/imp2.csv','w',encoding='utf-8').write(out.getvalue())
    pg.set_input_files("input[data-change=importCrops]","/tmp/imp2.csv"); pg.wait_for_selector("#cf-yes"); pg.click("#cf-yes"); pg.wait_for_timeout(1500); ok(pg.evaluate("MV.store.crops[1].intro.nl")=="Via CSV bijgewerkt." and pg.evaluate("MV.store.crops[1].difficulty")==1,"12 beheer: CSV-import werkt")
    go("admin/settings"); pg.click("[data-act=reseed]"); pg.wait_for_selector("#cf-yes"); pg.click("#cf-yes"); pg.wait_for_timeout(2500); ok(pg.evaluate("MV.store.crops[0].intro.nl")!="Aangepaste intro door beheerder.","12 beheer: standaardgewassen terugzetten werkt")
    # 13 responsive navigatie
    go("home"); ok(pg.locator(".tabbar").is_visible() and not pg.locator(".side").is_visible(),"13 iPhone: onderbalk, geen zijbalk"); pg.set_viewport_size({"width":1024,"height":768}); pg.wait_for_timeout(300); ok(pg.locator(".side").is_visible() and not pg.locator(".tabbar").is_visible(),"13 iPad liggend: zijbalk")
    pg.set_viewport_size({"width":744,"height":1133}); pg.wait_for_timeout(300); ok(pg.locator(".tabbar").is_visible() and not pg.locator(".side").is_visible(),"13 iPad mini staand: onderbalk")
    # 14 wis alles
    go("testlab"); pg.click("[data-act=wipeAll]"); pg.wait_for_selector("#cf-yes"); pg.click("#cf-yes"); pg.wait_for_selector(".auth-card"); ok(pg.evaluate("localStorage.getItem('mv.simOffset')===null && localStorage.getItem('mv.l.user')===null"),"14 wis alles: uitgelogd, testdatum weg")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors if errors else "geen")
