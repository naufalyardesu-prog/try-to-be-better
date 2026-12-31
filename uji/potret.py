import os
import json,datetime,sys,urllib.request
from playwright.sync_api import sync_playwright
O=os.path.dirname(os.path.abspath(__file__))+'/foto/'; import os; os.makedirs(O,exist_ok=True)
g=lambda u:urllib.request.build_opener(urllib.request.ProxyHandler({})).open('http://localhost:'+u).read()
g('8941/__ulang')
IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
PUSH="""(()=>{let s=null;PushManager.prototype.subscribe=async function(o){const j=await fetch('/__hp').then(r=>r.json());s={endpoint:j.endpoint,options:{applicationServerKey:o.applicationServerKey.buffer||o.applicationServerKey},toJSON:()=>j,unsubscribe:async()=>{s=null;return true}};return s};PushManager.prototype.getSubscription=async()=>s})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def baru(w=390,h=844,ua=IPHONE,standalone=True,s=2,push=True):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=s,has_touch=True,is_mobile=w<700,timezone_id='Asia/Jakarta',locale='id-ID',user_agent=ua); c.grant_permissions(['notifications'],origin='http://localhost:8940')
        pg=c.new_page(); pg.errs=[]; pg.on('console',lambda m:pg.errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e:pg.errs.append('PAGEERR '+str(e)))
        pg.add_init_script(f"Object.defineProperty(navigator,'standalone',{{value:{str(standalone).lower()}}});"+(PUSH if push else ''))
        return pg
    def ket(pg,x): pg.locator(f'[data-tuts="{x}"]').click()
    pg=baru(); pg.goto('http://localhost:8940/'); pg.wait_for_timeout(1500); pg.screenshot(path=O+'01-depan.png')
    pg.click('#b-mulai'); pg.wait_for_timeout(700); pg.screenshot(path=O+'02-pin.png')
    for x in '2408': ket(pg,x)
    pg.wait_for_timeout(1400); pg.screenshot(path=O+'03-pin4.png')
    for x in '99': ket(pg,x)
    pg.wait_for_timeout(600)
    for x in '240899': ket(pg,x)
    pg.wait_for_timeout(2600); pg.screenshot(path=O+'04-beranda.png'); print('err',pg.errs)
    pg.locator('#nav [data-tab=pengingat]').click(); pg.wait_for_timeout(700); pg.screenshot(path=O+'05-pengingat.png',full_page=True)
    pg.locator('#t-pengingat [data-push=nyala]').click(); pg.wait_for_timeout(1800); pg.screenshot(path=O+'06-nyala.png'); print('push',g('8940/__kiriman')[:300])
    pg.locator('#nav [data-tab=atur]').click(); pg.wait_for_timeout(700); pg.screenshot(path=O+'07-atur.png',full_page=True); print('err',pg.errs)
    g('8940/__env?x=')
    pg=baru(standalone=False); pg.goto('http://localhost:8940/'); pg.wait_for_timeout(1200); pg.click('#b-mulai'); pg.wait_for_timeout(500); pg.screenshot(path=O+'08-pasang.png')
    pg.locator('[data-tuts=nanti]').click(); pg.wait_for_timeout(1500); pg.locator('#nav [data-tab=atur]').click(); pg.wait_for_timeout(600); pg.screenshot(path=O+'09-sambung.png'); print('err',pg.errs)
    g('8940/__env?x=http://localhost:8941/exec')
    pg=baru(320,568,s=2); pg.goto('http://localhost:8940/'); pg.wait_for_timeout(1200); pg.click('#b-mulai'); pg.wait_for_timeout(900); pg.screenshot(path=O+'10-kecil.png')
    pg=baru(1280,800,ua=None,s=1); pg.goto('http://localhost:8940/'); pg.wait_for_timeout(1200); pg.click('#b-mulai'); pg.wait_for_timeout(900); pg.screenshot(path=O+'11-lebar.png'); print('err',pg.errs)
    b.close()
