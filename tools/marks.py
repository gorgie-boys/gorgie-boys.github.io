# What is painted on Edinburgh's roads and what stands beside them: kerb lines, centre lines, crossings, signals, parking, benches, bins...
# Sizes follow the Traffic Signs Manual, chapter 5 (2018). Positions come from OpenStreetMap wherever it has them.
import math
from collections import defaultdict
import numpy as np, shapely
from shapely import STRtree,LineString,Point,Polygon,MultiPolygon
from shapely.ops import unary_union as uu,substring
RANK={'motorway':7,'trunk':6,'primary':5,'secondary':4,'tertiary':3,'busway':3,'unclassified':2,'residential':1,'living_street':1,'pedestrian':0,'service':-1}
rank=lambda c:RANK.get(c.replace('_link',''),0)
SET=('sett','cobblestone','unhewn_cobblestone','cobblestone:flattened')
# red lines at the kerb: the council's Greenways (Order 1997, schedules for the A8, A70, A71, A702 and A900)
RED={'Shandwick Place','Atholl Place','West Maitland Street','Haymarket Terrace','West Coates','Roseburn Terrace','Corstorphine Road',"St John's Road","Saint John's Road",'Glasgow Road','Leith Walk','Haddington Place','Elm Row','Croall Place','Crown Place',
     'Lothian Road','Earl Grey Street','Home Street','Leven Street','Gillespie Place','Slateford Road','Angle Park Terrace','Dalry Road','Gorgie Road','Calder Road','Ardmillan Terrace'}
NOPARK={'High Street','Lawnmarket','Castlehill','Parliament Square','Victoria Street','Cockburn Street','Princes Street','The Mound','North Bridge','Waverley Bridge','Rose Street','Bank Street','Grassmarket','Market Street'}
polys=lambda g:[q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and not q.is_empty]
lines=lambda g:[q for q in getattr(g,'geoms',[g]) if q.geom_type in('LineString','LinearRing') and q.length>.3] if not g.is_empty else []
un=lambda a,b:(lambda x,z,l:(x/l,z/l))(b[0]-a[0],b[1]-a[1],math.hypot(b[0]-a[0],b[1]-a[1]) or 1)
left=lambda u:(u[1],-u[0])                      # of someone travelling along u, with z pointing south
def widths(roads,areas,loc,old):
    """OpenStreetMap seldom says how wide a street is. In the stone streets the houses do: the carriageway is about half the gap between them."""
    P=[]
    for i,g,h,t in areas:
        if t.get('building') and t['building'] not in('no','roof','construction') and len(g)>3:
            p=Polygon(loc(g))
            if p.is_valid and p.area>40:P.append(p)
    if not P:return
    T=STRtree(P);RT=STRtree([r['l'] for r in roads]);n=0
    for k,r in enumerate(roads):
        if rank(r['c'])<1 or r['br'] or r['l'].length<12:continue
        L=r['l'];q=np.arange(6,L.length-3,7.);hit=[[],[]]
        if not len(q):q=np.array([L.length/2])
        if not old(*L.interpolate(.5,normalized=True).coords[0]):continue
        for s in q:
            a=L.interpolate(s);u=un(L.interpolate(max(0,s-1)).coords[0],L.interpolate(min(L.length,s+1)).coords[0])
            for sd,sg in enumerate((1,-1)):
                ray=LineString([(a.x,a.y),(a.x-u[1]*24*sg,a.y+u[0]*24*sg)]);c=T.query(ray,predicate='intersects')
                if not len(c):continue
                d=min(shapely.distance(P[j].intersection(ray),a) for j in c)
                if d<2.2:continue
                cut=LineString([(a.x-u[1]*1.5*sg,a.y+u[0]*1.5*sg),(a.x-u[1]*d*sg,a.y+u[0]*d*sg)])
                if any(j!=k and rank(roads[j]['c'])>=1 and abs(np.dot(u,un(roads[j]['l'].coords[0],roads[j]['l'].coords[-1])))>.7 for j in RT.query(cut,predicate='intersects')):continue
                hit[sd].append(d)
        if min(len(hit[0]),len(hit[1]))<max(1,len(q)*.6):continue
        a,b=(float(np.median(h)) for h in hit);g=a+b
        if g>40:continue
        w=min(max(r['w'],min(16.5,g*.53)),2*(min(a,b)-1.9))
        if w>r['w']+.4 or w<r['w']-.4 and w>3.4:r['w']=round(w,1);n+=1
    return n
def junctions(R):
    N=defaultdict(list);S=[]
    for k,r in enumerate(R):
        c=r['l'].coords;s=[0.]
        for a,b in zip(c,c[1:]):s.append(s[-1]+math.dist(a,b))
        S.append(s)
        if rank(r['c'])<1:continue
        for i,p in enumerate(c):
            if i>0:N[p].append((k,un(p,r['l'].interpolate(max(0,s[i]-7)).coords[0]),s[i],-1))
            if i<len(c)-1:N[p].append((k,un(p,r['l'].interpolate(min(s[-1],s[i]+7)).coords[0]),s[i],1))
    return {p:a for p,a in N.items() if len(a)>=3},S
def round_corners(car,R,solid,dom):
    """A road never meets another at a sharp corner: ease every junction kerb to a curve."""
    J,_=junctions(R);J=list(J)
    for r in R:           # tight bends count too
        if rank(r['c'])<1:continue
        c=r['l'].coords
        for a,b,d in zip(c,c[1:],c[2:]):
            u,v=un(a,b),un(b,d)
            if u[0]*v[0]+u[1]*v[1]<.8:J.append(b)
    E=defaultdict(list)
    for r in R:
        if rank(r['c'])<1:continue
        c=r['l'].coords;E[c[0]].append(un(c[0],c[1]));E[c[-1]].append(un(c[-1],c[-2]))
    J+=[p for p,a in E.items() if len(a)==2 and a[0][0]*a[1][0]+a[0][1]*a[1][1]>-.8]
    if not J:return car
    T=STRtree([Point(p) for p in J]);out=[car]
    for rad in(5.,2.6):
        for g in polys(car.buffer(rad,quad_segs=6).buffer(-rad,quad_segs=6).difference(car).buffer(-.035).buffer(.04)):
            if .06<g.area<(34 if rad>3 else 12) and len(T.query(g.representative_point(),predicate='dwithin',distance=20 if rad>3 else 13)):out.append(g.buffer(.03))
        car=uu(out).difference(solid).intersection(dom)
        if rad>3:out=[car]
    return car.buffer(-.05).buffer(.05,quad_segs=3).simplify(.04)
def islands(R,X):
    """Kerbed refuges in the middle of the wide crossings that have them."""
    o=[]
    for x,z,u,w,k,isl,r in X:
        if not isl or w<7.6:continue
        for sg in(1,-1):
            a=(x+u[0]*1.5*sg,z+u[1]*1.5*sg);b=(x+u[0]*4.3*sg,z+u[1]*4.3*sg);o.append((LineString([a,b]).buffer(.8,quad_segs=5),b,(u[0]*sg,u[1]*sg)))
    return o
def crossings(nodes,R,ox,oz,dom):
    """[x,z,direction of the road,width,kind(1 signals,2 zebra,3 dropped kerb),island?,road]"""
    idx=[k for k,r in enumerate(R) if rank(r['c'])>=0];T=STRtree([R[k]['l'] for k in idx]) if idx else None;o=[]
    for k,x,z,t in nodes:
        if k!='crossing' and not('crossing' in t and k in('traffic_signals','give_way','stop')):continue
        p=Point(x-ox,z-oz)
        if T is None or not dom.contains(p):continue
        c=[idx[j] for j in T.query(p,predicate='dwithin',distance=1.2)]
        if not c:continue
        r=max(c,key=lambda j:rank(R[j]['c']));L=R[r]['l'];s=L.project(p);u=un(L.interpolate(max(0,s-2)).coords[0],L.interpolate(min(L.length,s+2)).coords[0])
        cr,mk,rf=t.get('crossing'),t.get('crossing:markings'),t.get('crossing_ref')
        kind=1 if cr=='traffic_signals' or t.get('crossing:signals')=='yes' or rf in('pelican','puffin','toucan') or k=='traffic_signals' else 2 if 'zebra' in(cr,mk,rf) or cr=='marked' or cr=='uncontrolled' and mk=='yes' else 3
        o.append((p.x,p.y,u,R[r]['w'],kind,t.get('crossing:island')=='yes',r))
    return o
def drops(X,car,pave,allb):
    """Kerbs come down to the road at every crossing: [kerb point, way into the pavement, kind], and the pavement to cut away for the ramp"""
    o=[];cut=[];cp=shapely.prepared.prep(pave.buffer(.1));ab=shapely.prepared.prep(allb)
    for x,z,u,w,kind,il,k in X:
        for sg in(1,-1):
            n=(left(u)[0]*sg,left(u)[1]*sg);q=[g for g in lines(car.intersection(LineString([(x,z),(x+n[0]*(w/2+5),z+n[1]*(w/2+5))]))) if g.distance(Point(x,z))<.4]
            if not q:continue
            K=q[0].coords[-1];b=lambda d,l:(K[0]+n[0]*d-n[1]*l,K[1]+n[1]*d+n[0]*l)
            if math.dist(K,(x,z))<1.4 or not all(cp.contains(Point(*b(1.15,l))) for l in(-1.7,0,1.7)) or any(math.dist(K,a[:2])<4.4 for a in o):continue
            # square to the kerb itself rather than to the middle of the road
            e=[car.boundary.interpolate(car.boundary.project(Point(*b(0,l)))) for l in(-1.2,1.2)];t=un((e[0].x,e[0].y),(e[1].x,e[1].y))
            if e[0].distance(e[1])>1.8:
                m=(t[1],-t[0]);m=m if m[0]*n[0]+m[1]*n[1]>0 else(-m[0],-m[1])
                if m[0]*n[0]+m[1]*n[1]>.7:n=m
            P=Polygon([b(-.3,-2.15),b(-.3,2.15),b(1.2,2.15),b(1.2,-2.15)])
            if ab.intersects(P):continue
            o.append((round(K[0],2),round(K[1],2),round(n[0],3),round(n[1],3),kind));cut.append(P)
    return [list(a) for a in o],uu(cut) if cut else Polygon()
def marks(R,car,nodes,ways,X,stops,isl,ox,oz,dom,allb,old,cut):
    J,S=junctions(R);W=lambda r:ways.get(r.get('id'),{});out=dict(e=[],c=[],s=[],g=[],x=[],w=[],p=[],z=[],q=[]);core=dom.buffer(-1.2);inner=car.buffer(-.3);mid=inner.buffer(-.5)
    rd=[r for r in R if rank(r['c'])>=1];sett=lambda r:r['s'] in SET;f2=lambda *a:[round(float(v),2) for v in a]
    # ---- signals and give-way points, on the road they belong to
    T=STRtree([r['l'] for r in R]);sig=defaultdict(list);giv=defaultdict(list);hub=[]
    for k,x,z,t in nodes:
        if k not in('traffic_signals','give_way','stop','mini_roundabout'):continue
        p=Point(x-ox,z-oz)
        if not dom.contains(p):continue
        for j in T.query(p,predicate='dwithin',distance=.6):
            d=t.get('direction') or t.get('traffic_signals:direction') or t.get('stop:direction');(sig if k=='traffic_signals' else giv)[int(j)].append((R[j]['l'].project(p),{'forward':1,'backward':-1}.get(d,0),t))
        if k=='traffic_signals':hub.append(p)
    HT=STRtree(hub) if hub else None;cutz=defaultdict(list);warn=defaultdict(list);jr=[];done=[]
    def across(p,e,l):
        q=inner.intersection(LineString([(p[0]+e[0]*.05,p[1]+e[1]*.05),(p[0]+e[0]*l,p[1]+e[1]*l)]));q=[g for g in lines(q) if g.distance(Point(p))<.6]
        return q[0].coords[-1] if q else None
    def line(kind,p,u,w,ow,e=None):
        """a stop or give-way line from the middle of the road to the kerb on the driver's left; u is the way they are going"""
        e=e or left(u)
        if any(math.dist(p,a)<9 and np.dot(u,b)>.6 for a,b in done):return
        b=across(p,e,w/2+4.5)
        if not b or math.dist(p,b)<1.3:return
        a=p
        if ow:
            q=across(p,(-e[0],-e[1]),w/2+2);a=q or p
        done.append((p,u));out[kind].append(f2(*a,*b,*u))
    for p,arms in J.items():
        P=Point(p);top=max(rank(R[a[0]]['c']) for a in arms);sg=HT is not None and len(HT.query(P,predicate='dwithin',distance=1));jr.append((p,max(R[a[0]]['w'] for a in arms),top))
        near=0
        for k,d,s,dr in arms:near+=any(abs(q-s)<26 and(q-s)*dr>0 for q,_,t in sig[k] if t.get('traffic_signals')!='pedestrian_crossing')
        lit=sg or near>=2;thr=set();best=-.72
        if not lit:
            for i in range(len(arms)):
                for j in range(i):
                    a,b=arms[i],arms[j];c=a[1][0]*b[1][0]+a[1][1]*b[1][1]
                    if rank(R[a[0]]['c'])==top==rank(R[b[0]]['c']) and c<best+(.12 if R[a[0]]['n']==R[b[0]]['n'] else 0):best=c;thr={i,j}
        for i,(k,d,s,dr) in enumerate(arms):
            r=R[k];w=r['w']
            if i in thr:
                if any(rank(R[a[0]]['c'])>=1 for j,a in enumerate(arms) if j not in thr):warn[k].append((s-30,s+30))
                continue
            m=0;eb=None
            for j,b in enumerate(arms):
                if j==i:continue
                sn=abs(d[0]*b[1][1]-d[1]*b[1][0])
                if sn>.45 and R[b[0]]['w']/2/sn>m:m=R[b[0]]['w']/2/sn;eb=b[1]
            m=min(m,15)+.25;u=(-d[0],-d[1]);at=s+dr*m;L=r['l']
            if m<1.5 or not 0<at<L.length:cutz[k].append((s-1,s+1) if m<1.5 else (s-m,s+m));continue
            cutz[k].append((min(s,at),max(s,at)));warn[k].append((s-34,s+34));toward=not r['ow'] or dr<0
            if not toward:continue
            if lit:
                q=[v for v,dn,t in sig[k] if (v-s)*dr>1 and abs(v-s)<26 and dn*dr<=0];xs=[L.project(Point(x[0],x[1])) for x in X if x[6]==k and x[4]!=2]
                xs=[v for v in xs if 0<(v-s)*dr<m+9];v=max([abs(b-s) for b in q]+[abs(b-s)+3.0 for b in xs]+[m+.9])
                if 0<s+dr*v<L.length:pt=L.interpolate(s+dr*v).coords[0];line('s',pt,u,w,r['ow']);cutz[k].append((min(s,s+dr*v),max(s,s+dr*v)));out['q'].append([*f2(*pt,*u,w),1 if xs else 0])
            elif rank(r['c'])<=top:
                pt=L.interpolate(at).coords[0];e=left(u)
                if eb:
                    c=e[0]*eb[0]+e[1]*eb[1]
                    if abs(c)>.86:e=(eb[0]*math.copysign(1,c),eb[1]*math.copysign(1,c))
                line('g',pt,u,w,r['ow'],e)
                if W(r).get('maxspeed','').startswith('20') and rank(r['c'])<=2 and L.length>45 and 0<s+dr*(m+9)<L.length and not sett(r):v=L.interpolate(s+dr*(m+9)).coords[0];e=left(d);out['w'].append([2,*f2(v[0]+e[0]*w*.24,v[1]+e[1]*w*.24,*d)])
    # ---- crossings
    for x,z,u,w,kind,il,k in X:
        r=R[k];L=r['l'];s=L.project(Point(x,z));jd=min([abs(a[2]-s) for p,arms in J.items() if math.dist(p,(x,z))<30 for a in arms if a[0]==k]+[99])
        a,b=across((x,z),left(u),w/2+5),across((x,z),(-left(u)[0],-left(u)[1]),w/2+5)
        if not a or not b:continue
        alone=1 if jd>=24 else 0;out['x'].append([kind,*f2(*a,*b),alone,1 if il and w>=7.6 else 0]);wd=1.5
        if kind<3:cutz[k].append((s-wd-.4,s+wd+.4))
        if kind<3 and alone:
            z0=wd+(2.2 if kind==1 else 1.3);cutz[k].append((s-z0-17.5,s+z0+17.5))
            for sg in(1,-1):
                v=s+sg*z0
                if not 0<v<L.length:continue
                pt=L.interpolate(v).coords[0];uu_=un(L.interpolate(max(0,v-1)).coords[0],L.interpolate(min(L.length,v+1)).coords[0]);uu_=(-uu_[0]*sg,-uu_[1]*sg)
                if not r['ow'] or sg<0:
                    if kind==1:line('s',pt,uu_,w,r['ow']);out['q'].append([*f2(*pt,*uu_,w),2])
                    else:line('g',pt,uu_,w,r['ow'])
                # zigzags: the middle of the road and both kerbs
                e=min(L.length,max(0,s+sg*(z0+16.8)));a0,b0=sorted((v,e))
                if b0-a0>5:out['z'].append([*f2(w)]+[round(c,2) for q in substring(L,a0,b0).coords for c in q])
    # ---- centre and lane lines
    for k,r in enumerate(R):
        c=rank(r['c']);w=r['w'];L=r['l'];t=W(r)
        if c<1 or sett(r) or t.get('lane_markings')=='no' or not L.intersects(dom):continue
        n=int(r.get('la') or 0);cz=sorted(cutz[k])
        def runs(a,b):
            q=a
            for x0,x1 in cz:
                if x1<=q or x0>=b:continue
                if x0-q>1.2:yield q,x0
                q=max(q,x1)
            if b-q>1.2:yield q,b
        def lay(a,b,off,kind):
            g=substring(L,a,b)
            if g.geom_type!='LineString' or g.length<1.2:return
            if off:g=g.offset_curve(off)
            for q in lines(g.intersection(mid).intersection(dom)):
                if q.length>1.5:out['c'].append([kind+(4 if w>=10 and not r['ow'] and kind<2 else 0)]+cut(q.simplify(.02)))
        ws=sorted((max(0,a),min(L.length,b)) for a,b in warn[k]);mg=[]
        for a,b in ws:
            if mg and a<=mg[-1][1]:mg[-1][1]=max(b,mg[-1][1])
            else:mg.append([a,b])
        if not r['ow'] and w>=5.4:
            q=0
            for a,b in mg:
                if c>=3:
                    for g in runs(q,a):lay(*g,0,0)
                if b>a:
                    for g in runs(a,b):lay(*g,0,1)
                q=b
            if c>=3 and q<L.length:
                for g in runs(q,L.length):lay(*g,0,0)
        if n>=2:
            lw=w/n
            for j in range(1,n):
                o=(j-n/2)*lw
                if r['ow'] or n>=4 and abs(o)>.1:
                    for g in runs(0,L.length):lay(*g,o,2)
    # ---- the edges: double lines round corners and along main roads, parked cars everywhere else
    isp=[i[0] for i in isl];rings=[]
    for q in polys(car):
        rings.append(q.exterior)
        for i in q.interiors:
            if Polygon(i).area>130:rings.append(i)
    nr=lambda d:uu([l for l in lines(car.buffer(-d,quad_segs=4).boundary)]).intersection(core) if not car.is_empty else LineString()
    red=uu([r['l'].buffer(r['w']/2+1.3,cap_style='flat') for r in rd if r['n'] in RED] or [Polygon()])
    def parks(r):
        c=rank(r['c'])
        if c<1 or r['n'] in RED or r['n'] in NOPARK or r['br'] or 'link' in r['c'] or c>=4 or r['ow'] and c>=3:return 0
        t=W(r);o=t.get('parking:both') or t.get('parking:lane:both')
        if o in('no','no_parking','no_stopping'):return 0
        w=r['w']
        if c==3:return 2 if w>=10.6 else 1 if w>=8.6 else 0
        return 2 if w>=7 else 1 if w>=5.4 else 0
    pk=[(r,parks(r)) for r in rd];nop=uu([r['l'].buffer(r['w']/2+1.3,cap_style='flat') for r,p in pk if not p and rank(r['c'])>=3] or [Polygon()])
    cor=uu([Point(p).buffer(w/2+(8 if old(*p) else 5)) for p,w,top in jr if old(*p) or top>=2] or [Polygon()])
    ST=[Point(a,b) for a,b in stops];gap=[Point(x[0],x[1]).buffer(x[3]/2+(18 if x[4]<3 else 1.6)) if x[4]==3 or min([math.dist(p,(x[0],x[1])) for p in J]+[99])>=24 else Point(x[0],x[1]).buffer(x[3]/2+2.2) for x in X]
    clear=uu(gap+[s.buffer(9) for s in ST] or [Polygon()]);is2=uu([i.buffer(1.4) for i in isp] or [Polygon()])
    edge=nr(.36)
    Y=edge.intersection(uu([nop,red,cor])).difference(clear).difference(is2)
    for m,g in((1,Y.intersection(red)),(0,Y.difference(red))):
        for q in lines(shapely.line_merge(g) if g.geom_type=='MultiLineString' else g):
            if q.length>1.6:out['e'].append([m]+cut(q.simplify(.012)))
    # rows of parked cars, a metre in from the kerb
    def lanes(r):
        t=W(r);o=[]
        if rank(r['c'])>=3 and r['w']>=9:
            for sd,sg in(('left',-1),('right',1)):          # z points south, so shapely's right is the driver's left
                if t.get('cycleway:'+sd)=='share_busway' or t.get('cycleway:both')=='share_busway' or t.get('cycleway')=='share_busway' or t.get('busway')=='lane' or t.get('busway:'+sd)=='lane' or t.get('busway:both')=='lane':o.append(sg)
        return o
    bl=uu([r['l'].buffer((r['w']/2+.5)*sg,single_sided=True) for r in R for sg in lanes(r)] or [Polygon()])
    jx=uu([Point(p).buffer(w/2+6.2) for p,w,top in jr] or [Polygon()]);mou=[]
    for r in R:
        if rank(r['c'])!=-1:continue
        for p in(r['l'].coords[0],r['l'].coords[-1]):mou.append(Point(p).buffer(r['w']/2+5.6))
    no=uu([jx,uu(mou or [Polygon()]),uu([Point(x[0],x[1]).buffer(x[3]/2+(18 if x[4]<3 else 3)) for x in X] or [Polygon()]),uu([s.buffer(14) for s in ST] or [Polygon()]),is2.buffer(3),nop,bl]);row=nr(1.02)
    for r,p in pk:
        if not p:continue
        t=W(r);o=t.get('parking:both:orientation') or t.get('parking:left:orientation') or '';sq=o in('perpendicular','diagonal') and r['w']>=12.4
        L=r['l'];side=1 if sum(map(ord,r['n'] or 'x'))%2 else -1;st=L.buffer(r['w']/2+.2,cap_style='flat') if p==2 else L.buffer((r['w']/2+.2)*side,single_sided=True)
        g=(nr(2.3) if sq else row).intersection(st).difference(no)
        for q in lines(shapely.line_merge(g) if g.geom_type=='MultiLineString' else g):
            if q.length>5:out['p'].append([2 if sq else 1 if old(*q.interpolate(.5,normalized=True).coords[0]) else 0]+cut(q.simplify(.03)))
    # bus stop cages and bus lanes
    bt=STRtree([r['l'] for r in rd]) if rd else None
    for s in ST:
        j=bt.query_nearest(s,max_distance=16) if bt else []
        if not len(j):continue
        r=rd[int(j[0])];L=r['l'];v=L.project(s);c=L.interpolate(v).coords[0];u=un(L.interpolate(max(0,v-2)).coords[0],L.interpolate(min(L.length,v+2)).coords[0]);e=(s.x-c[0],s.y-c[1])
        if e[0]*left(u)[0]+e[1]*left(u)[1]<0:u=(-u[0],-u[1])
        e=left(u);b=across(c,e,r['w']/2+4)
        if b and math.dist(c,b)>2.4:out['w'].append([0,*f2(b[0]-e[0]*1.45,b[1]-e[1]*1.45,*u)])
    for k,r in enumerate(R):
        t=W(r)
        if rank(r['c'])<3 or r['w']<9:continue
        for sd,sg in(('left',1),('right',-1)):
            if not(t.get('cycleway:'+sd)=='share_busway' or t.get('cycleway:both')=='share_busway' or t.get('cycleway')=='share_busway' or t.get('busway')=='lane' or t.get('busway:'+sd)=='lane' or t.get('busway:both')=='lane'):continue
            L=r['l'] if sg>0 else r['l'].reverse();o=r['w']/2-3.3
            for a,b in [(0,L.length)]:
                cz=sorted((x0,x1) if sg>0 else (L.length-x1,L.length-x0) for x0,x1 in cutz[k]);q=0
                for x0,x1 in cz+[(b,b)]:
                    if x0-q>14:
                        g=substring(L,q+2,x0-4).offset_curve(-o)      # shapely's left is our right: z points south
                        for h in lines(g.intersection(inner)):
                            if h.length>9:
                                out['c'].append([3]+cut(h.simplify(.02)))
                                for v in np.arange(6,h.length-4,55):c=h.interpolate(v).coords[0];d=h.interpolate(v+1).coords[0];u=un(c,d);e=left(u);out['w'].append([1,*f2(c[0]+e[0]*1.65,c[1]+e[1]*1.65,*u)])
                    q=max(q,x1)
    return out
FK=['bench','waste_basket','post_box','telephone','bollard','bicycle_parking','recycling','waste_disposal','street_cabinet','grit_bin','info','memorial','planter','flagpole','picnic_table','parking_meter','vending_machine','charging_station','bicycle_rental','clock','block','cannon','drinking_water','motorcycle_parking']
def furniture(nodes,car,allb,ox,oz,box_):
    """[kind,x,z,facing in degrees or -1,detail]"""
    o=[];x0,x1,z0,z1=box_;cp=shapely.prepared.prep(car.buffer(.12));bd=car.boundary;ab=shapely.prepared.prep(allb)
    for k,x,z,t in nodes:
        if k not in FK:continue
        p=Point(x-ox,z-oz)
        if not(x0+2<p.x<x1-2 and z0+2<p.y<z1-2) or ab.contains(p):continue
        if k in('memorial','info') and (t.get('memorial') in('plaque','stolperstein') or t.get('information') in('office','terminal','trail_blaze','route_marker')):continue
        if cp.contains(p) and k not in('bicycle_rental','motorcycle_parking','block'):
            q=bd.interpolate(bd.project(p));l=math.dist((p.x,p.y),(q.x,q.y)) or 1
            if l>3.5:continue
            p=Point(q.x+(q.x-p.x)/l*.5,q.y+(q.y-p.y)/l*.5)
            if cp.contains(p):continue
        d=-1
        try:d=int(float(t.get('direction','')))%360
        except ValueError:d={'N':0,'NE':45,'E':90,'SE':135,'S':180,'SW':225,'W':270,'NW':315}.get(t.get('direction',''),-1)
        v=0
        if k=='bench':v=1 if t.get('backrest')=='no' else 0
        elif k=='telephone':v=1 if t.get('booth')=='K6' or t.get('colour')=='red' else 0
        elif k=='post_box':v={'lamp':1,'wall':2}.get(t.get('post_box:type'),0)
        elif k=='bicycle_parking':
            try:v=max(1,min(12,int(t.get('capacity','6'))//2))
            except ValueError:v=3
        elif k=='info':v=1 if t.get('information')=='guidepost' else 0
        elif k=='memorial':v={'statue':1,'bust':1,'cross':2,'war_memorial':2,'obelisk':3,'bench':9}.get(t.get('memorial'),0)
        o.append([FK.index(k),round(p.x,1),round(p.y,1),d,v])
    return o
