# Foto semua layar buat dicek mata: python3 uji/potret2.py [saringan]
import json,datetime,sys,os,urllib.request
from playwright.sync_api import sync_playwright
O=os.path.dirname(os.path.abspath(__file__))+'/baru/'; os.makedirs(O,exist_ok=True); SARING=sys.argv[1].split(',') if len(sys.argv)>1 else []
g=lambda u:urllib.request.build_opener(urllib.request.ProxyHandler({})).open('http://localhost:'+u).read()
g('8941/__ulang')
IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
PUSH="""(()=>{let s=null;PushManager.prototype.subscribe=async function(o){const j=await fetch('/__hp').then(r=>r.json());s={endpoint:j.endpoint,options:{applicationServerKey:o.applicationServerKey.buffer||o.applicationServerKey},toJSON:()=>j,unsubscribe:async()=>{s=null;return true}};return s};PushManager.prototype.getSubscription=async()=>s})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def baru(w=390,h=844,ua=IPHONE,standalone=True,s=2,push=True,jam=None):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=s,has_touch=True,is_mobile=w<700,timezone_id='Asia/Jakarta',locale='id-ID',user_agent=ua); c.grant_permissions(['notifications'],origin='http://localhost:8940')
        pg=c.new_page(); pg.errs=[]; pg.on('console',lambda m:pg.errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e:pg.errs.append('PAGEERR '+str(e)))
        pg.add_init_script(f"Object.defineProperty(navigator,'standalone',{{value:{str(standalone).lower()}}});"+(PUSH if push else ''))
        if jam: pg.clock.install(time=datetime.datetime(*jam,tzinfo=datetime.timezone.utc))
        return pg
    def foto(pg,n,penuh=False):
        if SARING and not any(x in n for x in SARING): return
        pg.screenshot(path=O+n+'.png',full_page=penuh)
    kl=lambda pg,s,t=500:(pg.evaluate("s=>document.querySelector(s).click()",s),pg.wait_for_timeout(t))
    def ket(pg,x): pg.locator(f'[data-tuts="{x}"]').click()
    pg=baru(jam=(2026,12,31,9,40)); pg.goto('http://localhost:8940/'); pg.wait_for_timeout(3200); foto(pg,'01-depan')
    pg.click('#b-mulai'); pg.wait_for_timeout(700); foto(pg,'02-pin')
    for x in '2408': ket(pg,x)
    pg.wait_for_timeout(1400); foto(pg,'03-pin4')
    for x in '99': ket(pg,x)
    pg.wait_for_timeout(600)
    for x in '240899': ket(pg,x)
    pg.wait_for_timeout(2600); foto(pg,'04-kosong'); foto(pg,'04-kosong-penuh',True)
    # isi dengan data contoh biar kelihatan hidup
    pg.evaluate("()=>{S.hari=contohHari();const T=kini().k;for(let i=1;i<10;i++){const h=S.hari[geser(T,-i)];for(const w of WAJIB)h.a[w]=h.a[w]||3}S.set.tk=3;S.hari[T].a.subuh=4;S.hari[T].a.dzuhur=3;S.hari[T].a.ashar=0;S.hari[T].p=[{i:'a1',t:'Belajar Airflow 1 jam',n:'Biar kepake pas kerja',d:2}];S.set.nama='Fulan';lokal();aturDiam()}"); pg.wait_for_timeout(1500)
    foto(pg,'05-beranda'); foto(pg,'05-beranda-penuh',True)
    kl(pg,'#lv',1500); foto(pg,'06-exp'); pg.evaluate("document.querySelector('#isi').scrollTop=9999"); pg.wait_for_timeout(300); foto(pg,'06-exp-bawah'); pg.evaluate("document.querySelector('#isi').scrollTop=0"); kl(pg,'[data-gali="6"]',1300); foto(pg,'06-kunci'); kl(pg,'[data-gali="1"]',1300); foto(pg,'06-lama'); kl(pg,'[data-tutup]')
    for n,i in (('07-dhuha','dhuha'),('08-ashar','ashar'),('09-istighfar','istighfar'),('10-tilawah','tilawah'),('12-produktif','produktif')): pg.evaluate("i=>{tutup();buka(i)}",i); pg.wait_for_timeout(700); foto(pg,n)
    pg.evaluate("()=>{tutup();bukaStruk('a1',kini().k)}"); pg.wait_for_timeout(700); foto(pg,'11-struk'); pg.evaluate("tutup()")
    kl(pg,'#nav [data-tab=amalan]',700); foto(pg,'13-amalan'); foto(pg,'13-amalan-penuh',True)
    kl(pg,'#nav [data-tab=performa]',900); foto(pg,'14-performa'); foto(pg,'14-performa-penuh',True); kl(pg,'[data-mode=bulan]',900); foto(pg,'15-bulan-penuh',True)
    kl(pg,'#nav [data-tab=pengingat]',700); foto(pg,'16-pengingat-penuh',True); kl(pg,'#t-pengingat [data-push=nyala]',1800); foto(pg,'17-nyala')
    kl(pg,'#nav [data-tab=atur]',700); foto(pg,'18-atur-penuh',True); pg.evaluate("()=>{S.set.tk=4;naikPangkat(4)}"); pg.wait_for_timeout(3800); foto(pg,'19-level'); pg.evaluate("document.querySelector('#level .tb').click()"); pg.evaluate("()=>{const T=kini().k;delete S.hari[geser(T,-1)].a.isya;lokal();aturDiam();pindah('beranda')}"); pg.wait_for_timeout(2500); foto(pg,'19-putus'); print('err',pg.errs)
    g('8940/__env?x=')
    pg=baru(standalone=False); pg.goto('http://localhost:8940/'); pg.wait_for_timeout(1200); pg.click('#b-mulai'); pg.wait_for_timeout(500); foto(pg,'20-pasang')
    pg.locator('[data-tuts=nanti]').click(); pg.wait_for_timeout(1500); kl(pg,'#nav [data-tab=atur]',600); foto(pg,'21-sambung'); kl(pg,'#nav [data-tab=performa]',600); foto(pg,'22-performa-kosong'); print('err',pg.errs)
    g('8940/__env?x=http://localhost:8941/exec')
    pg=baru(320,568,s=2); pg.goto('http://localhost:8940/'); pg.wait_for_timeout(2600); foto(pg,'23-kecil-depan'); pg.click('#b-mulai'); pg.wait_for_timeout(900); foto(pg,'24-kecil-pin'); ket(pg,'lewat'); pg.wait_for_timeout(1500); foto(pg,'25-kecil-beranda-penuh',True); kl(pg,'#nav [data-tab=amalan]',600); foto(pg,'26-kecil-amalan')
    pg=baru(1280,800,ua=None,s=1); pg.goto('http://localhost:8940/'); pg.wait_for_timeout(2600); foto(pg,'27-lebar-depan'); pg.click('#b-mulai'); pg.wait_for_timeout(900); ket(pg,'lewat'); pg.wait_for_timeout(1500); pg.evaluate("()=>{S.hari=contohHari();lokal();aturDiam()}"); pg.wait_for_timeout(800); foto(pg,'28-lebar-beranda',True); kl(pg,'#nav [data-tab=performa]',900); foto(pg,'29-lebar-performa',True); print('err',pg.errs)
    b.close()
