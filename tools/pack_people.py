# One file for each person: the packed body and its pictures together, in a full size for computers and a small one for phones.
#   python -I tools/pack_people.py <folder with PIL and numpy> <game folder> [name...]
# people/<name>.bin + people/<name>_*.jpg|webp  ->  pix/p/<name>.bin and pix/m/p/<name>.bin
# File: length of the header (4 bytes), header as JSON {b:[at,length], <picture>:[at,length,type]}, then the pieces. The body is gzipped.
import sys,os,io,json,gzip,struct
sys.path.insert(0,sys.argv[1])
from PIL import Image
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
def fit(im,n):
    m=max(im.size)
    return im if m<=n else im.resize((im.size[0]*n//m,im.size[1]*n//m),Image.LANCZOS)
RULE={ # picture: (computer: size, quality), (phone: size, quality)
 'body_color':((1024,80),(512,74)),'head_color':((1024,82),(512,76)),
 'body_normal':((1024,80),(256,78)),'head_normal':((512,82),(256,78)),
 'body_specular':((256,72),(128,70)),'head_specular':((256,76),(128,70)),
 'opacity_color':((1024,74),(512,66)),'equipment_color':((512,80),(256,72))}
tot=[0,0,0]
os.makedirs(G+'/pix/p',exist_ok=True);os.makedirs(G+'/pix/m/p',exist_ok=True)
for b in sorted(f[:-4] for f in os.listdir(G+'/people') if f.endswith('.bin') and f!='anims.bin'):
    if want and b not in want:continue
    raw=open(f'{G}/people/{b}.bin','rb').read();tot[0]+=len(raw);z=gzip.compress(raw,9,mtime=0)
    for lite in(0,1):
        head={};body=b'';head['b']=[0,len(z)];body+=z
        for k,r in RULE.items():
            for x in('jpg','webp'):
                p=f'{G}/people/{b}_{k}.{x}'
                if not os.path.exists(p):continue
                if not lite:tot[0]+=os.path.getsize(p)
                im=Image.open(p);n,q=r[lite];kind='webp' if k.endswith('color') else 'jpg'
                if k.endswith('color') and im.mode not in('RGB','RGBA'):im=im.convert('RGB')
                s=fit(im,n);d,t=enc(s,kind,q)
                # a picture that is already the right size and smaller as it is stays as it is
                old=open(p,'rb').read()
                if s is im and len(old)<=len(d):d,t=old,'image/webp' if x=='webp' else 'image/jpeg'
                while len(body)%4:body+=b'\0'
                head[k]=[len(body),len(d),t];body+=d
        h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4)
        out=struct.pack('<I',len(h))+h+body
        open(f'{G}/pix/{"m/" if lite else ""}p/{b}.bin','wb').write(out);tot[1+lite]+=len(out)
print('before %.1f MB, computers %.1f MB, phones %.1f MB'%tuple(t/1e6 for t in tot))
