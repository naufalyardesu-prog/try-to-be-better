# Tes versi yang jalan di dalam Claude (kirim-claude/): catatan dari versi pertama kebawa, sinkron, kalender, salin dan tempel.
# Jalanin dulu: npm run build && node alat/claude.mjs. Versi pertamanya ada di uji/lama/.
import datetime,json,sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LAMA=AKAR+'/uji/lama'; BARU=AKAR+'/kirim-claude'; minta=[]
class S_(http.server.SimpleHTTPRequestHandler):
    def translate_path(self,p):
        p=p.split('?')[0]; minta.append(p)
        for a,d in (('/_lama/x1/',LAMA),('/_f/x1/',BARU)):
            if p.startswith(a): return os.path.join(d,p[len(a):] or 'index.html')
        return '/tidak/ada'
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('localhost',8951),S_); threading.Thread(target=srv.serve_forever,daemon=True).start()
MOCK="""
(()=>{ const beku=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(beku);Object.freeze(o)}return o};
 const muat=()=>JSON.parse(localStorage.getItem('__awan')||'{}'); const pendengar=[]; self.__tulis=[];self.__simpan=[];self.__salin=[];self.__pasti=false;self.__awal=[];
 const snap=c=>{const d=c?{}:muat();return{docs:Object.keys(d).map(id=>({id,exists:true,data:()=>beku(JSON.parse(JSON.stringify(d[id]))),metadata:{fromCache:!!c}})),metadata:{fromCache:!!c}}};
 self.__siar=()=>pendengar.forEach(([f])=>setTimeout(()=>f(snap()),20)); self.__putus=()=>pendengar.splice(0).forEach(([,g])=>g({code:'permission_denied'}));
 const koleksi=p=>{ if(p.split('/').length%2===0) throw new TypeError('genap '+p); self.__jalur=p; return {doc:id=>({set:async b=>{ if(!self.__pasti)self.__awal.push(id); await new Promise(r=>setTimeout(r,30)); if(self.__tolak){throw{code:self.__tolak}} const d=muat();d[id]=JSON.parse(JSON.stringify(b));localStorage.setItem('__awan',JSON.stringify(d));__tulis.push(id);self.__siar()}}),onSnapshot:(f,g)=>{pendengar.push([f,g]);setTimeout(()=>f(snap(1)),20);setTimeout(()=>{self.__pasti=true;f(snap())},400);return()=>{}}}};
 self.claude={use:async n=>{await new Promise(r=>setTimeout(r,40)); if(n==='db')return{collection:koleksi}; if(n==='user')return{id:async()=>'u_1'}; if(n==='downloads')return{save:async x=>{__simpan.push(x);return{status:'saved'}}}; return null}};
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{__salin.push(t)}}}); })();
"""
ok=0;gagal=0
def cek(n,a,b=True):
    global ok,gagal
    if a==b: ok+=1; print('  lulus ',n)
    else: gagal+=1; print('  GAGAL ',n,'| dapat',str(a)[:400],'| harusnya',str(b)[:400])
def konteks(b,w=390,h=780): return b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True,is_mobile=w<700,timezone_id='Asia/Jakarta',locale='id-ID')
def buka(c,jalur='/_f/x1/',t=(2026,12,31,5,44),mock=True,masuk=True):
    pg=c.new_page(); pg.errs=[]; pg.on('console',lambda m:pg.errs.append(m.text) if m.type=='error' and 'fonts.g' not in m.text and 'ERR_' not in m.text else None); pg.on('pageerror',lambda e:pg.errs.append('PAGEERR '+str(e)))
    if mock: pg.add_init_script(MOCK)
    pg.clock.install(time=datetime.datetime(*t,tzinfo=datetime.timezone.utc)); pg.goto('http://localhost:8951'+jalur); pg.clock.run_for(3000); pg.wait_for_timeout(200)
    if masuk: pg.evaluate("document.querySelector('#b-mulai').click()"); pg.clock.run_for(1300)
    return pg
awan=lambda pg:json.loads(pg.evaluate("localStorage.__awan||'{}'")); S=lambda pg:json.loads(pg.evaluate("localStorage.ttbb1||'null'"))
kl=lambda pg,s:(pg.evaluate("s=>document.querySelector(s).click()",s),pg.clock.run_for(900))
def rel(pg,sel,n): pg.evaluate("""([s,n])=>{const el=document.querySelector(s),r=el.getBoundingClientRect(),u=(r.width-8)/5,y=r.top+20,x=r.left+4+u*(n+.5);for(const t of['pointerdown','pointerup'])el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:3,pointerType:'touch',button:0}))}""",[sel,n]); pg.clock.run_for(900)
T='2026-12-31'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-3d-apis'])
    print('1. Catat di versi pertama, terus buka versi baru di HP yang sama'); c=konteks(b); lama=buka(c,'/_lama/x1/')
    rel(lama,'#hr-r .rel',4); kl(lama,'nav [data-tab=amalan]'); lama.clock.run_for(1500); lama.wait_for_timeout(100); d0=awan(lama); cek('versi pertama nyimpen',d0.get('bulan-2026-12',{}).get('hari',{}).get(T,{}).get('a',{}).get('dzuhur'),4)
    # hari-hari lalu dan setelan lama, bentuknya persis keluaran versi pertama
    hr=d0['bulan-2026-12']['hari']
    for i in range(1,8): hr[str(datetime.date(2026,12,31)-datetime.timedelta(i))]={'a':{'subuh':4,'dzuhur':4,'ashar':4,'maghrib':4,'isya':4,'tilawah':4},'p':[{'i':'x%d'%i,'t':'Belajar dbt','n':'','d':2}],'u':0,'m':1000+i}
    hr[T]['a']['subuh']=4; hr[T]['m']+=1
    d0['atur']={**S(lama)['set'],'kota':'Bandung','target':100,'lv':4,'add':[{'id':'c1','n':'Hafalan baru','tk':2}],'ics':{'menit':10,'malam':1,'dzikir':1,'puasa':1},'m':5000}
    lama.evaluate("x=>localStorage.__awan=x",json.dumps(d0)); lama.close(); minta.clear()
    pg=buka(c); cek('jalur catatannya sama',pg.evaluate("__jalur"),'data/users/u_1'); s=S(pg); cek('delapan hari kebawa',len([k for k in s['hari'] if s['hari'][k]['m']]),8); cek('setelan kebawa',(s['set']['kota'],s['set']['target'],s['set']['add'][0]['n'],s['set']['ics']['menit']),('Bandung',100,'Hafalan baru',10)); cek('istiqomah 7 hari, pangkat Gold',(pg.inner_text('#tk-h'),'Gold' in pg.inner_text('#level') if pg.locator('#level').count() else pg.inner_text('#tk-n')),('7',True))
    pg.clock.run_for(1500); a=awan(pg); cek('ga nulis sebelum tahu isinya',pg.evaluate("__awal"),[]); cek('catatan lama utuh',a['bulan-2026-12'],d0['bulan-2026-12']); cek('dokumennya tetap dua',sorted(a),['atur','bulan-2026-12'])
    if pg.locator('#level').count(): kl(pg,'#level .tb')
    print('2. Catat, sinkron, buka di perangkat baru'); kl(pg,'[data-pilih=subuh]') if pg.locator('[data-pilih=subuh]').count() else None; kl(pg,'nav [data-tab=amalan]'); kl(pg,'#daftar [data-id=dhuha] [data-aksi]') if pg.locator('#daftar [data-id=dhuha] [data-aksi]').count() else None; pg.clock.run_for(2500); pg.wait_for_timeout(120); a=awan(pg); cek('catatan baru masuk dokumen bulannya',(a['bulan-2026-12']['hari'][T]['a'].get('dzuhur'),a['bulan-2026-12']['hari'][T]['a'].get('subuh'),bool(a['bulan-2026-12']['hari'][T]['a'].get('dhuha')),len(a['bulan-2026-12']['hari'])),(4,4,True,8))
    c2=konteks(b); q=c2.new_page(); q.goto('http://localhost:8951/_f/x1/gaya.css'); q.evaluate("x=>localStorage.__awan=x",json.dumps(a)); q.close(); p2=buka(c2,masuk=False); cek('perangkat baru langsung keisi',(p2.inner_text('#t-mulai'),'7 hari istiqomah' in p2.inner_text('#dp-p')),('Lanjut catat',True)); cek('perangkat baru ga nulis balik',[x for x in p2.evaluate("__tulis") if x!='atur'],[])
    print('3. Catat sebelum nyambung'); c3=konteks(b); q=c3.new_page(); q.goto('http://localhost:8951/_f/x1/gaya.css'); q.evaluate("x=>{localStorage.__awan=x[0];localStorage.ttbb1=x[1]}",[json.dumps({'bulan-2026-12':{'hari':{'2026-12-30':{'a':{'subuh':3},'p':[],'u':0,'m':50}}}}),json.dumps({'set':{},'hari':{'2026-12-30':{'a':{'isya':4},'p':[],'u':0,'m':60},T:{'a':{'subuh':4},'p':[],'u':0,'m':70}}})]); q.close(); p3=buka(c3); p3.clock.run_for(2000); p3.wait_for_timeout(100); a=awan(p3)['bulan-2026-12']['hari']; cek('digabung, ga saling timpa',(a['2026-12-30']['a'],a[T]['a']),({'subuh':3,'isya':4},{'subuh':4}))
    print('4. Putus dan penuh'); p3.evaluate("__tolak='unavailable'"); kl(p3,'nav [data-tab=amalan]'); kl(p3,'#am-uz'); p3.clock.run_for(2000); cek('gagal kirim tetap aman di HP',S(p3)['hari'][T]['u'],1); p3.evaluate("__tolak=''"); p3.clock.run_for(15000); p3.wait_for_timeout(100); p3.clock.run_for(500); cek('dicoba lagi sendiri',awan(p3)['bulan-2026-12']['hari'][T]['u'],1)
    kl(p3,'nav [data-tab=atur]'); cek('kartu akun',p3.inner_text('#kartu-awan h3'),'Kesimpen di akun Claude lo'); p3.evaluate("__putus()"); p3.clock.run_for(200); cek('putus: bilang apa adanya','aja' in p3.inner_text('#kartu-awan h3'))
    print('5. Salin, tempel, simpan file'); kl(pg,'nav [data-tab=atur]'); kl(pg,'[data-salincad]'); isi=pg.evaluate("__salin[0]"); j=json.loads(isi); cek('salinan lengkap',(j['aplikasi'],len(j['hari'])>=8,j['set']['target']),('Try to be better',True,100)); kl(pg,'[data-json]'); cek('file cadangan',pg.evaluate("__simpan[0].filename"),'cadangan-amalan.json'); kl(pg,'[data-csv]'); cek('CSV',pg.evaluate("__simpan[1].data").startswith('tanggal,hijriah'))
    c4=konteks(b); p4=buka(c4); kl(p4,'nav [data-tab=atur]'); kl(p4,'[data-tempel]'); p4.evaluate("x=>document.querySelector('#t-tempel').value=x",isi); kl(p4,'[data-tempelkan]'); p4.clock.run_for(1500); cek('tempel mulihin semuanya',(len([k for k in S(p4)['hari'] if S(p4)['hari'][k]['m']]),S(p4)['set']['target'],p4.evaluate("document.querySelector('#lembar').open")),(8,100,False)); kl(p4,'[data-tempel]'); p4.evaluate("document.querySelector('#t-tempel').value='halo'"); kl(p4,'[data-tempelkan]'); cek('teks ngawur ditolak','bukan cadangan' in p4.inner_text('#kabar'))
    print('6. Kalender'); kl(pg,'nav [data-tab=pengingat]'); cek('setelan kalender lama kebawa',(pg.input_value('#ics-m'),pg.is_checked('#ics-dzikir')),('10',True)); cek('ga ada saklar push',pg.locator('[data-psh],[data-push]').count(),0); kl(pg,'#b-ics'); f=pg.evaluate("__simpan[2]"); I=f['data']; n=I.count('BEGIN:VEVENT'); cek('isi kalender',(f['filename'],n>150,I.count('TRIGGER:-PT10M')>=150,'SUMMARY:Tahajud' in I,'\r\n' in I),('jadwal-shalat.ics',True,True,True,True)); cek('jumlahnya disebut',str(n) in pg.inner_text('#ics-n'))
    pg.evaluate("document.querySelector('#ics-m').value='0';document.querySelector('#ics-m').dispatchEvent(new Event('change',{bubbles:true}))"); cek('ganti menit kesimpen',(S(pg)['set']['ics']['menit'],S(pg)['set']['ics']['dzikir']),(0,1))
    print('7. Bersih'); cek('semua alamat di dalam foldernya',[x for x in minta if not x.startswith(('/_f/x1/','/_lama/x1/','/favicon'))],[]); hilang=[x for x in minta if x.startswith('/_f/x1/') and not os.path.exists(os.path.join(BARU,x[7:] or 'index.html'))]; cek('ga ada berkas yang hilang',hilang,[]); cek('tanpa error',pg.errs+p2.errs+p3.errs+p4.errs,[])
    p5=buka(konteks(b),mock=False); kl(p5,'nav [data-tab=atur]'); cek('tanpa akun tetap jalan',(p5.inner_text('#kartu-awan h3').startswith('Kesimpen di'),p5.errs),(True,[]))
    b.close()
print('lulus',ok,'gagal',gagal); sys.exit(1 if gagal else 0)
