# develop.py <libs> <in dir> <out dir>: colour studio shots -> hard black and white, cut to size
import sys;sys.path.insert(0,sys.argv[1])
import numpy as np,os,glob
from PIL import Image,ImageFilter
src,out=sys.argv[2:4];os.makedirs(out,exist_ok=True)
for f in sorted(glob.glob(src+'/cr_*.jpg')):
    n=os.path.basename(f)[3:-4];a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
    l=a@np.array([.42,.46,.12],np.float32);bg=np.median(l[:200,:200]);l=l/bg
    l=np.clip((l-.045)/(.90-.045),0,1);s=l*l*(3-2*l);l=l*.35+s*.65;l=l**.94
    m=Image.fromarray((l*255).astype(np.uint8));m=m.filter(ImageFilter.UnsharpMask(2.2,60,2))
    m=m.resize((640,1031),Image.LANCZOS)
    m.save(f'{out}/{n}.webp',quality=58,method=6);print(n,os.path.getsize(f'{out}/{n}.webp'),end=' ')
