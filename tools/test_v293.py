# Test 2.9.3: 'Nieuwe plant' als eerste (Home), Kennis aanvullen (audit + aanvullen uit bronnen), verzoekenkaart onder de tabbladen, pakket.
# De testomgeving bootst Home/Mijn tuin/Beheer na zoals op de screenshots van de gebruiker; het is NIET de echte app.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,qs='',lang='nl',theme='light',w=1000,h=900,hash_='#/home',pre=''):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h})
    ctx.add_init_script(f"if(!sessionStorage.getItem('i')){{sessionStorage.setItem('i','1');localStorage.clear();}}localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');{pre}")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+('?'+qs if qs else '')+hash_); pg.wait_for_selector("#view"); pg.wait_for_timeout(350); return ctx,pg
def go(pg,h,w=300): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def txt(pg,sel): return pg.inner_text(sel)
def kids(pg,sel='.plant-row'): return pg.evaluate("(s)=>[...document.querySelector(s).children].map(e=>(e.dataset.ext||'')+'|'+e.getAttribute('href')+'|'+e.textContent.trim().replace(/\\s+/g,' '))",sel)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ============================================================ A. Home: Nieuwe plant als eerste
    ctx,pg=newpage(b,'bare=1'); k=kids(pg); ok(len(k)==9 and 'pc-add' in pg.evaluate("document.querySelector('.plant-row').lastElementChild.className") and '#/start' in k[-1],"A0 (controle) zonder 2.9.3 staat de kaart 'Nieuwe plant' helemaal achteraan (laatste van 9 kaarten), zoals op je screenshot"); pg.screenshot(path='/tmp/h_before.png'); ctx.close()
    ctx,pg=newpage(b); k=kids(pg)
    ok(len(k)==9 and k[0].startswith('phadd|#/start|') and 'Nieuwe plant' in k[0],"A1 bestaande kaart 'Nieuwe plant' staat nu als EERSTE (van nog steeds 9 kaarten: niet gekopieerd): "+k[0])
    ok(not any('#/start' in x for x in k[1:]) and [x.split('|')[2] for x in k[1:4]]==['Coucougoooo','Andijvie','Tommie'],"A2 de plantkaarten staan er in dezelfde volgorde achter (Coucougoooo, Andijvie, Tommie …) en er is geen tweede 'nieuwe plant'-kaart")
    ok(pg.evaluate("document.querySelector('.plant-row').scrollLeft")==0,"A3 de rij staat helemaal links, dus de kaart is zichtbaar")
    ok(pg.evaluate("document.querySelector('.plant-row a').dataset.ext")=='phadd' and pg.evaluate("document.activeElement===document.body")and pg.evaluate("(()=>{const l=[...document.querySelectorAll('#view a')];return l.findIndex(a=>a.closest('.plant-row'))===l.findIndex(a=>a.dataset.ext==='phadd')})()"),"A4 de kaart is ook de eerste in de tabvolgorde van de rij (toetsenbord/schermlezer)")
    pg.click('.plant-row a >> nth=0'); pg.wait_for_timeout(250); ok(pg.evaluate("location.hash")=='#/start',"A5 tikken op de kaart opent #/start (Nieuwe plant)"); go(pg,'#/home')
    pg.evaluate("MV.render();MV.render();MV.render()"); pg.wait_for_timeout(300); k=kids(pg); ok(len(k)==9 and k[0].startswith('phadd|') and sum(1 for x in k if x.startswith('phadd|'))==1,"A6 na herhaald tekenen: nog steeds één kaart, nog steeds eerst")
    ok(pg.evaluate("document.querySelector('.plant-row').children.length")==9 and pg.evaluate("document.querySelector('.chips.hscroll').children.length")==7 and 'Prei' in txt(pg,'.chips.hscroll a'),"A7 de rij met oogst-chips ('In december', ook horizontaal scrollbaar) blijft ongemoeid (7 chips)"); ctx.close()
    ctx,pg=newpage(b,'noadd=1'); k=kids(pg)
    ok(len(k)==9 and k[0].startswith('phadd|#/start|') and 'Nieuwe plant' in k[0],"A8 staat er géén 'nieuwe plant'-kaart in de rij, dan wordt er één gemaakt en vooraan gezet (8 planten + 1 = 9)")
    ok(pg.evaluate("document.querySelector('.plant-row a').className")=='pcard ph-add' and pg.evaluate("document.querySelector('.plant-row a').getAttribute('aria-label')")=='Nieuwe plant toevoegen',"A9 de gemaakte kaart krijgt dezelfde klasse als de plantkaarten (zelfde maat) + stippellijn-opmaak, en een label voor schermlezers: 'Nieuwe plant toevoegen'")
    h=pg.evaluate("(()=>{const r=[...document.querySelectorAll('.plant-row > *')].map(e=>Math.round(e.getBoundingClientRect().height));return [r[0],r[1]]})()"); ok(abs(h[0]-h[1])<=2,f"A10 dezelfde hoogte als de plantkaarten ({h[0]} / {h[1]} px)")
    ok(pg.evaluate("getComputedStyle(document.querySelector('.ph-add')).borderStyle")=='dashed' and pg.evaluate("getComputedStyle(document.querySelector('.ph-add .ph-add-ic')).width")=='46px',"A11 opmaak: stippellijn en een ronde plus-knop van 46 px"); pg.screenshot(path='/tmp/h_after.png'); ctx.close()
    ctx,pg=newpage(b,'plants=0'); ok(pg.locator('[data-ext=phadd]').count()==0 and 'Nog geen planten' in txt(pg,'#view'),"A12 zonder planten (lege toestand) verandert er niets en komt er geen kaart bij; geen fout"); ctx.close()
    for lg,lab,aria in [('en','New plant','Add a new plant'),('de','Neue Pflanze','Neue Pflanze hinzufügen'),('fr','Nouvelle plante','Ajouter une nouvelle plante'),('es','Nueva planta','Añadir una planta nueva')]:
        ctx,pg=newpage(b,'noadd=1',lang=lg); ok(pg.evaluate("document.querySelector('.ph-add-t').textContent")==lab and pg.evaluate("document.querySelector('.ph-add').getAttribute('aria-label')")==aria,f"A13 {lg.upper()}: '{lab}' / '{aria}'"); ctx.close()
    ctx,pg=newpage(b,'noadd=1'); pg.evaluate("MV.i18n.lang='en'; MV.render()"); pg.wait_for_timeout(250); ok(pg.evaluate("document.querySelector('.ph-add-t').textContent")=='New plant' and len(kids(pg))==9,"A14 taal wisselen: de kaart krijgt de nieuwe taal, nog steeds één kaart"); ctx.close()
    ctx,pg=newpage(b,'tile=1',hash_='#/garden'); pg.wait_for_timeout(250); k=pg.evaluate("[...document.querySelector('.grid').children].map(e=>e.getAttribute('href')+'|'+e.textContent.trim())"); ok(k[0]=='#/start|+ Nieuwe plant' and len(k)==6,"A15 Mijn tuin: een kaart 'Nieuwe plant' in het raster staat nu ook eerst (van 6)")
    ok(pg.evaluate("document.querySelector('.title-row .btn').getAttribute('href')")=='#/start' and pg.locator('.title-row .btn').count()==1,"A16 de knop rechtsboven bij de titel blijft zoals hij was"); ctx.close()
    ctx,pg=newpage(b,hash_='#/garden'); ok(pg.locator('.grid a').count()==5 and pg.evaluate("[...document.querySelector('.grid').children].every(e=>e.getAttribute('href').startsWith('#/plant/'))"),"A17 Mijn tuin zonder tegel: niets toegevoegd, niets verplaatst"); ctx.close()
    n0=0
    for theme in ['light','dark']:
        for w in [320,390,744,1000,1280]:
            ctx,pg=newpage(b,'noadd=1',theme=theme,w=w,h=800); r=pg.evaluate("(()=>{const sc=document.querySelector('.plant-row');const a=sc.firstElementChild;const ar=a.getBoundingClientRect(),sr=sc.getBoundingClientRect();return {first:a.dataset.ext==='phadd',vis:ar.left>=sr.left-1&&ar.right<=sr.right+1,w:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1}})()")
            if not (r['first'] and r['vis'] and r['w']): n0+=1; print('   ',theme,w,r)
            ctx.close()
    ok(n0==0,"A18 op 320–1280 px, licht en nacht: de kaart staat eerst, is zichtbaar en veroorzaakt geen horizontale scroll van de pagina")
    # ============================================================ B. Beheer: kaart onder de tabbladen
    ctx,pg=newpage(b,'admin=1&bare=1',hash_='#/admin'); o=pg.evaluate("[...document.querySelectorAll('#view .page > *')].map(e=>e.dataset.ext||e.id||e.className.split(' ')[0])"); ok(o[0]=='ctadmin' and o.index('ctadmin')<o.index('title-row'),"B0 (controle) zonder 2.9.3 staat 'Verzoeken van gebruikers' BOVEN de titel Beheer, zoals op je screenshot: "+str(o)); pg.screenshot(path='/tmp/b_before.png'); ctx.close()
    ctx,pg=newpage(b,'admin=1',hash_='#/admin'); o=pg.evaluate("[...document.querySelectorAll('#view .page > *')].map(e=>e.dataset.ext||e.id||e.className.split(' ')[0])")
    ok(o==['title-row','btn-row','admintabs','ctadmin','kennis','tabbody'],"B1 volgorde: titel, knoppen, tabbladen, dán 'Verzoeken van gebruikers', 'Kennis aanvullen', en de inhoud van het tabblad: "+str(o))
    pg.evaluate("MV.render();MV.render();MV.render()"); pg.wait_for_timeout(400); o2=pg.evaluate("[...document.querySelectorAll('#view .page > *')].map(e=>e.dataset.ext||e.id||e.className.split(' ')[0])"); ok(o2==o,"B2 na herhaald tekenen blijft de volgorde gelijk, geen dubbele kaarten"); pg.screenshot(path='/tmp/b_after.png'); ctx.close()
    ctx,pg=newpage(b,'admin=1&notabs=1',hash_='#/admin'); o=pg.evaluate("[...document.querySelectorAll('#view .page > *')].map(e=>e.dataset.ext||e.id||e.className.split(' ')[0])"); ok('kennis' in o and o.index('kennis')>=o.index('tabbody') or o.index('kennis')>0,"B3 vindt het geen tabbladen, dan komt de kennis-kaart onderaan (en niets crasht): "+str(o)); ctx.close()
    ctx,pg=newpage(b,'',hash_='#/admin'); pg.wait_for_timeout(300); ok(pg.locator('[data-ext=kennis]').count()==0,"B4 een gewone gebruiker (geen beheerder) ziet de kennis-kaart niet"); ctx.close()
    ctx,pg=newpage(b,'admin=1',hash_='#/admin'); ok('functies in de store die lijken op statistieken of logboeken' in txt(pg,'[data-ext=ctadmin] .note') and 'getStatsEmpty' in txt(pg,'[data-ext=ctadmin] .note') and 'loadStatsRows' in txt(pg,'[data-ext=ctadmin] .note'),"B5 de foutmelding krijgt een diagnoseregel met de gevonden store-functies: "+txt(pg,'[data-ext=ctadmin] .ct-diag')[:150])
    c=pg.evaluate("MV.kennis.candidates().map(x=>x.k)"); ok(c==['getStatsEmpty','fetchQueryBroken','loadLogHang','loadStatsRows'],"B6 alleen LEES-functies die op statistieken/logboeken lijken worden herkend; logQuery, removeLogRows (schrijven/verwijderen) en getVersion (geen statistiek) niet: "+str(c))
    pg.evaluate("window.__called=[]; MV.kennis.readTimeout=400"); r=pg.evaluate("MV.contrib.fetchAll()"); called=pg.evaluate("window.__called")
    ok(r is None and 'removeLogRows' not in called and 'getVersion' not in called,"B7 zonder goede lezer (statistieken leeg) blijft het 'niet op te halen'; er wordt NOOIT een schrijf-/verwijderfunctie aangeroepen: "+str(called))
    ctx.close()
    ctx,pg=newpage(b,'admin=1&stats=ok',hash_='#/admin'); pg.evaluate("window.__called=[]; MV.kennis.readTimeout=400"); import time; t0=time.time(); r=pg.evaluate("MV.contrib.fetchAll()"); dt=time.time()-t0; called=pg.evaluate("window.__called")
    ok(r and len(r)==2 and r[0]['result']['name']=='Okra' and called==['getStatsEmpty','fetchQueryBroken','loadLogHang','loadStatsRows'],f"B8 de lezer probeert ze één voor één: leeg → overgeslagen, gooit fout → overgeslagen, hangt (400 ms time-out) → overgeslagen, dan 'loadStatsRows' levert de verzoeken ({dt:.1f} s): "+str(called))
    ok(dt<3,"B9 een functie die nooit antwoordt houdt de pagina niet op (time-out)"); ctx.close()
    ctx,pg=newpage(b,'admin=1&nostore=1',hash_='#/admin'); ok(pg.evaluate("MV.kennis.candidates().length")==0 and 'geen' in txt(pg,'[data-ext=ctadmin] .ct-diag'),"B10 geen passende functies in de store: diagnose zegt 'geen'"); ctx.close()
    ctx,pg=newpage(b,'admin=1&nocontrib=1',hash_='#/admin'); ok(pg.locator('[data-ext=kennis]').count()==1,"B11 zonder contrib.js werkt de kennis-kaart gewoon (geen fout)"); ctx.close()
    # ============================================================ C. Kennis: afleiden uit bronnen
    ctx,pg=newpage(b,'admin=1&noload=1',hash_='#/home'); pg.evaluate("MV.store.loadPublic()"); pg.wait_for_timeout(100)
    d=pg.evaluate("MV.kennis.derive(MV.store.crop('tomaat-rond'))")
    ok(d['tip']['nl']=='Uit de bronnen (4): kiemt in 6–14 dagen; optimale kiemtemperatuur 18–29 °C; zaaidiepte 0,6 cm; plantafstand 50–60 cm.',"C1 tomaat (NL): "+d['tip']['nl'])
    ok(d['tip']['en']=='From the sources (4): germinates in 6–14 days; optimal germination temperature 18–29 °C; sowing depth 0.6 cm; plant spacing 50–60 cm.' and '0.6' in d['tip']['en'],"C2 tomaat (EN): punt als decimaalteken: "+d['tip']['en'])
    ok(d['harvest_tip']['nl']=='Uit de bronnen (2): oogst juli–oktober; ongeveer 85 dagen tot oogst.',"C3 oogsttip tomaat: "+d['harvest_tip']['nl'])
    ok('kiemt in 1' not in d['tip']['nl'] and '1–2' not in d['tip']['nl'] and '(4)' in d['tip']['nl'],"C4 een bron die alleen 'in algemene zin' steunt (q:1, met d 1–2) telt niet mee: niet in de cijfers en niet in het aantal bronnen (4 echte bronnen, niet 5)")
    ok(pg.evaluate("MV.kennis.derive(MV.store.crop('boerenkool')).harvest_tip.nl")=='Uit de bronnen (1): oogst oktober–maart.',"C5 oogstmaanden over de jaarwisseling (10 t/m 3) → 'oktober–maart': "+pg.evaluate("MV.kennis.derive(MV.store.crop('boerenkool')).harvest_tip.nl"))
    ok(pg.evaluate("MV.kennis.derive(MV.store.crop('sla-boter')).harvest_tip.nl")=='Uit de bronnen (3): oogst mei–oktober; ongeveer 40–70 dagen tot oogst.',"C6 sla: maanden van twee bronnen samengevoegd (mei–oktober; [5,10] en [[5,6],[9,10]]) plus de weken-bron; 10 weken = 70 dagen telt mee (40–70): "+pg.evaluate("MV.kennis.derive(MV.store.crop('sla-boter')).harvest_tip.nl"))
    ok(pg.evaluate("MV.kennis.derive(MV.store.crop('sla-boter')).tip.nl")=='Uit de bronnen (5): kiemt in 4–10 dagen; optimale kiemtemperatuur 16–24 °C; zaaidiepte 0,5–1 cm; plantafstand 25–35 cm.',"C7 sla-tip: kiemdagen, temperatuur, diepte (0,5–1) en afstand (25–35) uit 5 verschillende bronnen")
    ok(pg.evaluate("MV.kennis.derive(MV.store.crop('radijs')).tip.nl")=='Uit de bronnen (2): kiemt in 3–10 dagen; optimale kiemtemperatuur 18–29 °C; plantafstand 3–5 cm; rijafstand 10 cm.',"C8 radijs: plantafstand én rijafstand")
    ok(pg.evaluate("MV.kennis.derive(MV.store.crop('courgette-groen'))")['tip']['nl'].startswith('Uit de bronnen (1): plantafstand 80–100 cm') and 'harvest_tip' not in pg.evaluate("MV.kennis.derive(MV.store.crop('courgette-groen'))"),"C9 courgette: alleen plantafstand bekend → alleen die zin; geen oogsttip (de enige oogstbron is 'algemeen' en telt niet)")
    ok(pg.evaluate("MV.kennis.derive(MV.store.crop('prei-herfst'))")is None and pg.evaluate("MV.kennis.derive(MV.store.crop('andijvie'))")is None and pg.evaluate("MV.kennis.derive(MV.store.crop('knoflook'))")is None,"C10 geen cijfers = geen tekst: prei (alleen algemene bronnen), andijvie en knoflook (geen bronnen) geven niets")
    # alle getallen in de afgeleide teksten komen uit de brongegevens
    allok=pg.evaluate("""(()=>{const bad=[];const nums=(o,s)=>{const w=JSON.stringify(o).replace(/"[a-z]+"/g,' ');(w.match(/\\d+(?:\\.\\d+)?/g)||[]).forEach(x=>s.add(+x))};
      ['tomaat-rond','sla-boter','radijs','wortel','boerenkool','courgette-groen'].forEach(id=>{const c=MV.store.crop(id);const k=MV.sources.keyOf(id);const src=new Set();const raw=MV.sources.data[k];Object.values(raw).forEach(arr=>arr.forEach(e=>{if(e[1].q)return;nums(e[1],src);(e[1].weeks||[]).forEach(w=>src.add(w*7));if(e[1].harvest)(e[1].harvest.flat?e[1].harvest.flat():e[1].harvest).forEach(m=>src.add(m))}));
        const d=MV.kennis.derive(c);['tip','harvest_tip'].forEach(f=>{if(!d[f])return;const t=d[f].en.replace(/\\(\\d+\\)/,'');(t.match(/\\d+(?:\\.\\d+)?/g)||[]).forEach(x=>{if(!src.has(+x))bad.push(id+':'+f+':'+x)})})});return bad})()""")
    ok(allok==[],"C11 elk getal in de afgeleide teksten (6 gewassen) komt voor in de brongegevens van dat gewas (maanden niet meegeteld: die zijn namen); niets verzonnen "+str(allok))
    ok(pg.evaluate("(()=>{const bad=[];MV.store.crops.forEach(c=>{const d=MV.kennis.derive(c);if(!d)return;['tip','harvest_tip'].forEach(f=>{if(d[f])Object.entries(d[f]).forEach(([l,v])=>{if(!/[.]$/.test(v)||/undefined|NaN|\\{|\\}/.test(v)||/[“”\"]/.test(v))bad.push(c.id+f+l)})})});return bad})()")==[],"C12 elke afgeleide tekst (5 talen) eindigt op een punt, zonder 'undefined', {…} of aanhalingstekens (Tekstcontrole-proof)")
    ok(pg.evaluate("MV.kennis.derive(MV.store.crop('tomaat-rond')).tip.de")=='Aus den Quellen (4): keimt in 6–14 Tagen; optimale Keimtemperatur 18–29 °C; Saattiefe 0,6 cm; Pflanzabstand 50–60 cm.' and pg.evaluate("MV.kennis.derive(MV.store.crop('tomaat-rond')).tip.fr").startswith('D’après les sources (4) : germe en 6–14 jours') and pg.evaluate("MV.kennis.derive(MV.store.crop('tomaat-rond')).harvest_tip.es")=='Según las fuentes (2): cosecha julio–octubre; unos 85 días hasta la cosecha.',"C13 DE/FR/ES: eigen taal, eigen maandnamen")
    ctx.close()
    # ============================================================ D. aanvullen: alleen lege velden
    ctx,pg=newpage(b,'admin=1'); B=lambda id,f='tip': pg.evaluate("([i,f])=>JSON.parse(JSON.stringify(MV.store.crop(i)[f]===undefined?null:MV.store.crop(i)[f]))",[id,f])
    t=B('tomaat-rond'); ok(t['nl'].startswith('Uit de bronnen (4)') and t['en']=='Tip EN al aanwezig' and 'de' not in t,"D1 tomaat: NL was leeg → aangevuld; EN had al een tekst → NIET aangeraakt; DE/FR/ES niet toegevoegd (EN was er al): "+json.dumps(t,ensure_ascii=False)[:120])
    t=B('sla-boter'); ok(all(t[l].startswith(('Uit de bronnen','From the sources','Aus den Quellen','D’après','Según')) for l in ['nl','en','de','fr','es']),"D2 sla-boter had helemaal geen tip → NL, EN, DE, FR en ES aangevuld")
    ok(B('courgette-groen')['nl']=='Alleen NL aanwezig' and B('courgette-groen')['en'].startswith('From the sources (1): plant spacing 80–100 cm') and 'de' not in B('courgette-groen'),"D3 courgette: NL aanwezig (blijft), EN leeg → aangevuld; geen DE/FR/ES")
    ok(B('wortel')['nl']=='Tip Wortel' and B('wortel')['en']=='Tip Carrot' and B('wortel','harvest_tip')['nl']=='Oogsttip Wortel',"D4 wortel had alles: niets veranderd (ook al zijn er bronnen)")
    ok(B('radijs','harvest_tip')['nl'].startswith('Uit de bronnen (1): oogst april–oktober; ongeveer 28–42 dagen tot oogst') and B('radijs')['nl']=='Tip Radijs',"D5 radijs: ontbrekende oogsttip aangevuld (4–6 weken = 28–42 dagen), bestaande tip behouden")
    ok(B('boerenkool')['nl'].startswith('Uit de bronnen (1): kiemt in 3–10 dagen') and B('boerenkool','harvest_tip')['nl']=='Uit de bronnen (1): oogst oktober–maart.',"D6 boerenkool: een leeg object ({}) telt als leeg en wordt aangevuld")
    ok(B('andijvie')['nl']=='Tip Andijvie' and B('knoflook')['nl']=='Tip Knoflook',"D7 gewassen zonder bronnen: tips ongemoeid")
    ok(pg.evaluate("MV.store.crop('mijn-gewas').tip===undefined && MV.store.crop('uit').tip===undefined"),"D8 een eigen gewas van een gebruiker en een uitgeschakeld gewas worden niet aangevuld")
    ok(pg.evaluate("window.__saves.length")==0,"D9 er is niets naar de database geschreven (geen saveCrop/logQuery aangeroepen)")
    n=pg.evaluate("MV.kennis.fill()"); ok(n==0,"D10 nogmaals aanvullen verandert niets (idempotent): "+str(n))
    n1=pg.evaluate("Object.values(MV.kennis.filled).reduce((a,x)=>a+x.length,0)"); pg.evaluate("MV.kennis.run();MV.kennis.run()"); ok(pg.evaluate("Object.values(MV.kennis.filled).reduce((a,x)=>a+x.length,0)")==n1,f"D11 de teller van aangevulde velden blijft gelijk ({n1})")
    pg.evaluate("MV.store.loadPublic()"); pg.wait_for_timeout(100); ok(B('sla-boter')['nl'].startswith('Uit de bronnen') and B('tomaat-rond')['nl'].startswith('Uit de bronnen'),"D12 na het opnieuw laden van de gewassen uit de database wordt automatisch opnieuw aangevuld (de database zelf is niet gewijzigd)"); ctx.close()
    ctx,pg=newpage(b,'admin=1',pre="localStorage.setItem('mv.kennis.off','1');"); ok(pg.evaluate("MV.store.crop('sla-boter').tip===undefined") and pg.evaluate("MV.kennis.enabled()")==False,"D13 uitgezet (mv.kennis.off=1): niets aangevuld"); ctx.close()
    ctx,pg=newpage(b,'admin=1&nosources=1'); ok(pg.evaluate("MV.store.crop('sla-boter').tip===undefined") and pg.evaluate("MV.kennis.audit().n")==24,"D14 zonder js/sources.js: niets aangevuld, de audit werkt wel (24 gewassen)"); ctx.close()
    # ============================================================ E. audit
    ctx,pg=newpage(b,'admin=1',pre="localStorage.setItem('mv.kennis.off','1');"); a=pg.evaluate("MV.kennis.audit()"); row=lambda id: [r for r in a['rows'] if r['id']==id][0]; mf=lambda id: sorted(f"{m['f']}.{m['l']}" if 'l' in m else m['f'] for m in row(id)['missing'])
    ok(a['n']==24 and 'mijn-gewas' not in [r['id'] for r in a['rows']] and 'uit' not in [r['id'] for r in a['rows']],"E1 24 gewassen in de audit (22 groenten + 2 struiken); het eigen gewas van een gebruiker en het uitgeschakelde gewas doen niet mee")
    ok(a['textFields']==['intro','tip','harvest_tip','use'],"E2 tekstvelden: de drie vaste (intro, tip, harvest_tip) + 'use' dat de audit zelf als veld herkent (bij ≥ 30% van de gewassen ingevuld): "+str(a['textFields']))
    ok(mf('tomaat-rond')==['tip.nl'] and mf('sla-boter')==['tip.en','tip.nl'] and mf('radijs')==['harvest_tip.en','harvest_tip.nl'] and mf('andijvie')==['intro.en','intro.nl'] and mf('courgette-groen')==['tip.en'],"E3 ontbrekende teksten per taal: tomaat tip.nl; sla tip nl+en; radijs oogsttip; andijvie intro; courgette tip.en")
    ok(mf('bloemkool')==['germ_days'] and mf('knoflook')==['harvest'] and mf('bieslook')==['months'] and mf('dille')==['problems'] and mf('prei-herfst')==['spacing'] and mf('spinazie')==['use.en','use.nl'],"E4 overige velden: kiemdagen 0 (bloemkool), geen oogstmaanden (knoflook), geen zaai-/plantmaanden (bieslook), geen plagen (dille), geen plantafstand (prei), 'use' leeg (spinazie)")
    ok(mf('framboos')==[] and mf('blauwe-bes')==[],"E5 struiken (geen zaaimaanden, wel plantmaanden, 540 dagen) worden niet ten onrechte gemeld")
    ok(a['ok']==a['n']-len([r for r in a['rows'] if r['missing']]) and a['miss']==sum(len(r['missing']) for r in a['rows']) and a['fx']==0,f"E6 totalen kloppen: {a['ok']} van {a['n']} compleet, {a['miss']} velden missen, {a['fx']} aangevuld (uit)")
    ctx.close()
    ctx,pg=newpage(b,'admin=1'); a=pg.evaluate("MV.kennis.audit()"); row=lambda id: [r for r in a['rows'] if r['id']==id][0]
    ok(not row('tomaat-rond')['missing'] and not row('sla-boter')['missing'] and not row('radijs')['missing'] and not row('boerenkool')['missing'] and not row('courgette-groen')['missing'],"E7 na het aanvullen missen tomaat, sla, radijs, boerenkool en courgette niets meer")
    ok([x['f'] for x in row('andijvie')['missing']]==['intro','intro'] and not row('andijvie')['sourced'] and row('prei-herfst')['missing'][0]['f']=='spacing',"E8 wat niet uit bronnen kan blijft gemeld: andijvie (geen bron), prei (alleen algemene bronnen, plantafstand mist)")
    ok(a['fx']>=14 and a['ok']>=9,f"E9 na aanvullen: {a['ok']} van {a['n']} compleet, {a['fx']} velden aangevuld, {a['miss']} missen nog")
    pg.evaluate("window.__saves=[]; MV.kennis.audit(); MV.kennis.report(); MV.kennis.missingJson()"); ok(pg.evaluate("window.__saves.length")==0,"E10 audit, rapport en JSON schrijven niets"); ctx.close()
    # ============================================================ F. de kaart in Beheer
    ctx,pg=newpage(b,'admin=1',hash_='#/admin'); pg.wait_for_selector('[data-ext=kennis]'); k=pg.evaluate("document.querySelector('[data-ext=kennis]')")
    ok(pg.evaluate("document.querySelector('[data-ext=kennis]').tagName")=='DETAILS' and pg.evaluate("document.querySelector('[data-ext=kennis]').open")==False,"F1 de kaart is standaard ingeklapt (past onder de tabbladen zonder ruimte te kosten)")
    s=txt(pg,'[data-ext=kennis] summary'); ok('Kennis aanvullen' in s and re.search(r'\d+/24 compleet',s),"F2 kop met badge: "+s.replace('\n',' '))
    pg.click('[data-ext=kennis] summary'); pg.wait_for_timeout(100); m=txt(pg,'[data-ext=kennis]')
    ok('Er wordt niets naar de database geschreven' in m and 'velden aangevuld uit bronnen' in m and 'Vastleggen in de database kan per gewas in Beheer → Groenten' in m,"F3 uitleg: niets naar de database, hoeveel aangevuld, en hoe je het vastlegt (Beheer → Groenten)")
    ok(pg.locator('[data-ext=kennis] .kn-fields .chip').count()>=4 and 'Introductie' in txt(pg,'[data-ext=kennis] .kn-fields') and 'Plantafstand' in txt(pg,'[data-ext=kennis] .kn-fields'),"F4 per veld een teller (Introductie, Plantafstand, …)")
    pg.click('[data-ext=kennis] .kn-list >> nth=0 >> summary'); pg.wait_for_timeout(80); ok('Andijvie' in txt(pg,'[data-ext=kennis] .kn-list >> nth=0') and 'geen bron' in txt(pg,'[data-ext=kennis] .kn-list >> nth=0') and 'Introductie (nl, en)' in txt(pg,'[data-ext=kennis] .kn-list >> nth=0'),"F5 lijst 'Gewassen met ontbrekende kennis': andijvie met 'Mist nog: Introductie (nl, en)' en het label 'geen bron'")
    pg.click('[data-ext=kennis] .kn-list >> nth=1 >> summary'); ok('Aangevuld uit bronnen: Tip (nl)' in txt(pg,'[data-ext=kennis] .kn-list >> nth=1') and 'Tomaat' in txt(pg,'[data-ext=kennis] .kn-list >> nth=1'),"F6 lijst 'Aangevulde gewassen': tomaat → 'Aangevuld uit bronnen: Tip (nl)'")
    pg.evaluate("window.__clip='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async(t)=>{window.__clip=t}},configurable:true})"); pg.click('[data-act=knCopy]'); pg.wait_for_timeout(100); clip=pg.evaluate("window.__clip")
    ok(clip.startswith('Kennis aanvullen v2.9.3 – ') and '- Andijvie (andijvie)' in clip and 'geen bron' in clip and 'Tomaat – Rond (tomaat-rond)' in clip and any('Rapport gekopieerd' in x for x in pg.evaluate("window.__toasts")),"F7 'Kopieer rapport': platte tekst met versie, totalen en per gewas wat mist en wat is aangevuld")
    pg.click('[data-act=knCopyJson]'); pg.wait_for_timeout(100); j=json.loads(pg.evaluate("window.__clip")); ok(isinstance(j,list) and all({'id','name','species','sourced','missing'}<=set(x) for x in j) and [x for x in j if x['id']=='andijvie'][0]['missing']==['intro.nl','intro.en'] and not [x for x in j if x['id']=='tomaat-rond'] and any('gewassen gekopieerd (JSON)' in x for x in pg.evaluate("window.__toasts")),"F8 'Kopieer ontbrekend (JSON)': geldige JSON met id, naam, soort, of er een bron is en wat mist; alleen gewassen die nog iets missen ("+str(len(j))+")")
    ok('Aanvullen uit bronnen: aan' in txt(pg,'[data-act=knToggle]'),"F9 schakelaar 'Aanvullen uit bronnen: aan'")
    pg.click('[data-act=knToggle]'); pg.wait_for_load_state(); pg.wait_for_selector('[data-ext=kennis]'); pg.wait_for_timeout(300); ok(pg.evaluate("localStorage.getItem('mv.kennis.off')")=='1' and pg.evaluate("MV.store.crop('sla-boter').tip===undefined"),"F10 uitzetten: voorkeur onthouden, pagina herladen, niets meer aangevuld")
    pg.click('[data-ext=kennis] summary'); ok('Aanvullen uit bronnen: uit' in txt(pg,'[data-act=knToggle]'),"F11 de knop zegt nu 'uit'"); pg.click('[data-act=knToggle]'); pg.wait_for_load_state(); pg.wait_for_timeout(300); ok(pg.evaluate("localStorage.getItem('mv.kennis.off')")is None and pg.evaluate("MV.store.crop('sla-boter').tip!==undefined"),"F12 weer aanzetten werkt"); ctx.close()
    ctx,pg=newpage(b,'admin=1',hash_='#/admin'); pg.click('[data-ext=kennis] summary'); pg.evaluate("MV.render()"); pg.wait_for_timeout(300); ok(pg.locator('[data-ext=kennis]').count()==1,"F13 opnieuw tekenen: één kaart"); ctx.close()
    # ============================================================ G. teksten
    ctx,pg=newpage(b); keys=pg.evaluate("MV.i18n13.keys")
    ok(len(keys)==39 and pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",keys)==[],f"G1 alle {len(keys)} teksten bestaan in NL, EN, DE, FR en ES")
    ok(pg.evaluate("(ks)=>ks.every(k=>{const f=l=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return ['en','de','fr','es'].every(l=>f(l)===f('nl'))})",keys),"G2 {placeholders} in alle 5 talen gelijk")
    ok(not [k for k in keys if re.search(r'[“”"]',pg.evaluate("MV.i18n.DEF.nl['%s']"%k))] and all(re.search(r'[.!?)…]$',pg.evaluate("MV.i18n.DEF.nl['%s']"%k)) for k in keys if len(pg.evaluate("MV.i18n.DEF.nl['%s']"%k))>60),"G3 geen aanhalingstekens; lange teksten eindigen op een leesteken (Tekstcontrole-proof)")
    src=open(os.path.join(ROOT,'js','kennis.js'),encoding='utf-8').read()+open(os.path.join(ROOT,'js','homeadd.js'),encoding='utf-8').read(); used={k for k in re.findall(r"t\(\s*'((?:kn|ph)\.[A-Za-z0-9._]+)'",src) if not k.endswith('.')}|{'kn.field.'+f for f in('intro','tip','harvest_tip','germ_days','harvest_days','months','harvest','problems','spacing')}|{'kn.toggle.on','kn.toggle.off'}
    ok(pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",sorted(used))==[],f"G4 alle {len(used)} sleutels die de nieuwe bestanden gebruiken bestaan in 5 talen")
    for lg,w in [('en','Complete the knowledge'),('de','Wissen ergänzen'),('fr','Compléter les connaissances'),('es','Completar el conocimiento')]:
        ctx2,pg2=newpage(b,'admin=1',lang=lg,hash_='#/admin'); pg2.click('[data-ext=kennis] summary'); m=txt(pg2,'[data-ext=kennis]'); ok(w in txt(pg2,'[data-ext=kennis] summary') and 'Kennis aanvullen' not in m and 'compleet' not in m.lower().replace('completar','') and 'Vastleggen' not in m,f"G5 {lg.upper()}: kaart in de eigen taal ('{w}')"); ctx2.close()
    ctx.close()
    # ============================================================ H. opmaak
    bad=[]
    for theme in ['light','dark']:
        for w in [320,360,390,744,1280]:
            ctx,pg=newpage(b,'admin=1&stats=ok',theme=theme,w=w,h=900,hash_='#/admin'); pg.click('[data-ext=kennis] summary'); pg.click('[data-ext=kennis] .kn-list >> nth=0 >> summary'); pg.click('[data-ext=kennis] .kn-list >> nth=1 >> summary'); pg.wait_for_timeout(120)
            over=pg.evaluate("(()=>{const s=document.querySelector('[data-ext=kennis]').getBoundingClientRect();return [...document.querySelectorAll('[data-ext=kennis] *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>s.right+1||r.left<s.left-1)}).map(e=>e.className||e.tagName).slice(0,3)})()"); sw=pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
            if over or not sw: bad.append((theme,w,over))
            if w==390 and theme=='dark': pg.screenshot(path='/tmp/k_card.png')
            ctx.close()
    ok(not bad,"H1 kennis-kaart (alles uitgeklapt) en de verzoekenkaart lopen niet over de rand (320–1280 px, licht en nacht) "+str(bad[:3]))
    # ============================================================ I. pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    ok(names[-4:]==['ux-fix','i18n13','homeadd','kennis'] and len(files)==len(set(files))==75 and 'css/ext10.css' in files and names.index('sources')<names.index('kennis') and names.index('contrib')<names.index('kennis') and names.index('crops-extra')<names.index('kennis'),"I1 index.html: i18n13, homeadd en kennis laden als allerlaatste (na sources, crops-extra en contrib, zodat die ze kunnen aanvullen); 10 stijlen + 65 scripts = 75 bestanden (was 71), geen dubbelen")
    ok(all(f in sw for f in files) and 'moestuin-v17' in sw and "searchParams.has('secret')" in sw and 'icons/apple-touch-icon.png' in sw,"I2 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v17'")
    ok(idx.count('?v=2.9.3')==75 and 'name="referrer" content="same-origin"' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"I3 versie 2.9.3 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    vt=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); ht=open(os.path.join(ROOT,'js/history.js'),encoding='utf-8').read()
    ok(re.search(r"v:\s*'([0-9.]+)'",vt).group(1)=='2.9.3' and re.findall(r"\{ v: '([0-9.]+)'",ht)==['2.9.3','2.9.2','2.9.1','2.9.0','2.8.1','2.8.0','2.7.1','2.7.0','2.6.0','2.5.0','2.4.0','2.3.1','2.3.0','2.2.0','2.1.0','2.0.0'],"I4 version.js en history.js: 2.9.3 bovenaan, alle 15 eerdere versies aanwezig")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
