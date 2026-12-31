# Cari kain yang ketembus: foto besar tiap tokoh pas diam, ancang-ancang, melayang, dan mendarat. python3 uji/tembus.py [nomor,...]
import io,os,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); NO=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else list(range(1,8)); os.makedirs(AKAR+'/uji/film',exist_ok=True)
SAAT=[('diam',0,0),('diam -35',0,-.6),('diam +35',0,.6),('ancang',.17,0),('ancang +25',.17,.45),('naik',.36,0),('mendarat',.81,0),('mendarat -25',.81,-.45)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':300,'height':300},device_scale_factor=2); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.set_content('<style>*{margin:0}body{background:#3e7480}canvas{width:100%;height:100%;display:block}#a{width:100vw;height:100vh}</style><div id=a></div>'); pg.add_script_tag(path=AKAR+'/public/tokoh.js'); pg.evaluate("window.P=new Tokoh.Panggung({dpr:2,simpanGambar:true})")
    for n in NO:
        o=Image.new('RGB',(4*400,2*400),'#222')
        for i,(nm,u,r) in enumerate(SAAT):
            pg.evaluate("([n,u,r])=>{P.tanpaPendar=true;P.pakai(n,{});P.taruhDi(document.querySelector('#a'),{y:.62,tinggi:1.55});P.gerak=null;P.putar=P.putarTuju=r;P.t=2.2;P.gambar(0);if(u){P.aksi('catat');for(let k=0;k<6;k++)P.gambar(u/6)}}",[n,u,r])
            im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((400,400),Image.LANCZOS); ImageDraw.Draw(im).text((8,8),f'{n} {nm}',fill='white'); o.paste(im,(i%4*400,i//4*400))
        o.save(AKAR+f'/uji/film/tembus{n}.png')
    print(er); b.close()
