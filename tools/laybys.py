# Parking bays and car parks lie level with the road. The first pass over the map (build_tile.py) drew them as raised pavement or yard;
# this lets every mapped one into the road surface, sets where they are set in stone, and moves the kerbs to where they belong.
#   python -I tools/laybys.py <pylib> <edinburgh.osm.pbf> <game folder> [district ...]
# Changes data/t/<district>.json.gz: ground, kerbs, painted edge lines. Running it twice changes nothing more ("lay" marks what is done).
import sys,json,math,os,gzip,time
sys.path.insert(0,sys.argv[1])
import numpy as np,shapely,mapbox_earcut as ec
from shapely.geometry import Polygon,LineString,Point,box
from shapely import STRtree
la0,lo0,kx,kz=55.9385,-3.2335,62370,110574
SET={'sett','cobblestone','unhewn_cobblestone','cobblestone:flattened','paving_stones:30','granite'}
NO={'multi-storey','underground','rooftop','sheds','carports','garage_boxes'}
def polys(g):
    if g.is_empty:return[]
    if g.geom_type=='Polygon':return[g]
    return[q for h in getattr(g,'geoms',[]) for q in polys(h)]
# cutting and joining shapes that touch along an edge sometimes fails in full precision: then once more on a grid of a millimetre
def OP(f):
    def g(a,b):
        try:return f(a,b,None)
        except Exception:
            m=lambda q:q if q.is_valid else shapely.make_valid(q)
            try:return f(m(a),m(b),.001)
            except Exception:return f(m(a.buffer(0)),m(b.buffer(0)),.01)
    return g
diff=OP(lambda a,b,s:shapely.difference(a,b,grid_size=s) if s else a.difference(b));both=OP(lambda a,b,s:shapely.intersection(a,b,grid_size=s) if s else a.intersection(b))
def uu(l):
    l=list(l)
    try:return shapely.union_all(l)
    except Exception:return shapely.union_all([q if q.is_valid else shapely.make_valid(q) for q in l],grid_size=.001)
def lines(g):
    if g.is_empty:return[]
    if g.geom_type in('LineString','LinearRing'):return[LineString(g.coords)]
    return[q for h in getattr(g,'geoms',[]) for q in lines(h)]
def read(pbf):
    import osmium
    A=[]
    class R(osmium.SimpleHandler):
        def area(s,a):
            t=a.tags
            if t.get('amenity') not in('parking','parking_space') or t.get('parking') in NO or t.get('layer','0')[:1]=='-' or t.get('building'):return
            for o in a.outer_rings():
                try:p=[((n.lon-lo0)*kx,-(n.lat-la0)*kz) for n in o]
                except Exception:continue
                if len(p)<4:continue
                g=Polygon(p,[[((n.lon-lo0)*kx,-(n.lat-la0)*kz) for n in i] for i in a.inner_rings(o)])
                if not g.is_valid:g=g.buffer(0)
                k=t.get('parking') or ''
                for q in polys(g):
                    if q.area>4:A.append((q,1 if t.get('surface') in SET else 0,1 if k in('street_side','lane','layby') or (k=='' and t.get('orientation')) else 0))
    R().apply_file(pbf,locations=True);return A
def one(job):
    try:return work(job)
    except Exception as e:return job[0],'LEFT AS IT WAS: '+str(e)[:120]
def work(job):
    k,path,A=job;f=path+'/data/t/'+k+'.json.gz';J=json.load(gzip.open(f))
    if J.get('lay'):return k,'done before'
    X0,X1,Z0,Z1=J['b'];S=J['hs'];G=J['G'];T={}
    for n,g in G.items():
        if g:T[n]=(np.cumsum(np.array(g['v']).reshape(-1,2),axis=0),np.cumsum(np.array(g['i'])).reshape(-1,3))
    def tris(n):
        if n not in T:return np.array([]),None
        v,i=T[n];p=v[i]/50.;c=np.concatenate([p,p[:,:1]],axis=1);return shapely.polygons(shapely.linearrings(c.reshape(-1,2),indices=np.repeat(np.arange(len(p)),4))),i
    D={n:tris(n)[0] for n in('road','setts','pave','yard','grass')};car=np.concatenate([D['road'],D['setts']]) if len(D['setts']) else D['road']
    if not len(car):return k,'no road'
    ct=STRtree(car);bp=[]
    for b in J['B']:
        for r in b['r']:
            c=np.array(r['c'],dtype=float).reshape(-1,2)
            if len(c)>2:
                q=Polygon(c);q=q if q.is_valid else q.buffer(0)
                if not q.is_empty:bp.append(q)
    bt=STRtree(bp) if bp else None;dom=box(X0+1,Z0+1,X1-1,Z1-1);tr=[Point(t[0],t[1]).buffer(.75,cap_style='square') for t in J.get('trees') or []];tt=STRtree(tr) if tr else None
    out=[[],[]];grassy=[]
    for g,st,side in A:
        g=both(g,dom)
        if g.is_empty:continue
        near=ct.query(g.buffer(7),predicate='intersects')
        if not len(near):continue
        cs=uu([car[i] for i in near]);
        if cs.distance(g)>2.3:continue
        r=diff(both(uu([g.buffer(.05),cs]).buffer(1.15,join_style='mitre').buffer(-1.15,join_style='mitre'),g.buffer(2.3,join_style='mitre')),cs.buffer(.01))
        if bt is not None:
            n=bt.query(r,predicate='intersects')
            if len(n):r=diff(r,uu([bp[i] for i in n]).buffer(.35,join_style='mitre'))
        if tt is not None:
            n=tt.query(r,predicate='intersects')
            if len(n):r=diff(r,uu([tr[i] for i in n]))
        r=r.buffer(-.12).buffer(.12,join_style='mitre').simplify(.04)
        q=[q for q in polys(r) if q.area>1.5 and q.distance(cs)<.4]
        out[st]+=q
        if side:grassy+=q
    if not out[0] and not out[1]:return k,'nothing'
    RS=uu(out[1]) if out[1] else Polygon();RR=diff(uu(out[0]) if out[0] else Polygon(),RS);GR=uu(grassy) if grassy else Polygon();AL=uu([RS,RR])
    new={n:([],[]) for n in T};V={n:{} for n in T}
    for n in('road','setts'):
        if n not in new:new[n]=([],[]);V[n]={}
    def vert(n,x,z):
        d=V[n];q=(x,z)
        if q not in d:d[q]=len(new[n][0]);new[n][0].append(q)
        return d[q]
    def add(n,g):
        for q in polys(g):
            if q.area<.004:continue
            q=shapely.remove_repeated_points(q);rs=[list(q.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in q.interiors];v=np.array([p for r in rs for p in r])
            if len(v)<3:continue
            ix=ec.triangulate_float64(v,np.cumsum([len(r) for r in rs]).astype(np.uint32));mp=[vert(n,x,z) for x,z in np.round(v*50).astype(int).tolist()]
            for a,b,c in ix.reshape(-1,3):
                a,b,c=mp[a],mp[b],mp[c]
                if a!=b and b!=c and a!=c:new[n][1].append((a,b,c))
    moved=0.
    for n in T:
        v,i=T[n];hit=set()
        if n in('pave','yard','grass'):
            tt2=STRtree(D[n]);h=tt2.query(AL if n!='grass' else GR,predicate='intersects') if not (n=='grass' and GR.is_empty) else [];hit=set(int(x) for x in h)
        for a,t in enumerate(i):
            if a in hit:
                p=D[n][a]
                for R,to in((RS,'setts'),(RR,'road')):
                    if n=='grass':R=both(R,GR)
                    q=both(p,R)
                    if q.area>.004:add(to,q);moved+=q.area
                add(n,diff(p,AL if n!='grass' else GR))
            else:new[n][1].append(tuple(vert(n,*v[x].tolist()) for x in t))
    for n,(v,i) in new.items():
        if i:v=np.array(v);i=np.array(i).ravel();G[n]=dict(v=np.diff(v,axis=0,prepend=0).ravel().tolist(),i=np.diff(i,prepend=0).tolist())
        elif n in G:G[n]=None
    def cut(c):
        o=[]
        for (ax,az),(bx,bz) in zip(c,c[1:]):
            t={0.}
            for u0,u1 in(((ax-X0)/S,(bx-X0)/S),((az-Z0)/S,(bz-Z0)/S),((ax-X0+az-Z0)/S,(bx-X0+bz-Z0)/S)):
                if abs(u1-u0)>1e-6:
                    for w in range(math.ceil(min(u0,u1)),math.floor(max(u0,u1))+1):
                        q=(w-u0)/(u1-u0)
                        if .02<q<.98:t.add(q)
            for q in sorted(t):o.append((ax+(bx-ax)*q,az+(bz-az)*q))
        o.append(c[-1]);return o
    enc=lambda c,s:np.diff(np.round(np.array(c)*s).astype(int),axis=0,prepend=0).ravel().tolist()
    fat=AL.buffer(.10);K=[]
    for l in J['kerb']:
        c=np.cumsum(np.array(l).reshape(-1,2),axis=0)/50.
        if len(c)<2:continue
        s=LineString(c)
        if not s.intersects(fat):K.append(l);continue
        K+=[enc(q.coords,50) for q in lines(shapely.line_merge(diff(s,fat))) if q.length>.25]
    n=ct.query(AL.buffer(.5),predicate='intersects');rim=diff(AL.boundary,uu([car[i] for i in n]).buffer(.10) if len(n) else Polygon())
    if bt is not None:
        m=bt.query(AL.buffer(1),predicate='intersects')
        if len(m):rim=diff(rim,uu([bp[i] for i in m]).buffer(.5))
    rim=lines(shapely.line_merge(rim)) if rim.geom_type!='LineString' else [rim];K+=[enc(cut(list(q.coords)),50) for q in rim if q.length>.25];J['kerb']=K
    wide=AL.buffer(1.1);E=[];gone=0
    for l in (J.get('mk') or {}).get('e',[]):
        c=np.cumsum(np.array(l[1:]).reshape(-1,2),axis=0)/200.
        if len(c)<2:continue
        s=LineString(c)
        if not s.intersects(wide):E.append(l);continue
        gone+=1;E+=[[l[0]]+enc(q.coords,200) for q in lines(shapely.line_merge(diff(s,wide))) if q.length>1.2]
    if J.get('mk'):J['mk']['e']=E;J['mk']['d']=[d for d in J['mk'].get('d',[]) if not wide.contains(Point(d[0],d[1]))]
    J['lay']=1;b=json.dumps(J,separators=(',',':'),ensure_ascii=False).encode()
    with open(f+'.new','wb') as o:o.write(gzip.compress(b,9,mtime=0))
    os.replace(f+'.new',f);return k,'%d m2 let in (%d setts), %d kerb lines, %d painted lines cut'%(moved,RS.area,len(K),gone)
if __name__=='__main__':
    from multiprocessing import Pool
    t0=time.time();A=read(sys.argv[2]);P=sys.argv[3];IX=json.load(open(P+'/data/t/index.json'));want=sys.argv[4:] or list(IX);print(len(A),'parking places read',round(time.time()-t0,1),'s',flush=True)
    t=STRtree([a[0] for a in A]);jobs=[]
    for k in want:
        ox,oz=IX[k]['o'];n=t.query(box(ox-640,oz-600,ox+760,oz+610));jobs.append((k,P,[(shapely.affinity.translate(A[i][0],-ox,-oz),A[i][1],A[i][2]) for i in n]))
    with Pool(4) as p:
        for k,s in p.imap_unordered(one,jobs):
            if len(want)<12 or 'done' not in s and 'nothing' not in s:print(k,s,round(time.time()-t0),'s',flush=True)
