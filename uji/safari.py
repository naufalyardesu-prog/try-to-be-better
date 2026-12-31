# Tes di mesin Safari (WebKitGTK), karena yang dipakai iPhone. Jalankan: xvfb-run -a python3 uji/safari.py
import json,time,urllib.request,os
from selenium import webdriver
from selenium.webdriver.webkitgtk.service import Service
from selenium.webdriver.webkitgtk.options import Options
g=lambda u:urllib.request.build_opener(urllib.request.ProxyHandler({})).open('http://localhost:'+u).read()
g('8941/__ulang'); g('8940/__kuki?x=1'); O=os.path.dirname(os.path.abspath(__file__))+'/baru/'; os.environ['no_proxy']='localhost'; os.environ['WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS']='1'
o=Options(); o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'; o.add_argument('--automation')
d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver')); d.set_window_size(430,900); ok=gagal=0
def cek(n,a,b=True):
    global ok,gagal
    if a==b: ok+=1; print('  lulus ',n)
    else: gagal+=1; print('  GAGAL ',n,'| dapat',str(a)[:300],'| harusnya',b)
J=lambda s,*a:d.execute_script(s,*a)
try:
    d.get('http://localhost:8940/'); time.sleep(2.5); print(J('return navigator.userAgent'))
    J("window.__g=[];addEventListener('error',e=>__g.push(e.message));addEventListener('unhandledrejection',e=>__g.push('janji: '+(e.reason&&e.reason.message)))")
    cek('halaman depan',J("return document.querySelector('#dp-a h1').textContent"),'Try to be better'); time.sleep(4); print('  3D:',J("return PG?[PG.di,PG.jalan,PG.r.capabilities.maxTextureSize]:'pakai gambar diam'")); d.save_screenshot(O+'w1.png')
    kl=lambda s,t=.5:(J("document.querySelector(arguments[0]).click()",s),time.sleep(t))
    kl('#b-mulai',2); cek('layar PIN',J("return document.querySelector('#dp-b h2')?.textContent"),'Bikin PIN'); 
    def pin(x,t):
        for c in x: J("document.querySelector(`[data-tuts='${arguments[0]}']`).click()",c)
        time.sleep(t)
    pin('2408',1.6); d.save_screenshot(O+'w2.png'); pin('99',.7); pin('240899',3.5); cek('masuk',J("return A.masuk"),1); time.sleep(.8); d.save_screenshot(O+'w3.png')
    J("""const el=document.querySelector('#hr-r .rel'),r=el.getBoundingClientRect(),u=(r.width-8)/5,y=r.top+20,x=r.left+4+u*4.5;for(const t of['pointerdown','pointerup'])el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:3,pointerType:'touch',button:0}))"""); time.sleep(3.2)
    cek('catat jamaah',J("return Object.values(S.hari[kini().k].a)"),[4]); cek('nyampe Sheet',[r[4] for r in json.loads(g('8941/__isi'))['buku']['Harian']['baris'][1:]],[1]); d.save_screenshot(O+'w4.png')
    for t in ['amalan','performa','pengingat','atur']: kl(f'nav [data-tab={t}]',.7); d.save_screenshot(O+f'w-{t}.png')
    cek('tidak melebar',J("return document.documentElement.scrollWidth<=innerWidth")); cek('huruf kebaca',J("return [...document.fonts].some(f=>f.family.includes('Jakarta')&&f.status=='loaded')"))
    cek('status notif jujur',J("return statusPush()") in ('gabisa','mati')); cek('service worker',J("return !!navigator.serviceWorker")); J("arah('/?buka=tahajud')"); time.sleep(.6); d.save_screenshot(O+'w5.png'); cek('lembar kebuka',J("return document.querySelector('#isi h2').textContent"),'Tahajud'); J("tutup();buka('exp')"); time.sleep(.8); d.save_screenshot(O+'w6.png'); cek('tanpa galat',J("return __g"),[])
finally: print('lulus',ok,'gagal',gagal); d.quit(); g('8940/__kuki?x=0')
