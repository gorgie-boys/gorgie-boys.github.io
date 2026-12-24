# True shapes for churches, stands, castles and monuments, from the open 50 cm laser survey (Scottish Remote Sensing Portal, phase 5).
# python -I build_land.py <pylib> <edi> <tile json dir> <outdir> key...
import sys;sys.path.insert(0,sys.argv[1]);sys.path.insert(0,sys.argv[2]+'/tools')
import numpy as np,math,json,gzip,os,tifffile,shapely,cog,time
from shapely import Polygon,points
from scipy.spatial import Delaunay
from pyproj import Transformer
ED,IN,OUT=sys.argv[2:5];la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574;TR=Transformer.from_crs(4326,27700,always_xy=True)
U='https://srsp-open-data.s3.eu-west-2.amazonaws.com/lidar/phase-5/';C={}
def sheet(e,n,k):
    q='NT%d%d%s'%(e//10000%10,n//10000%10,('N' if n%10000>=5000 else 'S')+('E' if e%10000>=5000 else 'W'))
    if (q,k) not in C:
        try:f=cog.R(U+f'{k}/27700/gridded/{q}_50CM_{k.upper()}_PHASE5.tif');t=tifffile.TiffFile(f);tie=t.pages[0].tags['ModelTiepointTag'].value;C[q,k]=(f,t.pages[0],tie[3],tie[4],{})
        except Exception as x:print('no sheet',q,x);C[q,k]=None
    return C[q,k]
def block(s,i):
    f,p,_,_,c=s
    if i not in c:
        n=p.databytecounts[i]
        if n==0:c[i]=None
        else:
            d=p.decode(f.rng(p.dataoffsets[i],p.dataoffsets[i]+n),i)[0];c[i]=None if d is None else np.asarray(d,'f4').reshape(-1,p.tilewidth) if d.size%p.tilewidth==0 else None
    return c[i]
def look(x,z,k):                          # heights at world metres
    e,n=TR.transform(lo0+x/kx,la0-z/kz);o=np.full(len(x),np.nan,'f4');sh=[(int(a//5000),int(b//5000)) for a,b in zip(e,n)]
    for q in set(sh):
        m=np.array([s==q for s in sh]);s=sheet(q[0]*5000,q[1]*5000,k)
        if not s:continue
        p=s[1];u=((e[m]-s[2])/.5).astype(int);v=((s[3]-n[m])/.5).astype(int);w,h=p.tilewidth,p.tilelength;nx=-(-p.imagewidth//w);ti=(v//h)*nx+u//w;r=np.full(m.sum(),np.nan,'f4')
        for t in np.unique(ti):
            j=ti==t
            if u[j].min()<0 or v[j].min()<0 or t>=len(p.databytecounts):continue
            b=block(s,int(t))
            if b is None:continue
            vv=np.minimum(v[j]%h,b.shape[0]-1);r[j]=b[vv,u[j]%w]
        r[r<-900]=np.nan;o[m]=r
    return o
def shape(b,ox,oz,err,cap):
    R=[np.array(r['c'],'f8').reshape(-1,2) for r in b['r']];P=Polygon(R[0],R[1:])
    if not P.is_valid:P=P.buffer(0)
    if P.geom_type!='Polygon' or P.area<25:return None
    s=.5 if P.area<5000 else 1.0;x0,z0,x1,z1=P.bounds;X,Z=np.meshgrid(np.arange(x0+.2,x1,s),np.arange(z0+.2,z1,s));X=X.ravel();Z=Z.ravel();m=shapely.contains_xy(P.buffer(-.35),X,Z);X,Z=X[m],Z[m]
    if len(X)<30:return None
    h=look(X+ox,Z+oz,'dsm');g=~np.isnan(h)
    if g.mean()<.8:return None
    X,Z,h=X[g],Z[g],h[g]
    # bare ground round about, on the game's own level: trust the survey's absolute heights, both use the same datum
    base=b['y0'];lo=np.percentile(h,2)
    if np.percentile(h,60)<base+2:return None
    h=np.maximum(h,base+1.0)
    # the outline, every metre and a half, at the height just inside it
    B=[];ring=[]
    for r in R:
        n=len(r);st=len(B)
        for i in range(n):
            a,c=r[i],r[(i+1)%n];L=np.hypot(*(c-a));k=max(1,int(round(L/1.6)))
            for t in range(k):B.append(a+(c-a)*t/k)
        ring.append((st,len(B)))
    B=np.array(B);from scipy.spatial import cKDTree
    T=cKDTree(np.c_[X,Z]);d,i=T.query(B,k=6);bh=np.median(h[i],1)
    V=B.copy();H=bh.copy();used=np.zeros(len(X),bool)
    for it in range(40):
        D=Delaunay(V,qhull_options='QJ Pp');q=np.c_[X,Z];f=D.find_simplex(q);ok=f>=0;tr=D.transform[f];bc=np.einsum('ijk,ik->ij',tr[:,:2],q-tr[:,2]);w=np.c_[bc,1-bc.sum(1)];est=(H[D.simplices[f]]*w).sum(1);e=np.where(ok&~used,np.abs(est-h),0)
        # worst cell of each triangle goes in
        o=np.argsort(-e);o=o[e[o]>err]
        if not len(o) or len(V)>=cap:break
        _,u=np.unique(f[o],return_index=True);pick=o[np.sort(u)][:max(20,min(cap-len(V),int(len(V)*.35)))];used[pick]=1;V=np.r_[V,np.c_[X,Z][pick]];H=np.r_[H,h[pick]]
    D=Delaunay(V,qhull_options='QJ Pp');S=D.simplices;c=V[S].mean(1);S=S[shapely.contains_xy(P.buffer(.02),c[:,0],c[:,1])]
    a=V[S];ar=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,1,1]-a[:,0,1])*(a[:,2,0]-a[:,0,0]);S=S[np.abs(ar)>.004];ar=ar[np.abs(ar)>.004];S[ar>0]=S[ar>0][:,::-1]
    return dict(v=[int(round(q*50)) for p,hh in zip(V,H) for q in(p[0],p[1],hh)],i=[int(q) for q in S.ravel()],r=[list(map(int,r)) for r in ring],e=round(float(err),2),mx=round(float(h.max()-base),1))
if __name__=='__main__':
    for key in sys.argv[5:]:
        t0=time.time();p=f'{IN}/{key}.json.gz'
        if not os.path.exists(p):continue
        J=json.loads(gzip.open(p).read());ox,oz=J['o'];O={};nt=0
        for bi,b in enumerate(J['B']):
            c=b['r'][0]['c'];cx,cz=sum(c[::2])/len(c)*2,sum(c[1::2])/len(c)*2
            if not(b.get('t') or b['k']=='stand') or abs(cx-30)>600 or abs(cz)>480:continue
            near=abs(cx-30)<470 and abs(cz)<350
            try:r=shape(b,ox,oz,.35 if near else .9,1500 if near else 160)
            except Exception as x:print('  ',bi,b.get('n'),repr(x)[:90]);continue
            if r:O[bi]=r;nt+=len(r['i'])//3
        for q in C.values():
            if q:q[4].clear()
        s=gzip.compress(json.dumps(O,separators=(',',':')).encode(),9);open(f'{OUT}/{key}.land.gz','wb').write(s);print(key,len(O),'shapes',nt,'tris',len(s)//1024,'kb',round(time.time()-t0,1),'s',sorted([(round(o['mx']),J['B'][k].get('n','')[:24]) for k,o in O.items()],reverse=True)[:6],flush=True)
