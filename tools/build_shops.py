# Puts each mapped shop on the street-facing wall it belongs to. Adds names and positions to map.json, changes nothing else.
import json,math,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')
la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574
P=lambda p:((p['lon']-lo0)*kx,-(p['lat']-la0)*kz)
E=json.load(open(D+'/osm_raw.json',encoding='utf8'))['elements'];M=json.load(open(D+'/map.json',encoding='utf8'))
AM={'pub','bar','cafe','fast_food','restaurant','bank','pharmacy','dentist','post_office'}
def seg(a,b,p):
    dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l));return math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1]),l**.5
W=[]
for bi,b in enumerate(M['B']):
    for ri,r in enumerate(b['r']):
        c=r['c'];n=len(c)//2
        for i in range(n):
            fr=r['e'][i]>>1
            if fr:W.append((bi,ri,i,(c[2*i],c[2*i+1]),(c[(2*i+2)%len(c)],c[(2*i+3)%len(c)]),fr))
out={};k=miss=0
for e in E:
    t=e.get('tags',{});kind=t.get('shop') or (t.get('amenity') if t.get('amenity') in AM else None)
    if not kind:continue
    g=[P(e)] if 'lat' in e else [P(p) for p in e.get('geometry') or [] if p]
    if not g:continue
    p=(sum(q[0] for q in g)/len(g),sum(q[1] for q in g)/len(g));best=None
    for w in W:
        d,l=seg(w[3],w[4],p)
        if l<4:d+=4
        if 'Gorgie Road' in t.get('addr:street','') and w[5]!=2:d+=8   # a corner shop belongs on the main road
        if best is None or d<best[0]:best=(d,w)
    if best[0]<16:w=best[1];out.setdefault(str(w[0]),[]).append([w[1],w[2],kind,t.get('name',''),round(p[0],1),round(p[1],1)]);k+=1
    else:miss+=1
M['shops']=out;json.dump(M,open(D+'/map.json','w',encoding='utf8'),separators=(',',':'),ensure_ascii=False);print(k,'placed',miss,'not near a wall')
