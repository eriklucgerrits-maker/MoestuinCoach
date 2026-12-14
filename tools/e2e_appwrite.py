import json, datetime, urllib.request
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
BASE="http://localhost:8765/index.html"; PORT=8766; today=datetime.date.today(); fails=[]; errors=[]
def counts(): return json.load(urllib.request.urlopen(f"http://localhost:{PORT}/v1/__counts"))
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m)
    if not c: fails.append(m)
def wx(route): route.fulfill(json={"current":{"temperature_2m":12,"weather_code":1},"daily":{"time":[(today+datetime.timedelta(days=i)).isoformat() for i in range(7)],"temperature_2m_min":[8]*7,"temperature_2m_max":[15]*7,"wind_gusts_10m_max":[20]*7,"precipitation_sum":[0]*7,"weather_code":[1]*7}})
cfg=json.dumps({"appwrite":{"endpoint":f"http://localhost:{PORT}/v1","projectId":"test","apiStyle":"tablesdb"}})
def newctx(b,vw=390): ctx=b.new_context(locale="nl-NL",viewport={"width":vw,"height":844}); ctx.add_init_script(f"localStorage.setItem('mv.config', {json.dumps(cfg)})"); ctx.route("**/*open-meteo.com/**",wx); return ctx
def page(ctx): pg=ctx.new_page(); pg.on("console",lambda m: errors.append(m.text) if m.type=="error" and "401" not in m.text and "404" not in m.text else None); pg.on("pageerror",lambda e: errors.append(str(e))); return pg
def register(pg,name,email):
    pg.goto(BASE); pg.wait_for_selector(".auth-card"); ok(pg.locator("[data-act=testAccount]").count()==0,"geen demo-testaccountknop in Appwrite-modus")
    pg.click("[data-act=authMode][data-mode=register]"); pg.fill("input[name=name]",name); pg.fill("input[name=email]",email); pg.fill("input[name=password]","geheim1234"); pg.click("form[data-form=auth] button[type=submit]")
    pg.wait_for_selector("text=Welkom!"); pg.click("button.btn.block.lg"); pg.click("[data-act=pickProv][data-n=Friesland]"); pg.click("[data-act=onb2]"); pg.click("[data-act=pickGarden][data-g=kas]"); pg.click("[data-act=onb3]"); pg.click("[data-act=onbFinish]"); pg.wait_for_selector(".sos")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    pa=page(newctx(b)); register(pa,"Admin","admin@example.com"); ok(pa.evaluate("MV.store.isAdmin && MV.store.labsEnabled()"),"admin ziet Testlab"); ok(pa.evaluate("MV.store.crops.length")==50,"gewassen uit ingebouwde seed zolang tabel leeg is")
    pa.evaluate("location.hash='#/testlab'"); pa.wait_for_selector(".testlab"); pa.click("[data-act=loadScenario]"); pa.wait_for_function("MV.store.plants.length>=9 && MV.store.seeds.length>=6",timeout=90000); pa.wait_for_timeout(600)
    c=counts(); ok(c.get("plants")==9 and c.get("logs",0)>60 and c.get("files")==5 and c.get("seeds")==6,"voorbeeldtuin opgeslagen in Appwrite: "+json.dumps(c))
    pa.evaluate("location.hash='#/insights'"); pa.wait_for_timeout(900); ok(pa.locator(".wheel .w-seg").count()>10,"inzichten werken met Appwrite-data")
    pa.evaluate("location.hash='#/admin/settings'"); pa.wait_for_timeout(500); pa.click("[data-act=reseed]"); pa.wait_for_selector("#cf-yes"); pa.click("#cf-yes"); pa.wait_for_timeout(4000); ok(counts().get("crops")==50,"standaardgewassen terugzetten schrijft 50 rijen naar Appwrite ("+str(counts().get("crops"))+")")
    pa.evaluate("location.hash='#/testlab'"); pa.wait_for_timeout(400); pa.click("[data-act=wipeData]"); pa.wait_for_selector("#cf-yes"); pa.click("#cf-yes"); pa.wait_for_timeout(2500)
    c=counts(); ok(c.get("plants")==0 and c.get("logs")==0 and c.get("seeds")==0 and c.get("files")==0,"wissen verwijdert planten, logs, zaden en bestanden uit Appwrite: "+json.dumps(c)); ok(c.get("profiles")==1,"profiel blijft bestaan")
    pa.click("[data-act=wipeAll]"); pa.wait_for_selector("#cf-yes"); pa.click("#cf-yes"); pa.wait_for_selector(".auth-card"); ok(counts().get("profiles")==0,"'wis alles' verwijdert ook het profiel")
    # gewone gebruiker: geen Testlab/Beheer
    pu=page(newctx(b)); register(pu,"Gewoon","gewoon@example.com"); ok(pu.evaluate("!MV.store.isAdmin && !MV.store.labsEnabled()"),"gewone gebruiker: geen Testlab/Beheer"); pu.evaluate("location.hash='#/testlab'"); pu.wait_for_timeout(500); ok("Alleen beheerders" in pu.inner_text("#view"),"gewone gebruiker: Testlab geblokkeerd")
    ok(pu.locator("a[href='#/admin']").count()==0 and pu.locator("a[href='#/testlab']").count()==0,"gewone gebruiker: geen menu-items voor beheer/testlab")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen")
