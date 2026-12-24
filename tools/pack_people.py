# One file for each person: the packed body and its pictures together, in a full size for computers and a small one for phones.
#   python -I tools/pack_people.py <folder with PIL and numpy> <game folder> [name...]
# people/<name>.bin + people/<name>_*.jpg|webp  ->  pix/p/<name>.bin and pix/m/p/<name>.bin
# The pieces of a face or a jacket lie in their picture with black between them. From a few metres away that black would creep in along every seam (dark
# lines through somebody's hair), so the gaps are filled with the colours beside them first: only what the body's triangles really use counts as picture.
# File: length of the header (4 bytes), header as JSON {b:[at,length], <picture>:[at,length,type]}, then the pieces. The body is gzipped.
import sys,os,io,json,gzip,struct
sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from concurrent.futures import ProcessPoolExecutor
G=sys.argv[2];want=sys.argv[3:]
def enc(im,kind,q):
    f=io.BytesIO()
    if kind=='webp':
        if im.mode=='RGBA':
            # keep the colour under the clear parts from bleeding in at the edges, and squeeze the cut-out mask a little
            im.save(f,'WEBP',quality=q,alpha_quality=70,method=6)
        else:im.save(f,'WEBP',quality=q,method=6)
        return f.getvalue(),'image/webp'
    im.save(f,'JPEG',quality=q,optimize=True,progressive=True,subsampling=0);return f.getvalue(),'image/jpeg'
def used(raw,part,w,h):
    n=struct.unpack('<I',raw[:4])[0];H=json.loads(raw[4:4+n]);o=4+n;u=np.frombuffer(raw,np.uint16,H['n']*2,o+H['uv']).reshape(-1,2)/65535*np.array(H['us'])+np.array(H['u0'])
    m=Image.new('L',(w,h),0);d=ImageDraw.Draw(m)
    for l in H['lod'][:1]:
        ix=np.frombuffer(raw,np.uint16,l['n'],o+l['at'])
        for a,c,k in l['g']:
            if k!=part:continue
            t=u[ix[a:a+c]].reshape(-1,3,2);t=t-np.floor(t.min(1,keepdims=True)+1e-4)
            for q in t:d.polygon([(float(x)*w-.5,(1-float(y))*h-.5) for x,y in q],fill=255,outline=255)
    return m
def fill(im,m):
    a=np.asarray(im).astype(np.float32);a=a[...,None] if a.ndim==2 else a
    e=np.asarray(m.filter(ImageFilter.MinFilter(3)));near=np.asarray(Image.fromarray(e).filter(ImageFilter.MaxFilter(5)));k=((e>0)|((np.asarray(m)>0)&(near==0))).astype(np.float32)[...,None]
    L=[(a*k,k)]
    while min(L[-1][1].shape[:2])>4:
        x,y=L[-1];L.append(tuple(z.reshape(z.shape[0]//2,2,z.shape[1]//2,2,-1).mean((1,3)) for z in(x,y)))
    r=L[-1][0]/np.maximum(L[-1][1],1e-3)
    for x,y in L[-2::-1]:
        r=r.repeat(2,0).repeat(2,1);t=np.clip(y*4,0,1);r=np.where(y>1e-3,x/np.maximum(y,1e-3),0)*t+r*(1-t)
    r=np.where(k>0,a,r).clip(0,255).astype(np.uint8);return Image.fromarray(r[...,0] if r.shape[2]==1 else r)
def fit(im,n):
    m=max(im.size)
    return im if m<=n else im.resize((im.size[0]*n//m,im.size[1]*n//m),Image.LANCZOS)
RULE={ # picture: (computer: size, quality), (phone: size, quality)
 'body_color':((1024,80),(512,74)),'head_color':((1024,82),(512,76)),
 'body_normal':((1024,80),(256,78)),'head_normal':((512,82),(256,78)),
 'body_specular':((256,72),(128,70)),'head_specular':((256,76),(128,70)),
 'opacity_color':((1024,74),(512,66)),'equipment_color':((512,80),(256,72))}
def one(b):
    raw=open(f'{G}/people/{b}.bin','rb').read();z=gzip.compress(raw,9,mtime=0);tot=[len(raw),0,0];P={}
    for k in RULE:
        for x in('jpg','webp'):
            p=f'{G}/people/{b}_{k}.{x}'
            if not os.path.exists(p):continue
            tot[0]+=os.path.getsize(p);im=Image.open(p)
            if k.endswith('color') and im.mode not in('RGB','RGBA'):im=im.convert('RGB')
            part={'body':0,'head':1}.get(k.split('_')[0])
            if part is not None:im=fill(im.convert('L' if 'specular' in k else 'RGB'),used(raw,part,*im.size))
            P[k]=(p,x,im,part)
    for lite in(0,1):
        head={'b':[0,len(z)]};body=z
        for k,(p,x,im,part) in P.items():
            n,q=RULE[k][lite];s=fit(im,n);d,t=enc(s,'webp' if k.endswith('color') else 'jpg',q)
            # a picture that is already the right size and smaller as it is stays as it is
            if part is None:
                old=open(p,'rb').read()
                if s is im and len(old)<=len(d):d,t=old,'image/webp' if x=='webp' else 'image/jpeg'
            while len(body)%4:body+=b'\0'
            head[k]=[len(body),len(d),t];body+=d
        h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4)
        out=struct.pack('<I',len(h))+h+body;f=f'{G}/pix/{"m/" if lite else ""}p/{b}.bin';open(f+'.new','wb').write(out);os.replace(f+'.new',f);tot[1+lite]+=len(out)
    return tot
if __name__=='__main__':
    os.makedirs(G+'/pix/p',exist_ok=True);os.makedirs(G+'/pix/m/p',exist_ok=True)
    N=[f[:-4] for f in sorted(os.listdir(G+'/people')) if f.endswith('.bin') and f!='anims.bin'];N=[b for b in N if not want or b in want]
    with ProcessPoolExecutor(6) as ex:R=list(ex.map(one,N))
    print(len(N),'people; before %.1f MB, computers %.1f MB, phones %.1f MB'%tuple(sum(r[i] for r in R)/1e6 for i in range(3)))
