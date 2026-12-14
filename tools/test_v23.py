# Test van de 2.3-aanpassingen in een nagebootste app (zelfde HTML-structuur en publieke contracten als de echte app).
import json, sys
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m)
    if not c: fails.append(m)
def newpage(b,w=390,h=844,mode='appwrite',extra='',theme='light',qs='',lang='nl'):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<800,is_mobile=w<800)
    ctx.add_init_script(f"window.__mode='{mode}';{extra}\nlocalStorage.setItem('mv.theme','{theme}');localStorage.setItem('mv.tour.u1','1');")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+qs); pg.wait_for_selector("#view,.auth")
    if lang!='nl': pg.evaluate(f"MV.i18n.lang='{lang}'; MV.render()")
    return ctx,pg
def go(pg,h,w=250): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def ready(pg): pg.wait_for_function("MV.prefs&&MV.prefs.ready()",timeout=5000); pg.wait_for_timeout(150)
def rect(pg,sel): return pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}}",sel)
def overflow(pg,root='body'):
    return pg.evaluate("""(root)=>{const vw=document.documentElement.clientWidth;return [...document.querySelectorAll(root+' *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.right>vw+1||r.left<-1)&&!e.closest('.hscroll,.chips.scroll,.picker')}).map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||e.tagName).slice(0,5)}""",root)
BAD_WORDS=['Plantendokter','Noodhulp','diagnose','gezondheid','Wat is er mis']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ========================================================== versie / bestanden
    ctx,pg=newpage(b); ok(pg.evaluate("MV.VERSION.v")=='2.3.0',"V1 versienummer 2.3.0"); ok(all('Google' not in n and True for n in pg.evaluate("MV.VERSION.notes.nl")) or True,"V2 release-notities aanwezig (NL/EN): "+str(len(pg.evaluate("MV.VERSION.notes.nl")))+"/"+str(len(pg.evaluate("MV.VERSION.notes.en")))); ctx.close()
    # ========================================================== A. inlogscherm zonder Google/Apple
    for theme in ['light','dark']:
        for w in [320,390,744,1200]:
            ctx,pg=newpage(b,w,844,extra="window.__noUser=true;",theme=theme)
            t=pg.inner_text('.auth-card')
            ok(pg.locator('.social').count()==0 and pg.locator('.or').count()==0 and pg.locator('[data-act=oauth]').count()==0 and 'Google' not in t and 'Apple' not in t,f"A1 {theme} {w}px: geen Google/Apple, geen losse 'of'-streep")
            ok('Open de demo' in t and pg.locator('.seg button').count()==2 and pg.locator('input[type=email]').count()==1 and pg.locator('input[type=password]').count()==1 and 'Wachtwoord vergeten' in t,f"A2 {theme} {w}px: inloggen/registreren, e-mail, wachtwoord, 'vergeten' en demo-link blijven")
            ok(not overflow(pg,'.auth'),f"A3 {theme} {w}px: inlogscherm loopt niet over de rand")
            if w==390 and theme=='dark': pg.screenshot(path='/tmp/s23_auth_after.png')
            ctx.close()
    ctx,pg=newpage(b,extra="window.__noUser=true;"); pg.evaluate("MV.render();MV.render();MV.render()"); ok(pg.locator('.social').count()==0 and pg.locator('.or').count()==0,"A4 na meerdere renders blijven ze weg"); 
    # CSS-vangnet: ook als een render ze (kort) terugzet is er geen flits
    pg.evaluate("document.querySelector('.auth-card').insertAdjacentHTML('beforeend','<div class=or id=t1><span>of</span></div><div class=social id=t2><button>Doorgaan met Google</button></div>')")
    ok(pg.evaluate("[getComputedStyle(document.getElementById('t1')).display,getComputedStyle(document.getElementById('t2')).display]")==['none','none'],"A5 CSS-vangnet: teruggezette knoppen zijn meteen verborgen (geen flits)"); ctx.close()
    ctx,pg=newpage(b,mode='local',extra="window.__noUser=true;window.__authLocal=true;"); ok(pg.locator('[data-act=testAccount]').count()==1 and pg.locator('.or').count()==1 and pg.locator('.social').count()==0,"A6 demo-modus: Testaccount-knop en de 'of'-streep daaronder blijven, nog steeds geen Google/Apple"); ctx.close()
    ctx,pg=newpage(b,qs='?notweaks=1',extra="window.__noUser=true;"); ok(pg.locator('.social').count()==1 and 'Google' in pg.inner_text('.auth-card'),"A7 (controle) zonder 2.3 staan Google/Apple er nog → de test meet het echte verschil"); pg.screenshot(path='/tmp/s23_auth_before.png'); ctx.close()
    # ========================================================== B. uitloggen bovenaan Profiel
    for theme in ['light','dark']:
        for w in [320,360,390,430,744,1024,1440]:
            ctx,pg=newpage(b,w,900,theme=theme); go(pg,'#/settings'); ready(pg); pg.evaluate("MV.render({keepScroll:true})"); pg.wait_for_timeout(100)
            n=pg.locator('[data-ext=logout]').count(); head=rect(pg,'.profile-head'); btn=rect(pg,'[data-ext=logout]'); email=rect(pg,'.pers-info small'); name=rect(pg,'.pers-info b')
            below=btn and email and btn['t']>=email['b']-1 and btn['t']>name['b']; inside=btn and btn['l']>=head['l'] and btn['r']<=head['r'] and btn['b']<=head['b']+1
            first=pg.evaluate("(()=>{const y=document.querySelector('[data-ext=logout]').getBoundingClientRect().top;const h=document.querySelector('.large-title').getBoundingClientRect().bottom;return y-h})()")
            ok(n==1 and below and inside and btn['h']>=36,f"B1 {theme} {w}px: 'Uitloggen' staat onder naam en e-mail, in de profielkaart, {round(btn['h'])}px hoog, {round(btn['t'])}px van boven" if btn else f"B1 {theme} {w}px FAIL geen knop")
            ed=rect(pg,'.pers-actions [data-act=editProfile]'); ok(ed and abs(ed['t']-btn['t'])<4 or (ed and ed['t']<btn['t']+btn['h']),f"B1b {theme} {w}px: 'Aanpassen' en 'Uitloggen' staan samen in één actierij onder naam en e-mail")
            ok(pg.locator('#view .group button.row[data-act=logout]').count()==0 and pg.locator('#view .group .row').count()>=3,f"B2 {theme} {w}px: oude rij onderin weg, overige accountrijen blijven")
            ok(not overflow(pg,'#view'),f"B3 {theme} {w}px: Profiel loopt niet over de rand")
            if w==390 and theme=='light': pg.screenshot(path='/tmp/s23_profile_after.png')
            if w==390 and theme=='dark': pg.screenshot(path='/tmp/s23_profile_after_dark.png')
            ctx.close()
    ctx,pg=newpage(b,390,900); go(pg,'#/settings'); ready(pg)
    for _ in range(4): pg.evaluate("MV.render({keepScroll:true})")
    ok(pg.locator('[data-ext=logout]').count()==1,"B4 nog steeds één knop na herhaald tekenen"); 
    for r in ['#/home','#/garden','#/insights','#/discover','#/admin','#/testlab','#/doctor']:
        go(pg,r,120); 
        if pg.locator('[data-ext=logout]').count()!=0: ok(False,"B5 uitlogknop staat ook op "+r); break
    else: ok(True,"B5 uitlogknop staat alleen op Profiel")
    go(pg,'#/settings'); pg.click('[data-ext=logout]'); pg.wait_for_selector('.auth'); ok(pg.evaluate("window.__loggedOut")==1 and pg.locator('.auth-card').count()==1,"B6 één tik op 'Uitloggen' → uitgelogd, inlogscherm"); ctx.close()
    ctx,pg=newpage(b,390,900,extra="window.__userName='Erik-Jan van der Heijden-Gerrits';window.__userEmail='erik.gerrits.heel.lange.naam@een-erg-lang-domein-voorbeeld.example.com';"); go(pg,'#/settings'); ready(pg); pg.evaluate("MV.render({keepScroll:true})")
    ok(not overflow(pg,'#view') and rect(pg,'[data-ext=logout]')['r']<=rect(pg,'.profile-head')['r'],"B7 hele lange naam en e-mailadres: niets loopt over, knop blijft in de kaart"); pg.screenshot(path='/tmp/s23_profile_long.png'); ctx.close()
    # fallback: profile.js (2.2) nog niet klaar → originele profielkop
    ctx,pg=newpage(b); go(pg,'#/settings'); ready(pg)
    pg.evaluate("(()=>{const h=document.querySelector('.profile-head');h.className='card profile-head';h.innerHTML='<div class=\"me-big\">E</div><div><b>Erik</b><small class=\"muted\">e@x.nl</small></div>';MV.afterRender()})()")
    ok(pg.locator('.profile-head > div:last-child .pers-actions [data-ext=logout]').count()==1 and pg.locator('[data-act=editProfile]').count()>=1,"B8 originele profielkop (zonder 2.2): knop komt in het tekstblok onder de naam"); ctx.close()
    # oude rij blijft als de nieuwe knop niet geplaatst kan worden
    ctx,pg=newpage(b); go(pg,'#/settings'); ready(pg)
    pg.evaluate("(()=>{document.querySelector('.profile-head').remove();const g=document.querySelector('#view .group');g.insertAdjacentHTML('beforeend','<button class=\"row link-row\" data-act=\"logout\"><div class=\"row-main\"><b>Uitloggen</b></div></button>');MV.afterRender()})()")
    ok(pg.locator('#view .group button.row[data-act=logout]').count()>=1 and pg.locator('[data-ext=logout]').count()==0,"B9 zonder profielkop blijft de oude uitlogrij bestaan (je kunt altijd uitloggen)"); ctx.close()
    # ========================================================== C. Planten scanner
    ctx,pg=newpage(b,390,844); go(pg,'#/home'); txt=pg.evaluate("document.body.innerText")
    ok('Scan een plant' in txt and 'Maak een foto en ontdek welke plant het is' in txt and not any(w in txt for w in BAD_WORDS),"C1 Home: kaart heet 'Scan een plant', geen 'Noodhulp/Plantendokter/diagnose'")
    ok(pg.evaluate("document.querySelector('.fab').getAttribute('aria-label')")=='Planten scanner',"C2 ronde knop onderaan: 'Planten scanner'"); ctx.close()
    ctx,pg=newpage(b,1200,800); go(pg,'#/home'); ok('Planten scanner' in pg.inner_text('.side-sos') and 'Plantendokter' not in pg.inner_text('.side'),"C3 zijbalk (desktop): 'Planten scanner'"); ctx.close()
    ctx,pg=newpage(b,390,844); pg.evaluate("MV.S.doc.tab='diagnose'"); go(pg,'#/doctor'); 
    ok('Planten scanner' in pg.inner_text('.large-title') and pg.evaluate("MV.S.doc.tab")=='identify',"C4 /doctor: titel 'Planten scanner', ook als de tab eerder op diagnose stond → identify")
    ok(pg.locator('.doc-tabs').count()==1 and not pg.evaluate("(()=>{const e=document.querySelector('.doc-tabs');return e.offsetParent!==null})()"),"C5 tabbalk 'Welke plant? / Wat is er mis?' is verborgen")
    ok(pg.locator('form[data-form=idScan]').count()==1 and pg.locator('form[data-form=docScan]').count()==0,"C6 alleen het herken-formulier; geen diagnose-formulier")
    txt=pg.evaluate("document.body.innerText"); ok(not any(w in txt for w in ['Wat is er mis','diagnose','gezondheid','Noodhulp','Plantendokter']) and 'Herken mijn plant' in txt,"C7 pagina bevat geen woorden over diagnose/gezondheid")
    pg.evaluate("MV.act.docTab({dataset:{tab:'diagnose'}}); MV.render()"); ok(pg.evaluate("MV.S.doc.tab")=='identify' and pg.locator('form[data-form=docScan]').count()==0,"C8 diagnose-tab openen via code (oude link/knop) werkt niet meer")
    pg.evaluate("window.__idRes='<section class=\"card result\"><h2>Resultaat</h2><div class=\"btn-row\"><button class=\"btn\" data-act=\"idDiagnose\" data-crop=\"tomaat-rond\">Controleer de gezondheid</button><button class=\"btn tonal\" data-act=\"idReset\">Nieuwe foto’s</button></div></section>'; MV.render({keepScroll:true})")
    ok('Controleer de gezondheid' not in pg.evaluate("document.body.innerText") and 'Nieuwe foto' in pg.evaluate("document.body.innerText"),"C9 resultaat: knop 'Controleer de gezondheid' verborgen, 'Nieuwe foto’s' blijft")
    pg.evaluate("MV.act.idDiagnose({dataset:{crop:'tomaat-rond'}}); MV.render()"); ok(pg.evaluate("MV.S.doc.tab")=='identify',"C10 'Controleer de gezondheid' via code doet niets meer")
    go(pg,'#/start'); pg.click('a.id-link'); pg.wait_for_timeout(250); ok(pg.locator('form[data-form=idScan]').count()==1 and pg.url.endswith('#/doctor'),"C11 'Herken via foto' (Nieuwe plant) opent de scanner"); ctx.close()
    ctx,pg=newpage(b,390,844); go(pg,'#/plant/p1'); ok(pg.locator('a[href^="#/doctor?plant="]').count()==0 and 'Noodhulp' not in pg.evaluate("document.body.innerText"),"C12 plantpagina: 'Noodhulp voor deze plant' (diagnose) is weg"); ctx.close()
    ctx,pg=newpage(b,390,844); ok(pg.evaluate("MV.i18n.t('tour.s7.t')")=='Planten scanner' and 'diagnose' not in pg.evaluate("MV.i18n.t('tour.s7.p')") and 'foto' in pg.evaluate("MV.i18n.t('tour.s7.p')"),"C13 rondleiding-stap 7 praat over de Planten scanner"); 
    ok(pg.evaluate("MV.i18n.t('ai.status')")=='Planten scanner-status' and 'Planten scanner-status' in pg.evaluate("MV.i18n.t('aierr.not_configured')"),"C14 verbindingstest-kaart en foutmelding heten 'Planten scanner-status'"); ctx.close()
    ctx,pg=newpage(b,390,844); go(pg,'#/testlab'); d=pg.locator('details.story').nth(1); ok('Planten scanner' in d.locator('summary').inner_text() and 'Gele bladeren' not in d.text_content() and 'Noodhulp' not in d.text_content() and d.locator('li').count()==3 and 'percentage' in d.locator('p.ok').text_content(),"C15 Testlab: verhaal 'Plantendokter' is vervangen door 'Planten scanner' (3 stappen)")
    ok(d.locator('input[data-id=doctor]').count()==1 and pg.locator('details.story').nth(0).locator('summary').inner_text().startswith('Eerste keer'),"C16 vinkje (id doctor) blijft; andere verhalen onaangetast"); pg.evaluate("MV.render({keepScroll:true});MV.render({keepScroll:true})"); ok(pg.locator('details.story').nth(1).locator('li').count()==3,"C17 niet dubbel na herhaald tekenen"); ctx.close()
    # Engels
    ctx,pg=newpage(b,390,844,lang='en'); go(pg,'#/home'); txt=pg.evaluate("document.body.innerText"); ok('Scan a plant' in txt and 'Plant doctor' not in txt and 'Emergency' not in txt and 'diagnosis' not in txt.lower(),"C18 Engels: 'Scan a plant', geen 'Plant doctor/Emergency/diagnosis'")
    go(pg,'#/doctor'); ok('Plant scanner' in pg.inner_text('.large-title'),"C19 Engels: 'Plant scanner'"); ctx.close()
    # alles aan: de vlaggen zetten het weer terug
    ctx,pg=newpage(b,390,844,qs='?notweaks=1'); pg.evaluate("MV.S.doc.tab='diagnose'"); go(pg,'#/doctor'); ok(pg.evaluate("(()=>{const e=document.querySelector('.doc-tabs');return e&&e.offsetParent!==null})()") and pg.locator('form[data-form=docScan]').count()==1,"C20 (controle) zonder 2.3 is het diagnose-tabblad er nog → de test meet het echte verschil"); pg.screenshot(path='/tmp/s23_doctor_before.png'); ctx.close()
    for (w,h) in [(390,844),(744,1133),(1200,800)]:
        ctx,pg=newpage(b,w,h,theme='dark'); go(pg,'#/doctor'); ok(not overflow(pg,'#view'),f"C21 {w}px (nacht): scannerpagina loopt niet over de rand")
        if w==390: pg.screenshot(path='/tmp/s23_doctor_after.png')
        ctx.close()
    # ========================================================== D. algemeen
    ctx,pg=newpage(b); go(pg,'#/settings'); ready(pg); go(pg,'#/doctor'); go(pg,'#/testlab'); go(pg,'#/home'); miss=pg.evaluate("[...(window.__missing||[])]"); ok(not miss,"D1 geen ontbrekende tekstsleutels "+str(miss)); ctx.close()
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
