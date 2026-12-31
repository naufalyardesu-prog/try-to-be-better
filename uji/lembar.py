import os
# Gabung beberapa foto jadi satu lembar: python3 lembar.py keluar.png a.png b.png ...
import sys
from PIL import Image
L=[Image.open(os.path.dirname(os.path.abspath(__file__))+'/baru/'+f+'.png').convert('RGB') for f in sys.argv[2:]]
t=1500; L=[im.resize((round(im.width*min(1,t/im.height)),round(im.height*min(1,t/im.height)))) for im in L]
W=sum(i.width for i in L)+16*(len(L)+1); H=max(i.height for i in L)+32; o=Image.new('RGB',(W,H),(120,130,134)); x=16
for i in L: o.paste(i,(x,16)); x+=i.width+16
o.save(os.path.dirname(os.path.abspath(__file__))+'/'+sys.argv[1])
