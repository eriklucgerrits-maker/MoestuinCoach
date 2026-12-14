# Audit: knoppen/elementen die buiten hun vak vallen, over de rand lopen of tekst afknippen - over 4 schermformaten x licht/nacht x alle schermen
import json, sys, datetime
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
BASE="http://localhost:8765/index.html"; today=datetime.date.today()
def wx(route):
    days=[(today+datetime.timedelta(days=i)).isoformat() for i in range(7)]
    route.fulfill(json={"current":{"temperature_2m":9,"weather_code":2},"daily":{"time":days,"temperature_2m_min":[2,-1,3,5,6,6,7],"temperature_2m_max":[8,9,12,14,16,31,15],"wind_gusts_10m_max":[30,65,40,30,30,30,30],"precipitation_sum":[0]*7,"weather_code":[1,2,3,61,0,0,0]}})
AUDIT="""()=>{
 const bad=[]; const vw=document.documentElement.clientWidth;
 const SCROLL='.hscroll,.chips.scroll,.picker,.gantt,.matrix-wrap,.table-wrap,.stepper,.mpills,.seg,.sheet-body,.heat,.wx-days,.crop-grid';
 const desc=(el)=>el.tagName.toLowerCase()+'.'+String(el.className&&el.className.baseVal!==undefined?el.className.baseVal:el.className).trim().split(/\\s+/).slice(0,3).join('.')+' "'+(el.textContent||'').trim().slice(0,24)+'"';
 document.querySelectorAll('.btn,.chip,.icon-btn,.check,.seg>*,.row,.card,.group,.pick,.crop-card,.rc,.ccard,.mini,.hero,.note,.fact,.row-main,.row-end,input,select,textarea,.sos,.back,.wx-chip,.pc-main,.seed-main').forEach(el=>{
   const r=el.getBoundingClientRect(); if(r.width===0||r.height===0) return; const inScroll=!!el.closest(SCROLL);
   if(!inScroll && (r.right>vw+1||r.left<-1)) bad.push(['viewport',desc(el),Math.round(r.left),Math.round(r.right),vw]);
   const p=el.parentElement; if(p && !inScroll){ const pr=p.getBoundingClientRect(); const cs=getComputedStyle(p); if(cs.overflow==='visible' && pr.width>0 && (r.right>pr.right+1.5||r.left<pr.left-1.5)) bad.push(['parent',desc(el),'in',desc(p),Math.round(r.right-pr.right)]); }
   if(el.matches('.btn,.chip,.back') && el.scrollWidth>el.clientWidth+1) bad.push(['clip',desc(el),el.scrollWidth,el.clientWidth]);
 });
 if(document.documentElement.scrollWidth>vw+1) bad.push(['pageScroll',document.documentElement.scrollWidth,vw]);
 return bad;}"""
VIEWS=[("iphone",390,844),("ipadmini",744,1133),("ipadland",1024,768),("desktop",1440,900)]
ROUTES=["home","garden/active","garden/done","garden/seeds","discover/calendar","discover/crops","crop/tomaat-rond","crop/paprika-hete-peper","insights","plant:0","plant:0:diary","plant:0:know","plant:1","start","doctor","settings","testlab","admin/crops","admin/translations","admin/stats","admin/settings"]
tot=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
    for theme in ["light","dark"]:
        for vname,w,h in VIEWS:
            ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h}); ctx.route("**/*open-meteo.com/**",wx); ctx.add_init_script(f"localStorage.setItem('mv.theme','{theme}')")
            pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
            pg.goto(BASE); pg.wait_for_selector(".auth-card"); pg.click("[data-act=testAccount]")
            pg.wait_for_function("MV.store.plants.length===9 && MV.store.logs.length>40 && MV.store.seeds.length===6",timeout=60000); pg.wait_for_selector(".sos"); pg.wait_for_timeout(500)
            ids=pg.evaluate("MV.store.plants.map(p=>p.$id)")
            for r in ROUTES:
                route=r
                if r.startswith("plant:"):
                    parts=r.split(":"); route="plant/"+ids[int(parts[1])]; pg.evaluate("MV.S.plantTab=%s"%json.dumps(parts[2] if len(parts)>2 else 'plan'))
                pg.evaluate(f"location.hash='#/{route}'"); pg.wait_for_timeout(450)
                if r=="admin/crops": pass
                res=pg.evaluate(AUDIT)
                if r=="garden/seeds" or r=="home": pass
                for x in res: print(f"[{theme}/{vname}] {r}: {x}"); tot+=1
            # modals
            for label,js in [("sheet-checkin","MV.act.checkin({dataset:{plant:MV.store.plants[0].$id,key:'germinate',kind:'step'}})"),("sheet-seed","MV.act.editSeed({dataset:{}})"),("sheet-crop","MV.act.editCrop({dataset:{id:'tomaat-rond'}})")]:
                pg.evaluate("location.hash='#/home'"); pg.wait_for_timeout(250); pg.evaluate(js); pg.wait_for_timeout(450)
                res=pg.evaluate(AUDIT)
                for x in res: print(f"[{theme}/{vname}] {label}: {x}"); tot+=1
                pg.evaluate("MV.ui.closeModal()")
            if errs: print(f"[{theme}/{vname}] ERRORS:",errs[:3]); tot+=1
            ctx.close()
    b.close()
print("TOTAAL PROBLEMEN:",tot)
