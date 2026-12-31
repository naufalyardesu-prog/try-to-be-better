# Huruf disubset biar enteng dan bisa dipakai offline. Sumber: @fontsource (lisensi OFL). Jalankan: python3 alat/huruf.py <folder node_modules>
import sys,re,os
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter,Options
from fontTools.varLib import instancer
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); N=sys.argv[1]+'/'; O=AKAR+'/public/font/'; os.makedirs(O,exist_ok=True)
teks=''.join(open(AKAR+'/public/'+f,encoding='utf8').read() for f in os.listdir(AKAR+'/public') if f.endswith(('.js','.html','.css')))+open(AKAR+'/lib/otak.js',encoding='utf8').read()
latin=set(range(0x20,0x7f))|set(range(0xa0,0x100))|{0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x2022,0x2026,0x2212}|{ord(c) for c in teks if 0x100<=ord(c)<0x250}
arab={ord(c) for c in teks if 0x600<=ord(c)<0x700 or ord(c)==0xfdfa}|{0x20,0x640}|set(range(0x660,0x66a))
def buat(src,out,uni,batas=None,fitur='*'):
    f=TTFont(N+src)
    o=Options(); o.layout_features=['kern','liga','calt','ccmp','locl','mark','mkmk','tnum','lnum','init','medi','fina','isol','rlig'] if fitur=='*' else fitur; o.hinting=False; o.desubroutinize=True; o.name_IDs=[0,1,2,13,14]; o.notdef_outline=True; o.flavor='woff2'
    s=Subsetter(o); s.populate(unicodes=uni); s.subset(f)
    if batas: t='/tmp/'+out+'.ttf'; f.flavor=None; f.save(t); f=instancer.instantiateVariableFont(TTFont(t),batas)
    f.flavor='woff2'; f.save(O+out); print(out,os.path.getsize(O+out),'huruf',len(f.getGlyphOrder()))
buat('@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2','jakarta.woff2',latin,{'wght':(400,700)})
buat('@fontsource/amiri/files/amiri-arabic-400-normal.woff2','amiri.woff2',arab)
