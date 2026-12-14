import sys, json, datetime
from playwright.sync_api import sync_playwright
EXE="/opt/pw-browsers/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell"
BASE="http://localhost:8765/index.html"; today=datetime.date.today()
def wx(route):
    days=[(today+datetime.timedelta(days=i)).isoformat() for i in range(7)]
    route.fulfill(json={"current":{"temperature_2m":9,"weather_code":2},"daily":{"time":days,"temperature_2m_min":[6]*7,"temperature_2m_max":[14]*7,"wind_gusts_10m_max":[30]*7,"precipitation_sum":[0]*7,"weather_code":[1,2,3,61,0,0,0]}})
def run(jobs, w=390, h=844, theme="light", scale=2):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=EXE,args=["--no-sandbox"])
        ctx=b.new_context(locale="nl-NL",viewport={"width":w,"height":h},device_scale_factor=scale); ctx.route("**/*open-meteo.com/**",wx)
        ctx.add_init_script(f"localStorage.setItem('mv.theme','{theme}')")
        pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
        pg.goto(BASE); pg.wait_for_selector(".auth-card"); pg.click("[data-act=testAccount]")
        pg.wait_for_function("MV.store.plants.length===9 && MV.store.logs.length>40 && MV.store.seeds.length===6",timeout=60000); pg.wait_for_selector(".sos"); pg.wait_for_timeout(800)
        pg.evaluate("document.getElementById('toasts')&&document.getElementById('toasts').remove()")
        for name,route,sel,scroll in jobs:
            pg.evaluate(f"location.hash='#/{route}'"); pg.wait_for_timeout(900); pg.evaluate("document.getElementById('toasts')&&document.getElementById('toasts').remove()")
            if sel: 
                el=pg.locator(sel).first; el.scroll_into_view_if_needed(); pg.wait_for_timeout(200)
            elif scroll is not None: pg.evaluate(f"window.scrollTo(0,{scroll})"); pg.wait_for_timeout(250)
            pg.screenshot(path=f"/home/claude/shots/{name}.png")
        b.close(); print("errors:",errs or "geen")
if __name__=="__main__":
    jobs=json.loads(sys.argv[1]); a=sys.argv[2:]
    run(jobs, int(a[0]) if a else 390, int(a[1]) if len(a)>1 else 844, a[2] if len(a)>2 else "light")
