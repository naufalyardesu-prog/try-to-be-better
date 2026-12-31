# Dipakai dulu tanpa Google Sheets, disambungin belakangan: catatannya harus naik semua. bash uji/nyala.sh && python3 uji/belakangan.py
import json,datetime,sys,urllib.request
from playwright.sync_api import sync_playwright
g=lambda u:urllib.request.build_opener(urllib.request.ProxyHandler({})).open('http://localhost:'+u).read(); ok=gagal=0
def cek(n,a,b=True):
    global ok,gagal
    if a==b: ok+=1; print('  lulus ',n)
    else: gagal+=1; print('  GAGAL ',n,'| dapat',str(a)[:300],'| harusnya',str(b)[:300])
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-3d-apis']); c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Asia/Jakarta',locale='id-ID',user_agent=IP,service_workers='block'); g('8940/__env?x=')
    pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})"); kl=lambda s,t=900:(pg.evaluate("s=>document.querySelector(s).click()",s),pg.wait_for_timeout(t))
    pg.goto('http://localhost:8940/'); pg.wait_for_timeout(1500); kl('#b-mulai',1500); cek('langsung kepakai',pg.evaluate("document.querySelector('#depan').hidden"))
    # catatan dari versi Claude ditempel, plus catatan baru hari ini
    T=pg.evaluate("kini().k"); lalu={str(datetime.date.fromisoformat(T)-datetime.timedelta(i)):{'a':{'subuh':4,'dzuhur':3,'ashar':4,'maghrib':4,'isya':4},'p':[{'i':'q%d'%i,'t':'Belajar','n':'','d':2}],'u':0,'m':1000+i} for i in range(1,9)}
    kl('nav [data-tab=atur]'); pg.evaluate("x=>Object.defineProperty(navigator,'clipboard',{value:{readText:async()=>x},configurable:true})",json.dumps({'aplikasi':'Try to be better','set':{'nama':'Fulan','target':100,'add':[],'m':5000},'hari':lalu})); kl('[data-tempel]',1200); cek('catatan lama ditempel',pg.evaluate("Object.keys(S.hari).length"),8)
    kl('nav [data-tab=beranda]'); pg.evaluate("ubah(kini().k,'dhuha',2)"); pg.wait_for_timeout(500)
    g('8940/__env?x=http://localhost:8941/exec'); pg.reload(); pg.wait_for_timeout(1800); cek('halaman depan tahu runtutannya',(pg.inner_text('#t-mulai'),'8 hari istiqomah' in pg.inner_text('#dp-p')),('Lanjut catat',True)); kl('#b-mulai',1500); cek('begitu nyambung diminta bikin PIN',pg.inner_text('#dp-b h2'),'Bikin PIN')
    for _ in range(2):
        for x in '571904': pg.evaluate("x=>document.querySelector(`[data-tuts=\"${x}\"]`).click()",x); pg.wait_for_timeout(60)
        pg.wait_for_timeout(1200)
    pg.wait_for_timeout(5000)
    kl('nav [data-tab=atur]'); cek('kartunya nyambung',pg.inner_text('#kartu-awan h3'),'Nyambung ke Google Sheets'); cek('ga ada yang nyangkut',pg.evaluate("Object.keys(A.kotor).length"),0); cek('nomor versi semua hari ada',pg.evaluate("Object.keys(A.w).filter(k=>k.startsWith('hari:')).length"),9)
    c2=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Asia/Jakarta',locale='id-ID',service_workers='block'); q=c2.new_page(); q.goto('http://localhost:8940/'); q.wait_for_timeout(1500); q.evaluate("document.querySelector('#b-mulai').click()"); q.wait_for_timeout(1300)
    for x in '571904': q.evaluate("x=>document.querySelector(`[data-tuts=\"${x}\"]`).click()",x); q.wait_for_timeout(60)
    q.wait_for_timeout(3500); cek('perangkat lain dapat semuanya dari Sheet',q.evaluate("[Object.keys(S.hari).length,S.set.nama,S.hari[kini().k].a.dhuha,R.runtun]"),[9,'Fulan',2,8]); cek('tanpa error',er,[]); b.close()
print('lulus',ok,'gagal',gagal); sys.exit(1 if gagal else 0)
