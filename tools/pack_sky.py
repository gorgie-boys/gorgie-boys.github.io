"""Shrinks the sky: light.jpg is the whole sky's light (square root of brightness, 6 = white), dome.jpg is the part you can see.
usage: python -I tools/pack_sky.py sky.hdr sky.jpg out_folder   (both from Poly Haven, CC0: Kloofendal 48d Partly Cloudy Puresky)"""
import sys,math,json,numpy as np
from PIL import Image
def hdr(p):
    b=open(p,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);h,w=[int(x) for x in b[i:j].split()[1::2]];o=j+1;d=np.frombuffer(b,np.uint8);out=np.zeros((h,w,4),np.uint8)
    for y in range(h):
        assert d[o]==2 and d[o+1]==2;o+=4
        for c in range(4):
            x=0
            while x<w:
                n=int(d[o]);o+=1
                if n>128:n-=128;out[y,x:x+n,c]=d[o];o+=1
                else:out[y,x:x+n,c]=d[o:o+n];o+=n
                x+=n
    e=out[...,3].astype(int);f=np.where(e>0,np.ldexp(1.0,e-136),0);return out[...,:3]*f[...,None]
src,jpg,out=sys.argv[1:4]
A=hdr(src);h,w,_=A.shape;y,x=np.unravel_index(A.sum(-1).argmax(),(h,w));sun=((x+.5)/w-.5)*2*math.pi
C=np.minimum(A,6);k=w//1024;C=C.reshape(h//k,k,w//k,k,3).mean((1,3));Image.fromarray((np.sqrt(C/6)*255+.5).astype(np.uint8)).save(out+'/light.jpg',quality=93,subsampling=0)
im=Image.open(jpg).convert('RGB');W=im.width;top=0;bot=int(im.height*.54);im.crop((0,top,W,bot)).resize((4096,round((bot-top)*4096/W)),Image.LANCZOS).save(out+'/dome.jpg',quality=88,subsampling=1,optimize=True,progressive=True)
print(json.dumps({'sun_azimuth':round(sun,5),'dome_share':bot/im.height,'clip':float((A>6).mean())}))
