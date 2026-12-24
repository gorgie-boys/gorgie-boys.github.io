import sys;sys.path.insert(0,sys.argv[1]);sys.path.insert(0,sys.argv[2])
import numpy as np,tifffile,cog,os
from concurrent.futures import ThreadPoolExecutor
U='https://srsp-open-data.s3.eu-west-2.amazonaws.com/lidar/phase-5/'
for a in sys.argv[3:]:
    q,k,lv=a.split(':');out=f'lid/{q}_{k}.npz'
    if os.path.exists(out):continue
    try:f=cog.R(U+f'{k}/27700/gridded/{q}_50CM_{k.upper()}_PHASE5.tif')
    except Exception as e:print(q,k,'missing',e);continue
    t=tifffile.TiffFile(f);p=t.pages[int(lv)];tie=t.pages[0].tags['ModelTiepointTag'].value
    w=p.tilewidth;h=p.tilelength;nx=-(-p.imagewidth//w);A=np.full((-(-p.imagelength//h)*h,nx*w),-9999,'f4')
    # neighbouring tiles come in one request
    G=[];
    for i,(o,n) in enumerate(zip(p.dataoffsets,p.databytecounts)):
        if n==0:continue
        if G and o-(G[-1][1])<20000 and o>=G[-1][0] and o+n-G[-1][0]<4e6:G[-1][1]=o+n;G[-1][2].append(i)
        else:G.append([o,o+n,[i]])
    def job(g):
        b=f.rng(g[0],g[1])
        for i in g[2]:
            o=p.dataoffsets[i]-g[0];d=p.decode(b[o:o+p.databytecounts[i]],i)[0]
            if d is None:continue
            d=np.asarray(d).reshape(d.shape[-3] if d.ndim>2 else d.shape[0],-1);y,x=divmod(i,nx);A[y*h:y*h+d.shape[0],x*w:x*w+d.shape[1]]=d
    with ThreadPoolExecutor(5) as ex:list(ex.map(job,G))
    A=A[:p.imagelength,:p.imagewidth];s=.5*t.pages[0].imagewidth/p.imagewidth
    np.savez(out,a=A,e=tie[3],n=tie[4],s=s);v=A[A>-900];print(q,k,A.shape,s,'valid',round(v.size/A.size,2),v.min() if v.size else None,v.max() if v.size else None,'reqs',len(G),flush=True)
