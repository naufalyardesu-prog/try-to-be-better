# Cek 604 halaman mushaf: susunan di public/mushaf.js sama dengan sumbernya, dan tiap kata ada gambarnya di huruf halaman itu.
# Jalankan setelah npm run build: python3 uji/mushaf.py <folder mushaf-layout>
import json,os,subprocess,sys
from concurrent.futures import ProcessPoolExecutor
from fontTools.ttLib import TTFont
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LAY=sys.argv[1]
M=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('vm').runInNewContext(require('fs').readFileSync(process.argv[1],'utf8')+';MUSHAF')))",AKAR+'/public/mushaf.js']))
def hal(p):
    L=json.load(open(f'{LAY}/mushaf/QPC2/page-{p:03d}.json'))['lines']; s=M['baris'][p-1]; f=TTFont(f'{AKAR}/public/mushaf/p{p}.woff2',lazy=True); c=f.getBestCmap(); gl=f.getGlyphSet(); salah=[]; i=0; k=0; ayat=set(); judul=[]
    from fontTools.pens.boundsPen import BoundsPen
    for l in L:
        tanda=''
        while s[k] in "~'": tanda+=s[k]; k+=1
        x=s[k]; k+=1
        if l['type']=='surah-header': salah+=[(p,l['line'],'judul')]*(x!='S'); judul.append(int(l['surah'])); continue
        if l['type']=='basmala': salah+=[(p,l['line'],'basmalah')]*(x!='B'); continue
        kode=[ord(y) for w in l['words'] for y in w['qpcV2'] if not y.isspace()]
        if len(kode)!=int(x,36) or kode!=list(range(0xFC41+i,0xFC41+i+len(kode))): salah.append((p,l['line'],'kata'))
        for y in kode: # ada di hurufnya, dan bukan kotak kosong
            b=BoundsPen(gl); gl[c[y]].draw(b) if y in c else None
            if b.bounds is None: salah.append((p,l['line'],hex(y)))
        i+=len(kode); ayat|={tuple(map(int,w['location'].split(':')[:2])) for w in l['words']}
    if k!=len(s): salah.append((p,'sisa baris'))
    if ':'.join(map(str,min(ayat)))!=M['ayat'][p-1]: salah.append((p,'ayat pertama'))
    return salah,i,ayat,judul
if __name__=='__main__':
    with ProcessPoolExecutor(8) as ex: R=list(ex.map(hal,range(1,605),chunksize=8))
    salah=[x for r in R for x in r[0]]; ayat=set().union(*(r[2] for r in R)); judul=[x for r in R for x in r[3]]
    per={s:max(a for t,a in ayat if t==s) for s in range(1,115)}
    ok=not salah and len(ayat)==6236 and judul==list(range(1,115)) and all(per[i+1]==s[2] for i,s in enumerate(M['surat'])) and all((i+1,1) in R[s[3]-1][2] for i,s in enumerate(M['surat'])) and sum(b.count('B') for b in M['baris'])==112
    print('halaman',len(R),'| kata',sum(r[1] for r in R),'| ayat',len(ayat),'| judul surat',len(judul),'| yang salah',salah[:10]); print('lulus' if ok else 'GAGAL'); sys.exit(not ok)
