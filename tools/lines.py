# The bus, tram and train lines on the boards at the stops, from OpenStreetMap's route relations.
#   python -I tools/lines.py <pylib> <edinburgh.osm.pbf> <game folder>
# Writes data/lines.json: S = stops [x, z, name] in metres from Gorgie; L = lines [number, b|t|r, from, to, [stops there], [stops back]];
# P = tram platforms [x, z, along x, along z, length, width (0 = only a line on the map), name].
import sys,json,re,math
sys.path.insert(0,sys.argv[1]);import osmium
la0,lo0,kx,kz=55.9385,-3.2335,62370,110574
R=[]
class A(osmium.SimpleHandler):
    def relation(s,r):
        t=r.tags
        if t.get('type')=='route' and t.get('route') in('bus','tram'):R.append((dict(t),[(m.type,m.ref,m.role) for m in r.members]))
A().apply_file(sys.argv[2])
keep=[(t,m) for t,m in R if t['route']=='tram' or (t.get('operator')=='Lothian Buses' and re.fullmatch(r'\d{1,3}',t.get('ref','')))]
need={x[1] for _,m in keep for x in m if x[0]=='n'};wn={x[1] for _,m in keep for x in m if x[0]=='w' and x[2].startswith('platform')}
N={};W={};ST={}
class B(osmium.SimpleHandler):
    def node(s,n):
        if n.id in need:N[n.id]=((n.location.lon-lo0)*kx,-(n.location.lat-la0)*kz,dict(n.tags))
        if n.tags.get('railway')=='station' and n.tags.get('network')=='National Rail':ST[n.tags.get('name')]=((n.location.lon-lo0)*kx,-(n.location.lat-la0)*kz)
    def way(s,w):
        if w.id in wn:W[w.id]=(w.nodes[0].ref,dict(w.tags))
B().apply_file(sys.argv[2])
miss={v[0] for v in W.values()}-set(N);P={}
class C(osmium.SimpleHandler):
    def node(s,n):
        if n.id in miss:P[n.id]=((n.location.lon-lo0)*kx,-(n.location.lat-la0)*kz)
if miss:C().apply_file(sys.argv[2])
g=sys.argv[3];IX=json.load(open(g+'/data/t/index.json'));CORE=(-425,485,-335,335)
def district(x,z):
    b=(4,None)
    for k,o in IX.items():
        ox,oz=o['o'];m=min(x-ox-CORE[0],ox+CORE[1]-x,z-oz-CORE[2],oz+CORE[3]-z)
        if m>b[0]:b=(m,k)
    return b[1]
S=[];at={}
def stop(x,z,n):
    n=re.sub(r'\s*\((?:PR|p\d+|stop [A-Z0-9]+)\)','',n).replace("'","\u2019").strip()
    for i in at.get(n,[]):
        if math.hypot(S[i][0]-x,S[i][1]-z)<9:return i
    if not n or not district(x,z):return None
    S.append([round(x),round(z),n]);at.setdefault(n,[]).append(len(S)-1);return len(S)-1
def stops(t,m):
    o=[];tram=t['route']=='tram'
    for ty,ref,role in m:
        if tram and not role.startswith('stop'):continue
        if not tram and not(role.startswith('platform') or role=='' and ty=='n'):continue
        if ty=='n' and ref in N:x,z,q=N[ref]
        elif ty=='w' and ref in W:
            a,q=W[ref];p=N.get(a) or P.get(a)
            if not p:continue
            x,z=p[0],p[1]
        else:continue
        i=stop(x,z,q.get('name') or '')
        if i is not None and(not o or o[-1]!=i and not(S[o[-1]][2]==S[i][2] and math.hypot(S[o[-1]][0]-x,S[o[-1]][1]-z)<70)):o.append(i)
    return o
G={}
for t,m in keep:
    s=stops(t,m)
    if len(s)>3:G.setdefault((t['route'][0],t.get('ref','') if t['route']=='bus' else 'Tram'),[]).append((s,t.get('from',''),t.get('to','')))
L=[]
for(k,ref),v in sorted(G.items(),key=lambda q:(q[0][0]!='t',int(q[0][1]) if q[0][1].isdigit() else 0)):
    v.sort(key=lambda q:-len(q[0]));a=v[0]
    # the way back: the longest one that sets off nearer our far end than our near one
    d=lambda i,j:math.hypot(S[i][0]-S[j][0],S[i][1]-S[j][1]);b=next((q for q in v[1:] if d(q[0][0],a[0][-1])<d(q[0][0],a[0][0])),None)
    f=lambda n:n.replace("'","\u2019").replace('Heriot-Watt Uni','Heriot-Watt')
    L.append([ref,k,f(a[1]) or S[a[0][0]][2],f(a[2]) or S[a[0][-1]][2],a[0],b[0] if b else []])
for a in(['Edinburgh Waverley','Haymarket','Slateford','Kingsknowe','Wester Hailes','Curriehill'],['Edinburgh Waverley','Haymarket','South Gyle','Edinburgh Gateway'],['Edinburgh Waverley','Haymarket','Edinburgh Park'],['Edinburgh Waverley','Brunstane','Newcraighall']):
    s=[stop(*ST[n],n.replace('Edinburgh Waverley','Waverley')) for n in a if n in ST];s=[i for i in s if i is not None]
    if len(s)>1:L.append(['Train','r',S[s[0]][2],S[s[-1]][2],s,[]])
ts=[S[i] for l in L if l[1]=='t' for i in l[4]+l[5]];PL=[]
class D(osmium.SimpleHandler):
    def way(s,w):
        t=w.tags
        if not(t.get('railway')=='platform' or t.get('public_transport')=='platform' and t.get('tram')=='yes') or t.get('train')=='yes':return
        try:p=[((q.lon-lo0)*kx,-(q.lat-la0)*kz) for q in w.nodes]
        except Exception:return
        if p[0]==p[-1]:p=p[:-1]
        cx=sum(q[0] for q in p)/len(p);cz=sum(q[1] for q in p)/len(p);d,n=min((math.hypot(a[0]-cx,a[1]-cz),a[2]) for a in ts)
        if d>60 or not district(cx,cz):return
        c=lambda f:sum(f(q[0]-cx,q[1]-cz) for q in p);a=.5*math.atan2(2*c(lambda x,z:x*z),c(lambda x,z:x*x-z*z));ux,uz=math.cos(a),math.sin(a);u=[(q[0]-cx)*ux+(q[1]-cz)*uz for q in p];v=[-(q[0]-cx)*uz+(q[1]-cz)*ux for q in p];l=max(u)-min(u);m=(max(u)+min(u))/2;k=(max(v)+min(v))/2
        if 30<l<95:PL.append([round(cx+ux*m-uz*k,1),round(cz+uz*m+ux*k,1),round(ux,4),round(uz,4),round(l,1),round(max(v)-min(v),1),n])
D().apply_file(sys.argv[2],locations=True)
used=sorted({i for l in L for i in l[4]+l[5]});m={i:j for j,i in enumerate(used)}
for l in L:l[4]=[m[i] for i in l[4]];l[5]=[m[i] for i in l[5]]
json.dump(dict(S=[S[i] for i in used],L=L,P=PL),open(g+'/data/lines.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
for l in L:print(l[0],l[2],'>',l[3],len(l[4]),len(l[5]))
print('stops',len(used),'platforms',len(PL))
