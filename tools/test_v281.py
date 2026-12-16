# Test 2.8.1: herstel van de Tekstcontrole. De testomgeving geeft de ORIGINELE meldingen uit het rapport van de gebruiker terug (5 fouten, 25 waarschuwingen).
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host-tf.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,qs='',lang='nl'):
    ctx=b.new_context(locale="nl-NL",viewport={"width":390,"height":844}); ctx.add_init_script(f"localStorage.setItem('mv.lang','{lang}')")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+('?'+qs if qs else '')); pg.wait_for_timeout(250); return ctx,pg
RUN="MV.textcheck.run().then(r=>({s:MV.textcheck.summary(r),r:Object.fromEntries(r.map(x=>[x.id,{level:x.level,items:x.items}]))}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ---------- voor/na
    ctx,pg=newpage(b,'nofix=1'); r=pg.evaluate(RUN); ok(r['s']['err']==5 and r['s']['warn']==4+7+12+1,f"A0 (controle) zonder 2.8.1 geeft de testomgeving de fouten uit het rapport: {r['s']['err']} fouten (3 'knop' + 2 verouderde naam), {r['s']['warn']} waarschuwingen"); ctx.close()
    ctx,pg=newpage(b); r=pg.evaluate(RUN); R=r['r']; s=r['s']
    ok(s['err']==0,"A1 alle 5 fouten zijn weg: 0 fouten")
    ok(R['hygiene']['level']=='ok' and R['hygiene']['items']==[],"A2 'zin eindigt zonder leesteken' bij sh.text.garden/plant (NL en EN) is weg: ze eindigen op #Moestuinvriendje")
    ok(R['labels']['level']=='ok',"A3 “tester” (NL en EN) en “photos” zijn geen knoppen en worden niet meer gemeld")
    ok(R['retired']['level']=='ok',"A4 'Plantendokter' / 'Plant doctor' in plant.doctorLog is hersteld")
    ok(R['crops']['items']==['Courgette – Leeg: geen zaaimaanden'],"A5 de 6 struiken (framboos, braam, rode/zwarte/kruis-/blauwe bes) hebben geen zaaimaanden nodig; een echt gewas zonder zaai- én uitplantmaanden wordt nog wel gemeld")
    ok(len(R['plan']['items'])==12 and all(' · ' in x for x in R['plan']['items']),"A6 de 12 planning-waarschuwingen blijven staan (het zijn echte afwijkingen) maar hebben nu allemaal een duiding")
    ok(s['warn']==1+12+1 and s['err']==0,f"A7 totaal na de fix: {s['err']} fouten, {s['warn']} waarschuwingen (was 5 en 25; hier: 1 gewas zonder maanden + 12 planning + 1 taalmelding)"); ctx.close()
    # ---------- echte fouten blijven gemeld
    ctx,pg=newpage(b); pg.evaluate("window.__realHyg=true;window.__realLab=true"); r=pg.evaluate(RUN)['r']
    ok(r['hygiene']['items']==['NL zin eindigt zonder leesteken: tour.fout'] and r['hygiene']['level']=='warn',"B1 een echte zin zonder leesteken (tour.fout) wordt nog steeds gemeld; alleen de hashtag-teksten niet")
    ok(r['labels']['items']==['Testlab-verhaal: “Start deze plant” komt nergens als knop/label voor'] and r['labels']['level']=='err',"B2 een echte ontbrekende knopnaam (“Start deze plant”, met hoofdletter en spatie) wordt nog steeds gemeld"); ctx.close()
    # ---------- teksten
    ctx,pg=newpage(b); d=pg.evaluate("({nl:MV.i18n.DEF.nl['plant.doctorLog'],en:MV.i18n.DEF.en['plant.doctorLog'],de:MV.i18n.DEF.de['plant.doctorLog'],fr:MV.i18n.DEF.fr['plant.doctorLog'],es:MV.i18n.DEF.es['plant.doctorLog']})")
    ok(d=={'nl':'Planten scanner: {diag}','en':'Plant scanner: {diag}','de':'Pflanzenscanner: {diag}','fr':'Scanner de plantes : {diag}','es':'Escáner de plantas: {diag}'},"C1 plant.doctorLog: oude naam vervangen in alle 5 talen, de rest van de tekst en {diag} blijven staan: "+json.dumps(d,ensure_ascii=False))
    ok(pg.evaluate("[MV.i18n.DEF.de['auth.google'],MV.i18n.DEF.fr['auth.apple'],MV.i18n.DEF.es['auth.google']]")==['Weiter mit Google','Continuer avec Apple','Continuar con Google'],"C2 auth.google/auth.apple bestaan nu in Deutsch, Français en Español")
    ok(pg.evaluate("MV.i18n.DEF.de['auth.title']")=='Anmelden',"C3 bestaande vertalingen blijven ongemoeid")
    pg.evaluate("MV.i18n.DEF.de['auth.google']='Eigen tekst';MV.textfix.repair()"); ok(pg.evaluate("MV.i18n.DEF.de['auth.google']")=='Eigen tekst',"C4 een al aanwezige vertaling wordt nooit overschreven (ook niet bij nogmaals herstellen)")
    pg.evaluate("MV.textfix.repair();MV.textfix.repair()"); ok(pg.evaluate("MV.i18n.DEF.nl['plant.doctorLog']")=='Planten scanner: {diag}',"C5 nogmaals herstellen verandert niets (idempotent)"); ctx.close()
    # ---------- planning: duiding
    ctx,pg=newpage(b); P=pg.evaluate(RUN)['r']['plan']['items']; g=lambda n,m: [x for x in P if x.startswith(n+': '+m)][0]
    ok('geen bron vastgelegd voor dit gewas' in g('Knolvenkel','voorzaaien') and 'geen bron vastgelegd voor dit gewas' in g('Veldsla','buiten') and 'valt binnen' not in g('Veldsla','buiten') and 'erbuiten' not in g('Veldsla','buiten'),"D1 Knolvenkel en Veldsla (geen bron in de bronnen-module): alleen 'geen bron vastgelegd'; er wordt niets verzonnen")
    x=g('Prei – Herfst','voorzaaien in maart'); ok('bronnen: oogst juli–maart' in x and 'valt binnen de bronnen' in x and 'smaller' in x,"D2 Prei – Herfst (maart → juli): planning valt binnen de bronnen (juli–maart); de oogstkalender van het gewas (sep–nov) is smaller")
    x=g('Prei – Herfst','voorzaaien in februari'); ok('valt erbuiten' in x and 'juni' in x,"D3 Prei – Herfst (februari → juni): valt vóór de bronnen (juli–maart) → dagen of zaaimaand controleren")
    x=g('Pompoen – Oranje','voorzaaien'); ok('bronnen: oogst september–oktober (100–160 dagen)' in x and 'De planning (juli) valt erbuiten' in x,"D4 Pompoen – Oranje: bronnen september–oktober en 100–160 dagen; planning juli valt erbuiten")
    x=g('Tomaat – Cherry korte plant','voorzaaien'); ok('bronnen: oogst juli–oktober' in x and 'De planning (mei) valt erbuiten' in x,"D5 Tomaat – Cherry korte plant: bronnen juli–oktober; planning mei valt erbuiten")
    x=g('Boerenkool','voorzaaien'); ok('augustus–maart' in x and 'valt binnen de bronnen' in x,"D6 Boerenkool: augustus (De Bolster Darkibor) valt binnen de bronnen augustus–maart; kalender oktober–februari is smaller")
    x=g('Rode biet','voorzaaien'); ok('juni–november' in x and '45–98 dagen' in x and 'valt erbuiten' in x,"D7 Rode biet: bronnen juni–november, 45–98 dagen; planning mei valt erbuiten")
    x=g('Sla – IJsberg','voorzaaien'); ok('april–oktober' in x and 'valt binnen de bronnen' in x,"D8 Sla – IJsberg: bronnen april–oktober; planning april valt binnen")
    ok(all('→ eerste oogst' in x and 'kalender zegt' in x for x in P),"D9 de oorspronkelijke melding blijft ongewijzigd vooraan staan; de duiding komt erachter"); ctx.close()
    for lg,w in [('en','harvest'),('de','Ernte'),('fr','récolte'),('es','cosecha')]:
        ctx,pg=newpage(b,lang=lg); P=pg.evaluate(RUN)['r']['plan']['items']; x=[y for y in P if y.startswith('Pompoen')][0]; ok(w in x and 'Beheer' not in x and 'undefined' not in x and '{' not in x,f"D10 {lg.upper()}: duiding in de eigen taal, maandnamen volgen de taal: …{x.split(' · ')[1][:70]}…"); ctx.close()
    # ---------- ontbrekende vertalingen
    ctx,pg=newpage(b); M=pg.evaluate("MV.textfix.missingLangs()")
    ok(sorted(M.keys())==['auth.forgotSend','auth.forgotSub','auth.other1','auth.other2','auth.other3'],"E1 'ontbrekende vertalingen': alleen onderdelen die al (deels) vertaald zijn (auth); Beheer (admin.*) is bewust niet vertaald en wordt niet gemeld: "+str(sorted(M.keys())))
    ok(all(M[k]['missing']==['de','fr','es'] and M[k]['en'] and M[k]['nl'] for k in M),"E2 per tekst staan het Nederlands en het Engels erbij (om te vertalen) en in welke talen hij ontbreekt")
    ok(pg.locator('[data-ext=textcheck] [data-act=tcCopyLangs]').count()==1,"E3 de knop 'Kopieer ontbrekende vertalingen' staat in de Tekstcontrole"); pg.evaluate("MV.afterRender();MV.afterRender()"); ok(pg.locator('[data-act=tcCopyLangs]').count()==1,"E4 niet dubbel")
    pg.evaluate("window.__clip='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async(t)=>{window.__clip=t}},configurable:true})"); pg.click('[data-act=tcCopyLangs]'); pg.wait_for_timeout(120); clip=json.loads(pg.evaluate("window.__clip")); ok(len(clip)==5 and 'Send link' in clip['auth.forgotSend']['en'] and any('5 teksten gekopieerd' in x for x in pg.evaluate("window.__toasts")),"E5 klikken kopieert JSON met 5 teksten en meldt '5 teksten gekopieerd (JSON)'")
    pg.evaluate("['auth.forgotSub','auth.forgotSend','auth.other1','auth.other2','auth.other3'].forEach(k=>{MV.i18n.DEF.de[k]=MV.i18n.DEF.fr[k]=MV.i18n.DEF.es[k]='x'})"); pg.click('[data-act=tcCopyLangs]'); pg.wait_for_timeout(100); ok(any('Geen ontbrekende vertalingen' in x for x in pg.evaluate("window.__toasts")),"E6 zijn alle vertalingen aanwezig: 'Geen ontbrekende vertalingen gevonden'"); ctx.close()
    # ---------- robuustheid
    ctx,pg=newpage(b); pg.evaluate("(()=>{const s=document.createElement('script');s.src='/js/textfix.js';document.body.appendChild(s)})()"); pg.wait_for_timeout(250); r=pg.evaluate(RUN); ok(r['s']['err']==0 and len(r['r']['plan']['items'])==12 and r['r']['plan']['items'][0].count(' · ')==1,"F1 het bestand twee keer laden: geen dubbele omhulling (de duiding staat maar één keer achter elke melding)"); ctx.close()
    ctx,pg=newpage(b); pg.evaluate("MV.sources=null"); r=pg.evaluate(RUN)['r']['plan']['items']; ok(len(r)==12 and all('·' not in x or 'geen bron' in x for x in r),"F2 zonder bronnen-module (sources.js): geen fout; alle planning-meldingen blijven, met 'geen bron vastgelegd'"); ctx.close()
    ctx,pg=newpage(b); pg.evaluate("window.__o=MV.textcheck.hygiene; 0"); pg.evaluate("(()=>{const w=MV.textcheck.hygiene; MV.textcheck.__t=async()=>{throw new Error('kapot')}; return 0})()"); ok(pg.evaluate("(async()=>{try{await MV.textcheck.hygiene();return 'ok'}catch(e){return e.message}})()")=='ok' and pg.evaluate("MV.textcheck.hygiene.__fx===true"),"F3 de omhulling markeert zichzelf (__fx) en laat een gewone controle ongemoeid doorlopen"); ctx.close()
    ctx,pg=newpage(b); miss=pg.evaluate("[...(window.__missing||[])]"); ok(not miss,"F4 geen ontbrekende tekstsleutels "+str(miss))
    keys=['tc.plan.in','tc.plan.out','tc.plan.nosrc','tc.plan.days','tc.plan.allYear','tc.copyLangs','tc.copiedLangs','tc.noLangs']; ok(pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",keys)==[] and pg.evaluate("(ks)=>ks.every(k=>{const f=l=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return ['en','de','fr','es'].every(l=>f(l)===f('nl'))})",keys),"F5 alle 8 nieuwe teksten bestaan in NL, EN, DE, FR, ES met gelijke {placeholders}"); ctx.close()
    # ---------- pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    ok(names[-6:]==['i18n9','crops-extra','sources-extra','contrib','i18n10','textfix'] and names.index('textcheck')<names.index('textfix') and len(files)==len(set(files))==65,"G1 index.html: textfix laadt als allerlaatste, na textcheck, sources en contrib; 65 bestanden, geen dubbelen")
    ok(all(f in sw for f in files) and 'moestuin-v13' in sw and "searchParams.has('secret')" in sw,"G2 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v13'")
    ok(idx.count('?v=2.8.1')==65 and 'name="referrer" content="same-origin"' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"G3 versie 2.8.1 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    vt=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); ht=open(os.path.join(ROOT,'js/history.js'),encoding='utf-8').read()
    ok(re.search(r"v:\s*'([0-9.]+)'",vt).group(1)=='2.8.1' and re.findall(r"\{ v: '([0-9.]+)'",ht)==['2.8.1','2.8.0','2.7.1','2.7.0','2.6.0','2.5.0','2.4.0','2.3.1','2.3.0','2.2.0','2.1.0','2.0.0'],"G4 version.js en history.js: 2.8.1 bovenaan, alle 11 eerdere versies aanwezig")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
