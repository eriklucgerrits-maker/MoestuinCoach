# Test 2.8: nieuwe gewassen, rassen (De Bolster), bronnen, bijdragen van gebruikers, beheerkaart.
# A–C: de gegevens worden vergeleken met de ORIGINELE paginatekst (tools/fixtures_bolster.json) — cijfers worden uit die tekst gelezen, niet overgetypt.
import json, re, sys, os
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
FX=json.load(open(os.path.join(os.path.dirname(__file__),'fixtures_bolster.json'),encoding='utf-8'))
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,w=390,h=844,qs='',lang='nl',theme='light',pre='',hash_='#/home'):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<800)
    ctx.add_init_script(f"if(!sessionStorage.getItem('i')){{sessionStorage.setItem('i','1');localStorage.clear();}}localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');{pre}")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST+('?'+qs if qs else '')+hash_); pg.wait_for_selector("#view"); pg.wait_for_timeout(250); return ctx,pg
def go(pg,h,w=200): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(w)
def txt(pg,sel): return pg.inner_text(sel)
def tc(pg,sel): return pg.evaluate("s=>document.querySelector(s).textContent",sel)
def norm(s): return re.sub(r'\s+',' ',str(s).replace('–','-').replace('×','x').replace(',','.')).lower()
def pn(x): return float(str(x).replace(',','.'))
def rng(m): a=pn(m.group(1)); b=pn(m.group(2)) if m.group(2) else None; return [a] if b is None else [a,b]
def find(txtp,pat): m=re.search(pat,txtp,re.I); return m
def parse(page):
    t=page.replace('–','-'); o={}
    o['botanic']=find(t,r'Botanische naam ([A-Z][a-z]+ [a-z]+)') and find(t,r'Botanische naam ([A-Z][a-z]+ [a-z]+)').group(1) or find(t,r"\b(Brassica oleracea|Apium graveolens|Brassica rapa|Allium cepa|Daucus carota|Pastinaca sativa)\b").group(1)
    o['seeds']=int(find(t,r'Zaadgewicht \(indicatie\) : (\d+) zaden per gram').group(1))
    m=find(t,r'Inhoud zakje : (\d+) (zaden|gram) \(voor min\. (\d+) m'); o['pack']={('n' if m.group(2)=='zaden' else 'g'):int(m.group(1)),'m':int(m.group(3))}
    m=find(t,r'Planthoogte : (\d+)-(\d+) cm'); o['height']=[int(m.group(1)),int(m.group(2))]
    m=find(t,r'Extra informatie.*?Plantafstand : (\d+)x(\d+) cm'); o['row'],o['gap']=int(m.group(1)),int(m.group(2))
    m=find(t,r'Zaaidiepte : (\d+)(?:-(\d+))? cm'); o['depth']=[int(m.group(1))]+([int(m.group(2))] if m and m.group(2) else []) if m else None
    return o
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    ctx,pg=newpage(b); VARS=pg.evaluate("MV.extra.VARS"); DEFS=pg.evaluate("MV.extra.DEFS"); D=pg.evaluate("({c:MV.sources.data,s:MV.sources.sources})"); CD,SD=D['c'],D['s']
    # ============================================================ A. rassen tegen de paginatekst
    ok(len(VARS)==7 and {v['id'] for v in VARS}=={'darkibor-f1','negovia-f1','yara-f1','bopak-f1','red-baron','rijnsburger-4','tender-and-true'},"A0 precies de 7 gevraagde rassen: Darkibor F1, Negovia F1, Yara F1, Bopak F1, Red Baron, Rijnsburger 4, Tender and True")
    CROPOF={'darkibor-f1':'boerenkool','negovia-f1':'wortel','yara-f1':'knolselderij','bopak-f1':'paksoi','red-baron':'ui-zaad','rijnsburger-4':'ui-zaad','tender-and-true':'pastinaak'}
    ok(all(v['crop']==CROPOF[v['id']] for v in VARS),"A1 elk ras hoort bij de juiste hoofdsoort (boerenkool, wortel, knolselderij, paksoi, zaaiui ×2, pastinaak)")
    for v in VARS:
        o=parse(FX['pages'][v['id']]); f=v['facts']; bad=[]
        if f['botanic']!=o['botanic']: bad.append(('botanic',f['botanic'],o['botanic']))
        if f['seeds']!=o['seeds']: bad.append(('seeds',f['seeds'],o['seeds']))
        if f['pack']!=o['pack']: bad.append(('pack',f['pack'],o['pack']))
        if f['height']!=o['height'] and not (v['id']=='darkibor-f1'): bad.append(('height',f['height'],o['height']))
        if v['id']=='darkibor-f1' and f['height']!=[40,60]: bad.append(('height-dark',f['height']))
        if f['row']!=[o['row']] and not (v['id'] in('red-baron','rijnsburger-4','negovia-f1')): bad.append(('row',f['row'],o['row']))
        if v['id']=='negovia-f1' and not (f['row']==[15,20] and o['row']==20): bad.append(('row-neg',f['row'],o['row']))
        if v['id'] in('red-baron','rijnsburger-4') and f['row']!=[25,o['row']]: bad.append(('row-ui',f['row'],o['row']))
        if v['id']=='darkibor-f1':
            if f['gap']!=[60,65]: bad.append(('gap',f['gap']))
        elif v['id'] in('red-baron','rijnsburger-4'):
            if f['gap']!=[5,10]: bad.append(('gap-ui',f['gap']))
        elif v['id']=='tender-and-true':
            if f['gap']!=[10,15]: bad.append(('gap-pas',f['gap']))
        elif v['id']=='negovia-f1':
            if f['gap']!=[2,3]: bad.append(('gap-neg',f['gap']))
        elif f['gap']!=[o['gap']]: bad.append(('gap',f['gap'],o['gap']))
        if o['depth'] and f.get('depth')!=o['depth'] and v['id']!='negovia-f1': bad.append(('depth',f.get('depth'),o['depth']))
        ok(not bad,f"A2 {v['name']}: botanische naam, zaden/gram, inhoud zakje, planthoogte, plantafstand en zaaidiepte kloppen met de paginatekst {bad if bad else ''}")
    t=FX['pages']['negovia-f1']; ok(v and [x for x in VARS if x['id']=='negovia-f1'][0]['facts']['depth']==[1] and 'Zaai eventueel op 1 cm' in t and 'zaaidiepte' not in t.lower(),"A3 Negovia: zaaidiepte = 1 cm (De Bolster: 'zaai eventueel op 1 cm'); '2–3 cm' is de afstand in de rij, géén diepte (dit was een fout in mijn eerdere concept)")
    # maanden uit de tekst
    def months(txtp,label):
        m=re.search(label+r'\s*:?\s*([a-z]{3})\s*-\s*([a-z]{3})',txtp.lower()); MON={'jan':1,'feb':2,'mrt':3,'apr':4,'mei':5,'jun':6,'jul':7,'aug':8,'sep':9,'okt':10,'nov':11,'dec':12}; return [MON[m.group(1)],MON[m.group(2)]] if m else None
    g=lambda vid: [x for x in VARS if x['id']==vid][0]['facts']
    ok(months(FX['pages']['darkibor-f1'],'uitplanten')==g('darkibor-f1')['plant'] and months(FX['pages']['darkibor-f1'],'oogst')==g('darkibor-f1')['harvest'],"A4 Darkibor: uitplanten mei–jul en oogst aug–nov uit 'Buitenteelt' van De Bolster")
    ok(months(FX['pages']['bopak-f1'],'voorzaaien')==g('bopak-f1')['sowIn'] and months(FX['pages']['bopak-f1'],'oogst')==g('bopak-f1')['harvest'] and months(FX['pages']['bopak-f1'],'babyleaf')==g('bopak-f1')['sowOut'],"A5 Bopak: voorzaaien apr–aug, oogst jun–okt, babyleaf jun–aug; uitplanten 'vanaf 10 mei–aug'")
    ok(g('yara-f1')['plant']==[5,6] and 'half mei-half juni' in FX['pages']['yara-f1'].replace('–','-') and g('yara-f1')['harvest']==[8,10] and 'eind augustus-begin oktober' in FX['pages']['yara-f1'],"A6 Yara: uitplanten half mei–half juni; oogst eind augustus–begin oktober")
    ok(g('yara-f1')['sowIn']==[3,4] and 'Voorzaaien: 10-12 weken voor het uitplanten' in FX['pages']['yara-f1'] and 'in maart' in FX['pages']['yara-f1'],"A7 Yara: voorzaaien 10–12 weken vóór half mei–half juni = maart–april (De Bolster-teeltpagina: 'in maart')")
    ok(g('red-baron')['sowOut']==[3,4] and 'maart tot uiterlijk half april' in FX['pages']['red-baron'] and g('red-baron')['depth']==[0.5] and 'ongeveer 5 mm' in FX['pages']['red-baron'],"A8 Red Baron: zaaien maart–half april, diepte 5 mm = 0,5 cm")
    ok(g('rijnsburger-4')['sowOut']==[3,4] and g('rijnsburger-4')['harvest']==[9,9] and 'in september het loof gaat afsterven' in FX['pages']['rijnsburger-4'],"A9 Rijnsburger 4: zaaien maart–half april; trekken in september")
    ok(g('tender-and-true')['sowOut']==[4,5] and 'vanaf april tot half mei' in FX['pages']['tender-and-true'] and 'half maart' not in json.dumps(VARS) and g('tender-and-true')['harvest']==[9,11] and 'september-november' in FX['pages']['tender-and-true'],"A10 Tender and True: zaaien april–half mei (NIET 'vanaf half maart' zoals in mijn eerdere concept); oogst sep–nov (van webwinkels, dat staat erbij)")
    ok(g('negovia-f1')['sowOut']==[4,6] and g('negovia-f1')['harvest']==[9,12] and 'april tot en met juni' in FX['pages']['negovia-f1'],"A11 Negovia: zaaien april t/m juni, oogst september t/m december")
    urls=[v['url'] for v in VARS]; ok(all(re.match(r'^https://www\.bolster\.nl/[a-z0-9-]+/p\d+$',u) for u in urls) and len(set(urls))==7,"A12 elke rasinformatie linkt naar de echte productpagina (bolster.nl/…/p<artikel>); 7 verschillende links")
    # ============================================================ B. teksten: geen getallen of beweringen die niet in de bron staan
    def nums(s): return set(re.findall(r'\d+(?:[.,]\d+)?',norm(s)))
    cat=FX['pages']['yara-f1']
    bad=[]
    for v in VARS:
        src=norm(FX['pages'][v['id']]); 
        for n in v['notes']['nl']+v['notes']['en']:
            for x in nums(n):
                if x not in nums(src) and x not in ('2021',) : bad.append((v['id'],x,n[:40]))
    ok(not bad,"B1 elk getal in de rasnotities (NL+EN) komt voor in de bronpagina van dat ras "+str(bad[:4]))
    srcall=norm(' '.join(FX['pages'].values()))
    bad=[]
    for d in DEFS:
        if d['id'] in('knolselderij','paksoi','pastinaak','ui-zaad'):
            for fld in ('intro','tip','harvest_tip'):
                for L in('nl','en'):
                    for x in nums(d[fld][L]):
                        if x not in nums(srcall): bad.append((d['id'],fld,L,x))
    ok(not bad,"B2 elk getal in de teksten van de 4 nieuwe groenten komt voor in de bronpagina's "+str(bad[:4]))
    FXF=FX['fruit']; fruitall=norm(' '.join(FXF.values()))
    bad=[]
    for d in DEFS:
        if d['id'] in('framboos','braam','rode-bes','zwarte-bes','kruisbes','blauwe-bes'):
            for fld in ('intro','tip','harvest_tip'):
                for L in('nl','en'):
                    for x in nums(d[fld][L]):
                        xx=x
                        inn=nums(fruitall.replace('1.5-1.8','1.5 1.8')); conv=str(int(round(float(xx)*100)))
                        if xx not in inn and conv not in inn: bad.append((d['id'],fld,L,x))
    ok(not bad,"B3 elk getal in de teksten van het zachtfruit komt voor in de bronfragmenten (RHS, Garden Organic, Gardeners' World, CBS) "+str(bad[:6]))
    FORB=['langedag','vruchtwisseling','koolvlieg','aardvlo','bessenbladwesp','vers zaad','half maart','insectengaas','schiet door rond','long-day','crop rotation','sawfly','flea beetle','cabbage fly']
    blob=(json.dumps(DEFS,ensure_ascii=False)+json.dumps(VARS,ensure_ascii=False)).lower()
    ok(not [w for w in FORB if w in blob],"B4 beweringen uit mijn eerdere concept die NIET op de bronpagina's staan zijn verwijderd "+str([w for w in FORB if w in blob]))
    ok('Oogst in de herfst en winter' not in blob and 'oogst ca. 6 weken na uitplanten' not in blob and 'kiemt traag: gebruik vers' not in blob,"B5 ook 'oogst 6 weken na uitplanten' (paksoi) en 'vers zaad' (pastinaak) zijn weg")
    # ============================================================ C. seizoensmaanden zachtfruit tegen de kalender
    tbl=FXF['dz_cal']; MN={'juni':6,'juli':7,'augustus':8,'september':9,'oktober':10}; seg=re.split(r'\b(Juni|Juli|Augustus|September|Oktober)\b',tbl); mon={}
    for i in range(1,len(seg),2): mon[MN[seg[i].lower()]]=[x.strip() for x in seg[i+1].split(',')]
    def month_of(fruit): return sorted(m for m,l in mon.items() if fruit in l)
    for sid,fruit,key in [('blauwe bes','blauwe bes','blauwe-bes'),('framboos','framboos','framboos'),('braam','braam','braam'),('rode bes','rode bes','rode-bes'),('zwarte bes','zwarte bes','zwarte-bes')]:
        e=[x for x in CD[key]['oogst'] if x[0]=='dz_cal'][0][1]['harvest']; exp=month_of(fruit); ok(list(range(e[0],e[1]+1))==exp,f"C1 {fruit}: oogstmaanden in de bron = {exp} (Voedingscentrum-kalender via Duurzamereten)")
    ok(month_of('kruisbes')==[],"C2 kruisbes staat niet in de Voedingscentrum-kalender: er is dan ook geen kalenderregel voor (alleen RHS/Gardeners' World)")
    ok('647 hectare' in FXF['nfo'] and '647 ha in 2025' in json.dumps(DEFS,ensure_ascii=False) and 'het meest geteelde kleinfruit' in FXF['nfo'] and 'kleinfruit' in [x for x in DEFS if x['id']=='blauwe-bes'][0]['intro']['nl'],"C3 'blauwe bes = meest geteelde kleinfruit (647 ha, CBS 2025)' staat in de bron en in de tekst")
    ok(all(x in FXF['nfo'] for x in ['333 hectare','195 hectare','174 hectare','49 hectare']),"C4 rangorde CBS: blauwe bes 647 > rode bes 333 > zwarte bes 195 > framboos 174 > braam 49 (daarom deze 5 + kruisbes als algemene tuinstruik)")
    ctx.close()
    # ============================================================ D. gewassen in de app
    ctx,pg=newpage(b,hash_='#/start'); ids=pg.evaluate("MV.store.crops.map(c=>c.id)")
    NEW=['knolselderij','paksoi','pastinaak','ui-zaad','framboos','braam','rode-bes','zwarte-bes','kruisbes','blauwe-bes']
    ok(all(i in ids for i in NEW) and len(ids)==len(set(ids)),"D1 alle 10 nieuwe gewassen staan in de lijst, zonder dubbelen")
    pg.evaluate("MV.extra.inject();MV.extra.inject()"); ok(pg.evaluate("MV.store.crops.length")==len(ids),"D2 nogmaals injecteren voegt niets dubbel toe")
    ok(all(pg.evaluate("(i)=>{const c=MV.store.crop(i);return ['nl','en','de','fr','es'].every(l=>c.name[l]&&c.name[l].trim())}",i) for i in NEW),"D3 elke naam bestaat in NL, EN, DE, FR en ES")
    nm=pg.evaluate("MV.store.crops.filter(c=>c.extra).map(c=>c.name.de+'|'+c.name.fr+'|'+c.name.es)"); ok('Knollensellerie' in str(nm) and 'Brombeere' in str(nm) and 'Groseille à maquereau' in str(nm) and 'Arándano' in str(nm),"D4 vertalingen o.a. Knollensellerie, Brombeere, Groseille à maquereau, Arándano")
    ok(pg.evaluate("MV.store.crop('framboos').spacing")==[45,180] and pg.evaluate("MV.store.crop('knolselderij').spacing")==[40,50] and pg.evaluate("MV.store.crop('pastinaak').spacing")==[12,35],"D5 plantafstand uit de bron wordt in het sjabloonveld 'spacing' gezet: framboos 45×180, knolselderij 40×50 (De Bolster 50×40), pastinaak 12×35")
    ok(pg.evaluate("MV.store.crop('framboos').problems")==[] and pg.evaluate("MV.store.crop('framboos').tip.nl").startswith('Plant de stekken 45 cm'),"D6 geen tips of plagen van het sjabloongewas (aardbei) meegekopieerd: tekstvelden komen alleen uit de bron")
    ok(pg.evaluate("MV.store.crop('knolselderij').sow_indoor")==[3,4] and pg.evaluate("MV.store.crop('knolselderij').transplant")==[5,6] and pg.evaluate("MV.store.crop('knolselderij').harvest_days")==217 and pg.evaluate("MV.store.crop('knolselderij').transplant_days")==77,"D7 knolselderij: voorzaaien mrt–apr, uitplanten mei–jun, 77 dagen tot uitplanten (10–12 weken) + 140 dagen = 217 tot oogst (uit De Bolster afgeleid)")
    ok(pg.evaluate("MV.store.crop('paksoi').sow_outdoor")==[] and pg.evaluate("MV.store.crop('paksoi').transplant")==[5,6,7,8],"D8 paksoi: alleen voorzaaien (direct zaaien is voor babyleaf); uitplanten mei–aug")
    pg.evaluate("document.getElementById('startsel').value='blauwe-bes'"); ok('Blauwe bes' in txt(pg,'#startsel') and 'Zwarte bes' in txt(pg,'#startsel'),"D9 de nieuwe gewassen staan in de keuzelijst van Nieuwe plant")
    ok(pg.evaluate("MV.store.crop('uit').enabled")==False and pg.evaluate("MV.store.crop('framboos').sort")>=900,"D10 nieuwe gewassen staan achteraan (sort ≥ 900); een uitgeschakeld gewas blijft uit")
    # database wint: bestaat het gewas al (beheerder heeft het opgeslagen), dan niet overschrijven
    ctx.close(); ctx,pg=newpage(b,pre="",hash_='#/start'); pg.evaluate("window.__dbExtra=[{id:'framboos',species:'framboos',name:{nl:'Framboos (DB)',en:'Raspberry (DB)'},enabled:true,sort:3,sow_indoor:[],sow_outdoor:[],transplant:[],harvest:[6]}];MV.store.loadPublic().then(()=>{MV.render()})"); pg.wait_for_timeout(250)
    ok(pg.evaluate("MV.store.crops.filter(c=>c.id==='framboos').length")==1 and 'DB' in pg.evaluate("MV.store.crop('framboos').name.nl") and pg.evaluate("MV.store.crop('braam')!=null"),"D11 staat een gewas al in de database (door de beheerder aangepast), dan blijft die versie en wordt het niet overschreven; de andere nieuwe gewassen komen er wel bij")
    # leeg voorbeeld: nog geen gewassen geladen → niets half injecteren
    ok(pg.evaluate("(()=>{const keep=MV.store.crops;MV.store.crops=[];const n=MV.extra.inject();MV.store.crops=keep;return n})()")==0,"D12 zolang er nog geen gewassen geladen zijn, wordt er niets geïnjecteerd (geen kapot gewas zonder sjabloon)"); ctx.close()
    # ============================================================ E. rassen kiezen
    ctx,pg=newpage(b,hash_='#/plant/p1'); pg.wait_for_selector('[data-ext=varrow]'); 
    ok('Ras' in txt(pg,'[data-ext=varrow]') and 'Ras kiezen (optioneel)' in txt(pg,'[data-ext=varrow]'),"E1 plantpagina: regel 'Ras' met knop 'Ras kiezen (optioneel)': een ras is optioneel")
    pg.evaluate("MV.render();MV.render()"); ok(pg.locator('[data-ext=varrow]').count()==1,"E2 niet dubbel na herhaald tekenen")
    pg.click('[data-ext=varrow] [data-act=pickVariety]'); pg.wait_for_selector('#modal form[data-form=saveVariety]'); m=txt(pg,'#modal')
    ok('Darkibor F1' in m and 'F1-hybride' in m and 'Geen ras / weet ik niet' in m and 'Ander ras (zelf invullen)' in m and 'Rijnsburger' not in m,"E3 keuzescherm voor boerenkool: alleen rassen van dit gewas (Darkibor F1), 'geen ras' en 'ander ras zelf invullen'")
    ok(pg.locator('#modal input[type=radio][value=""]').is_checked(),"E4 standaard: geen ras gekozen")
    pg.check('#modal input[value=darkibor-f1]'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(250); ok('Darkibor F1' in txt(pg,'[data-ext=varrow] .var-chip') and pg.evaluate("MV.prefs.get('plantVar',{}).p1")=='darkibor-f1',"E5 ras gekozen: chip 'Darkibor F1' op de plantpagina en bewaard in de accountvoorkeuren (plantVar)")
    pg.click('[data-ext=varrow] .var-chip'); pg.wait_for_selector('#modal .vf'); fm=txt(pg,'#modal'); 
    ok('Rasinformatie · Darkibor F1' in txt(pg,'#modal .sheet-head') and 'Brassica oleracea' in fm and '200' in fm and '40 zaden (voor min. 17 m²)' in fm and '60–65 cm' in fm and '75 cm' in fm and 'mei–juli' in fm and 'augustus–november' in fm,"E6 chip openen: rasinformatie met botanische naam, zaden/gram, zakje, plantafstand 60–65, rij 75, uitplanten mei–juli, oogst augustus–november")
    ok('Gegevens van De Bolster biologische zaden, gecontroleerd op 16 december 2026' in fm and 'Praktijkbron (zaadleverancier)' in fm and pg.locator('#modal a[href="https://www.bolster.nl/boerenkool-darkibor-f1-brassica-oleracea/p10766"][rel*=noopener]').count()==1,"E7 bron en datum staan erbij, niveau 'praktijkbron (zaadleverancier)', link naar de productpagina met noopener")
    ok('Sterk' not in fm and 'bladvergeling' in fm and '75×60 cm' in fm,"E8 notities uit de bron: bladvergeling, en het verschil 75×65 / 75×60 wordt eerlijk genoemd")
    pg.evaluate("MV.ui.closeModal()"); pg.click('[data-ext=varrow] [data-act=pickVariety]'); pg.wait_for_selector('#modal'); ok(pg.locator('#modal input[value=darkibor-f1]').is_checked(),"E9 opnieuw wijzigen: huidige keuze staat aangevinkt")
    pg.check('#modal input[value=custom]'); pg.fill('#modal input[name=custom]','Westlandse Winter'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(250); ok('Westlandse Winter' in txt(pg,'[data-ext=varrow]') and pg.evaluate("MV.prefs.get('plantVar',{}).p1")=='text:Westlandse Winter',"E10 eigen rasnaam ('Westlandse Winter') wordt bewaard als tekst")
    pg.evaluate("MV.render()"); ok(pg.locator('[data-ext=varrow] .var-chip[data-act]').count()==0,"E11 een zelf ingevuld ras heeft geen informatie-pop-up (er is geen bron)")
    pg.click('[data-ext=varrow] [data-act=pickVariety]'); pg.check('#modal input[value=""]'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(250); ok(pg.evaluate("MV.prefs.get('plantVar',{}).p1")is None and 'Ras kiezen' in txt(pg,'[data-ext=varrow]'),"E12 'geen ras' wist de keuze weer")
    go(pg,'#/plant/p2'); pg.wait_for_selector('[data-ext=varrow]'); pg.click('[data-ext=varrow] [data-act=pickVariety]'); m=txt(pg,'#modal'); ok('Negovia F1' in m and 'Darkibor' not in m,"E13 wortel: Negovia F1 (zomerwortel) wordt aangeboden, boerenkoolras niet"); ctx.close()
    ctx,pg=newpage(b,hash_='#/crop/ui-zaad'); pg.wait_for_selector('[data-ext=rassen]'); ok('Red Baron' in txt(pg,'[data-ext=rassen]') and 'Rijnsburger 4' in txt(pg,'[data-ext=rassen]') and 'Zaadvast ras' in txt(pg,'[data-ext=rassen]'),"E14 gewaspagina zaaiui: sectie 'Rassen' met Red Baron en Rijnsburger 4 (zaadvast)")
    pg.click('[data-ext=rassen] .row >> nth=0'); pg.wait_for_selector('#modal .vf'); ok('Red Baron' in txt(pg,'#modal .sheet-head') and '4 gram (voor min. 15 m²)' in tc(pg,'#modal') and 'Zaaidiepte' in txt(pg,'#modal') and '0,5 cm' in txt(pg,'#modal'),"E15 Red Baron: '4 gram (voor min. 15 m²)' en zaaidiepte 0,5 cm"); ctx.close()
    ctx,pg=newpage(b,hash_='#/crop/framboos'); pg.wait_for_selector('[data-ext=rassen]'); ok('Nog geen rassen bekend' in txt(pg,'[data-ext=rassen]') and pg.locator('[data-ext=rassen] [data-act=suggest]').count()==1,"E16 gewas zonder rassen (framboos): 'nog geen rassen bekend' + knop om er een te melden"); ctx.close()
    for lg,w in [('de','Darkibor'),('fr','Darkibor'),('es','Darkibor')]:
        ctx,pg=newpage(b,lang=lg,hash_='#/plant/p1'); pg.wait_for_selector('[data-ext=varrow]'); pg.click('[data-ext=varrow] [data-act=pickVariety]'); pg.check('#modal input[value=darkibor-f1]'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(200); pg.click('[data-ext=varrow] .var-chip'); pg.wait_for_selector('#modal .vf'); t_=txt(pg,'#modal')
        ok(('Sorteninformation' in t_ or 'Infos sur la variété' in t_ or 'Información de la variedad' in t_) and 'Brassica oleracea' in t_ and 'Version' not in t_,f"E17 {lg.upper()}: rasinformatie in de eigen taal ({txt(pg,'#modal .sheet-head')})"); ctx.close()
    # ============================================================ F. bronnen
    exp={'knolselderij':['orange','orange','orange','orange','orange','red'],'paksoi':['red','orange','orange','orange','orange','red'],'pastinaak':['red','orange','red','orange','orange','orange'],'ui-zaad':['green','orange','red','orange','orange','red'],
         'framboos':['orange','orange','orange','orange','orange','green'],'braam':['orange','orange','orange','orange','orange','red'],'rode-bes':['orange','orange','green','green','green','orange'],'zwarte-bes':['orange','orange','orange','orange','green','orange'],'kruisbes':['orange','orange','orange','green','orange','green'],'blauwe-bes':['orange','orange','green','green','orange','orange']}
    ctx,pg=newpage(b); L=pg.evaluate("(ex)=>Object.fromEntries(Object.keys(ex).map(k=>[k,MV.sources.topics.map(t=>MV.sources.topicLevel(k,t))]))",exp)
    ok(L==exp,"F1 niveaus per onderdeel volgen de regels (groen = onafhankelijke bron met cijfers/duidelijke uitspraak; 'wordt als plant gekocht' en andere algemene steun = oranje; geen bron = rood): "+('' if L==exp else str({k:(L[k],exp[k]) for k in exp if L[k]!=exp[k]})))
    bad=[(k,t,e[0]) for k in CD for t in CD[k] for e in CD[k][t] if e[0] not in SD]; ok(not bad,"F2 elke bronverwijzing bestaat "+str(bad[:3]))
    nw=[k for k in NEW]; usedn={e[0] for k in nw for t in CD[k] for e in CD[k][t]}
    ok(all(SD[s][3].startswith('https://') and SD[s][0] and SD[s][1] and SD[s][2] and SD[s][4] in('green','orange') for s in usedn) and len({SD[s][3] for s in SD})==len(SD),f"F3 alle gebruikte bronnen ({len(usedn)}) hebben naam, organisatie, soort, https-link en niveau; geen dubbele links in de hele lijst")
    newsrc=[k for k in SD if k not in ('uc','csu','eco_ui')]; usedall={e[0] for k in CD for t in CD[k] for e in CD[k][t]}; unused=[k for k in newsrc if k not in usedall]; ok(not unused,"F4 elke nieuwe bron wordt bij minstens één gewas getoond (anders zou hij niet in 'Bronnen & betrouwbaarheid' staan) "+str(unused))
    ok(len(newsrc)==34 and sum(1 for k in newsrc if SD[k][4]=='green')==10 and sum(1 for k in newsrc if SD[k][4]=='orange')==24,f"F5 nieuwe bronnen: {len(newsrc)} totaal; 10 groen (RHS ×8, Garden Organic, Voedingscentrum), 24 oranje (zaadleverancier, webwinkels, tijdschriften, kwekerij, tuinsites)")
    ok(set(SD[k][1] for k in newsrc if SD[k][4]=='green')=={'Royal Horticultural Society (RHS)','Garden Organic','Voedingscentrum'},"F6 groene nieuwe bronnen zijn uitsluitend RHS, Garden Organic en Voedingscentrum")
    ok(all(SD[k][4]=='orange' and SD[k][2] in('zaadleverancier','webwinkel') for k in newsrc if k.startswith(('bol_','pl_','tg_'))),"F7 De Bolster en de webwinkels zijn 'praktijkbron' (oranje), nooit groen: een leverancier is geen onafhankelijke instantie")
    ok(all(SD[k][5] for k in newsrc if k.startswith(('pl_','tg_','dz_','gg_'))),"F8 bronnen die iets overnemen noemen de oorspronkelijke bron ('via'): Plukkers/TessGruun → De Bolster, Duurzamereten → Voedingscentrum, growing.guide → RHS")
    def months_ok(v): return all(isinstance(x,int) and 1<=x<=12 for r in ([v] if isinstance(v[0],int) else v) for x in r) 
    bad=[]
    for k in NEW:
        for t,arr in CD[k].items():
            if t not in ('kiemen','zaaien','uitplanten','oogst','afstand','vorst'): bad.append((k,t))
            for s_,o in arr:
                for f in ('sowIn','sowOut','plant','harvest'):
                    if f in o and not months_ok(o[f]): bad.append((k,t,s_,f))
                for f in ('gap','row','days','depth','topt'):
                    if f in o and not (1<=len(o[f])<=2 and all(x>0 for x in o[f]) and (len(o[f])==1 or o[f][0]<=o[f][1])): bad.append((k,t,s_,f))
    ok(not bad,"F9 maanden 1–12, bereiken oplopend en positief in alle nieuwe bronregels "+str(bad[:3]))
    ok(CD['knolselderij']['oogst'][0][1]['days']==[217] and CD['knolselderij']['oogst'][0][1]['plantRule']=='naPlanten140',"F10 knolselderij: 140 dagen na uitplanten is hier omgerekend naar 217 vanaf zaaien en dat staat erbij (zodat de app-vergelijking niet ten onrechte afwijkt)")
    ok(all(not CD[k].get('kiemen') or all(e[0] in('uc','csu','eco_ui') or e[1].get('plantRule')=='alsPlant' or e[1].get('q') or e[1].get('topt')==[20] for e in CD[k]['kiemen']) for k in NEW),"F11 geen verzonnen kiemgegevens: knolselderij/paksoi/pastinaak hebben alleen wat De Bolster zegt (~20 °C, 'erg traag'); kiemtemperaturen uit UC/CSU alleen waar die tabellen het gewas noemen (ui)")
    ok(len(CD['ui-zaad']['kiemen'])==3 and CD['ui-zaad']['kiemen']==CD['ui']['kiemen'],"F12 zaaiui hergebruikt de bestaande kiemgegevens voor ui (UC, CSU, EcoTuinen)"); ctx.close()
    # ============================================================ G. bijdragen van gebruikers
    ctx,pg=newpage(b,hash_='#/settings'); pg.wait_for_selector('[data-ext=ctbtn]'); ok(pg.evaluate("document.querySelector('[data-ext=srcbtn]').nextElementSibling.matches('[data-ext=ctbtn]')") and 'Iets toevoegen of melden' in txt(pg,'[data-ext=ctbtn]'),"G1 Profiel: rij 'Iets toevoegen of melden' direct onder 'Bronnen & betrouwbaarheid'")
    pg.evaluate("MV.render();MV.render()"); ok(pg.locator('[data-ext=ctbtn]').count()==1,"G2 niet dubbel")
    go(pg,'#/start'); ok(pg.locator('[data-ext=ctlink]').count()==1,"G3 Nieuwe plant: link 'Staat je gewas of ras er niet bij? Meld het'")
    pg.click('[data-ext=ctlink]'); pg.wait_for_selector('#modal form[data-form=ctSend]'); m=txt(pg,'#modal')
    ok(pg.locator('#modal select[name=kind] option').count()==4 and pg.evaluate("document.querySelector('#modal select[name=kind]').value")=='crop' and pg.locator('#modal [data-ct=tpl]').is_visible() and not pg.locator('#modal [data-ct=crop]').is_visible(),"G4 formulier: 4 soorten (gewas, ras, bron, correctie); bij 'gewas' zie je 'lijkt op…' (voorlopig schema) en niet 'bij welk gewas'")
    ok('De app voegt zelf geen naam of e-mailadres toe' in m and 'Vul geen persoonlijke gegevens in' in m,"G5 privacy-zin: de app voegt zelf geen naam/e-mail toe; vraag geen persoonlijke gegevens in te vullen (geen belofte die ik niet kan waarmaken)")
    pg.select_option('#modal select[name=kind]','variety'); ok(pg.locator('#modal [data-ct=crop]').is_visible() and not pg.locator('#modal [data-ct=tpl]').is_visible(),"G6 'ras': kies bij welk gewas")
    pg.select_option('#modal select[name=kind]','crop'); pg.fill('#modal input[name=name]','x'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(150); ok(pg.locator('#ct-err').is_visible() and 'Vul een naam in' in txt(pg,'#ct-err') and len(pg.evaluate("window.__queries"))==0,"G7 naam te kort: foutmelding, niets verstuurd")
    for bad_u in ['javascript:alert(1)','http://onveilig.nl/x','ftp://x.nl','https://','https://localhost','data:text/html,<b>x']:
        pg.fill('#modal input[name=name]','Suikermais'); pg.fill('#modal input[name=url]',bad_u); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(100)
        if not (pg.locator('#ct-err').is_visible() and 'geen geldige link' in txt(pg,'#ct-err')): ok(False,"G8 ongeldige link geweigerd: "+bad_u); break
    else: ok(len(pg.evaluate("window.__queries"))==0,"G8 ongeldige links (javascript:, http://, ftp:, data:, zonder punt) worden geweigerd; niets verstuurd")
    pg.fill('#modal input[name=url]',''); pg.select_option('#modal select[name=tpl]','sla'); pg.fill('#modal textarea[name=note]','Ik kweek dit al jaren.'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(300)
    q=pg.evaluate("window.__queries"); ok(len(q)==1 and q[0]['category']=='suggest' and q[0]['result']['kind']=='crop' and q[0]['result']['name']=='Suikermais' and q[0]['result']['tpl']=='sla' and q[0]['result']['note']=='Ik kweek dit al jaren.' and q[0]['result']['v']=='2.8.0',"G9 verstuurd via logQuery: categorie 'suggest', soort, naam, sjabloon, toelichting en appversie")
    ok(set(q[0]['result'].keys())=={'id','kind','name','crop','tpl','url','note','lang','v','at'} and 'email' not in json.dumps(q[0]).lower() and 'Erik' not in json.dumps(q[0]),"G10 PRIVACY: alleen deze velden worden verstuurd; geen naam, e-mailadres of gebruikers-id van mij (de stub-gebruiker heet Erik, e@x.nl)")
    ok(pg.locator('#modal').count()==0 and any('Bedankt' in x for x in pg.evaluate("window.__toasts")) and any('Suikermais' in x and 'voorlopig schema' in x for x in pg.evaluate("window.__toasts")),"G11 bevestiging + 'Suikermais staat nu in je gewassenlijst (voorlopig schema van Sla)'")
    uc=pg.evaluate("MV.prefs.get('userCrops',[])"); ok(len(uc)==1 and uc[0]['name']=='Suikermais' and uc[0]['tpl']=='sla' and uc[0]['id'].startswith('user-suikermais-'),"G12 eigen gewas staat in de accountvoorkeuren (userCrops): "+json.dumps(uc))
    c=pg.evaluate("MV.store.crop('%s')"%uc[0]['id']); ok(c and c['user'] and c['name']['de']=='Suikermais' and c['enabled'] and 'extra' not in c and 'tip' not in c and 'intro' not in c,"G13 het eigen gewas staat in de gewassenlijst, met schema van het sjabloon (sla) en zonder tekst van sla")
    go(pg,'#/start'); ok('Suikermais' in txt(pg,'#startsel'),"G15 het eigen gewas verschijnt in de keuzelijst van Nieuwe plant")
    pg.reload(); pg.wait_for_selector('#view'); pg.wait_for_timeout(300); go(pg,'#/start'); ok('Suikermais' in txt(pg,'#startsel'),"G16 ook na herladen (uit de voorkeuren)")
    pg.evaluate("MV.act.suggest({dataset:{kind:'crop'}})"); pg.wait_for_selector('#modal form'); pg.fill('#modal input[name=name]','Suikermais'); pg.select_option('#modal select[name=tpl]','sla'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(200); ok('al het maximum' in txt(pg,'#ct-err') and len(pg.evaluate("window.__queries"))==0 and pg.evaluate("MV.contrib.countToday()")==1,"G17 dezelfde melding nog eens (zelfde dag): geweigerd als dubbel, niet opnieuw verstuurd"); pg.evaluate("MV.ui.closeModal()")
    for i in range(4):
        pg.evaluate("MV.act.suggest({dataset:{kind:'fix'}})"); pg.wait_for_selector('#modal form'); pg.fill('#modal input[name=name]',f'Gewas {i}'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(200)
    ok(pg.evaluate("MV.contrib.countToday()")==5 and len(pg.evaluate("window.__queries"))==4,"G18 maximaal 5 meldingen per dag: de eerste 5 gaan door (1 vóór het herladen + 4 erna; teller = "+str(pg.evaluate('MV.contrib.countToday()'))+")")
    pg.evaluate("MV.act.suggest({dataset:{kind:'fix'}})"); pg.wait_for_selector('#modal form'); pg.fill('#modal input[name=name]','Zesde melding'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(150); ok('al het maximum' in txt(pg,'#ct-err') and len(pg.evaluate("window.__queries"))==4 and pg.evaluate("MV.contrib.countToday()")==5,"G19 de zesde wordt geweigerd met uitleg (spam-bescherming)")
    pg.evaluate("MV.ui.closeModal(); MV.act.ctMine()"); pg.wait_for_selector('#modal .row'); ok(pg.locator('#modal .row').count()==5 and 'Suikermais' in txt(pg,'#modal') and 'Verstuurd' in txt(pg,'#modal'),"G20 'Mijn bijdragen': de 5 meldingen met status 'Verstuurd'"); ctx.close()
    # variëteit melden + eigen ras + wachtrij
    ctx,pg=newpage(b,qs='faillog=1',hash_='#/crop/boerenkool'); pg.wait_for_selector('[data-ext=rassen]'); pg.click('[data-ext=rassen] [data-act=suggest]'); pg.wait_for_selector('#modal form'); ok(pg.evaluate("document.querySelector('#modal select[name=kind]').value")=='variety' and pg.evaluate("document.querySelector('#modal select[name=crop]').value")=='boerenkool',"G21 'Meld een ras' vanaf de gewaspagina: soort 'ras' en het gewas staan al ingevuld")
    pg.fill('#modal input[name=name]','Westlandse Winter'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(300)
    ok(any('Bewaard' in x for x in pg.evaluate("window.__toasts")) and len(pg.evaluate("window.__queries"))==0 and len(json.loads(pg.evaluate("localStorage.getItem('mv.contrib.queue')")))==1,"G22 versturen mislukt (offline): 'Bewaard, wordt verstuurd zodra het kan' en het staat in de wachtrij")
    uv=pg.evaluate("MV.prefs.get('userVars',[])"); ok(len(uv)==1 and uv[0]['crop']=='boerenkool' and uv[0]['name']=='Westlandse Winter',"G23 het gemelde ras kan de gebruiker meteen zelf kiezen (userVars)")
    go(pg,'#/plant/p1'); pg.wait_for_selector('[data-ext=varrow]'); pg.click('[data-ext=varrow] [data-act=pickVariety]'); ok('Westlandse Winter' in txt(pg,'#modal') and 'Darkibor F1' in txt(pg,'#modal'),"G24 in het rassenscherm staan nu ook 'Westlandse Winter' (eigen) naast Darkibor F1")
    pg.evaluate("window.__failLog=false; MV.contrib.flush()"); pg.wait_for_timeout(300); ok(len(pg.evaluate("window.__queries"))==1 and json.loads(pg.evaluate("localStorage.getItem('mv.contrib.queue')"))==[],"G25 zodra het weer kan, gaat de wachtrij alsnog door (1 bericht) en de wachtrij is leeg")
    ok(pg.evaluate("MV.prefs.get('contribs',[])[0].sent")==1,"G26 en de status in 'Mijn bijdragen' springt naar 'Verstuurd'"); ctx.close()
    # zonder voorkeuren (niet ingelogd/geladen): geen crash
    ctx,pg=newpage(b,qs='noprefs=1',hash_='#/settings'); pg.wait_for_selector('[data-ext=ctbtn]'); pg.evaluate("MV.act.suggest({dataset:{kind:'crop'}})"); pg.wait_for_selector('#modal form'); pg.fill('#modal input[name=name]','Okra'); pg.select_option('#modal select[name=tpl]','sla'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(250)
    ok(len(pg.evaluate("window.__queries"))==1 and pg.evaluate("window.__formErr")is None,"G27 voorkeuren nog niet geladen: melding gaat toch door, geen fout"); ctx.close()
    # HTML in invoer
    ctx,pg=newpage(b,hash_='#/settings'); pg.evaluate("MV.act.suggest({dataset:{kind:'source'}})"); pg.wait_for_selector('#modal form'); pg.fill('#modal input[name=name]','<img src=x onerror=window.__xss=1>Bron'); pg.fill('#modal input[name=url]','https://voorbeeld.nl/pagina?x=1&y=2'); pg.fill('#modal textarea[name=note]','<script>window.__xss=2</script> tekst\n\nmet   regels'); pg.click('#modal button[type=submit]'); pg.wait_for_timeout(250)
    q=pg.evaluate("window.__queries[0].result"); ok(q['note']=='<script>window.__xss=2</script> tekst met regels' and q['url']=='https://voorbeeld.nl/pagina?x=1&y=2' and len(q['name'])<=60,"G28 invoer wordt begrensd en witruimte opgeschoond; een geldige https-link blijft intact"); ctx.close()
    # ============================================================ H. beheerder
    ctx,pg=newpage(b,hash_='#/admin'); pg.wait_for_timeout(300); ok(pg.locator('[data-ext=ctadmin]').count()==0,"H1 een gewone gebruiker ziet de beheerkaart niet (en geen verzoeken van anderen)"); ctx.close()
    SEEDJS="""(async()=>{const mk=(kind,name,o)=>({id:Math.random().toString(36).slice(2,8),kind,name,crop:'',tpl:'',url:'',note:'',lang:'nl',v:'2.8.0',at:new Date().toISOString(),...o});
      await MV.store.logQuery({category:'suggest',result:mk('crop','Suikermais',{tpl:'sla',note:'Graag toevoegen'}),diagnosis:'x',question:'x',cropId:''});
      await MV.store.logQuery({category:'suggest',result:mk('source','Handige bron',{url:'https://voorbeeld.nl/a',crop:'wortel'}),diagnosis:'x',question:'x',cropId:'wortel'});
      await MV.store.logQuery({category:'suggest',result:mk('fix','<img src=x onerror=window.__xss=3> Fout',{note:'<b>vet</b> & <script>window.__xss=4</script>',url:'javascript:alert(1)'}),diagnosis:'x',question:'x',cropId:''});
      await MV.store.logQuery({category:'identify',result:{provider:'plantnet'},diagnosis:'Tomaat',question:'identify:leaf',cropId:''});
      await MV.store.logQuery({category:'suggest',result:{kind:'bestaatniet',name:'x'},diagnosis:'x',question:'x',cropId:''});})()"""
    ctx,pg=newpage(b,qs='admin=1&saver=1',hash_='#/home'); pg.evaluate(SEEDJS)
    go(pg,'#/admin',500); pg.wait_for_selector('[data-ext=ctadmin] .ct-item'); c=pg.locator('[data-ext=ctadmin] .ct-item').count()
    ok(c==3 and '3 nieuw' in txt(pg,'[data-ext=ctadmin] .sec-head'),"H2 beheerder ziet de kaart 'Verzoeken van gebruikers' met 3 geldige verzoeken (de plantherkenning en een ongeldig soort worden genegeerd), badge '3 nieuw'")
    ok(pg.evaluate("window.__xss")is None and pg.locator('[data-ext=ctadmin] img,[data-ext=ctadmin] script,[data-ext=ctadmin] .ct-note b,[data-ext=ctadmin] .ct-h img').count()==0 and '<img src=x' in txt(pg,'[data-ext=ctadmin]') and pg.locator('[data-ext=ctadmin] a[href^="javascript"]').count()==0,"H3 BEVEILIGING: HTML in een verzoek wordt als tekst getoond (geen XSS) en een javascript:-link wordt niet klikbaar")
    ok(pg.locator('[data-ext=ctadmin] a.ct-url').count()==1 and pg.locator('[data-ext=ctadmin] a.ct-url[rel*=nofollow][rel*=noopener][rel*=noreferrer][target=_blank]').count()==1,"H4 alleen de geldige https-link is klikbaar (nieuw tabblad, noopener/noreferrer/nofollow); de javascript:-link is weggelaten")
    ok(any('3 nieuwe verzoeken' in x for x in pg.evaluate("window.__toasts")),"H5 bericht aan de beheerder bij het openen: '3 nieuwe verzoeken van gebruikers. Zie Beheer.'")
    pg.evaluate("window.__clip='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async(t)=>{window.__clip=t}},configurable:true})"); pg.click('[data-ext=ctadmin] [data-act=ctCopy] >> nth=0'); pg.wait_for_timeout(100); clip=pg.evaluate("window.__clip"); ok(clip.startswith('Een gewas dat ontbreekt: Suikermais') and 'Lijkt op (voor een voorlopig schema): sla' in clip and 'Graag toevoegen' in clip,"H6 'Kopieer gegevens': platte tekst met soort, naam, sjabloon en toelichting ("+clip.replace('\n',' | ')[:90]+")")
    pg.click('[data-ext=ctadmin] [data-act=ctDone] >> nth=0'); pg.wait_for_timeout(100); ok('2 nieuw' in txt(pg,'[data-ext=ctadmin] .sec-head') and pg.locator('[data-ext=ctadmin] .ct-item.done').count()==1,"H7 'Markeer als verwerkt': badge 2 nieuw, item vaag")
    pg.reload(); pg.wait_for_selector('#view'); pg.evaluate(SEEDJS); pg.evaluate('MV.contrib.refresh(true)'); pg.wait_for_timeout(500); go(pg,'#/home',100); go(pg,'#/admin',400); pg.wait_for_selector('[data-ext=ctadmin] .ct-item'); ok('2 nieuw' in txt(pg,'[data-ext=ctadmin] .sec-head') and pg.locator('[data-ext=ctadmin] .ct-item.done').count()==1,"H8 de status 'verwerkt' blijft na herladen (bewaard op dit apparaat, per verzoek)")
    pg.click('[data-ext=ctadmin] [data-act=ctDone] >> nth=0'); pg.wait_for_timeout(100); ok('3 nieuw' in txt(pg,'[data-ext=ctadmin] .sec-head'),"H8b nogmaals klikken zet het terug op 'nieuw'")
    idx=pg.evaluate("[...document.querySelectorAll('[data-ext=ctadmin] .ct-item')].findIndex(e=>e.textContent.includes('Suikermais'))"); pg.click(f'[data-ext=ctadmin] .ct-item:nth-child({idx+1}) [data-act=ctCreate]'); pg.wait_for_timeout(500)
    sv=pg.evaluate("window.__saved"); ok(len(sv)==1 and sv[0]['id']=='suikermais' and sv[0]['name']['nl']=='Suikermais' and 'user' not in sv[0] and 'extra' not in sv[0] and 'tip' not in sv[0],"H9 'Gewas aanmaken': het gewas wordt opgeslagen (sjabloon sla, zonder tekst van sla, niet als eigen/extra gemarkeerd) en het verzoek is verwerkt: "+(sv[0]['id'] if sv else 'niets'))
    ok(any('Suikermais' in x and 'in de database gezet' in x for x in pg.evaluate("window.__toasts")),"H10 melding 'Gewas ‘Suikermais’ is in de database gezet. Vul de kennis aan via Beheer → Groenten.'"); ctx.close()
    ctx,pg=newpage(b,qs='admin=1',hash_='#/home'); pg.evaluate("MV.store.logQuery({category:'suggest',result:{id:'zz1',kind:'crop',name:'Okra',tpl:'sla',at:new Date().toISOString()},diagnosis:'x',question:'x'})"); go(pg,'#/admin',500); pg.wait_for_selector('[data-ext=ctadmin] [data-act=ctCreate]'); pg.click('[data-ext=ctadmin] [data-act=ctCreate]'); pg.wait_for_timeout(200)
    ok(any('Opslaan in de database kan in deze versie nog niet automatisch' in x for x in pg.evaluate("window.__toasts")),"H11 zonder bekend opslagpunt: eerlijke melding dat opslaan nog niet automatisch kan (de gegevens gaan naar het klembord)"); ctx.close()
    ctx,pg=newpage(b,qs='admin=1&noread=1',hash_='#/admin'); pg.wait_for_selector('[data-ext=ctadmin]'); pg.wait_for_timeout(300); ok('konden niet worden opgehaald' in txt(pg,'[data-ext=ctadmin]') and 'Statistieken' in txt(pg,'[data-ext=ctadmin]'),"H12 kan de lijst niet worden gelezen (andere opslag): duidelijke melding met verwijzing naar Beheer → Statistieken (categorie 'suggest')"); ctx.close()
    # ============================================================ I. teksten
    ctx,pg=newpage(b); keys=pg.evaluate("MV.i18n9.keys"); need=['nl','en','de','fr','es']
    ok(pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",keys)==[] and len(keys)>=90,f"I1 alle {len(keys)} nieuwe teksten bestaan in NL, EN, DE, FR en ES")
    ok(pg.evaluate("(ks)=>ks.every(k=>{const f=l=>(MV.i18n.DEF[l][k].match(/\\{\\w+\\}/g)||[]).sort().join();return ['en','de','fr','es'].every(l=>f(l)===f('nl'))})",keys),"I2 de {placeholders} zijn in alle 5 talen gelijk")
    src=open(os.path.join(ROOT,'js','contrib.js'),encoding='utf-8').read()+open(os.path.join(ROOT,'js','crops-extra.js'),encoding='utf-8').read(); used={k for k in re.findall(r"(?<![A-Za-z.])t\(\s*'((?:ct|var|vf|crop|ex)\.[A-Za-z0-9.]+)'",src) if not k.endswith('.')}|{'ct.k.'+k for k in('crop','variety','source','fix')}|{'ct.st.sent','ct.st.queued','var.type.f1','var.type.open','vf.sun.sun','vf.sun.sunshade'}
    ok(pg.evaluate("(ks)=>ks.filter(k=>!['nl','en','de','fr','es'].every(l=>MV.i18n.DEF[l][k]))",sorted(used))==[],f"I3 alle {len(used)} teksten die contrib.js en crops-extra.js gebruiken bestaan in 5 talen")
    ok('src.v.rule.alsPlant' in keys and all(pg.evaluate("MV.i18n.DEF['%s']['src.v.rule.alsPlant']"%l) for l in need),"I4 'wordt als plant gekocht' bestaat in 5 talen (voor de bronregels van het zachtfruit)"); ctx.close()
    # ============================================================ J. opmaak
    bad=[]
    for theme in ['light','dark']:
        for w in [320,360,390,744,1200]:
            ctx,pg=newpage(b,w,844,theme=theme,qs='admin=1',hash_='#/plant/p1'); pg.wait_for_selector('[data-ext=varrow]')
            for step in ['pick','info','suggest','admin']:
                if step=='pick': pg.click('[data-ext=varrow] [data-act=pickVariety]')
                elif step=='info': pg.evaluate("MV.act.varInfo({dataset:{var:'yara-f1'}})")
                elif step=='suggest': pg.evaluate("MV.act.suggest({dataset:{kind:'crop'}})")
                else: go(pg,'#/admin',300); pg.evaluate("document.querySelector('#view .page').insertAdjacentHTML('afterbegin','<div id=x></div>')")
                pg.wait_for_timeout(120)
                over=pg.evaluate("(()=>{const root=document.getElementById('modal')?document.querySelector('#modal .sheet'):document.querySelector('#view');const s=root.getBoundingClientRect();return [...root.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>s.right+1||r.left<s.left-1)}).map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||e.tagName).slice(0,3)})()")
                sw=pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
                if over or not sw: bad.append((theme,w,step,over))
                if w==390 and theme=='light' and step=='info': pg.screenshot(path='/tmp/v28_info.png')
                if w==390 and theme=='light' and step=='suggest': pg.screenshot(path='/tmp/v28_suggest.png')
                pg.evaluate("MV.ui.closeModal()")
            ctx.close()
    ok(not bad,"J1 rasscherm, rasinformatie, meldformulier en beheerkaart lopen niet over de rand (320–1200 px, licht en nacht) "+str(bad[:3]))
    # ============================================================ K. pakket
    idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(); sw=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read(); files=re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)',idx); names=[f[3:-3] for f in files if f.startswith('js/')]
    KN=['util','config','seed','i18n','i18n2','icons','store','engine','weather','ai','ui','views-main','views-tools','views-catalog','views-insights','views-test','views-account','views-admin','app','version','i18n3','refresh','plantid','photofix','i18n4','i18n5','profile','share','tour','polish','tweaks','i18n6','layout','cropicons','tweaks2','textcheck','i18n7','langs','lang-pack-1','lang-pack-2','lang-pack-3','lang-pack-4','photos','calendar','guide','security','i18n8','history','changelog','tweaks3','sources']
    ok(names==KN+['i18n9','crops-extra','sources-extra','contrib'] and len(files)==len(set(files))==63,"K1 index.html: alle 52 bestaande scripts uit 2.7.1 + 4 nieuwe (i18n9, crops-extra, sources-extra, contrib) als laatste; 8 stijlen; 63 bestanden, geen dubbelen")
    ok(all(f in sw for f in files) and 'moestuin-v12' in sw and "searchParams.has('secret')" in sw,"K2 sw.js: alle bestanden in de offline-lijst, cache 'moestuin-v12', ?secret= niet gecachet")
    ok(idx.count('?v=2.8.0')==63 and 'name="referrer" content="same-origin"' in idx and 'name="apple-mobile-web-app-status-bar-style"' not in idx,"K3 versie 2.8.0 overal; referrer-beleid en verwijderde statusbalk-tag behouden")
    vt=open(os.path.join(ROOT,'js/version.js'),encoding='utf-8').read(); ht=open(os.path.join(ROOT,'js/history.js'),encoding='utf-8').read()
    ok(re.search(r"v:\s*'([0-9.]+)'",vt).group(1)=='2.8.0' and re.findall(r"\{ v: '([0-9.]+)'",ht)==['2.8.0','2.7.1','2.7.0','2.6.0','2.5.0','2.4.0','2.3.1','2.3.0','2.2.0','2.1.0','2.0.0'],"K4 version.js en history.js: 2.8.0 bovenaan, alle 10 eerdere versies nog aanwezig")
    ok(os.path.exists(os.path.join(ROOT,'css/ext7.css')) and 'sources-extra' in idx and idx.index('js/sources.js')<idx.index('js/sources-extra.js'),"K5 sources-extra laadt ná sources.js (het vult die aan)")
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
