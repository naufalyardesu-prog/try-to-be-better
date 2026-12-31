# Potret versi Claude, 3D nyala. python3 uji/potret_claude.py
import datetime,json,sys,threading,http.server,os
from playwright.sync_api import sync_playwright
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); src=open(AKAR+'/uji/claude.py').read(); MOCK=src.split('MOCK="""')[1].split('"""')[0]; BARU=AKAR+'/kirim-claude'
class S_(http.server.SimpleHTTPRequestHandler):
    def translate_path(self,p):
        p=p.split('?')[0]; return os.path.join(BARU,p[7:] or 'index.html') if p.startswith('/_f/x1/') else '/tidak/ada'
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('localhost',8952),S_); threading.Thread(target=srv.serve_forever,daemon=True).start()
hr={}
for i in range(0,8): hr[str(datetime.date(2026,12,31)-datetime.timedelta(i))]={'a':{'subuh':4,'dzuhur':4,'ashar':3,'maghrib':4,'isya':4,'tilawah':4,'dhuha':2},'p':[],'u':0,'m':1000+i}
hr['2026-12-31']['a']={'subuh':4,'dhuha':2}
D={'bulan-2026-12':{'hari':hr},'atur':{'kota':'Depok','nama':'Fulan','tk':3,'m':5000,'hij':0,'kor':{},'off':[],'add':[],'target':60,'depan':1,'bunyi':1}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,timezone_id='Asia/Jakarta',locale='id-ID')
    pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.add_init_script(MOCK); pg.add_init_script("localStorage.__awan||=%s"%json.dumps(json.dumps(D)))
    pg.goto('http://localhost:8952/_f/x1/'); pg.wait_for_timeout(9000); os.makedirs(AKAR+'/uji/baru',exist_ok=True); O=AKAR+'/uji/baru/claude-'
    pg.screenshot(path=O+'1-depan.png'); pg.evaluate("document.querySelector('#b-mulai').click()"); pg.wait_for_timeout(6000); pg.screenshot(path=O+'2-beranda.png')
    pg.evaluate("document.querySelector('nav [data-tab=pengingat]').click()"); pg.wait_for_timeout(900); pg.screenshot(path=O+'3-pengingat.png',full_page=True)
    pg.evaluate("document.querySelector('nav [data-tab=atur]').click()"); pg.wait_for_timeout(900); pg.screenshot(path=O+'4-atur.png',full_page=True)
    pg.evaluate("document.querySelector('[data-tempel]').click()"); pg.wait_for_timeout(900); pg.screenshot(path=O+'5-tempel.png')
    print(pg.evaluate("[document.documentElement.scrollWidth,innerWidth]"),er); b.close()
from PIL import Image
f=[Image.open(O+x) for x in ('1-depan.png','2-beranda.png','5-tempel.png')]; W=sum(x.width for x in f)+40; im=Image.new('RGB',(W,f[0].height),'#888'); x=0
for g in f: im.paste(g,(x,0)); x+=g.width+20
im.resize((im.width//2,im.height//2)).save(O+'a.png')
g=Image.open(O+'3-pengingat.png').convert('RGB'); h=Image.open(O+'4-atur.png').convert('RGB'); H=1900
im=Image.new('RGB',(g.width*4+60,H),'#888'); im.paste(g.crop((0,0,g.width,H)),(0,0)); im.paste(g.crop((0,H,g.width,2*H)),(g.width+20,0)); im.paste(h.crop((0,0,h.width,H)),(2*g.width+40,0)); y=h.height-H-1500; im.paste(h.crop((0,max(0,h.height-H-500),h.width,h.height-500)),(3*g.width+60,0)); im.resize((im.width//2,H//2)).save(O+'b.png'); print(g.size,h.size)
