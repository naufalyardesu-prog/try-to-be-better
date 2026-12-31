# Potret 7 tokoh (gambar diam sebelum 3D-nya siap) dan ikon aplikasi, dari model yang sama. Jalankan: node alat/bangun.mjs && python3 alat/tokoh.py
import io,os,sys
from playwright.sync_api import sync_playwright
from PIL import Image
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T=AKAR+'/public/tokoh/'; O=AKAR+'/public/ikon/'; os.makedirs(T,exist_ok=True)
LAYAR=[(375,667,2),(375,812,3),(414,896,2),(414,896,3),(390,844,3),(428,926,3),(393,852,3),(430,932,3),(402,874,3),(440,956,3),(420,912,3)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def hal(w,h,s=2):
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=s); pg.set_content('<style>*{margin:0}canvas{width:100%;height:100%;display:block}#a{width:100vw;height:100vh}@font-face{font-family:"Plus Jakarta Sans";src:local("x")}</style><div id=a></div>'); pg.add_script_tag(path=AKAR+'/public/tokoh.js'); pg.evaluate("s=>{window.P=new Tokoh.Panggung({dpr:s,simpanGambar:true})}",s); return pg
    foto=lambda pg:Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA')
    pakai=lambda pg,n,y,h,x=0,r=0,polos=0,pendar=0,t=1.2:pg.evaluate("([n,y,h,x,r,o,g,t])=>{P.tanpaPendar=!g;P.wajahPolos(!!o);P.pakai(n,{});P.taruhDi(document.querySelector('#a'),{y,tinggi:h,x});P.putar=P.putarTuju=r;P.t=0;for(let i=0;i<6;i++)P.gambar(t/6)}",[n,y,h,x,r,polos,pendar,t])
    pg=hal(150,230)
    for n in range(1,8):
        for k,o in (('',0),('p',1)): pakai(pg,n,1.10 if n>4 else .99,3.18 if n>4 else 2.96,polos=o); im=foto(pg); im.save(T+f'{k}{n}.webp',quality=84,method=6)
    # ikon: si rekrut dengan kompasnya, titik awal semua orang
    def ikon(w,s,y=1.30,h=1.02,x=-.055): pg=hal(w,w,s); pakai(pg,1,y,h,x,.12,pendar=1); im=Image.new('RGBA',(w*s,w*s),'#3e7480'); im.alpha_composite(foto(pg)); pg.close(); return im.convert('RGB')
    def simpan(im,f,n=200): im.quantize(n,dither=Image.Dither.FLOYDSTEINBERG).save(O+f,optimize=True)
    B=ikon(256,4); simpan(B.resize((180,180),Image.LANCZOS),'180.png',255); simpan(B.resize((192,192),Image.LANCZOS),'192.png',255); simpan(B.resize((512,512),Image.LANCZOS),'512.png',96); simpan(ikon(256,4,y=1.26,h=1.42).resize((512,512),Image.LANCZOS),'maskable.png',96)
    m=Image.new('L',(384,384),0); from PIL import ImageDraw; ImageDraw.Draw(m).rounded_rectangle((0,0,383,383),88,fill=255); k=B.resize((384,384),Image.LANCZOS).convert('RGBA'); k.putalpha(m); k.resize((96,96),Image.LANCZOS).save(O+'96.png',optimize=True)
    # lencana notifikasi Android: siluet satu warna
    L=Image.new('RGBA',(384,384),(0,0,0,0)); d=ImageDraw.Draw(L); d.ellipse((52,52,300,300),fill=(255,255,255,255)); d.ellipse((120,24,340,244),fill=(0,0,0,0))
    import math; c=(262,132); d.polygon([(c[0]+(62 if i%2==0 else 27)*math.cos(-math.pi/2+i*math.pi/5),c[1]+(62 if i%2==0 else 27)*math.sin(-math.pi/2+i*math.pi/5)) for i in range(10)],fill=(255,255,255,255)); L.resize((96,96),Image.LANCZOS).save(O+'lencana.png',optimize=True)
    # layar pembuka iPhone: warnanya sama dengan halaman depan, jadi sambung
    for w,h,s in LAYAR:
        n=132; pg=hal(n,round(n*1.53),s); pakai(pg,1,.99,2.96); im=Image.new('RGBA',(w*s,h*s),'#3e7480'); t=foto(pg); im.alpha_composite(t,((w*s-t.width)//2,(h*s-t.height)//2)); im.convert('RGB').quantize(64,dither=Image.Dither.NONE).save(O+f'buka-{w*s}x{h*s}.png',optimize=True); pg.close()
    b.close()
for D in (T,O): print(D[-7:],{f:os.path.getsize(D+f) for f in sorted(os.listdir(D))})
