# Tes panggung 3D: kanvasnya pindah ke layar yang bener, tidur pas ga kelihatan, kunci, tanpa wajah, dan nyaut.
import json
from playwright.sync_api import sync_playwright
ok=gagal=0
def cek(n,a,b=True):
    global ok,gagal
    if a==b: ok+=1; print('  lulus ',n)
    else: gagal+=1; print('  GAGAL ',n,'| dapat',str(a)[:300],'| harusnya',b)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Asia/Jakarta',service_workers='block'); pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
    pg.add_init_script("localStorage.getItem('ttbb-awan')||localStorage.setItem('ttbb-awan','{\"lewat\":1}')"); pg.goto('http://localhost:8940/'); J=pg.evaluate; di=lambda:J("[PG?.di,PG?.T?.no,!!PG?.jalan,document.querySelector('.tokoh.idup')?.id||'',PG?.kanvas.parentNode.id]"); kl=lambda s,t=900:(J("s=>document.querySelector(s).click()",s),pg.wait_for_timeout(t))
    pg.wait_for_function("()=>typeof PG!=='undefined'&&PG&&PG.jalan",timeout=30000); cek('halaman depan',di(),['pg-depan',1,True,'pg-depan','pg-depan'])
    kl('#b-mulai',2600); cek('pindah ke beranda',di(),['pg-beranda',1,True,'pg-beranda','pg-beranda']); kl('nav [data-tab=amalan]'); cek('tidur di tab lain',J("PG.jalan"),False); J("()=>{const b=document.querySelector('#daftar [data-id=witir] .cek');b.click()}"); pg.wait_for_timeout(200); kl('nav [data-tab=beranda]',250); cek('bangun lagi, langsung nyaut',(J("PG.jalan"),J("PG.gerak?.nama||utang")),(True,'catat')); pg.wait_for_timeout(2500)
    J("()=>{const T=kini().k;for(let i=1;i<9;i++)S.hari[geser(T,-i)]={a:Object.fromEntries(WAJIB.map(w=>[w,4])),p:[],u:0,m:1};lokal();aturDiam()}"); pg.wait_for_timeout(900); cek('8 hari penuh: Gold',di()[:2],['pg-beranda',3]); cek('semangatnya naik',J("PG.semangat")>.5); kl('#lv',1200); cek('galeri',di(),['pg-galeri',3,True,'pg-galeri','pg-galeri']); kl('[data-gali="7"]',1500); cek('Al-Mukhlis masih siluet',J("[PG.T.no,PG.terkunci,PG.T.J.wajah.visible]"),[7,1,False]); kl('[data-gal="-1"]',1200); kl('[data-gal="-1"]',1200); cek('geser mundur dua kali',J("PG.T.no"),5); cek('simpanannya dibatasi',J("PG.cap.size")<=4); kl('[data-tutup]',1300); cek('balik ke beranda',di(),['pg-beranda',3,True,'pg-beranda','pg-beranda'])
    J("cekPangkat(0)"); pg.wait_for_timeout(500); cek('layar naik pangkat',(di()[0],'Gold' in pg.inner_text('#level')),('pg-naik',True)); pg.wait_for_timeout(1500); cek('dari siluet jadi nyala',J("[PG.terkunci,PG.T.J.wajah.visible]"),[0,True]); kl('#level .tb',900); cek('selesai, balik lagi',di()[0],'pg-beranda')
    J("()=>{delete S.hari[geser(kini().k,-1)].a.isya;lokal();aturDiam()}"); pg.wait_for_timeout(2500); cek('putus: lesu, pangkat tetap',(J("PG.m.lesu")>.8,J("PG.T.no")),(True,3)); kl('nav [data-tab=atur]'); J("()=>{const x=document.querySelector('#s-polos');x.click()}"); kl('nav [data-tab=beranda]'); cek('tanpa wajah',(J("PG.T.J.wajah.visible"),J("document.querySelector('#pg-beranda .poster').getAttribute('src')")),(False,'tokoh/p3.webp')); cek('tanpa galat',errs,[])
    print('lulus',ok,'gagal',gagal); b.close()
