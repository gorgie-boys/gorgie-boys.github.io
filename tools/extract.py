# pbf -> one pickle of the useful features, in game metres. python extract.py <pylib> <pbf> <out>
import sys,math,pickle,time
sys.path.insert(0,sys.argv[1])
import osmium
from collections import Counter
la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574
X0,X1,Z0,Z1=-7200,10200,-6800,5400
P=lambda lo,la:((lo-lo0)*kx,-(la-la0)*kz)
inb=lambda p:X0<p[0]<X1 and Z0<p[1]<Z1
KEEP={'name','building','building:levels','height','roof:shape','roof:levels','building:material','shop','amenity','tourism','leisure','landuse','natural','barrier','highway','surface','layer','tunnel','bridge','service','railway','waterway','historic','man_made','sport','addr:housenumber','addr:street','access','width','lanes','oneway','place','area','building:part','min_height','office','craft','leaf_type','operator:type'}
tg=lambda t:{k.k:k.v for k in t if k.k in KEEP}
out=dict(areas=[],ways=[],nodes=[]);t0=time.time()
AK=('building','leisure','landuse','natural','building:part','amenity','railway','historic','tourism')
for o in osmium.FileProcessor(sys.argv[2]).with_areas(osmium.filter.KeyFilter(*AK)).with_filter(osmium.filter.KeyFilter(*KEEP)):
    k=o.type_str()
    if k=='n':
        p=P(o.location.lon,o.location.lat)
        if inb(p):out['nodes'].append((o.id,p,tg(o.tags)))
    elif k=='w':
        if not any(x in o.tags for x in('highway','barrier','railway','waterway')) and o.tags.get('natural')!='tree_row' and o.tags.get('natural')!='cliff':continue
        g=[P(n.lon,n.lat) for n in o.nodes if n.location.valid()]
        if len(g)>1 and (inb(g[0]) or inb(g[-1])):out['ways'].append((o.id,g,tg(o.tags)))
    elif k=='a':
        if not any(x in o.tags for x in AK):continue
        for r in o.outer_rings():
            g=[P(n.lon,n.lat) for n in r]
            if len(g)<4 or not any(inb(p) for p in g[::max(1,len(g)//6)]):continue
            out['areas'].append((o.orig_id(),g,[[P(n.lon,n.lat) for n in i] for i in o.inner_rings(r)],tg(o.tags)))
pickle.dump(out,open(sys.argv[3],'wb'),4)
print({k:len(v) for k,v in out.items()},'buildings',sum('building' in a[3] for a in out['areas']),Counter(a[3].get('building') for a in out['areas']).most_common(14),'shops',sum('shop' in n[2] for n in out['nodes']),'t',round(time.time()-t0))
