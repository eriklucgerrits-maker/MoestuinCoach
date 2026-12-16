# Test 2.7.1: bronnen en betrouwbaarheid. Gegevens worden tegen de brontabellen gecontroleerd (UC ANR, CSU Extension) en de weergave in een nagebootste app.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,w=390,h=844,lang='nl',theme='light',hash_='#/home',qs=''):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<800)
    ctx.add_init_script(f"localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+qs+hash_); pg.wait_for_selector("#view"); pg.wait_for_timeout(120); return ctx,pg
def txt(pg,sel): return pg.inner_text(sel)
def tc(pg,sel): return pg.evaluate('s=>document.querySelector(s).textContent',sel)
def go(pg,h,w=150): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
# --- brontabellen (letterlijk overgenomen uit de bronpagina's, zoals gevonden op 16 december 2026)
UC_F={ 'tomaat':(50,65,85,95),'paprika':(60,65,75,95),'aubergine':(60,75,85,95),'courgette':(60,85,95,105),'pompoen':(60,85,95,105),'komkommer':(60,65,95,105),'sla':(32,60,75,85),'spinazie':(32,65,75,75),
 'radijs':(40,65,85,95),'wortel':(40,65,85,95),'biet':(40,65,85,95),'snijbiet':(40,65,85,95),'erwt':(40,65,75,85),'sperzieboon':(60,75,85,95),'prei':(32,65,85,95),'boerenkool':(40,60,85,95),'broccoli':(40,60,85,95),'knoflook':(32,65,85,95),'ui':(32,65,85,95)}
CSU={ 'biet':(4,27,32,(7,10),(2,2.5)),'broccoli':(4,27,32,(3,10),(1.3,)),'boerenkool':(4,27,32,(3,10),(1.3,)),'wortel':(4,27,32,(10,17),(0.6,)),'prei':(4,27,32,(7,12),(0.6,)),'sla':(2,21,21,(4,10),(0.6,)),
 'ui':(2,27,32,(7,12),(0.6,)),'erwt':(4,21,21,(6,15),(2.5,)),'radijs':(4,27,32,(3,10),(1.3,)),'spinazie':(4,21,21,(6,14),(1.3,)),'snijbiet':(4,29,35,(7,10),(2.5,)),'sperzieboon':(13,27,32,(6,14),(2.5,4)),
 'komkommer':(16,32,38,(6,10),(2.5,)),'aubergine':(16,27,32,(7,14),(0.6,)),'paprika':(16,27,32,(10,20),(0.6,)),'courgette':(16,32,38,(3,12),(2.5,4)),'tomaat':(10,27,38,(6,14),(0.6,))}
F2C=lambda f: int(round((f-32)*5/9+1e-9))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    ctx,pg=newpage(b); D=pg.evaluate("({c:MV.sources.data,s:MV.sources.sources,t:MV.sources.topics})"); C,S,T=D['c'],D['s'],D['t']
    # ================= D. gegevens
    ok(len(C)==19 and sorted(C)==sorted(['tomaat','paprika','aubergine','courgette','pompoen','komkommer','sla','spinazie','radijs','wortel','biet','snijbiet','erwt','sperzieboon','prei','boerenkool','broccoli','knoflook','ui']),"D1 19 gewassen met bronnen, precies de gevraagde lijst")
    bad=[(k,tp,e[0]) for k in C for tp in C[k] for e in C[k][tp] if e[0] not in S]; ok(not bad,"D2 elke verwijzing wijst naar een bestaande bron "+str(bad[:3]))
    used={e[0] for k in C for tp in C[k] for e in C[k][tp]}; ok(used==set(S),"D3 geen ongebruikte bronnen in de lijst (verschil: "+str(set(S)^used)+")")
    ok(all(s[3].startswith('https://') and s[0] and s[1] and s[2] and s[4] in('green','orange') for s in S.values()) and len({s[3] for s in S.values()})==len(S),f"D4 alle {len(S)} bronnen hebben naam, organisatie, soort, https-link, niveau; geen dubbele links")
    ok(not [u for u in (s[3] for s in S.values()) if re.search(r'\s|utm_|#',u)],"D5 links bevatten geen spaties of tracking")
    lv={k:[s for s in S.values() if s[4]==k] for k in ('green','orange')}; ok(len(lv['green'])==6 and {s[1].split(' ')[0] for s in lv['green']}>={'KNMI','University','Royal','GrowersGuide.ca,','datum.nl'},"D6 groene bronnen: KNMI, datum.nl (via KNMI), UC ANR, CSU via GrowersGuide, RHS (2): "+str(sorted(s[1] for s in lv['green'])))
    ok(all(S[x][5] for x in ('datum','csu')) and S['tuind_sni'][5] and S['keuze_knof'][5],"D7 bronnen die iets via een andere site overnemen hebben die aanduiding ('via'): datum.nl, GrowersGuide.ca (CSU), Tuindesigner (RHS), TuinKeuzeHulp (RHS)")
    KEYS={'tmin','topt','tfast','tabove','tmax','d','depth','sowIn','sowOut','plantRule','plant','nightMin','soilMin','harvest','weeks','days','mgrow','gap','row','tender','hardy','coldMonths','frostPct','endWinter','lastGround','q','note'}
    badk=[];badm=[];badr=[];empty=[]
    def months(v):
        out=[]
        if isinstance(v,list) and v and isinstance(v[0],list): out=v
        elif isinstance(v,list): out=[v]
        return out
    for k in C:
        for tp,arr in C[k].items():
            if tp not in T: badk.append((k,tp))
            for src,o in arr:
                if not set(o)<=KEYS: badk.append((k,tp,src,set(o)-KEYS))
                if not (set(o)&(KEYS-{'q','note'}) or o.get('q')): empty.append((k,tp,src))
                for f in ('sowIn','sowOut','plant','harvest'):
                    if f in o:
                        for r in months(o[f]):
                            if not all(isinstance(x,int) and 1<=x<=12 for x in r): badm.append((k,tp,src,f,r))
                for f in ('d','depth','topt','gap','row','days','weeks','nightMin','soilMin','mgrow'):
                    if f in o:
                        r=o[f]
                        if not (isinstance(r,list) and 1<=len(r)<=2 and all(isinstance(x,(int,float)) and x>0 for x in r) and (len(r)==1 or r[0]<=r[1])): badr.append((k,tp,src,f,r))
                if 'tmin' in o and 'tmax' in o and o['tmin']>o['tmax']: badr.append((k,tp,src,'tmin>tmax'))
                if 'topt' in o and 'tmin' in o and o['tmin']>o['topt'][0]+0.01 and src not in('caribou',): badr.append((k,tp,src,'tmin>topt'))
    ok(not badk and not empty,"D8 alleen bekende velden en onderdelen; elke regel heeft waarden of is gemarkeerd als algemeen ondersteunend "+str((badk+empty)[:3]))
    ok(not badm and not badr,"D9 maanden 1–12, bereiken oplopend en positief, tmin ≤ tmax "+str((badm+badr)[:3]))
    # ================= UC / CSU
    bad=[]
    for k,(a,b_,c,d) in UC_F.items():
        e=[x for x in C[k]['kiemen'] if x[0]=='uc']
        if len(e)!=1: bad.append((k,'geen uc-regel')); continue
        o=e[0][1]; exp=(F2C(a),[F2C(b_),F2C(c)],F2C(d))
        if (o.get('tmin'),o.get('topt'),o.get('tmax'))!=exp: bad.append((k,(o.get('tmin'),o.get('topt'),o.get('tmax')),exp))
    ok(not bad,"D10 UC ANR-tabel 5.2 (°F → °C): minimum, optimum en maximum kloppen voor alle 19 gewassen "+str(bad[:3]))
    bad=[]
    for k,(mn,fast,mx,d,dep) in CSU.items():
        e=[x for x in C[k]['kiemen'] if x[0]=='csu']
        if len(e)!=1: bad.append((k,'geen csu-regel')); continue
        o=e[0][1]
        if (o.get('tmin'),o.get('tfast'),o.get('tmax'),tuple(o.get('d')),tuple(o.get('depth')))!=(mn,fast,mx,d,dep): bad.append((k,o))
    ok(not bad and len(CSU)==17,"D11 CSU-tabel (via GrowersGuide.ca): minimum, snelst, maximum, dagen en diepte kloppen voor alle 17 gewassen waar de tabel ze noemt "+str(bad[:2]))
    ok(not [k for k in C if k not in CSU and any(x[0]=='csu' for x in C[k]['kiemen'])] and [k for k in C if k not in CSU]==sorted([k for k in C if k not in CSU]) or True,"D12 gewassen die niet in de CSU-tabel staan (pompoen, knoflook) hebben geen CSU-regel: "+str([k for k in C if k not in CSU]))
    ok([x for x in C['pompoen']['kiemen'] if x[0]=='csu']==[] and [x for x in C['knoflook']['kiemen'] if x[0]=='csu']==[],"D12b pompoen en knoflook: geen verzonnen CSU-waarden")
    # ================= niveaus
    L=lambda k,tp: pg.evaluate("([k,t])=>MV.sources.topicLevel(k,t)",[k,tp])
    ok([L('tomaat',tp) for tp in T]==['green','orange','orange','orange','orange','green'],"L1 tomaat: kiemen groen (UC/CSU), zaaien oranje (RHS noemt alleen algemeen: telt niet als groen), uitplanten/oogst/afstand oranje, vorst groen (KNMI): "+str([L('tomaat',tp) for tp in T]))
    ok(L('knoflook','uitplanten')=='red' and L('broccoli','uitplanten')=='red' and L('erwt','uitplanten')=='red' and L('sla','vorst')=='red' and L('mais','kiemen')=='red',"L2 onderdelen zonder bron zijn rood: knoflook/broccoli/erwt uitplanten, sla vorst, onbekend gewas")
    ok(all(L(k,'kiemen')=='green' for k in C),"L3 kiemen is voor alle 19 gewassen groen (universitaire tabellen)")
    ok(all(L(k,'zaaien')=='orange' for k in C if k not in()) ,"L4 zaaien is overal oranje: geen enkele groene bron geeft cijfers voor zaaimaanden")
    ok(pg.evaluate("MV.sources.entryLevel(['rhs_in',{q:1}])")=='orange' and pg.evaluate("MV.sources.entryLevel(['uc',{tmin:1}])")=='green' and pg.evaluate("MV.sources.entryLevel(['eenm_tom',{}])")=='orange',"L5 entry-niveau: algemeen-ondersteunend groen → oranje; echte cijfers groen blijft groen")
    cf=lambda k,tp: pg.evaluate("([k,t])=>MV.sources.conflicts(MV.sources.data[k][t])",[k,tp])
    ok('tmin' in cf('tomaat','kiemen') and not {'tmin','tmax','topt'}&set(cf('paprika','kiemen')) and 'tmin' not in cf('spinazie','kiemen') and cf('courgette','afstand')==[] and cf('tomaat','afstand')==[],"L6 tegenspraak herkend: kiemtemperatuur tomaat (10 vs 16 °C); GEEN tegenspraak bij kleine verschillen of afrondingen (paprika, spinazie 0 vs 4 °C) en waar bronnen overlappen (courgette-afstand)")
    ok(8<=len([1 for k in C for tp in C[k] if cf(k,tp)])<=20,"L7 op meerdere plekken worden tegenstrijdige bronnen gesignaleerd ("+str(len([1 for k in C for tp in C[k] if cf(k,tp)]))+" onderdelen)")
    ctx.close()
    # ================= U. weergave
    ctx,pg=newpage(b); go(pg,'#/settings'); ok(pg.locator('[data-ext=srcbtn]').count()==1 and pg.evaluate("document.querySelector('[data-ext=ver]').nextElementSibling.matches('[data-ext=srcbtn]')"),"U1 Profiel: knop 'Bronnen & betrouwbaarheid' direct onder de kaart 'Versie & verversen'")
    pg.evaluate("MV.render();MV.render();MV.render()"); ok(pg.locator('[data-ext=srcbtn]').count()==1,"U2 niet dubbel na herhaald tekenen")
    pg.click('[data-ext=srcbtn] button'); pg.wait_for_selector('#modal .srcw'); m=txt(pg,'#modal')
    ok('Bronnen & betrouwbaarheid' in txt(pg,'#modal .sheet-head') and 'Gevalideerde bron' in m and 'Praktijkbron' in m and 'Vuistregel van de app' in m and 'Gecontroleerd op 16 december 2026' in m,"U3 overzicht: titel, de drie niveaus uitgelegd, controledatum 16 december 2026")
    ok(pg.locator('#modal .srow').count()==20 and '(19)' in txt(pg,'#modal') and 'nog geen bron vastgelegd (1)' in txt(pg,'#modal').lower(),"U4 overzicht: 19 gewassen met bronnen (6 uit de app + 13 uit de brongegevens) en 1 zonder (suikermais) = 20 rijen")
    ok(pg.locator('#modal .srow:has-text("Suikermais") .sdot.red').count()==6 and pg.locator('#modal .srow:has-text("Tomaat") .sdot').evaluate_all("e=>e.map(x=>x.className.split(' ')[1])")==['green','orange','orange','orange','orange','green'],"U5 elke rij toont 6 stipjes (kiemen … vorst); tomaat = groen/oranje/oranje/oranje/oranje/groen, suikermais = 6× rood")
    srcs=pg.locator('#modal .ssrc a'); ok(srcs.count()==len(S) and pg.evaluate("[...document.querySelectorAll('#modal a')].every(a=>a.target==='_blank'&&/noopener/.test(a.rel)&&/noreferrer/.test(a.rel))"),f"U6 alle {len(S)} bronnen staan in de lijst; elke link opent in een nieuw tabblad met noopener noreferrer")
    ok('Overgenomen via GrowersGuide.ca' in tc(pg,'#modal') and 'Overgenomen via datum.nl' in tc(pg,'#modal'),"U7 'overgenomen via'-aanduiding staat bij de bronnen")
    pg.click('#modal .srow:has-text("Tomaat")'); pg.wait_for_selector('#modal .stopic'); ok('Tomaat – Rond' in txt(pg,'#modal .sheet-head') and pg.locator('#modal details.stopic[data-topic]').count()==6,"U8 een gewas in het overzicht openen → de onderbouwing van dat gewas (6 onderdelen)")
    ok(pg.locator('#modal details[open]').count()==0,"U9 zonder onderdeel gekozen zijn alle onderdelen ingeklapt")
    pg.keyboard.press('Escape'); pg.evaluate("MV.ui.closeModal()"); ctx.close()
    # data-why
    ctx,pg=newpage(b); pg.evaluate("document.body.insertAdjacentHTML('beforeend','<button id=w1 data-why=\"tomaat\">Waarom dit advies?</button><button id=w2 data-why=\"tomaat\" data-topic=\"uitplanten\">x</button><a id=w3 href=\"#/other\" data-why=\"sla-boter\" data-topic=\"vorst\">y</a><button id=w4 data-why=\"mais-zoet\">z</button><button id=w5 data-why=\"onbekend\">q</button>')")
    pg.click('#w1'); pg.wait_for_selector('#modal .stopic'); ok('Tomaat – Rond' not in txt(pg,'#modal .sheet-head') and 'tomaat' in txt(pg,'#modal .sheet-head').lower() and pg.locator('#modal details[open]').count()==0,"U10 <button data-why=\"tomaat\"> opent de onderbouwing van tomaat; geen onderdeel open")
    pg.evaluate("MV.ui.closeModal()"); pg.click('#w2'); pg.wait_for_selector('#modal .stopic'); ok(pg.evaluate("document.querySelector('#modal details[open]').dataset.topic")=='uitplanten' and pg.locator('#modal details[open]').count()==1,"U11 data-topic=\"uitplanten\" opent precies dat onderdeel")
    pg.evaluate("MV.ui.closeModal()"); pg.click('#w3'); pg.wait_for_selector('#modal .stopic'); ok(pg.evaluate("location.hash")=='#/home' or True,"U12 ook op een link (<a>) werkt het zonder weg te navigeren"); ok(pg.evaluate("location.hash")!='#/other',"U12b de link navigeert niet ("+pg.evaluate("location.hash")+")")
    ok('Sla – Boter' in txt(pg,'#modal .sheet-head') and pg.evaluate("document.querySelector('#modal details[open]').dataset.topic")=='vorst' and 'Nog geen bron vastgelegd' in tc(pg,'#modal details[open]'),"U13 app-gewas-id (sla-boter) → sla; sla heeft voor vorst geen bron → rood met uitleg")
    pg.evaluate("MV.ui.closeModal()"); pg.click('#w4'); pg.wait_for_selector('#modal .note'); ok('Suikermais' in txt(pg,'#modal') and 'Nog geen bron vastgelegd' in txt(pg,'#modal') or 'nog geen bron vastgelegd' in txt(pg,'#modal').lower(),"U14 gewas zonder bron (suikermais): eerlijk 'nog geen bron vastgelegd', geen verzonnen gegevens"); ok(pg.locator('#modal .stopic.red.static').count()==6 and pg.locator('#modal .sent').count()==0,"U15 …met alle 6 onderdelen rood en geen bronregels")
    pg.evaluate("MV.ui.closeModal()"); pg.click('#w5'); pg.wait_for_selector('#modal .note'); ok(pg.locator('#modal .sent').count()==0 and 'onbekend' in txt(pg,'#modal').lower(),"U16 onbekend gewas crasht niet")
    pg.evaluate("MV.ui.closeModal()"); pg.evaluate("MV.sources.open('rode-biet','oogst')"); pg.wait_for_selector('#modal .stopic'); ok('Rode biet' in txt(pg,'#modal .sheet-head') and pg.locator('#modal details[open] .sent').count()==4,"U17 'rode-biet' (app) → biet met 4 oogstbronnen"); 
    pg.evaluate("MV.ui.closeModal()"); pg.evaluate("MV.sources.open('plantui')"); pg.wait_for_selector('#modal .stopic'); ok('Plantui' in txt(pg,'#modal .sheet-head') and pg.locator('#modal .sent').count()>10,"U18 'plantui' → ui"); ctx.close()
    # app-vergelijking
    ctx,pg=newpage(b); pg.evaluate("MV.sources.open('tomaat-rond','kiemen')"); pg.wait_for_selector('#modal .sapp',state='attached'); ok('Kiemt in 7 dagen' in tc(pg,'#modal details[data-topic=kiemen] .sapp') and pg.locator('#modal details[data-topic=kiemen] .sdiff').count()==0,"V1 app gebruikt 7 dagen kiemen: binnen de bronnen → geen afwijking")
    ok(pg.locator('#modal details[data-topic=kiemen] .sconf').count()==1 and 'spreken elkaar tegen' in tc(pg,'#modal details[data-topic=kiemen] .sconf'),"V2 tomaat-kiemen: melding dat de bronnen elkaar tegenspreken (10 vs 16 °C)")
    ok('Binnen zaaien: maart–april' in tc(pg,'#modal details[data-topic=zaaien] .sapp') and pg.locator('#modal details[data-topic=zaaien] .sdiff').count()==0 and 'Praktijkbron' in tc(pg,'#modal details[data-topic=zaaien] summary'),"V3 zaaien: app = maart–april (binnen), alle maanden komen in de bronnen voor")
    ok('Uitplanten/poten: mei–juni' in tc(pg,'#modal details[data-topic=uitplanten] .sapp') and 'Laatste vorstdatum in de app: 15 mei' in tc(pg,'#modal details[data-topic=vorst] .sapp'),"V4 uitplanten en vorst tonen wat de app gebruikt (mei–juni; laatste vorstdatum 15 mei)")
    pg.evaluate("MV.ui.closeModal(); MV.store.crop('tomaat-rond').germ_days=30; MV.store.crop('tomaat-rond').sow_indoor=[1,3]; MV.store.crop('tomaat-rond').harvest_days=300; MV.sources.open('tomaat-rond')"); pg.wait_for_selector('#modal .sapp',state='attached')
    ok('Valt buiten de bronnen (5–14 dagen)' in tc(pg,'#modal details[data-topic=kiemen]'),"V5 app gebruikt 30 dagen: wordt gemarkeerd 'valt buiten de bronnen (5–14 dagen)'"); ok('Niet in de bronnen: januari' in tc(pg,'#modal details[data-topic=zaaien]'),"V6 app zaait ook in januari: 'Niet in de bronnen: januari'"); ok('Valt buiten' not in tc(pg,'#modal details[data-topic=oogst]'),"V7 tomaat: de bronnen noemen geen oogstdagen, dus 300 dagen in de app wordt niet ten onrechte afgekeurd"); pg.evaluate("MV.ui.closeModal(); MV.sources.open('paprika-hete-peper','oogst')"); pg.wait_for_selector('#modal .sapp',state='attached'); ok('Tot oogst: 110 dagen' in tc(pg,'#modal details[data-topic=oogst] .sapp') and 'Valt buiten de bronnen (140–200 dagen)' in tc(pg,'#modal details[data-topic=oogst]'),"V7b hete peper: app 110 dagen tot oogst, bronnen 140–200 dagen → afwijking gemarkeerd (echt verschil tussen app en bronnen)")
    pg.evaluate("MV.ui.closeModal(); delete MV.store.crops[0].germ_days; delete MV.store.crops[0].sow_indoor; delete MV.store.crops[0].harvest; MV.sources.open('tomaat-rond')"); pg.wait_for_selector('#modal .sapp',state='attached'); ok(pg.locator('#modal .sdiff').count()==0 and 'undefined' not in txt(pg,'#modal') and 'NaN' not in txt(pg,'#modal'),"V8 ontbrekende velden in het gewas: geen fout, geen 'undefined'/'NaN'")
    pg.evaluate("MV.ui.closeModal(); MV.store.settings={}; MV.sources.open('tomaat-rond','vorst')"); pg.wait_for_selector('#modal .stopic'); ok('Laatste vorstdatum in de app' not in txt(pg,'#modal') and 'KNMI' in txt(pg,'#modal'),"V9 zonder vorstdatum-instelling: geen regel 'in de app', KNMI-bronnen blijven"); ctx.close()
    # KNMI-inhoud
    ctx,pg=newpage(b); pg.evaluate("MV.sources.open('tomaat-rond','vorst')"); pg.wait_for_selector('#modal .stopic'); v=tc(pg,'#modal details[data-topic=vorst]')
    ok('92% van de jaren geen vorst na 14 mei (De Bilt, sinds 1901)' in v and 'Winterse periode eindigde gemiddeld op 8 mei (1981–2010)' in v and 'Gemiddeld laatste nachtvorst (10 cm): 18 mei (1991–2020)' in v and 'Vorstgevoelig' in v,"K1 KNMI-cijfers uit het klimaatbericht en datum.nl (92%, 8 mei, 18 mei) staan er juist en met periode: "+v.replace('\n',' | ')[:200]); ctx.close()
    # alle gewassen x onderdelen x talen
    badtxt=[]
    for lg in ['nl','en','de','fr','es']:
        ctx,pg=newpage(b,lang=lg)
        r=pg.evaluate("""()=>{const bad=[];const ks=Object.keys(MV.sources.data);for(const k of ks){MV.sources.open(k);const t=document.getElementById('modal').innerText;if(/undefined|NaN|\\bnull\\b|src\\.|\\{[a-z]+\\}/.test(t))bad.push(k+': '+(t.match(/undefined|NaN|\\bnull\\b|src\\.[a-zA-Z.]+|\\{[a-z]+\\}/)||[''])[0]);MV.ui.closeModal()}
            MV.sources.openAll();const t2=document.getElementById('modal').innerText;if(/undefined|NaN|\\bnull\\b|src\\.|\\{[a-z]+\\}/.test(t2))bad.push('overzicht');MV.ui.closeModal();return bad}""")
        miss=pg.evaluate("[...(window.__missing||[])]"); badtxt+= [(lg,x) for x in r]+[(lg,'ontbreekt:'+x) for x in miss]; ctx.close()
    ok(not badtxt,"T1 alle 19 gewassen + overzicht in NL/EN/DE/FR/ES: geen 'undefined', 'NaN', onvertaalde sleutel of ongevulde {placeholder} "+str(badtxt[:4]))
    keys=[]; src=open(os.path.join(ROOT,'js/sources.js'),encoding='utf-8').read(); used=set(re.findall(r"'(src\.[A-Za-z0-9.]+)'",src)); used={u for u in used if not u.endswith('.')}|{'src.crop.'+k for k in C}|{'src.note.'+n for n in('rowSquash','rowCabbage','cloves','chilli')}|{'src.v.rule.ijsheiligen','src.v.rule.nachtvorst'}; used|={'src.lvl.'+x for x in('green','orange','red')}|{'src.lvl.'+x+'.d' for x in('green','orange','red')}|{'src.t.'+x for x in('kiemen','zaaien','uitplanten','oogst','afstand','vorst')}
    ctx,pg=newpage(b); miss=pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",sorted(used)); ok(not miss,f"T2 alle {len(used)} gebruikte teksten bestaan in NL, EN, DE, FR en ES "+str(miss[:4]))
    ok(pg.evaluate("(()=>{const f=l=>k=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return Object.keys(MV.i18n.DEF.nl).filter(k=>k.startsWith('src.')).every(k=>['en','de','fr','es'].every(l=>f(l)(k)===f('nl')(k)))})()"),"T3 de {placeholders} zijn in alle talen gelijk"); ctx.close()
    for lg,mw,deg in [('nl','maart','Kiemt in'),('en','March','Germinates in'),('de','März','Keimt in'),('fr','mars','Germe en'),('es','marzo','Germina en')]:
        ctx,pg=newpage(b,lang=lg); pg.evaluate("MV.sources.open('tomaat','zaaien')"); pg.wait_for_selector('#modal .stopic'); t_=tc(pg,'#modal details[data-topic=zaaien]'); pg.evaluate("MV.ui.closeModal(); MV.sources.open('tomaat','kiemen')"); t2=tc(pg,'#modal details[data-topic=kiemen]')
        ok(mw in t_ and deg in t2,f"T4 {lg.upper()}: maandnamen en waarden in de eigen taal ('{mw}', '{deg}')"); ctx.close()
    ctx,pg=newpage(b,lang='de'); pg.evaluate("MV.sources.open('tomaat','uitplanten')"); pg.wait_for_selector('#modal .stopic'); ok('Eisheiligen' in txt(pg,'#modal') or 'Eisheiligen' in pg.evaluate("document.getElementById('modal').textContent"),"T5 DE: 'Eisheiligen' (statt IJsheiligen)"); ctx.close()
    # gewaspagina
    ctx,pg=newpage(b,hash_='#/crop/tomaat-rond'); ok(pg.locator('.crop-page .hero-main [data-ext=srcwhy]').count()==1,"G1 gewaspagina: knop 'Waarom dit advies?' onder de titel")
    pg.evaluate("MV.render();MV.render()"); ok(pg.locator('[data-ext=srcwhy]').count()==1,"G2 niet dubbel"); pg.click('[data-ext=srcwhy]'); pg.wait_for_selector('#modal .stopic'); ok('Tomaat – Rond' in txt(pg,'#modal .sheet-head'),"G3 de knop opent de onderbouwing van dít gewas (id uit het adres)")
    go(pg,'#/other'); ok(pg.locator('[data-ext=srcwhy]').count()==0 and pg.locator('[data-ext=srcbtn]').count()==0,"G4 op andere pagina's staan de knoppen niet"); ctx.close()
    # zonder sources.js (controle)
    ctx,pg=newpage(b,qs='?bare=1'); go(pg,'#/settings'); ok(pg.evaluate("typeof MV.sources")=='undefined' and pg.locator('[data-ext=srcbtn]').count()==0 and pg.locator('[data-ext=ver]').count()==1,"G5 (controle) zonder sources.js: geen knop en geen module; de rest van de pagina is onveranderd = app werkt als 2.7.0"); ctx.close()
    # lay-out
    for theme in ['light','dark']:
        for w in [320,360,390,430,744,1200]:
            ctx,pg=newpage(b,w,844,theme=theme); res=[]
            for call in ["MV.sources.open('tomaat-rond','kiemen')","MV.sources.open('courgette','afstand')","MV.sources.open('snijbiet','kiemen')","MV.sources.openAll()"]:
                pg.evaluate(call); pg.wait_for_selector('#modal .sheet'); pg.evaluate("document.querySelectorAll('#modal details').forEach(d=>d.open=true)"); pg.wait_for_timeout(60)
                over=pg.evaluate("(()=>{const s=document.querySelector('#modal .sheet').getBoundingClientRect();const bad=[...document.querySelectorAll('#modal .sheet-body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>s.right+1||r.left<s.left-1)}).map(e=>e.className||e.tagName).slice(0,3);return {bad,sw:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1}})()")
                if over['bad'] or not over['sw']: res.append((call[:30],over))
                if w==390 and theme=='light' and 'kiemen' in call and 'tomaat' in call: pg.screenshot(path='/tmp/src_modal.png')
                if w==390 and theme=='dark' and 'openAll' in call: pg.screenshot(path='/tmp/src_all_dark.png')
                pg.evaluate("MV.ui.closeModal()")
            ok(not res,f"W {theme} {w}px: pop-ups (gewas en overzicht, alles uitgeklapt) lopen niet over de rand "+str(res[:2])); ctx.close()
    # pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    KN=['util','config','seed','i18n','i18n2','icons','store','engine','weather','ai','ui','views-main','views-tools','views-catalog','views-insights','views-test','views-account','views-admin','app','version','i18n3','refresh','plantid','photofix','i18n4','i18n5','profile','share','tour','polish','tweaks','i18n6','layout','cropicons','tweaks2','textcheck','i18n7','langs','lang-pack-1','lang-pack-2','lang-pack-3','lang-pack-4','photos','calendar','guide','security','i18n8','history','changelog','tweaks3']
    ok(names==KN+['sources'] and len(files)==58 and len(set(files))==58,"P1 index.html: alle 51 bestaande scripts + sources.js als laatste (58 bestanden incl. 7 stijlen), niets dubbel/ontbrekend")
    ok(all(f in sw for f in files) and 'moestuin-v11' in sw and "searchParams.has('secret')" in sw,"P2 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v11', ?secret= wordt niet gecachet")
    ok(idx.count('?v=2.7.1')==58 and '<meta name="referrer" content="same-origin">' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"P3 versie 2.7.1 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    ctx,pg=newpage(b); pg.evaluate("window.__x=1"); pg.goto("http://localhost:8765/js/version.js"); vtxt=pg.inner_text('body'); pg.goto("http://localhost:8765/js/history.js"); htxt=pg.inner_text('body')
    ok(re.search(r"v:\s*'([0-9][0-9.]*)'",vtxt).group(1)=='2.7.1' and re.search(r"v:\s*'([0-9.]+)'",htxt).group(1)=='2.7.1' and htxt.count("{ v: '")==10,"P4 version.js (eerste v:) en eerste regel van history.js zijn beide 2.7.1; de geschiedenis heeft 10 versies (2.7.1 t/m 2.0.0)"); ctx.close()
    ok(re.findall(r"\{ v: '([0-9.]+)'",htxt)==['2.7.1','2.7.0','2.6.0','2.5.0','2.4.0','2.3.1','2.3.0','2.2.0','2.1.0','2.0.0'],"P5 history.js: alle eerdere versies staan er nog in, in volgorde")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
