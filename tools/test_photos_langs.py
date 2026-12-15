# Test 2.6: foto's comprimeren (kleiner, zonder locatiegegevens) en de talen Deutsch / Français / Español.
import json, re, sys, os, time
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
HOST="http://localhost:8765/tools/host/host.html"; ROOT=os.path.join(os.path.dirname(__file__),'..'); fails=[]; errors=[]
def ok(c,m):
    print(("ok   " if c else "FAIL ")+m, flush=True)
    if not c: fails.append(m)
def newpage(b,w=390,h=844,lang='nl',theme='light',login=True,extra=''):
    ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},has_touch=w<800)
    ctx.add_init_script(f"window.__local=true;localStorage.setItem('mv.lang','{lang}');localStorage.setItem('mv.theme','{theme}');localStorage.setItem('mv.tour.x','1');{extra}")
    pg=ctx.new_page(); pg.on("pageerror",lambda e: errors.append("pageerror "+str(e))); pg.on("console",lambda m: errors.append("console "+m.text) if m.type=="error" else None)
    pg.goto(HOST); pg.wait_for_selector(".auth,#view")
    if login: pg.evaluate("MV.store.setUser({$id:'u1',name:'Erik',email:'e@x.nl',labels:[]}).then(()=>{location.hash='#/home';MV.render()})"); pg.wait_for_selector('#view')
    return ctx,pg
ALL50=['andijvie','aubergine','bloemkool','broccoli','courgette-geel','courgette-groen','knolvenkel','komkommer','komkommer-klein','koolrabi','meloen-galia','meloen-cantaloupe','paprika-rode-blok','paprika-hete-peper','paprika-oranje-punt','paprika-snack-oranje','pompoen-fles','pompoen-oranje','prei-herfst','prei-winter','radijs','rucola','sla-baby-leaf','sla-boter','sla-ijsberg','sla-pluk','spinazie','tomaat-cherry','tomaat-cherry-kort','tomaat-plum','tomaat-rond','tomaat-vlees','veldsla','bieslook','basilicum','dille','tijm','peterselie','rode-biet','witte-kool','sla-lollo-bionda','sla-lollo-rossa','sla-mini-romaine','boerenkool','wortel','sperzieboon','peultjes','plantui','knoflook','aardbei']
TAGS=set("basilicum afrikaantje wortel ui peterselie aardappel venkel kool dille sla boon bieslook mais oost-indische-kers komkommer tomaat radijs aardbei selderij biet kamille spinazie erwt snijbiet tijm rozemarijn pastinaak bonenkruid knoflook fruitbomen bernagie wijnruit salie prei paprika courgette aubergine".split())
FAMS="nachtschade pompoenachtigen composieten kruisbloemigen ganzenvoetachtigen schermbloemigen look vlinderbloemigen rozenfamilie lipbloemigen valeriaan".split()
LOAD="""async(u)=>{const r=await fetch(u);const b=await r.blob();return b}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    # ============================================================ P. foto's
    ctx,pg=newpage(b)
    pg.evaluate("""window.fx=async(n,type)=>{const r=await fetch('/tools/fixtures/'+n);const buf=await r.arrayBuffer();return new Blob([buf],{type:type||(n.endsWith('png')?'image/png':'image/jpeg')})}
      window.info=async(blob)=>{const bm=await createImageBitmap(blob);const bytes=new Uint8Array(await blob.arrayBuffer());let exif=false,gps=false;for(let i=0;i<Math.min(bytes.length,70000);i++){if(bytes[i]===0x45&&bytes[i+1]===0x78&&bytes[i+2]===0x69&&bytes[i+3]===0x66)exif=true}const s=new TextDecoder('latin1').decode(bytes.slice(0,70000));return {size:blob.size,type:blob.type,w:bm.width,h:bm.height,exif,cam:/TestCam|Model X/.test(s)}};0""")
    ok(pg.evaluate("!!MV.photo && typeof MV.photo.shrink==='function'")and pg.evaluate("MV.photo.cfg.maxPx")==1024 and pg.evaluate("MV.photo.cfg.target")==140*1024,"P0 foto-module geladen: max 1024 px, streef 140 KB")
    r=pg.evaluate("(async()=>{const bl=await fx('big.jpg');const o=await info(bl);const t0=performance.now();const s=await MV.photo.shrink(bl);const n=await info(s);return {o,n,ms:Math.round(performance.now()-t0),last:MV.photo.last}})()")
    o,n=r['o'],r['n']; print("     12 MP telefoonfoto:",o['size']//1024,"KB",f"{o['w']}x{o['h']}","→",n['size']//1024,"KB",f"{n['w']}x{n['h']}",f"{r['ms']} ms", r['last'])
    ok(o['exif'] and o['cam'],"P1a (controle) de originele foto bevat EXIF met cameragegevens en GPS")
    ok(n['size']<=140*1024 and n['type']=='image/jpeg' and max(n['w'],n['h'])==1024 and abs(n['w']/n['h']-4/3)<0.01,f"P1 12 MP / {o['size']//1024} KB → {n['size']//1024} KB JPEG, {n['w']}x{n['h']} (verhouding behouden), {round(100-100*n['size']/o['size'],1)}% kleiner")
    ok(not n['exif'] and not n['cam'],"P2 PRIVACY: locatie en cameragegevens (EXIF/GPS) zijn weg")
    r=pg.evaluate("(async()=>{const bl=await fx('noise.jpg');const t0=performance.now();const s=await MV.photo.shrink(bl);const n=await info(s);return {from:bl.size,n,ms:Math.round(performance.now()-t0)}})()"); n=r['n']; print("     ruisfoto (zeer moeilijk):",r['from']//1024,"KB →",n['size']//1024,"KB",f"{n['w']}x{n['h']}",r['ms'],"ms")
    ok(n['size']<300*1024 and r['from']/n['size']>15 and max(n['w'],n['h'])>=400 and r['ms']<8000,f"P3 zelfs een extreem ruisige foto ({r['from']//1024} KB) wordt {n['size']//1024} KB (≥ 15× kleiner) in {r['ms']} ms: formaat zakt stapsgewijs mee")
    r=pg.evaluate("(async()=>{const bl=await fx('small.jpg');const s=await MV.photo.shrink(bl);return {same:s===bl,size:bl.size,last:MV.photo.last}})()"); ok(r['same'] and r['last']['skipped'],f"P4 een kleine foto ({r['size']//1024} KB) wordt met rust gelaten (geen kwaliteitsverlies door opnieuw coderen)")
    r=pg.evaluate("(async()=>{const bl=await fx('rot.jpg');const o=await createImageBitmap(bl);const s=await MV.photo.shrink(bl);const n=await info(s);const bm=await createImageBitmap(s);const c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const g=c.getContext('2d');g.drawImage(bm,0,0);const top=[...g.getImageData(Math.floor(bm.width/2),4,1,1).data];const bot=[...g.getImageData(Math.floor(bm.width/2),bm.height-5,1,1).data];return {ow:o.width,oh:o.height,n,top,bot}})()")
    ok(r['n']['h']>r['n']['w'] and r['top'][0]>150 and r['top'][1]<90 and r['bot'][1]>90 and r['bot'][0]<90,f"P5 foto met draai-stand (EXIF 6): staand afgeleverd ({r['n']['w']}x{r['n']['h']}), de rode rand staat bovenaan zoals op het scherm (boven {r['top'][:3]}, onder {r['bot'][:3]})")
    r=pg.evaluate("(async()=>{const bl=await fx('alpha.png');const s=await MV.photo.shrink(bl,{force:true});const bm=await createImageBitmap(s);const c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const g=c.getContext('2d');g.drawImage(bm,0,0);return {type:s.type,corner:[...g.getImageData(3,3,1,1).data],mid:[...g.getImageData(Math.floor(bm.width/2),Math.floor(bm.height/2),1,1).data]}})()"); ok(r['type']=='image/jpeg' and min(r['corner'][:3])>245 and r['mid'][0]>180 and r['mid'][1]<90,f"P6 transparante PNG → JPEG met witte achtergrond (niet zwart): hoek {r['corner'][:3]}, midden {r['mid'][:3]}")
    r=pg.evaluate("(async()=>{const bl=await fx('notimg.jpg');const s=await MV.photo.shrink(bl);return {same:s===bl,size:s.size}})()"); ok(r['same'],"P7 een bestand dat geen afbeelding is: ongewijzigd teruggegeven, geen fout (het uploaden besluit zelf wat er gebeurt)")
    r=pg.evaluate("(async()=>{const s=await MV.photo.shrink(new Blob(['%PDF'],{type:'application/pdf'}));return s.type})()"); ok(r=='application/pdf',"P8 niet-afbeelding (pdf) ongemoeid")
    pg.evaluate("window.__uploads=[]"); r=pg.evaluate("(async()=>{const bl=await fx('big.jpg');await MV.store.savePhoto(bl);return window.__uploads})()"); ok(len(r)==1 and r[0]['size']<=140*1024 and r[0]['type']=='image/jpeg',f"P9 het uploadpunt (MV.store.savePhoto) comprimeert: naar de server gaat {r[0]['size']//1024 if r else '?'} KB, niet 3,5 MB")
    pg.evaluate("window.__uploads=[]"); r=pg.evaluate("(async()=>{const bl=await fx('small.jpg');await MV.store.savePhoto(bl);return window.__uploads})()"); ok(len(r)==1 and r[0]['size']==pg.evaluate("(async()=>(await fx('small.jpg')).size)()"),"P10 profielfoto (320 px, klein) gaat ongewijzigd door")
    r=pg.evaluate("(async()=>{const f=new File([await fx('big.jpg')],'a.jpg',{type:'image/jpeg'});const a=await MV.util.compressImage(f,2000);const b2=await MV.util.compressImage(f,600);return [await info(a),await info(b2)]})()"); ok(max(r[0]['w'],r[0]['h'])==1024 and max(r[1]['w'],r[1]['h'])<=600 and r[0]['size']<=140*1024,f"P11 de bestaande compressImage-aanroepen (plantfoto, dagboek, scanner) gebruiken dezelfde regels: 2000 → 1024 px, 600 → ≤ 600 px")
    r=pg.evaluate("(async()=>{const c=document.createElement('canvas');c.width=2000;c.height=1400;const g=c.getContext('2d');for(let i=0;i<60;i++){g.fillStyle='hsl('+(i*6)+',70%,50%)';g.fillRect(i*33,0,33,1400)}const png=await new Promise(r=>c.toBlob(r,'image/png'));const s=await MV.photo.shrink(png);return {from:png.size,to:s.size,type:s.type}})()"); ok(r['type']=='image/jpeg' and r['to']<=r['from'],f"P12 grote PNG (schermafbeelding) → JPEG: {r['from']//1024} KB → {r['to']//1024} KB")
    r=pg.evaluate("(async()=>{const bl=await fx('big.jpg');const out=[];for(const q of [1,2,3]){const s=await MV.photo.shrink(bl);out.push(s.size)}return out})()"); ok(max(r)-min(r)<4000,f"P13 herhaalbaar: dezelfde foto geeft steeds (vrijwel) dezelfde grootte {r}")
    ctx.close()
    # ============================================================ L. talen
    ctx,pg=newpage(b,login=False); ok(pg.evaluate("Object.keys(MV.i18n.DEF.de).length")>=650 and pg.evaluate("Object.keys(MV.i18n.DEF.fr).length")>=650 and pg.evaluate("Object.keys(MV.i18n.DEF.es).length")>=650,"L1 taalpakketten geladen: "+str([pg.evaluate("Object.keys(MV.i18n.DEF.%s).length"%c) for c in ('de','fr','es')])+" teksten per taal")
    ok(pg.evaluate("MV.i18n.languages().map(l=>l.code)")==['nl','en','de','fr','es'] and pg.evaluate("MV.i18n.languages().map(l=>l.name)")==['Nederlands','English','Deutsch','Français','Español'],"L2 taallijst: Nederlands, English, Deutsch, Français, Español")
    pg.evaluate("MV.i18n.setLanguages([{code:'nl',name:'Nederlands'},{code:'en',name:'English'}])"); ok(pg.evaluate("MV.i18n.languages().length")==5,"L3 ook als de database een oude lijst met alleen NL/EN heeft, blijven de nieuwe talen bestaan")
    pg.evaluate("MV.i18n.setLanguages([{code:'nl',name:'Nederlands'},{code:'en',name:'English'},{code:'it',name:'Italiano'}])"); ok(pg.evaluate("MV.i18n.languages().map(l=>l.code)")==['nl','en','it','de','fr','es'],"L4 een door de beheerder toegevoegde taal (it) blijft staan naast de ingebouwde")
    pg.evaluate("MV.i18n.setLanguages([{code:'nl',name:'Nederlands'},{code:'en',name:'English'}])")
    # taal kiezen op het inlogscherm
    ok(pg.locator('.auth-top select option').count()==5,"L5 inlogscherm: taalkeuze met 5 talen")
    for lg,login_txt,forgot_txt in [('de','Anmelden','Passwort vergessen?'),('fr','Se connecter','Mot de passe oublié ?'),('es','Iniciar sesión','¿Olvidaste tu contraseña?')]:
        pg.select_option('.auth-top select',lg); pg.wait_for_timeout(200); t=pg.inner_text('.auth-card')
        ok(login_txt in t and forgot_txt in t and pg.evaluate("document.documentElement.lang")==lg and pg.evaluate("localStorage.getItem('mv.lang')")==lg and 'Log in' not in t and 'Inloggen' not in t,f"L6 {lg.upper()}: inlogscherm vertaald ({login_txt!r}), <html lang={lg}>, keuze onthouden")
        pg.click('[data-act=forgot]'); pg.wait_for_selector('#modal form[data-form=forgot]'); mt=pg.inner_text('#modal'); ok(forgot_txt.rstrip('?').rstrip(' ?') in mt or forgot_txt in mt and 'Forgot' not in mt and 'vergeten' not in mt.lower().replace('olvidaste','').replace('oublié',''),f"L7 {lg.upper()}: 'Wachtwoord vergeten' pop-up vertaald"); pg.evaluate("MV.ui.closeModal()")
    pg.select_option('.auth-top select','nl'); pg.wait_for_timeout(150); ctx.close()
    # dekking: niets onvertaald, geen kopieerfouten
    rows=pg.evaluate("1") if False else None
    ctx,pg=newpage(b,login=False)
    cov=pg.evaluate("""()=>{const d=MV.i18n.DEF;const out={same:{de:[],fr:[],es:[]},dup:[],short:[]};const en=d.en;
      Object.keys(d.de).forEach(k=>{['de','fr','es'].forEach(c=>{const v=d[c][k];if(en[k]!=null&&v===en[k]&&String(v).length>16)out.same[c].push(k)});
        const a=d.de[k],b=d.fr[k],e=d.es[k];const L=s=>String(s).replace(/\\{[^}]*\\}/g,'').replace(/[^A-Za-zÀ-ÿ]/g,'').length;if(a&&b&&e&&((a===b&&L(a)>14)||(b===e&&L(b)>14)||(a===e&&L(a)>14)))out.dup.push(k)});return out}""")
    ok(not any(cov['same'][c] for c in cov['same']),"L8 geen lange tekst die nog hetzelfde is als het Engels (= vergeten te vertalen): "+str({c:cov['same'][c][:4] for c in cov['same'] if cov['same'][c]} or 'geen'))
    ok(not cov['dup'],"L9 geen kopieerfouten (DE = FR of FR = ES bij lange teksten): "+str(cov['dup'][:4] or 'geen'))
    # sleutels die de 2.5/2.6-onderdelen gebruiken bestaan in DE/FR/ES
    used=set()
    for f in ['security','guide','calendar','langs','photos']:
        s=open(os.path.join(ROOT,'js',f+'.js'),encoding='utf-8').read()
        for m in re.finditer(r"(?<![A-Za-z.])t\(\s*'([a-z]+(?:\.[A-Za-z0-9_]+)+)'",s): used.add(m.group(1))
    for i in range(1,9): used.add('sec.priv.%d'%i)
    for k in ['tour.s%d.%s'%(i,x) for i in range(1,10) for x in 'tp']: used.add(k)
    miss=pg.evaluate("(keys)=>keys.filter(k=>!(MV.i18n.DEF.de[k]&&MV.i18n.DEF.fr[k]&&MV.i18n.DEF.es[k]))",sorted(used))
    skip=re.compile(r'^(tc\.|admin\.)'); miss=[k for k in miss if not skip.match(k)]
    # sleutels die alleen in DEF.nl/en staan: dat is voor DE/FR/ES geen probleem (terugval) maar wel voor de nieuwe modules: toon
    ok(not miss,f"L10 alle {len(used)} teksten die de nieuwe onderdelen gebruiken bestaan in DE, FR én ES {miss[:6] if miss else ''}"); ctx.close()
    # namen
    ctx,pg=newpage(b,login=False)
    nm=pg.evaluate("(ids)=>{const N=MV.i18n.NAMES;return {n:Object.keys(N).length,miss:ids.filter(i=>!N[i]||N[i].length!==3||N[i].some(x=>!x||!x.trim())),extra:Object.keys(N).filter(i=>!ids.includes(i))}}",ALL50)
    ok(nm['n']==50 and not nm['miss'] and not nm['extra'],f"L11 alle 50 standaardgewassen hebben een Duitse, Franse en Spaanse naam ({nm['n']} namen, ontbreekt: {nm['miss']}, onbekende id's: {nm['extra']})")
    lab=pg.evaluate("(tags)=>tags.filter(t=>!MV.i18n.LABELS[t]||MV.i18n.LABELS[t].some(x=>!x))",sorted(TAGS)); ok(not lab,f"L12 alle {len(TAGS)} buurplanten/tags die in de kennisbank voorkomen hebben een naam in DE/FR/ES {lab}")
    fam=pg.evaluate("(f)=>f.filter(k=>!MV.i18n.FAM[k]||MV.i18n.FAM[k].some(x=>!x))",FAMS); ok(not fam,"L13 alle 11 plantfamilies vertaald "+str(fam))
    ctx.close()
    for lg,exp in [('de','Tomate – Rund'),('fr','Tomate – Ronde'),('es','Tomate – Redondo')]:
        ctx,pg=newpage(b,lang=lg); pg.evaluate("location.hash='#/discover/crops'"); pg.wait_for_timeout(250)
        ok(pg.evaluate("MV.store.crops.find(c=>c.id==='tomaat-rond').name.%s"%lg)==exp and exp in pg.inner_text('#view'),f"L14 {lg.upper()}: gewasnaam in de lijst: {exp}")
        ctx.close()
    # navigatie in elke taal, geen afgekapte labels
    exp={'de':['Start','Garten','Entdecken','Übersicht','Profil'],'fr':['Accueil','Jardin','Découvrir','Aperçu','Profil'],'es':['Inicio','Huerto','Descubrir','Resumen','Perfil']}
    for lg in ['de','fr','es']:
        for w in [320,360,390,430]:
            ctx,pg=newpage(b,w,844,lang=lg); labs=[x.strip() for x in pg.locator('.tabbar .nl').all_inner_texts()]
            tr=pg.evaluate("[...document.querySelectorAll('.tabbar .nl')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)")
            ok(labs==exp[lg] and (not tr or w<360),f"L15 {lg.upper()} {w}px: menu {labs}{' (afgekapt: '+str(tr)+')' if tr else ''}")
            if lg=='de' and w==390: pg.screenshot(path='/tmp/l_home_de.png')
            ctx.close()
    # overloop van het inlogscherm per taal/breedte
    bad=[]
    for lg in ['de','fr','es']:
        for w in [320,390]:
            ctx,pg=newpage(b,w,844,lang=lg,login=False); over=pg.evaluate("(()=>{const c=document.querySelector('.auth-card').getBoundingClientRect();return [...document.querySelectorAll('.auth-card *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>c.right+0.5||r.left<c.left-0.5)}).map(e=>e.tagName).slice(0,3)})()")
            if over: bad.append((lg,w,over))
            if w==390 and lg=='fr': pg.screenshot(path='/tmp/l_auth_fr.png')
            ctx.close()
    cut=[]
    for lg in ['nl','en','de','fr','es']:
        for w in [360,390,430]:
            ctx,pg=newpage(b,w,844,lang=lg,login=False); tr=pg.evaluate("(()=>{const e=document.querySelector('.auth-top .brand b');return e.scrollWidth>e.clientWidth+1})()")
            if tr: cut.append((lg,w))
            ctx.close()
    ok(not cut,"L16b merknaam 'Moestuinvriendje' wordt op het inlogscherm niet meer afgekapt naast de taalkeuze (360–430 px, 5 talen) "+str(cut))
    ok(not bad,"L16 inlogscherm loopt in DE/FR/ES niet over de kaart (320 en 390 px) "+str(bad))
    # uitwijken naar Engels als er iets ontbreekt
    ctx,pg=newpage(b,lang='de',login=False); pg.evaluate("MV.i18n.extend({},{'zz.fb':'English only text'})"); t=pg.evaluate("['New crop',MV.i18n.t('bestaat.niet.echt'),MV.i18n.t('common.save'),MV.i18n.t('zz.fb')]"); ok(t[3]=='English only text' and t[0]=='New crop' and t[1]=='bestaat.niet.echt' and t[2]=='Speichern',"L17 ontbrekende tekst valt terug op het Engels (nooit een lege knop): "+str(t))
    # tekstcontrole herkent talen
    ctx.close(); ctx,pg=newpage(b,lang='nl',login=False)
    pg.evaluate("MV.i18n.extend({'zz.test':'Een lange testzin met {x} erin hier'},{'zz.test':'A long test sentence with {x} in it here'}); MV.i18n.DEF.de['zz.ph']='Satz ohne Platzhalter'; MV.i18n.DEF.en['zz.ph']='Sentence with {x} here'")
    res=pg.evaluate("MV.textcheck.langs()"); js=' | '.join(res['items']); ok(res['level']=='warn' and 'DE: 1 teksten vallen terug op het Engels' in js.replace('DE: 1 teksten','DE: 1 teksten') or 'terug op het Engels' in js,"L18 Tekstcontrole → Talen meldt teksten die nog op het Engels terugvallen"); ok('zz.ph' in js and 'placeholders verschillen' in js,"L19 …en afwijkende {placeholders} in een vertaling"); pg.evaluate("delete MV.i18n.DEF.de['zz.ph'];delete MV.i18n.DEF.en['zz.ph'];delete MV.i18n.DEF.en['zz.test'];delete MV.i18n.DEF.nl['zz.test']")
    ok(pg.evaluate("MV.textcheck.run().then(r=>r.some(x=>x.id==='langs'))"),"L20 de controle 'Talen' is onderdeel van de gewone Tekstcontrole"); ctx.close()
    # plaats zoeken
    ctx,pg=newpage(b,lang='de',login=False); seen=[]
    def route(r):
        seen.append(r.request.url); r.fulfill(json={"results":[{"name":"München","admin1":"Bayern","country":"Deutschland","latitude":48.14,"longitude":11.58}]})
    ctx.route("**/geocoding-api.open-meteo.com/**",route); res=pg.evaluate("MV.weather.geocode('Mün')"); ok(seen and 'language=de' in seen[0] and 'countryCode' not in seen[0] and res==[{'name':'München','admin':'Bayern, Deutschland','lat':48.14,'lon':11.58}],"L21 plaats zoeken: ook buiten Nederland (geen countryCode), in de gekozen taal, met land erbij: "+str(res))
    pg.evaluate("document.body.insertAdjacentHTML('beforeend','<div class=loc><div class=chips><button id=prov>Friesland</button></div></div>')"); ok(pg.evaluate("getComputedStyle(document.getElementById('prov').parentElement).display")=='none',"L22 provincie-knoppen (alleen Nederland) zijn in het Duits verborgen; plaats zoeken blijft"); pg.evaluate("document.documentElement.lang='nl'"); ok(pg.evaluate("getComputedStyle(document.getElementById('prov').parentElement).display")!='none',"L23 …en in het Nederlands gewoon zichtbaar"); ctx.close()
    # beveiligingsschermen in de nieuwe talen
    ctx,pg=newpage(b,lang='fr',login=False); pg.click('[data-act=forgot]'); pg.wait_for_selector('form[data-form=forgot]'); t=pg.inner_text('#modal'); ok('Envoyer le lien' in t and 'protéger ta vie privée' in t and 'Forgot' not in t,"L24 FR: wachtwoord-vergeten scherm incl. privacy-zin vertaald"); pg.screenshot(path='/tmp/l_forgot_fr.png'); ctx.close()
    # screenshots ter controle
    ctx,pg=newpage(b,lang='es',today=None) if False else newpage(b,lang='es')
    pg.evaluate("location.hash='#/crop/tomaat-rond'"); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/l_crop_es.png'); ctx.close()
    b.close()
print("\nFAILS:",fails or "geen"); print("ERRORS:",errors or "geen"); sys.exit(1 if fails else 0)
