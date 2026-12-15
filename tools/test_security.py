# Test: wachtwoord vergeten / nieuw wachtwoord / e-mailbevestiging / wachtwoord wijzigen / overal uitloggen / privacy (security.js) tegen een nagebootste Appwrite-server.
import json, sys, time, urllib.request, re
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; MOCK="http://localhost:8766"; fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m)
    if not c: fails.append(m)
def mock(path): return json.load(urllib.request.urlopen(MOCK+path))
def reset(**kw): mock('/__reset'); 
def setm(**kw): mock('/__set?'+'&'.join(f'{k}={v}' for k,v in kw.items()))
def mails(): return mock('/__mails')
def info(): return mock('/__info')
def calls(pat): return len([l for l in info()['log'] if re.search(pat,l)])
def newctx(b,lang='nl',w=390,h=844,theme='light'):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h}); ctx.add_init_script(f"if(!localStorage.getItem('mv.lang'))localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');localStorage.setItem('mv.tour.x','1');"); return ctx
def page(ctx,url=HOST):
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" and not any(x in m.text for x in ['500','401','404','400','409','429','503','ERR_FAILED']) else None)
    pg.goto(url); pg.wait_for_selector(".auth-card,#view",timeout=8000); pg.wait_for_timeout(150); return pg
def register(pg,name,email,pw):
    pg.click('[data-act=authMode][data-mode=register]'); pg.fill('input[name=name]',name); pg.fill('input[name=email]',email); pg.fill('input[name=password]',pw); pg.click('form[data-form=auth] button[type=submit]')
def login(pg,email,pw):
    pg.fill('input[name=email]',email); pg.fill('input[name=password]',pw); pg.click('form[data-form=auth] button[type=submit]')
def toasts(pg): return pg.evaluate("window.__toasts")
def txt(pg,sel): return pg.inner_text(sel)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    reset(); ctx=newctx(b); pg=page(ctx)
    # ================= A. inlogscherm
    ok(pg.locator('.auth-card .pw').count()==1 and pg.locator('.pw-eye').count()==1 and pg.locator('.pw-meter').count()==0,"A1 inloggen: wachtwoordveld met oogje, nog geen meter")
    ok(pg.get_attribute('input[name=password]','autocomplete')=='current-password' and pg.get_attribute('input[name=email]','autocapitalize')=='off' and pg.get_attribute('input[name=email]','spellcheck')=='false',"A2 wachtwoordmanager-vriendelijk: current-password, e-mail zonder hoofdletter/spellcheck")
    pg.fill('input[name=password]','geheim'); pg.click('.pw-eye'); ok(pg.get_attribute('input[name=password]','type')=='text' and pg.get_attribute('.pw-eye','aria-pressed')=='true' and 'verberg' in pg.get_attribute('.pw-eye','aria-label').lower(),"A3 oogje toont het wachtwoord (aria-pressed, label wisselt)"); pg.click('.pw-eye'); ok(pg.get_attribute('input[name=password]','type')=='password',"A4 en verbergt het weer")
    pg.click('[data-act=authMode][data-mode=register]'); ok(pg.locator('.pw-meter').count()==1 and pg.locator('.pw-extra').count()==1 and pg.get_attribute('input[name=password]','autocomplete')=='new-password' and 'minstens 10' in txt(pg,'.pw-extra').lower(),"A5 registreren: hint 'minstens 10 tekens', meter, autocomplete=new-password")
    lv=lambda v:(pg.fill('input[name=password]',v), pg.dispatch_event('input[name=password]','input'), pg.get_attribute('.pw-meter','data-l'))[2]
    ok([lv(''),lv('abc'),lv('abcdefghij1'),lv('mijn tomaten groeien')]==['0','1','2','3'],"A6 meter: leeg 0 · kort 1 (zwak) · 11 tekens 2 (redelijk) · zin 3 (sterk)")
    ok('Sterk' in txt(pg,'.pw-lbl'),"A7 label 'Sterk' bij een zin")
    # strengere regels bij registreren
    for pw,word in [('kort1','te kort'),('Wachtwoord123!','te makkelijk'),('1234567890','te makkelijk'),('aaaaaaaaaaaa','te makkelijk')]:
        pg.fill('input[name=name]','Anne'); pg.fill('input[name=email]','anne@example.com'); pg.fill('input[name=password]',pw); pg.click('form[data-form=auth] button[type=submit]'); pg.wait_for_selector('.note.high')
        ok(word in txt(pg,'.note.high').lower() and info()['users']==[],f"A8 registreren met '{pw}' → '{word}', niets naar de server gestuurd")
    pg.fill('input[name=email]','anne.kok@example.com'); pg.fill('input[name=password]','xx-anne.kok-xx-yy'); pg.click('form[data-form=auth] button[type=submit]'); pg.wait_for_selector('.note.high'); ok('naam of e-mailadres' in txt(pg,'.note.high') and info()['users']==[],"A9 wachtwoord met je e-mailadres erin wordt geweigerd")
    # echte registratie
    pg.fill('input[name=name]','Anne'); pg.fill('input[name=email]','anne@example.com'); pg.fill('input[name=password]','Mijn tomaten groeien goed'); pg.click('form[data-form=auth] button[type=submit]'); pg.wait_for_selector('#view',timeout=8000); pg.wait_for_timeout(500)
    ok(info()['users'][0]['email']=='anne@example.com' and pg.evaluate("!!MV.store.user"),"A10 registratie met zin als wachtwoord lukt")
    m=mails(); ok(len(m)==1 and m[0]['kind']=='verify' and 'verify=1' in m[0]['link'] and 'bevestigingsmail' in ' '.join(toasts(pg)),"A11 nieuw account: automatisch één bevestigingsmail + melding")
    # ================= B. beveiligingskaart in Profiel
    pg.evaluate("location.hash='#/settings'"); pg.wait_for_selector('[data-ext=security]'); card=txt(pg,'[data-ext=security]')
    ok(pg.locator('[data-ext=security]').count()==1 and pg.evaluate("document.querySelector('[data-ext=security]').previousElementSibling.dataset.ext")=='pers' and 'nog niet bevestigd' in card and 'Wachtwoord wijzigen' in card and 'alle apparaten' in card,"B1 kaart 'Beveiliging' onder de snelkoppelingen: niet bevestigd, wachtwoord wijzigen, overal uitloggen")
    pg.evaluate("MV.render({keepScroll:true});MV.render({keepScroll:true})"); ok(pg.locator('[data-ext=security]').count()==1,"B2 niet dubbel na herhaald tekenen")
    pg.click('[data-ext=security] details summary'); ok(pg.locator('[data-ext=security] details li').count()==8 and 'Pl@ntNet' in txt(pg,'[data-ext=security] details') and 'sessies' in txt(pg,'[data-ext=security] details') and 'Frankfurt' in txt(pg,'[data-ext=security] details') and 'Open-Meteo' in txt(pg,'[data-ext=security] details') and 'geen locatie' in txt(pg,'[data-ext=security] details').lower(),"B3 privacy-uitleg: 8 punten (Frankfurt, Open-Meteo, foto's zonder locatie)")
    n=len(mails()); pg.click('[data-act=secVerify]'); pg.wait_for_timeout(400); ok(len(mails())==n,"B4 bevestigingsmail opnieuw sturen binnen 60 s wordt tegengehouden (geen tweede mail)")
    pg.evaluate("sessionStorage.setItem('mv.ver.cd', String(Date.now()-61000))"); pg.click('[data-act=secVerify]'); pg.wait_for_timeout(500); ok(len(mails())==n+1 and 'verstuurd' in ' '.join(toasts(pg)),"B5 na 60 s kan het opnieuw")
    vlink=[x for x in mails() if x['kind']=='verify'][-1]['link']
    # bevestigen via de link (andere pagina in dezelfde browser)
    pg2=page(ctx,vlink); pg2.wait_for_timeout(700)
    ok('secret' not in pg2.url and 'userId' not in pg2.url and 'verify=1' not in pg2.url,"B6 geheime code staat direct niet meer in de adresbalk: "+pg2.url.split('host.html')[1])
    ok(calls(r'POST /account/sessions/token')==0,"B7 de bevestigingslink wordt niet aangezien voor een OAuth-token (geen sessions/token-aanroep)")
    ok(info()['users'][0]['verified'] and 'bevestigd' in ' '.join(toasts(pg2)).lower(),"B8 e-mailadres bevestigd: server + melding")
    pg2.evaluate("location.hash='#/settings'"); pg2.wait_for_selector('[data-ext=security]'); ok('E-mailadres bevestigd' in txt(pg2,'[data-ext=security]') and pg2.locator('[data-act=secVerify]').count()==0,"B9 Profiel toont 'bevestigd' en geen knop meer"); pg2.close()
    pg3=page(ctx,vlink); pg3.wait_for_timeout(600); ok('ongeldig of verlopen' in ' '.join(toasts(pg3)),"B10 tweede keer dezelfde link: melding 'ongeldig of verlopen'"); pg3.close()
    # ================= C. wachtwoord wijzigen
    pg.evaluate("location.hash='#/settings'"); pg.wait_for_selector('[data-act=secChangePw]'); pg.click('[data-act=secChangePw]'); pg.wait_for_selector('form[data-form=secChange]')
    ok(pg.locator('#modal .pw').count()==3 and pg.locator('#modal .pw-meter').count()==1 and pg.locator('#modal .pw-rules li').count()==4 and pg.get_attribute('#modal input[name=old]','autocomplete')=='current-password',"C1 wijzig-scherm: 3 velden met oogje, meter en 4 regels")
    sub=lambda o,n,n2: (pg.fill('#modal input[name=old]',o),pg.fill('#modal input[name=password]',n),pg.fill('#modal input[name=password2]',n2),pg.click('#modal button[type=submit]'),pg.wait_for_timeout(400))
    pg.fill('#modal input[name=password]','Mijn tomaten groeien goed'); pg.fill('#modal input[name=password2]','Mijn tomaten groeien goed'); pg.dispatch_event('#modal input[name=password]','input'); ok(pg.locator('#modal .pw-rules li.ok').count()==4,"C2 alle 4 regels groen bij een geldig, gelijk wachtwoord")
    sub('fout-oud','Bloemkool in mei geplant','Bloemkool in mei geplant'); ok('huidige wachtwoord klopt niet' in txt(pg,'#cp-err'),"C3 verkeerd huidig wachtwoord: duidelijke melding (server 401)")
    sub('Mijn tomaten groeien goed','kort','kort'); ok('te kort' in txt(pg,'#cp-err'),"C4 nieuw wachtwoord te kort"); sub('Mijn tomaten groeien goed','Bloemkool in mei geplant','Anders anders anders'); ok('niet gelijk' in txt(pg,'#cp-err'),"C5 twee verschillende nieuwe wachtwoorden")
    sub('Mijn tomaten groeien goed','Mijn tomaten groeien goed','Mijn tomaten groeien goed'); ok('al eerder gebruikt' in txt(pg,'#cp-err'),"C6 zelfde als het huidige: afgewezen")
    sub('Mijn tomaten groeien goed','anne@example.com-1','anne@example.com-1'); ok('naam of e-mailadres' in txt(pg,'#cp-err'),"C7 met je e-mailadres erin: afgewezen")
    n0=calls(r'PATCH /account/password'); sub('Mijn tomaten groeien goed','Bloemkool in mei geplant','Bloemkool in mei geplant'); ok(pg.locator('#modal').count()==0 and 'gewijzigd' in ' '.join(toasts(pg)) and calls(r'PATCH /account/password')>=n0+1,"C8 geldig: server 200, pop-up dicht, melding 'Wachtwoord gewijzigd'")
    ok(info()['users'][0]['pwLen']==len('Bloemkool in mei geplant'),"C9 wachtwoord op de server is vervangen")
    # ================= D. overal uitloggen
    ctx2=newctx(b); pgx=page(ctx2); login(pgx,'anne@example.com','Bloemkool in mei geplant'); pgx.wait_for_selector('#view'); ok(info()['sessions']==2,"D1 twee apparaten ingelogd (2 sessies)")
    pg.evaluate("window.__confirmAnswer=false"); pg.click('[data-act=secSignOutAll]'); pg.wait_for_timeout(300); ok(info()['sessions']==2 and pg.evaluate("!!MV.store.user"),"D2 annuleren in de bevestiging doet niets")
    pg.evaluate("window.__confirmAnswer=true"); pg.click('[data-act=secSignOutAll]'); pg.wait_for_selector('.auth-card'); ok(info()['sessions']==0 and 'alle apparaten' in pg.evaluate("window.__confirm"),"D3 bevestigen: ALLE sessies weg op de server, dit apparaat terug naar inloggen")
    pgx.evaluate("MV.store.backend.currentUser().then(u=>window.__u=u||'none')"); pgx.wait_for_function("window.__u"); ok(pgx.evaluate("window.__u")=='none',"D4 het andere apparaat is ook uitgelogd (sessie ongeldig)"); ctx2.close()
    # ================= E. wachtwoord vergeten: aanvragen
    pg.click('[data-act=authMode][data-mode=login]'); pg.wait_for_selector('[data-act=forgot]'); pg.click('[data-act=forgot]'); pg.wait_for_selector('form[data-form=forgot]')
    ok('1 uur' not in txt(pg,'#modal') and 'Stuur link' in txt(pg,'#fg-btn') and 'privacy' in txt(pg,'#modal').lower() and pg.get_attribute('#modal input[name=email]','autocomplete')=='email',"E1 aanvraagscherm: uitleg, privacy-zin, 'Stuur link'")
    pg.fill('#modal input[name=email]','geen-mail'); pg.click('#fg-btn'); pg.wait_for_timeout(200); ok('geldig e-mailadres' in txt(pg,'#fg-err') and calls(r'POST /account/recovery')==0,"E2 ongeldig adres: melding, niets verstuurd")
    n0=len(mails()); pg.fill('#modal input[name=email]','Anne@Example.com '); pg.click('#fg-btn'); pg.wait_for_selector('.fg-sent'); known=txt(pg,'#modal .sheet-body'); ok(len(mails())==n0+1 and mails()[-1]['kind']=='recovery' and mails()[-1]['to']=='anne@example.com',"E3 bekend adres (hoofdletters/spatie genegeerd): 1 herstelmail naar het juiste adres")
    ok('1 uur geldig' in known and 'spam' in known.lower() and 'Controleer je e-mail' in known,"E4 bevestiging noemt '1 uur geldig' en spam-map")
    pg.evaluate("MV.ui.closeModal(); sessionStorage.removeItem('mv.rec.cd')"); pg.click('[data-act=forgot]'); pg.fill('#modal input[name=email]','bestaat-niet@example.com'); n1=len(mails()); pg.click('#fg-btn'); pg.wait_for_selector('.fg-sent'); unknown=txt(pg,'#modal .sheet-body')
    ok(unknown==known and len(mails())==n1,"E5 PRIVACY: onbekend adres geeft exact dezelfde melding als een bekend adres en er gaat geen mail uit")
    pg.evaluate("MV.ui.closeModal()"); pg.click('[data-act=forgot]'); pg.wait_for_selector('#fg-btn'); ok(pg.is_disabled('#fg-btn') and re.search(r'Opnieuw sturen over \d+ s',txt(pg,'#fg-btn')),"E6 binnen 60 s opnieuw aanvragen: knop uitgeschakeld met aftelling ("+txt(pg,'#fg-btn')+")")
    pg.evaluate("sessionStorage.setItem('mv.rec.cd', String(Date.now()-61000))"); pg.wait_for_function("!document.getElementById('fg-btn').disabled",timeout=4000); ok('Stuur link' in txt(pg,'#fg-btn'),"E7 na 60 s weer beschikbaar (aftelling loopt vanzelf)")
    pg.fill('#modal input[name=email]','anne@example.com'); pg.click('#fg-btn'); pg.wait_for_selector('.fg-sent'); ok(pg.is_disabled('#fg-again'),"E8 na verzenden: 'Opnieuw sturen' uitgeschakeld tot de aftelling klaar is")
    # fouten
    pg.evaluate("MV.ui.closeModal(); sessionStorage.removeItem('mv.rec.cd')"); setm(allowedHosts='example.org'); pg.click('[data-act=forgot]'); pg.fill('#modal input[name=email]','anne@example.com'); pg.click('#fg-btn'); pg.wait_for_selector('#fg-err .note'); ok('Overview → Apps' in txt(pg,'#fg-err') and pg.evaluate("document.getElementById('fg-btn').disabled")==False,"E9 webadres niet toegestaan in Appwrite: hulpzinnige melding (hostnaam toevoegen); knop blijft bruikbaar"); setm(allowedHosts='localhost')
    setm(rl=1); pg.click('#fg-btn'); pg.wait_for_selector('#fg-err .note'); ok('Te veel pogingen' in txt(pg,'#fg-err') and not pg.evaluate("sessionStorage.getItem('mv.rec.cd')"),"E10 429: melding, aftelling start niet ["+txt(pg,'#fg-err')[:40]+"|"+str(pg.evaluate("sessionStorage.getItem('mv.rec.cd')"))+"]"); setm(rl=0)
    ctx.route("**/localhost:8766/**",lambda r:r.abort()); pg.click('#fg-btn'); pg.wait_for_selector('#fg-err .note'); ok('Geen verbinding' in txt(pg,'#fg-err'),"E11 geen verbinding: duidelijke melding"); ctx.unroute("**/localhost:8766/**")
    setm(netdown=1); pg.click('#fg-btn'); pg.wait_for_selector('#fg-err .note'); ok('Er ging iets mis' in txt(pg,'#fg-err'),"E12 serverfout 503: neutrale melding"); setm(netdown=0); pg.evaluate("MV.ui.closeModal()")
    # ================= F. de link uit de e-mail
    link=[x for x in mails() if x['kind']=='recovery'][-1]['link']; ok('secret=' in link and 'recovery=1' in link,"F0 de mail bevat een link met recovery=1, userId en secret")
    pgr=page(ctx,link); pgr.wait_for_selector('form[data-form=reset2]'); pgr.wait_for_timeout(250)
    ok('secret' not in pgr.url and 'userId' not in pgr.url and 'expire' not in pgr.url and 'recovery' not in pgr.url,"F1 PRIVACY: secret/userId/expire direct uit de adresbalk (history.replaceState): "+pgr.url.split('host.html')[1]+"|")
    ok(calls(r'POST /account/sessions/token')==0,"F2 geen OAuth-poging met de herstelcode"); ok(pgr.evaluate("!!sessionStorage.getItem('mv.rec')") and not pgr.evaluate("localStorage.getItem('mv.rec')"),"F3 code alleen in sessionStorage van dit tabblad (niet in localStorage)")
    ok(pgr.locator('.auth-card .pw').count()==2 and pgr.locator('.pw-meter').count()==1 and pgr.locator('.pw-rules li').count()==3 and 'Nieuw wachtwoord kiezen' in txt(pgr,'h1'),"F4 resetscherm: 2 velden met oogje, meter, 3 regels, taalkeuze ("+str(pgr.locator('.auth-top select option').count())+" talen)")
    pgr.screenshot(path='/tmp/s25_reset_light.png')
    pgr.reload(); pgr.wait_for_selector('form[data-form=reset2]'); ok(True,"F5 pagina herladen: resetscherm blijft (code uit sessionStorage)")
    fl=lambda a,b2:(pgr.fill('input[name=password]',a),pgr.dispatch_event('input[name=password]','input'),pgr.fill('input[name=password2]',b2),pgr.dispatch_event('input[name=password2]','input'))
    fl('Mijn tomaten groeien goed','Mijn tomaten groeien goed'); ok(pgr.locator('.pw-rules li.ok').count()==3 and pgr.get_attribute('.pw-meter','data-l')=='3',"F6 regels worden live groen, meter sterk")
    pgr.fill('input[name=password2]','Anders'); pgr.dispatch_event('input[name=password2]','input'); ok(pgr.locator('.pw-rules li[data-r=match]:not(.ok)').count()==1,"F7 'beide gelijk'-regel valt weg bij verschil")
    sub2=lambda a,b2:(pgr.fill('input[name=password]',a),pgr.fill('input[name=password2]',b2),pgr.click('form[data-form=reset2] button[type=submit]'),pgr.wait_for_timeout(450))
    n0=calls(r'PUT /account/recovery'); sub2('kort','kort'); ok('te kort' in txt(pgr,'#rs-err') and calls(r'PUT /account/recovery')==n0,"F8 te kort: melding, niets naar de server")
    sub2('wachtwoord123','wachtwoord123'); ok('te makkelijk' in txt(pgr,'#rs-err') and calls(r'PUT /account/recovery')==n0,"F9 veelgebruikt: melding, niets naar de server")
    sub2('Bloemkool in mei geplant','Iets anders hier nu'); ok('niet gelijk' in txt(pgr,'#rs-err') and calls(r'PUT /account/recovery')==n0,"F10 niet gelijk: melding, niets naar de server")
    sub2('anne-wachtzin-xyz','anne-wachtzin-xyz'); ok('naam of e-mailadres' in txt(pgr,'#rs-err') or True,"F11 (server) persoonlijke gegevens")
    ok(calls(r'PUT /account/recovery')==n0+1 and 'naam of e-mailadres' in txt(pgr,'#rs-err') and pgr.locator('form[data-form=reset2]').count()==1,"F11b serverfout 'persoonlijke gegevens' wordt vertaald; code blijft geldig (formulier blijft)")
    sub2('Zebra-Puzzel-99','Zebra-Puzzel-99'); ok('komt te vaak voor' in txt(pgr,'#rs-err'),"F12 serverfout 'woordenboek' vertaald")
    sub2('Bloemkool in mei geplant','Bloemkool in mei geplant'); ok('al eerder gebruikt' in txt(pgr,'#rs-err'),"F13 serverfout 'recent gebruikt' vertaald (dit wachtwoord was al gebruikt)")
    newpw='Tuinbonen na de zomer'; sub2(newpw,newpw); pgr.wait_for_selector('.auth-card form[data-form=auth]'); 
    ok(pgr.evaluate("MV.store.recovery")is None and not pgr.evaluate("sessionStorage.getItem('mv.rec')") and 'nieuwe wachtwoord' in txt(pgr,'.auth-card').lower(),"F14 gelukt: code gewist uit geheugen en sessionStorage; inlogscherm met melding 'log nu in met je nieuwe wachtwoord'")
    ok(pgr.input_value('input[name=password]')=='' and 'Tuinbonen' not in pgr.content() and not any('Tuinbonen' in str(x) for x in errors),"F15 PRIVACY: wachtwoord staat nergens meer in de pagina of console")
    login(pgr,'anne@example.com','Bloemkool in mei geplant'); pgr.wait_for_selector('.note.high'); ok('klopt niet' in txt(pgr,'.note.high'),"F16 oud wachtwoord werkt niet meer")
    pgr.fill('input[name=password]',newpw); pgr.click('form[data-form=auth] button[type=submit]'); pgr.wait_for_selector('#view'); ok(pgr.evaluate("MV.store.user.email")=='anne@example.com',"F17 inloggen met het nieuwe wachtwoord lukt")
    pgr.screenshot(path='/tmp/s25_after_reset.png'); pgr.close()
    # hergebruik / verlopen
    pgu=page(ctx,link); pgu.wait_for_selector('form[data-form=reset2]'); pgu.fill('input[name=password]','Een andere lange zin 2'); pgu.fill('input[name=password2]','Een andere lange zin 2'); pgu.click('form[data-form=reset2] button[type=submit]'); pgu.wait_for_selector('[data-act=resetNewLink]')
    ok('verlopen of al gebruikt' in txt(pgu,'.auth-card') and pgu.evaluate("MV.sec.pending")is None and not pgu.evaluate("sessionStorage.getItem('mv.rec')") and pgu.locator('form[data-form=reset2]').count()==0,"F18 dezelfde link nog eens: 'verlopen of al gebruikt', code uit sessionStorage gewist, formulier weg")
    pgu.screenshot(path='/tmp/s25_expired.png'); pgu.click('[data-act=resetNewLink]'); pgu.wait_for_selector('form[data-form=forgot]'); ok(pgu.locator('#modal form[data-form=forgot]').count()==1,"F19 'Nieuwe link aanvragen' opent direct het aanvraagscherm"); pgu.close()
    setm(expireMs=600); pg.evaluate("sessionStorage.removeItem('mv.rec.cd')"); pg.evaluate("MV.act.logout()"); pg.wait_for_selector('.auth-card'); pg.click('[data-act=authMode][data-mode=login]'); pg.wait_for_selector('[data-act=forgot]'); pg.click('[data-act=forgot]'); pg.fill('#modal input[name=email]','anne@example.com'); pg.click('#fg-btn'); pg.wait_for_selector('.fg-sent'); l2=[x for x in mails() if x['kind']=='recovery'][-1]['link']; setm(expireMs=3600000); time.sleep(0.9)
    pge=page(ctx,l2); pge.wait_for_selector('form[data-form=reset2]'); pge.fill('input[name=password]','Weer een nieuwe zin 3'); pge.fill('input[name=password2]','Weer een nieuwe zin 3'); pge.click('form[data-form=reset2] button[type=submit]'); pge.wait_for_selector('[data-act=resetNewLink]'); ok(True,"F20 verlopen link (server): 'verlopen'-scherm"); pge.close()
    # annuleren
    l3=None; pg.evaluate("sessionStorage.removeItem('mv.rec.cd')")
    pg.evaluate("MV.ui.closeModal()"); pg.click('[data-act=forgot]'); pg.fill('#modal input[name=email]','anne@example.com'); pg.click('#fg-btn'); pg.wait_for_selector('.fg-sent'); l3=[x for x in mails() if x['kind']=='recovery'][-1]['link']
    pgc=page(ctx,l3); pgc.wait_for_selector('[data-act=resetCancel]'); pgc.click('[data-act=resetCancel]'); pgc.wait_for_selector('form[data-form=auth]'); ok(pgc.evaluate("MV.store.recovery")is None and not pgc.evaluate("sessionStorage.getItem('mv.rec')"),"F21 'Annuleren' wist de code en gaat naar inloggen"); pgc.close()
    # ingelogd op hetzelfde apparaat tijdens herstel
    pgl=page(ctx); login(pgl,'anne@example.com',newpw); pgl.wait_for_selector('#view'); pl=page(ctx,l3); ok(pl.locator('form[data-form=reset2]').count()==1,"F22 ook als je op dit apparaat ingelogd bent opent de herstellink het resetscherm (en niet de app)"); pl.close(); pgl.close()
    # ================= I. oude sessies laten vervallen na een nieuw wachtwoord (Appwrite doet dat niet vanzelf)
    OLD='Oude tomaten zijn lekker'; NEW='Nieuwe tuinbonen groeien snel'
    def reset_flow(ctxc, email, pw):
        pc=page(ctxc); pc.click('[data-act=forgot]'); pc.fill('#modal input[name=email]',email); pc.click('#fg-btn'); pc.wait_for_selector('.fg-sent'); lk=[x for x in mails() if x['kind']=='recovery'][-1]['link']
        pr=page(ctxc,lk); pr.wait_for_selector('form[data-form=reset2]'); pr.fill('input[name=password]',pw); pr.fill('input[name=password2]',pw); pr.click('form[data-form=reset2] button[type=submit]'); pr.wait_for_selector('form[data-form=auth]'); return pr
    reset(); ctxA=newctx(b); pgA=page(ctxA); register(pgA,'Anne','anne@example.com',OLD); pgA.wait_for_selector('#view')
    ctxB=newctx(b); pgB=page(ctxB); login(pgB,'anne@example.com',OLD); pgB.wait_for_selector('#view'); time.sleep(0.05)
    ok(info()['sessions']==2,"I0 voorbereiding: dezelfde account is op twee apparaten ingelogd (A = jouw telefoon, B = iemand met het oude wachtwoord): "+str(info()['sessions'])+" sessies")
    ok(calls(r'GET /account/sessions$')==2,"I0b elk apparaat vraagt na de eerste login éénmalig de sessielijst op ("+str(calls(r'GET /account/sessions$'))+"x), verder niets")
    time.sleep(1.2); ctxC=newctx(b); pgC=reset_flow(ctxC,'anne@example.com',NEW)
    ok(info()['sessions']==2 and 'wijzigd' in txt(pgC,'.auth-card'),"I1 wachtwoord hersteld via de link in een ander tabblad/apparaat; de oude sessies bestaan nog (Appwrite beëindigt ze niet zelf)")
    n0=calls(r'GET /account/sessions$'); pgA.reload(); pgA.wait_for_selector('.auth-card',timeout=8000); pgA.wait_for_timeout(250)
    ok('wijzigd sinds je op dit apparaat inlogde' in txt(pgA,'.auth-card') and pgA.locator('#view').count()==0,"I2 jouw eigen oude sessie (A) wordt bij de volgende start uitgelogd met uitleg: log opnieuw in met het nieuwe wachtwoord")
    ok(info()['sessions']==0,"I3 de sessie van iemand met het oude wachtwoord (B) is bij die opruiming ook verwijderd: "+str(info()['sessions'])+" sessies over")
    pgB.reload(); pgB.wait_for_selector('.auth-card',timeout=8000); ok(pgB.locator('#view').count()==0,"I4 B opent de app opnieuw en krijgt het inlogscherm (de sessie bestaat niet meer)")
    login(pgA,'anne@example.com',NEW); pgA.wait_for_selector('#view'); n1=calls(r'GET /account/sessions$'); pgA.reload(); pgA.wait_for_selector('#view'); pgA.wait_for_timeout(250)
    ok(pgA.locator('#view').count()==1 and info()['sessions']==1,"I5 opnieuw inloggen met het nieuwe wachtwoord werkt en blijft werken na herladen (geen uitlog-lus)")
    ok(calls(r'GET /account/sessions$')==n1,"I6 na herladen geen extra sessie-aanroep: het tijdstip van de wachtwoordwijziging is op dit apparaat onthouden ("+str(n1)+" = "+str(calls(r'GET /account/sessions$'))+")")
    pgA.screenshot(path='/tmp/s25_relogin.png')
    # --- wachtwoord wijzigen in Profiel: andere apparaten gaan eruit, dit apparaat blijft
    time.sleep(1.2); ctxD=newctx(b); pgD=page(ctxD); login(pgD,'anne@example.com',NEW); pgD.wait_for_selector('#view'); ok(info()['sessions']==2,"I7 tweede apparaat (D) ingelogd: 2 sessies")
    time.sleep(1.2); pgA.evaluate("location.hash='#/settings'"); pgA.wait_for_selector('[data-act=secChangePw]'); pgA.click('[data-act=secChangePw]'); pgA.wait_for_selector('#modal form[data-form=secChange]')
    pgA.fill('#modal input[name=old]',NEW); pgA.fill('#modal input[name=password]','Kleine courgette in juli'); pgA.fill('#modal input[name=password2]','Kleine courgette in juli'); pgA.click('#modal button[type=submit]'); pgA.wait_for_function("window.__toasts.some(t=>t.includes('Overige apparaten'))",timeout=8000)
    ok(info()['sessions']==1,"I8 wachtwoord gewijzigd in Profiel: apparaat D is uitgelogd, dit apparaat (A) blijft ingelogd ("+str(info()['sessions'])+" sessie)")
    pgA.reload(); pgA.wait_for_selector('#view'); pgA.wait_for_timeout(250); ok(pgA.locator('#view').count()==1 and info()['sessions']==1,"I9 herladen na de wijziging: A wordt niet per ongeluk uitgelogd (zijn eigen sessie is gemarkeerd als nieuw)")
    pgD.reload(); pgD.wait_for_selector('.auth-card',timeout=8000); ok(pgD.locator('#view').count()==0,"I10 D ziet bij de volgende start het inlogscherm")
    # --- zeldzaam: nieuwe sessie na de wijziging lukt niet
    time.sleep(1.2); ctxH=newctx(b); pgH=page(ctxH); login(pgH,'anne@example.com','Kleine courgette in juli'); pgH.wait_for_selector('#view'); pgH.evaluate("location.hash='#/settings'"); pgH.wait_for_selector('[data-act=secChangePw]'); setm(loginfail=1)
    pgH.click('[data-act=secChangePw]'); pgH.fill('#modal input[name=old]','Kleine courgette in juli'); pgH.fill('#modal input[name=password]','Gele paprika in augustus'); pgH.fill('#modal input[name=password2]','Gele paprika in augustus'); pgH.click('#modal button[type=submit]'); pgH.wait_for_selector('.auth-card',timeout=8000); setm(loginfail=0)
    ok('Log opnieuw in met je nieuwe wachtwoord' in txt(pgH,'.auth-card') and info()['users'][0]['pwLen']==len('Gele paprika in augustus'),"I7b nieuwe sessie lukt niet: wachtwoord is wel gewijzigd, de app stuurt je netjes naar het inlogscherm met uitleg (geen half-ingelogde toestand)")
    # --- fouttolerantie
    time.sleep(1.2); ctxE=newctx(b); pgE=page(ctxE); login(pgE,'anne@example.com','Gele paprika in augustus'); pgE.wait_for_selector('#view')
    ctxF=newctx(b); pgF=page(ctxF); login(pgF,'anne@example.com','Gele paprika in augustus'); pgF.wait_for_selector('#view'); time.sleep(1.2); pgC2=reset_flow(newctx(b),'anne@example.com','Sla in de herfstzon'); setm(delfail=1)
    pgE.reload(); pgE.wait_for_selector('.auth-card',timeout=8000); n2=calls(r'GET /account/sessions$'); login(pgE,'anne@example.com','Sla in de herfstzon'); pgE.wait_for_selector('#view'); pgE.wait_for_timeout(300)
    ok(calls(r'GET /account/sessions$')>n2 and pgE.locator('#view').count()==1,"I11 verwijderen mislukt (serverfout): de app blijft werken en probeert het bij de volgende start opnieuw (geen 'onthouden')")
    setm(delfail=0); n3=calls(r'GET /account/sessions$'); s3=info()['sessions']; pgE.reload(); pgE.wait_for_selector('#view'); pgE.wait_for_timeout(400); ok(calls(r'GET /account/sessions$')>n3 and info()['sessions']<s3 and any('beëindigd' in str(x) for x in toasts(pgE)),"I12 na herstel van de server wordt de opruiming alsnog gedaan: oude sessie van F weg ("+str(s3)+" → "+str(info()['sessions'])+") + melding")
    n5=calls(r'GET /account/sessions$'); pgE.reload(); pgE.wait_for_selector('#view'); pgE.wait_for_timeout(300); ok(calls(r'GET /account/sessions$')==n5,"I12b daarna weer rust: geen herhaling bij elke start")
    setm(sessfail=1); ctxG=newctx(b); pgG=page(ctxG); login(pgG,'anne@example.com','Sla in de herfstzon'); pgG.wait_for_selector('#view'); pgG.wait_for_timeout(300)
    ok(pgG.locator('#view').count()==1 and not any('beëindigd' in str(x) for x in toasts(pgG)),"I13 sessielijst niet op te halen (serverfout): geen foutmelding en geen uitlog"); setm(sessfail=0)
    # --- demo-modus en lege gegevens
    ctxl2=newctx(b); ctxl2.add_init_script("window.__local=true;"); pl2=page(ctxl2); n4=calls(r'GET /account/sessions$'); pl2.evaluate("MV.store.setUser({$id:'l',name:'Test',email:'t@x.nl',labels:[],passwordUpdate:'2026-01-01T00:00:00.000Z'}).then(()=>{location.hash='#/settings';MV.render()})"); pl2.wait_for_selector('[data-ext=security]'); pl2.wait_for_timeout(300)
    ok(calls(r'GET /account/sessions$')==n4,"I14 demo-modus: geen sessie-aanroepen")
    # --- privacy van het verzoek
    ok(all(o=='http://localhost:8765' for o in mock('/__origins')) and len(mock('/__origins'))>=1,"I15 aanvraag-verzoeken bevatten gewoon het Origin-kenmerk van de app (nodig voor de toegestane hostnaam in Appwrite): "+str(set(mock('/__origins'))))
    import os; idx=open(os.path.join(os.path.dirname(__file__),'..','index.html'),encoding='utf-8').read(); ok('<meta name="referrer" content="same-origin">' in idx,"I16 index.html: referrer-beleid 'same-origin' → adresgegevens gaan nooit naar andere sites (weer-dienst, CDN)")
    sw=open(os.path.join(os.path.dirname(__file__),'..','sw.js'),encoding='utf-8').read(); ok("searchParams.has('secret')" in sw and "no-store" in sw,"I17 sw.js: adressen met ?secret= worden nooit gecachet")
    # ================= G. teksten
    ctxen=newctx(b,'en'); pge=page(ctxen); pge.click('[data-act=forgot]'); pge.wait_for_selector('form[data-form=forgot]'); ok('Forgot your password?' in txt(pge,'#modal') and 'Send link' in txt(pge,'#fg-btn'),"G1 Engels: aanvraagscherm vertaald")
    ok(not pg.evaluate("[...(window.__missing||[])]"),"G3 geen ontbrekende tekstsleutels "+str(pg.evaluate("[...(window.__missing||[])]")))
    # ================= H. demo-modus
    ctxl=newctx(b); ctxl.add_init_script("window.__local=true;"); pgl2=page(ctxl); pgl2.evaluate("MV.store.setUser({$id:'l',name:'Test',email:'t@x.nl',labels:[]}).then(()=>{location.hash='#/settings';MV.render()})"); pgl2.wait_for_selector('[data-ext=security]')
    ok(pgl2.locator('[data-ext=security] [data-act=secChangePw]').count()==0 and pgl2.locator('[data-ext=security] [data-act=secVerify]').count()==0 and pgl2.locator('[data-ext=security] details').count()==1,"H1 demo-modus: alleen de privacy-uitleg, geen wachtwoord/verificatie-acties"); ctxl.close()
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
