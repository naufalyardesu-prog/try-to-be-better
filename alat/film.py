# Rekam ketujuh tokoh jadi satu video: node alat/bangun.mjs && python3 alat/film.py [keluaran.mp4] [detik per tokoh]
import io,os,sys,subprocess,time,threading,http.server
from playwright.sync_api import sync_playwright
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); KELUAR=sys.argv[1] if len(sys.argv)>1 else AKAR+'/uji/film/tokoh.mp4'; DETIK=float(sys.argv[2]) if len(sys.argv)>2 else 3.4; FPS=30
HAL="""<!doctype html><html lang=id><meta charset=utf-8><link rel=stylesheet href=/gaya.css><style>
html,body{margin:0;height:100%;overflow:hidden}#depan{position:fixed;inset:0;grid-template-rows:minmax(0,1fr) auto}#depan::before{background-size:440px auto!important;opacity:1!important}#a{width:100%;height:100%}#depan .wadah{margin:6px 0 10px}
.kotak{padding:18px 24px 20px!important}.kotak h1{font-size:34px;margin:0}.kotak p{margin:2px 0 0}.kotak small{margin-top:8px}</style>
<div id=depan><div class=wadah><div class="tokoh idup" id=a></div></div><div class=kotak><div><p id=l></p><h1 id=n></h1><p id=g></p><small id=s></small></div></div></div><script src=/data.js></script><script src=/inti.js></script><script src=/tokoh.js></script>"""
class S_(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path=='/film': self.send_response(200); self.send_header('Content-Type','text/html; charset=utf-8'); self.end_headers(); self.wfile.write(HAL.encode()); return
        super().do_GET()
    def translate_path(self,p): return AKAR+'/public'+p.split('?')[0]
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('localhost',8953),S_); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':360,'height':560},device_scale_factor=3); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.goto('http://localhost:8953/film'); pg.wait_for_timeout(900)
    pg.evaluate("()=>{window.S={set:setelan(),hari:{}};window.P=new Tokoh.Panggung({dpr:3,simpanGambar:true});window.pilih=n=>{const x=PANGKAT[n-1],q=i=>document.getElementById(i);q('l').textContent='Level '+n;q('n').textContent=x.n;q('g').textContent=x.g;q('s').textContent=n===1?'Titik awal semua orang':`${x.h} hari istiqomah dan ${ribu(x.x)} EXP`;P.pakai(n,{semangat:.6});P.taruhDi(q('a'),n>4?{y:1.05,tinggi:3.20}:{y:.94,tinggi:2.98});P.putar=-1.15;P.putarTuju=0;P.t=0;P.gerak=null}}")
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',KELUAR],stdin=subprocess.PIPE)
    t0=time.time(); N=round(DETIK*FPS)
    for n in range(1,8):
        pg.evaluate('n=>pilih(n)',n)
        for f in range(N):
            pg.evaluate("([d,a])=>{if(a)P.aksi('catat');P.gambar(d)}",[1/FPS,f==round(FPS*1.35)]); ff.stdin.write(pg.screenshot(type='jpeg',quality=95))
        print(n,round(time.time()-t0,1),'s',flush=True)
    ff.stdin.close(); ff.wait(); b.close(); print(er,os.path.getsize(KELUAR))
