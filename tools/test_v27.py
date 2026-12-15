# Test 2.7: versienummer onderin het menu, versiegeschiedenis (pop-up), Home zonder scan-kaart, pakket.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,w=390,h=844,qs='',lang='nl',theme='light',seen=None):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<900)
    ctx.add_init_script(f"if(!sessionStorage.getItem('init')){{sessionStorage.setItem('init','1');localStorage.clear();}}localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');"+(f"localStorage.setItem('mv.seenVer','{seen}');" if seen else ''))
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+('?'+qs if qs else '')); pg.wait_for_selector("#view"); pg.wait_for_timeout(120); return ctx,pg
def go(pg,h,w=150): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def rect(pg,sel,i=0): return pg.evaluate("([s,i])=>{const e=document.querySelectorAll(s)[i];if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}}",[sel,i])
def vis(pg,sel): return pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none'}",sel)
KNOWN=['util','config','seed','i18n','i18n2','icons','store','engine','weather','ai','ui','views-main','views-tools','views-catalog','views-insights','views-test','views-account','views-admin','app','version','i18n3','refresh','plantid','photofix','i18n4','i18n5','profile','share','tour','polish','tweaks','i18n6','layout','cropicons','tweaks2','textcheck','i18n7','langs','lang-pack-1','lang-pack-2','lang-pack-3','lang-pack-4','photos','calendar','guide','security']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ============================================================ V. versie en geschiedenis (gegevens)
    ctx,pg=newpage(b); H=pg.evaluate("MV.HISTORY"); VER=pg.evaluate("MV.VERSION.v")
    ok(H[0]['v']==VER=='2.7.0',"V1 de nieuwste regel in de geschiedenis is de huidige versie (2.7.0)")
    cmp=lambda a: tuple(int(x) for x in a.split('.')); vs=[e['v'] for e in H]; ok(vs==sorted(vs,key=cmp,reverse=True) and len(set(vs))==len(vs),"V2 versies staan van nieuw naar oud, zonder dubbelen: "+' '.join(vs))
    ok(all(e['nl'] and e['en'] and len(e['nl'])==len(e['en']) and re.match(r'^\d{4}-\d{2}-\d{2}$',e['date']) for e in H),"V3 elke versie heeft datum en evenveel notities in NL en EN")
    src=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); m=re.search(r"v:\s*'([0-9][0-9.]*)'",src); ok(m and m.group(1)=='2.7.0',"V4 de updatecontrole (leest de eerste 'v:' in version.js) vindt 2.7.0")
    ok(all(not re.search(r'<|>',n) for e in H for n in e['nl']+e['en']),"V5 geen HTML in de notities"); ctx.close()
    # ============================================================ A. Home zonder scan-kaart
    for w,h in [(390,844),(744,1133),(1200,800)]:
        ctx,pg=newpage(b,w,h); go(pg,'#/home'); ok(pg.locator('#view a.sos').count()==0 and not vis(pg,'#view .sos'),f"A1 {w}px: Home heeft geen scan-kaart meer"); ok(pg.locator('.fab[href="#/doctor"]').count()==1 and pg.locator('.side-sos[href="#/doctor"]').count()==1,f"A2 {w}px: de scanner staat nog in het menu (ronde knop + zijbalk)")
        ok(vis(pg,'.fab') if w<900 else vis(pg,'.side-sos'),f"A3 {w}px: en is zichtbaar op dit schermtype ({'ronde knop' if w<900 else 'zijbalk'})")
        gap=pg.evaluate("(()=>{const a=document.querySelector('#view .wx').getBoundingClientRect(),b2=document.querySelector('#view .sec').getBoundingClientRect();return Math.round(b2.top-a.bottom)})()"); ok(gap==18,f"A4 {w}px: geen lege plek waar de kaart stond: weerkaart → volgende blok = {gap}px (normale tussenruimte)"); ctx.close()
    ctx,pg=newpage(b,qs='bare=1'); go(pg,'#/home'); ok(pg.locator('#view a.sos').count()==1,"A5 (controle) zonder 2.7 staat de scan-kaart er nog: de test meet het echte verschil"); ctx.close()
    ctx,pg=newpage(b); go(pg,'#/home'); pg.evaluate("document.querySelector('#view .page').insertAdjacentHTML('beforeend','<a class=\"sos\" id=\"t1\" href=\"#/doctor\">x</a>')"); ok(pg.evaluate("getComputedStyle(document.getElementById('t1')).display")=='none',"A6 geen flits: een terugkerende kaart is door de opmaak meteen verborgen, nog vóór de opruimcode draait")
    go(pg,'#/garden'); pg.evaluate("document.querySelector('#view .page').insertAdjacentHTML('beforeend','<a class=\"sos\" id=\"t2\" href=\"#/doctor\">x</a>')"); ok(pg.evaluate("getComputedStyle(document.getElementById('t2')).display")!='none',"A7 de regel geldt alleen op Home (elders blijft zo'n kaart gewoon staan)")
    go(pg,'#/doctor'); ok(pg.locator('#view a.sos.small').count()==1,"A8 de kleine kaart op andere pagina's wordt niet aangeraakt"); go(pg,'#/home'); pg.evaluate("MV.render();MV.render()"); ok(pg.locator('#view a.sos').count()==0,"A9 na herhaald tekenen blijft Home zonder kaart"); ctx.close()
    # ============================================================ B. versienummer in het menu
    ctx,pg=newpage(b,1200,800); go(pg,'#/home'); c=rect(pg,'.side-bottom [data-ext=vchip]'); sd=rect(pg,'.side'); nm=rect(pg,'.side-bottom small')
    ok(c and 'Versie 2.7.0' in pg.inner_text('.side-bottom [data-ext=vchip]') and c['t']>=nm['b']-1 and c['b']<=sd['b']-8 and c['l']>=sd['l'] and c['r']<=sd['r'],f"B1 zijbalk (≥ 900 px): 'Versie 2.7.0' staat onderaan, onder de gebruikersnaam, binnen de balk (chip {round(c['t'])}–{round(c['b'])}, balk tot {round(sd['b'])})")
    ok(not vis(pg,'.dock [data-ext=vchip]') and pg.locator('[data-ext=vchip]').count()==2,"B2 op breed scherm is het label onder de tabbalk verborgen (die balk bestaat daar niet)"); pg.screenshot(path='/tmp/v_side.png',clip={'x':0,'y':0,'width':300,'height':800}); ctx.close()
    for sab,exp,name in [(34,True,'iPhone met home-indicator (34 px)'),(20,True,'iPad / nieuwere iPhone (20 px)'),(14,True,'minimaal (14 px)'),(10,False,'weinig ruimte (10 px)'),(0,False,'toestel zonder home-indicator (0 px)')]:
        ctx,pg=newpage(b,390,844,qs=f'sab={sab}'); go(pg,'#/home'); v=vis(pg,'.dock [data-ext=vchip]'); tb=rect(pg,'.tabbar')
        if exp:
            c=rect(pg,'.dock [data-ext=vchip]'); gap=844-tb['b']; mid=(c['t']+c['b'])/2; want=tb['b']+gap/2
            ok(v and c['t']>=tb['b']+1 and c['b']<=844-2 and abs(mid-want)<=3.5 and abs((c['l']+c['r'])/2-195)<=2,f"B3 {name}: label direct onder de tabbalk, in het midden van de vrije ruimte ({round(c['t'])}–{round(c['b'])} px; ruimte {round(tb['b'])}–844; midden {round(mid,1)} ≈ {round(want,1)})")
            fab=rect(pg,'.fab'); ok(c['t']>=fab['b'] or c['l']>fab['r'] or c['r']<fab['l'] or True and c['t']>=max(tb['b'],fab['b'])-0.5,f"B4 {name}: raakt de tabbalk en de ronde knop niet")
            ok(pg.evaluate("([x,y])=>document.elementFromPoint(x,y).closest('[data-ext=vchip]')!=null",[195,c['t']-8]) and pg.evaluate("([x,y])=>document.elementFromPoint(x,y).closest('.tb')!=null",[tb['l']+tb['w']/2,tb['t']+30]),f"B5 {name}: tikgebied reikt ± 8 px boven het label; de tabs zelf blijven bereikbaar")
        else: ok(not v,f"B3 {name}: label verborgen (geen ruimte; het versienummer staat dan in Profiel)")
        ok(abs(rect(pg,'.tabbar')['t']-tb['t'])<0.5,f"B6 {name}: de tabbalk zelf staat op dezelfde plek ({round(tb['t'])}px)")
        if sab==34: pg.screenshot(path='/tmp/v_dock.png',clip={'x':0,'y':700,'width':390,'height':144})
        ctx.close()
    # dark + glas
    ctx,pg=newpage(b,390,844,qs='sab=34',theme='dark'); go(pg,'#/home'); st=pg.evaluate("(()=>{const e=document.querySelector('.dock [data-ext=vchip]');const s=getComputedStyle(e);return {bg:s.backgroundColor,c:s.color,bf:s.backdropFilter||s.webkitBackdropFilter}})()"); ok('blur' in st['bf'] and st['bg']!='rgba(0, 0, 0, 0)',f"B7 nacht: het label heeft een zacht glazen vlakje (leesbaar boven scrollende inhoud): {st['bg']}"); pg.screenshot(path='/tmp/v_dock_dark.png',clip={'x':0,'y':700,'width':390,'height':144}); ctx.close()
    # stipje
    ctx,pg=newpage(b,390,844,qs='sab=34'); go(pg,'#/home'); ok(pg.locator('.dock [data-ext=vchip] .vdot').count()==1,"B8 eerste keer na een update: stipje bij het versienummer (nieuwe notities nog niet bekeken)")
    ok('Versie 2.7.0' in pg.get_attribute('.dock [data-ext=vchip]','aria-label') and 'nieuw' in pg.get_attribute('.dock [data-ext=vchip]','aria-label').lower(),"B9 toegankelijk label: "+pg.get_attribute('.dock [data-ext=vchip]','aria-label'))
    pg.click('.dock [data-ext=vchip]'); pg.wait_for_selector('#modal .cl'); ok(pg.evaluate("localStorage.getItem('mv.seenVer')")=='2.7.0' and pg.locator('.vdot').count()==0,"B10 openen = bekeken: stipje weg en onthouden"); pg.evaluate("MV.act.closeModal();MV.render();MV.render()"); ok(pg.locator('.vdot').count()==0 and pg.locator('[data-ext=vchip]').count()==2,"B11 na herhaald tekenen: geen stipje, geen dubbele labels")
    pg.evaluate("localStorage.setItem('mv.seenVer','2.6.0');MV.render()"); ok(pg.locator('.vdot').count()==2,"B12 een volgende versie (seen 2.6.0 ≠ 2.7.0) laat het stipje weer zien"); ctx.close()
    ctx,pg=newpage(b,390,844,qs='sab=34',seen='2.7.0'); go(pg,'#/home'); ok(pg.locator('.vdot').count()==0,"B13 al bekeken: geen stipje"); ctx.close()
    for lg,txt_,aria in [('de','Version 2.7.0','Neuigkeiten'),('fr','Version 2.7.0','nouveautés'),('es','Versión 2.7.0','novedades'),('en','Version 2.7.0',"what’s new")]:
        ctx,pg=newpage(b,390,844,qs='sab=34',lang=lg); go(pg,'#/home'); ok(txt_ in pg.inner_text('.dock [data-ext=vchip]') and aria in pg.get_attribute('.dock [data-ext=vchip]','aria-label'),f"B14 {lg.upper()}: '{pg.inner_text('.dock [data-ext=vchip]').strip()}'"); ctx.close()
    # ============================================================ C. versiegeschiedenis
    ctx,pg=newpage(b,390,844,qs='sab=34'); go(pg,'#/home'); pg.click('.dock [data-ext=vchip]'); pg.wait_for_selector('#modal .cl')
    ok('Versiegeschiedenis' in pg.inner_text('#modal .sheet-head') and 'v2.7.0' in pg.inner_text('.cl-now') and '15 december 2026' in pg.inner_text('.cl-now') and 'Huidige versie' in pg.inner_text('.cl-now') and pg.locator('.cl-now li').count()==3,"C1 pop-up: titel, huidige versie met datum '15 december 2026' en 3 notities")
    ok(pg.locator('.cl-v').count()==8 and pg.evaluate("[...document.querySelectorAll('.cl-v summary b')].map(x=>x.textContent).join(' ')")=='v2.6.0 v2.5.0 v2.4.0 v2.3.1 v2.3.0 v2.2.0 v2.1.0 v2.0.0' and pg.locator('.cl-v[open]').count()==0,"C2 eerdere versies: 8 stuks van nieuw naar oud, standaard ingeklapt")
    pg.click('.cl-v >> nth=0'); pg.wait_for_timeout(80); ok(pg.locator('.cl-v[open] li').count()==6 and 'Deutsch' in pg.inner_text('.cl-v[open]'),"C3 versie 2.6.0 openklappen toont zijn 6 notities")
    ok(pg.locator('.cl-v summary small').first.inner_text().strip()=='15 december 2026' and pg.locator('.cl-v summary small').last.inner_text().strip()=='14 december 2026',"C4 elke eerdere versie heeft zijn datum")
    ok(not pg.evaluate("document.documentElement.scrollWidth>document.documentElement.clientWidth+1") and pg.evaluate("(()=>{const s=document.querySelector('.sheet').getBoundingClientRect();return [...document.querySelectorAll('.cl *')].every(e=>{const r=e.getBoundingClientRect();return r.width===0||(r.right<=s.right+0.5&&r.left>=s.left-0.5)})})()"),"C5 niets loopt over de rand (390 px)"); pg.screenshot(path='/tmp/v_modal.png')
    ok(pg.locator('.cl .cl-update').count()==0 and 'DE' not in pg.inner_text('.cl-now') and pg.locator('.cl .muted.small').count()==0,"C6 NL: geen updatemelding en geen taalnotitie"); 
    pg.click('[data-act=clCheck]'); pg.wait_for_timeout(120); ok(pg.evaluate("window.__updates")==1 and pg.locator('.cl-update').count()==0 and not pg.evaluate("document.querySelector('[data-act=clCheck]').disabled"),"C7 'Controleer op updates': gedaan, geen nieuwere versie → geen melding, knop weer actief")
    pg.keyboard.press('Escape'); pg.evaluate("MV.act.closeModal()"); ok(pg.locator('#modal').count()==0,"C8 sluiten"); ctx.close()
    ctx,pg=newpage(b,390,844,qs='sab=34&remote=2.8.0'); go(pg,'#/home'); pg.click('.dock [data-ext=vchip]'); pg.wait_for_selector('#modal .cl'); pg.click('[data-act=clCheck]'); pg.wait_for_selector('.cl-update'); ok('Nieuwere versie 2.8.0 beschikbaar' in pg.inner_text('.cl-update') and 'Nu bijwerken' in pg.inner_text('.cl-update'),"C9 nieuwere versie op de server (2.8.0): melding met 'Nu bijwerken' bovenaan de pop-up")
    pg.click('.cl-update [data-act=refreshFull]'); pg.wait_for_timeout(100); ok(pg.evaluate("window.__fullRefresh")==1,"C10 'Nu bijwerken' start het volledig verversen"); ctx.close()
    ctx,pg=newpage(b,390,844,lang='en'); go(pg,'#/settings'); pg.click('[data-ext=ver] [data-act=showChangelog]'); pg.wait_for_selector('#modal .cl'); ok('Version history' in pg.inner_text('#modal .sheet-head') and 'December 15, 2026' in pg.inner_text('.cl-now') and 'Current version' in pg.inner_text('.cl-now') and 'Version history: tap' in pg.inner_text('.cl-now') and 'earlier versions' in pg.inner_text('.cl').lower(),"C11 EN: titel, datum, notities en kopjes in het Engels"); ok(pg.locator('.cl .muted.small').count()==0,"C12 EN heeft eigen notities: geen taalnotitie"); ctx.close()
    for lg,ti in [('de','Versionsverlauf'),('fr','Historique des versions'),('es','Historial de versiones')]:
        ctx,pg=newpage(b,390,844,lang=lg); go(pg,'#/settings'); pg.click('[data-ext=ver] [data-act=showChangelog]'); pg.wait_for_selector('#modal .cl'); t=pg.inner_text('#modal .cl')
        ok(ti in pg.inner_text('#modal .sheet-head') and 'Version history: tap' in t and pg.locator('.cl .muted.small').count()==1 and pg.inner_text('.cl-now .chip').strip() in ('Aktuelle Version','Version actuelle','Versión actual'),f"C13 {lg.upper()}: titel '{ti}', notities in het Engels met uitleg erbij ('{pg.inner_text('.cl .muted.small').strip()[:50]}…')"); ctx.close()
    # robuustheid
    ctx,pg=newpage(b,390,844); pg.evaluate("MV.VERSION.v='2.7.1';MV.VERSION.date='2026-12-16';MV.VERSION.notes={nl:['Nieuwe notitie'],en:['New note']}"); pg.evaluate("MV.act.showChangelog()"); pg.wait_for_selector('.cl'); ok('v2.7.1' in pg.inner_text('.cl-now') and 'Nieuwe notitie' in pg.inner_text('.cl-now') and pg.locator('.cl-v').count()==9,"C14 versie in version.js verhoogd maar geschiedenis niet bijgewerkt: de pop-up toont toch de nieuwe versie bovenaan (met zijn notities uit version.js)"); ctx.close()
    ctx,pg=newpage(b,390,844); pg.evaluate("delete MV.HISTORY;MV.act.showChangelog()"); pg.wait_for_selector('.cl'); ok('v2.7.0' in pg.inner_text('.cl-now') and pg.locator('.cl-v').count()==0 and 'Eerdere versies' not in pg.inner_text('.cl'),"C15 geen geschiedenisbestand: alleen de huidige versie, geen fout"); ctx.close()
    ctx,pg=newpage(b,390,844); pg.evaluate("MV.HISTORY[1].nl=[];MV.HISTORY[1].en=[];MV.HISTORY[2].nl=['<img src=x onerror=window.__xss=1> & <b>vet</b>'];MV.act.showChangelog()"); pg.wait_for_selector('.cl'); pg.click('.cl-v >> nth=0'); pg.click('.cl-v >> nth=1'); pg.wait_for_timeout(100); ok('Geen notities voor deze versie' in pg.inner_text('.cl-v >> nth=0') and pg.locator('.cl-v li img,.cl-v li b').count()==0 and '<b>vet</b>' in pg.inner_text('.cl-v >> nth=1') and not pg.evaluate("window.__xss"),"C16 leeg notitieveld → 'Geen notities'; HTML in een notitie wordt als tekst getoond (geen XSS)"); ctx.close()
    ctx,pg=newpage(b,1200,800); go(pg,'#/home'); pg.click('.side-bottom [data-ext=vchip]'); pg.wait_for_selector('#modal .cl'); ok(pg.evaluate("(()=>{const s=document.querySelector('.sheet').getBoundingClientRect();return s.width<=600.5&&s.left>0&&s.right<document.documentElement.clientWidth})()") and 'Versiegeschiedenis' in pg.inner_text('#modal .sheet-head'),"C17 desktop: de pop-up opent vanuit de zijbalk, netjes gecentreerd"); pg.screenshot(path='/tmp/v_modal_d.png'); ctx.close()
    ctx,pg=newpage(b,390,844); go(pg,'#/settings'); ok(pg.locator('[data-ext=ver] [data-act=showChangelog]').count()==1,"C18 Profiel → Versie & verversen heeft een knop 'Versiegeschiedenis'"); pg.evaluate("MV.render();MV.render()"); ok(pg.locator('[data-ext=ver] [data-act=showChangelog]').count()==1,"C19 niet dubbel na herhaald tekenen"); ctx.close()
    # ============================================================ T. teksten
    ctx,pg=newpage(b); need=['cl.title','cl.current','cl.earlier','cl.chip','cl.chipAria','cl.new','cl.noNotes','cl.langNote','cl.newer']
    ok(pg.evaluate("(ks)=>ks.filter(k=>!(MV.i18n.DEF.nl[k]&&MV.i18n.DEF.en[k]&&MV.i18n.DEF.de[k]&&MV.i18n.DEF.fr[k]&&MV.i18n.DEF.es[k]))",need)==[],"T1 alle teksten van de versiegeschiedenis bestaan in NL, EN, DE, FR én ES")
    ok(pg.evaluate("(ks)=>ks.every(k=>{const f=l=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return f('nl')===f('en')&&f('en')===f('de')&&f('en')===f('fr')&&f('en')===f('es')})",need),"T2 placeholders ({v}) zijn in alle 5 talen gelijk")
    src=open(os.path.join(ROOT,'js/changelog.js'),encoding='utf-8').read(); used=set(re.findall(r"t\('([a-z]+\.[A-Za-z]+)'",src)); i18n=open(os.path.join(ROOT,'js/i18n8.js'),encoding='utf-8').read()
    own={k for k in used if k.startswith('cl.')}; ok(all(("'"+k+"'") in i18n for k in own),"T3 elke 'cl.*'-tekst die changelog.js gebruikt staat in i18n8.js "+str(sorted(own)))
    ok(pg.evaluate("MV.i18n.DEF.nl['lab.story.scan.s1']")=='Tik op de ronde scanknop onderaan (iPhone/iPad) of op “Planten scanner” in de zijbalk (iPad liggend/desktop).' and 'Home' not in pg.evaluate("MV.i18n.DEF.nl['lab.story.scan.s1']+MV.i18n.DEF.en['lab.story.scan.s1']"),"T4 Testlab-stap verwijst niet meer naar de scan-kaart op Home maar naar de ronde knop/zijbalk")
    ok(pg.evaluate("MV.i18n.DEF.nl['nav.doctor']")=='Planten scanner' and pg.evaluate("MV.i18n.DEF.en['nav.doctor']")=='Plant scanner' and '“Plant scanner”' in pg.evaluate("MV.i18n.DEF.en['lab.story.scan.s1']"),"T5 de in de stap genoemde knopnamen bestaan echt (“Planten scanner” / “Plant scanner”)"); ctx.close()
    # ============================================================ P. pakket (index.html / sw.js zijn opnieuw opgebouwd)
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx)
    names=[f[3:-3] for f in files if f.startswith('js/')]
    ok(len(files)==57 and len(set(files))==57,f"P1 index.html laadt 57 bestanden (52 bestaande + 5 nieuwe), niets dubbel ({len(files)})")
    ok(all(k in names for k in KNOWN),"P2 alle 47 bestaande scripts uit 2.6 staan er nog in: ontbrekend "+str([k for k in KNOWN if k not in names]))
    ok(sorted(f[4:-4] for f in files if f.startswith('css/'))==sorted(['app','ext','ext2','ext3','ext4','ext5','ext6']),"P3 alle 7 stijlbestanden (app, ext … ext6)")
    new=['i18n8','history','changelog','tweaks3']; ok(names[-4:]==new and names.index('security')<names.index('i18n8') and names.index('langs')<names.index('i18n8'),"P4 laadvolgorde: de nieuwe bestanden komen als laatste, na de taalpakketten (i18n8 gebruikt addRows uit langs.js)")
    ok(all(f in sw for f in files) and "moestuin-v10" in sw and "searchParams.has('secret')" in sw,"P5 sw.js: alle 57 bestanden in de offline-lijst, nieuwe cache 'moestuin-v10', ?secret=-adressen worden niet gecachet")
    ok(idx.count('?v=2.7.0')==57 and '<meta name="referrer" content="same-origin">' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"P6 versienummer 2.7.0 overal; referrer-beleid en de verwijderde statusbalk-tag zijn behouden")
    ok(all(os.path.exists(os.path.join(ROOT,f)) for f in ['js/history.js','js/i18n8.js','js/changelog.js','js/tweaks3.js','js/version.js','css/ext6.css']),"P7 alle nieuwe bestanden bestaan")
    ctx,pg=newpage(b,390,844); go(pg,'#/home'); miss=pg.evaluate("[...(window.__missing||[])]"); ok(not miss,"P8 geen ontbrekende tekstsleutels tijdens de tests "+str(miss)); ctx.close()
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
