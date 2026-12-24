# Which trees in each district are on the map as real single trees (the survey also sees marquees, wires and scaffolding as "trees").
#   python -I tools/trees.py <pylib> <edinburgh.osm.pbf> <game folder>
# Writes data/trees.json: {district: base64 of one bit a tree, in the order they are stored}.
import sys,json,gzip,math,base64
sys.path.insert(0,sys.argv[1]);import osmium
la0,lo0,kx,kz=55.9385,-3.2335,62370,110574;G={};n=0
def put(x,z):G.setdefault((int(x//4),int(z//4)),[]).append((x,z))
class A(osmium.SimpleHandler):
    def node(s,q):
        if q.tags.get('natural')=='tree':put((q.location.lon-lo0)*kx,-(q.location.lat-la0)*kz)
    def way(s,w):
        if w.tags.get('natural')=='tree_row':
            try:p=[((q.lon-lo0)*kx,-(q.lat-la0)*kz) for q in w.nodes]
            except Exception:return
            for a,b in zip(p,p[1:]):
                l=math.dist(a,b);k=max(1,int(l/2))
                for i in range(k+1):put(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k)
A().apply_file(sys.argv[2],locations=True)
g=sys.argv[3];IX=json.load(open(g+'/data/t/index.json'));O={};tot=[0,0]
for k,o in IX.items():
    J=json.loads(gzip.open(f'{g}/data/t/{k}.json.gz').read());ox,oz=J['o'];b=bytearray((len(J['trees'])+7)//8)
    for i,t in enumerate(J['trees']):
        x,z=t[0]+ox,t[1]+oz;a,c=int(x//4),int(z//4);tot[0]+=1
        if any(math.hypot(q[0]-x,q[1]-z)<3 for u in(-1,0,1) for v in(-1,0,1) for q in G.get((a+u,c+v),())):b[i>>3]|=1<<(i&7);tot[1]+=1
    O[k]=base64.b64encode(bytes(b)).decode()
json.dump(O,open(g+'/data/trees.json','w'),separators=(',',':'));print(tot,len(O))
