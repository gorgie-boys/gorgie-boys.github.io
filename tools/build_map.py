# Turns OpenStreetMap + ground heights into data/map.json. Needs: pip install shapely mapbox_earcut numpy pillow
import json,math,re,os,random
import numpy as np, mapbox_earcut as ec
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union,polygonize
from shapely.strtree import STRtree
from PIL import Image
from collections import Counter as Counter0
D=os.path.join(os.path.dirname(__file__),'..','data')
E=json.load(open(D+'/osm_raw.json',encoding='utf8'))['elements']
la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574
P=lambda p:((p['lon']-lo0)*kx,-(p['lat']-la0)*kz)
X0,X1,Z0,Z1=-624,744,-580,592      # detailed ground
# --- ground: smooth surface through the height samples (they include roofs, so fit low-order)
dm=json.load(open(D+'/dem.json'));n=dm['n'];A=[];b=[]
def basis(x,z):x/=500;z/=500;return[1,x,z,x*x,x*z,z*z]
for j in range(n):
    for i in range(n):
        x=(i/(n-1)-.5)*dm['dlon']*kx;z=-(j/(n-1)-.5)*dm['dlat']*kz;A.append(basis(x,z));b.append(dm['z'][j*n+i])
co=np.linalg.lstsq(np.array(A),np.array(b),rcond=None)[0];co[0]-=co[0]
H=lambda x,z:float(np.dot(co,basis(x,z)))
# --- buildings
B=[];stad=None;pitch=None
for e in E:
    t=e.get('tags',{})
    if t.get('leisure')=='stadium':stad=Polygon([P(p) for p in e['geometry']])
    if t.get('name')=='Heart of Midlothian F.C.':pitch=Polygon([P(p) for p in e['geometry']]).minimum_rotated_rectangle
    if 'building' not in t or t['building'] in('no','construction','roof'):continue
    if e['type']=='way':rs=[Polygon([P(p) for p in e['geometry']])] if len(e['geometry'])>3 else []
    elif e['type']=='relation':
        ls=[LineString([P(p) for p in m['geometry']]) for m in e['members'] if m.get('role')=='outer' and len(m.get('geometry',[]))>1]
        inn=[Polygon([P(p) for p in m['geometry']]) for m in e['members'] if m.get('role')=='inner' and len(m.get('geometry',[]))>3]
        rs=[r.difference(unary_union(inn)) if inn else r for r in polygonize(unary_union(ls))] if ls else []
    else:rs=[]
    for r in rs:
        r=r.buffer(0)
        for q in(r.geoms if isinstance(r,MultiPolygon) else[r]):
            q=q.simplify(.25)
            if q.area<9 or q.is_empty:continue
            B.append(dict(p=q,t=t,id=e['id']))
tree=STRtree([b['p'] for b in B])
W={'primary':11,'secondary':10,'tertiary':8.5,'residential':7.6,'unclassified':7.5,'service':4.2}
R=[]
for e in E:
    t=e.get('tags',{})
    if e['type']!='way' or t.get('highway') not in W or t.get('tunnel') or int(re.sub(r'\D','',t.get('layer','0')) or 0)>0 and 'Approach' in t.get('name',''):continue
    if t['highway']=='service' and t.get('service')=='parking_aisle':w=5
    else:w=W[t['highway']]
    R.append(dict(l=LineString([P(p) for p in e['geometry']]),w=w,c=t['highway'],n=t.get('name',''),s=t.get('surface','')))
allb=unary_union([b['p'].buffer(.02) for b in B])
dom=box(X0,Z0,X1,Z1)
car=unary_union([r['l'].buffer(r['w']/2,cap_style=2 if r['c']=='service' else 1,quad_segs=4) for r in R]).intersection(dom).difference(allb.buffer(1.2,join_style=2)).buffer(-.3).buffer(.3).simplify(.08)
setts=unary_union([r['l'].buffer(r['w']/2+.01) for r in R if r['s'] in('sett','cobblestone','paving_stones') or re.search('Lane|Wheatfield|McLeod|Wardlaw|Newton|Tynecastle Terrace',r['n'])]) if R else Polygon()
main=unary_union([r['l'].buffer(r['w']/2+3.6) for r in R if r['c']!='service'])
pave=unary_union([main,unary_union([b['p'].buffer(2.2) for b in B if b['t'].get('building')!='house'and b['p'].distance(main)<4]).intersection(main.buffer(3))]).intersection(dom).difference(car).difference(allb)
yard=dom.difference(car).difference(pave).difference(allb)
if pitch:yard=yard.difference(pitch)
parks=unary_union([Polygon([P(p) for p in e['geometry']]).buffer(0) for e in E if e['type']=='way' and len(e.get('geometry',[]))>3 and (e.get('tags',{}).get('leisure') in('park','garden','pitch') or e.get('tags',{}).get('landuse') in('grass','cemetery','allotments'))])
grass=yard.intersection(parks);yard=yard.difference(parks)
def tri(poly,cell=24):
    V=[];I=[];x0,z0,x1,z1=poly.bounds
    for cx in range(math.floor(x0/cell),math.ceil(x1/cell)):
        for cz in range(math.floor(z0/cell),math.ceil(z1/cell)):
            c=poly.intersection(box(cx*cell,cz*cell,cx*cell+cell,cz*cell+cell))
            for q in getattr(c,'geoms',[c]):
                if q.geom_type!='Polygon' or q.area<.02:continue
                rings=[list(q.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in q.interiors]
                v=np.array([p for r in rings for p in r],dtype=np.float64);ends=np.cumsum([len(r) for r in rings]).astype(np.uint32)
                k=len(V)//2;V+=[round(float(f),2) for f in v.ravel()];I+=[int(a)+k for a in ec.triangulate_float64(v,ends)]
    return dict(v=V,i=I)
G=dict(road=tri(car.difference(setts)),setts=tri(car.intersection(setts)),pave=tri(pave),yard=tri(yard),grass=tri(grass),pitch=tri(pitch) if pitch else None)
kerb=[]
for q in getattr(car,'geoms',[car]):
    for r in[q.exterior]+list(q.interiors):kerb.append([round(c,2) for p in r.coords for c in p])
# --- facades
mainroad=unary_union([r['l'] for r in R if r['n'] in('Gorgie Road','Dalry Road')])
street=unary_union([r['l'] for r in R if r['c']!='service'])
shops=[(Point(P(e)),e['tags'].get('shop') or e['tags'].get('amenity')) for e in E if e['type']=='node' and('shop' in e.get('tags',{}) or e.get('tags',{}).get('amenity') in('pub','cafe','fast_food','bar','bank'))]
out=[]
for bi,b in enumerate(B):
    p=b['p'];t=b['t'];k=t['building'];c=p.centroid
    lv=t.get('building:levels');lv=float(re.findall(r'[\d.]+',lv)[0]) if lv and re.findall(r'[\d.]+',lv) else None
    rnd=random.Random(b['id'])
    if lv is None:
        near=[float(B[i]['t']['building:levels']) for i in tree.query(p.buffer(3)) if B[i]['t'].get('building:levels','').isdigit()]
        lv=near[0] if near and k in('apartments','residential','yes') and p.area>90 else {'apartments':4,'residential':4,'house':2,'detached':2,'terrace':2,'school':4,'industrial':1.7,'garage':.8,'garages':.8,'service':.9,'grandstand':4,'commercial':2,'church':4}.get(k,1.2 if p.area<150 else 2)
    ten=k in('apartments','residential','yes','commercial','retail') and 3<=lv<=5 and p.area>70
    kind='tenement' if ten else 'stand' if k=='grandstand' else 'house' if k in('house','detached','terrace','semidetached_house') else 'shed' if k in('industrial','garage','garages','service','warehouse','shed') or lv<1.5 else 'school' if k in('school','church') else 'flats'
    hh={'tenement':3.35,'house':2.9,'flats':2.9,'school':3.8,'shed':3.4,'stand':3.4}[kind]*lv+{'tenement':.9,'stand':2}.get(kind,.5)
    rings=[];
    for ri,ring in enumerate([p.exterior]+list(p.interiors)):
        c2=list(ring.coords)[:-1]
        if ring.is_ccw!=(ri==0):c2=c2[::-1]
        edges=[]
        for i,(ax,az) in enumerate(c2):
            bx,bz=c2[(i+1)%len(c2)];L=math.hypot(bx-ax,bz-az)
            if L<.05:edges.append([0,0,0]);continue
            nx,nz=(bz-az)/L,-(bx-ax)/L
            mx,mz=(ax+bx)/2,(az+bz)/2
            shared=0
            for f in(.2,.5,.8):
                q=Point(ax+(bx-ax)*f+nx*.6,az+(bz-az)*f+nz*.6)
                if any(j!=bi and B[j]['p'].contains(q) for j in tree.query(q)):shared+=1
            m=Point(mx+nx*3,mz+nz*3);ds=m.distance(street);front=0
            if shared<2 and ds<14:
                s=LineString([(mx+nx*.3,mz+nz*.3),(mx+nx*(ds+3),mz+nz*(ds+3))])
                if s.distance(street)<2.5:front=2 if m.distance(mainroad)<12 else 1
            edges.append([1 if shared>=2 else 0,front,0])
        rings.append(dict(c=[round(v,2) for q in c2 for v in q],e=[x[0]+2*x[1] for x in edges]))
    tr=None
    # roof: pull the outline in as far as it stays valid
    ring=[(q[0],q[1]) for q in np.array(rings[0]['c']).reshape(-1,2)];ins=None
    if len(rings)==1 and kind in('tenement','house','school'):
        for d in(4.2,3.4,2.7,2,1.4,.9):
            v=[];ok=True;N=len(ring)
            for i in range(N):
                a,q,c3=ring[i-1],ring[i],ring[(i+1)%N]
                d1=(q[0]-a[0],q[1]-a[1]);d2=(c3[0]-q[0],c3[1]-q[1]);l1=math.hypot(*d1);l2=math.hypot(*d2)
                n1=(-d1[1]/l1,d1[0]/l1);n2=(-d2[1]/l2,d2[0]/l2);den=1+n1[0]*n2[0]+n1[1]*n2[1]
                sh1=rings[0]['e'][i-1]&1;sh2=rings[0]['e'][i]&1
                da=0 if sh1 else d;db=0 if sh2 else d
                det=n1[0]*n2[1]-n1[1]*n2[0]
                if abs(det)<.05:v.append((q[0]+n1[0]*max(da,db),q[1]+n1[1]*max(da,db)))
                else:
                    ox=(da*n2[1]-db*n1[1])/det;oz=(n1[0]*db-n2[0]*da)/det
                    if math.hypot(ox,oz)>d*3.2:ok=False;break
                    v.append((q[0]+ox,q[1]+oz))
            if not ok:continue
            ip=Polygon(v)
            if ip.is_valid and ip.area>2 and p.buffer(.1).contains(ip) and all((v[(i+1)%N][0]-v[i][0])*(ring[(i+1)%N][0]-ring[i][0])+(v[(i+1)%N][1]-v[i][1])*(ring[(i+1)%N][1]-ring[i][1])>-.01 for i in range(N)):
                ins=dict(d=d,c=[round(f,2) for q in v for f in q]);tr=ip;break
    top=tr or p
    rr=[list(top.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in top.interiors]
    if tr is None:rr=[list(map(tuple,np.array(r['c']).reshape(-1,2))) for r in rings]
    v=np.array([q for r in rr for q in r],dtype=np.float64);idx=[int(a) for a in ec.triangulate_float64(v,np.cumsum([len(r) for r in rr]).astype(np.uint32))]
    gy=[H(*q) for q in ring]
    out.append(dict(k=kind,h=round(hh,2),lv=lv,y=round(max(gy),2),y0=round(min(gy),2),r=rings,i=ins,tv=[round(float(f),2) for f in v.ravel()],ti=idx,n=t.get('name',''),s=b['id']%100000))
# attach shops to the nearest street-facing wall
kinds={}
for pt,kd in shops:
    best=None
    for j in tree.query(pt.buffer(9)):
        for ri,r in enumerate(out[j]['r']):
            c=np.array(r['c']).reshape(-1,2)
            for i in range(len(c)):
                if r['e'][i]>>1==0:continue
                d=LineString([c[i],c[(i+1)%len(c)]]).distance(pt)
                if best is None or d<best[0]:best=(d,j,ri,i)
    if best and best[0]<9:kinds.setdefault(str(best[1]),[]).append([best[2],best[3],kd])
# --- how much open sky each spot sees, and what is solid/road (1 m grid)
C=1;nx=int((X1-X0)/C);nz=int((Z1-Z0)/C)
from PIL import ImageDraw
def ras(polys,vals):
    im=Image.new('F',(nx,nz),0);d=ImageDraw.Draw(im)
    for p,v in zip(polys,vals):
        for q in getattr(p,'geoms',[p]):
            if q.geom_type!='Polygon':continue
            d.polygon([((x-X0)/C,(z-Z0)/C) for x,z in q.exterior.coords],fill=v)
            for r in q.interiors:d.polygon([((x-X0)/C,(z-Z0)/C) for x,z in r.coords],fill=0)
    return np.array(im)
hm=ras([b['p'] for b in B],[o['h'] for o in out])
half=hm[::2,::2];op=np.zeros_like(half);dirs=16
for a in range(dirs):
    dx,dz=math.cos(a*2*math.pi/dirs),math.sin(a*2*math.pi/dirs);best=np.zeros_like(half)
    for s in(1,2,3,4,6,8,11,15,20,27,36,48):
        sx,sz=round(dx*s),round(dz*s);q=np.zeros_like(half);h,w=half.shape
        q[max(0,-sz):h-max(0,sz),max(0,-sx):w-max(0,sx)]=half[max(0,sz):h+min(0,sz),max(0,sx):w+min(0,sx)]
        best=np.maximum(best,q/(s*2))
    op+=1/(1+best**2)
op/=dirs
solid=half>1;blur=lambda a:sum(np.roll(np.roll(a.astype('f4'),i,0),j,1) for i in range(-3,4) for j in range(-3,4))/49
fill=np.where(solid,blur(np.where(solid,0,op))/np.maximum(blur((~solid).astype('f4')),.02),op);fill=np.clip(fill,0,1)
Image.fromarray((np.clip(blur(half*0+fill)*.4+fill*.6,0,1)*255).astype('u1')).save(D+'/open.png')
m=np.zeros((nz,nx),'u1');m[ras([car],[1])>0]=1;m[hm>1]=2
if stad:m[(ras([stad],[1])>0)]=2
Image.fromarray((m*100).astype('u1')).save(D+'/grid.png')
lin=lambda r:[round(c,1) for q in r['l'].coords for c in q]
roads=[dict(n=r['n'],w=r['w'],c=r['c'],l=lin(r)) for r in R if r['l'].intersects(dom)]
pts=lambda f:[[round(c,1) for c in P(e)] for e in E if e['type']=='node' and f(e.get('tags',{})) and dom.contains(Point(P(e)))]
bars=[]
for e in E:
    t=e.get('tags',{});k=t.get('barrier')
    if e['type']!='way' or k not in('wall','fence','hedge','retaining_wall') or len(e.get('geometry',[]))<2:continue
    l=LineString([P(p) for p in e['geometry']]).intersection(dom).difference(car.buffer(.5)).difference(allb.buffer(.15)).simplify(.15)
    try:h=float(t.get('height','').replace('m',''))
    except:h={'wall':1.25,'fence':1.25,'hedge':1.5,'retaining_wall':1.1}[k]
    for q in getattr(l,'geoms',[l]):
        if q.geom_type=='LineString' and q.length>1:bars.append(dict(k=k[0],h=min(h,3),l=[round(c,2) for p in q.coords for c in p]))
print('bars',len(bars),Counter0(b['k'] for b in bars),'H range',H(X0,Z0),H(X1,Z0),H(X0,Z1),H(X1,Z1))
json.dump(dict(bars=bars,co=[round(float(c),4) for c in co],b=[X0,X1,Z0,Z1],B=out,G=G,kerb=kerb,roads=roads,shops=kinds,lamps=pts(lambda t:t.get('highway')=='street_lamp'),trees=pts(lambda t:t.get('natural')=='tree'),stops=pts(lambda t:t.get('highway')=='bus_stop'),cross=pts(lambda t:t.get('highway')=='crossing'),pitch=[round(c,2) for q in list(pitch.exterior.coords)[:4] for c in q] if pitch else None),open(D+'/map.json','w'),separators=(',',':'))
from collections import Counter
print(Counter(o['k'] for o in out),'roofs inset',sum(o['i'] is not None for o in out),'shops',sum(map(len,kinds.values())),'on',len(kinds))
print({k:len(v['i'])//3 for k,v in G.items() if v},'kb',os.path.getsize(D+'/map.json')//1024,'fronts',Counter(e>>1 for o in out for r in o['r'] for e in r['e']),'co',co.round(2),'open',op[~solid].min().round(2),op[~solid].mean().round(2))
im=np.zeros((nz,nx,3),'u1')+60;im[m==1]=(120,120,125);im[hm>1]=(190,150,110);Image.fromarray(im).save(D+'/preview.png')
