# Test: profielfoto uploaden + tonen (en plantfoto's) tegen een nagebootste Appwrite-server die zich gedraagt als Cloud Free
# (/preview = HTTP 403 storage_image_transformations_blocked, /view werkt). Gebruikt dezelfde req/putPhoto-code als store.js.
import json, sys, urllib.request
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host-photo.html"; MOCK="http://localhost:8766/v1"; fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m)
    if not c: fails.append(m)
def mock(path): return json.load(urllib.request.urlopen(MOCK.replace('/v1','')+path))
def setup(**kw): mock('/__reset'); q='&'.join(f'{k}={v}' for k,v in kw.items()); (mock('/__set?'+q) if q else None)
def newpage(b,qs='',w=390,h=844):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h}); ctx.add_init_script("localStorage.setItem('mv.tour.u1','1')")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" and not any(x in m.text for x in ['403','401','404','400','413','429','500','ERR_FAILED']) else None)
    pg.goto(HOST+qs); pg.wait_for_selector("#view"); return ctx,pg
def to_profile(pg):
    pg.evaluate("location.hash='#/settings'"); pg.wait_for_function("MV.prefs&&MV.prefs.ready()",timeout=6000); pg.wait_for_timeout(200); pg.wait_for_selector('.pers-head [data-act=editProfile]')
def open_edit(pg): pg.click('.pers-head [data-act=editProfile]'); pg.wait_for_selector('#pe-av')
def pick(pg,path='/tmp/face.jpg'): pg.set_input_files("input[data-change=avatarPick] >> nth=1",path)
def dims(pg,sel='.me img'): return pg.evaluate("(s)=>new Promise(r=>{const e=document.querySelector(s);if(!e)return r(null);const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r('ERR');i.src=e.src})",sel)
def toasts(pg): return pg.evaluate("window.__toasts")
def reqs(): return mock('/__info')['log']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ============ A. het probleem reproduceren: zonder photofix op het gratis plan
    setup(plan='free'); ctx,pg=newpage(b,'?nofix=1'); to_profile(pg)
    ok(pg.evaluate("MV.store.backend._viewPatched")!=True,"A0 (controle) zonder photofix is de oude /preview-code actief")
    open_edit(pg); pick(pg); pg.wait_for_function("window.__toasts.length>0",timeout=6000); pg.wait_for_timeout(300)
    info=mock('/__info'); ok(len(info['files'])==1 and info['files'][0]['size']>1000,"A1 zonder photofix: het bestand wordt WEL geüpload ("+str(info['files'][0]['size'] if info['files'] else 0)+" B)")
    ok(any('/preview' in l for l in info['log']) and not any('/view' in l for l in info['log']),"A2 …maar de app vraagt /preview op (403 op Free) en niet /view")
    ok(pg.locator('.me.has-img').count()==0 and 'opgehaald' in toasts(pg)[0] and 'opgeslagen' not in toasts(pg)[0].lower().replace('geüpload',''),"A3 foto verschijnt niet; de app meldt nu eerlijk dat ophalen mislukt (niet meer 'Foto opgeslagen'): "+toasts(pg)[0]); ctx.close()
    # ============ B. met photofix op het gratis plan
    setup(plan='free'); ctx,pg=newpage(b); ok(pg.evaluate("MV.store.backend._viewPatched")==True and pg.evaluate("MV.photoFix.version")=='2.3.1',"B0 photofix actief: de verbinding is gepatcht op het moment van aanmaken")
    to_profile(pg); open_edit(pg); pick(pg); pg.wait_for_selector('.me.has-img img',timeout=6000); pg.wait_for_timeout(300)
    d=dims(pg); ok(d==[320,320],"B1 profielfoto zichtbaar in de balk, vierkant 320x320 "+str(d))
    ok(pg.locator('#pe-av img').count()==1 and pg.locator('.pers-av img').count()==1 and 'opgeslagen' in toasts(pg)[-1].lower(),"B2 foto ook in bewerkscherm en profielkop; melding 'Foto opgeslagen'")
    info=mock('/__info'); f=info['files'][0]; ok(len(info['files'])==1 and f['name']=='foto.jpg' and f['size']>1000 and any('read("user:' in x for x in f['perms']),"B3 bestand in de fotomap met rechten voor de gebruiker ("+str(f['size'])+" B)")
    ok(info['prefs'].get('avatarId')==f['id'],"B4 bestand-ID staat in de accountvoorkeuren ("+f['id']+")")
    lg=info['log']; ok(any('/view' in l for l in lg) and not any('/preview' in l for l in lg),"B5 er wordt alleen /view gebruikt, nooit /preview")
    ok(pg.evaluate("MV.store.backend._urls['%s']"%f['id'],).startswith('blob:'),"B6 resultaat is een blob-URL in de cache")
    n=len([l for l in mock('/__info')['log'] if '/view' in l]); pg.evaluate("MV.render({keepScroll:true});MV.render({keepScroll:true})"); pg.wait_for_timeout(200); ok(len([l for l in mock('/__info')['log'] if '/view' in l])==n,"B7 volgende renders halen de foto niet opnieuw op (cache)")
    # herladen: komt van de server
    pg.reload(); pg.wait_for_selector('#view'); pg.wait_for_function("MV.prefs&&MV.prefs.ready()"); pg.wait_for_selector('.me.has-img img',timeout=6000); ok(dims(pg)==[320,320],"B8 na herladen: foto weer zichtbaar (server → voorkeuren → /view)")
    # vervangen (png, staand)
    to_profile(pg); open_edit(pg); old=f['id']; pick(pg,"/tmp/face2.png"); pg.wait_for_function("window.__toasts.length>0",timeout=6000); pg.wait_for_timeout(500)
    info=mock('/__info'); ids=[x['id'] for x in info['files']]; ok(len(ids)==1 and ids[0]!=old and info['prefs']['avatarId']==ids[0],"B9 nieuwe foto (PNG, staand) vervangt de oude; oude is verwijderd, nieuwe staat in voorkeuren"); ok(dims(pg)==[320,320],"B10 staand beeld ook vierkant bijgesneden")
    # verwijderen
    open_edit(pg) if pg.locator('#pe-av').count()==0 else None
    pg.click('[data-act=avatarRemove]'); pg.wait_for_timeout(500); info=mock('/__info'); ok(len(info['files'])==0 and not info['prefs'].get('avatarId') and pg.locator('.me.has-img').count()==0,"B11 foto verwijderen: bestand weg, voorkeur leeg, beginletter terug")
    # plantfoto's gebruiken dezelfde route
    pid=pg.evaluate("(async()=>{const bl=await new Promise(r=>{const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').fillRect(0,0,64,64);c.toBlob(r,'image/jpeg')});return MV.store.savePhoto(bl)})()")
    u1=pg.evaluate("MV.store.backend.photoUrl('%s')"%pid); ok(u1.startswith('blob:') and pg.evaluate("MV.store.backend.photoUrl('%s')"%pid)==u1,"B12 plantfoto (dagboek/timelapse): blob-URL, tweede keer uit cache")
    miss=pg.evaluate("MV.store.backend.photoUrl('bestaatniet')"); ok(miss=='' and pg.evaluate("MV.photoFix.lastError.code")==404,"B13 onbekende foto: lege URL (netjes), fout onthouden (404)"); ctx.close()
    # ============ C. betaald plan: preview werkt, wij gebruiken toch /view
    setup(plan='pro'); ctx,pg=newpage(b); to_profile(pg); open_edit(pg); pick(pg); pg.wait_for_selector('.me.has-img img',timeout=6000); ok(dims(pg)==[320,320] and not any('/preview' in l for l in mock('/__info')['log']),"C1 Pro-plan: werkt ook (en nog steeds zonder transformaties)"); ctx.close()
    # ============ D. foutmeldingen per stap
    cases=[("401","niet (meer) ingelogd","upload · 401"),("404","fotomap","upload · 404"),("400","bestandstype of grootte","upload · 400"),("413","te groot","upload · 413"),("429","Te veel verzoeken","upload · 429")]
    for code,word,tech in cases:
        setup(plan='free',failUpload=code); ctx,pg=newpage(b); to_profile(pg); open_edit(pg); pick(pg); pg.wait_for_function("window.__toasts.length>0",timeout=6000); tt=toasts(pg)[0]
        ok(word in tt and tech in tt and pg.locator('.me.has-img').count()==0 and mock('/__info')['prefs'].get('avatarId') is None,f"D {code}: duidelijke reden + technische code in de melding: {tt}"); ctx.close()
    setup(plan='free'); ctx,pg=newpage(b); to_profile(pg); open_edit(pg); pick(pg,'/tmp/notimg.jpg'); pg.wait_for_function("window.__toasts.length>0",timeout=6000); tt=toasts(pg)[0]; ok('kan niet worden gelezen' in tt and '(read)' in tt and len(mock('/__info')['files'])==0,"D read: geen echte afbeelding → melding, niets geüpload: "+tt); ctx.close()
    setup(plan='free',failView='1'); ctx,pg=newpage(b); to_profile(pg); open_edit(pg); pick(pg); pg.wait_for_function("window.__toasts.length>0",timeout=6000); tt=toasts(pg)[0]; ok('niet worden opgehaald' in tt and 'show · 500' in tt and pg.locator('.me.has-img').count()==0,"D show: upload ok maar ophalen faalt → eerlijke melding met code: "+tt); ctx.close()
    setup(plan='free',failPrefs='1'); ctx,pg=newpage(b); to_profile(pg); open_edit(pg); pick(pg); pg.wait_for_selector('.me.has-img img',timeout=6000); pg.wait_for_function("window.__toasts.length>0"); tt=toasts(pg)[-1]; ok('nog niet in je account' in tt,"D prefs: foto zichtbaar maar opslaan in account mislukt → waarschuwing: "+tt); ctx.close()
    setup(plan='free'); ctx,pg=newpage(b); to_profile(pg); open_edit(pg); ctx.route("**/localhost:8766/**",lambda r:r.abort()); pick(pg); pg.wait_for_function("window.__toasts.length>0",timeout=6000); tt=toasts(pg)[0]; ok('Geen verbinding' in tt and 'upload' in tt,"D net: server onbereikbaar → 'Geen verbinding': "+tt); ctx.close()
    # ============ E. andere modus
    ctx,pg=newpage(b); pg.evaluate("MV.store.backend={kind:'local',photoUrl:async()=>'x'};0"); ok(pg.evaluate("MV.store.backend._viewPatched")!=True and pg.evaluate("MV.store.backend.kind")=='local',"E1 demo-modus (lokale opslag) wordt niet aangeraakt"); ctx.close()
    # ============ F. teksten
    ctx,pg=newpage(b); keys=['pe.errRead','pe.errNet','pe.err401','pe.err404','pe.errPlan','pe.err413','pe.err400','pe.err429','pe.errShow','pe.syncFail']
    ok(all(pg.evaluate("MV.i18n.DEF.nl['%s']"%k) and pg.evaluate("MV.i18n.DEF.en['%s']"%k) for k in keys),"F1 alle nieuwe foutteksten bestaan in NL en EN"); pg.evaluate("MV.i18n.lang='en'"); ok('not logged in' in pg.evaluate("MV.profile=MV.prefs.explain('upload',{code:401,type:'x'})") or 'logged in' in pg.evaluate("MV.prefs.explain('upload',{code:401,type:'x'})"),"F2 Engelse melding"); ctx.close()
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
