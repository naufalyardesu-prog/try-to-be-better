# Cocokin tiap lafaz di public/bacaan.js ke kitabnya, huruf demi huruf dan harakat demi harakat.
# Jalankan: python3 uji/bacaan.py <folder>, isinya:
#   hadits/ara-*.json   github.com/fawazahmed0/hadith-api (Bukhari, Muslim, Abu Dawud, Tirmidzi, Nasa'i, Ibnu Majah)
#   hadith-json/        github.com/AhmedBaset/hadith-json (Al-Adab Al-Mufrad, Misykat)
#   Adhkar-json/, Morning-And-Evening-Adhkar-DB/   dua salinan Hisnul Muslim, buat yang di luar enam kitab
#   mushaf-layout/      susunan mushaf, buat ayat
import json,os,re,subprocess,sys
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=sys.argv[1].rstrip('/')+'/'
isi=json.loads(subprocess.check_output(['node','-e',"const s=require('fs').readFileSync(process.argv[1],'utf8');console.log(JSON.stringify(require('vm').runInNewContext(s+';({BACAAN,DOA})')))",AKAR+'/public/bacaan.js']))
HAR='\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652'; SAMA={'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ؤ':'و','ئ':'ي'}
def urai(s): # jadi daftar [huruf polos, himpunan harakat, huruf aslinya]
    s=s.replace('ﷺ','').replace('صلى الله عليه وسلم',''); o=[]
    for c in s:
        if c in HAR:
            if o: o[-1][1].add(c)
        elif '\u0621'<=c<='\u064a' and c!='\u0640' or c=='ٱ': o.append([SAMA.get(c,c),set(),c])
    for a,b in zip(o,o[1:]): # cara ketik lama naruh harakat lam di alifnya: لاَ, إِلاَّ, نَافِعاً
        if b[2]=='ا': a[1]|=b[1]&set('\u064b\u064e\u0651'); b[1]-=set('\u064b\u064e\u0651')
    for x in o:
        if '\u064b' in x[1]: x[1].discard('\u064e') # tanwin fathah nutup fathah yang kedobel
        x[1].discard('\u0652') # sukun ga dibandingin, banyak sumber ga nulis
    return o
huruf=lambda o:''.join(x[0] for x in o)
KITAB={'Bukhari':'bukhari','Muslim':'muslim','Abu Dawud':'abudawud','Tirmidzi':'tirmidhi',"An-Nasa'i":'nasai','Ibnu Majah':'ibnmajah'}
H={k:json.load(open(D+f'hadits/ara-{v}.json'))['hadiths'] for k,v in KITAB.items()}
def nomor(k,n): return [x['text'] for x in H[k] if str(x.get('arabicnumber' if k=='Muslim' else 'hadithnumber','')).split('.')[0]==str(n)]
hisn=[y['text'] for x in json.load(open(D+'Adhkar-json/adhkar.json')) for y in x['array']]+[x['content'] for x in json.load(open(D+'Morning-And-Evening-Adhkar-DB/ar.json'))]
lain=[x['arabic'] for f in ('aladab_almufrad','mishkat_almasabih') for x in json.load(open(D+f'hadith-json/db/by_book/other_books/{f}.json'))['hadiths']]
lulus=gagal=0; bentrok=[]
def periksa(id,x):
    global lulus,gagal
    if 'ar' not in x: return
    dikutip=[(f'{k} {n}',t) for k,ns in re.findall(r"(Bukhari|Muslim|Abu Dawud|Tirmidzi|An-Nasa'i|Ibnu Majah) (\d+(?: dan \d+)*)",x['r']) for n in ns.split(' dan ') for t in nomor(k,n)]
    luar=not dikutip or 'Nasa\'i dan' in x['r']; cadang=[('Hisnul Muslim',t) for t in hisn]+[('kitab lain',t) for t in lain]
    asal=set(); kurang=[]
    for potong in re.split('[،.]',x['ar']):
        o=urai(potong); h=huruf(o); ketemu=False
        if not h: continue
        for grup in (dikutip,cadang):
            pas=[]
            for nama,t in grup:
                b=urai(t); hb=huruf(b); i=hb.find(h)
                while i>=0: pas.append((nama,b[i:i+len(o)])); i=hb.find(h,i+1)
            if pas:
                ketemu=True; asal|={n for n,_ in pas}
                # harakat: cukup ada satu sumber yang sama persis. Huruf tanpa harakat di sumber ga dihitung beda
                beda=[[(a[0],a[1],c[1]) for a,c in zip(o,q) if c[1] and a[1]!=c[1]] for _,q in pas]
                if min(map(len,beda)): bentrok.append((id,x['n'],potong.strip(),min(beda,key=len)))
                break
        if not ketemu: kurang.append(potong.strip())
    if kurang: gagal+=1; print('  GAGAL ',id,'|',x['n'],'| ga ketemu di sumber:',kurang)
    else: lulus+=1; print('  lulus ',id,'|',x['n'],'<-',', '.join(sorted(asal))[:110])
for id,l in isi['BACAAN'].items():
    for x in l: periksa(id,x); 'lain' in x and periksa(id,x['lain'])
for id,x in isi['DOA'].items(): periksa(id,x)
# ayat: kode hurufnya nunjuk tepat ke ayat yang dimaksud
HARUS={(42,82,59):('2:255','2:255'),(604,0,19):('112:1','112:4'),(604,19,28):('113:1','113:5'),(604,47,26):('114:1','114:6')}; ayat={(*q[:3],tuple(q[4])) for l in isi['BACAAN'].values() for x in l for q in x.get('q',[])}
for h,a,n,lem in sorted(ayat):
    k=[(':'.join(w['location'].split(':')[:2])) for l in json.load(open(D+f'mushaf-layout/mushaf/QPC2/page-{h:03d}.json'))['lines'] if l['type']=='text' for w in l['words'] for c in w['qpcV2'] if not c.isspace()]
    kt=[t for l in json.load(open(D+f'mushaf-layout/mushaf/QPC2/page-{h:03d}.json'))['lines'] if l['type']=='text' for w in l['words'] for t in w['word'].split()]; tanda=tuple(i for i in range(n) if re.fullmatch('[\u06d6-\u06ed\u0660-\u0669]+',kt[a+i]))
    ok=len(kt)==len(k) and tanda==lem and (k[a],k[a+n-1])==HARUS[(h,a,n)] and (a==0 or k[a-1]!=k[a]) and (a+n==len(k) or k[a+n]!=k[a+n-1]); lulus+=ok; gagal+=not ok; print('  lulus ' if ok else '  GAGAL ','ayat',h,k[a],'sampai',k[a+n-1])
for b in bentrok: print('  HARAKAT BEDA',b)
print('lulus',lulus,'gagal',gagal,'| harakat beda',len(bentrok)); sys.exit(bool(gagal or bentrok))
