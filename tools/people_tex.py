# Pictures for the people: shrinks the free Rocketbox (MIT) textures and works out how bright each shirt is, so a club top can be laid over it.
#   python -I people_tex.py <python libs> <folder of .tga> <folder of .bin> <out folder>
import sys,os,json,struct
sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
TGA,BIN,OUT=sys.argv[2:5]
BIG={'Male_Adult_10'}                              # the player
MAIN='Male_Adult_05 Female_Adult_04 Male_Adult_03 Male_Adult_20 Male_Adult_13 Female_Adult_12 Business_Female_02 Male_Adult_14 Business_Male_04 Male_Adult_06 Male_Adult_09 Male_Adult_11 Male_Adult_16 Male_Adult_17 Police_Male_03'.split()
names=[f[:-4] for f in sorted(os.listdir(BIN)) if f.endswith('.bin')]
def lin(a):a=a/255.;return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def one(n):
    c=2 if n in BIG else 1 if n in MAIN else 0;S={'body_color':(1024,1024,2048),'body_normal':(512,1024,1024),'body_specular':(256,512,512),'head_color':(512,1024,1024),'head_normal':(512,512,1024),'head_specular':(256,256,512),'opacity_color':(512,1024,1024),'equipment_color':(512,512,512)};tot=0
    for k,s in S.items():
        f=f'{TGA}/{n}_{k}.tga'
        if not os.path.exists(f):continue
        I=Image.open(f);w=s[c]
        if k.startswith('opacity'):
            I=I.convert('RGBA');a=np.asarray(I).astype(np.float32)
            # bleed hair colour into the empty parts so the edges don't go dark
            m=a[...,3:]/255;L=[(a[...,:3]*m,m)]
            while L[-1][1].shape[0]>4:
                x,y=L[-1];L.append((x.reshape(x.shape[0]//2,2,x.shape[1]//2,2,-1).mean((1,3)),y.reshape(y.shape[0]//2,2,y.shape[1]//2,2,-1).mean((1,3))))
            r=L[-1][0]/np.maximum(L[-1][1],1e-3)
            for x,y in L[-2::-1]:
                r=r.repeat(2,0).repeat(2,1);t=np.clip(y*4,0,1);r=np.where(y>1e-3,x/np.maximum(y,1e-3),0)*t+r*(1-t)
            I=Image.fromarray(np.concatenate([np.clip(r,0,255),a[...,3:]],2).astype(np.uint8),'RGBA').resize((w,w),Image.LANCZOS);o=f'{OUT}/{n}_{k}.webp';I.save(o,quality=82,alpha_quality=88,method=6,exact=True)
        else:
            I=I.convert('L' if 'specular' in k else 'RGB').resize((w,w),Image.LANCZOS);o=f'{OUT}/{n}_{k}.jpg';I.save(o,quality=86 if 'color' in k else 87,subsampling=0 if 'normal' in k else 2,optimize=True)
        tot+=os.path.getsize(o)
    b=open(f'{BIN}/{n}.bin','rb').read();hl=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+hl]);base=4+hl;nv=h['n']
    p=np.frombuffer(b,np.uint16,nv*3,base+h['pos']).reshape(-1,3)/65535*np.array(h['sz'])+np.array(h['lo']);u=np.frombuffer(b,np.uint16,nv*2,base+h['uv']).reshape(-1,2)/65535*np.array(h['us'])+np.array(h['u0'])
    lod=h['lod'][0];ix=np.frombuffer(b,np.uint16,lod['n'],base+lod['at']);bi=np.unique(np.concatenate([ix[g[0]:g[0]+g[1]] for g in lod['g'] if g[2]==0]))
    T=lin(np.asarray(Image.open(f'{TGA}/{n}_body_color.tga').convert('RGB')).astype(np.float32));H,W=T.shape[:2];q=lambda i:T[np.clip(((1-u[i,1]%1.0)*H).astype(int),0,H-1),np.clip((u[i,0]%1.0*W).astype(int),0,W-1)]
    x,z=np.abs(p[bi,0]),p[bi,2];L=lambda c:c@np.array([.3,.6,.1]);sh=q(bi[(z>104)&(z<138)&(x<17)]);fa=q(bi[(x>40)&(x<54)&(z>95)])
    long=1 if len(fa)==0 or np.median(fa[:,0]/np.maximum(fa[:,1],1e-3))<1.45 or np.median(L(fa))<.05 else 0
    return n,[round(float(np.median(L(sh))),3),long],tot,h['sz'][2]
with ThreadPoolExecutor(6) as ex:R=list(ex.map(one,names))
print(json.dumps({r[0]:r[1] for r in R}).replace('"',"'"));print(sum(r[2] for r in R)/1e6,'MB of pictures');print({r[0]:round(r[3]) for r in R})
