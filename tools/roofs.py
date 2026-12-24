"""Crisp shapes for Edinburgh's public buildings, from the open 50 cm laser survey (Scottish Remote Sensing Portal, phase 5).
The survey is a cloud of heights; this finds the planes in it, the ridges where they meet, the steps between a high block and a low
one, and the towers, spires and chimneys that stand on top, and writes a clean solid for each building.
python -I roofs.py <pylib> <edi> <tiles> <cache> list | fetch [n of m] | solve [n of m] | write <outdir> | draw <out.jpg> <words or numbers...>"""
import sys;sys.path.insert(0,sys.argv[1]);sys.path.insert(0,sys.argv[2]+'/tools')
import numpy as np,math,json,gzip,os,pickle,time,shapely
from shapely import Polygon,LineString,Point
from shapely.ops import polygonize,unary_union
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
ED,TD,CA=sys.argv[2:5];S=.5
def tiles():return [f[:-8] for f in sorted(os.listdir(TD)) if f.endswith('.json.gz')]
def listing():
    IX=json.loads(open(TD+'/index.json').read());U={}
    for k in tiles():
        if k not in IX or not os.path.exists(f'{TD}/{k}.land.gz'):continue
        J=json.loads(gzip.open(f'{TD}/{k}.json.gz').read());l=json.loads(gzip.open(f'{TD}/{k}.land.gz').read());ox,oz=J['o']
        for i in l:
            b=J['B'][int(i)]
            if b['k']=='stand':continue
            R=[np.array(r['c'],float).reshape(-1,2)+[ox,oz] for r in b['r']];P=Polygon(R[0],R[1:]).buffer(0);q=(round(P.centroid.x),round(P.centroid.y),round(P.area))
            for d in((0,0),(1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
                a=[(q[0]+d[0],q[1]+d[1],q[2]+e) for e in(0,1,-1)];h=[x for x in a if x in U]
                if h:q=h[0];break
            U.setdefault(q,dict(R=R,e=[r['e'] for r in b['r']],y0=b['y0'],y=b['y'],h=b['h'],n=b.get('n') or '',t=b.get('t') or '',k=b['k'],m=b.get('m'),at=[]))['at'].append((k,int(i),ox,oz))
    L=list(U.values());pickle.dump(L,open(CA+'/list.pkl','wb'));print(len(L),'buildings')
def frame(R):
    z=0
    for r in R:
        d=np.roll(r,-1,0)-r;z+=(np.hypot(*d.T)*np.exp(4j*np.arctan2(d[:,1],d[:,0]))).sum()
    a=np.angle(z)/4;return a
def rot(a):c,s=math.cos(a),math.sin(a);return np.array([[c,-s],[s,c]])   # local = p @ M
def fetch(part):
    from build_land import look
    L=pickle.load(open(CA+'/list.pkl','rb'))
    for i,b in enumerate(L):
        f=f'{CA}/{i}.npz'
        if i%part[1]!=part[0] or os.path.exists(f):continue
        a=frame(b['R']);M=rot(a);o=b['R'][0].mean(0);Q=[(r-o)@M for r in b['R']];x0,y0=Q[0].min(0)-1;x1,y1=Q[0].max(0)+1;s=S if (x1-x0)*(y1-y0)<16000 else 1.
        U,V=np.meshgrid(np.arange(x0+s/2,x1,s),np.arange(y0+s/2,y1,s),indexing='ij');w=np.c_[U.ravel(),V.ravel()]@M.T+o
        h=look(w[:,0],w[:,1],'dsm').reshape(U.shape);np.savez_compressed(f,h=h,a=a,o=o,x0=x0,y0=y0,s=s);print(i,b['n'],h.shape,np.isnan(h).mean().round(3),flush=True)
def planes(h,m,s,r=2):
    """least-squares plane in a small window about every cell, then each cell takes the best-fitting window that covers it"""
    n=2*r+1;w=m.astype(float);H=np.where(m,h,0);H=H-(H[m].mean() if m.any() else 0)*m;mu=(h[m].mean() if m.any() else 0);u,v=np.meshgrid(np.arange(h.shape[0])*s,np.arange(h.shape[1])*s,indexing='ij');f=lambda a:nd.uniform_filter(a,n,mode='constant')*n*n
    U0,V0=u,v;N=f(w);g=np.zeros(h.shape+(3,));A=np.zeros(h.shape+(3,3));q=[u,v,np.ones_like(u)]
    for i in range(3):
        g[...,i]=f(w*q[i]*H)
        for j in range(3):A[...,i,j]=f(w*q[i]*q[j])
    # shift to each window's own middle so the sums stay well behaved
    T=np.zeros(h.shape+(3,3));T[...,0,0]=T[...,1,1]=T[...,2,2]=1;T[...,0,2]=-u;T[...,1,2]=-v;A=T@A@np.swapaxes(T,-1,-2);g=(T@g[...,None])[...,0]
    A+=np.eye(3)*1e-5;p=np.linalg.solve(A,g[...,None])[...,0];hh=f(w*H*H);res=np.sqrt(np.maximum(0,(hh-(p*g).sum(-1))/np.maximum(N,1)));res[(N<6)|~m]=9;p[...,2]-=p[...,0]*u+p[...,1]*v
    best=np.full(h.shape,99.);P=np.zeros(h.shape+(3,))
    for i in range(-r,r+1):
        for j in range(-r,r+1):
            R=np.roll(res,(i,j),(0,1))+.004*math.hypot(i,j);t=(R<best)&m;best[t]=R[t];P[t]=np.roll(p,(i,j),(0,1))[t]
    P[...,2]+=mu;return P,best,u,v
def fit(u,v,h):
    A=np.c_[u,v,np.ones_like(u)];w=np.ones_like(u);p=None
    for _ in range(5):
        p=np.linalg.lstsq(A*w[:,None],h*w,rcond=None)[0];r=np.abs(A@p-h);w=1/np.maximum(r,.08)**.5
    return p,float(np.sqrt(np.mean(np.minimum(r,.6)**2)))
def tidy(p,u,v,h):
    """a roof runs square to its walls; what is nearly flat is flat"""
    g=math.hypot(p[0],p[1])
    if g<.075 or len(u)<6:return np.array([0,0,float(np.median(h))])
    a=math.atan2(p[1],p[0]);k=round(a/(math.pi/2))*math.pi/2
    if abs(a-k)<.26:d=np.array([math.cos(k),math.sin(k)]);t=u*d[0]+v*d[1];q,_=fit(t,np.zeros_like(t),h);return np.array([d[0]*q[0],d[1]*q[0],q[2]])
    return p
def neigh(L,m,r=2):
    """pairs of labels lying within r cells of one another, with how often"""
    K=L.max()+1;C=np.zeros((K,K),int)
    for d in range(1,r+1):
        for a,b in((L[d:],L[:-d]),(L[:,d:],L[:,:-d])):
            q=(a>=0)&(b>=0)&(a!=b);np.add.at(C,(a[q],b[q]),1)
    return C+C.T
def segment(h,m,s,known):
    H=np.where(known,h,np.nan);H=np.where(np.isnan(H),np.nanmedian(H[m]),H);P,res,u,v=planes(H,m&known,s);pr=P[...,0]*u+P[...,1]*v+P[...,2];n=h.size;id=np.arange(n).reshape(h.shape);I=[];J=[];mk=m&known
    for d in(0,1):
        a=[slice(None)]*2;b=[slice(None)]*2;a[d]=slice(0,-1);b[d]=slice(1,None);a=tuple(a);b=tuple(b);du=s if d==0 else 0;dv=s-du
        step=np.abs(pr[a]+P[a][...,0]*du+P[a][...,1]*dv-pr[b]);dg=np.hypot(P[a][...,0]-P[b][...,0],P[a][...,1]-P[b][...,1]);ok=mk[a]&mk[b]&(step<.22)&(dg<.13)&(res[a]<.3)&(res[b]<.3);I.append(id[a][ok]);J.append(id[b][ok])
    I=np.concatenate(I);J=np.concatenate(J);_,lab=connected_components(coo_matrix((np.ones(len(I)),(I,J)),shape=(n,n)),directed=False);lab=lab.reshape(h.shape);lab[~mk]=-1
    c=np.bincount(lab[mk]);big=[k for k in np.argsort(-c) if c[k]*s*s>=(3.5 if s<.9 else 10)][:60];F=[];L=np.full(h.shape,-1)
    for k in big:
        q=lab==k;p,e=fit(u[q],v[q],H[q]);L[q]=len(F);F.append(tidy(p,u[q],v[q],H[q]))
    if not F:return np.where(m,0,-1),[np.array([0,0,float(np.median(H[m]))])],H,u,v
    # let every piece claim the unlabelled cells next to it before asking who is whose neighbour
    i=nd.distance_transform_edt(L<0,return_distances=False,return_indices=True);N=np.where(m,L[tuple(i)],-1)
    while len(F)>1:
        C=neigh(N,m);best=None
        for a in range(len(F)):
            for b in range(a+1,len(F)):
                if C[a,b]<3 or math.hypot(F[a][0]-F[b][0],F[a][1]-F[b][1])>.2:continue
                q=(L==a)|(L==b);p,_=fit(u[q],v[q],H[q]);p=tidy(p,u[q],v[q],H[q]);r=np.abs(p[0]*u+p[1]*v+p[2]-H);e=max(np.sqrt(np.mean(np.minimum(r[L==a],.8)**2)),np.sqrt(np.mean(np.minimum(r[L==b],.8)**2)))
                if e<.25 and(best is None or e<best[0]):best=(e,a,b,p)
        if not best:break
        _,a,b,p=best;F[a]=p;L[L==b]=a;N[N==b]=a;L[L>b]-=1;N[N>b]-=1;F.pop(b)
    K=len(F);D=np.zeros((K,)+h.shape,'f4')
    for k,p in enumerate(F):
        q=L==k;far=nd.distance_transform_edt(~q)*s if q.any() else 9;D[k]=np.where(known,np.minimum(np.abs(p[0]*u+p[1]*v+p[2]-H),1.5),0)+np.clip(far-3,0,4)*.6
    L=np.where(known,D.argmin(0),N);L=np.where(m,L,0)
    for it in range(14):
        C=np.stack([D[k]-.6*nd.uniform_filter(((L==k)&m).astype('f4'),5) for k in range(K)]);L2=C.argmin(0)
        if (L2==L)[m].all():break
        L=L2
    for _ in range(4):
        bad=np.zeros_like(m)
        for k in range(K):
            q,nq=nd.label((L==k)&m);z=np.bincount(q.ravel());z[0]=99999;bad|=(z*s*s<(5 if s<.9 else 16))[q]&(q>0)
        if not bad.any() or bad[m].all():break
        i=nd.distance_transform_edt(bad|~m,return_distances=False,return_indices=True);L=np.where(bad,L[tuple(i)],L)
    L=np.where(m,L,-1);out=[]
    for k in range(K):
        q=(L==k)&known
        if q.sum()<6:out.append(F[k]);continue
        p,e=fit(u[q],v[q],H[q]);out.append(tidy(p,u[q],v[q],H[q]))
    return L,out,H,u,v
def towers(h,m,s,base):
    """things that stand up out of the roof with straight sides: the area above a rising line stays the same for some metres"""
    H=np.where(m,h,base);left=m.copy();out=[];tot=m.sum()*s*s;hi=np.percentile(h[m],50)
    for _ in range(14):
        if not left.any():break
        k=np.argmax(np.where(left,H,-1e9));pk=np.unravel_index(k,H.shape);pt=H[pk]
        if pt<hi+3.5 and pt<base+9:break
        T=np.arange(pt-.25,max(base+2,pt-60),-.5);A=[];Ms=[]
        for t in T:
            q,_=nd.label(H>t);c=q==q[pk];a=c.sum()*s*s
            if a>max(170,0) :break
            A.append(a);Ms.append(c)
        A=np.array(A);best=None
        for i in range(len(A)):
            if A[i]<5:continue
            j=i
            while j+1<len(A) and A[j+1]<A[i]*1.32+1:j+=1
            if (j-i)*.5>=3.2 and(best is None or(j-i)>best[1]-best[0]+3):best=(i,j)
        if best is None:
            q=Ms[min(len(Ms)-1,3)] if Ms else None;yy,xx=np.ogrid[:H.shape[0],:H.shape[1]];left&=~((yy-pk[0])**2+(xx-pk[1])**2<(4/s)**2)
            if q is not None:left&=~q
            continue
        i,j=best;q=Ms[(i+j)//2];w=np.argwhere(q);lo=np.percentile(w,2,0);hi2=np.percentile(w,98,0);bx=(hi2-lo+1)*s;full=q.sum()*s*s/(bx[0]*bx[1])
        if max(bx)/min(bx)>2.1 or full<.55:left&=~q;continue
        yt=float(T[i]);yb=float(T[j]);r=np.sqrt(A[:i+1]);ap=pt;kind='flat';wd=math.sqrt(A[i]);rise=pt-yt
        inset=1.
        if rise>2.4 and i>=5:
            t=T[:i+1];g=(r>1.0)&(t>yt+.6)
            if g.sum()>=3:
                c=np.polyfit(t[g],r[g],1)
                if c[0]<-.05:ap=min(-c[1]/c[0],pt+3.5);kind='spire';inset=min(1.,max(.45,(c[0]*yt+c[1])/wd))
            else:ap=pt+1;kind='spire';inset=.5
        out.append(dict(c=[(lo[0]+hi2[0]+1)/2*s,(lo[1]+hi2[1]+1)/2*s],w=[float(bx[0]),float(bx[1])],y0=yb,y1=yt,y2=float(max(ap,pt)),k=kind,i=round(float(inset),2),f=round(float(full),2),m=q,oct=bool(full<.86)));left&=~nd.binary_dilation(q,iterations=2)
    return out
def stacks(h,m,s):
    """chimneys: small, and well above the roof they stand on"""
    if s>.9:return [],np.zeros_like(m)
    H=np.where(m,h,h[m].min());n=int(round(3.2/s))|1;d=H-nd.grey_opening(H,size=(n,n));q,k=nd.label((d>.8)&m);out=[];kill=np.zeros_like(m)
    for z,sl in enumerate(nd.find_objects(q),1):
        c=q[sl]==z;a=c.sum()*s*s;kill[sl]|=c
        if a<.9 or a>9:continue
        w=np.argwhere(c);bx=(w.max(0)-w.min(0)+1)*s;t=d[sl][c].max()
        if t<1.1 or max(bx)/min(bx)>5 or min(bx)>2.6:continue
        o=[(sl[0].start+(w[:,0].min()+w[:,0].max()+1)/2)*s,(sl[1].start+(w[:,1].min()+w[:,1].max()+1)/2)*s];out.append([o[0],o[1],max(.75,bx[0]-.35),max(.75,bx[1]-.35),float(H[sl][c].max()),float((H-d)[sl][c].min())])
    return out,nd.binary_dilation(kill,iterations=1)&m
def lines(L,F,s,x0,y0):
    """where two planes meet: along their crease if there is one, else along the step between them"""
    K=len(F);O=[]
    E={}
    for d in(0,1):
        a=L[:-1] if d==0 else L[:,:-1];b=L[1:] if d==0 else L[:,1:];q=np.argwhere((a!=b)&(a>=0)&(b>=0))
        for i,j in q:
            p=(x0+(i+1)*s,y0+(j+.5)*s) if d==0 else(x0+(i+.5)*s,y0+(j+1)*s);k=tuple(sorted((a[i,j],b[i,j])));E.setdefault(k,([],[]))[d].append(p)
    for (a,b),(eu,ev) in E.items():
        P=np.array(eu+ev)
        if len(P)*s<1.2:continue
        d=F[a]-F[b];g=math.hypot(d[0],d[1]);D=np.abs(P@d[:2]+d[2])
        if g>.1 and np.median(D/g)<1.0:
            n=d[:2]/g;c=-d[2]/g;t=np.array([-n[1],n[0]]);q=P@t;lo,hi=q.min(),q.max();e=max(3,.35*(hi-lo));O.append(LineString([n*c+t*(lo-e),n*c+t*(hi+e)]));far=D/g>1.6
            if far.sum()*s<2:continue
            eu=[p for p,f in zip(eu+ev,far) if f and p in eu];ev=[p for p,f in zip(eu+ev,far) if f and p in ev] if False else[tuple(p) for p,f in zip(P[len(P)-len(ev):],far[len(P)-len(ev):]) if f]
        n0=len(O)
        for ax,e in((0,eu),(1,ev)):
            if not e:continue
            e=np.array(e);x=e[:,ax];o=np.argsort(x);x=x[o];y=e[o,1-ax];k=0
            while k<len(x):
                j=k
                while j+1<len(x) and x[j+1]-x[j]<=s*1.01 and x[j+1]-x[k]<=s*2.1:j+=1
                if (j-k+1)*s>=1.4:
                    c=np.average(x[k:j+1]);lo,hi=y[k:j+1].min(),y[k:j+1].max();q=max(3,.35*(hi-lo));l=[(c,lo-q),(c,hi+q)];O.append(LineString(l if ax==0 else[(b,a) for a,b in l]))
                k=j+1
        P=np.array(eu+ev) if (eu or ev) else np.zeros((0,2))
        if len(P)>6:
            c=P.mean(0);w,V=np.linalg.eigh(np.cov((P-c).T));t=V[:,1];an=abs(math.atan2(t[1],t[0]))%(math.pi/2);an=min(an,math.pi/2-an)
            if math.sqrt(max(w[0],0))<.45 and an>.14:
                q=(P-c)@t;del O[n0:];O.append(LineString([c+t*(q.min()-3),c+t*(q.max()+3)]))
    R=[];ax=([],[])
    for l in O:
        (a,b),(c,d)=l.coords
        if abs(a-c)<.12 and abs(b-d)>1:ax[0].append([(a+c)/2,min(b,d),max(b,d)])
        elif abs(b-d)<.12 and abs(a-c)>1:ax[1].append([(b+d)/2,min(a,c),max(a,c)])
        else:R.append(l)
    for k in(0,1):
        q=sorted(ax[k]);out=[]
        for c,lo,hi in q:
            f=next((x for x in out[::-1] if abs(x[0]-c)<.62 and lo<x[2]+1 and hi>x[1]-1),None)
            if f:w=(hi-lo)/(hi-lo+f[2]-f[1]);f[0]=f[0]*(1-w)+c*w;f[1]=min(f[1],lo);f[2]=max(f[2],hi)
            else:out.append([c,lo,hi])
        R+=[LineString([(c,lo),(c,hi)] if k==0 else[(lo,c),(hi,c)]) for c,lo,hi in out]
    return R
def cells(P,O,L,F,D,s,x0,y0,extra):
    """cut the plan along those lines and give every piece the plane that suits it"""
    B=[P.exterior,*P.interiors]+[l.intersection(P) for l in O]+extra;G=shapely.union_all([g for g in B if not g.is_empty],grid_size=.01);C=[c for c in polygonize(G) if P.buffer(.02).contains(c.representative_point())]
    T=shapely.STRtree(C);X,Y=np.meshgrid(np.arange(L.shape[0]),np.arange(L.shape[1]),indexing='ij');q=L>=0;X,Y=X[q],Y[q];pt=shapely.points(x0+(X+.5)*s,y0+(Y+.5)*s);a,b=T.query(pt,predicate='within');K=len(F);cost=np.zeros((len(C),K));np.add.at(cost,b,D[:,X[a],Y[a]].T);cnt=np.bincount(b,minlength=len(C))
    # neighbours along shared edges
    key=lambda p:(round(p[0]*100),round(p[1]*100));side={}
    for i,c in enumerate(C):
        r=np.array(shapely.geometry.polygon.orient(c).exterior.coords)
        for h in[r]+[np.array(k.coords) for k in shapely.geometry.polygon.orient(c).interiors]:
            for p,z in zip(h[:-1],h[1:]):side[key(p),key(z)]=i
    A=[[] for _ in C]
    for (p,z),i in side.items():
        j=side.get((z,p))
        if j is not None and j!=i:A[i].append((j,math.hypot(p[0]-z[0],p[1]-z[1])/100))
    lab=cost.argmin(1);ii=nd.distance_transform_edt(L<0,return_distances=False,return_indices=True)
    for i in np.where(cnt==0)[0]:
        r=C[i].representative_point();u=min(max(int((r.x-x0)/s),0),L.shape[0]-1);v=min(max(int((r.y-y0)/s),0),L.shape[1]-1);lab[i]=L[ii[0][u,v],ii[1][u,v]]
    ar=np.array([c.area for c in C]);cost*=(ar/np.maximum(cnt,1))[:,None]
    for _ in range(12):
        ch=0
        for i in np.argsort(ar):
            e=cost[i].copy()
            for j,l in A[i]:e[lab[j]]-=.8*l
            k=int(e.argmin()) if cnt[i] or A[i] else lab[i]
            if cnt[i]==0 and A[i]:
                w={}
                for j,l in A[i]:w[lab[j]]=w.get(lab[j],0)+l
                k=max(w,key=w.get)
            if k!=lab[i]:lab[i]=k;ch=1
        if not ch:break
    return C,lab,side,A,ar
def turned(b,z):
    """if the slates run askew to the walls, take the roof's own direction for the frame"""
    h=z['h'].astype(float);s=float(z['s']);H=np.where(np.isnan(h),np.nanmedian(h),h);H=nd.gaussian_filter(H,.8);gx,gy=np.gradient(H,s);g=np.hypot(gx,gy);lap=np.abs(nd.gaussian_filter(gx,1)-gx)+np.abs(nd.gaussian_filter(gy,1)-gy);q=(g>.25)&(g<1.9)&(lap<.12)&(nd.minimum_filter(H,3)>b['y0']+2)
    if q.sum()*s*s<40:return z
    w=np.exp(4j*np.arctan2(gy[q],gx[q])).mean();t=np.angle(w)/4
    if abs(w)<.45 or abs(t)<.022:return z
    a=float(z['a'])+t;M=rot(a);o=z['o'];Q=[(r-o)@M for r in b['R']];x0,y0=Q[0].min(0)-1;x1,y1=Q[0].max(0)+1;U,V=np.meshgrid(np.arange(x0+s/2,x1,s),np.arange(y0+s/2,y1,s),indexing='ij');w=np.c_[U.ravel(),V.ravel()]@M.T@rot(float(z['a']));i=np.stack([(w[:,0]-float(z['x0']))/s-.5,(w[:,1]-float(z['y0']))/s-.5])
    return dict(h=nd.map_coordinates(np.where(np.isnan(h),np.nanmedian(h),h),i,order=0,mode='nearest').reshape(U.shape),a=a,o=o,x0=x0,y0=y0,s=s)
def solve(b,z):
    """one building: planes, plan, towers, chimneys, all in its own square frame"""
    z=turned(b,z);h=z['h'].astype(float);a=float(z['a']);o=z['o'];x0=float(z['x0']);y0=float(z['y0']);s=float(z['s']);M=rot(a);Q=[(r-o)@M for r in b['R']];P=Polygon(Q[0],Q[1:])
    if not P.is_valid:P=P.buffer(0)
    if P.geom_type!='Polygon':P=max(P.geoms,key=lambda g:g.area)
    base=b['y0'];X,Y=np.meshgrid(x0+(np.arange(h.shape[0])+.5)*s,y0+(np.arange(h.shape[1])+.5)*s,indexing='ij');m=shapely.contains_xy(P.buffer(.05),X,Y);core=shapely.contains_xy(P.buffer(-.4 if s<.9 else -.6),X,Y)&~np.isnan(h)
    if core.sum()<12:return None
    h=np.where(np.isnan(h),np.nanmedian(h[core]),h);h=np.maximum(h,base+2.2)
    if np.percentile(h[core],70)<base+2.4:return None
    W=towers(h,core|(nd.binary_erosion(m)&core),s,base);ch,kill=stacks(h,core,s);tm=np.zeros_like(m)
    for t in W:tm|=nd.binary_dilation(t['m'],iterations=1)
    known=core&~tm&~kill
    if known.sum()*s*s<.12*P.area or known.sum()<12:known=core.copy();W=[] if known.sum()*s*s<14 else W
    L,F,H,u,v=segment(h,m,s,known);F=[np.array([p[0],p[1],p[2]-p[0]*(x0+s/2)-p[1]*(y0+s/2)]) for p in F]
    D=np.stack([np.where(known,np.minimum(np.abs(p[0]*X+p[1]*Y+p[2]-H),1.5),0) for p in F]).astype('f4')
    # towers cut their own square out of the plan
    ex=[];TW=[]
    for t in W:
        c=[x0+t['c'][0],y0+t['c'][1]];w=[max(1.4,t['w'][0]-.2),max(1.4,t['w'][1]-.2)]
        if t['oct'] or abs(w[0]-w[1])<.7:w=[(w[0]+w[1])/2]*2
        # sit flush with a wall it all but touches
        r=[c[0]-w[0]/2,c[1]-w[1]/2,c[0]+w[0]/2,c[1]+w[1]/2];nd_=[[],[]]
        for q in Q:
            for i in range(len(q)):
                e=q[(i+1)%len(q)]-q[i];l=math.hypot(*e)
                if l<.8:continue
                for ax in(0,1):
                    if abs(e[ax])<.06*l and min(q[i][1-ax],q[(i+1)%len(q)][1-ax])<r[3-ax]-.5 and max(q[i][1-ax],q[(i+1)%len(q)][1-ax])>r[1-ax]+.5:nd_[ax].append((q[i][ax]+q[(i+1)%len(q)][ax])/2)
        for ax in(0,1):
            for k in(ax,ax+2):
                f=[x for x in nd_[ax] if abs(x-r[k])<.85]
                if f:r[k]=min(f,key=lambda x:abs(x-r[k]))
        TW.append(dict(r=[round(float(x),2) for x in r],y0=round(t['y0'],2),y1=round(t['y1'],2),y2=round(t['y2'],2),k=t['k'],i=t['i'],o=int(t['oct'])))
    C,lab,side,A,ar=cells(P,lines(L,F,s,x0,y0),L,F,D,s,x0,y0,ex)
    return dict(P=P,Q=Q,C=C,lab=lab,side=side,F=F,L=L,T=TW,ch=[[x0+c[0],y0+c[1],*c[2:]] for c in ch],M=M,o=o,x0=x0,y0=y0,s=s,h=h,m=m,X=X,Y=Y,core=core)
def region(r):
    """walk round each patch of one plane and keep only the corners that matter"""
    lab,side,F=r['lab'],r['side'],r['F'];E={k:lab[i] for k,i in side.items()};B={}
    # split a label into its separate patches first
    par=list(range(len(lab)))
    def f(i):
        while par[i]!=i:par[i]=par[par[i]];i=par[i]
        return i
    for (p,z),i in side.items():
        j=side.get((z,p))
        if j is not None and lab[i]==lab[j]:par[f(i)]=f(j)
    comp=[f(i) for i in range(len(lab))];deg={};keep={}
    for (p,z),i in side.items():
        j=side.get((z,p))
        if j is None or comp[j]!=comp[i]:keep[p,z]=(comp[i],None if j is None else comp[j])
    for (p,z),(i,j) in keep.items():
        for q in(p,z):deg.setdefault(q,set()).add(z if q==p else p)
    rim={q for (p,z),(i,j) in keep.items() if j is None for q in(p,z)}
    def corner(q):
        n=deg[q]
        if len(n)!=2:return True
        a,b=n;ux,uy=a[0]-q[0],a[1]-q[1];vx,vy=b[0]-q[0],b[1]-q[1];return abs(ux*vy-uy*vx)>(.004 if q in rim else .03)*math.hypot(ux,uy)*math.hypot(vx,vy) or ux*vx+uy*vy>0
    out={}
    for (p,z),(i,j) in keep.items():out.setdefault(i,{}).setdefault(p,[]).append(z)
    res=[]
    for i,g in out.items():
        rings=[]
        while g:
            p0=next(iter(g));p=p0;ring=[];last=None
            while True:
                n=g.get(p)
                if not n:break
                if len(n)>1 and last is not None:       # at a pinch take the sharpest left turn so rings do not cross
                    ang=lambda q:(math.atan2(q[1]-p[1],q[0]-p[0])-math.atan2(last[1]-p[1],last[0]-p[0]))%(2*math.pi);n.sort(key=ang,reverse=False);q=n.pop(0)
                else:q=n.pop()
                if not n:del g[p]
                ring.append(p);last=p;p=q
                if p==p0:break
            k=[q for q in ring if corner(q)]
            if len(k)>=3:rings.append(k)
        if rings:
            ar=lambda c:sum(c[a][0]*c[(a+1)%len(c)][1]-c[(a+1)%len(c)][0]*c[a][1] for a in range(len(c)))/2;rings.sort(key=lambda c:-abs(ar(c)));res.append((i,int(lab[i]),rings))
    return res,keep,comp
def pack(b,r):
    """what the game needs, in metres on the city's own grid"""
    res,keep,comp=region(r);Q=r['Q'];V={};P=[]
    def vid(p):
        if p not in V:V[p]=len(P);P.append((p[0]/100,p[1]/100))
        return V[p]
    M,o=r['M'],r['o'];E={};fa=[]
    for k,(c,l,rs) in enumerate(res):
        for g in rs:
            for i in range(len(g)):E[g[i],g[(i+1)%len(g)]]=k
        F=r['F'][l];g=M@F[:2];fa.append([[round(float(g[0]),5),round(float(g[1]),5),round(float(F[2]-g@o),3)],*[[vid(p) for p in q] for q in rs]])
    st=[];rim=[];eg=[(ri,i,q[i],q[(i+1)%len(q)]) for ri,q in enumerate(Q) for i in range(len(q))];A=np.array([e[2] for e in eg]);B=np.array([e[3] for e in eg]);D=B-A;LL=np.maximum((D*D).sum(1),1e-6)
    for (p,z),k in E.items():
        j=E.get((z,p))
        if j is None:
            m=np.array([(p[0]+z[0])/200,(p[1]+z[1])/200]);t=np.clip(((m-A)*D).sum(1)/LL,0,1);d=np.hypot(*(A+D*t[:,None]-m).T);e=int(d.argmin())
            if d[e]<.2:rim.append([eg[e][0],eg[e][1],V[p],V[z],k])
        elif j<k:st.append([V[p],V[z],k,j])
    W=np.array(P)@M.T+o;C=lambda x,y:(np.array([x,y])@M.T+o);an=float(np.arctan2(M[1,0],M[0,0]));T=[]
    for t in r['T']:x0,y0,x1,y1=t['r'];c=C((x0+x1)/2,(y0+y1)/2);T.append([float(c[0]),float(c[1]),round(an,4),round(x1-x0,2),round(y1-y0,2),t['y0'],t['y1'],t['y2'],1 if t['k']=='spire' else 0,t['i'],t['o']])
    ch=[]
    for c in r['ch']:
        q=C(c[0],c[1]);ch.append([float(q[0]),float(q[1]),round(an,4),round(float(c[2]),2),round(float(c[3]),2),round(float(c[4]),2),round(float(c[5]),2)])
    return dict(p=W,f=fa,s=st,o=rim,t=T,c=ch)
def write(out,part):
    """work every building out once, then hand it to each district that shows it"""
    L=pickle.load(open(CA+'/list.pkl','rb'));n=0
    for i,b in enumerate(L):
        if i%part[1]!=part[0]:continue
        f=f'{CA}/{i}.pkl';t=time.time()
        try:r=solve(b,np.load(f'{CA}/{i}.npz'));q=pack(b,r) if r else None
        except Exception as e:
            print('  ',i,b['n'],repr(e)[:120],flush=True);q=None
        pickle.dump(q,open(f,'wb'));n+=1
        if time.time()-t>6:print(i,b['n'],round(time.time()-t,1),'s',len(q['f']) if q else 0,flush=True)
    print('done',n,flush=True)
def deal(out):
    L=pickle.load(open(CA+'/list.pkl','rb'));T={};no=0
    for i,b in enumerate(L):
        q=pickle.load(open(f'{CA}/{i}.pkl','rb'))
        if not q:no+=1;continue
        for k,bi,ox,oz in b['at']:
            far=np.array([ox,oz]);w=q['p']-far;g=lambda c:[round(c[0]-ox,2),round(c[1]-oz,2),*c[2:]]
            T.setdefault(k,{})[bi]=dict(p=[int(round(v*100)) for v in w.ravel()],f=[[[f[0][0],f[0][1],round(f[0][2]+f[0][0]*ox+f[0][1]*oz,2)],*f[1:]] for f in q['f']],s=q['s'],o=q['o'],t=[g(c) for c in q['t']],c=[g(c) for c in q['c']])
    z=0
    for k in tiles():
        f=f'{TD}/{k}.land.gz'
        if not os.path.exists(f):continue
        d=gzip.compress(json.dumps(T.get(k,{}),separators=(',',':')).encode(),9);z+=len(d);open(f'{out}/{k}.land.gz','wb').write(d)
    print(len(L)-no,'shapes',no,'without',len(T),'districts',z//1024,'kb')
def draw(out,names,cols=2,size=520):
    from PIL import Image,ImageDraw
    L=pickle.load(open(CA+'/list.pkl','rb'));I=[]
    for n in names:
        for i,b in enumerate(L):
            if (n.isdigit() and int(n)==i) or(not n.isdigit() and n.lower() in b['n'].lower()):
                if os.path.exists(f'{CA}/{i}.npz'):I.append(i)
    T=[]
    for i in I:
        b=L[i];t0=time.time();r=solve(b,np.load(f'{CA}/{i}.npz'))
        if not r:print(i,b['n'],'nothing');continue
        h,X,Y,s,m=r['h'],r['X'],r['Y'],r['s'],r['m'];g=np.full(h.shape,b['y0']);tr=shapely.STRtree(r['C']);pt=shapely.points(X[m],Y[m]);a,c=tr.query(pt,predicate='within');w=np.argwhere(m)[a];F=np.array(r['F'])[r['lab'][c]];g[w[:,0],w[:,1]]=F[:,0]*X[m][a]+F[:,1]*Y[m][a]+F[:,2]
        for t in r['T']:
            q=(X>t['r'][0])&(X<t['r'][2])&(Y>t['r'][1])&(Y<t['r'][3]);cx,cy=(t['r'][0]+t['r'][2])/2,(t['r'][1]+t['r'][3])/2;R=max(t['r'][2]-t['r'][0],t['r'][3]-t['r'][1])/2*t['i'];d=np.maximum(abs(X-cx),abs(Y-cy));g[q]=np.maximum(t['y1'],t['y1']+(t['y2']-t['y1'])*(1-d/R)*(t['k']=='spire'))[q]
        for c in r['ch']:
            q=(abs(X-c[0])<c[2]/2)&(abs(Y-c[1])<c[3]/2);g[q]=c[4]
        h=np.where(m,h,b['y0'])
        def shade(z):
            gx,gy=np.gradient(z,s);n=1/np.sqrt(gx*gx+gy*gy+1);l=np.clip((gx*.55+gy*.35+.76)*n,0,1);v=.35+.65*np.clip((z-b['y0'])/max(4,(h.max()-b['y0'])),0,1)**.6;return (l*v*255).astype('u1')
        res,_,_=region(r);k=size/max(h.shape);im=[]
        for z in(h,g):
            q=Image.fromarray(shade(z).T).resize((int(h.shape[0]*k),int(h.shape[1]*k)),0).convert('RGB');im.append(q)
        dr=ImageDraw.Draw(im[1])
        for _,l,rs in res:
            for c in rs:dr.line([((p[0]/100-r['x0'])/s*k,(p[1]/100-r['y0'])/s*k) for p in c+[c[0]]],fill=(255,80,20),width=1)
        e=np.abs(np.where(r['core'],h-g,0))[r['core']];W=Image.new('RGB',(im[0].width*2+8,im[0].height+16),'black');W.paste(im[0],(0,16));W.paste(im[1],(im[0].width+8,16));ImageDraw.Draw(W).text((2,2),f"{i} {b['n'].encode('ascii','ignore').decode()} faces {len(res)} tw {[(t['k'],round(t['y1']-b['y0']),round(t['y2']-b['y0']),t['i'],t['o']) for t in r['T']]} ch {len(r['ch'])} err {np.median(e):.2f}/{np.percentile(e,90):.2f} {time.time()-t0:.1f}s",fill='white');T.append(W);print(i,b['n'],b['t'],len(res),'faces',len(r['T']),'towers',len(r['ch']),'stacks','err',round(float(np.median(e)),2),round(float(np.percentile(e,90)),2),round(time.time()-t0,1),'s',flush=True)
    R=[T[i:i+cols] for i in range(0,len(T),cols)];W=Image.new('RGB',(max(sum(q.width+6 for q in r) for r in R),sum(max(q.height for q in r)+6 for r in R)));y=0
    for r in R:
        x=0
        for q in r:W.paste(q,(x,y));x+=q.width+6
        y+=max(q.height for q in r)+6
    W.save(out,quality=88);print(W.size)
if __name__=='__main__':
    c=sys.argv[5];part=(lambda a:(int(a[0]),int(a[1])))(sys.argv[6].split('/')) if len(sys.argv)>6 and '/' in sys.argv[6] and c in('fetch','solve') else (0,1)
    if c=='list':listing()
    elif c=='fetch':fetch(part)
    elif c=='solve':write(None,part)
    elif c=='deal':deal(sys.argv[6])
    elif c=='draw':draw(sys.argv[6],sys.argv[7:])
