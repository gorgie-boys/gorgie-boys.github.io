# the castle's ramparts: mapped lines, with their tops read off the laser survey. python -I build_castle.py <dir with dsm/dtm.npy> <castle.json.gz> <out>
import sys,json,gzip,math,numpy as np
S=2;X0,Z0=-7200,-6800;ED,TILE,OUT=sys.argv[1:4]
DS=np.load(ED+'/dsm.npy',mmap_mode='r');DT=np.load(ED+'/dtm.npy',mmap_mode='r');J=json.loads(gzip.open(TILE).read());ox,oz=J['o']
def win(D,x,z,r,f):
    i=int((x+ox-X0)/S);j=int((z+oz-Z0)/S);k=max(1,int(r/S));return float(f(D[j-k:j+k+1,i-k:i+k+1]))/20
W=[];used=[]
for i,b in enumerate(J['bars']):
    l=b['l'];p=[(l[j],l[j+1]) for j in range(0,len(l),2)];cx=sum(q[0] for q in p)/len(p);cz=sum(q[1] for q in p)/len(p)
    if b['k']!='w' or not(-292<cx<100) or not(-62<cz<(119 if cx<-20 else 75)):continue
    o=[]
    for (ax,az),(bx,bz) in zip(p,p[1:]):
        L=math.hypot(bx-ax,bz-az);n=max(1,round(L/3))
        for t in range(n):o.append((ax+(bx-ax)*t/n,az+(bz-az)*t/n))
    o.append(p[-1]);r=[]
    for x,z in o:
        g=win(DT,x,z,4,np.max);lo=win(DT,x,z,8,np.min);t=min(max(win(DS,x,z,2,np.median),g+.9),g+2.6);r.append([round(x,2),round(z,2),round(t,2),round(lo,2)])
    # one storm-blown reading should not make a tooth in the wall
    T=[sorted(q[2] for q in r[max(0,k-2):k+3])[len(r[max(0,k-2):k+3])//2] for k in range(len(r))]
    for q,t in zip(r,T):q[2]=round(t,2)
    W.append(r);used.append(i)
json.dump(dict(o=[ox,oz],used=used,W=W),open(OUT,'w'),separators=(',',':'));print(len(W),sum(map(len,W)),'drops',sorted(round(q[2]-q[3]) for w in W for q in w)[::60])
