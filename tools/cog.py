# read part of a remote tiff with range requests. python cog.py <pylib> info|get <key> [level out]
import sys,io,os
sys.path.insert(0,sys.argv[1])
import urllib.request,numpy as np,tifffile
class R(io.RawIOBase):
    B=1<<18
    def __init__(s,u):
        s.u=u;s.p=0;s.c={};s.nreq=0
        s.n=int(urllib.request.urlopen(urllib.request.Request(u,method='HEAD'),timeout=30).headers['Content-Length'])
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def rng(s,a,b):
        for k in range(4):
            try:s.nreq+=1;return urllib.request.urlopen(urllib.request.Request(s.u,headers={'Range':f'bytes={a}-{b-1}'}),timeout=60).read()
            except Exception as e:
                if k==3:raise
    def read(s,n=-1):
        if n<0:n=s.n-s.p
        a=s.p;b=min(s.n,a+n);o=bytearray()
        if b-a>s.B*4:o=s.rng(a,b)
        else:
            for k in range(a//s.B,(max(b,a+1)-1)//s.B+1):
                if k not in s.c:s.c[k]=s.rng(k*s.B,min(s.n,(k+1)*s.B))
                q=s.c[k];o+=q[max(0,a-k*s.B):b-k*s.B]
        s.p=b;return bytes(o)
    def readinto(s,b):d=s.read(len(b));b[:len(d)]=d;return len(d)
if __name__=='__main__':
    U='https://srsp-open-data.s3.eu-west-2.amazonaws.com/lidar/phase-5/'
    for k in sys.argv[3:]:
        f=R(U+k);t=tifffile.TiffFile(f);print(k,'pages',len(t.pages),'reqs',f.nreq)
        for p in t.pages:print('  ',p.shape,p.dtype,p.compression.name,'tiled' if p.is_tiled else 'strip',p.tilelength if p.is_tiled else p.rowsperstrip,'MB',round(sum(p.databytecounts)/1e6,1),p.subfiletype)
        p=t.pages[0];print('  scale',p.tags.get('ModelPixelScaleTag') and p.tags['ModelPixelScaleTag'].value,'tie',p.tags.get('ModelTiepointTag') and p.tags['ModelTiepointTag'].value,'nodata',p.tags.get('GDAL_NODATA') and p.tags['GDAL_NODATA'].value,'pred',p.predictor)
