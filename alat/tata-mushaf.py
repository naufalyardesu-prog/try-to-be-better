# Susunan baris Mushaf Madinah jadi satu berkas kecil: public/mushaf.js
# Jalankan: python3 alat/tata-mushaf.py <folder mushaf-layout> <folder huruf p1..p604.woff2> <juz-to-chapter-verse-mappings.json>
#   susunan : github.com/zonetecde/mushaf-layout (mushaf/QPC2), cetakan Madinah 1421 H
#   huruf   : KFGQPC V2, satu berkas per halaman. Kode hurufnya selalu mulai dari U+FC41 dan urut, jadi yang perlu disimpan cuma jumlah kata per baris
import json,os,sys,statistics as st
from fontTools.ttLib import TTFont
from concurrent.futures import ProcessPoolExecutor
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LAY,HRF,JUZ=sys.argv[1:4]; AWAL=0xFC41
SURAT="""Al-Fatihah الفاتحة|Al-Baqarah البقرة|Ali Imran آل عمران|An-Nisa النساء|Al-Ma'idah المائدة|Al-An'am الأنعام|Al-A'raf الأعراف|Al-Anfal الأنفال|At-Taubah التوبة|Yunus يونس|Hud هود|Yusuf يوسف|Ar-Ra'd الرعد|Ibrahim إبراهيم|Al-Hijr الحجر|An-Nahl النحل|Al-Isra الإسراء|Al-Kahfi الكهف|Maryam مريم|Thaha طه|Al-Anbiya الأنبياء|Al-Hajj الحج|Al-Mu'minun المؤمنون|An-Nur النور|Al-Furqan الفرقان|Asy-Syu'ara الشعراء|An-Naml النمل|Al-Qashash القصص|Al-'Ankabut العنكبوت|Ar-Rum الروم|Luqman لقمان|As-Sajdah السجدة|Al-Ahzab الأحزاب|Saba سبأ|Fathir فاطر|Yasin يس|Ash-Shaffat الصافات|Shad ص|Az-Zumar الزمر|Ghafir غافر|Fushshilat فصلت|Asy-Syura الشورى|Az-Zukhruf الزخرف|Ad-Dukhan الدخان|Al-Jatsiyah الجاثية|Al-Ahqaf الأحقاف|Muhammad محمد|Al-Fath الفتح|Al-Hujurat الحجرات|Qaf ق|Adz-Dzariyat الذاريات|Ath-Thur الطور|An-Najm النجم|Al-Qamar القمر|Ar-Rahman الرحمن|Al-Waqi'ah الواقعة|Al-Hadid الحديد|Al-Mujadilah المجادلة|Al-Hasyr الحشر|Al-Mumtahanah الممتحنة|Ash-Shaff الصف|Al-Jumu'ah الجمعة|Al-Munafiqun المنافقون|At-Taghabun التغابن|Ath-Thalaq الطلاق|At-Tahrim التحريم|Al-Mulk الملك|Al-Qalam القلم|Al-Haqqah الحاقة|Al-Ma'arij المعارج|Nuh نوح|Al-Jinn الجن|Al-Muzzammil المزمل|Al-Muddatstsir المدثر|Al-Qiyamah القيامة|Al-Insan الإنسان|Al-Mursalat المرسلات|An-Naba النبأ|An-Nazi'at النازعات|'Abasa عبس|At-Takwir التكوير|Al-Infithar الانفطار|Al-Muthaffifin المطففين|Al-Insyiqaq الانشقاق|Al-Buruj البروج|Ath-Thariq الطارق|Al-A'la الأعلى|Al-Ghasyiyah الغاشية|Al-Fajr الفجر|Al-Balad البلد|Asy-Syams الشمس|Al-Lail الليل|Adh-Dhuha الضحى|Asy-Syarh الشرح|At-Tin التين|Al-'Alaq العلق|Al-Qadr القدر|Al-Bayyinah البينة|Az-Zalzalah الزلزلة|Al-'Adiyat العاديات|Al-Qari'ah القارعة|At-Takatsur التكاثر|Al-'Ashr العصر|Al-Humazah الهمزة|Al-Fil الفيل|Quraisy قريش|Al-Ma'un الماعون|Al-Kautsar الكوثر|Al-Kafirun الكافرون|An-Nashr النصر|Al-Lahab المسد|Al-Ikhlas الإخلاص|Al-Falaq الفلق|An-Nas الناس""".split('|')
def baca(p): return json.load(open(f'{LAY}/mushaf/QPC2/page-{p:03d}.json'))['lines']
def lebar(p):
    f=TTFont(f'{HRF}/p{p}.woff2',lazy=True); c=f.getBestCmap(); h=f['hmtx']; e=f['head'].unitsPerEm
    return p,[sum(h[c[ord(x)]][0] for w in l['words'] for x in w['qpcV2'] if not x.isspace())/e for l in baca(p) if l['type']=='text']
if __name__=='__main__':
    with ProcessPoolExecutor(8) as ex: L=dict(ex.map(lebar,range(1,605),chunksize=8))
    tengah=st.median(w for p in L if p>2 for w in L[p]); B=[]; A=[]; ayat={}; hal_ayat={}; n_s=n_b=0; aneh=[]
    for p in range(1,605):
        kode=AWAL; t=''; i=0; pertama=None
        for l in baca(p):
            if l['type']=='surah-header': n_s+=1; assert int(l['surah'])==n_s,(p,l); t+='S'
            elif l['type']=='basmala': n_b+=1; t+='B'
            else:
                assert l['type']=='text'; n=0; nomor=l['words'][0]['word'].strip('٠١٢٣٤٥٦٧٨٩')=='' # barisnya diawali nomor ayat
                for w in l['words']:
                    s,a,_=map(int,w['location'].split(':')); pertama=pertama or (s,a); ayat[s]=max(ayat.get(s,0),a); hal_ayat.setdefault((s,a),p)
                    for x in w['qpcV2']:
                        if x.isspace(): continue
                        assert ord(x)==kode,(p,l['line'],hex(ord(x)),hex(kode)); kode+=1; n+=1
                r=L[p][i]/tengah; i+=1; assert 0<n<36
                tanda='~' if r<.93 or p<3 else '' # baris pendek yang emang ditaruh di tengah
                if abs(r-1)>.03: aneh.append((p,l['line'],round(r,3),tanda))
                t+=tanda+("'" if nomor else '')+'0123456789abcdefghijklmnopqrstuvwxyz'[n]
        B.append(t); A.append(f'{pertama[0]}:{pertama[1]}')
    j=json.load(open(JUZ)); juz=[]
    for k in range(1,31): s=min(map(int,j[str(k)])); a=int(j[str(k)][str(s)].split('-')[0]); juz.append(hal_ayat[(s,a)])
    assert n_s==114 and n_b==112 and sum(ayat.values())==6236 and len(SURAT)==114,(n_s,n_b,sum(ayat.values()),len(SURAT))
    S=[[x.rsplit(' ',1)[0] if x.split()[-2:]!=['آل','عمران'] else 'Ali Imran', ' '.join(y for y in x.split() if '\u0600'<=y[0]<='\u06ff'), ayat[i+1], hal_ayat[(i+1,1)]] for i,x in enumerate(SURAT)]
    semua=[w/tengah for p in L if p>2 for w in L[p]]; biasa=[r for r in semua if .97<=r<=1.03]
    with open(AKAR+'/public/mushaf.js','w',encoding='utf8') as f:
        f.write("'use strict';\n// DIBUAT OTOMATIS oleh alat/tata-mushaf.py. Jangan diedit langsung.\n// Susunan Mushaf Madinah 1421 H, riwayat Hafsh dari Ashim: 604 halaman, 15 baris. Hurufnya KFGQPC V2, satu berkas per halaman.\n")
        f.write(f"const MUSHAF = {{\n  em: {tengah:.3f}, // lebar satu baris penuh, dalam satuan ukuran huruf\n  surat: {json.dumps(S,ensure_ascii=False,separators=(',',':'))}, // nama, nama Arab, jumlah ayat, halaman ayat pertamanya\n  juz: {json.dumps(juz,separators=(',',':'))}, // halaman mulai\n  ayat: '{' '.join(A)}'.split(' '), // ayat pertama di tiap halaman\n")
        f.write("  // satu kata per halaman: S judul surat (kadang numpang di baris terakhir halaman sebelumnya), B basmalah, sisanya jumlah kata di baris itu (basis 36).\n  // ~ barisnya di tengah, ' barisnya diawali nomor ayat\n")
        f.write('  baris: "'+' '.join(B)+'".split(\' \')\n};\n')
    print('median',round(tengah,3),'em | baris',len(semua),'| terlebar yang biasa',round(max(biasa),4),'tersempit',round(min(biasa),4),'| khusus',aneh); print('juz',juz); print('mulai surat',[s[3] for s in S]); print(os.path.getsize(AKAR+'/public/mushaf.js'),'byte')
