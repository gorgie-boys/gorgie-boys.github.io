"""What stands on and is painted on the real streets: parking rules, bus lanes, crossings, signals, bins, benches, bollards...
usage: python -I tools/streets.py <pylib> <city.osm.pbf> <out.pkl>"""
import sys,math,pickle,time
sys.path.insert(0,sys.argv[1])
import osmium
from collections import Counter
la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574;X0,X1,Z0,Z1=-7200,10200,-6800,5400
P=lambda lo,la:((lo-lo0)*kx,-(la-la0)*kz);inb=lambda p:X0<p[0]<X1 and Z0<p[1]<Z1
A={'bench','waste_basket','post_box','telephone','bicycle_parking','recycling','waste_disposal','bicycle_rental','clock','fountain','drinking_water','taxi','parking_meter','vending_machine','shelter','grit_bin','motorcycle_parking','charging_station'}
B={'bollard','block','kerb','step','cycle_barrier','planter','lift_gate','gate'}
WK=('parking','cycleway','bus','lanes','psv','sidewalk','maxspeed','turn','surface','lane_markings','overtaking')
nodes=[];ways={};t0=time.time()
for o in osmium.FileProcessor(sys.argv[2],osmium.osm.NODE).with_filter(osmium.filter.KeyFilter('highway','amenity','barrier','man_made','historic','traffic_calming','emergency','leisure','advertising','tourism')):
    t={k.k:k.v for k in o.tags};p=P(o.location.lon,o.location.lat)
    if not inb(p):continue
    k=None;h=t.get('highway')
    if h in('crossing','traffic_signals','give_way','stop','mini_roundabout','bus_stop'):k=h
    elif t.get('amenity') in A:k=t['amenity']
    elif t.get('barrier') in B:k=t['barrier']
    elif t.get('man_made') in('street_cabinet','flagpole','cross','obelisk'):k=t['man_made']
    elif t.get('historic') in('cannon','memorial','monument','boundary_stone','police_box'):k=t['historic']
    elif t.get('leisure')=='picnic_table' or t.get('emergency')=='grit_bin':k=t.get('leisure') or 'grit_bin'
    elif t.get('advertising'):k='ad_'+t['advertising']
    elif t.get('tourism')=='information':k='info'
    if k:nodes.append((k,round(p[0],2),round(p[1],2),{q:v for q,v in t.items() if q not in('source','note','fixme','created_by') and not q.startswith(('ref','operator:wiki','wiki'))}))
t1=time.time()
for o in osmium.FileProcessor(sys.argv[2],osmium.osm.WAY).with_filter(osmium.filter.KeyFilter('highway')):
    t={k.k:k.v for k in o.tags if k.k.startswith(WK) or k.k in('highway','name','oneway')}
    if t.get('highway') in('primary','secondary','tertiary','residential','unclassified','trunk','living_street','pedestrian','primary_link','tertiary_link','secondary_link','trunk_link','service','busway'):ways[o.id]=t
pickle.dump(dict(nodes=nodes,ways=ways),open(sys.argv[3],'wb'),4)
print(len(nodes),Counter(n[0] for n in nodes).most_common(60),'t',round(t1-t0),round(time.time()-t1))
print('crossings',Counter((n[3].get('crossing'),n[3].get('crossing:markings'),n[3].get('crossing:signals')) for n in nodes if n[0]=='crossing').most_common(16))
W=Counter()
for t in ways.values():
    for k,v in t.items():
        if k.startswith(('parking','cycleway','bus','lanes:','psv')):W[k+'='+v]+=1
print('ways',len(ways),W.most_common(90))
