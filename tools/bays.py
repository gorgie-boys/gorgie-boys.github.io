# Where cars really stand in Edinburgh: every mapped parking space, bay and car park, turned into single places with a direction.
#   python -I tools/bays.py <pylib> <edinburgh.osm.pbf> <game folder>
# Writes data/t/<district>.bays: whole numbers of two bytes each, five a place: x and z in fortieths of a metre from the district's
# origin, the way the car points in ten-thousandths of a radian, how deep and how wide the place is in centimetres; the lowest bit of
# the width says that white lines are painted between the places (car parks), not on a street.
import sys,json,math,os,array,time
sys.path.insert(0,sys.argv[1])
import osmium,numpy as np
from shapely.geometry import Polygon,LineString,box
from shapely import STRtree,prepare,affinity
la0,lo0,kx,kz=55.9385,-3.2335,62370,110574;t0=time.time()
SP=[];PK=[];AI=[];BL=[]
NO={'multi-storey','underground','rooftop','sheds','carports','garage_boxes'}
def pt(n):return((n.lon-lo0)*kx,-(n.lat-la0)*kz)
class R(osmium.SimpleHandler):
    def way(s,w):
        t=w.tags
        if t.get('highway')=='service' and t.get('tunnel') is None:
            try:p=[pt(q) for q in w.nodes]
            except Exception:return
            if len(p)>1:AI.append((LineString(p),t.get('service')=='parking_aisle'))
    def area(s,a):
        t=a.tags;am=t.get('amenity');b=t.get('building') or t.get('building:part')
        if am not in('parking','parking_space') and not b:return
        if t.get('parking') in NO or t.get('layer','0')[:1]=='-':return
        for o in a.outer_rings():
            try:p=[pt(q) for q in o]
            except Exception:continue
            if len(p)<4:continue
            g=Polygon(p)
            if not g.is_valid:g=g.buffer(0)
            if g.is_empty or g.geom_type!='Polygon':continue
            if b and am is None:BL.append(g)
            elif am=='parking_space':SP.append(g)
            elif am=='parking':PK.append((g,t.get('parking') or '',t.get('orientation') or '',t.get('surface') or '',t.get('access') or ''))
R().apply_file(sys.argv[2],locations=True);print('read',len(SP),'spaces',len(PK),'car parks and bays',len(AI),'back roads',len(BL),'buildings',round(time.time()-t0,1),'s')
bt=STRtree(BL);at=STRtree([a for a,_ in AI])
def frame(g):                                  # the box that fits tightest: middle, long way, half long, half short
    c=list(g.minimum_rotated_rectangle.exterior.coords)
    if len(c)<5:return None
    a=(c[1][0]-c[0][0],c[1][1]-c[0][1]);b=(c[2][0]-c[1][0],c[2][1]-c[1][1]);la,lb=math.hypot(*a),math.hypot(*b);m=((c[0][0]+c[2][0])/2,(c[0][1]+c[2][1])/2)
    if la<lb:a,b,la,lb=b,a,lb,la
    return (m,(a[0]/la,a[1]/la),la/2,lb/2) if lb>.5 else None
O=[]                                           # x, z, way, depth, width, lines
GR={}                                          # to keep places off one another
def corner(x,z,a,l,w):
    c,s=math.cos(a)*l/2,math.sin(a)*l/2;n,m=-math.sin(a)*w/2,math.cos(a)*w/2;return[(x+c+n,z+s+m),(x+c-n,z+s-m),(x-c-n,z-s-m),(x-c+n,z-s+m)]
def free(x,z,p,most=.04):
    for i in(-1,0,1):
        for j in(-1,0,1):
            for q in GR.get((int(x//6)+i,int(z//6)+j),()):
                if q.intersects(p) and q.intersection(p).area>most*p.area:return False
    return True
def put(x,z,a,l,w,li,inside=None,most=.04):
    p=Polygon(corner(x,z,a,l,w))
    if inside is not None and inside.intersection(p).area<.93*p.area:return False
    if not free(x,z,p,most):return False
    if any(BL[k].intersection(p).area>.12*p.area for k in bt.query(p,predicate='intersects')):return False
    GR.setdefault((int(x//6),int(z//6)),[]).append(p);O.append((x,z,a,l,w,li));return True
# 1. single spaces, as drawn; long ones are rows
one=0
for g in SP:
    f=frame(g)
    if not f:continue
    (mx,mz),(ux,uz),L,B=f;L*=2;B*=2;an=math.atan2(uz,ux)
    if L*B<6:continue
    if L*B<=24 and L<8.5:put(mx,mz,an,min(L,5.4),min(max(B,2.0),3.6),1,None,.25);one+=1
    elif B<3.5:
        n=max(1,round(L/5.6))
        for i in range(n):t=(i+.5)/n*L-L/2;put(mx+ux*t,mz+uz*t,an,5.0,B,0)
    else:
        n=max(1,round(L/2.5))
        for i in range(n):t=(i+.5)/n*L-L/2;put(mx+ux*t,mz+uz*t,an+math.pi/2,min(B,5.2),L/n,1)
n1=len(O);print('single',one,'places',n1)
spt=STRtree([Polygon(corner(*o[:5])) for o in O])
# 2. bays along the streets
def strip(g,o):
    f=frame(g)
    if not f:return
    (mx,mz),(ux,uz),L,B=f;L*=2;B*=2;an=math.atan2(uz,ux)
    if g.area/(L*B)>.80:
        if o=='diagonal':
            n=max(1,int(L/3.4));d=min(5.0,B/math.sin(math.radians(62)))
            for i in range(n):t=(i+.5)/n*L-L/2;put(mx+ux*t,mz+uz*t,an+math.radians(62),d*.96,2.5,0,None,.12)
        elif o=='parallel' or(o!='perpendicular' and B<3.7):
            n=max(1,int(L/5.7))
            for i in range(n):t=(i+.5)/n*L-L/2;put(mx+ux*t,mz+uz*t,an,5.0,min(B,2.4),0,None,.1)
        else:
            n=max(1,int(L/2.5));rows=2 if B>9 else 1
            for r in range(rows):
                e=0 if rows==1 else(r-.5)*B/2
                for i in range(n):t=(i+.5)/n*L-L/2;put(mx+ux*t-uz*e,mz+uz*t+ux*e,an+math.pi/2,min(B/rows,5.2),L/n,0,None,.1)
    else:                                      # bent: walk along its longest side
        c=list(g.exterior.coords);w=2*g.area/g.exterior.length*1.05;par=o=='parallel' or(o!='perpendicular' and w<3.4)
        edges(g,5.0 if par else min(5.0,w),par,0,g.buffer(.5))
def ccw(g):return g.exterior.is_ccw
def edges(g,dep,par,li,ins,keep=None):
    c=list(g.exterior.coords);s=1 if ccw(g) else -1
    for a,b in zip(c,c[1:]):
        L=math.dist(a,b)
        if L<(5 if par else 2.4):continue
        ux,uz=(b[0]-a[0])/L,(b[1]-a[1])/L;nx,nz=-uz*s,ux*s;p=5.7 if par else 2.5;n=max(1,int((L+.2)/p));off=(1.05 if par else dep/2)
        for i in range(n):
            t=(i+.5)*L/n if L/n<p*1.25 else (i+.5)*p;x,z=a[0]+ux*t+nx*off,a[1]+uz*t+nz*off
            if keep is not None and keep.intersects(Polygon(corner(x,z,math.atan2(nz,nx),dep-.3,2.2))):continue
            put(x,z,math.atan2(uz,ux) if par else math.atan2(nz,nx),5.0 if par else dep,2.2 if par else 2.5,li,ins,.05)
n2=0
for g,k,o,su,ac in PK:
    if k in('street_side','lane','layby') or(k=='' and o):
        if len(spt.query(g,predicate='intersects'))>=2:continue
        strip(g,o)
print('street bays',len(O)-n1);n2=len(O)
# 3. car parks: both sides of every lane that is mapped through them, then round the edge, then double rows where nothing is mapped
big=0
for g,k,o,su,ac in PK:
    if k in('street_side','lane','layby') or(k=='' and o) or g.area<45:continue
    if len(spt.query(g,predicate='intersects'))>=3:continue
    big+=1;ins=g.buffer(.45);prepare(ins);ways=[AI[i] for i in at.query(g,predicate='intersects')]
    roads=[(a.intersection(g.buffer(2)),q) for a,q in ways];keep=None
    for a,q in roads:
        if a.is_empty:continue
        b=a.buffer(2.35,cap_style='flat');keep=b if keep is None else keep.union(b)
    if keep is not None:prepare(keep)
    k0=len(O)
    for a,q in sorted(roads,key=lambda r:-r[1]):
        for l in(a.geoms if hasattr(a,'geoms') else[a]):
            if l.geom_type!='LineString':continue
            c=list(l.coords)
            for p,e in zip(c,c[1:]):
                L=math.dist(p,e)
                if L<4:continue
                ux,uz=(e[0]-p[0])/L,(e[1]-p[1])/L;n=int(L/2.5)
                for s in(1,-1):
                    nx,nz=-uz*s,ux*s
                    for i in range(n):
                        t=(i+.5)*2.5+(L-n*2.5)/2;x,z=p[0]+ux*t+nx*5.45,p[1]+uz*t+nz*5.45
                        if keep is not None and keep.intersects(Polygon(corner(x,z,math.atan2(nz,nx),4.4,2.2))):continue
                        put(x,z,math.atan2(nz,nx),4.9,2.5,1,ins)
    edges(g.simplify(.6),4.9,False,1,ins,keep)
    f=frame(g)
    if f and not any(q for a,q in roads) and f[3]*2>24 and g.area/(4*f[2]*f[3])>.5:
        (mx,mz),(ux,uz),L,B=f;an=math.atan2(uz,ux);e=-B+4.9+6
        while e+9.8+6<2*B-B+.1+4.9:
            for r in(0,1):
                q=e+2.45+r*4.9
                for i in range(int(2*(L-6)/2.5)):
                    t=-(L-6)+(i+.5)*2.5;x,z=mx+ux*t-uz*q,mz+uz*t+ux*q
                    if keep is not None and keep.intersects(Polygon(corner(x,z,an+math.pi/2,4.4,2.2))):continue
                    put(x,z,an+math.pi/2,4.9,2.5,1,ins)
            e+=9.8+6
print('car parks',big,'places',len(O)-n2,'all',len(O),round(time.time()-t0,1),'s')
G=sys.argv[3];IX=json.load(open(G+'/data/t/index.json'));X=np.array(O);tot=0;top=[]
for k,q in IX.items():
    ox,oz=q['o'];x,z=X[:,0]-ox,X[:,1]-oz;m=(x>-620)&(x<740)&(z>-576)&(z<588);r=X[m];y=np.mod(r[:,2]+math.pi,2*math.pi)-math.pi
    d=np.stack([np.round((r[:,0]-ox)*40),np.round((r[:,1]-oz)*40),np.round(y*1e4),np.round(r[:,3]*100),np.round(r[:,4]*50)*2+r[:,5]],1).astype('<i2');f=f'{G}/data/t/{k}.bays'
    if len(d):open(f,'wb').write(d.tobytes());tot+=d.nbytes;top.append((len(d),k,q['n']))
    elif os.path.exists(f):os.remove(f)
top.sort(reverse=True);print('bytes',tot,'districts',len(top),top[:6],'2_-2:',[t for t in top if t[1] in('2_-2','0_0','3_-2','1_-1')])
