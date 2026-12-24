# Railway bridges. The survey of the ground leaves bridges out, so a railway used to run down into every street it crosses and up again.
# This finds every mapped rail bridge, reads from the open laser survey how high the tracks run and how low the street, sets the ground
# right on both levels, and stores the bridge for js/railway.js to build.
#   python -I tools/railbridges.py <pylib> <edinburgh.osm.pbf> <game folder> [district ...]
# Changes data/t/<district>.json.gz: "hg" (heights under the bridges; the old ones are kept in "rbh", so it can be run again) and "rb".
# One bridge: [kind 0 rails|1 path, style, height at each end, length of solid approach at each end, how far the deck reaches left and right
# of the line, direction of each end wall (x,z,x,z), clear height, [x,z,...] the line].
import sys,json,math,os,gzip,time
sys.path.insert(0,sys.argv[1]);sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from shapely.geometry import Polygon,LineString,Point
from shapely import STRtree
la0,lo0,kx,kz=55.9385,-3.2335,62370,110574;V=1
D=lambda a,b:math.hypot(a[0]-b[0],a[1]-b[1])
def read(pbf):
    import osmium
    A=[]
    class R(osmium.SimpleHandler):
        def way(s,w):
            t=w.tags;r=t.get('railway')
            if r not in('rail','disused','abandoned','preserved') or t.get('bridge') in(None,'no'):return
            try:p=[((n.lon-lo0)*kx,-(n.lat-la0)*kz) for n in w.nodes]
            except Exception:return
            if len(p)>1:A.append((w.id,0 if r in('rail','preserved') else 1,p))
    R().apply_file(pbf,locations=True);return A
def laser():
    a=sys.argv;sys.argv=[a[0],a[1],a[1],'x','x']
    try:
        from build_land import look
    finally:sys.argv=a
    return look
def along(p,s):
    for a,b in zip(p,p[1:]):
        l=D(a,b)
        if s<=l or b is p[-1]:
            t=s/l if l else 0;return(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),((b[0]-a[0])/l,(b[1]-a[1])/l) if l else (1,0)
        s-=l
def work(job):
    k,path,ways=job;look=laser();f=path+'/data/t/'+k+'.json.gz';J=json.load(gzip.open(f));X0,X1,Z0,Z1=J['b'];S=J['hs'];W=J['hw'];N=J['hh'];h=[]
    for j in range(N):
        a=0
        for i in range(W):a+=J['hg'][j*W+i];h.append(a)
    for i,v in J.pop('rbh',[]):h[i]=v
    J.pop('rb',None);old=h[:];ox,oz=J['o']
    def las(P):v=look(np.array([p[0]+ox for p in P],float),np.array([p[1]+oz for p in P],float),'dtm');return[float(a) for a in v]
    def mid(P,f):v=sorted(a for a in las(P) if a==a);return None if not v else v[0] if f=='low' else v[len(v)//2]
    def H(x,z,g=old):
        x=(x-X0)/S;z=(z-Z0)/S;i=max(0,min(W-2,int(x)));j=max(0,min(N-2,int(z)));u=min(1,max(0,x-i));v=min(1,max(0,z-j));q=j*W+i
        return(g[q]+(g[q+1]-g[q])*u+(g[q+W]-g[q])*v if u+v<=1 else g[q+W+1]+(g[q+W]-g[q+W+1])*(1-u)+(g[q+1]-g[q+W+1])*(1-v))/50
    ways=[(i,c,p) for i,c,p in ways if all(X0+4<x<X1-4 and Z0+4<z<Z1-4 for x,z in p)]
    bp=[]
    for b in J['B']:
        c=b['r'][0]['c'];q=Polygon(list(zip(c[::2],c[1::2]))) if len(c)>5 else None
        if q is not None:bp.append((q if q.is_valid else q.buffer(0),b['y0']))
    bt=STRtree([q for q,_ in bp]) if bp else None
    # tracks side by side share a bridge
    G=[]
    for w in sorted(ways,key=lambda w:-sum(D(a,b) for a,b in zip(w[2],w[2][1:]))):
        p=w[2];L=sum(D(a,b) for a,b in zip(p,p[1:]));m,u=along(p,L/2)
        for g in G:
            c=u[0]*g['u'][0]+u[1]*g['u'][1];dx,dz=m[0]-g['m'][0],m[1]-g['m'][1];s=dx*g['u'][0]+dz*g['u'][1];o=-dx*g['u'][1]+dz*g['u'][0]
            if abs(c)>.965 and abs(s)<max(6,g['L']*.4) and min(abs(o-q) for q in g['o'])<7.6 and g['k']==w[1]:g['o'].append(o);g['w'].append(p if c>0 else p[::-1]);break
        else:G.append(dict(u=u,m=m,L=L,o=[0],w=[p],k=w[1]))
    roads=[(r,LineString(list(zip(r['l'][::2],r['l'][1::2])))) for r in J['roads'] if len(r['l'])>3];RB=[];ch={}
    for g in G:
        # the line nearest the middle carries the deck
        lo,hi=min(g['o']),max(g['o']);i=min(range(len(g['o'])),key=lambda i:abs(g['o'][i]-(lo+hi)/2));c=g['w'][i];oc=g['o'][i];L=sum(D(a,b) for a,b in zip(c,c[1:]))
        A,ua=c[0],along(c,0)[1];B,ub=c[-1],along(c,L)[1];y=[]
        for q,ux,uz in((A,-ua[0],-ua[1]),(B,ub[0],ub[1])):
            v=mid([(q[0]+ux*t,q[1]+uz*t) for t in(1,2,4,6,8)],'mid');y.append(v if v is not None else sorted(H(q[0]+ux*t,q[1]+uz*t) for t in(2,5,8,11,14,18))[-2])
        ln=LineString(c);X=[]
        for r,l in roads:
            if r.get('in'):continue
            x=ln.intersection(l)
            for q in ([x] if x.geom_type=='Point' else list(getattr(x,'geoms',[]))):
                if q.geom_type!='Point':continue
                s=l.project(q);a,b=l.interpolate(max(0,s-4)),l.interpolate(min(l.length,s+4));d=math.hypot(b.x-a.x,b.y-a.y)
                if d>1:X.append((r,l,s,(q.x,q.y),((b.x-a.x)/d,(b.y-a.y)/d)))
        big={'primary':5,'secondary':4,'tertiary':3,'unclassified':2,'residential':2,'service':1};X.sort(key=lambda x:-big.get(x[0]['c'],1))
        # end walls follow the street
        n=(-ua[1],ua[0]);fs=[]
        for e in(0,-1):
            u=ua if e==0 else ub;n=(-u[1],u[0]);fd=None
            if len(g['w'])>1 and hi-lo>2.5:
                a,b=g['w'][g['o'].index(lo)][e],g['w'][g['o'].index(hi)][e];d=D(a,b);fd=((b[0]-a[0])/d,(b[1]-a[1])/d)
            if X and (fd is None or abs(fd[0]*n[0]+fd[1]*n[1])<.6):fd=X[0][4]
            if fd is not None:
                k2=fd[0]*n[0]+fd[1]*n[1]
                if k2<0:fd=(-fd[0],-fd[1]);k2=-k2
                if k2<.55:fd=None
            fs.append(fd or n)
        oL,oR=hi-oc+2.35,oc-lo+2.35;half=(oL+oR)/2
        tgt=[]
        if not X:                                   # nothing mapped underneath: whatever is there runs square to the tracks
            m,_=along(c,L/2);q=(fs[0][0]+fs[1][0],fs[0][1]+fs[1][1]);d=math.hypot(*q);X=[(dict(w=0),None,0,m,(q[0]/d,q[1]/d))]
        for r,l,s,q,d in X:
            s0=half/max(.4,abs(d[0]*n[0]+d[1]*n[1]));e=[]
            for w in(-1,1):
                P=[]
                for t in(5,8,11,14):
                    if l is None:P.append((q[0]+d[0]*w*(s0+t),q[1]+d[1]*w*(s0+t)))
                    else:a=l.interpolate(min(l.length,max(0,s+w*(s0+t))));P.append((a.x,a.y))
                v=mid(P,'low');e.append(v if v is not None else H(*P[2]))
            tgt.append((q,d,s0+9,e[0],e[1],r['w']))
        def T(x,z):
            q,d,s0,a,b,w=min(tgt,key=lambda t:abs(-(x-t[0][0])*t[1][1]+(z-t[0][1])*t[1][0]));t=(x-q[0])*d[0]+(z-q[1])*d[1];t=max(-1,min(1,t/s0));return a+(b-a)*(t+1)/2
        m=X[0][3];s=ln.project(Point(m))/max(L,.1);clear=y[0]+(y[1]-y[0])*s-T(*m)
        if clear<2.4 or L<5:continue
        # the tracks beyond both ends, as the laser has them
        fix=[]
        for j in range(N):
            for i in range(W):
                x,z=X0+i*S,Z0+j*S
                if abs(x-g['m'][0])+abs(z-g['m'][1])>L+90:continue
                for q,ux,uz in((A,-ua[0],-ua[1]),(B,ub[0],ub[1])):
                    e=(x-q[0])*ux+(z-q[1])*uz;o=-(x-q[0])*ua[1]+(z-q[1])*ua[0]
                    if 4.6<e<44 and -oR-1.5<o<oL+1.5:fix.append((j*W+i,x,z,e))
        for (q,x,z,e),v in zip(fix,las([(f[1],f[2]) for f in fix]) if fix else []):
            if v==v and v>old[q]/50+.06 and v<max(y)+1.6:ch.setdefault(q,old[q]);h[q]=max(h[q],round((v if e<36 else old[q]/50+(v-old[q]/50)*(44-e)/8)*50))
        ap=[]
        for q,ux,uz,yy in((A,-ua[0],-ua[1],y[0]),(B,ub[0],ub[1],y[1])):
            e=3.
            while e<16 and H(q[0]+ux*e,q[1]+uz*e,h)<yy-.35:e+=.5
            ap.append(e+.5)
        if tgt:
            for j in range(N):
                for i in range(W):
                    x,z=X0+i*S,Z0+j*S
                    if abs(x-g['m'][0])+abs(z-g['m'][1])>L+70:continue
                    P=Point(x,z);s=ln.project(P)
                    if 0<s<L:q=ln.interpolate(s);e=0
                    else:
                        q,u=(A,ua) if s<=0 else (B,ub);e=-((x-q[0])*u[0]+(z-q[1])*u[1]) if s<=0 else (x-q[0])*u[0]+(z-q[1])*u[1];q=Point(q)
                    o=-(x-q.x)*ua[1]+(z-q.y)*ua[0] if e else P.distance(ln)*(1 if -(x-q.x)*ua[1]+(z-q.y)*ua[0]>0 else -1)
                    inside=-oR-2<o<oL+2
                    if e>4.6 or not inside and e>.8 or not(-oR-11<o<oL+11):continue
                    t=T(x,z);v=old[j*W+i]/50
                    if t>=v-.02:continue
                    if not inside:                    # beyond the bridge the slope comes back bit by bit
                        d=(-oR-o if o<0 else o-oL)-2;t=t+(v-t)*max(0,min(1,(d-4)/5))
                    if bt is not None:
                        for b in bt.query(P.buffer(6.5),predicate='intersects'):t=max(t,bp[b][1]-.3)
                    if t<v-.02:
                        q=j*W+i;nv=round(t*50)
                        if nv<h[q]:ch.setdefault(q,old[q]);h[q]=nv
        r2=lambda v:round(v,2);gor=abs(g['m'][0]+ox-254)+abs(g['m'][1]+oz+17)<40            # the green one everybody knows
        RB.append([g['k'],1 if gor else 2 if L>46 and clear>3 else 0,r2(y[0]),r2(y[1]),r2(ap[0]),r2(ap[1]),r2(oL),r2(oR),*[round(v,3) for q in fs for v in q],r2(clear),[r2(v) for q in c for v in q]])
    if RB:J['rb']=RB
    if ch:J['rbh']=sorted([a,b] for a,b in ch.items())
    J['hg']=[h[j*W+i]-(h[j*W+i-1] if i else 0) for j in range(N) for i in range(W)]
    b=json.dumps(J,separators=(',',':'),ensure_ascii=False).encode()
    with open(f+'.new','wb') as o:o.write(gzip.compress(b,9,mtime=0))
    os.replace(f+'.new',f);return k,'%d bridges, %d corners of ground lowered'%(len(RB),len(ch)),[(r[1],r[12],r2_len(r[13]),r[4],r[5],r[6]+r[7]) for r in RB]
def r2_len(c):p=list(zip(c[::2],c[1::2]));return round(sum(D(a,b) for a,b in zip(p,p[1:])))
def one(job):
    try:return work(job)
    except Exception as e:
        import traceback;return job[0],'LEFT AS IT WAS '+traceback.format_exc()[-400:],[]
if __name__=='__main__':
    from multiprocessing import Pool
    t0=time.time();A=read(sys.argv[2]);P=sys.argv[3];IX=json.load(open(P+'/data/t/index.json'));want=sys.argv[4:] or list(IX);jobs=[]
    for k in want:
        ox,oz=IX[k]['o'];w=[(i,c,[(x-ox,z-oz) for x,z in p]) for i,c,p in A if any(-640<x-ox<760 and -600<z-oz<610 for x,z in p)]
        if w:jobs.append((k,P,w))
    with Pool(4) as p:
        for k,s,d in p.imap_unordered(one,jobs):print(k,s,d,round(time.time()-t0),'s',flush=True)
