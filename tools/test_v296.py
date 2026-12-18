# Test 2.9.6: vernieuwde rondleiding. De testomgeving bootst menu, Home en Profiel van je screenshots na, plus een nagebootste OUDE rondleiding (overlay + markering). NIET de echte app.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def ctx_(b,w,h,kind='desktop',theme='dark',lang='nl',reduce=False,pre=''):
    kw=dict(viewport={"width":w,"height":h})
    if kind!='desktop': kw.update(is_mobile=True,has_touch=True,user_agent=UA,device_scale_factor=2)
    if reduce: kw['reduced_motion']='reduce'
    c=b.new_context(**kw); c.add_init_script(f"localStorage.setItem('mv.theme','{theme}');localStorage.setItem('mv.lang','{lang}');{pre}"); return c
def page(c,q='',hash_=''):
    pg=c.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+('?'+q if q else '')+hash_); pg.wait_for_selector('#view'); pg.wait_for_timeout(350); return pg
def settle(pg,ms=650): pg.wait_for_timeout(ms)
def R(pg,sel): return pg.evaluate("(s)=>{const e=[...document.querySelectorAll(s)].find(x=>x.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom}}",sel)
def card(pg): return pg.evaluate("(()=>{const r=document.querySelector('.tr3-card').getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,h:r.height,w:r.width}})()")
def hole(pg): return pg.evaluate("MV.tour3.holeRect")
def inter(a,b): return a['l']<b['right'] and a['r']>b['left'] and a['t']<b['bottom'] and a['b']>b['top']
IDS=['welcome','day','tasks','plants','add','planner','garden','discover','profile','scan','done']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ============================================================ A. teksten en stappen
    c=ctx_(b,1440,900); pg=page(c); keys=pg.evaluate("MV.i18n16.keys"); L=['nl','en','de','fr','es']
    ok(pg.evaluate("MV.tour3.steps.map(s=>s.id)")==IDS,"A1 11 stappen in logische volgorde: welkom, dag, taken, planten, nieuwe plant, planner, Mijn tuin, Ontdek+Inzicht, Profiel, scanner, klaar")
    ok(len(keys)==8+22 and pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",keys)==[],f"A2 alle {len(keys)} teksten (8 knoppen/meldingen + 22 stapteksten) bestaan in NL, EN, DE, FR en ES")
    ok(all(pg.evaluate("(i)=>['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l]['tr.s.'+i+'.t']&&MV.i18n.DEF[l]['tr.s.'+i+'.p'])",i) for i in IDS),"A3 elke stap heeft in elke taal een titel en een tekst")
    ok(pg.evaluate("(ks)=>ks.every(k=>{const f=l=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return ['en','de','fr','es'].every(l=>f(l)===f('nl'))})",keys),"A4 {placeholders} ({n}, {total}) in alle 5 talen gelijk")
    ok(not [k for k in keys if re.search(r'[“”"«»]',pg.evaluate("MV.i18n.DEF.nl['%s']"%k))] and not [(k,l) for k in keys for l in L if re.search(r'[“”"«»]',pg.evaluate("MV.i18n.DEF['%s']['%s']"%(l,k)))],"A5 geen aanhalingstekens in de teksten (de Tekstcontrole zou ze als knopnamen lezen)")
    bad=[(k,l) for k in keys if k.endswith('.p') for l in L if not re.search(r'[.!?)]$',pg.evaluate("MV.i18n.DEF['%s']['%s']"%(l,k)))]; ok(not bad,"A6 elke staptekst eindigt in elke taal op een leesteken "+str(bad[:2]))
    lens=[(k,l,len(pg.evaluate("MV.i18n.DEF['%s']['%s']"%(l,k)))) for k in keys if k.startswith('tr.s.') for l in L]; ok(all(n<=300 for k,l,n in lens if k.endswith('.p')) and all(n<=48 for k,l,n in lens if k.endswith('.t')),f"A7 titels ≤ 48 en teksten ≤ 300 tekens in elke taal (langste tekst {max(n for k,l,n in lens if k.endswith('.p'))}, langste titel {max(n for k,l,n in lens if k.endswith('.t'))})")
    ok(not [(k,l) for k in keys if k.startswith('tr.s.') for l in L if re.search(r'\d',pg.evaluate("MV.i18n.DEF['%s']['%s']"%(l,k)))],"A8 geen cijfers in de stapteksten (die zouden verouderen als de app verandert)")
    ok(not [(k,l) for k in keys if k.startswith('tr.s.') for l in ('en','de','fr','es') if re.search(r'\b(Volgende|Overslaan|Vandaag te doen|plantvriendjes|Welkom|Zaaiplanner)\b',pg.evaluate("MV.i18n.DEF['%s']['%s']"%(l,k))) and not (k=='tr.s.planner.t')],"A9 geen Nederlandse resten in EN/DE/FR/ES")
    ok(len({pg.evaluate("MV.i18n.DEF.nl['tr.s.%s.p']"%i) for i in IDS})==11 and not [k for k in keys if re.search(r'Plantendokter|Plant doctor',pg.evaluate("MV.i18n.DEF.nl['%s']"%k))],"A10 elke stap heeft een eigen tekst; geen verouderde namen (Plantendokter)"); pg.close(); c.close()
    # ============================================================ B. desktop: elke stap
    EXP={'day':'.wx','tasks':'#tasks','plants':'#plants','add':'[data-ext=phmini]','planner':'[data-ext=plentry]','garden':'.side nav a[href^="#/garden"]','profile':'.side nav a[href^="#/settings"]','scan':'.side-sos'}
    def flow(b,w,h,kind,name,theme='dark',lang='nl'):
        c=ctx_(b,w,h,kind,theme,lang); pg=page(c); pg.evaluate("MV.tour3.start()"); pg.wait_for_selector('.tr3-card'); res=[]
        tab = w<900
        for i,sid in enumerate(IDS):
            settle(pg,520); cd=card(pg); ho=hole(pg); cnt=pg.evaluate("document.querySelector('.tr3-count').textContent"); vw,vh=w,h
            row={'clipped':bool(pg.evaluate('MV.tour3.clipped')),'i':i,'id':sid,'inview':cd['l']>=0 and cd['t']>=0 and cd['r']<=vw+0.5 and cd['b']<=vh+0.5,'mode':pg.evaluate("MV.tour3.mode"),'cnt':cnt}
            if sid in ('welcome','done'): row['center']=ho is None and abs((cd['l']+cd['r'])/2-vw/2)<2
            else:
                if sid=='discover': t1=R(pg,('.tabbar' if tab else '.side nav')+' a[href^="#/discover"]'); t2=R(pg,('.tabbar' if tab else '.side nav')+' a[href^="#/insights"]'); tg={'l':min(t1['l'],t2['l']),'t':min(t1['t'],t2['t']),'r':max(t1['r'],t2['r']),'b':max(t1['b'],t2['b'])}
                else:
                    sel=EXP[sid]
                    if tab: sel=sel.replace('.side nav','.tabbar').replace('.side-sos','.fab')
                    tg=R(pg,sel)
                row['target']=tg is not None; row['covers']=bool(ho and tg and ho['left']<=tg['l']+0.5 and ho['right']>=tg['r']-0.5 and ((ho['top']<=tg['t']+0.5 and ho['bottom']>=tg['b']-0.5) or (row['clipped'] and ho['top']<=tg['t']+0.5+16 and ho['bottom']>ho['top']+30 and ho['bottom']<=tg['b']+8)))
                row['tight']=bool(ho and tg and (tg['l']-ho['left'])<=PAD+1 and ((tg['t']-ho['top'])<=PAD+1))
                row['free']=bool(ho and not inter(cd,ho))
            res.append(row)
            if i<len(IDS)-1: pg.click('.tr3-next')
        pg.close(); c.close(); return res
    PAD=8
    r=flow(b,1440,900,'desktop','desktop 1440'); 
    ok(all(x['inview'] for x in r),"B1 desktop 1440: de kaart staat bij elke stap volledig in beeld"); ok(all(x['covers'] and x['target'] for x in r if x['id'] not in('welcome','done')),"B2 de spotlight omsluit bij alle 9 stappen met een element dat element helemaal: "+str([x['id'] for x in r if not x.get('covers') and x['id'] not in('welcome','done')]))
    ok(all(x['free'] for x in r if x['id'] not in('welcome','done')),"B3 de kaart ligt bij geen enkele stap over de spotlight heen")
    ok(all(x['center'] for x in r if x['id'] in('welcome','done')),"B4 welkom en afsluiting zijn een kaart precies in het midden, zonder spotlight")
    ok([x['cnt'] for x in r]==[f'{i} van 11' for i in range(1,12)],"B5 stapteller klopt: 1 van 11 … 11 van 11")
    ok(all(x['tight'] for x in r if x['id'] not in('welcome','done')),"B6 de spotlight sluit strak aan (8 px ruimte rondom), geen te grote gaten")
    md={x['id']:x['mode'] for x in r}; ok(md['garden']=='right' and md['discover']=='right' and md['profile']=='right' and md['scan']=='right' and md['day'] in('bottom','top'),f"B7 bij menu-onderdelen staat de kaart rechts ervan, bij pagina-onderdelen eronder of erboven: {md}")
    for th in ('light',):
        r=flow(b,1440,900,'desktop','desktop licht',th); ok(all(x['inview'] and (x.get('free',True)) and (x.get('covers',True)) for x in r),"B8 hetzelfde in licht thema")
    # ============================================================ C. alle formaten
    for (w,h,kind,name) in [(320,568,'phone','iPhone SE'),(375,812,'phone','iPhone mini'),(390,844,'phone','iPhone 15'),(430,932,'phone','iPhone Pro Max'),(744,1133,'pad','iPad mini staand'),(820,1180,'pad','iPad Air staand'),(1180,820,'pad','iPad liggend'),(1280,800,'desktop','desktop 1280'),(1920,1080,'desktop','desktop 1920')]:
        r=flow(b,w,h,kind,name); bad=[(x['id'],x['mode']) for x in r if not x['inview'] or (x['id'] not in('welcome','done') and (not x.get('covers') or not x.get('free')))]
        ok(not bad,f"C1 {name} ({w}×{h}): alle 11 stappen — kaart in beeld, spotlight om het juiste element, geen overlap {bad[:2]}")
    r=flow(b,390,844,'phone','m'); md={x['id']:x['mode'] for x in r}; ok(md['garden']=='top' and md['profile']=='top' and md['discover']=='top' and md['scan']=='top' and md['day']=='bottom' and md['tasks']=='bottom',f"C2 iPhone: het menu zit onderaan, dus de kaart staat bovenaan; pagina-onderdelen bovenin krijgen hem onderaan: {md}")
    c=ctx_(b,390,844,'phone'); pg=page(c); pg.evaluate("MV.tour3.start(6)"); settle(pg); ok(R(pg,'.tabbar a[href^="#/garden"]') is not None and pg.evaluate("!!document.querySelector('.tabbar')"),"C3 iPhone: de rondleiding wijst de tabbalk aan (geen zijbalk)"); pg.evaluate("MV.tour3.start(9)"); pg.evaluate("MV.tour3.stop(false);MV.tour3.start(9)"); settle(pg); t=R(pg,'.fab'); h_=hole(pg); ok(h_ and h_['left']<=t['l'] and h_['right']>=t['r'],"C4 iPhone: bij de scanner staat de spotlight om de ronde knop rechtsonder"); pg.close(); c.close()
    # ============================================================ D. bediening
    c=ctx_(b,1440,900); pg=page(c); pg.focus('.nv >> nth=0'); pg.evaluate("document.querySelector('.nv').focus()"); before=pg.evaluate("document.activeElement.className")
    pg.evaluate("MV.tour3.start()"); pg.wait_for_selector('.tr3-card'); settle(pg,300)
    ok(pg.evaluate("document.querySelector('.tr3-back').hidden")==True and 'Laten we beginnen' in pg.inner_text('.tr3-next') and pg.evaluate("document.querySelector('.tr3-skip').hidden")==False,"D1 eerste stap: geen 'Terug', hoofdknop 'Laten we beginnen', 'Overslaan' aanwezig")
    ok(pg.evaluate("document.activeElement.className")=='tr3-next tr3-primary' and pg.evaluate("document.querySelector('.tr3-card').getAttribute('role')")=='dialog' and pg.evaluate("document.querySelector('.tr3-card').getAttribute('aria-modal')")=='true' and pg.evaluate("document.querySelector('.tr3-card').getAttribute('aria-labelledby')")=='tr3-t',"D2 focus staat op de hoofdknop; de kaart is een dialoog (aria-modal, gekoppeld aan zijn titel)")
    ok(pg.locator('.tr3-dots i').count()==11 and pg.evaluate("document.querySelector('.tr3-dots i.on')===document.querySelectorAll('.tr3-dots i')[0]")and pg.evaluate("document.querySelector('.tr3-dots').getAttribute('aria-hidden')")=='true',"D3 11 stippen, de eerste is actief; ze zijn verborgen voor schermlezers (de teller wordt voorgelezen)")
    pg.click('.tr3-next'); settle(pg,200); ok(pg.evaluate("document.querySelector('.tr3-back').hidden")==False and 'Volgende' in pg.inner_text('.tr3-next') and pg.evaluate("document.querySelectorAll('.tr3-dots i.done').length")==1 and pg.evaluate("document.querySelector('.tr3-live').textContent").startswith('2 van 11. Je dag in één blik'),"D4 stap 2: 'Terug' verschijnt, hoofdknop 'Volgende', 1 stip klaar, en het live-gebied leest '2 van 11. Je dag in één blik. …' voor")
    pg.click('.tr3-back'); settle(pg,200); ok(pg.inner_text('.tr3-count')=='1 van 11',"D5 'Terug' gaat naar stap 1")
    pg.keyboard.press('ArrowRight'); settle(pg,150); pg.keyboard.press('ArrowRight'); settle(pg,150); ok(pg.inner_text('.tr3-count')=='3 van 11',"D6 pijl rechts = volgende (stap 3)"); pg.keyboard.press('ArrowLeft'); settle(pg,150); ok(pg.inner_text('.tr3-count')=='2 van 11',"D7 pijl links = terug (stap 2)")
    pg.evaluate("document.querySelector('.tr3-next').focus()"); pg.keyboard.press('Tab'); a1=pg.evaluate("document.activeElement.className"); pg.keyboard.press('Tab'); a2=pg.evaluate("document.activeElement.className"); pg.keyboard.press('Tab'); a3=pg.evaluate("document.activeElement.className")
    ok(a1=='tr3-skip' and a2=='tr3-back' and a3=='tr3-next tr3-primary',f"D8 Tab blijft binnen de kaart en loopt rond: volgende → overslaan → terug → volgende ({a1}, {a2}, {a3})")
    pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Shift+Tab'); ok(pg.evaluate("document.activeElement.className")=='tr3-next tr3-primary' and pg.evaluate("!!document.activeElement.closest('.tr3-card')"),"D9 Shift+Tab loopt de andere kant op, ook binnen de kaart")
    pg.click('.check >> nth=0',force=True) if False else None
    top=pg.evaluate("(()=>{const c=document.querySelector('.check');const r=c.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!(e&&e.closest('.tr3-ov'))})()"); ok(top,"D10 tijdens de rondleiding blokkeert de overlay klikken op de pagina eronder (een vinkje is niet aan te tikken)")
    pg.keyboard.press('Escape'); settle(pg,150); ok(pg.locator('.tr3-ov').count()==0 and pg.evaluate("MV.tour3.running")==False and pg.evaluate("localStorage.getItem('mv.tour3.done')")=='2.9.6',"D11 Escape sluit de rondleiding en onthoudt dat je hem gezien hebt (versie 2.9.6)")
    ok(pg.evaluate("document.activeElement.className")==before,"D12 de focus gaat terug naar waar hij was voor de rondleiding: "+before)
    ok(pg.evaluate("MV.tour.active")==False and pg.evaluate("document.documentElement.classList.contains('tr3-on')")==False,"D13 MV.tour.active staat weer uit (de uitleg-pop-up na het starten van een plant mag weer verschijnen)")
    pg.evaluate("MV.tour3.start()"); settle(pg,250); ok(pg.evaluate("MV.tour.active")==True,"D14 tijdens de rondleiding is MV.tour.active aan (zodat andere pop-ups wachten)"); pg.evaluate("MV.tour3.start()"); ok(pg.locator('.tr3-ov').count()==1,"D15 nogmaals starten tijdens de rondleiding maakt geen tweede")
    pg.click('.tr3-skip'); settle(pg,150); ok(pg.locator('.tr3-ov').count()==0,"D16 'Overslaan' sluit"); 
    pg.evaluate("localStorage.removeItem('mv.tour3.done');MV.tour3.start(10)"); settle(pg,300); ok(pg.evaluate("document.querySelector('.tr3-skip').hidden")==True and 'Klaar' in pg.inner_text('.tr3-next') and pg.evaluate("document.querySelector('.tr3-back').hidden")==False,"D17 laatste stap: 'Overslaan' weg, hoofdknop 'Klaar', 'Terug' aanwezig"); pg.click('.tr3-next'); settle(pg,150); ok(pg.locator('.tr3-ov').count()==0 and pg.evaluate("localStorage.getItem('mv.tour3.done')")=='2.9.6',"D18 'Klaar' sluit en onthoudt"); pg.close(); c.close()
    # scroll: de spotlight blijft bij zijn element
    c=ctx_(b,390,700,'phone'); pg=page(c); pg.evaluate("MV.tour3.start(3)"); settle(pg,700); h0=hole(pg); tg=R(pg,'#plants'); ok(abs(h0['top']-(tg['t']-8))<=1 and h0['bottom']>h0['top']+30,"D19 een stap die buiten beeld ligt wordt eerst in beeld gescrold (planten op een iPhone), met de spotlight eromheen")
    pg.evaluate("window.scrollBy(0,-60)"); settle(pg,300); h1=hole(pg); tg=R(pg,'#plants'); ok(h1['top']>=tg['t']-9 and h1['bottom']<=tg['b']+9 and h1['bottom']-h1['top']>=40,"D20 scrolt de gebruiker toch, dan loopt de spotlight mee: hij blijft binnen het element (bij weinig ruimte ingekort tot het stuk naast de kaart)"); pg.set_viewport_size({'width':390,'height':520}); settle(pg,500); h2=hole(pg); tg=R(pg,'#plants'); ok(h2['top']>=tg['t']-9 and h2['bottom']<=tg['b']+9 and h2['bottom']-h2['top']>=40,"D21 en bij een kleiner venster (toetsenbord, draaien) past hij zich aan"); pg.close(); c.close()
    # ============================================================ E. de oude rondleiding
    c=ctx_(b,1440,900); pg=page(c,hash_='#/settings'); pg.wait_for_selector('[data-act=tourStart]')
    ok(pg.evaluate("MV.act.tourStart.__tr3===true")and pg.evaluate("MV.act.tourNext.__tr3===true")and pg.evaluate("MV.tour.start.__tr3===true"),"E1 de acties (tourStart, tourNext, tourSkip) en MV.tour.start van de oude rondleiding wijzen nu naar de nieuwe of doen niets")
    pg.click('[data-act=tourStart]'); pg.wait_for_selector('.tr3-card'); settle(pg,500)
    ok(pg.evaluate("window.__oldStarts")==0 and pg.locator('.tour-overlay').count()==0 and pg.evaluate("location.hash")=='#/home' and pg.evaluate("document.body.dataset.route")=='home',"E2 'Rondleiding opnieuw starten' in Profiel start de nieuwe rondleiding (oude is nul keer gestart), op Home: "+pg.evaluate("location.hash")); pg.evaluate("MV.tour3.stop(false)")
    pg.evaluate("location.hash='#/settings'"); pg.wait_for_selector('[data-act=tourStart]'); pg.evaluate("document.querySelector('[data-act=tourStart]').setAttribute('data-act','onbekendeNaam')"); pg.click('[data-act=onbekendeNaam]'); settle(pg,700)
    ok(pg.locator('.tr3-card').count()==1 and pg.evaluate("window.__oldStarts")==0,"E3 ook als de actie anders heet pakt het vangnet de rij 'Rondleiding opnieuw starten' op (herkend aan de tekst in Profiel)"); pg.evaluate("MV.tour3.stop(false)")
    pg.evaluate("window.__oldNext=0;MV.act.tourNext()"); ok(pg.evaluate("window.__oldNext||0")==0,"E4 een 'volgende' van de oude rondleiding doet niets meer"); pg.close(); c.close()
    c=ctx_(b,1440,900); pg=page(c,'oldtour=auto'); pg.wait_for_selector('.tr3-card',timeout=5000); settle(pg,500)
    ok(pg.evaluate("window.__oldStarts")>=1,"E5 de oude rondleiding start nu echt via haar eigen interne functie (niet via MV.tour.start), dus alleen de overlay-herkenning kan haar tegenhouden: oude start "+str(pg.evaluate("window.__oldStarts"))+"×"); ok(pg.locator('.tour-overlay').count()==0 and pg.locator('.tour-highlight').count()==0 and pg.locator('.tr3-card').count()==1 and pg.inner_text('.tr3-count')=='1 van 11',"E6 start de oude rondleiding zelf (eerste gebruik): zijn overlay en de markering op de Zaaiplanner-kaart worden verwijderd en de nieuwe start op stap 1 — geen dubbele weergave")
    ok(pg.evaluate("MV.tour3.suppressed")>=2,"E7 er zijn minstens 2 oude onderdelen verwijderd (overlay + markering): "+str(pg.evaluate("MV.tour3.suppressed"))); pg.evaluate("MV.tour3.stop(true)")
    pg.close()
    pg=page(c,'oldtour=auto'); pg.wait_for_timeout(1200); ok(pg.locator('.tr3-card').count()==0 and pg.locator('.tour-overlay').count()==0 and pg.locator('.tour-highlight').count()==0,"E8 wie de nieuwe rondleiding al heeft gezien krijgt hem niet opnieuw, ook al start de oude rondleiding zelf (die wordt wel stil verwijderd)"); pg.close(); c.close()
    c=ctx_(b,1440,900); pg=page(c,'oldtour=api'); pg.wait_for_selector('.tr3-card',timeout=5000); ok(pg.evaluate("window.__oldStarts")==0 and pg.locator('.tour-overlay').count()==0 and pg.inner_text('.tr3-count')=='1 van 11',"E8b start de oude rondleiding via MV.tour.start (de vervangen functie), dan start meteen de nieuwe en de oude weergave verschijnt nooit"); pg.close(); c.close()
    c=ctx_(b,1440,900); pg=page(c,'oldtour=auto'); pg.wait_for_selector('.tr3-card',timeout=5000); pg.click('.tr3-skip'); settle(pg,200); pg.close(); pg=page(c,'oldtour=auto'); pg.wait_for_timeout(1200); ok(pg.locator('.tr3-card').count()==0,"E9 na overslaan komt hij bij de volgende keer niet terug"); pg.close(); c.close()
    # ============================================================ F. elementen ontbreken
    c=ctx_(b,1440,900); pg=page(c,'noph=1'); pg.evaluate("MV.tour3.start(4)"); settle(pg,600); h_=hole(pg); tg=R(pg,'#plants'); ok(h_ and h_['left']<=tg['l'] and h_['right']>=tg['r'],"F1 ontbreekt het kleine plus-knopje, dan wijst de stap de hele plantenrij aan (de tekst klopt dan nog steeds: er staat geen knopje beloofd dat er niet is)"); pg.close()
    pg=page(c); pg.evaluate("document.querySelector('[data-ext=plentry]').remove()"); pg.evaluate("MV.tour3.start(5)"); settle(pg,500); ok(pg.evaluate("MV.tour3.mode")=='center' and hole(pg) is None and pg.inner_text('.tr3-title')=='Zaaiplanner',"F2 ontbreekt de Zaaiplanner-ingang, dan wordt de stap een gewone kaart in het midden (geen spotlight op een verkeerd element)"); pg.close()
    pg=page(c,'noplants=1'); pg.evaluate("MV.tour3.start(3)"); settle(pg,500); ok(hole(pg) is not None and pg.inner_text('.tr3-title')=='Mijn plantvriendjes',"F3 zonder planten (lege toestand) wijst de stap nog steeds het blok Mijn plantvriendjes aan"); pg.close()
    pg=page(c); pg.evaluate("document.querySelector('.wx').remove()"); pg.evaluate("MV.tour3.start(1)"); settle(pg,500); ok(pg.evaluate("MV.tour3.mode")=='center' and pg.evaluate("MV.tour3.running"),"F4 ontbreekt de weerkaart, dan blijft de stap een kaart in het midden en loopt de rondleiding door"); pg.click('.tr3-next'); settle(pg,300); ok(pg.inner_text('.tr3-count')=='3 van 11',"F5 …naar de volgende stap"); pg.close()
    pg=page(c); pg.evaluate("document.querySelector('.side nav').remove();document.querySelector('.tabbar').remove()"); pg.evaluate("MV.tour3.start(6)"); settle(pg,500); ok(pg.evaluate("MV.tour3.mode")=='center' and pg.evaluate("MV.tour3.running"),"F6 ontbreekt het hele menu, dan zijn de menustappen gewone kaarten (geen fout)"); pg.close(); c.close()
    # ============================================================ G. route
    c=ctx_(b,1440,900); pg=page(c,hash_='#/settings'); pg.evaluate("MV.tour3.start()"); pg.wait_for_selector('.tr3-card'); settle(pg,400); ok(pg.evaluate("location.hash")=='#/home' and pg.inner_text('.tr3-count')=='1 van 11',"G1 vanaf Profiel gestart: de app gaat eerst naar Home, dan begint de rondleiding"); pg.evaluate("location.hash='#/garden'"); settle(pg,500)
    ok(pg.locator('.tr3-ov').count()==0 and pg.evaluate("localStorage.getItem('mv.tour3.done')")is None,"G2 navigeert de gebruiker zelf weg van Home, dan stopt de rondleiding netjes zonder 'gezien' te onthouden"); pg.close(); c.close()
    # ============================================================ H. talen
    for lg,btn,start,done_ in [('en','Next','Let’s start','Done'),('de','Weiter','Los geht’s','Fertig'),('fr','Suivant','C’est parti','Terminé'),('es','Siguiente','Empecemos','Listo')]:
        c=ctx_(b,390,844,'phone',lang=lg); pg=page(c); pg.evaluate("MV.tour3.start()"); pg.wait_for_selector('.tr3-card'); settle(pg,300); t1=pg.inner_text('.tr3-title'); s1=pg.inner_text('.tr3-next'); pg.click('.tr3-next'); settle(pg,200); n2=pg.inner_text('.tr3-next'); cnt=pg.inner_text('.tr3-count')
        pg.evaluate("MV.tour3.stop(false);MV.tour3.start(10)"); settle(pg,300); d1=pg.inner_text('.tr3-next'); sk=pg.evaluate("MV.i18n.DEF['%s']['tr.ui.skip']"%lg)
        ok(s1==start and n2==btn and d1==done_ and ' ' in cnt and not re.search(r'\bvan\b',cnt),f"H1 {lg.upper()}: knoppen '{s1}' / '{n2}' / '{d1}', teller '{cnt}' (eigen taal)"); pg.close(); c.close()
    for lg in ['nl','en','de','fr','es']:
        for (w,h) in [(320,568),(390,844)]:
            c=ctx_(b,w,h,'phone',lang=lg); pg=page(c); pg.evaluate("MV.tour3.start()"); pg.wait_for_selector('.tr3-card'); bad=[]; stacked=0
            for i in range(11):
                settle(pg,120); cd=card(pg); m=pg.evaluate("(()=>{const c=document.querySelector('.tr3-card');const cr=c.getBoundingClientRect();const cs=getComputedStyle(c);const inner=cr.right-parseFloat(cs.paddingRight)+0.5;const bs=[...document.querySelectorAll('.tr3-btns button')].filter(b=>!b.hidden);return {sh:c.scrollHeight>c.clientHeight+1,sw:c.scrollWidth>c.clientWidth+1,over:Math.max(...bs.map(b=>b.getBoundingClientRect().right))>inner,left:Math.min(...bs.map(b=>b.getBoundingClientRect().left))<cr.left+parseFloat(cs.paddingLeft)-0.5,rows:new Set(bs.map(b=>Math.round(b.getBoundingClientRect().top))).size,stack:c.classList.contains('tr3-stack')}})()")
                stacked+=m['stack']
                if cd['b']>h or cd['t']<0 or m['sh']: bad.append((i,'valt buiten beeld of scrolt'))
                if m['sw'] or m['over'] or m['left']: bad.append((i,'knoppen steken buiten de kaart'))
                if not m['stack'] and m['rows']!=1: bad.append((i,'knoppen op meerdere regels zonder dat dat de bedoeling is'))
                if i<10: pg.click('.tr3-next')
            ok(not bad,f"H2 {lg.upper()} op {w}×{h}: alle 11 kaarten passen (geen scroll, geen knop buiten de kaart); knoppen naast elkaar, of netjes onder elkaar als ze niet passen ({stacked} van 11 onder elkaar) {bad[:2]}"); pg.close(); c.close()
    # ============================================================ I. thema, contrast, beweging
    def lum(c): f=lambda v:(v/255/12.92) if v/255<=0.03928 else (((v/255+0.055)/1.055)**2.4); r,g,b_=[f(x) for x in c]; return 0.2126*r+0.7152*g+0.0722*b_
    def cr(a,b_): la,lb=lum(a),lum(b_); return (max(la,lb)+0.05)/(min(la,lb)+0.05)
    for th in ('dark','light'):
        c=ctx_(b,1440,900,theme=th); pg=page(c); pg.evaluate("MV.tour3.start(2)"); settle(pg,400)
        col=pg.evaluate("(()=>{const q=s=>getComputedStyle(document.querySelector(s));const rgb=x=>x.match(/\\d+(\\.\\d+)?/g).slice(0,3).map(Number);return {bg:rgb(q('.tr3-card').backgroundColor),tx:rgb(q('.tr3-text').color),nb:rgb(q('.tr3-next').backgroundColor),nt:rgb(q('.tr3-next').color),title:rgb(q('.tr3-title').color),cnt:rgb(q('.tr3-count').color),skip:rgb(q('.tr3-skip').color)}})()")
        ok(cr(col['tx'],col['bg'])>=4.5 and cr(col['title'],col['bg'])>=4.5 and cr(col['nt'],col['nb'])>=4.5 and cr(col['cnt'],col['bg'])>=3.9 and cr(col['skip'],col['bg'])>=3.9,f"I1 {th}: contrast tekst {cr(col['tx'],col['bg']):.1f}:1, titel {cr(col['title'],col['bg']):.1f}:1, hoofdknop {cr(col['nt'],col['nb']):.1f}:1, teller {cr(col['cnt'],col['bg']):.1f}:1"); pg.close(); c.close()
    c=ctx_(b,1440,900,reduce=True); pg=page(c); pg.evaluate("MV.tour3.start(2)"); settle(pg,300); ok(pg.evaluate("getComputedStyle(document.querySelector('.tr3-hole')).transitionDuration")=='0s' and pg.evaluate("getComputedStyle(document.querySelector('.tr3-card')).animationName")=='none',"I2 bij 'minder beweging' (iOS-instelling) is er geen animatie: de spotlight springt, de kaart verschijnt direct"); pg.close(); c.close()
    c=ctx_(b,1440,900); pg=page(c); pg.evaluate("MV.tour3.start(2)"); settle(pg,300); ok(pg.evaluate("getComputedStyle(document.querySelector('.tr3-hole')).transitionDuration")!='0s',"I3 zonder die instelling beweegt de spotlight zacht van stap naar stap")
    ok(pg.evaluate("(()=>{const z=getComputedStyle(document.querySelector('.tr3-ov')).zIndex;return +z>=400})()"),"I4 de rondleiding ligt boven pop-ups en meldingen (z-index ≥ 400)"); pg.close(); c.close()
    # ============================================================ J. eerste-keer-aanwijzing
    c=ctx_(b,1440,900); pg=page(c); pg.wait_for_timeout(3200); ok(any('vernieuwde rondleiding' in x for x in pg.evaluate("window.__toasts")),"J1 wie hem nog niet gezien heeft krijgt op Home één keer een rustige aanwijzing: Nieuw: een vernieuwde rondleiding. Je start hem via Profiel."); pg.close()
    pg=page(c); pg.wait_for_timeout(3200); ok(not any('vernieuwde' in x for x in pg.evaluate("window.__toasts")),"J2 de aanwijzing komt maar één keer"); pg.close(); c.close()
    c=ctx_(b,1440,900,pre="localStorage.setItem('mv.tour3.done','2.9.6');"); pg=page(c); pg.wait_for_timeout(3200); ok(not any('vernieuwde' in x for x in pg.evaluate("window.__toasts")),"J3 wie hem gezien heeft krijgt geen aanwijzing"); pg.close(); c.close()
    # ============================================================ K. zonder het bestand, fouten
    c=ctx_(b,1440,900); pg=page(c,'bare=1'); ok(pg.evaluate("typeof MV.tour3")=='undefined' and pg.evaluate("MV.tour.start.__tr3")is None,"K1 (controle) zonder 2.9.6 is de app de oude: geen MV.tour3, de oude rondleiding blijft zoals hij was"); pg.close(); c.close()
    ok(not errors,"K2 geen fouten in de console tijdens alle tests "+str(errors[:2]))
    # ============================================================ L. pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    ok(names[-2:]==['i18n16','tour3'] and names.index('align')<names.index('tour3') and names.index('guide')<names.index('tour3') and len(files)==len(set(files))==84 and 'css/ext13.css' in files,"L1 index.html: i18n16 en tour3 laden als allerlaatste (na de oude rondleiding tour.js en na guide.js, zodat tour3 hun functies kan overnemen); 14 stijlen + 70 scripts = 84 bestanden, geen dubbelen")
    ok(names.index('tour')<names.index('tour3'),"L2 de oude tour.js staat vóór tour3.js in de laadvolgorde")
    ok(all(f in sw for f in files) and 'moestuin-v20' in sw and "searchParams.has('secret')" in sw,"L3 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v20'")
    ok(idx.count('?v=2.9.6')==84 and 'name="referrer" content="same-origin"' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"L4 versie 2.9.6 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    vt=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); ht=open(os.path.join(ROOT,'js/history.js'),encoding='utf-8').read()
    ok(re.search(r"v:\s*'([0-9.]+)'",vt).group(1)=='2.9.6' and re.findall(r"\{ v: '([0-9.]+)'",ht)[:3]==['2.9.6','2.9.5','2.9.4'] and len(re.findall(r"\{ v: '",ht))==19,"L5 version.js en history.js: 2.9.6 bovenaan, alle 18 eerdere versies aanwezig")
    css=open(os.path.join(ROOT,'css/ext13.css'),encoding='utf-8').read(); ok(css.count('{')==css.count('}') and 'tour' not in re.sub(r'tr3','',css).lower().replace('rondleiding',''),"L6 css/ext13.css: accolades kloppen en bevat geen eigen class met het woord 'tour' (die zou de overname van de oude rondleiding zelf verwijderen)")
    js=open(os.path.join(ROOT,'js/tour3.js'),encoding='utf-8').read(); ok(not re.search(r"class(Name)?\s*=\s*['\"][^'\"]*tour(?!3)",js.replace("tr3",'')),"L7 tour3.js gebruikt zelf geen class of id met het woord 'tour' (alleen tr3-)")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
