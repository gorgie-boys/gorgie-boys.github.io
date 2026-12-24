# python -I tools/ways.py <folder with the libraries> <extract.osm.pbf> <out.gz>
# Footpaths through parks, gardens and over the hills, and the squares people have to themselves, so that there is somebody walking there too.
# One gzipped JSON: {"n":[names],"w":[[name index, class, x0,z0,dx,dz,…]]}, in decimetres from the city's origin (55.9385 N, 3.2335 W; z grows to
# the south), each step the difference from the one before. Class 0 path, 1 steps, 2 cycle path, 10 and up: a square, (class-10)/2 metres to each side.
import sys,json,gzip,os,math
sys.path.insert(0,sys.argv[1])
import osmium
from collections import Counter
from shapely.geometry import LineString,Polygon
from shapely.strtree import STRtree
LA,LO,KX,KZ=55.9385,-3.2335,62370,110574
xy=lambda n:((n.lon-LO)*KX,-(n.lat-LA)*KZ)
GREEN={'park','garden','common','recreation_ground','nature_reserve','dog_park'}
class A(osmium.SimpleHandler):
    def __init__(s): super().__init__(); s.a=[]; s.w=[]; s.q=[]
    def area(s,a):
        t=a.tags; k=t.get('leisure')
        if t.get('access') in('private','no') or t.get('garden:type')=='residential' or t.get('indoor')=='yes' or t.get('covered')=='yes' or t.get('layer','0').startswith('-'): return
        sq=t.get('highway')=='pedestrian' or t.get('place')=='square' and t.get('highway')!='footway'
        gr=k in GREEN or t.get('landuse') in('recreation_ground','village_green') or t.get('natural') in('heath','hill') or t.get('name') in('Calton Hill','The Meadows','Bruntsfield Links')
        if not(sq or gr): return
        for o in a.outer_rings():
            try: p=Polygon([xy(n) for n in o])
            except Exception: continue
            if not p.is_valid: continue
            if gr and p.area>900: s.a.append((p,t.get('name') or ''))
            elif sq and p.area>320: s.q.append((p,t.get('name') or ''))
    def way(s,w):
        t=w.tags; k=t.get('highway')
        if k not in('footway','path','pedestrian','steps','cycleway','track') or t.get('footway') in('sidewalk','crossing') or t.get('access') in('private','no') or t.get('foot') in('no','private') or t.get('indoor')=='yes' or t.get('tunnel') or t.get('area')=='yes' or t.get('layer','0').startswith('-'): return
        try: p=[(n.ref,*xy(n)) for n in w.nodes]
        except Exception: return
        if len(p)>1: s.w.append((p,k,t.get('name') or ''))
h=A(); h.apply_file(sys.argv[2],locations=True,idx='flex_mem'); print(len(h.a),'areas',len(h.w),'paths',len(h.q),'squares')
T=STRtree([p for p,_ in h.a]); names=['']; out=[]; tot=0; keep=[]
for p,k,n in h.w:
    l=LineString([q[1:] for q in p]); m=l.interpolate(.5,normalized=True); hit=[i for i in T.query(m) if h.a[i][0].contains(m)]
    if not hit or l.length<4: continue
    i=min(hit,key=lambda i:h.a[i][0].area); big=max(hit,key=lambda i:h.a[i][0].area); keep.append((p,k,h.a[i][1] or h.a[big][1] or n))
use=Counter()
for p,k,n in keep:
    for i,q in enumerate(p): use[q[0]]+=1 if 0<i<len(p)-1 else 1
def put(c,nm,pts):
    global tot
    if nm not in names: names.append(nm)
    q=[(round(x*10),round(z*10)) for x,z in pts]; r=[names.index(nm),c,*q[0]]
    for a,b in zip(q,q[1:]): r+=[b[0]-a[0],b[1]-a[1]]
    out.append(r); tot+=LineString(pts).length
for p,k,n in keep:
    # cut where another path meets it, so that people can turn off there
    s=0
    for i in range(1,len(p)):
        if i==len(p)-1 or use[p[i][0]]>1:
            l=LineString([q[1:] for q in p[s:i+1]]); s=i
            if l.length>=3.4: put({'steps':1,'cycleway':2}.get(k,0),n,list(l.simplify(.6).coords))
np=len(out)
for p,n in h.q:
    r=p.minimum_rotated_rectangle
    if r.geom_type!='Polygon': continue
    c=list(r.exterior.coords); a=math.dist(c[0],c[1]); b=math.dist(c[1],c[2])
    if a<b: c=c[1:]+[c[1]]; a,b=b,a
    if p.area/(a*b)<.42 or a<16 or b<7: continue
    A0=((c[0][0]+c[3][0])/2,(c[0][1]+c[3][1])/2) if math.dist(c[0],c[1])>=math.dist(c[1],c[2])-1e-6 else None
    A1=((c[1][0]+c[2][0])/2,(c[1][1]+c[2][1])/2)
    if A0 is None: continue
    l=LineString([A0,A1]).intersection(p.buffer(-2))
    if l.is_empty: continue
    if l.geom_type!='LineString': l=max(l.geoms,key=lambda g:g.length)
    if l.length<10: continue
    wide=p.area/a/2-1.4; lanes=max(1,min(4,round(wide/3.4))); ux,uz=((A1[0]-A0[0])/a,(A1[1]-A0[1])/a); hw=wide/lanes
    for i in range(lanes):
        o=(2*i+1-lanes)*hw; put(10+max(1,round(hw*2)),n or 'Square',[(x-uz*o,z+ux*o) for x,z in l.coords])
open(sys.argv[3],'wb').write(gzip.compress(json.dumps({'n':names,'w':out},separators=(',',':'),ensure_ascii=False).encode(),9,mtime=0))
print(np,'pieces of path',len(out)-np,'lanes of squares',round(tot/1000),'km',len(names),'names',os.path.getsize(sys.argv[3]),'bytes')
c=Counter()
for r in out[np:]: c[names[r[0]]]+=1
print(c.most_common(70))
