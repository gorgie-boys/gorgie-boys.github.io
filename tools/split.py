# cut the city into overlapping district files. python split.py <pylib> <city.pkl> <outdir>
import sys;sys.path.insert(0,sys.argv[1])
import pickle,os,json,math
from collections import defaultdict,Counter
c=pickle.load(open(sys.argv[2],'rb'));out=sys.argv[3];os.makedirs(out,exist_ok=True)
DX,DZ=910,670;X0,X1,Z0,Z1=-624,744,-580,592;PAD=60
la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574
ll=lambda la,lo:((lo-lo0)*kx,-(la-la0)*kz)
SP={'easter-road':ll(55.96177,-3.16528),'arthurs-seat':(ll(55.94407,-3.1616)[0]-30,ll(55.94407,-3.1616)[1]+40),'murrayfield':ll(55.94225,-3.24097),'castle':(ll(55.9487,-3.1975)[0],ll(55.9487,-3.1975)[1]-30)}
T={f'{i}_{j}':(i*DX,j*DZ) for i in range(-7,10) for j in range(-8,7)}
for k,(x,z) in SP.items():T[k]=(round(x)-30,round(z))
D={k:dict(o=o,areas=[],ways=[],nodes=[]) for k,o in T.items()}
def put(kind,g,item):
    xs=[p[0] for p in g];zs=[p[1] for p in g];a,b,e,f=min(xs),max(xs),min(zs),max(zs)
    for k,(ox,oz) in T.items():
        if b>ox+X0-PAD and a<ox+X1+PAD and f>oz+Z0-PAD and e<oz+Z1+PAD:D[k][kind].append(item)
for a in c['areas']:put('areas',a[1],a)
for w in c['ways']:put('ways',w[1],w)
for n in c['nodes']:put('nodes',[n[1]],n)
meta={}
pl=[n for n in c['nodes'] if n[2].get('place') in('suburb','quarter','neighbourhood','village','town')]
for k,d in D.items():
    ox,oz=d['o'];core=lambda p:ox-425<=p[0]<ox+485 and oz-335<=p[1]<oz+335
    nb=sum('building' in a[3] and core(a[1][0]) for a in d['areas']);cx,cz=ox+30,oz
    near=sorted((math.dist((cx,cz),n[1]),n[2]['name']) for n in pl if 'name' in n[2])[:2]
    meta[k]=dict(o=d['o'],nb=nb,near=near)
    if nb<60 and k not in SP:continue
    pickle.dump(d,open(f'{out}/{k}.pkl','wb'),4)
json.dump(meta,open(out+'/meta.json','w'),ensure_ascii=False)
keep=[k for k in meta if os.path.exists(f'{out}/{k}.pkl')];print(len(keep),'districts',sum(meta[k]['nb'] for k in keep),'buildings in them',[ (k,meta[k]) for k in SP],Counter(meta[k]['near'][0][1] for k in keep if meta[k]['near']).most_common(80))
