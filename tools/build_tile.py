# One district of Edinburgh -> <out>/<key>.json.gz + <key>.webp (how much sky each spot sees)
# python -I build_tile.py <pylib> <edi folder> <outdir> key [key...]
import sys,os;sys.path.insert(0,sys.argv[1]);sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,math,re,os,random,pickle,gzip,time
import numpy as np, mapbox_earcut as ec, shapely
from shapely import STRtree,LineString,Point,Polygon,box
from shapely.ops import unary_union,polygonize
from PIL import Image,ImageDraw
from collections import Counter,defaultdict
import marks as MK
ED,OUT=sys.argv[2:4];X0,X1,Z0,Z1=-624,744,-580,592;S=12
DT=np.load(ED+'/dtm.npy',mmap_mode='r');DS=np.load(ED+'/dsm.npy',mmap_mode='r')
la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574
ll=lambda la,lo:((lo-lo0)*kx,-(la-la0)*kz)
# the sandstone parts of town: (centre, radius); beyond them estates and bungalows are mostly harled
OLD=[(ll(55.952,-3.192),2500),(ll(55.9725,-3.170),1250),((0,0),1100),(ll(55.953,-3.113),650),(ll(55.927,-3.210),1250),(ll(55.937,-3.180),1300),(ll(55.9445,-3.236),900),(ll(55.963,-3.205),1500)]
W={'motorway':10.5,'trunk':10,'primary':11,'secondary':10,'tertiary':8.5,'residential':7.4,'unclassified':7.4,'living_street':6.5,'service':4.2,'pedestrian':7,'busway':7,'motorway_link':6,'trunk_link':6,'primary_link':6,'secondary_link':6,'tertiary_link':6}
GREEN={('leisure',k) for k in('park','garden','pitch','golf_course','recreation_ground','nature_reserve','common')}|{('landuse',k) for k in('grass','cemetery','allotments','recreation_ground','meadow','village_green','forest','farmland','greenfield','flowerbed')}|{('natural',k) for k in('grassland','scrub','heath','wood','cliff','bare_rock')}|{('amenity','grave_yard')}
AM={'pub','bar','cafe','fast_food','restaurant','bank','pharmacy','dentist','post_office'}
SET=('sett','cobblestone','unhewn_cobblestone','cobblestone:flattened')
num=lambda s:float(m[0]) if (m:=re.findall(r'[\d.]+',str(s or ''))) and m[0]!='.' else None
SD=pickle.load(open(ED+'/streets.pkl','rb'))
polys=lambda g:[q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and not q.is_empty]
# cliffs need a finer grid than streets do
FINE={'arthurs-seat':4,'4_-1':4,'castle':6,'3_-2':6,'3_-1':6,'2_-1':6,'2_-2':6,'4_-2':6}
def build(key):
    global S;S=FINE.get(key,12)
    t0=time.time();D=pickle.load(open(f'{ED}/tiles/{key}.pkl','rb'));ox,oz=D['o'];dom=box(X0,Z0,X1,Z1);far=box(X0-60,Z0-60,X1+60,Z1+60)
    loc=lambda g:[(p[0]-ox,p[1]-oz) for p in g]
    c0,r0=int((ox+X0+7200)//2)-20,int((oz+Z0+6800)//2)-20;nw,nh=(X1-X0)//2+40,(Z1-Z0)//2+40
    def win(A):
        o=np.zeros((nh,nw),'f4');a,b=max(0,r0),max(0,c0);q=np.asarray(A[a:max(a,min(A.shape[0],r0+nh)),b:max(b,min(A.shape[1],c0+nw))],'f4')/20
        o[a-r0:a-r0+q.shape[0],b-c0:b-c0+q.shape[1]]=q;return o
    dt,ds=win(DT),win(DS);ox2,oz2=(c0*2-7200)-ox,(r0*2-6800)-oz      # local x of column 0
    ci=lambda x,z:(np.clip(((np.asarray(z)-oz2)/2).astype(int),0,nh-1),np.clip(((np.asarray(x)-ox2)/2).astype(int),0,nw-1))
    # ---- ground: 12 m grid, each cell two flat triangles
    n,m=(X1-X0)//S+1,math.ceil((Z1-Z0)/S)+1;K=np.exp(-np.arange(-4,5)**2/(6. if S==12 else 1.2));K/=K.sum()
    sm=np.apply_along_axis(lambda v:np.convolve(np.pad(v,4,'edge'),K,'valid'),0,dt);sm=np.apply_along_axis(lambda v:np.convolve(np.pad(v,4,'edge'),K,'valid'),1,sm)
    roads=[]
    for i,g,t in D['ways']:
        h=t.get('highway')
        if h in W and len(g)>1 and t.get('area')!='yes' and not (h=='service' and t.get('service') in('drive-through',)):
            l=LineString(loc(g))
            if not l.intersects(far):continue
            la=num(t.get('lanes'));w=5 if t.get('service')=='parking_aisle' else W[h]
            if h not in('service','pedestrian','living_street'):
                if la and la>=1:w=max(3.6 if t.get('oneway')=='yes' else 6,min(18,la*3.2+.6))
                elif t.get('oneway')=='yes' and h!='residential':w=min(w,7)
            try:ly=int(t.get('layer','0'))
            except:ly=0
            roads.append(dict(id=i,la=la,l=l,w=w,c=h,n=t.get('name',''),s=t.get('surface',''),br=t.get('bridge','no')!='no',tn=t.get('tunnel','no') not in('no',) or t.get('covered')=='yes' and ly<0,ly=ly,ow=t.get('oneway')=='yes'))
    roads=[r for r in roads if not r['tn'] and r['ly']>=0]
    inold=lambda x,z:any(math.hypot(x+ox-c[0],z+oz-c[1])<rr for c,rr in OLD)
    nw_=MK.widths(roads,D['areas'],loc,inold)
    gx=X0+np.arange(n)*S;gz=Z0+np.arange(m)*S;GX,GZ=np.meshgrid(gx,gz);a,b=ci(GX,GZ);hg=sm[a,b].copy()
    # road bridges: carry the deck level across, so North Bridge is a street and not a hole
    for r in roads:
        if not r['br'] or r['c'] in('service',):continue
        L=r['l'];e0,e1=L.coords[0],L.coords[-1];h0=float(sm[ci(e0[0],e0[1])]);h1=float(sm[ci(e1[0],e1[1])]);ar=L.buffer(r['w']/2+(9 if S==12 else 1.6+S*.45))
        x0,z0,x1,z1=ar.bounds
        for j in range(max(0,int((z0-Z0)//S)),min(m-1,int((z1-Z0)//S)+1)+1):
            for i in range(max(0,int((x0-X0)//S)),min(n-1,int((x1-X0)//S)+1)+1):
                p=Point(gx[i],gz[j])
                if ar.contains(p):f=L.project(p)/L.length;hg[j,i]=max(hg[j,i],h0*(1-f)+h1*f)
    # a street is level from side to side: take its height from the middle of the road, and ease back to the hillside beyond the pavement
    num_=np.zeros_like(hg);den=np.zeros_like(hg);wt_=np.zeros_like(hg);dk=np.zeros(hg.shape,bool)
    for r in roads:
        if r['br'] and r['c']!='service':dk|=shapely.contains_xy(r['l'].buffer(r['w']/2+(9 if S==12 else 1.6+S*.45)),GX,GZ)
    for r in roads:
        if r['br'] or r['c'] in('service','pedestrian','motorway'):continue
        L=r['l'];q=np.arange(0,L.length+3,3.);P=shapely.get_coordinates(shapely.line_interpolate_point(L,q));y=sm[ci(P[:,0],P[:,1])]
        k=np.exp(-np.arange(-5,6)**2/12.);k/=k.sum();y=np.convolve(np.pad(y,5,'edge'),k,'valid')
        i0,i1=max(0,int((L.bounds[0]-40-X0)//S)),min(n,int((L.bounds[2]+40-X0)//S)+1);j0,j1=max(0,int((L.bounds[1]-40-Z0)//S)),min(m,int((L.bounds[3]+40-Z0)//S)+1)
        if i1<=i0 or j1<=j0:continue
        pt=shapely.points(GX[j0:j1,i0:i1],GZ[j0:j1,i0:i1]);d=shapely.distance(pt,L);a=r['w']/2+2.5+S*.35;w_=np.clip(1-(d-a)/(S*.8+2),0,1);u=1/(1+(d/2.5)**2)**2*(w_>0)
        h_=np.interp(shapely.line_locate_point(L,pt),q,y);num_[j0:j1,i0:i1]+=h_*u;den[j0:j1,i0:i1]+=u;wt_[j0:j1,i0:i1]=np.maximum(wt_[j0:j1,i0:i1],w_)
    wt_[dk]=0;hg=np.where(den>0,hg*(1-wt_)+num_/np.maximum(den,1e-9)*wt_,hg)
    hc=np.round(hg*50).astype(int);hg=hc/50.
    def H(x,z):
        x=(np.asarray(x,float)-X0)/S;z=(np.asarray(z,float)-Z0)/S;i=np.clip(x.astype(int),0,n-2);j=np.clip(z.astype(int),0,m-2);u=x-i;v=z-j
        a,b,c,d=hg[j,i],hg[j,i+1],hg[j+1,i],hg[j+1,i+1];return np.where(u+v<=1,a+(b-a)*u+(c-a)*v,d+(c-d)*(1-u)+(b-d)*(1-v))
    # ---- buildings, with eaves measured from the laser survey
    B=[];stad=[];water=[];green=[];pitches=[];ped=[];parts=[]
    for i,g,holes,t in D['areas']:
        if len(g)<4:continue
        p=Polygon(loc(g),[loc(h) for h in holes if len(h)>3])
        if not p.is_valid:p=p.buffer(0)
        if p.is_empty or not p.intersects(far):continue
        k=t.get('building')
        if t.get('leisure')=='stadium':stad.append((p,t))
        if t.get('natural')=='water' or t.get('waterway') in('riverbank','dock') or t.get('landuse') in('basin','reservoir'):water.append(p);continue
        if t.get('highway') in('pedestrian','footway') or t.get('place')=='square':ped.append((p,t));continue
        if t.get('leisure')=='pitch':pitches.append((p,t))
        if any((a,t.get(a)) in GREEN for a in('leisure','landuse','natural','amenity')):green.append(p)
        if not k or k in('no','construction','roof') or num(t.get('layer')) and str(t.get('layer')).startswith('-'):continue
        for q in polys(p):
            q=q.simplify(.25)
            if q.area<9 or q.is_empty or not q.is_valid:continue
            B.append(dict(p=q,t=t,id=i))
    # drop outlines that sit wholly inside another one
    T=STRtree([b['p'] for b in B]) if B else None
    if B:
        P=np.array([b['p'] for b in B]);qi,ti=T.query(P,predicate='within');A=shapely.area(P);bad={int(a) for a,b in zip(qi,ti) if a!=b and (A[a]<A[b] or A[a]==A[b] and a>b)};B=[b for i,b in enumerate(B) if i not in bad]
    P=np.array([b['p'] for b in B]);T=STRtree(P)
    im=Image.new('I',(nw,nh),0);d=ImageDraw.Draw(im)
    for i,b in enumerate(B):d.polygon([((x-ox2)/2-.5,(z-oz2)/2-.5) for x,z in b['p'].exterior.coords],fill=i+1)
    ids=np.array(im);dh=ds-dt;order=np.argsort(ids.ravel(),kind='stable');vals=ids.ravel()[order];st=np.searchsorted(vals,np.arange(1,len(B)+2));dhr=dh.ravel()[order]
    R=[r for r in roads if r['l'].intersects(far)];drive=[r for r in R if r['c']!='service'];SG=[];SR=[]
    for r in drive:
        c=r['l'].coords
        for a,b in zip(c,c[1:]):SG.append(LineString([a,b]));SR.append(r)
    ST=STRtree(SG) if SG else None
    shops=[]
    for i,g,t in D['nodes']:
        k=t.get('shop') or (t.get('amenity') if t.get('amenity') in AM else None)
        if k:shops.append((g[0]-ox,g[1]-oz,k,t))
    for i,g,h,t in D['areas']:
        k=t.get('shop') or (t.get('amenity') if t.get('amenity') in AM else None)
        if k and t.get('name'):c=Polygon(loc(g)).centroid if len(g)>3 else Point(loc(g)[0]);shops.append((c.x,c.y,k,t))
    shp=STRtree([Point(s[0],s[1]) for s in shops]) if shops else None
    allb=unary_union(P).buffer(0) if len(B) else Polygon()
    out=[];E=[]   # E: edge records for the vectorised tests
    for bi,b in enumerate(B):
        p=b['p']
        for ri,ring in enumerate([p.exterior]+list(p.interiors)):
            c=list(ring.coords)[:-1]
            if ring.is_ccw!=(ri==0):c=c[::-1]
            b.setdefault('r',[]).append(c)
            for i,(ax,az) in enumerate(c):
                bx,bz=c[(i+1)%len(c)];L=math.hypot(bx-ax,bz-az)
                if L>=.05:E.append((bi,ri,i,ax,az,bx,bz,L,(bz-az)/L,-(bx-ax)/L))
    E=np.array(E) if E else np.zeros((0,10));sh=np.zeros(len(E),int)
    for f in(.2,.5,.8):
        q=shapely.points(E[:,3]+(E[:,5]-E[:,3])*f+E[:,8]*.6,E[:,4]+(E[:,6]-E[:,4])*f+E[:,9]*.6);a,b=T.query(q,predicate='within') if len(E) else([],[])
        hit=np.zeros(len(E),bool);a=np.asarray(a,int);b=np.asarray(b,int);hit[a[b!=E[a,0].astype(int)]]=True;sh+=hit
    fr=np.zeros(len(E),int);mx,mz=(E[:,3]+E[:,5])/2,(E[:,4]+E[:,6])/2
    if ST is not None and len(E):
        pt=shapely.points(mx+E[:,8]*3,mz+E[:,9]*3);(qi,_),dist=ST.query_nearest(pt,return_distance=True,all_matches=False);ds1=np.full(len(E),99.);ds1[qi]=dist
        ok=np.where((sh<2)&(ds1<14))[0];ray=shapely.linestrings(np.stack([np.stack([mx+E[:,8]*.3,mz+E[:,9]*.3],1),np.stack([mx+E[:,8]*(ds1+3),mz+E[:,9]*(ds1+3)],1)],1))
        a,_=ST.query(ray[ok],predicate='dwithin',distance=2.5);fr[ok[np.unique(a)]]=1
        if shp is not None:
            f1=np.where(fr==1)[0];ln=shapely.linestrings(np.stack([E[f1][:,3:5],E[f1][:,5:7]],1));a,_=shp.query(ln,predicate='dwithin',distance=9);fr[f1[np.unique(a)]]=2
    ed=defaultdict(dict)
    for k,e in enumerate(E):ed[(int(e[0]),int(e[1]))][int(e[2])]=(1 if sh[k]>=2 else 0)+2*int(fr[k])
    lvs=[num(b['t'].get('building:levels')) for b in B]
    for bi,b in enumerate(B):
        p=b['p'];t=b['t'];k=t['building'];v=dhr[st[bi]:st[bi+1]];v=v[v>1.2];ar=p.area;cx,cz=p.centroid.coords[0];gxz=(cx+ox,cz+oz)
        ridge=float(np.percentile(v,85)) if len(v)>2 else float(v.max()) if len(v) else None;old=any(math.dist(gxz,c)<r for c,r in OLD);lv=lvs[bi];rs=t.get('roof:shape','')
        flat=rs=='flat' or k in('industrial','warehouse','retail','commercial','supermarket','office','garage','garages','university','hospital','hangar')
        if len(v)>7 and not rs:sp=float(np.percentile(v,85)-np.percentile(v,25));flat=flat or sp<.7
        width=ar/max(1,p.length/4);rise=0 if flat else min(3.4,1+min(12,width)*.2)
        tb=num(t.get('height'))
        if ridge is None:ridge=tb or ((lv or {'apartments':4,'residential':3,'house':2,'garage':.8,'garages':.8,'shed':.7}.get(k,1.5))*3.1+rise)
        ridge=max(2.1,min(ridge,75));eave=max(2.1,ridge-rise)
        if lv is None:lv=max(1,round((eave-.6)/(3.3 if old else 2.85)))
        if ridge<3.6 and ar<60 and k not in('house','detached','bungalow'):lv=.8
        big=k in('church','cathedral','chapel','castle','school','college','museum','public','civic','government','palace','train_station') or t.get('amenity') in('place_of_worship','school') or t.get('historic') in('castle','monument','church','tower')
        res=k in('apartments','residential','yes','commercial','retail','hotel','pub','office','terrace','dormitory','semidetached_house','house')
        if k=='grandstand' or k in('yes','stadium','roof') and ar>250 and any(q.contains(p.centroid) and q.area<90000 for q,_ in stad):kind='stand'
        elif big:kind='school'
        elif k in('industrial','garage','garages','service','warehouse','shed','hangar','supermarket','greenhouse','stable','farm_auxiliary') or lv<1:kind='shed'
        elif res and 3<=lv<=7 and ar>55 and old and not(flat and ar>700):kind='tenement'
        elif lv<3 and ar<420 or k in('house','detached','semidetached_house','bungalow','terrace') and lv<4:kind='house'
        else:kind='flats'
        if kind=='shed' and ar>12 and ar<4000 and k=='yes' and lv<1.5 and any(e>>1 for e in ed[(bi,0)].values()) and old and shp is not None and len(shp.query(p,predicate='dwithin',distance=3)):kind='house'
        mt=t.get('building:material','');rn=random.Random(b['id']);ml={'sandstone':'s','stone':'s','brick':'b','render':'h','plaster':'h','harling':'h','concrete':'h','glass':'g','metal':'m'}.get(mt) or ('s' if kind in('tenement','school') else 's' if old and rn.random()<.72 else 'h' if rn.random()<.78 else 'b')
        if kind=='flats' and not mt and (k in('office','commercial','university','hotel') and ar>500):ml='g' if rn.random()<.5 else 's' if old else 'h'
        rings=[dict(c=[round(f,2) for q in c for f in q],e=[ed[(bi,ri)].get(i,0) for i in range(len(c))]) for ri,c in enumerate(b['r'])]
        ring=b['r'][0];ins=None;tr=None
        if len(rings)==1 and not flat and kind!='shed' and kind!='stand' and ar<2600:
            N=len(ring)
            for d in(5,4.2,3.4,2.7,2,1.4,.9):
                v2=[];ok=True
                for i in range(N):
                    a,q,c3=ring[i-1],ring[i],ring[(i+1)%N];d1=(q[0]-a[0],q[1]-a[1]);d2=(c3[0]-q[0],c3[1]-q[1]);l1=math.hypot(*d1);l2=math.hypot(*d2)
                    if l1<.01 or l2<.01:ok=False;break
                    n1=(-d1[1]/l1,d1[0]/l1);n2=(-d2[1]/l2,d2[0]/l2);da=0 if rings[0]['e'][i-1]&1 else d;db=0 if rings[0]['e'][i]&1 else d;det=n1[0]*n2[1]-n1[1]*n2[0]
                    if abs(det)<.05:v2.append((q[0]+n1[0]*max(da,db),q[1]+n1[1]*max(da,db)));continue
                    x=(da*n2[1]-db*n1[1])/det;z=(n1[0]*db-n2[0]*da)/det
                    if math.hypot(x,z)>d*3.2:ok=False;break
                    v2.append((q[0]+x,q[1]+z))
                if not ok:continue
                ip=Polygon(v2)
                if ip.is_valid and ip.area>2 and p.buffer(.1).contains(ip) and all((v2[(i+1)%N][0]-v2[i][0])*(ring[(i+1)%N][0]-ring[i][0])+(v2[(i+1)%N][1]-v2[i][1])*(ring[(i+1)%N][1]-ring[i][1])>-.01 for i in range(N)):
                    ins=dict(d=d,c=[round(f,2) for q in v2 for f in q]);tr=v2;break
        rr=[tr] if tr else b['r'];v3=np.array([q for r in rr for q in r],dtype=np.float64);idx=[int(a) for a in ec.triangulate_float64(v3,np.cumsum([len(r) for r in rr]).astype(np.uint32))]
        gy=H([q[0] for q in ring],[q[1] for q in ring]);o=dict(k=kind,h=round(eave,2),lv=lv,y=round(float(gy.max()),2),y0=round(float(gy.min()),2),r=rings,ti=idx,s=b['id']%100000,m=ml)
        # the survey measures from mean ground, the walls stand on the highest corner
        o['h']=round(max(2,eave-(o['y']-float(gy.mean()))),2)
        if ins:o['i']=ins
        if flat:o['f']=1
        if t.get('name'):o['n']=t['name']
        if big and kind=='school':o['t']=k if k!='yes' else t.get('amenity') or t.get('historic')
        out.append(o)
    # ---- ground cover
    uu=unary_union;bufs=[r['l'].buffer(r['w']/2,cap_style='flat' if r['c']=='service' else 'round',quad_segs=6) for r in R]
    car=uu(bufs).intersection(dom).difference(uu(shapely.buffer(P,1.2,join_style='mitre')) if len(B) else Polygon()).buffer(-.3).buffer(.3,quad_segs=5).simplify(.05)
    solid=uu(shapely.buffer(P,1.2,join_style='mitre')) if len(B) else Polygon();car=MK.round_corners(car,[r for r in R if not r['br'] or r['c']!='service'],solid,dom)
    X=MK.crossings(SD['nodes'],R,ox,oz,dom);isl=[i for i in MK.islands(R,X) if car.buffer(-1.6).contains(i[0])];car=car.difference(uu([i[0] for i in isl])) if isl else car
    pedsett=[p for p,t in ped if t.get('surface') in SET];setts=uu([r['l'].buffer(r['w']/2+1.2,cap_style='flat') for r in R if r['s'] in SET] or [Polygon()]).difference(uu([r['l'].buffer(r['w']/2+.05) for r in R if r['s'] not in SET and r['c']!='service'] or [Polygon()])).union(uu(pedsett or [Polygon()]))
    sea=Polygon();co=[LineString(loc(g)) for i,g,t in D['ways'] if t.get('natural')=='coastline' and len(g)>1]
    if co:
        ls=uu([l.intersection(far) for l in co]+[far.exterior]);cl=uu(co);segs=[LineString([a,b]) for l in co for a,b in zip(l.coords,l.coords[1:])];CT=STRtree(segs);sp=[]
        for q in polygonize(ls):
            c=q.representative_point();s=segs[int(CT.nearest(c))].coords;cr=(s[1][0]-s[0][0])*(c.y-s[0][1])-(s[1][1]-s[0][1])*(c.x-s[0][0])
            if cr>0:sp.append(q)          # land lies to the left of a coastline; z points south
        sea=uu(sp) if sp else sea
    riv=[LineString(loc(g)).buffer({'river':5,'canal':5,'stream':1}.get(t['waterway'],0)) for i,g,t in D['ways'] if t.get('waterway') in('river','canal','stream') and t.get('tunnel','no')=='no' and len(g)>1]
    wat=uu(water+riv+[sea]).intersection(dom).difference(car.buffer(1)).difference(allb).simplify(.15)
    main=uu([r['l'].buffer(r['w']/2+(3.4 if r['c'] in('primary','secondary','tertiary') else 2.5)) for r in drive if not r['c'].startswith('motorway')]+[i[0].buffer(.1) for i in isl] or [Polygon()])
    foot=uu([LineString(loc(g)).buffer(1.25 if t['highway']!='cycleway' else 1.6) for i,g,t in D['ways'] if t.get('highway') in('footway','path','cycleway','steps','bridleway') and t.get('footway') not in('sidewalk','crossing') and len(g)>1 and t.get('tunnel','no')=='no' and t.get('indoor')!='yes']+[p for p,t in ped])
    nb=[b['p'].buffer(2.2) for b,o in zip(B,out) if o['k']!='house'];edge=uu(nb).intersection(main.buffer(3)) if nb else Polygon()
    pave=uu([Polygon(q.exterior,[h for h in q.interiors if Polygon(h).area>30]) for q in polys(uu([main,edge,foot]).buffer(1.1).buffer(-1.1))] or [Polygon()]).intersection(dom).difference(car).difference(allb).difference(wat.difference(foot)).simplify(.07)
    drp,rcut=MK.drops(X,car,pave,allb);pv0=pave;pave=pave.difference(rcut)
    wat=wat.difference(pv0);yard=dom.difference(car).difference(pv0).difference(allb).difference(wat);pk=uu(green) if green else Polygon()
    grass=yard.intersection(pk);yard=yard.difference(pk)
    def tri(poly):
        V={};vs=[];I=[]
        def clip(gs,x0,z0,nx,nz):
            if not gs:return
            if nx==1 and nz==1:
                a,b,c,d=(x0,z0),(x0+S,z0),(x0,z0+S),(x0+S,z0+S)
                for tr in(Polygon([a,b,c]),Polygon([b,d,c])):
                    for g in gs:
                        for q in polys(g.intersection(tr)):
                            if q.area<.01:continue
                            rs=[list(q.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in q.interiors];v=np.array([p for r in rs for p in r]);ix=ec.triangulate_float64(v,np.cumsum([len(r) for r in rs]).astype(np.uint32));mp=[]
                            for x,z in np.round(v*50).astype(int).tolist():
                                k=(x,z)
                                if k not in V:V[k]=len(vs);vs.append(k)
                                mp.append(V[k])
                            for a2,b2,c2 in ix.reshape(-1,3):
                                a3,b3,c3=mp[a2],mp[b2],mp[c2]
                                if a3!=b3 and b3!=c3 and a3!=c3:I.extend((a3,b3,c3))
                return
            hs=[(0,0,nx//2,nz),(nx//2,0,nx-nx//2,nz)] if nx>=nz else[(0,0,nx,nz//2),(0,nz//2,nx,nz-nz//2)]
            for i,j,a,b in hs:
                X,Z=x0+i*S,z0+j*S;o=[]
                for g in gs:
                    try:q=shapely.clip_by_rect(g,X,Z,X+a*S,Z+b*S)
                    except Exception:q=g.buffer(0).intersection(box(X,Z,X+a*S,Z+b*S))
                    for r in polys(q):
                        if r.area>.01:o.append(r if r.is_valid else r.buffer(0))
                clip([w for q in o for w in polys(q)],X,Z,a,b)
        clip(polys(poly),X0,Z0,n-1,m-1);v=np.array(vs or [(0,0)]).reshape(-1,2);i=np.array(I or [0,0,0]);
        return dict(v=np.diff(v,axis=0,prepend=0).ravel().tolist(),i=np.diff(i,prepend=0).tolist()) if I else None
    G=dict(road=tri(car.difference(setts)),setts=tri(uu([car.intersection(setts)])),pave=tri(pave),yard=tri(yard),grass=tri(grass),water=tri(wat))
    # kerbs, cut wherever the ground bends
    def cut(c):
        o=[]
        for (ax,az),(bx,bz) in zip(c,c[1:]):
            T_={0.}
            for u0,u1 in(((ax-X0)/S,(bx-X0)/S),((az-Z0)/S,(bz-Z0)/S),((ax-X0+az-Z0)/S,(bx-X0+bz-Z0)/S)):
                if abs(u1-u0)>1e-6:
                    for k in range(math.ceil(min(u0,u1)),math.floor(max(u0,u1))+1):
                        f=(k-u0)/(u1-u0)
                        if .02<f<.98:T_.add(f)
            for f in sorted(T_):o.append((ax+(bx-ax)*f,az+(bz-az)*f))
        o.append(c[-1]);return o
    dl=lambda c:np.diff(np.round(np.array(c)*50).astype(int),axis=0,prepend=0).ravel().tolist()
    kerb=[dl(cut(list(r.coords))) for q in polys(car) for r in[q.exterior]+list(q.interiors)]
    stp=[(g[0]-ox,g[1]-oz) for i,g,t in D['nodes'] if t.get('highway')=='bus_stop' and X0<g[0]-ox<X1 and Z0<g[1]-oz<Z1];d2=lambda c:np.diff(np.round(np.array(c)*200).astype(int),axis=0,prepend=0).ravel().tolist()
    mk=MK.marks(R,car,SD['nodes'],SD['ways'],X,stp,isl,ox,oz,dom,allb,inold,lambda l:d2(cut(list(l.coords))));mk['d']=drp;mk['i']=[[round(v,2) for v in(*i[1],*i[2])] for i in isl];fur=MK.furniture(SD['nodes'],car,allb,ox,oz,(X0,X1,Z0,Z1))
    # ---- shops on the wall they belong to
    kinds={}
    if len(E):
        f=np.where(fr>0)[0]
        if len(f):
            WT=STRtree(shapely.linestrings(np.stack([E[f][:,3:5],E[f][:,5:7]],1)));Lx=E[f][:,7]
            for x,z,k,t in shops:
                if not dom.contains(Point(x,z)):continue
                c=WT.query(Point(x,z),predicate='dwithin',distance=16);best=None
                for q in c:
                    e=E[f[q]];d=shapely.distance(WT.geometries[q],Point(x,z))+(4 if Lx[q]<4 else 0);s=t.get('addr:street')
                    if s:
                        r=SR[int(ST.nearest(Point((e[3]+e[5])/2+e[8]*3,(e[4]+e[6])/2+e[9]*3)))]
                        if r['n']!=s:d+=8
                    if best is None or d<best[0]:best=(d,e)
                if best and best[0]<20:e=best[1];kinds.setdefault(str(int(e[0])),[]).append([int(e[1]),int(e[2]),k,t.get('name',''),round(x,1),round(z,1)])
    # ---- trees: the peaks of the canopy in the survey
    ch=np.where(ids>0,0,dh);solid=np.zeros((nh,nw),bool);im=Image.new('1',(nw,nh));d=ImageDraw.Draw(im)
    if len(B):
        for q in polys(allb.buffer(1.5)):d.polygon([((x-ox2)/2,(z-oz2)/2) for x,z in q.exterior.coords],fill=1)
    for q in polys(car.buffer(-1.2)):
        d.polygon([((x-ox2)/2,(z-oz2)/2) for x,z in q.exterior.coords],fill=1)
        for r in q.interiors:d.polygon([((x-ox2)/2,(z-oz2)/2) for x,z in r.coords],fill=0)
    if len(B):
        for q in polys(allb.buffer(1.5)):d.polygon([((x-ox2)/2,(z-oz2)/2) for x,z in q.exterior.coords],fill=1)
    blk=np.array(im);c2=np.where(blk,0,np.clip(ch,0,32));pk2=(c2>4)
    for dy in(-1,0,1):
        for dx in(-1,0,1):
            if dx or dy:pk2&=c2>=np.roll(np.roll(c2,dy,0),dx,1)
    ys,xs=np.where(pk2);hs=c2[ys,xs];trees=[];occ={}
    osm=[(g[0]-ox,g[1]-oz) for i,g,t in D['nodes'] if t.get('natural')=='tree']
    for i,g,t in D['ways']:
        if t.get('natural')=='tree_row' and len(g)>1:
            l=LineString(loc(g));osm+=[l.interpolate(s).coords[0] for s in np.arange(0,l.length,8)]
    def put(x,z,h,sp):
        a,b=int(x//10),int(z//10)
        for i in(-1,0,1):
            for j in(-1,0,1):
                for q in occ.get((a+i,b+j),()):
                    if math.hypot(q[0]-x,q[1]-z)<sp:return
        occ.setdefault((a,b),[]).append((x,z));trees.append([round(x,1),round(z,1),round(h,1)])
    for x,z in osm:
        if X0+3<x<X1-3 and Z0+3<z<Z1-3 and not blk[ci(x,z)]:a,b=ci(x,z);h=float(ch[max(0,a-2):a+3,max(0,b-2):b+3].max());put(x,z,h if 3<h<30 else 7.5,3)
    no=len(trees);bridge=uu([r['l'].buffer(r['w']/2+3) for r in R if r['br']] or[Polygon()]);wt=shapely.prepared.prep(uu([wat,bridge]))
    for k in np.argsort(-hs):
        x,z=xs[k]*2+ox2+1,ys[k]*2+oz2+1
        if X0+3<x<X1-3 and Z0+3<z<Z1-3 and not wt.contains(Point(x,z)):put(x,z,float(hs[k]),max(4.5,min(9,hs[k]*.42)))
    cd=lambda t:max(0,abs(t[0]-30)-455)+max(0,abs(t[1])-335)
    if len(trees)>1500:trees=sorted(trees,key=lambda t:(cd(t)>0,-t[2]))[:1500]
    # ---- lamps: mapped ones, and a row down every street that has none mapped
    pts=lambda f:[[round(g[0]-ox,1),round(g[1]-oz,1)] for i,g,t in D['nodes'] if f(t) and X0<g[0]-ox<X1 and Z0<g[1]-oz<Z1]
    lamps=pts(lambda t:t.get('highway')=='street_lamp');LT=STRtree([Point(p) for p in lamps]) if lamps else None;add=[];gh=set()
    for r in drive:
        if r['c'].startswith('motorway') or r['c']=='pedestrian':continue
        L=r['l'].length;s=14
        while s<L-8:
            a=r['l'].interpolate(s);b=r['l'].interpolate(s+.5);dx,dz=(b.x-a.x)*2,(b.y-a.y)*2;sg=1 if int(s/28)%2 else -1;x,z=a.x-dz*sg*(r['w']/2+.55),a.y+dx*sg*(r['w']/2+.55);s+=28;q=Point(x,z);g2=(round(x/13),round(z/13))
            if g2 in gh or not dom.contains(q) or LT is not None and len(LT.query(q,predicate='dwithin',distance=22)):continue
            if shapely.dwithin(car,q,.25) and car.contains(q):continue
            if len(T.query(q,predicate='dwithin',distance=.5)):continue
            gh.add(g2);add.append([round(x,1),round(z,1)])
    lamps+=add
    lin=lambda l:[round(c,1) for q in l.coords for c in q]
    RL=[dict(n=r['n'],w=round(r['w'],1),c=r['c'],l=lin(r['l']),**({'ow':1} if r['ow'] else {})) for r in R if r['l'].intersects(dom) and r['c']!='pedestrian' or r['c']=='pedestrian' and r['n']]
    rails=[dict(k=t['railway'],l=lin(LineString(loc(g)))) for i,g,t in D['ways'] if t.get('railway') in('rail','tram') and t.get('tunnel','no')=='no' and len(g)>1 and LineString(loc(g)).intersects(dom)]
    bars=[]
    cb=car.buffer(.5);ab=allb.buffer(.15)
    for i,g,t in D['ways']+[(a[0],a[1],a[3]) for a in D['areas']]:
        k=t.get('barrier')
        if k not in('wall','fence','hedge','retaining_wall','city_wall') or len(g)<2:continue
        l=LineString(loc(g))
        if not l.intersects(dom):continue
        l=l.intersection(dom).difference(cb).difference(ab).simplify(.15);h=num(t.get('height')) or {'wall':1.25,'fence':1.25,'hedge':1.5,'retaining_wall':1.1,'city_wall':3}[k]
        for q in getattr(l,'geoms',[l]):
            if q.geom_type=='LineString' and q.length>1:bars.append(dict(k=k[0].replace('c','w'),h=min(h,3),l=[round(c,2) for p in q.coords for c in p]))
    # ---- how much open sky each spot sees (2 m)
    hm=np.where(ids>0,np.clip(dh,0,80),0)[20:20+(Z1-Z0)//2,20:20+(X1-X0)//2];half=hm.astype('f4');op=np.zeros_like(half);h,w=half.shape
    for a in range(16):
        dx,dz=math.cos(a*math.pi/8),math.sin(a*math.pi/8);best=np.zeros_like(half)
        for s in(1,2,3,4,6,8,11,15,20,27,36,48):
            sx,sz=round(dx*s),round(dz*s);q=np.zeros_like(half);q[max(0,-sz):h-max(0,sz),max(0,-sx):w-max(0,sx)]=half[max(0,sz):h+min(0,sz),max(0,sx):w+min(0,sx)];best=np.maximum(best,q/(s*2))
        op+=1/(1+best**2)
    op/=16;so=half>1;blur=lambda a:sum(np.roll(np.roll(a.astype('f4'),i,0),j,1) for i in range(-3,4) for j in range(-3,4))/49
    fill=np.clip(np.where(so,blur(np.where(so,0,op))/np.maximum(blur((~so).astype('f4')),.02),op),0,1)
    Image.fromarray((np.clip(blur(fill)*.4+fill*.6,0,1)*255).astype('u1')).save(f'{OUT}/{key}.webp',quality=70)
    pit=[[round(c,2) for q in list(p.minimum_rotated_rectangle.exterior.coords)[:4] for c in q]+[t.get('sport',''),t.get('name','')] for p,t in pitches if dom.contains(p) and p.area>900]
    J=dict(key=key,o=[ox,oz],b=[X0,X1,Z0,Z1],hs=S,hw=n,hh=m,hg=np.diff(hc,axis=1,prepend=0).ravel().tolist(),bars=bars,B=out,G=G,kerb=kerb,roads=RL,rails=rails,shops=kinds,lamps=lamps,trees=trees,stops=[[round(x-ox,1),round(z-oz,1),{'yes':1,'no':0}.get(t.get('shelter'),2),t.get('name','')] for k,x,z,t in SD['nodes'] if k=='bus_stop' and X0<x-ox<X1 and Z0<z-oz<Z1],mk=mk,fur=fur,pitches=pit,stad=[dict(n=t.get('name',''),c=[round(f,1) for q in p.exterior.coords for f in q]) for p,t in stad])
    raw=json.dumps(J,separators=(',',':'),ensure_ascii=False,default=lambda v:round(float(v),2) if isinstance(v,np.floating) else int(v)).encode();open(f'{OUT}/{key}.json.gz','wb').write(gzip.compress(raw,9,mtime=0))
    print(key,'%.0fs'%(time.time()-t0),'kb',os.path.getsize(f'{OUT}/{key}.json.gz')//1024,os.path.getsize(f'{OUT}/{key}.webp')//1024,dict(Counter(o['k'] for o in out)),'shops',sum(map(len,kinds.values())),'trees',no,len(trees),'lamps',len(lamps),'roads',len(RL),'rails',len(rails),'wider',nw_,'isl',len(isl),'marks',{k:len(v) for k,v in mk.items()},'fur',len(fur),'tris',{k:len(v['i'])//3 for k,v in G.items() if v},'h',hg.min(),hg.max(),'sea',round(sea.area),flush=True)
for k in sys.argv[4:]:
    if os.path.exists(f'{OUT}/{k}.json.gz') and '--new' in sys.argv or k=='--new':continue
    try:build(k)
    except Exception as e:
        import traceback;print(k,'FAILED',repr(e)[:200]);traceback.print_exc(limit=3)
